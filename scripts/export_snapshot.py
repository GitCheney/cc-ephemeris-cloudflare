# -*- coding: utf-8 -*-
"""CC广播星历服务 Cloudflare + GitHub 方案：快照导出与 KV 上传。

在 GitHub Actions 中每 15 分钟运行一次：
  1. 调用现有私有仓库 broadcast_ephemeris.sync.sync_once() 拉取 BKG 数据；
  2. 补充拉取 NavIC 多源并集（见 sync_navic_supplement）；
  3. 用现有 valid/store 逻辑生成与 FastAPI 版同形状的 JSON 文档；
  4. 写入 out/ 目录，并可通过 Cloudflare API 批量写入 Workers KV。

设计约束：
  - 本脚本不包含星历解析逻辑，解析代码仍在私有仓库，避免公开仓暴露源码；
  - 公开仓只放 workflow、本脚本和 Worker 代码；
  - 每次运行使用临时 SQLite（EPH_DB_PATH 指向 runner 临时目录），
    brdc_last + 当天/昨天日文件足以生成有效星历快照；
  - 同步失败时不上传空快照，保留 KV 中上一份数据，退出码非 0 使 Actions 变红。

环境变量：
  EPH_SRC              私有仓库 src 目录路径（默认 private-src/src）
  EPH_DB_PATH          SQLite 路径（默认 out/ephemeris.db）
  EPH_CACHE_DIR        BKG 缓存目录（默认 out/cache）
  CF_ACCOUNT_ID        Cloudflare 账号 ID（--upload-kv 时必填）
  CF_KV_NAMESPACE_ID   KV namespace ID（--upload-kv 时必填）
  CF_API_TOKEN         Cloudflare API Token（--upload-kv 时必填，只放 GitHub Secrets；
                       写历元历史还需 D1 Edit 权限）
  CF_D1_DATABASE_ID    D1 数据库 ID（历元历史写入用，非密钥；缺失时跳过历史写入）

历元历史：每轮把本轮全部有效星历（主记录 + GAL FNAV）通过 D1 HTTP API
INSERT OR IGNORE 写入 ephemeris_history（主键 sv+eph_type+epoch 防重复），
保留 30 天。历史写入失败只打印警告，不阻断 KV 快照上传与退出码。
"""
from __future__ import annotations

import argparse
import datetime
import gzip
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

def _load_package(src: Path):
    if not (src / "broadcast_ephemeris").is_dir():
        raise SystemExit(f"找不到 broadcast_ephemeris 包: {src}")
    sys.path.insert(0, str(src))
    from broadcast_ephemeris import rinex, store, sync  # noqa: E402
    from broadcast_ephemeris import valid as valid_mod  # noqa: E402

    return store, sync, valid_mod, rinex


# ---------------------------------------------------------------------------
# NavIC 多源补充
#
# 主同步 sync_once() 的 NavIC 只来自 BKG 日文件 BRDC00WRD_S（流式合并），
# 收录稀疏且经常断档。实测（2026-12-29）同目录 BRDC00WRD_R（接收机文件
# 合并）的 NavIC 记录约为 S 的 2–5 倍；单站小时文件 _IN.rnx.gz 在整点后
# 1–4 分钟生成。这里在主同步后补充拉取以下来源的并集，只入库 I 系统：
#   - BRDC00WRD_R / BRDC00WRD_S 日文件，当天 + 昨天（UTC 日期）；
#   - CIBG00IDN / KRGG00ATF 最近 3 个完整小时的 _IN 小时文件。
# 任一来源 404 或下载/解析失败只打印警告并跳过，不阻断主同步与快照上传。
# 入库去重与取最新沿用 store/valid 现有逻辑（sv/epoch/iode/toe 判重，
# valid 每星取最新一条），source 标为 IGS_daily 与现有 NavIC 口径一致。
# ---------------------------------------------------------------------------

BKG_BRDC_DAILY_TEMPLATE = (
    "https://igs.bkg.bund.de/root_ftp/IGS/BRDC/{year}/{doy:03d}/"
    "BRDC00WRD_{kind}_{year}{doy:03d}0000_01D_MN.rnx.gz")
# 小时文件目录无年份层：IGS/nrt/{doy}/{hh}/，文件名含年份与年积日
BKG_HOURLY_IN_TEMPLATE = (
    "https://igs.bkg.bund.de/root_ftp/IGS/nrt/{doy:03d}/{hour:02d}/"
    "{station}_R_{year}{doy:03d}{hour:02d}00_01H_IN.rnx.gz")
NAVIC_HOURLY_STATIONS = ("CIBG00IDN", "KRGG00ATF")
NAVIC_HOURLY_HOURS = 3
# 历元合理性窗口：丢弃距今超过 48 小时或未来超过 1 小时的记录，
# 防单站陈旧/未来历元污染有效判定
NAVIC_EPOCH_MAX_AGE_SECONDS = 48 * 3600
NAVIC_EPOCH_MAX_FUTURE_SECONDS = 3600


def navic_source_urls(now: float) -> list[tuple[str, str]]:
    """NavIC 补充来源 (标签, URL) 列表：日文件 R/S 当天+昨天 + 小时文件。"""
    now_dt = datetime.datetime.fromtimestamp(now, datetime.timezone.utc)
    urls: list[tuple[str, str]] = []
    for kind in ("R", "S"):
        for days_ago in (0, 1):
            day = now_dt.date() - datetime.timedelta(days=days_ago)
            doy = day.timetuple().tm_yday
            urls.append((
                f"BRDC00WRD_{kind} {day.isoformat()}",
                BKG_BRDC_DAILY_TEMPLATE.format(
                    year=day.year, doy=doy, kind=kind),
            ))
    hour_start = now_dt.replace(minute=0, second=0, microsecond=0)
    for hours_ago in range(1, NAVIC_HOURLY_HOURS + 1):
        slot = hour_start - datetime.timedelta(hours=hours_ago)
        doy = slot.timetuple().tm_yday
        for station in NAVIC_HOURLY_STATIONS:
            urls.append((
                f"{station} {slot.strftime('%Y-%m-%d %H')}h",
                BKG_HOURLY_IN_TEMPLATE.format(
                    station=station, year=slot.year, doy=doy,
                    hour=slot.hour),
            ))
    return urls


