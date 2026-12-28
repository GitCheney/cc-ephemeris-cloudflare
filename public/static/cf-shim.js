/* Cloudflare 版浏览器端计算层 (cf-shim.js)
 *
 * 原 FastAPI 版的计算型 API (orbit/positions、skyplot、orbit/tracks、
 * orbit/ground-tracks、ephemeris 列表/详情) 在服务端用 orbit.py 推算。
 * Cloudflare Workers 免费档 CPU 只有 10 ms/请求, 131 颗星的轨道推算
 * (尤其 GLONASS RK4 积分与整周期轨迹) 放 Worker 必超限, 因此移植到
 * 浏览器端: 本脚本在页面 module 脚本执行前拦截 fetch, 从
 * /valid/all.json 取每星最新有效星历 params, 用与 orbit.py 完全相同
 * 的算法 (Kepler ICD + GLONASS 惯性系 RK4) 在本地算出同形状 JSON。
 *
 * Galileo 双存 INAV/FNAV: valid 文档 items 为主记录 (GAL 为 INAV),
 * FNAV 最新一条内嵌在 secondary_items; ephemeris 列表/详情按原版
 * query_records 口径处理 include_secondary / eph_type / orbit 参数。
 *
 * 与原版的差异:
 *   - positions 只含有效星 (原版含已过期星并标 stale=true);
 *   - ephemeris 列表只有每星每类型最新一条 (原版为历史记录分页);
 *   - ephemeris 详情的历元历史由 Worker 从 D1 返回 (近 30 天),
 *     本脚本只为每条补位置外推; Worker 不可用时回退快照当前一条。
 */
