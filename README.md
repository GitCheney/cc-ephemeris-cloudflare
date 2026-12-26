# CC广播星历服务

CC广播星历服务提供 GPS、北斗（BDS）、Galileo、GLONASS、QZSS、NavIC 六大卫星导航系统的广播星历数据服务。系统定时从 BKG（德国联邦测绘与大地测量局）IGS 数据中心同步广播星历，经解析、有效性判定后对外提供 Web 界面与 JSON 接口。

在线服务：https://eph.bot-chat.eu.org/

## 功能

- **星历总览**：各系统有效星历数量、同步状态与卫星列表，支持按星历类型（Galileo INAV/FNAV）与轨道类型（北斗 GEO/IGSO/MEO、QZSS/NavIC GEO/IGSO）筛选。
- **有效星历**：每颗卫星最新一条有效星历的完整参数，含历元、健康状态与星历年龄。
- **星空图**：按观测站位置计算卫星方位角与高度角。
- **卫星地图**：卫星星下点位置与地面轨迹。
- **三维地球**：卫星空间分布与轨道可视化。
- **数据接口**：JSON 格式星历数据、RINEX 3.04 NAV 文件下载、B4-JSON 星历加注帧。

## 数据说明

数据源为 BKG 发布的实时广播星历文件 `brdc_last.rnx.Z`，NavIC 星历由 BKG 日文件 `BRDC00WRD_S` 补充。每 15 分钟同步一次。

有效星历判定规则：每颗卫星取最新一条星历，按星历年龄判定是否过期，不按健康标志位过滤。各系统过期阈值如下：

| 系统 | 过期阈值 |
|---|---|
| GPS | 14400 秒 |
| BDS | 7200 秒 |
| Galileo | 14400 秒 |
| GLONASS | 3600 秒 |
| QZSS | 14400 秒 |
| NavIC | 14400 秒 |

Galileo 星历同时收录 INAV 与 FNAV 两种类型。有效星历统计以 INAV 为主记录口径，FNAV 副本通过接口参数 `include_secondary=true` 获取；RINEX 导出同时包含两种类型，Data sources 分别为 517（INAV）与 258（FNAV）。

## 接口

| 路径 | 说明 |
|---|---|
| `/valid/all.json` | 全部有效星历 |
| `/valid/{gps,bds,gal,glo,qzss,navic}.json` | 分系统有效星历 |
| `/api/v1/health` | 服务状态、有效星历计数、数据生成时间 |
| `/api/v1/stats` | 星历统计（含各系统与类型计数） |
| `/api/v1/systems` | 各系统卫星清单与轨道分类 |
| `/api/v1/ephemeris` | 星历列表，支持 `sys`、`sv`、`eph_type`、`orbit`、`include_secondary` 参数 |
| `/api/v1/ephemeris/{sv}` | 单颗卫星星历详情 |
| `/api/v1/export.json` | 星历数据导出 |
| `/api/v1/rinex/nav` | RINEX 3.04 NAV 文件下载 |
| `/api/v1/b4`、`/api/v1/b4_all`、`/api/v1/b4_gps`、`/api/v1/b4_bds`、`/api/v1/b4_glo`、`/api/v1/b4_gal` | B4-JSON 星历加注帧 |
| `/api/v1/sync/status` | 最近一次同步状态 |

接口响应为 JSON，允许跨域访问（`Access-Control-Allow-Origin: *`）。

## 架构

系统采用批处理与静态分发分离的架构，无常驻进程：

```text
BKG 广播星历文件
      │  每 15 分钟
      ▼
GitHub Actions 定时任务
  数据拉取 → 星历解析 → 有效性判定 → 生成 JSON 快照
      │
      ▼
Cloudflare Workers KV（快照存储）
      │
      ▼
Cloudflare Worker（接口分发） + Static Assets（Web 界面）
      │
      ▼
https://eph.bot-chat.eu.org/
```

- **数据同步**：GitHub Actions 每 15 分钟执行 `scripts/export_snapshot.py`，拉取 BKG 星历文件，调用星历解析模块生成快照，写入 Workers KV。同步失败或有效星历为零时不覆盖已有快照，接口继续返回上一份可用数据。
- **快照存储**：KV 中保存 5 个键（`valid:all`、`health`、`meta`、`stats`、`systems`），分系统文档由 Worker 在内存中过滤生成。Galileo FNAV 副本内嵌于有效星历文档的 `secondary_items` 字段。
- **接口分发**：Worker 读取 KV 快照返回接口数据，并按当前时刻重算星历年龄、剔除刚过期的卫星；快照年龄超过 3600 秒时健康检查返回 `degraded` 状态。
- **轨道计算**：卫星位置、方位角/高度角与轨迹由浏览器端根据星历参数实时计算（开普勒星历算法与 GLONASS 数值积分），不占用服务端计算资源。

## 目录结构

```text
wrangler.toml               Worker、KV 与静态资源配置
worker/index.js             接口分发与数据格式化
public/                     Web 界面页面
public/static/              界面脚本与样式
scripts/export_snapshot.py  数据同步与快照导出
.github/workflows/sync.yml  定时同步任务
```

## 部署

### 前置条件

- Cloudflare 账号，已创建 Workers KV namespace 并绑定自定义域名。
- GitHub 仓库，已配置 Actions Secrets（见下表）。

### 配置项

| Secret | 说明 |
|---|---|
| `PRIVATE_REPO_PAT` | 星历解析源码仓库的只读访问令牌 |
| `CF_ACCOUNT_ID` | Cloudflare Account ID |
| `CF_KV_NAMESPACE_ID` | Workers KV namespace ID |
| `CF_API_TOKEN` | Cloudflare API Token（Workers KV Storage 与 Workers Scripts 编辑权限） |

`wrangler.toml` 中的 KV namespace ID 与自定义域名按实际环境修改。

### 发布

推送至 `main` 分支后，Workers Builds 自动执行 `npx wrangler deploy` 发布 Worker 与静态资源。数据同步由 GitHub Actions 定时任务独立运行，也可在 Actions 页面手动触发。

## 运行说明

- 数据更新周期为 15 分钟，健康检查接口的 `snapshot_age_seconds` 字段反映当前数据年龄。
- 上游数据源中断时，服务保留最后一份可用快照，健康检查状态转为 `degraded`。
- 本服务仅保存每颗卫星每种星历类型的最新一条记录，不提供历史星历查询。
- 广播星历为公开数据，精度以各系统广播星历本身为准；轨道外推结果仅供展示与工程参考。