def filter_navic_records(records: list[dict], now: float) -> list[dict]:
    """只保留 I 系统且历元在合理窗口内的记录，并按入库判重键去重。"""
    kept: dict[tuple, dict] = {}
    for rec in records:
        if rec.get("sys") != "NAVIC":
            continue
        epoch = rec.get("epoch_utc")
        if epoch is None:
            continue
        if epoch < now - NAVIC_EPOCH_MAX_AGE_SECONDS:
            continue
        if epoch > now + NAVIC_EPOCH_MAX_FUTURE_SECONDS:
            continue
        key = (rec["sv"], epoch, rec.get("iode"), rec.get("toe"))
        kept.setdefault(key, rec)
    return list(kept.values())


def sync_navic_supplement(store, rinex, conn, now: float | None = None,
                          opener=urllib.request.urlopen) -> dict:
    """拉取 NavIC 多源并集并入库。单源失败跳过，整体不抛异常。"""
    now = time.time() if now is None else now
    detail: dict = {"sources": {}, "records_parsed": 0,
                    "records_inserted": 0, "records_kept": 0}
    for label, url in navic_source_urls(now):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "cc-ephemeris-service"})
            with opener(req, timeout=60) as resp:
                data = resp.read()
            text = gzip.decompress(data).decode("utf-8", errors="ignore")
            records = rinex.parse_rinex_text(text, only_systems={"NAVIC"})
            kept = filter_navic_records(records, now)
            for rec in kept:
                rec["source"] = getattr(rinex, "SOURCE_DAILY", "IGS_daily")
            inserted, _seen = store.insert_records(conn, kept, now=now)
            detail["sources"][label] = {
                "status": "ok", "records_parsed": len(records),
                "records_kept": len(kept), "records_inserted": inserted,
            }
            detail["records_parsed"] += len(records)
            detail["records_kept"] += len(kept)
            detail["records_inserted"] += inserted
        except Exception as exc:  # noqa: BLE001 404/网络/解析失败均跳过该源
            detail["sources"][label] = {
                "status": "skipped", "message": f"{type(exc).__name__}: {exc}",
            }
            print(f"[navic] 来源跳过 {label}: {exc}", file=sys.stderr)
    print(f"[navic] 多源补充: 解析 {detail['records_parsed']} 条, "
          f"保留 {detail['records_kept']} 条, "
          f"新入库 {detail['records_inserted']} 条")
    return detail


