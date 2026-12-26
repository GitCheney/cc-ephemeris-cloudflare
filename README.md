# CC广播星历服务 Cloudflare + GitHub 部署方案

免绑卡、长期免费的公开托管方案：GitHub Actions 定时抓取解析，
Cloudflare Workers + KV 对外分发。替代 NobleHost / 本地 exe 的常驻进程形态。
界面与原 FastAPI 版一致（总览 / 有效星历 / 星空图 / 卫星地图 / 三维地球），
前端已同步私有仓 main 2026-12-18 版（Galileo INAV/FNAV 双存、
各星座星历类型/轨道类型子页签）。

## 架构

```text
BKG brdc_last.rnx.Z + BRDC00WRD 日文件 (NavIC)
        │  每 15 分钟 (cron 3,18,33,48 分 UTC)
        ▼
GitHub Actions (公开仓, 标准 runner 不计费)
  ├─ 用 PAT 拉取私有仓 GitCheney/broadcast-ephemeris-service 源码
  ├─ sync_once() 拉取 + 解析 + 入临时 SQLite
  ├─ export_snapshot.py 生成 JSON 快照
  └─ Cloudflare API 批量写入 Workers KV (5 个 key)
        ▼
Cloudflare Worker + Static Assets (public/)
  ├─ / /orbit /skyplot /azEl /map /valid   原版页面 (assets 托管)
  ├─ /static/*                             原版 JS/CSS/Three.js/世界地图数据
  ├─ /valid/all.json 及分系统 JSON          全部有效星历 (与 FastAPI 版同形状)
  ├─ /api/v1/health|stats|systems          快照状态 (health 补齐原版字段)
  ├─ /api/v1/ephemeris                     每星最新一条 + 过滤分页
  ├─ /api/v1/export.json                   导出 JSON (valid=1 同 valid 文档)
  ├─ /api/v1/rinex/nav                     RINEX 3.04 NAV 下载 (Worker 格式化)
  ├─ /api/v1/b4*                           B4-JSON 加注帧 (Worker 格式化)
  └─ /api/v1/sync/status                   同步状态 (由 health 快照拼装)
浏览器端 (public/static/cf-shim.js, orbit.py 的 JS 移植)
  └─ 拦截页面 fetch 计算 orbit/positions、skyplot、orbit/tracks、
     orbit/ground-tracks、ephemeris 列表/详情 (含位置外推)
```

计算型 API 放浏览器端的原因：Workers 免费档 CPU 10 ms/请求，
131 颗星整周期轨迹本地实测约 64–74 ms，必超限；浏览器端从
`/valid/all.json` 取 params 用同一算法计算，不占 Worker CPU。
RINEX/B4/export 是纯文本格式化，本地实测 131 星约 1–5 ms，
留在 Worker 并加 Cache API 边缘缓存 60 秒。

## 文件清单

```text
wrangler.toml                  Worker + KV + [assets] 配置 (run_worker_first)
worker/index.js                页面路由转发、KV 薄 API、export/RINEX/B4 格式化
public/index.html              总览页 (原 templates/index.html)
public/orbit.html              三维地球页 (原 templates/orbit.html)
public/skyplot.html            星空图页 (原 templates/skyplot.html, /azEl 别名)
public/map.html                卫星地图页 (原 templates/map.html)
public/valid.html              有效星历页 (原 templates/valid.html, 表格改浏览器渲染)
public/static/*.js|css         原版 static/ 全量 (boot-sync.js 除外, 见下)
public/static/data/world-land.js
public/static/vendor/three.module.min.js
public/static/cf-shim.js       新增: orbit.py JS 移植 + fetch 拦截计算
public/static/cf-valid.js      新增: 有效星历表格浏览器端渲染
scripts/export_snapshot.py     Actions 快照导出 + KV 上传
.github/workflows/sync.yml     每 15 分钟同步 workflow
```

注意：`public/` 下的原版前端代码会随公开仓公开。星历解析、同步、
存储等后端源码仍只在私有仓，Actions 运行时用 PAT 只读拉取。

## 为什么公开仓 + 私有源码

- GitHub 公开仓 Actions 标准 runner 不计费分钟；私有仓每月 2000 分钟，
  15 分钟一次约 2880 次/月，不够。
- 解析源码留在私有仓；公开仓放 workflow、导出脚本、Worker 与前端代码。
- 公开仓的 Actions 日志公开可见。日志只打印同步状态和计数，
  不打印密钥；星历数据本身是公开数据。

## 免费额度核对 (2026-12)