(function () {
  'use strict';

  /* ================= orbit.py 移植 (算法与常数逐项一致) ================= */
  var MU = { GPS: 3.986005e14, GAL: 3.986004418e14, BDS: 3.986004418e14,
             QZSS: 3.986004418e14, NAVIC: 3.986004418e14 };
  var OMEGA_E = 7.2921151467e-5;
  var WGS84_A = 6378137.0;
  var WGS84_F = 1 / 298.257223563;
  var WEEK_SECONDS = 604800;
  var GLONASS_MU = 3.986004418e14;
  var STALE = { GPS: 14400, BDS: 7200, GAL: 14400, GLO: 3600, QZSS: 14400, NAVIC: 14400 };

  function keplerPositionAt(record, atSysUnix) {
    var params = record.params;
    var toe = record.toe;
    var mu = MU[record.sys] || 3.986004418e14;
    var tk;
    if (record.sys_epoch_unix != null) {
      tk = atSysUnix - record.sys_epoch_unix;
    } else {
      tk = atSysUnix % WEEK_SECONDS - toe;
    }
    tk = ((tk + WEEK_SECONDS / 2) % WEEK_SECONDS + WEEK_SECONDS) % WEEK_SECONDS - WEEK_SECONDS / 2;
    var sqrtA = params.sqrt_a;
    var a = sqrtA * sqrtA;
    var n0 = Math.sqrt(mu / Math.pow(a, 3));
    var n = n0 + (params.delta_n || 0.0);
    var mk = (params.m0 || 0.0) + n * tk;
    var e = params.e || 0.0;
    var ek = mk;
    for (var i = 0; i < 20; i++) {
      var delta = (ek - e * Math.sin(ek) - mk) / (1 - e * Math.cos(ek));
      ek -= delta;
      if (Math.abs(delta) < 1e-12) break;
    }
    var sinE = Math.sin(ek), cosE = Math.cos(ek);
    var nu = Math.atan2(Math.sqrt(1 - e * e) * sinE, cosE - e);
    var phi = nu + (params.omega || 0.0);
    var sin2 = Math.sin(2 * phi), cos2 = Math.cos(2 * phi);
    var du = (params.cus || 0.0) * sin2 + (params.cuc || 0.0) * cos2;
    var dr = (params.crs || 0.0) * sin2 + (params.crc || 0.0) * cos2;
    var di = (params.cis || 0.0) * sin2 + (params.cic || 0.0) * cos2;
    var u = phi + du;
    var r = a * (1 - e * cosE) + dr;
    var inc = (params.i0 || 0.0) + di + (params.idot || 0.0) * tk;
    var xOrb = r * Math.cos(u);
    var yOrb = r * Math.sin(u);
    var omegaK = (params.omega0 || 0.0)
      + ((params.omega_dot || 0.0) - OMEGA_E) * tk
      - OMEGA_E * toe;
    var cosO = Math.cos(omegaK), sinO = Math.sin(omegaK);
    var cosI = Math.cos(inc), sinI = Math.sin(inc);
    return [
      xOrb * cosO - yOrb * cosI * sinO,
      xOrb * sinO + yOrb * cosI * cosO,
      yOrb * sinI,
    ];
  }

  function glonassIntegrate(p, dt) {
    var ax0 = p.acc_x || 0.0, ay0 = p.acc_y || 0.0, az0 = p.acc_z || 0.0;
    var x = p.pos_x, y = p.pos_y, z = p.pos_z;
    var vx = p.vel_x - OMEGA_E * y;
    var vy = p.vel_y + OMEGA_E * x;
    var vz = p.vel_z;
    function acc(px, py, pz) {
      var r2 = px * px + py * py + pz * pz;
      var k = -GLONASS_MU / (r2 * Math.sqrt(r2));
      return [k * px + ax0, k * py + ay0, k * pz + az0];
    }
    var steps = Math.max(1, Math.min(240, Math.ceil(Math.abs(dt) / 60.0)));
    var h = dt / steps;
    for (var s = 0; s < steps; s++) {
      var k1v = acc(x, y, z), k1x = [vx, vy, vz];
      var k2v = acc(x + 0.5 * h * k1x[0], y + 0.5 * h * k1x[1], z + 0.5 * h * k1x[2]);
      var k2x = [vx + 0.5 * h * k1v[0], vy + 0.5 * h * k1v[1], vz + 0.5 * h * k1v[2]];
      var k3v = acc(x + 0.5 * h * k2x[0], y + 0.5 * h * k2x[1], z + 0.5 * h * k2x[2]);
      var k3x = [vx + 0.5 * h * k2v[0], vy + 0.5 * h * k2v[1], vz + 0.5 * h * k2v[2]];
      var k4v = acc(x + h * k3x[0], y + h * k3x[1], z + h * k3x[2]);
      var k4x = [vx + h * k3v[0], vy + h * k3v[1], vz + h * k3v[2]];
      x += h * (k1x[0] + 2 * k2x[0] + 2 * k3x[0] + k4x[0]) / 6;
      y += h * (k1x[1] + 2 * k2x[1] + 2 * k3x[1] + k4x[1]) / 6;
      z += h * (k1x[2] + 2 * k2x[2] + 2 * k3x[2] + k4x[2]) / 6;
      vx += h * (k1v[0] + 2 * k2v[0] + 2 * k3v[0] + k4v[0]) / 6;
      vy += h * (k1v[1] + 2 * k2v[1] + 2 * k3v[1] + k4v[1]) / 6;
      vz += h * (k1v[2] + 2 * k2v[2] + 2 * k3v[2] + k4v[2]) / 6;
    }
    var theta = OMEGA_E * dt;
    var c = Math.cos(theta), sn = Math.sin(theta);
    return [c * x + sn * y, -sn * x + c * y, z];
  }

  function positionAt(record, atUtc) {
    if (record.sys === 'GLO') {
      return glonassIntegrate(record.params, atUtc - record.epoch_utc);
    }
    var leap = record.sys === 'BDS' ? 4 : 18;
    return keplerPositionAt(record, atUtc + leap);
  }

  function ecefToLla(x, y, z) {
    var a = WGS84_A, f = WGS84_F, e2 = f * (2 - f);
    var lon = Math.atan2(y, x) * 180 / Math.PI;
    var p = Math.hypot(x, y);
    var lat = Math.atan2(z, p * (1 - e2));
    var h = 0, n = a;
    for (var i = 0; i < 10; i++) {
      n = a / Math.sqrt(1 - e2 * Math.pow(Math.sin(lat), 2));
      h = p / Math.cos(lat) - n;
      var newLat = Math.atan2(z, p * (1 - e2 * n / (n + h)));
      if (Math.abs(newLat - lat) < 1e-12) { lat = newLat; break; }
      lat = newLat;
    }
    n = a / Math.sqrt(1 - e2 * Math.pow(Math.sin(lat), 2));
    h = p / Math.cos(lat) - n;
    return [lat * 180 / Math.PI, lon, h];
  }

  function observerEcef(latDeg, lonDeg, altM) {
    var lat = latDeg * Math.PI / 180, lon = lonDeg * Math.PI / 180;
    var e2 = WGS84_F * (2 - WGS84_F);
    var n = WGS84_A / Math.sqrt(1 - e2 * Math.pow(Math.sin(lat), 2));
    return [
      (n + altM) * Math.cos(lat) * Math.cos(lon),
      (n + altM) * Math.cos(lat) * Math.sin(lon),
      (n * Math.pow(1 - WGS84_F, 2) + altM) * Math.sin(lat),
    ];
  }

  function azelFromEcef(x, y, z, latDeg, lonDeg, altM) {
    var o = observerEcef(latDeg, lonDeg, altM);
    var dx = x - o[0], dy = y - o[1], dz = z - o[2];
    var lat = latDeg * Math.PI / 180, lon = lonDeg * Math.PI / 180;
    var slat = Math.sin(lat), clat = Math.cos(lat);
    var slon = Math.sin(lon), clon = Math.cos(lon);
    var e = -slon * dx + clon * dy;
    var nn = -slat * clon * dx - slat * slon * dy + clat * dz;
    var u = clat * clon * dx + clat * slon * dy + slat * dz;
    var rng = Math.sqrt(e * e + nn * nn + u * u);
    var az = (Math.atan2(e, nn) * 180 / Math.PI) % 360.0;
    if (az < 0) az += 360.0;
    var el = Math.asin(Math.max(-1, Math.min(1, u / rng))) * 180 / Math.PI;
    return [az, el, rng / 1000.0];
  }

  function periodSeconds(record) {
    if (record.sys === 'GLO') {
      var p = record.params;
      var r = Math.sqrt(p.pos_x * p.pos_x + p.pos_y * p.pos_y + p.pos_z * p.pos_z);
      return 2 * Math.PI * Math.sqrt(Math.pow(r, 3) / 3.986004418e14);
    }
    var a = Math.pow(record.params.sqrt_a, 2);
    var mu = MU[record.sys] || 3.986004418e14;
    var n = Math.sqrt(mu / Math.pow(a, 3)) + (record.params.delta_n || 0.0);
    return 2 * Math.PI / n;
  }

  function trackPoints(record, step) {
    step = step || 300.0;
    var n = Math.floor(periodSeconds(record) / step) + 1;
    var pts = [];
    for (var k = 0; k < n; k++) {
      var pos = positionAt(record, record.epoch_utc + k * step);
      pts.push([Math.round(pos[0]), Math.round(pos[1]), Math.round(pos[2])]);
    }
    return pts;
  }

  function groundTrackPoints(record, step) {
    step = step || 300.0;
    var n = Math.floor(periodSeconds(record) / step) + 1;
    var pts = [];
    for (var k = 0; k < n; k++) {
      var pos = positionAt(record, record.epoch_utc + k * step);
      var lla = ecefToLla(pos[0], pos[1], pos[2]);
      pts.push([round(lla[0], 2), round(lla[1], 2)]);
    }
    return pts;
  }

  /* ================= API 形状 (与 main.py 一致) ================= */
  function round(v, nd) {
    var f = Math.pow(10, nd);
    return Math.round(v * f) / f;
  }

  function beijing(epochUtc) {
    return new Date((epochUtc + 8 * 3600) * 1000).toISOString().replace('T', ' ').slice(0, 19);
  }

  function parseTimeParam(v) {
    if (v == null || v === '') return null;
    if (/^-?\d+$/.test(v)) return parseInt(v, 10);
    var t = Date.parse(v);
    return Number.isNaN(t) ? null : Math.floor(t / 1000);
  }

  function normalizeSys(v) {
    if (!v) return null;
    var m = { GPS: 'GPS', BDS: 'BDS', GAL: 'GAL', GLO: 'GLO', GLONASS: 'GLO',
              QZSS: 'QZSS', NAVIC: 'NAVIC', IRNSS: 'NAVIC' };
    return m[String(v).toUpperCase()] || null;
  }

  function buildPositions(items, atTs) {
    var out = [];
    items.forEach(function (rec) {
      var pos;
      try { pos = positionAt(rec, atTs); } catch (e) { return; }
      var lla = ecefToLla(pos[0], pos[1], pos[2]);
      var age = atTs - rec.epoch_utc;
      out.push({
        sv: rec.sv, sys: rec.sys, prn: rec.prn,
        epoch_utc: rec.epoch_utc, age_seconds: age,
        stale: age > (STALE[rec.sys] || 14400),
        ecef: { x: pos[0], y: pos[1], z: pos[2] },
        lat: round(lla[0], 4), lon: round(lla[1], 4),
        radius_km: round(Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]) / 1000, 4),
      });
    });
    return { at: atTs, count: out.length, items: out };
  }

  function buildSkyplot(items, q) {
    var lat = parseFloat(q.get('lat') || '30.578369');
    var lon = parseFloat(q.get('lon') || '104.067219');
    var alt = parseFloat(q.get('alt') || '500');
    var minEl = parseFloat(q.get('min_el') || '0');
    var maxEl = parseFloat(q.get('max_el') || '90');
    var atTs = parseTimeParam(q.get('at')) || Math.floor(Date.now() / 1000);
    var sysNorm = normalizeSys(q.get('sys'));
    var out = [];
    items.forEach(function (it) {
      if (sysNorm && it.sys !== sysNorm) return;
      var pos, azel, lla;
      try {
        pos = positionAt(it, atTs);
        azel = azelFromEcef(pos[0], pos[1], pos[2], lat, lon, alt);
        lla = ecefToLla(pos[0], pos[1], pos[2]);
      } catch (e) { return; }
      out.push({
        sv: it.sv, sys: it.sys, prn: it.prn,
        epoch_utc: it.epoch_utc, age_seconds: atTs - it.epoch_utc,
        az: round(azel[0], 2), el: round(azel[1], 2),
        distance_km: round(azel[2], 1),
        lat: round(lla[0], 4), lon: round(lla[1], 4),
        alt_km: round(lla[2] / 1000, 1),
        visible: minEl <= azel[1] && azel[1] <= maxEl,
      });
    });
    out.sort(function (a, b) {
      return a.sys < b.sys ? -1 : a.sys > b.sys ? 1
        : (a.sv < b.sv ? -1 : a.sv > b.sv ? 1 : 0);
    });
    return {
      observer: { lat: lat, lon: lon, alt_m: alt },
      at: atTs, at_bj: beijing(atTs),
      min_el: minEl, max_el: maxEl,
      count: out.length,
      visible: out.filter(function (x) { return x.visible; }).length,
      items: out,
    };
  }

  function buildTracks(items, atTs, ground) {
    var out = [];
    items.forEach(function (rec) {
      var pts;
      try { pts = ground ? groundTrackPoints(rec) : trackPoints(rec); }
      catch (e) { return; }
      var age = atTs - rec.epoch_utc;
      out.push({
        sv: rec.sv, sys: rec.sys, prn: rec.prn,
        epoch_utc: rec.epoch_utc,
        period_seconds: Math.floor(periodSeconds(rec)),
        stale: age > (STALE[rec.sys] || 14400),
        points: pts,
      });
    });
    return { at: atTs, count: out.length, items: out };
  }

  function positionAtNow(rec, at) {
    var pos;
    try { pos = positionAt(rec, at); } catch (e) { return null; }
    var lla = ecefToLla(pos[0], pos[1], pos[2]);
    var age = Math.floor(at - rec.epoch_utc);
    return {
      lat: round(lla[0], 3), lon: round(lla[1], 3),
      height_km: Math.round(lla[2] / 1000.0),
      radius_km: Math.round(Math.sqrt(pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]) / 1000.0),
      age_seconds: age,
      stale: age > (STALE[rec.sys] || 14400),
    };
  }

  function stripValidFields(item) {
    var copy = {};
    Object.keys(item).forEach(function (k) {
      if (k !== 'age_seconds' && k !== 'stale') copy[k] = item[k];
    });
    return copy;
  }

  // 卫星轨道类型 GEO/IGSO/MEO (store.orbit_class 移植)
  function orbitClass(sys, params) {
    if (sys === 'GLO') return 'MEO';
    var sa = Number(params && params.sqrt_a) || 0;
    if (sa <= 0) return 'MEO';
    var aKm = (sa * sa) / 1000;
    if (aKm >= 35000) {
      var incl = (Number(params && params.i0) || 0) * 180 / Math.PI;
      return incl < 15 ? 'GEO' : 'IGSO';
    }
    return 'MEO';
  }

  function truthyParam(v) {
    return ['1', 'true', 'yes', 'on'].indexOf(String(v).toLowerCase()) >= 0;
  }

  // 与原版 query_records 一致的取数口径: 默认只含主记录;
  // include_secondary=true 连同 GAL FNAV; eph_type/orbit 精确筛选。
  function ephemerisRows(items, secondary, q) {
    var ephType = (q.get('eph_type') || '').toUpperCase() || null;
    var orbit = (q.get('orbit') || '').toUpperCase() || null;
    var rows = (truthyParam(q.get('include_secondary')) || ephType)
      ? items.concat(secondary || [])
      : items.slice();
    if (ephType) {
      rows = rows.filter(function (it) { return (it.eph_type || '') === ephType; });
    }
    if (orbit) {
      rows = rows.filter(function (it) {
        return orbitClass(it.sys, it.params) === orbit;
      });
    }
    return rows;
  }

  function buildEphemerisList(items, q, secondary) {
    var sysNorm = normalizeSys(q.get('sys'));
    var sv = q.get('sv');
    var from = parseTimeParam(q.get('from'));
    var to = parseTimeParam(q.get('to'));
    var limit = Math.min(1000, Math.max(1, parseInt(q.get('limit') || '100', 10) || 100));
    var offset = Math.max(0, parseInt(q.get('offset') || '0', 10) || 0);
    var sort = q.get('sort') || 'received';
    var order = q.get('order') || 'desc';
    var rows = ephemerisRows(items, secondary, q).filter(function (it) {
      if (sysNorm && it.sys !== sysNorm) return false;
      if (sv && it.sv !== sv) return false;
      if (from != null && it.epoch_utc < from) return false;
      if (to != null && it.epoch_utc > to) return false;
      return true;
    });
    var key = sort === 'epoch' ? 'epoch_utc' : 'last_seen_at';
    rows.sort(function (a, b) {
      var d = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return order === 'asc' ? d : -d;
    });
    var page = rows.slice(offset, offset + limit).map(stripValidFields);
    return {
      total: rows.length, limit: limit, offset: offset,
      has_more: offset + page.length < rows.length,
      items: page,
    };
  }

  function buildEphemerisBySv(items, sv, q, secondary) {
    var rows = ephemerisRows(items, secondary, q)
      .filter(function (it) { return it.sv === sv; });
    var sortKey = q.get('sort') === 'epoch' ? 'epoch_utc' : 'last_seen_at';
    var dir = (q.get('order') || 'desc').toLowerCase() === 'asc' ? 1 : -1;
    rows.sort(function (a, b) {
      var d = a[sortKey] < b[sortKey] ? -1 : a[sortKey] > b[sortKey] ? 1 : 0;
      return d * dir;
    });
    if (!rows.length) return null;
    var limit = Math.min(1000, Math.max(1, parseInt(q.get('limit') || '100', 10) || 100));
    var offset = Math.max(0, parseInt(q.get('offset') || '0', 10) || 0);
    var at = Date.now() / 1000;
    var page = rows.slice(offset, offset + limit).map(function (rec) {
      var item = stripValidFields(rec);
      item.position = positionAtNow(rec, at);
      return item;
    });
    return {
      total: rows.length, limit: limit, offset: offset,
      has_more: offset + page.length < rows.length,
      position_at: Math.floor(at),
      items: page,
    };
  }

  /* ================= fetch 拦截 ================= */
  var api = {
    positionAt: positionAt, ecefToLla: ecefToLla,
    azelFromEcef: azelFromEcef, periodSeconds: periodSeconds,
    trackPoints: trackPoints, groundTrackPoints: groundTrackPoints,
    buildPositions: buildPositions, buildSkyplot: buildSkyplot,
    buildTracks: buildTracks, buildEphemerisList: buildEphemerisList,
    orbitClass: orbitClass, ephemerisRows: ephemerisRows,
    buildEphemerisBySv: buildEphemerisBySv,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;   // Node 本地验证用
  }
  if (typeof window === 'undefined' || !window.fetch) return;
  window.__cfOrbit = api;

  var nativeFetch = window.fetch.bind(window);
  var cache = { at: 0, promise: null };
  function loadItems() {
    var now = Date.now();
    if (cache.promise && now - cache.at < 60000) return cache.promise;
    cache.at = now;
    cache.promise = nativeFetch('/valid/all.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (doc) {
        return { items: doc.items || [], secondary: doc.secondary_items || [] };
      })
      .catch(function (e) { cache.promise = null; throw e; });
    return cache.promise;
  }

  function jsonResponse(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  window.fetch = function (input, init) {
    var url;
    try {
      url = new URL(typeof input === 'string' ? input : input.url, window.location.href);
    } catch (e) {
      return nativeFetch(input, init);
    }
    if (url.origin !== window.location.origin) return nativeFetch(input, init);
    var path = url.pathname;
    var handled = path === '/api/v1/orbit/positions'
      || path === '/api/v1/skyplot'
      || path === '/api/v1/orbit/tracks'
      || path === '/api/v1/orbit/ground-tracks'
      || path === '/api/v1/ephemeris'
      || /^\/api\/v1\/ephemeris\/[^/]+$/.test(path);
    if (!handled) return nativeFetch(input, init);
    // 详情: 历元历史在 Worker 的 D1 里, 直接请求 Worker 接口,
    // 再在本地为每条历史补位置外推; 失败时回退快照当前一条。
    if (/^\/api\/v1\/ephemeris\/[^/]+$/.test(path)) {
      return nativeFetch(input, init).then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      }).then(function (doc) {
        var at = Date.now() / 1000;
        (doc.items || []).forEach(function (item) {
          item.position = positionAtNow(item, at);
        });
        doc.position_at = Math.floor(at);
        return jsonResponse(doc);
      }).catch(function () {
        return loadItems().then(function (loaded) {
          var sv = decodeURIComponent(path.split('/').pop());
          var doc = buildEphemerisBySv(loaded.items, sv, url.searchParams, loaded.secondary);
          if (!doc) return jsonResponse({ detail: '未找到卫星: ' + sv }, 404);
          return jsonResponse(doc);
        });
      });
    }
    return loadItems().then(function (loaded) {
      var items = loaded.items;
      var secondary = loaded.secondary;
      var q = url.searchParams;
      var atTs = parseTimeParam(q.get('at')) || Math.floor(Date.now() / 1000);
      if (path === '/api/v1/orbit/positions') return jsonResponse(buildPositions(items, atTs));
      if (path === '/api/v1/skyplot') {
        var minEl = parseFloat(q.get('min_el') || '0');
        var maxEl = parseFloat(q.get('max_el') || '90');
        if (minEl > maxEl) return jsonResponse({ detail: 'min_el 不得大于 max_el' }, 400);
        return jsonResponse(buildSkyplot(items, q));
      }
      if (path === '/api/v1/orbit/tracks') return jsonResponse(buildTracks(items, atTs, false));
      if (path === '/api/v1/orbit/ground-tracks') return jsonResponse(buildTracks(items, atTs, true));
      if (path === '/api/v1/ephemeris') return jsonResponse(buildEphemerisList(items, q, secondary));
      var sv = decodeURIComponent(path.split('/').pop());
      var doc = buildEphemerisBySv(items, sv, q, secondary);
      if (!doc) return jsonResponse({ detail: '未找到卫星: ' + sv }, 404);
      return jsonResponse(doc);
    });
  };
})();
