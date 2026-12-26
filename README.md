# CC广播星历服务 Cloudflare + GitHub 部署方案

免绑卡、长期免费的公开托管方案：GitHub Actions 定时抓取解析，
Cloudflare Workers + KV 对外分发。替代 NobleHost / 本地 exe 的常驻进程形态。

## 架构

```text
BKG brdc_last.rnx.Z + BRDC00WRD 日文件 (NavIC)
        │  每 15 分钟 (cron 3,18,33,48 分)
        ▼
GitHub Actions (公开仓, 标准 runner 不计费)
  ├─ 用 PAT 拉取私有仓 GitCheney/broadcast-ephemeris-service 源码
  ├─ sync_once() 拉取 + 解析 + 入临时 SQLite
  ├─ export_snapshot.py 生成 JSON 快照
  └─ Cloudflare API 批量写入 Workers KV (5 个 key)
        ▼
Cloudflare Worker (只读 KV, 薄 API 层)
  ├─ /                     状态页
  ├─ /valid/all.json       全部有效星历 (与 FastAPI 版同形状)
  ├─ /valid/{gps,bds,gal,glo,qzss,navic}.json
  ├─ /api/v1/health        快照年龄 > 1 小时返回 503 degraded
  ├─ /api/v1/stats         同步统计
  ├─ /api/v1/systems       卫星清单
  └─ /api/v1/ephemeris     每星最新一条 (不支持历史查询, 与 FastAPI 版的差异)
```

## 为什么公开仓 + 私有源码

- GitHub 公开仓 Actions 标准 runner 不计费分钟；私有仓每月 2000 分钟，
  15 分钟一次约 2880 次/月，不够。
- 星历解析源码留在私有仓，公开仓只放 workflow、导出脚本和 Worker 代码；
  Actions 运行时用 fine-grained PAT 只读拉取私有仓。
- 注意：公开仓的 Actions 日志公开可见。日志只打印同步状态和计数，
  不打印密钥；星历数据本身是公开数据。

## 免费额度核对 (2026-12)

| 资源 | 免费额度 | 本方案用量 |
|---|---|---|
| GitHub Actions (公开仓) | 标准 runner 不计费 | 96 次/天, 每次约 1–2 分钟 |
| Workers 请求 | 100,000 次/天 | 公开 API 流量内 |
| Workers CPU | 10 ms/请求 | 只读 KV + age 重算 |
| KV 存储 | 1 GB | 快照约几百 KB |
| KV 写入 | 1,000 次/天 | 5 key × 96 次 = 480 次/天 |
| KV 读取 | 100,000 次/天 | 每次请求 1 次 |

KV 只写 5 个 key（valid:all / health / meta / stats / systems），
分系统 valid 文档由 Worker 从 valid:all 内存过滤生成，
写入量 480 次/天，低于 1,000 次/天免费额。

## 部署步骤

### 1. Cloudflare 侧（需账号本人操作）

1. 控制台 → Workers & Pages → KV → 创建 namespace，记下 namespace ID；
2. 创建 API Token：权限只给 `Account / Workers KV Storage / Edit`
   + `Account / Workers Scripts / Edit`（部署 Worker 用），不要给全局权限；
3. 记下 Account ID（控制台右侧栏）；
4. R2 不用：激活 R2 需要付款方式，与免绑卡约束冲突。

### 2. GitHub 侧

1. 新建公开仓（建议名 `cc-ephemeris-cloudflare`），推入本目录文件；
2. 创建 fine-grained PAT：只授权私有仓 `broadcast-ephemeris-service`
   的 Contents 只读权限；
3. 公开仓 Settings → Secrets and variables → Actions 添加：
   - `PRIVATE_REPO_PAT`
   - `CF_ACCOUNT_ID`
   - `CF_KV_NAMESPACE_ID`
   - `CF_API_TOKEN`
4. 手动触发一次 workflow（workflow_dispatch）验证同步 + KV 写入。

### 3. Worker 部署与域名

1. `wrangler.toml` 中 KV namespace ID 替换为真实值；
2. `npx wrangler deploy`（或控制台粘贴 `worker/index.js`）；
3. 测试子域名 `eph-cf.bot-chat.eu.org` 先行，**不动现有
   `eph.bot-chat.eu.org`**，验收通过后再切换正式入口；
4. `*.workers.dev` 默认域名国内被墙，必须用自定义域名访问。

## 验收标准

- [ ] Actions 连续 24 小时成功率 ≥ 95%，单次运行 < 5 分钟
- [ ] `/api/v1/health` snapshot_age_seconds 长期 < 1800
- [ ] `/valid/all.json` 有效星数与 Space 版同量级（约 110–130 颗，六系统齐全）
- [ ] 成都直连 `eph-cf.bot-chat.eu.org` 成功，接口响应 < 3 秒
- [ ] BKG 断流时 health 转 degraded 且旧数据仍可读（不被空快照覆盖）
- [ ] KV 写入次数/天 < 1,000（设计值 480）

## 与 FastAPI 版的差异与二期

- 一期只有状态页 + JSON 接口；orbit/skyplot/map 可视化页二期用
  Pages 静态托管 + 浏览器端计算（轨道计算放客户端，不占 Worker CPU）；
- `/api/v1/ephemeris` 不支持历史查询；RINEX 导出、B4 接口二期在
  Actions 侧预生成静态文件写入 KV；
- 每次运行是临时库：stats 的历史累计与常驻版不同，valid 快照不受影响；
- GitHub 定时任务可能延迟数分钟，公开仓 60 天无活动会禁用 schedule，
  正常同步提交不产生 commit，需留意保活（可加每月一次空提交 workflow）。