def build_snapshot(store, valid_mod, conn, sync_result: dict) -> dict[str, dict]:
    """生成 KV key -> JSON 文档的映射。key 命名与 Worker 路由一一对应。"""
    now = int(time.time())
    generated = datetime.datetime.fromtimestamp(
        now, datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    docs: dict[str, dict] = {}

    # KV 免费写入 1,000 次/天：只写 5 个 key（5×96=480 次/天），
    # 分系统 valid 文档由 Worker 从 valid:all 内存过滤生成。
    valid_all = valid_mod.build_valid_doc(conn, at=now)

    # Galileo 双存 INAV/FNAV（私有仓 2026-12-18 起）：valid 文档 items
    # 仍是主记录口径（每星一条、GAL 为 INAV，count 不含 FNAV 副本，
    # 与原版 /valid/all.json 一致）；FNAV 最新一条内嵌为
    # secondary_items，供首页类型切换 / ephemeris include_secondary /
    # RINEX 双类型导出使用。内嵌而非新增 KV key，写入量保持 480 次/天。
    secondary: list[dict] = []
    latest_all_types = getattr(store, "latest_per_sv_all_types", None)
    if latest_all_types is not None:
        thresholds = valid_all["filter"]["stale_seconds_by_system"]
        for rec in latest_all_types(conn):
            if rec.get("eph_type") != "FNAV":
                continue
            age = now - rec["epoch_utc"]
            if age > thresholds.get(rec["sys"], 14400):
                continue
            item = store.record_to_api(rec)
            item["age_seconds"] = age
            item["stale"] = False
            secondary.append(item)
    valid_all["secondary_items"] = secondary
    valid_all["secondary_count"] = len(secondary)
    docs["valid:all"] = valid_all

    by_system: dict[str, int] = {}
    for item in valid_all["items"]:
        by_system[item["sys"]] = by_system.get(item["sys"], 0) + 1

    docs["health"] = {
        "status": "ok" if sync_result.get("status") != "error" else "degraded",
        "generated_at": generated,
        "generated_at_unix": now,
        "valid_count": valid_all["count"],
        "valid_by_system": by_system,
        "sync": {
            "status": sync_result.get("status"),
            "message": sync_result.get("message"),
            "records_parsed": sync_result.get("records_parsed"),
            "records_inserted": sync_result.get("records_inserted"),
            "parser_version": sync_result.get("parser_version"),
            "sources": sync_result.get("sources"),
        },
        "hosting": "github-actions+cloudflare-workers-kv",
    }
    docs["stats"] = store.stats(conn)
    docs["systems"] = {"items": store.systems_list(conn)}
    docs["meta"] = {
        "generated_at": generated,
        "generated_at_unix": now,
        "valid_count": valid_all["count"],
        "valid_by_system": by_system,
        "secondary_count": len(secondary),
        "keys": sorted(docs.keys()),
    }
    return docs


def merge_with_previous(docs: dict[str, dict], previous: dict | None,
                        now: int) -> dict:
    """快照合并只进不退: 与上一份 valid:all 按 (sv, eph_type)
    合并, 每星保留历元最新一条; 仍须在有效窗口内, 过期不复活。
    源站多节点文件版本不一致时旧版文件只补不冲, 防历元回退。"""
    if not previous:
        return {"merged": 0, "kept_previous": 0}
    valid_all = docs["valid:all"]
    thresholds = valid_all["filter"]["stale_seconds_by_system"]

    def merge_items(current: list, old: list) -> tuple[list, int]:
        by_key: dict[tuple, dict] = {}
        for item in old:
            by_key[(item["sv"], item.get("eph_type") or "")] = item
        kept = 0
        for item in current:
            key = (item["sv"], item.get("eph_type") or "")
            prev = by_key.get(key)
            if prev is None or item["epoch_utc"] >= prev["epoch_utc"]:
                # 同历元继承上一份快照的真实首次接收时间, 避免每轮
                # 同步把 first_seen_at 重置为本轮入库时刻 (写侧统一处理,
                # Worker 读侧不再查 D1 修正)
                if (prev is not None
                        and item["epoch_utc"] == prev["epoch_utc"]
                        and prev.get("first_seen_at")):
                    item = dict(item)
                    item["first_seen_at"] = prev["first_seen_at"]
                by_key[key] = item
            else:
                kept += 1
        merged = []
        for item in by_key.values():
            age = now - item["epoch_utc"]
            if age > thresholds.get(item["sys"], 14400):
                continue
            item = dict(item)
            item["age_seconds"] = age
            item["stale"] = False
            merged.append(item)
        merged.sort(key=lambda i: (i["sys"], i["sv"]))
        return merged, kept

    items, kept_main = merge_items(valid_all["items"],
                                   previous.get("items") or [])
    secondary, kept_secondary = merge_items(
        valid_all.get("secondary_items") or [],
        previous.get("secondary_items") or [])
    valid_all["items"] = items
    valid_all["count"] = len(items)
    valid_all["secondary_items"] = secondary
    valid_all["secondary_count"] = len(secondary)
    by_system: dict[str, int] = {}
    for item in items:
        by_system[item["sys"]] = by_system.get(item["sys"], 0) + 1
    docs["health"]["valid_count"] = len(items)
    docs["health"]["valid_by_system"] = by_system
    docs["meta"]["valid_count"] = len(items)
    docs["meta"]["valid_by_system"] = by_system
    docs["meta"]["secondary_count"] = len(secondary)
    return {"merged": len(items), "kept_previous": kept_main + kept_secondary}


def fetch_previous_valid(opener=urllib.request.urlopen) -> dict | None:
    """取当前线上 valid:all 作合并基线; 失败返回 None 不阻断同步。"""
    try:
        req = urllib.request.Request(
            "https://eph.bot-chat.eu.org/valid/all.json",
            headers={"User-Agent": "cc-ephemeris-actions-merge"})
        with opener(req, timeout=15) as resp:
            return json.load(resp)
    except Exception as exc:  # noqa: BLE001
        print(f"[merge] 取上一份快照失败, 本轮不合并: {exc}",
              file=sys.stderr)
        return None


def upload_kv(docs: dict[str, dict]) -> None:
    account = os.environ.get("CF_ACCOUNT_ID", "").strip()
    namespace = os.environ.get("CF_KV_NAMESPACE_ID", "").strip()
    token = os.environ.get("CF_API_TOKEN", "").strip()
    missing = [n for n, v in [
        ("CF_ACCOUNT_ID", account),
        ("CF_KV_NAMESPACE_ID", namespace),
        ("CF_API_TOKEN", token),
    ] if not v]
    if missing:
        raise SystemExit(f"缺少环境变量: {', '.join(missing)}")

    payload = [
        {"key": key, "value": json.dumps(doc, ensure_ascii=False,
                                          separators=(",", ":"))}
        for key, doc in docs.items()
    ]
    url = (f"https://api.cloudflare.com/client/v4/accounts/{account}"
           f"/storage/kv/namespaces/{namespace}/bulk")
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="PUT",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    if not body.get("success"):
        raise SystemExit(f"KV 批量写入失败: {body.get('errors')}")
    print(f"[kv] 已写入 {len(payload)} 个 key")


HISTORY_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS ephemeris_history (
  sv TEXT NOT NULL,
  eph_type TEXT NOT NULL DEFAULT '',
  epoch INTEGER NOT NULL,
  received_at INTEGER NOT NULL,
  doc TEXT NOT NULL,
  PRIMARY KEY (sv, eph_type, epoch)
)
""".strip()

HISTORY_RETENTION_SECONDS = 30 * 86400
# D1 单查询绑定参数上限 100, 每行 5 个参数, 15 行一批 (75 参数) 留余量
HISTORY_CHUNK_ROWS = 15


def history_rows(docs: dict[str, dict], received_at: int) -> list[tuple]:
    """本轮全部有效星历 -> 历史行 (sv, eph_type, epoch, received_at, doc)。"""
    valid_all = docs["valid:all"]
    rows: dict[tuple, tuple] = {}
    for item in [*valid_all["items"],
                 *(valid_all.get("secondary_items") or [])]:
        doc = {k: v for k, v in item.items()
               if k not in ("age_seconds", "stale")}
        key = (item["sv"], item.get("eph_type") or "",
               int(item["epoch_utc"]))
        rows[key] = (*key, received_at,
                     json.dumps(doc, ensure_ascii=False,
                                separators=(",", ":")))
    return list(rows.values())


def _d1_query(account: str, database: str, token: str,
              sql: str, params: list, opener=urllib.request.urlopen) -> dict:
    url = (f"https://api.cloudflare.com/client/v4/accounts/{account}"
           f"/d1/database/{database}/query")
    req = urllib.request.Request(
        url,
        data=json.dumps({"sql": sql, "params": params}).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with opener(req, timeout=60) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    if not body.get("success"):
        raise RuntimeError(f"D1 查询失败: {body.get('errors')}")
    return body


def write_history_d1(docs: dict[str, dict], opener=urllib.request.urlopen) -> bool:
    """写入历元历史并清理 30 天前记录。失败抛异常, 由调用方降级为警告。"""
    account = os.environ.get("CF_ACCOUNT_ID", "").strip()
    database = os.environ.get("CF_D1_DATABASE_ID", "").strip()
    token = os.environ.get("CF_API_TOKEN", "").strip()
    if not (account and database and token):
        print("[history] 缺少 CF_ACCOUNT_ID/CF_D1_DATABASE_ID/CF_API_TOKEN,"
              " 跳过历元历史写入", file=sys.stderr)
        return False
    now = int(time.time())
    rows = history_rows(docs, now)
    _d1_query(account, database, token, HISTORY_TABLE_SQL, [], opener)
    for i in range(0, len(rows), HISTORY_CHUNK_ROWS):
        chunk = rows[i:i + HISTORY_CHUNK_ROWS]
        placeholders = ",".join("(?,?,?,?,?)" for _ in chunk)
        params = [value for row in chunk for value in row]
        _d1_query(
            account, database, token,
            "INSERT OR IGNORE INTO ephemeris_history"
            " (sv, eph_type, epoch, received_at, doc)"
            f" VALUES {placeholders}",
            params, opener,
        )
    _d1_query(
        account, database, token,
        "DELETE FROM ephemeris_history WHERE epoch < ?",
        [now - HISTORY_RETENTION_SECONDS], opener,
    )
    print(f"[history] 已写入历元历史 {len(rows)} 条 (重复历元自动忽略)")
    return True


# ---------------------------------------------------------------------------
# CDDIS 补充源 (GPS/GLONASS 小时文件)
#
# BKG 停滞/多节点横跳时 GPS/GLO 靠 CDDIS 小时合并文件保持新鲜:
#   archive/gnss/data/hourly/YYYY/DDD/hourDDD0.YYn.gz (GPS, RINEX2)
#   archive/gnss/data/hourly/YYYY/DDD/hourDDD0.YYg.gz (GLO, RINEX2)
# 每小时更新, 需 Earthdata Bearer 令牌 (GitHub Secrets EARTHDATA_TOKEN,
# 约 90 天过期需续期)。Galileo/BDS/QZSS/NavIC 无 CDDIS 小时文件,
# 仍只靠 BKG。补充记录只在历元新于快照现有记录时并入, 只进不退;
# 令牌缺失/下载/解析失败只警告跳过, 不阻断主同步。
# ---------------------------------------------------------------------------

CDDIS_HOURLY_TEMPLATE = (
    "https://cddis.nasa.gov/archive/gnss/data/hourly/{year}/{doy:03d}/"
    "hour{doy:03d}0.{yy:02d}{ext}.gz")
GPS_EPOCH = datetime.datetime(1980, 1, 6, tzinfo=datetime.timezone.utc)
LEAP_SECONDS = 18


def _f(field: str) -> float:
    return float(field.replace("D", "E").replace("d", "E"))


def _fields(line: str) -> list[float]:
    """RINEX2 数据行: 3 空格后 4 个 19 字符字段。"""
    return [_f(line[3 + 19 * i:3 + 19 * (i + 1)]) for i in range(4)]


def _rinex2_records(text: str, stride: int):
    lines = text.splitlines()
    i = 0
    while i < len(lines) and "END OF HEADER" not in lines[i]:
        i += 1
    i += 1
    while i < len(lines):
        head = lines[i]
        if len(head) < 22 or not head[:2].strip().isdigit():
            i += 1
            continue
        prn = int(head[:2])
        yy, mo, dd, hh, mi = (int(head[3:5]), int(head[6:8]),
                              int(head[9:11]), int(head[12:14]),
                              int(head[15:17]))
        sec = _f(head[17:22])
        epoch = datetime.datetime(
            2000 + yy, mo, dd, hh, mi, tzinfo=datetime.timezone.utc)
        epoch_ts = int(epoch.timestamp() + sec)
        yield prn, epoch_ts, head, lines[i + 1:i + stride]
        i += stride


def parse_cddis_gps(text: str) -> list[dict]:
    items = []
    for prn, toc_ts, head, body in _rinex2_records(text, 8):
        if len(body) < 7:
            continue
        af0, af1, af2 = _f(head[22:41]), _f(head[41:60]), _f(head[60:79])
        iode, crs, delta_n, m0 = _fields(body[0])
        cuc, e, cus, sqrt_a = _fields(body[1])
        toe, cic, omega0, cis = _fields(body[2])
        i0, crc, omega, omega_dot = _fields(body[3])
        idot, l2_codes, wire_week, l2_pflag = _fields(body[4])
        ura, health, tgd, iodc = _fields(body[5])
        aodo = _fields(body[6])[1]
        week = int((toc_ts - GPS_EPOCH.timestamp()) // 604800)
        items.append({
            "sv": f"G{prn:02d}", "sys": "GPS", "prn": prn,
            "sys_epoch_unix": toc_ts, "epoch_utc": toc_ts - LEAP_SECONDS,
            "week": week, "toe": toe, "toc": toe, "iode": int(iode),
            "health": int(health), "source": "CDDIS_hourly",
            "source_count": 1, "eph_type": "",
            "params": {
                "sqrt_a": sqrt_a, "e": e, "i0": i0, "omega0": omega0,
                "omega": omega, "m0": m0, "delta_n": delta_n,
                "omega_dot": omega_dot, "idot": idot, "af0": af0,
                "af1": af1, "af2": af2, "crs": crs, "crc": crc,
                "cuc": cuc, "cus": cus, "cic": cic, "cis": cis,
                "health": int(health), "ura": ura,
                "l2_codes": int(l2_codes), "l2_pflag": int(l2_pflag),
                "wire_week": int(wire_week) % 1024, "iode": int(iode),
                "iodc": int(iodc), "aodo": aodo, "tgd": tgd,
            },
        })
    return items


def parse_cddis_glo(text: str) -> list[dict]:
    items = []
    for prn, epoch_ts, head, body in _rinex2_records(text, 4):
        if len(body) < 3:
            continue
        neg_tau, gamma_n = _f(head[22:41]), _f(head[41:60])
        pos_x, vel_x, acc_x, health = _fields(body[0])
        pos_y, vel_y, acc_y, freq_num = _fields(body[1])
        pos_z, vel_z, acc_z, age_op = _fields(body[2])
        tb = (epoch_ts + 3 * 3600) % 86400
        days = (datetime.datetime.fromtimestamp(
            epoch_ts, datetime.timezone.utc).date()
            - datetime.date(1996, 1, 1)).days
        items.append({
            "sv": f"R{prn:02d}", "sys": "GLO", "prn": prn,
            "sys_epoch_unix": epoch_ts, "epoch_utc": epoch_ts,
            "week": None, "toe": None, "toc": None, "iode": None,
            "health": int(health), "source": "CDDIS_hourly",
            "source_count": 1, "eph_type": "",
            "params": {
                "pos_x": pos_x * 1000, "pos_y": pos_y * 1000,
                "pos_z": pos_z * 1000, "vel_x": vel_x * 1000,
                "vel_y": vel_y * 1000, "vel_z": vel_z * 1000,
                "acc_x": acc_x * 1000, "acc_y": acc_y * 1000,
                "acc_z": acc_z * 1000, "tau_n": -neg_tau,
                "gamma_n": gamma_n, "tb": tb, "health": int(health),
                "freq_num": int(freq_num), "age_op": age_op,
                "nt": days % 1461 + 1, "n4": days // 1461 + 1, "na": 0,
            },
        })
    return items


def cddis_supplement_items(now: float,
                           opener=urllib.request.urlopen) -> list[dict]:
    """拉取 CDDIS 当天+昨天 GPS/GLO 小时文件, 每星保留最新一条。"""
    token = os.environ.get("EARTHDATA_TOKEN", "").strip()
    if not token:
        print("[cddis] 未配置 EARTHDATA_TOKEN, 跳过补充源", file=sys.stderr)
        return []
    now_dt = datetime.datetime.fromtimestamp(now, datetime.timezone.utc)
    latest: dict[str, dict] = {}
    for days_ago in (0, 1):
        day = now_dt.date() - datetime.timedelta(days=days_ago)
        doy = day.timetuple().tm_yday
        for ext, parser in (("n", parse_cddis_gps), ("g", parse_cddis_glo)):
            url = CDDIS_HOURLY_TEMPLATE.format(
                year=day.year, doy=doy, yy=day.year % 100, ext=ext)
            try:
                req = urllib.request.Request(url, headers={
                    "User-Agent": "cc-ephemeris-service",
                    "Authorization": f"Bearer {token}",
                })
                with opener(req, timeout=60) as resp:
                    data = resp.read()
                text = gzip.decompress(data).decode("utf-8",
                                                     errors="ignore")
                for item in parser(text):
                    prev = latest.get(item["sv"])
                    if prev is None or item["epoch_utc"] > prev["epoch_utc"]:
                        latest[item["sv"]] = item
            except Exception as exc:  # noqa: BLE001 单文件失败跳过
                print(f"[cddis] 来源跳过 {url}: {exc}", file=sys.stderr)
    print(f"[cddis] 补充源最新记录 {len(latest)} 颗")
    return list(latest.values())


def merge_cddis_supplement(docs: dict[str, dict], supplement: list[dict],
                           now: int) -> int:
    """CDDIS 记录历元新于快照现有记录时并入; 返回并入条数。"""
    if not supplement:
        return 0
    valid_all = docs["valid:all"]
    thresholds = valid_all["filter"]["stale_seconds_by_system"]
    # 多源合并: 同星同类型 (GAL 分 INAV 主记录/FNAV 次记录) 取最新历元
    by_sv = {item["sv"]: item for item in valid_all["items"]}
    secondary = {item["sv"]: item
                 for item in valid_all.get("secondary_items", [])}
    added = 0
    for item in supplement:
        age = now - item["epoch_utc"]
        if age > thresholds.get(item["sys"], 14400):
            continue
        target = secondary if item.get("eph_type") == "FNAV" else by_sv
        prev = target.get(item["sv"])
        if prev is not None and prev["epoch_utc"] >= item["epoch_utc"]:
            continue
        item = dict(item)
        item["age_seconds"] = age
        item["stale"] = False
        target[item["sv"]] = item
        added += 1
    if secondary:
        valid_all["secondary_items"] = sorted(
            secondary.values(), key=lambda i: (i["sys"], i["sv"]))
    if added:
        items = sorted(by_sv.values(), key=lambda i: (i["sys"], i["sv"]))
        valid_all["items"] = items
        valid_all["count"] = len(items)
        by_system: dict[str, int] = {}
        for item in items:
            by_system[item["sys"]] = by_system.get(item["sys"], 0) + 1
        docs["health"]["valid_count"] = len(items)
        docs["health"]["valid_by_system"] = by_system
        docs["meta"]["valid_count"] = len(items)
        docs["meta"]["valid_by_system"] = by_system
    print(f"[cddis] 并入较新记录 {added} 条")
    return added


# ---------------------------------------------------------------------------
# NTRIP 广播星历流补充 (GLONASS RTCM 1020)
#
# BKG products.igs-ip.net:2101 BCEP02BKG0 为 GLO 专用广播星历流,
# 约 5 秒重复播发。每轮同步连流抓取约 45 秒, 解析 1020 并入快照,
# GLO 新鲜度从文件间隔变为同步轮次内实时。账号密码放 GitHub
# Secrets (NTRIP_USER/NTRIP_PASS); 未配置/连流失败只警告跳过。
# 1020 字段按 RTCM 10403 DF038-DF073 解码, 首次实测需与 BKG
# 文件逐字段核对 (tb/tau_n/位置速度) 后才算验收。
# ---------------------------------------------------------------------------

import base64
import socket


class _BitReader:
    def __init__(self, data: bytes):
        self.data = data
        self.pos = 0

    def u(self, bits: int) -> int:
        value = 0
        for _ in range(bits):
            byte = self.data[self.pos // 8]
            value = (value << 1) | ((byte >> (7 - self.pos % 8)) & 1)
            self.pos += 1
        return value

    def s(self, bits: int) -> int:
        value = self.u(bits)
        if value >= (1 << (bits - 1)):
            value -= 1 << bits
        return value


def decode_rtcm1020(payload: bytes, now: float) -> dict | None:
    """RTCM 1020 -> 与快照 GLO item 同形状记录。"""
    r = _BitReader(payload)
    if r.u(12) != 1020:
        return None
    prn = r.u(6)                       # DF038
    freq_num = r.u(5) - 7              # DF040
    r.u(1); r.u(1); r.u(2)             # DF041 DF042 DF043
    r.u(12)                            # DF044 tk
    r.u(1); r.u(1)                     # DF045 DF046
    tb = r.u(7) * 900                  # DF047, 15 分钟单位, 莫斯科时
    pos_x = r.s(27) * 2 ** -11         # DF048 km
    vel_x = r.s(24) * 2 ** -20         # DF049 km/s
    acc_x = r.s(5) * 2 ** -30          # DF050 km/s^2
    pos_y = r.s(27) * 2 ** -11
    vel_y = r.s(24) * 2 ** -20
    acc_y = r.s(5) * 2 ** -30
    pos_z = r.s(27) * 2 ** -11
    vel_z = r.s(24) * 2 ** -20
    acc_z = r.s(5) * 2 ** -30
    r.u(1)                             # DF057 P3
    gamma_n = r.s(11) * 2 ** -40       # DF058
    r.u(2); r.u(1)                     # DF059 DF060
    tau_n = r.s(22) * 2 ** -30         # DF061
    r.s(5)                             # DF062 delta tau
    age_op = r.u(5)                    # DF063 En
    r.u(1); r.u(4)                     # DF064 DF065
    nt = r.u(11)                       # DF066
    r.u(2)                             # DF067 M
    n4 = 0
    if r.u(1):                         # DF068 additional data
        r.u(11)                        # DF069 Na
        r.s(32)                        # DF070 tau_c
        n4 = r.u(5)                    # DF071 N4
        r.s(22)                        # DF072 tau_gps
        r.u(1)                         # DF073
    # tb 为莫斯科时 (UTC+3) 当天秒数, 换算到最近的 UTC 时刻
    now_dt = datetime.datetime.fromtimestamp(now, datetime.timezone.utc)
    moscow = now_dt + datetime.timedelta(hours=3)
    epoch_moscow = moscow.replace(hour=0, minute=0, second=0,
                                  microsecond=0) + \
        datetime.timedelta(seconds=tb)
    epoch_ts = int((epoch_moscow - datetime.timedelta(hours=3)).timestamp())
    while epoch_ts - now > 12 * 3600:
        epoch_ts -= 86400
    while now - epoch_ts > 12 * 3600:
        epoch_ts += 86400
    return {
        "sv": f"R{prn:02d}", "sys": "GLO", "prn": prn,
        "sys_epoch_unix": epoch_ts, "epoch_utc": epoch_ts,
        "week": None, "toe": None, "toc": None, "iode": None,
        "health": 0, "source": "NTRIP_BCEP02", "source_count": 1,
        "eph_type": "",
        "params": {
            "pos_x": pos_x * 1000, "pos_y": pos_y * 1000,
            "pos_z": pos_z * 1000, "vel_x": vel_x * 1000,
            "vel_y": vel_y * 1000, "vel_z": vel_z * 1000,
            "acc_x": acc_x * 1000, "acc_y": acc_y * 1000,
            "acc_z": acc_z * 1000, "tau_n": tau_n,
            "gamma_n": gamma_n, "tb": tb, "health": 0,
            "freq_num": freq_num, "age_op": age_op,
            "nt": nt, "n4": n4, "na": 0,
        },
    }


# --- 全系统星历流解码 (RTCM 1019/1042/1044/1045/1046) ---
# 字段布局与比例因子按 RTKLIB rtcm3.c decode_type1019/1042/1044/1045/1046。
# 1041 NavIC 布局待核对, 暂不解码。合并规则: 同星同类型取最新历元,
# 见 merge_cddis_supplement (多源通用)。首次实测需与 BKG 文件逐字段核对。
import math

_SC = math.pi  # semicircle -> rad


def _kepler_item(sv, sysname, prn, week, toe, toc, epoch_utc, iode,
                 health, eph_type, params):
    if not (4000 < params["sqrt_a"] < 7000 and params["e"] < 0.05):
        return None
    return {
        "sv": sv, "sys": sysname, "prn": prn,
        "sys_epoch_unix": epoch_utc, "epoch_utc": epoch_utc,
        "week": week, "toe": toe, "toc": toc, "iode": iode,
        "health": health, "source": "NTRIP_BCEP00", "source_count": 1,
        "eph_type": eph_type, "params": params,
    }


def _full_week(wire_week, bits, epoch0, toc, now, leap):
    """wire 周数补全到距 now 最近的整周, 返回 (full_week, epoch_utc)。"""
    base = epoch0 + wire_week * 604800 + toc - leap
    span = (1 << bits) * 604800
    while base - now > span / 2:
        base -= span
        wire_week -= 1 << bits
    while now - base > span / 2:
        base += span
        wire_week += 1 << bits
    return wire_week, int(base)


GPS_EPOCH_TS = 315964800  # 1980-01-06 UTC
BDS_EPOCH_TS = 1136073600  # 2006-01-01 UTC (BDT 起点, BDT=UTC+4)


def decode_rtcm_kepler(payload: bytes, now: float) -> dict | None:
    r = _BitReader(payload)
    msg = r.u(12)
    try:
        if msg == 1019:  # GPS
            prn = r.u(6); wire = r.u(10); ura = r.u(4); code = r.u(2)
            idot = r.s(14) * 2**-43 * _SC; iode = r.u(8)
            toc = r.u(16) * 16.0
            af2 = r.s(8) * 2**-55; af1 = r.s(16) * 2**-43
            af0 = r.s(22) * 2**-31; iodc = r.u(10)
            crs = r.s(16) * 2**-5; deln = r.s(16) * 2**-43 * _SC
            m0 = r.s(32) * 2**-31 * _SC; cuc = r.s(16) * 2**-29
            e = r.u(32) * 2**-33; cus = r.s(16) * 2**-29
            sqrt_a = r.u(32) * 2**-19; toe = r.u(16) * 16.0
            cic = r.s(16) * 2**-29; omg0 = r.s(32) * 2**-31 * _SC
            cis = r.s(16) * 2**-29; i0 = r.s(32) * 2**-31 * _SC
            crc = r.s(16) * 2**-5; omg = r.s(32) * 2**-31 * _SC
            omgd = r.s(24) * 2**-43 * _SC; tgd = r.s(8) * 2**-31
            health = r.u(6); l2p = r.u(1); fit = r.u(1)
            week, epoch = _full_week(wire, 10, GPS_EPOCH_TS, toc, now, 18)
            return _kepler_item(f"G{prn:02d}", "GPS", prn, week, toe, toc,
                                epoch, iode, health, "", {
                "sqrt_a": sqrt_a, "e": e, "i0": i0, "omega0": omg0,
                "omega": omg, "m0": m0, "delta_n": deln, "omega_dot": omgd,
                "idot": idot, "af0": af0, "af1": af1, "af2": af2,
                "crs": crs, "crc": crc, "cuc": cuc, "cus": cus,
                "cic": cic, "cis": cis, "health": health, "ura": ura,
                "l2_codes": code, "l2_pflag": l2p, "wire_week": wire,
                "iode": iode, "iodc": iodc, "aodo": 0, "tgd": tgd,
                "fit_interval": fit})
        if msg == 1044:  # QZSS, prn 为 193 起的偏移
            prn = r.u(4) + 192
            toc = r.u(16) * 16.0
            af2 = r.s(8) * 2**-55; af1 = r.s(16) * 2**-43
            af0 = r.s(22) * 2**-31; iode = r.u(8)
            crs = r.s(16) * 2**-5; deln = r.s(16) * 2**-43 * _SC
            m0 = r.s(32) * 2**-31 * _SC; cuc = r.s(16) * 2**-29
            e = r.u(32) * 2**-33; cus = r.s(16) * 2**-29
            sqrt_a = r.u(32) * 2**-19; toe = r.u(16) * 16.0
            cic = r.s(16) * 2**-29; omg0 = r.s(32) * 2**-31 * _SC
            cis = r.s(16) * 2**-29; i0 = r.s(32) * 2**-31 * _SC
            crc = r.s(16) * 2**-5; omg = r.s(32) * 2**-31 * _SC
            omgd = r.s(24) * 2**-43 * _SC; idot = r.s(14) * 2**-43 * _SC
            code = r.u(2); wire = r.u(10); ura = r.u(4); health = r.u(6)
            tgd = r.s(8) * 2**-31; iodc = r.u(10); fit = r.u(1)
            week, epoch = _full_week(wire, 10, GPS_EPOCH_TS, toc, now, 18)
            sv = f"J{prn - 192:02d}"
            return _kepler_item(sv, "QZSS", prn - 192, week, toe, toc,
                                epoch, iode, health, "", {
                "sqrt_a": sqrt_a, "e": e, "i0": i0, "omega0": omg0,
                "omega": omg, "m0": m0, "delta_n": deln, "omega_dot": omgd,
                "idot": idot, "af0": af0, "af1": af1, "af2": af2,
                "crs": crs, "crc": crc, "cuc": cuc, "cus": cus,
                "cic": cic, "cis": cis, "health": health, "ura": ura,
                "wire_week": wire, "iode": iode, "iodc": iodc,
                "aodo": 0, "tgd": tgd})
        if msg == 1042:  # BDS D1/D2
            prn = r.u(6); wire = r.u(13); ura = r.u(4)
            idot = r.s(14) * 2**-43 * _SC; aode = r.u(5)
            toc = r.u(17) * 8.0
            af2 = r.s(11) * 2**-66; af1 = r.s(22) * 2**-50
            af0 = r.s(24) * 2**-33; aodc = r.u(5)
            crs = r.s(18) * 2**-6; deln = r.s(16) * 2**-43 * _SC
            m0 = r.s(32) * 2**-31 * _SC; cuc = r.s(18) * 2**-31
            e = r.u(32) * 2**-33; cus = r.s(18) * 2**-31
            sqrt_a = r.u(32) * 2**-19; toe = r.u(17) * 8.0
            cic = r.s(18) * 2**-31; omg0 = r.s(32) * 2**-31 * _SC
            cis = r.s(18) * 2**-31; i0 = r.s(32) * 2**-31 * _SC
            crc = r.s(18) * 2**-6; omg = r.s(32) * 2**-31 * _SC
            omgd = r.s(24) * 2**-43 * _SC
            tgd1 = r.s(10) * 1e-10; tgd2 = r.s(10) * 1e-10
            health = r.u(1)
            week, epoch = _full_week(wire, 13, BDS_EPOCH_TS, toc, now, 4)
            return _kepler_item(f"C{prn:02d}", "BDS", prn, week, toe, toc,
                                epoch, aode, health, "", {
                "sqrt_a": sqrt_a, "e": e, "i0": i0, "omega0": omg0,
                "omega": omg, "m0": m0, "delta_n": deln, "omega_dot": omgd,
                "idot": idot, "af0": af0, "af1": af1, "af2": af2,
                "crs": crs, "crc": crc, "cuc": cuc, "cus": cus,
                "cic": cic, "cis": cis, "health": health, "ura": ura,
                "wire_week": wire, "iode": aode, "iodc": aodc,
                "aode": aode, "aodc": aodc, "aodo": 0, "tgd": tgd1,
                "bgd_b1i": tgd1, "bgd_b2i": tgd2, "ttm": 0,
                "fit_interval": 0})
        if msg in (1045, 1046):  # Galileo F/NAV / I/NAV
            prn = r.u(6); wire = r.u(12); iodnav = r.u(10); sisa = r.u(8)
            idot = r.s(14) * 2**-43 * _SC; toc = r.u(14) * 60.0
            af2 = r.s(6) * 2**-59; af1 = r.s(21) * 2**-46
            af0 = r.s(31) * 2**-34
            crs = r.s(16) * 2**-5; deln = r.s(16) * 2**-43 * _SC
            m0 = r.s(32) * 2**-31 * _SC; cuc = r.s(16) * 2**-29
            e = r.u(32) * 2**-33; cus = r.s(16) * 2**-29
            sqrt_a = r.u(32) * 2**-19; toe = r.u(14) * 60.0
            cic = r.s(16) * 2**-29; omg0 = r.s(32) * 2**-31 * _SC
            cis = r.s(16) * 2**-29; i0 = r.s(32) * 2**-31 * _SC
            crc = r.s(16) * 2**-5; omg = r.s(32) * 2**-31 * _SC
            omgd = r.s(24) * 2**-43 * _SC
            bgd_e5a = r.s(10) * 2**-32
            if msg == 1045:
                hs = r.u(2); dvs = r.u(1); r.u(7)
                eph_type, data_source = "FNAV", 258
                bgd_out, tgd = bgd_e5a, bgd_e5a
            else:
                bgd_e5b = r.s(10) * 2**-32
                hs5b = r.u(2); r.u(1); hs1 = r.u(2); r.u(1)
                hs = hs5b | hs1
                eph_type, data_source = "INAV", 517
                # 与既有口径一致: INAV bgd_e5a/tgd 取 E1/E5b, bgd_e5b=0
                bgd_out, tgd = bgd_e5b, bgd_e5b
            # GST 周 + 1024 = GPS 周; wire 12 bit
            week, epoch = _full_week(wire + 1024, 12, GPS_EPOCH_TS,
                                     toc, now, 18)
            return _kepler_item(f"E{prn:02d}", "GAL", prn, week, toe, toc,
                                epoch, iodnav, hs, eph_type, {
                "sqrt_a": sqrt_a, "e": e, "i0": i0, "omega0": omg0,
                "omega": omg, "m0": m0, "delta_n": deln, "omega_dot": omgd,
                "idot": idot, "af0": af0, "af1": af1, "af2": af2,
                "crs": crs, "crc": crc, "cuc": cuc, "cus": cus,
                "cic": cic, "cis": cis, "health": hs, "ura": sisa,
                "wire_week": wire, "iode": iodnav, "iodnav": iodnav,
                "aodo": 0, "tgd": tgd, "bgd_e5a": bgd_out, "bgd_e5b": 0,
                "data_source": data_source})
    except (IndexError, ValueError):
        return None
    return None


def ntrip_glo_items(now: float, duration: float = 45.0) -> list[dict]:
    """连全系统星历流抓流 duration 秒, 每星每类型保留最新历元。"""
    user = os.environ.get("NTRIP_USER", "").strip()
    password = os.environ.get("NTRIP_PASS", "").strip()
    if not (user and password):
        print("[ntrip] 未配置 NTRIP_USER/NTRIP_PASS, 跳过抓流",
              file=sys.stderr)
        return []
    mount = os.environ.get("NTRIP_MOUNT", "BCEP00BKG0").strip()
    auth = base64.b64encode(f"{user}:{password}".encode()).decode()
    request = (
        f"GET /{mount} HTTP/1.1\r\nHost: products.igs-ip.net\r\n"
        "Ntrip-Version: Ntrip/2.0\r\n"
        "User-Agent: NTRIP cc-ephemeris/1.0\r\n"
        f"Authorization: Basic {auth}\r\nConnection: close\r\n\r\n")
    latest: dict[str, dict] = {}
    deadline = time.time() + duration
    buffer = b""
    with socket.create_connection(("products.igs-ip.net", 2101),
                                  timeout=15) as sock:
        sock.sendall(request.encode())
        sock.settimeout(10)
        header_done = False
        while time.time() < deadline:
            try:
                chunk = sock.recv(65536)
            except socket.timeout:
                continue
            if not chunk:
                break
            buffer += chunk
            if not header_done:
                split = buffer.find(b"\r\n\r\n")
                if split < 0:
                    continue
                head = buffer[:split].decode("utf-8", errors="ignore")
                if "200" not in head.splitlines()[0]:
                    raise RuntimeError(f"caster 拒绝: {head.splitlines()[0]}")
                buffer = buffer[split + 4:]
                header_done = True
            while True:
                start = buffer.find(b"\xd3")
                if start < 0:
                    buffer = b""
                    break
                buffer = buffer[start:]
                if len(buffer) < 3:
                    break
                length = ((buffer[1] & 0x03) << 8) | buffer[2]
                if len(buffer) < 3 + length + 3:
                    break
                payload = buffer[3:3 + length]
                buffer = buffer[3 + length + 3:]
                item = (decode_rtcm1020(payload, now)
                        or decode_rtcm_kepler(payload, now))
                if item is None:
                    continue
                if item["source"] == "NTRIP_BCEP02":
                    item["source"] = "NTRIP_BCEP00"
                key = (item["sv"], item.get("eph_type", ""))
                prev = latest.get(key)
                if prev is None or item["epoch_utc"] > prev["epoch_utc"]:
                    latest[key] = item
    print(f"[ntrip] 抓流 {mount} 最新记录 {len(latest)} 条")
    return list(latest.values())


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--src", default=os.environ.get("EPH_SRC", "private-src/src"))
    ap.add_argument("--out", default="out")
    ap.add_argument("--upload-kv", action="store_true")
    ap.add_argument("--skip-sync", action="store_true",
                    help="跳过 BKG 同步，仅用现有 DB 导出（本地测试用）")
    args = ap.parse_args()

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("EPH_DB_PATH", str((out / "ephemeris.db").resolve()))
    os.environ.setdefault("EPH_CACHE_DIR", str((out / "cache").resolve()))

    store, sync, valid_mod, rinex = _load_package(Path(args.src))
    conn = store.connect()
    try:
        store.init_db(conn)
        if args.skip_sync:
            sync_result = {"status": "skipped", "message": "本地测试跳过同步"}
        else:
            sync_result = sync.sync_once(conn)
            print(f"[sync] {sync_result.get('status')}: "
                  f"{sync_result.get('message')}")
            if sync_result.get("status") == "error":
                # BKG 主同步失败 (如源站断连): 不直接放弃本轮,
                # 用上一份快照 + CDDIS 补充源兜底; 有较新记录
                # 才上传 (generated_at 推进), 无新数据仍退出 1
                # 保留 KV 上一份, 不伪造新鲜度。
                print("[sync] 主同步失败, 尝试 CDDIS 兜底",
                      file=sys.stderr)
                previous = fetch_previous_valid()
                if not previous or not args.upload_kv:
                    return 1
                now = int(time.time())
                generated = datetime.datetime.fromtimestamp(
                    now, datetime.timezone.utc).strftime(
                        "%Y-%m-%dT%H:%M:%SZ")
                by_system: dict[str, int] = {}
                for item in previous.get("items") or []:
                    by_system[item["sys"]] = \
                        by_system.get(item["sys"], 0) + 1
                docs = {
                    "valid:all": previous,
                    "health": {
                        "status": "degraded",
                        "generated_at": generated,
                        "generated_at_unix": now,
                        "valid_count": previous.get("count", 0),
                        "valid_by_system": by_system,
                        "sync": {"status": "error",
                                 "message": sync_result.get("message"),
                                 "fallback": "cddis"},
                        "hosting": "github-actions+cloudflare-workers-kv",
                    },
                    "meta": {
                        "generated_at": generated,
                        "generated_at_unix": now,
                        "valid_count": previous.get("count", 0),
                        "valid_by_system": by_system,
                        "secondary_count":
                            previous.get("secondary_count", 0),
                        "keys": ["health", "meta", "valid:all"],
                    },
                }
                added = merge_cddis_supplement(
                    docs, cddis_supplement_items(time.time()), now)
                try:
                    added += merge_cddis_supplement(
                        docs, ntrip_glo_items(time.time()), now)
                except Exception as exc:  # noqa: BLE001
                    print(f"[ntrip] 兜底抓流失败: {exc}",
                          file=sys.stderr)
                if not added:
                    print("[sync] CDDIS 无较新记录, 本次不上传 KV",
                          file=sys.stderr)
                    return 1
                docs["valid:all"]["generated_at"] = generated
                upload_kv(docs)
                print(f"[sync] CDDIS 兜底上传完成, 并入 {added} 条")
                return 0
            # NavIC 多源补充：失败只警告跳过，不影响主同步结果
            navic_detail = sync_navic_supplement(store, rinex, conn)
            sync_result.setdefault("sources", {})["navic_supplement"] = \
                navic_detail
            if sync_result.get("records_parsed") is not None:
                sync_result["records_parsed"] += \
                    navic_detail["records_parsed"]
            if sync_result.get("records_inserted") is not None:
                sync_result["records_inserted"] += \
                    navic_detail["records_inserted"]
        docs = build_snapshot(store, valid_mod, conn, sync_result)
        # CDDIS GPS/GLO 补充: 历元较新才并入, 失败只警告
        if not args.skip_sync:
            try:
                merge_cddis_supplement(
                    docs, cddis_supplement_items(time.time()),
                    int(time.time()))
            except Exception as exc:  # noqa: BLE001
                print(f"[cddis] 补充源失败 (不影响主同步): {exc}",
                      file=sys.stderr)
            try:
                merge_cddis_supplement(
                    docs, ntrip_glo_items(time.time()),
                    int(time.time()))
            except Exception as exc:  # noqa: BLE001
                print(f"[ntrip] 抓流失败 (不影响主同步): {exc}",
                      file=sys.stderr)
    finally:
        conn.close()

    if docs["valid:all"]["count"] == 0:
        print("[export] 有效星历为 0，拒绝上传，避免覆盖可用数据",
              file=sys.stderr)
        return 1

    for key, doc in docs.items():
        path = out / (key.replace(":", "_") + ".json")
        path.write_text(json.dumps(doc, ensure_ascii=False, indent=1),
                        encoding="utf-8")
    print(f"[export] valid={docs['valid:all']['count']} "
          f"secondary={docs['valid:all'].get('secondary_count', 0)} "
          f"by_system={docs['meta']['valid_by_system']}")

    if args.upload_kv:
        # 合并只进不退: 旧版源文件不冲掉已有新星历
        merge_detail = merge_with_previous(
            docs, fetch_previous_valid(), int(time.time()))
        print(f"[merge] 合并后 valid={merge_detail['merged']} "
              f"保留上一份较新记录 {merge_detail['kept_previous']} 条")
        upload_kv(docs)
        # 历元历史写入失败不阻断快照: 只警告, 退出码仍按快照结果
        try:
            write_history_d1(docs)
        except Exception as exc:  # noqa: BLE001
            print(f"[history] 历元历史写入失败 (不影响快照): {exc}",
                  file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
