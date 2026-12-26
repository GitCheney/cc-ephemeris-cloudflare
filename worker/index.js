// CC广播星历服务 Cloudflare Worker 薄 API 层
// 数据由 GitHub Actions 每 15 分钟生成并写入 KV，本 Worker 只读 KV 返回。
// 免费档 CPU 10 ms/请求：这里只做 JSON 读取 + age/stale 重算，不做星历解析。

const SYSTEM_ALIAS = {
  all: "all",
  gps: "GPS",
  bds: "BDS",
  gal: "GAL",
  glo: "GLO",
  glonass: "GLO",
  qzss: "QZSS",
  j: "QZSS",
  navic: "NAVIC",
  irnss: "NAVIC",
  irn: "NAVIC",
  i: "NAVIC",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}

async function readDoc(env, key) {
  const text = await env.EPH_KV.get(key);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// 快照生成后时间继续走：按当前时刻重算 age_seconds 并剔除刚过期的星，
// 避免 Actions 延迟时把已过期星历当有效数据返回。
function refreshValidDoc(doc, nowUnix) {
  if (!doc || !Array.isArray(doc.items)) return doc;
  const thresholds = doc.filter?.stale_seconds_by_system || {};
  const fallback = doc.filter?.stale_seconds || 14400;
  const items = [];
  for (const item of doc.items) {
    const age = nowUnix - item.epoch_utc;
    const threshold = thresholds[item.sys] ?? fallback;
    if (age > threshold) continue;
    items.push({ ...item, age_seconds: age, stale: false });
  }
  return {
    ...doc,
    count: items.length,
    items,
    filter: { ...doc.filter, at: nowUnix },
  };
}

function homePage(meta) {
  const generated = meta?.generated_at || "暂无数据";
  const count = meta?.valid_count ?? "-";
  const bySystem = meta?.valid_by_system
    ? Object.entries(meta.valid_by_system)
        .map(([k, v]) => `${k} ${v}`)
        .join(" · ")
    : "";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CC广播星历服务</title>
<style>body{font-family:system-ui,sans-serif;margin:2rem auto;max-width:44rem;padding:0 1rem;line-height:1.7}
code{background:#f0f0f0;padding:.1rem .35rem;border-radius:.3rem}</style></head>
<body><h1>CC广播星历服务</h1>
<p>有效星历 <strong>${count}</strong> 颗（${bySystem}）<br>数据生成时间（UTC）：${generated}</p>
<p>接口：<code>/valid/all.json</code> <code>/valid/gps.json</code> <code>/valid/bds.json</code>
<code>/valid/gal.json</code> <code>/valid/glo.json</code> <code>/valid/qzss.json</code>
<code>/valid/navic.json</code> <code>/api/v1/health</code> <code>/api/v1/stats</code>
<code>/api/v1/systems</code></p>
<p>数据源：BKG IGS 广播星历，GitHub Actions 每 15 分钟同步，Cloudflare Workers + KV 分发。</p>
</body></html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const nowUnix = Math.floor(Date.now() / 1000);

    if (path === "/") {
      const meta = await readDoc(env, "meta");
      return new Response(homePage(meta), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=60, stale-while-revalidate=300",
        },
      });
    }

    const validMatch = path.match(/^\/valid\/([a-z]+)\.json$/i);
    if (validMatch) {
      const sys = SYSTEM_ALIAS[validMatch[1].toLowerCase()];
      if (!sys) return jsonResponse({ detail: "未知的星座" }, 404);
      // KV 只存 valid:all（省写入额度），分系统在此内存过滤
      const doc = await readDoc(env, "valid:all");
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const refreshed = refreshValidDoc(doc, nowUnix);
      if (sys === "all") return jsonResponse(refreshed);
      const items = refreshed.items.filter((i) => i.sys === sys);
      return jsonResponse({
        ...refreshed,
        count: items.length,
        items,
        filter: { ...refreshed.filter, sys },
      });
    }

    if (path === "/api/v1/health") {
      const health = await readDoc(env, "health");
      if (!health) return jsonResponse({ status: "no_data" }, 503);
      const age = nowUnix - (health.generated_at_unix || 0);
      const status = age > 3600 ? "degraded" : health.status;
      return jsonResponse(
        { ...health, status, snapshot_age_seconds: age },
        status === "ok" ? 200 : 503,
      );
    }

    if (path === "/api/v1/stats" || path === "/api/v1/systems") {
      const doc = await readDoc(env, path.endsWith("stats") ? "stats" : "systems");
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      return jsonResponse(doc);
    }

    if (path === "/api/v1/ephemeris") {
      // 与 FastAPI 版的差异：这里只返回每颗星最新一条有效星历，不支持历史查询
      const doc = await readDoc(env, "valid:all");
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const refreshed = refreshValidDoc(doc, nowUnix);
      const sys = url.searchParams.get("sys")?.toUpperCase();
      const items = sys
        ? refreshed.items.filter((i) => i.sys === sys)
        : refreshed.items;
      return jsonResponse({ total: items.length, items });
    }

    return jsonResponse({ detail: "not found", path }, 404);
  },
};