| 资源 | 免费额度 | 本方案用量 |
|---|---|---|
| GitHub Actions (公开仓) | 标准 runner 不计费 | 96 次/天, 每次约 1–2 分钟 |
| Workers 请求 | 100,000 次/天 | 公开 API 流量内 |
| Workers CPU | 10 ms/请求 | 只读 KV + 格式化, 重路由边缘缓存 60 秒 |
| KV 存储 | 1 GB | 快照约几百 KB |
| KV 写入 | 1,000 次/天 | 5 key × 96 次 = 480 次/天 |
| KV 读取 | 100,000 次/天 | 每次请求 1 次 |
| Static Assets | 免费档含静态资源托管 | public/ 约 1.3 MB |

KV 只写 5 个 key（valid:all / health / meta / stats / systems），
分系统 valid 文档由 Worker 从 valid:all 内存过滤生成。
Galileo FNAV 副本不新增 key：内嵌在 valid 文档的 `secondary_items`
（`count` 仍为主记录口径、GAL 为 INAV，与原版 /valid/all.json 一致），
写入量保持 480 次/天。

## 部署步骤

已上线状态：公开仓 `GitCheney/cc-ephemeris-cloudflare`、Secrets、
KV namespace、Workers Builds 与 `eph.bot-chat.eu.org` 自定义域名
均已配置。更新界面/API 时把本目录文件推到公开仓 main 分支，
Workers Builds 自动 `npx wrangler deploy`（含 public/ assets 上传）。

从零部署时：

1. Cloudflare 控制台创建 KV namespace，记下 namespace ID 与 Account ID；
   创建 API Token（只给 Workers KV Storage Edit + Workers Scripts Edit）。
   R2 不用：激活需要付款方式，与免绑卡约束冲突。
2. GitHub 建公开仓推入本目录；创建 fine-grained PAT（私有仓
   `broadcast-ephemeris-service` Contents 只读）；在公开仓
   Settings → Secrets and variables → Actions 添加
   `PRIVATE_REPO_PAT` / `CF_ACCOUNT_ID` / `CF_KV_NAMESPACE_ID` /
   `CF_API_TOKEN`；手动触发一次 workflow 验证同步 + KV 写入。
3. `wrangler.toml` 填真实 KV namespace ID 后 `npx wrangler deploy`
   （或 Workers Builds 连接公开仓自动部署）；自定义域名绑
   `eph.bot-chat.eu.org`。`*.workers.dev` 国内被墙，必须用自定义域名。

## 验收标准

- [ ] Actions 连续 24 小时成功率 ≥ 95%，单次运行 < 5 分钟
- [ ] `/api/v1/health` snapshot_age_seconds 长期 < 1800
- [ ] `/valid/all.json` 有效星数约 110–130 颗，六系统齐全
- [ ] 五个页面（/、/valid、/skyplot、/map、/orbit）成都直连可打开，
      数据与接口正常，接口响应 < 3 秒
- [ ] BKG 断流时 health 转 degraded 且旧数据仍可读（不被空快照覆盖）
- [ ] KV 写入次数/天 < 1,000（设计值 480）

## 与 FastAPI 版的差异

- 快照只有每星每类型最新一条有效星历，无历史库：
  `/api/v1/ephemeris` 列表/详情只有最新一条（原版为历元历史分页），
  但 `include_secondary` / `eph_type` / `orbit` 参数口径与原版一致
  （GAL INAV/FNAV 双条、BDS GEO/IGSO/MEO、QZSS/NavIC GEO/IGSO 筛选）；
  RINEX 导出同时含 INAV（Data sources 517）与 FNAV（258），与原版一致。
  `export.json` 非 valid 模式也只导出这批最新记录；
  `orbit/positions` 只含有效星（原版含已过期星并标 stale）。
- 计算型 API（positions/skyplot/tracks/ground-tracks）只在页面内
  由 cf-shim.js 拦截 fetch 计算；直接用浏览器打开这些 URL 时
  Worker 返回 404（首页入口已改指向 `/api/v1/ephemeris`）。
- `POST /api/v1/sync` 不支持手动同步，返回 501；同步由 Actions 定时触发。
- 无 Swagger `/docs`，首页入口改为 `/api/v1/health`。
- 原版 `boot-sync.js`（启动同步等待提示）不复制：Cloudflare 版无启动同步。
- 每次 Actions 运行是临时库：stats 历史累计与常驻版不同，valid 快照不受影响。
- GitHub 定时任务可能延迟数分钟，公开仓 60 天无活动会禁用 schedule，
  需留意保活（可加每月一次空提交 workflow）。
