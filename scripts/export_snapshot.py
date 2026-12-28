# -*- coding: utf-8 -*-
"""CC广播星历服务 Cloudflare + GitHub 方案：快照导出与 KV 上传。

在 GitHub Actions 中每 15 分钟运行一次：
  1. 调用现有私有仓库 broadcast_ephemeris.sync.sync_once() 拉取 BKG 数据；
  2. 用现有 valid/store 逻辑生成与 FastAPI 版同形状的 JSON 文档；
  3. 写入 out/ 目录，并可通过 Cloudflare API 批量写入 Workers KV。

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
    from broadcast_ephemeris import store, sync, valid as valid_mod  # noqa: E402

    return store, sync, valid_mod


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

    store, sync, valid_mod = _load_package(Path(args.src))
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
                # 不上传空/旧快照覆盖 KV，保留上一份可用数据
                print("[sync] 同步失败，本次不上传 KV", file=sys.stderr)
                return 1
        docs = build_snapshot(store, valid_mod, conn, sync_result)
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
