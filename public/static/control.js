/* 设备控制页 (/control)
 * 桥接连接方式与 B4 协议页一致: 浏览器经 WebSocket 连本地桥接
 * ws://127.0.0.1:8765, 桥接代发/代收 UDP; connect 后 ready 回报
 * localIp 与实际绑定接收端口, 页面发 619 登录 {sIP,iPort} 并每
 * 15 秒重发保活, 状态来自桥接转发的 600 心跳 (只认已连接设备 IP)。
 * 控制帧格式: FF + 4 位十进制体长 (JSON 体 UTF-8 字节数) + 3 位
 * 命令号 + JSON 体。字段/枚举均按 B4 协议命令定义, 无对应命令的
 * 控件在页面上标注未实现/禁用, 不编造字段。 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* 频点位图顺序: 600 iDevType / iFreqSwitchSta、625
   * iSwitchEmitAsType 共用同一 Bit 序;
   * suffix 为 602 iSwitch* / 603 fAtten* / 604 fDelay* /
   * 739 iFreqInfoReq* 的字段后缀。 */
  var FREQS = [
    ["GPS-L1", "L1"], ["BDS-B1I", "B1I"], ["GLO-G1", "G1"], ["GAL-E1", "E1"],
    ["GPS-L2", "L2"], ["GLO-G2", "G2"], ["GPS-L5", "L5"], ["BDS-B2I", "B2I"],
    ["BDS-B3I", "B3I"], ["BDS-B1C", "B1C"], ["GAL-E5A", "E5A"], ["GAL-E5B", "E5B"],
    ["BDS-B2A", "B2A"], ["BDS-B2B", "B2B"], ["GAL-E6", "E6"], ["GLO-G3", "G3"],
    ["NAVIC-L5", "NAVICL5"], ["QZSS-L1CA", "QZSSL1CA"], ["QZSS-L1C", "QZSSL1C"],
    ["QZSS-L2C", "QZSSL2C"], ["QZSS-L5", "QZSSL5"], ["GPS-L1C", "L1C"],
    ["NAVIC-S", "NAVICS"], ["NAVIC-L1", "NAVICL1"], ["GLO-L1OC", "GLOL1OC"],
    ["GLO-L2OC", "GLOL2OC"], ["GPS-L1P", "GPSL1P"], ["GPS-L2P", "GPSL2P"],
  ];
  var FIRST4 = ["L1", "B1I", "G1", "E1"]; // 600 内含明细的 4 个 1 频点
  /* 603/604 下拉分组 (与 602 预设按钮同定义): 1.5G/1.2G/四频点 */
  var FREQ_GROUPS = {
    G15: ["L1","B1I","G1","E1","B1C","L1C","QZSSL1CA","QZSSL1C","NAVICL1"],
    G12: ["L2","G2","B3I","E5A","E5B","B2I","B2A","B2B","NAVICL5","QZSSL2C","QZSSL5"],
    FOUR: ["L1","B1I","G1","E1"],
  };
  function freqInSel(sel, suffix) {
    if (sel === "ALL") return true;
    if (FREQ_GROUPS[sel]) return FREQ_GROUPS[sel].indexOf(suffix) >= 0;
    return sel === suffix;
  }
  var SYS_STA = { 0: "初始化完成", 1: "设备准备中", 2: "设备准备就绪", 3: "发射中，未进入整点授时", 4: "预留", 5: "发射中，进入整点授时" };
  var OCXO_STA = { 0: "预热", 1: "失锁", 2: "跟踪", 3: "锁定", 4: "保持" };
  var EMIT_BITS = [[0, "诱骗"], [1, "干扰"], [2, "单载波"], [7, "自适应检测关闭发射"]];
  var PROTOCOL_TYPE = { 0: "B2 多频点", 1: "B2 4 频点", 2: "B1 多频点", 3: "B1 4 频点", 4: "B4 协议" };

  var state = {
    ws: null, ready: false, connecting: false, host: "", localIp: "",
    boundRecv: 9020, loginFrame: "", resendTimer: null, loginAt: 0,
    hb: null, hbAt: 0, hbTimedOut: false, synced: false, freq789: {}, guardTimer: null,
    checked: {}, attenIn: {}, delayIn: {},
    ephTimer: null, ephToken: 0, vertTimer: null, fileCfg: null, activeTab: "common", q736Timer: null,
    q739Timer: null, q739Delay: null, p786At: 0, emitSince: 0, pending602: null, emit625: null, emitBoth602: false,
    autoLocal: null, sportPending: null, devInfo: {}, config787: {}, configQueryTimer: null, noFlyPoints: [], pendingCfgImport: false, pendingNoFlyImport: false,
  };

  /* ---------- 日志 ---------- */
  var logBox = $("ctl-log");
  function log(dir, text) {
    var line = document.createElement("div");
    line.className = "is-" + dir;
    line.textContent = new Date().toLocaleTimeString("zh-CN", { hour12: false }) +
      " " + dir.toUpperCase() + " " + text;
    logBox.appendChild(line);
    while (logBox.children.length > 200) logBox.removeChild(logBox.firstChild);
    logBox.scrollTop = logBox.scrollHeight;
  }
  $("ctl-log-clear").addEventListener("click", function () { logBox.textContent = ""; });
  $("ctl-log-copy").addEventListener("click", function () {
    var text = Array.prototype.map.call(logBox.children, function (n) { return n.textContent; }).join("\n");
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(
      function () { log("sys", "日志已复制"); },
      function () { log("err", "复制日志失败"); });
  });

  /* ---------- 组帧 / 发送 ---------- */
  function buildFrame(code, payload) {
    var body = JSON.stringify(payload);
    var len = new TextEncoder().encode(body).length;
    return "FF" + String(len).padStart(4, "0") + code + body;
  }
  function parseFrame(frame) {
    var m = /^FF(\d{4})(\d{3})([\s\S]*)$/.exec(String(frame).trim());
    if (!m) return null;
    var json = null;
    try {
      var v = JSON.parse(m[3]);
      if (v && typeof v === "object" && !Array.isArray(v)) json = v;
    } catch (e) { /* 非 JSON 体只显示原始帧 */ }
    return { code: m[2], body: m[3], json: json };
  }
  function isEmitOn(code, payload) {
    if (code === "602") return Object.keys(payload).some(function (k) {
      return k.indexOf("iSwitch") === 0 && payload[k] === 1; });
    if (code === "625") return payload.iSwitchEmit === 1 ||
      (typeof payload.iSwitchEmitAsType === "number" && payload.iSwitchEmitAsType !== 0);
    return false;
  }
  /* 602 开发射的 625 等价载荷: 全频点 iSwitchEmit=1,
   * 预设/任意频点 iSwitch<后缀>=1 转 iSwitchEmitAsType 位图 (与 iDevType 同 Bit 序) */
  function fallback625Payload(payload) {
    if (payload.iSwitch === 1) return { payload: { iSwitchEmit: 1 }, desc: "全频点" };
    var bits = 0, names = [];
    FREQS.forEach(function (f, i) {
      if (payload["iSwitch" + f[1]] === 1) { bits |= (1 << i); names.push(f[0]); }
    });
    if (!bits) return null;
    return { payload: { iSwitchEmitAsType: bits >>> 0 }, desc: names.join("、") };
  }
  function is602Off(payload) {
    var hasOff = false;
    for (var k in payload) {
      if (k.indexOf("iSwitch") !== 0) continue;
      if (payload[k] === 1) return false;
      if (payload[k] === 0) hasOff = true;
    }
    return hasOff;
  }
  /* 未勾选「下发指令显示」操作直接发送无弹窗; 勾选后弹窗显示指令确认。
   * 例外: 重启 605 强行确认 (opts.forceConfirm), 无论勾选与否都弹窗显示指令帧。
   * 未连接一律拦截并提示。
   * 602 开发射先记 pending602, 反馈 652 iState=0/2 时立即切 625 (见 handlePacket);
   * 已切 625 发射时, 602 关发射自动改用 625 关。 */
  function send(code, payload, confirmMsg, opts) {
    if (!state.ready || !state.ws || state.ws.readyState !== WebSocket.OPEN) {
      log("err", "未连接，未发送 " + code);
      return false;
    }
    if (code === "602" && is602Off(payload)) {
      state.pending602 = null; // 用户已关, 迟到失败反馈不再自动开发射
      if (state.emit625) {
        var off625 = payload.iSwitch === 0 || state.emit625.iSwitchEmit === 1
          ? { iSwitchEmit: 0 } : { iSwitchEmitAsType: 0 };
        state.emit625 = null;
        log("sys", "当前为 625 发射（602 失败后自动切换），改用 625 关发射");
        var ok625 = send("625", off625);
        if (!state.emitBoth602) return ok625;
        state.emitBoth602 = false; // 切换后 602 又成功开发射过, 625/602 都关
      } else {
        state.emitBoth602 = false;
      }
    }
    var frame = buildFrame(code, payload);
    /* 勾选「下发指令显示」或强行确认 (重启 605) 才弹窗: 显示指令帧
     * (发射/重启附确认文案), 确认再发送; 未勾选且非强行确认直接发送无弹窗;
     * 所有循环/周期/自动帧不参与下发指令显示 (勾选也不弹窗):
   * 619/620 直发 ws、736/739 周期与星历加注走 sendRawFrame;
   * 701 垂直循环/706 周期/631 重试/737 配置查询/743 查询/736 查询/
   * 602 切 625/自动补偿 604/禁飞区自动复查均 opts.silent。仅手动操作弹窗。 */
    var showCmdEl = $("ctl-show-cmd");
    var showCmd = !!(showCmdEl && showCmdEl.checked);
    if ((showCmd || (opts && opts.forceConfirm)) && !(opts && opts.silent) &&
        !window.confirm((confirmMsg ? confirmMsg + "\n\n" : "") +
          "将发送指令 " + code + "：\n\n" + frame + "\n\n确认发送？")) {
      log("sys", "已取消发送 " + code + (opts && opts.forceConfirm && !showCmd
        ? "（重启强行确认取消）" : "（下发指令显示确认取消）"));
      return false;
    }
    state.ws.send(JSON.stringify({ type: "send", frame: frame }));
    log("tx", frame);
    if (code === "602" && isEmitOn(code, payload)) {
      var fb = fallback625Payload(payload);
      state.pending602 = fb ? { payload625: fb.payload, desc: fb.desc, at: Date.now() } : null;
    }
    if (code === "625") {
      if (isEmitOn(code, payload)) state.pending602 = null;
      else if (payload.iSwitchEmit === 0 || payload.iSwitchEmitAsType === 0) state.emit625 = null;
    }
    if (isEmitOn(code, payload) && !(opts && opts.noAutoDelay) &&
        typeof applyAutoDelayOnEmit === "function") applyAutoDelayOnEmit();
    return true;
  }
  /* 602 反馈 (652, 兼容 602 回显帧) iState: 1 成功不切换;
   * 0 失败 / 2 不支持立即改用 625 发射, 不再二次确认 (开发射已确认过) */
  function handle602Feedback(code, iState) {
    if (code !== "652" && code !== "602") return;
    var pending = state.pending602;
    if (!pending) return;
    if (Date.now() - pending.at > 10000) { state.pending602 = null; return; }
    if (iState === 1) { state.pending602 = null; if (state.emit625) state.emitBoth602 = true; return; }
    if (iState !== 0 && iState !== 2) return;
    state.pending602 = null;
    log("err", "602 反馈 iState=" + iState + (iState === 0 ? "（失败）" : "（不支持）") +
      "，立即切换 625 发射（" + pending.desc + "）");
    if (send("625", pending.payload625, null, { noAutoDelay: true, silent: true })) {
      state.emit625 = pending.payload625;
      log("sys", "已切换 625 发射，关发射将自动用 625");
    } else {
      log("err", "切换 625 发射失败（未连接）");
    }
  }
  function sendRawFrame(frame) {
    if (!state.ready || !state.ws || state.ws.readyState !== WebSocket.OPEN) return false;
    state.ws.send(JSON.stringify({ type: "send", frame: frame }));
    return true;
  }
  function numOf(id) {
    var v = $(id).value.trim();
    if (v === "") return null;
    var n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  function needNums(ids) {
    var out = {};
    for (var i = 0; i < ids.length; i++) {
      var n = numOf(ids[i][0]);
      if (n === null) { log("err", "未发送：" + ids[i][1] + " 未填写或不是数字"); return null; }
      out[ids[i][1]] = n;
    }
    return out;
  }

  /* ---------- 连接状态 / 控件禁用 ---------- */
  function setConnUi() {
    var badge = $("ctl-conn-badge"), text = $("ctl-conn-text");
    var fresh = state.hb && Date.now() - state.hbAt < 4000;
    if (state.ready && state.hbTimedOut) { badge.dataset.state = "bad"; text.textContent = "已连接 " + state.host + " · 心跳超时"; }
    else if (state.ready && fresh) { badge.dataset.state = "ok"; text.textContent = "已连接 " + state.host + " · 心跳正常"; }
    else if (state.ready) { badge.dataset.state = "unknown"; text.textContent = "已连接 " + state.host + " · 等待 600 心跳"; }
    else if (state.connecting) { badge.dataset.state = "unknown"; text.textContent = "连接中…"; }
    else { badge.dataset.state = "bad"; text.textContent = "未连接"; }
    document.querySelectorAll("[data-need-conn]").forEach(function (n) { n.disabled = !state.ready; });
    var apBtn = $("ctl-airport-apply");
    if (apBtn) apBtn.disabled = !state.ready || typeof selectedAirport === "undefined" || !selectedAirport;
    $("ctl-connect").disabled = state.ready || state.connecting;
    $("ctl-disconnect").disabled = !state.ready && !state.connecting;
    renderFreqSwitches(); renderAttenDelay();
  }

  /* 设备 SN/版本/授权: 协议 600/681 均含 sDevNum/sARMVer/sFPGAVer, 授权仅 681 iAuthInfoA/F (631 查询) */
  var devInfoTimer = null, devInfoTries = 0;
  function pickField(obj, names) {
    if (!obj || typeof obj !== "object") return undefined;
    var keys = Object.keys(obj);
    for (var i = 0; i < names.length; i++) {
      for (var k = 0; k < keys.length; k++) {
        if (keys[k].toLowerCase() === names[i].toLowerCase()) {
          var v = obj[keys[k]];
          if (v !== undefined && v !== null && String(v).trim() !== "") return v;
        }
      }
    }
    // 嵌套一层 (data/result 等) 也找
    for (var j = 0; j < keys.length; j++) {
      var sub = obj[keys[j]];
      if (sub && typeof sub === "object" && !Array.isArray(sub)) {
        var r = pickField(sub, names);
        if (r !== undefined) return r;
      }
    }
    return undefined;
  }
  function salvageDevInfo(body) {
    var out = {};
    [["sn", "sDevNum"], ["arm", "sARMVer"], ["fpga", "sFPGAVer"]].forEach(function (p) {
      var m = new RegExp('["\']?' + p[1] + '["\']?\\s*:\\s*"([^"]*)"', "i").exec(body || "");
      if (m && m[1].trim()) out[p[0]] = m[1].trim();
    });
    [["authA", "iAuthInfoA"], ["authF", "iAuthInfoF"]].forEach(function (p) {
      var m = new RegExp('["\']?' + p[1] + '["\']?\\s*:\\s*"?(-?\\d+)"?', "i").exec(body || "");
      if (m) out[p[0]] = Number(m[1]);
    });
    return out;
  }
  function applyDevInfo(obj, body) {
    var d = state.devInfo;
    var sn = pickField(obj, ["sDevNum", "sDevNo", "sSN", "sn"]);
    var arm = pickField(obj, ["sARMVer", "sArmVer", "armVer"]);
    var fpga = pickField(obj, ["sFPGAVer", "sFpgaVer", "fpgaVer"]);
    var aA = pickField(obj, ["iAuthInfoA", "authInfoA"]);
    var aF = pickField(obj, ["iAuthInfoF", "authInfoF"]);
    if (sn !== undefined) d.sn = String(sn).trim();
    if (arm !== undefined) d.arm = String(arm).trim();
    if (fpga !== undefined) d.fpga = String(fpga).trim();
    if (aA !== undefined && Number.isFinite(Number(aA))) d.authA = Number(aA);
    if (aF !== undefined && Number.isFinite(Number(aF))) d.authF = Number(aF);
    var s = salvageDevInfo(body);
    if (!d.sn && s.sn) d.sn = s.sn;
    if (!d.arm && s.arm) d.arm = s.arm;
    if (!d.fpga && s.fpga) d.fpga = s.fpga;
    if (d.authA === undefined && s.authA !== undefined) d.authA = s.authA;
    if (d.authF === undefined && s.authF !== undefined) d.authF = s.authF;
    renderDevInfo();
    if (d.authA !== undefined && d.authF !== undefined && devInfoTimer) {
      clearInterval(devInfoTimer); devInfoTimer = null;
    }
  }
  function queryDevInfo() {
    devInfoTries = 0;
    if (devInfoTimer) clearInterval(devInfoTimer);
    var once = function () {
      if (!state.ready) { clearInterval(devInfoTimer); devInfoTimer = null; return; }
      if (state.devInfo.authA !== undefined && state.devInfo.authF !== undefined) {
        clearInterval(devInfoTimer); devInfoTimer = null; return;
      }
      devInfoTries++;
      send("631", { sSysVer: "SYSVER" }, null, { silent: true });
      if (devInfoTries >= 6) {
        clearInterval(devInfoTimer); devInfoTimer = null;
        log("err", "631 查询无 681 反馈，SN/版本/授权未回填");
      }
    };
    setTimeout(once, 400);
    devInfoTimer = setInterval(once, 3000); // 登录未生效/丢包时重试, 收到授权即停
  }
  function renderDevInfo() {
    var d = state.devInfo || {};
    var esc = function (v) {
      return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    };
    var item = function (label, value, cls) {
      return '<span class="ctl-dev-item ' + cls + '"><span class="ctl-dev-dot"></span>' +
        label + " " + esc(value) + "</span>";
    };
    var plain = function (label, value) {
      return item(label, value || "—", value ? "is-ok" : "is-none");
    };
    var verAuth = function (label, version, v) {
      return item(label, (version || "—") + " " +
        (v === 1 ? "已授权" : v === 0 ? "未授权" : "未知"),
        v === 1 ? "is-auth" : v === 0 ? "is-unauth" : "is-none");
    };
    $("ctl-dev-info").innerHTML = plain("SN", d.sn) +
      verAuth("ARM", d.arm, d.authA) + verAuth("FPGA", d.fpga, d.authF);
  }
  /* 600 心跳超时清空: 设备派生显示全部回「—」/初始 (系统状态/设备类型/
   * PRN/位置/常用参数当前值/便携状态/SN/版本/授权/配置与禁飞区当前值),
   * 发射按钮回未开启、计时清零; 用户输入 (位置编辑/参数输入/勾选选择) 保留。
   * 超时期间非 600 回包不回填 (见 handlePacket), 600 恢复后重新查询补齐。 */
  function clearDeviceData() {
    state.hb = null; state.synced = false; state.freq789 = {}; state.prnSig = null;
    state.devInfo = {}; renderDevInfo();
    if (devInfoTimer) { clearInterval(devInfoTimer); devInfoTimer = null; }
    state.p786At = 0; state.emitSince = 0;
    state.pending602 = null; state.emit625 = null; state.emitBoth602 = false;
    state.sportPending = null;
    state.fileCfg = null; state.autoLocal = null; state.config787 = {};
    state.noFlyPoints = []; state.pendingCfgImport = false; state.pendingNoFlyImport = false;
    ["ctl-filecfg-check", "ctl-syncloc-check"].forEach(function (id) {
      var el = $(id); if (el) el.checked = false;
    });
    if (typeof setSportChecks === "function") setSportChecks(false);
    var posInput = $("ctl-pos-input");
    if (!(posInput && posInput.checked)) {
      ["ctl-lat", "ctl-lon", "ctl-alt"].forEach(function (id) { var el = $(id); if (el) el.value = ""; });
    }
    [["ctl-p-mode", "未知模式"], ["ctl-p-speed", "—"], ["ctl-p-power", "—"],
     ["ctl-cur-vert", "—"], ["ctl-cur-vert-dir", "—"],
     ["ctl-filecfg-state", "—"], ["ctl-syncloc-state", "—"],
     ["cfgtool-file-cur", "—"], ["cfgtool-auto-cur", "—"],
     ["cfgtool-nofly-count", "—"], ["cfgtool-status", "—"]].forEach(function (p) {
      var el = $(p[0]); if (el) el.textContent = p[1];
    });
    var bar = $("ctl-lockbar"); if (bar) bar.hidden = false;
    document.querySelectorAll("[data-gear]").forEach(function (b) { b.classList.remove("is-active"); });
    document.querySelectorAll("[data-gear-label]").forEach(function (el) { el.textContent = "—"; });
    document.querySelectorAll("[data-cfg-cur]").forEach(function (el) { el.textContent = "—"; });
    if (typeof mapState !== "undefined") { mapState.track = []; mapState.speed = null; mapState.speedAt = 0; }
    renderKv($("ctl-787-info"), []);
    renderStatus(); // 系统状态/设备类型/PRN/位置/常用当前值/便携/发射按钮/计时按无心跳回初始
    renderFreqSwitches(); renderAttenDelay();
    if (typeof renderAirportList === "function") renderAirportList(); // 参考坐标与距离回 —
    if (typeof drawMap === "function") drawMap(); // 标记/轨迹/速度清空
  }
  /* 心跳看门狗: 已连接且距最近 600 (未收到过则距 619 登录) 超过 6 秒,
   * 清空页面数据并显示心跳超时; 只清一次, 恢复靠下一帧 600。 */
  function checkHeartbeatTimeout() {
    if (!state.ready || state.hbTimedOut) return;
    var ref = state.hbAt || state.loginAt;
    if (!ref || Date.now() - ref <= 6000) return;
    state.hbTimedOut = true;
    clearDeviceData();
    log("err", "600 心跳超时（6 秒无心跳），页面数据已清空");
    setConnUi();
  }
  /* ---------- 本地 IP / 配置持久化 (与 B4 页共用同一配置) ---------- */
  var CFG_KEY = "b4-udp-config-v1";
  function loadCfg() {
    try { return JSON.parse(localStorage.getItem(CFG_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveCfg() {
    var cfg = loadCfg();
    cfg.host = $("ctl-host").value.trim();
    cfg.port = $("ctl-port").value.trim() || "9099";
    cfg.recvPort = $("ctl-recv-port").value.trim() || "9020";
    cfg.bridgePort = $("ctl-bridge-port").value.trim() || "8765";
    cfg.selectedLocalIp = $("ctl-local-ip").value;
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* 忽略 */ }
  }
  (function initCfg() {
    var cfg = loadCfg();
    if (cfg.host) $("ctl-host").value = cfg.host;
    if (cfg.port) $("ctl-port").value = cfg.port;
    if (cfg.recvPort) $("ctl-recv-port").value = String(cfg.recvPort) === "9098" ? "9020" : cfg.recvPort;
    if (cfg.bridgePort) $("ctl-bridge-port").value = cfg.bridgePort;
  })();
  function applyLocalIps(msg) {
    if (!Array.isArray(msg.localIps)) return;
    var sel = $("ctl-local-ip"), prev = sel.value || loadCfg().selectedLocalIp || "";
    sel.textContent = "";
    var auto = document.createElement("option");
    auto.value = ""; auto.textContent = "本地IP自动";
    sel.appendChild(auto);
    msg.localIps.forEach(function (e) {
      if (!e || typeof e.ip !== "string" || !e.ip) return;
      var o = document.createElement("option");
      o.value = e.ip;
      o.textContent = e.ip + (e.name ? " · " + e.name : "") + (e.isDefault ? "（默认）" : "");
      sel.appendChild(o);
    });
    if (prev && Array.prototype.some.call(sel.options, function (o) { return o.value === prev; })) sel.value = prev;
    else if (typeof msg.selectedLocalIp === "string") sel.value = msg.selectedLocalIp;
  }

  /* ---------- 桥接连接: connect -> ready -> 619 登录 + 15s 重发 ---------- */
  function stopResend() {
    if (state.resendTimer) { clearInterval(state.resendTimer); state.resendTimer = null; }
    state.loginFrame = "";
  }
  function disconnect(sendLogout) {
    stopResend(); stopGuard(); stopLoops();
    var ws = state.ws;
    if (ws && ws.readyState === WebSocket.OPEN) {
      if (sendLogout && state.ready) {
        var logout = buildFrame("620", { sIP: state.localIp, iPort: state.boundRecv });
        log("tx", logout);
        ws.send(JSON.stringify({ type: "send", frame: logout }));
        ws.send(JSON.stringify({ type: "disconnect" }));
      }
      setTimeout(function () { try { ws.close(); } catch (e) { /* 忽略 */ } }, 150);
    } else if (ws) { try { ws.close(); } catch (e) { /* 忽略 */ } }
    state.ws = null; state.ready = false; state.connecting = false;
    state.hb = null; state.hbAt = 0; state.hbTimedOut = false; state.synced = false; state.freq789 = {}; state.devInfo = {}; renderDevInfo();
    if (devInfoTimer) { clearInterval(devInfoTimer); devInfoTimer = null; }
    $("ctl-login-state").textContent = "未登录";
    renderStatus(); setConnUi();
  }
  function connect() {
    var host = $("ctl-host").value.trim();
    if (!host) { log("err", "未填设备 IP"); $("ctl-host").focus(); return; }
    saveCfg();
    state.connecting = true; state.host = host; setConnUi();
    var bridgePort = $("ctl-bridge-port").value.trim() || "8765";
    var ws = new WebSocket("ws://127.0.0.1:" + bridgePort);
    state.ws = ws;
    var opened = false;
    var failTimer = setTimeout(function () { if (!opened) { try { ws.close(); } catch (e) { /* 忽略 */ } } }, 3500);
    ws.onopen = function () {
      opened = true; clearTimeout(failTimer);
      ws.send(JSON.stringify({ type: "listLocalIps" }));
      ws.send(JSON.stringify({
        type: "connect", host: host,
        port: Number($("ctl-port").value) || 9099,
        recvPort: Number($("ctl-recv-port").value) || 9020,
        localIp: $("ctl-local-ip").value,
      }));
    };
    ws.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(String(ev.data)); } catch (e) { return; }
      if (msg.type === "hello" || msg.type === "localIps" || msg.type === "localIpChanged") {
        applyLocalIps(msg);
      } else if (msg.type === "ready") {
        applyLocalIps(msg);
        state.ready = true; state.connecting = false;
        state.localIp = String(msg.localIp || $("ctl-local-ip").value || "");
        state.boundRecv = Number(msg.recvPort) || Number($("ctl-recv-port").value) || 9020;
        if (state.boundRecv !== Number($("ctl-recv-port").value)) {
          $("ctl-recv-port").value = String(state.boundRecv);
          log("err", "接收端口改为 " + state.boundRecv);
        }
        state.hb = null; state.hbAt = 0; state.hbTimedOut = false; state.synced = false; state.freq789 = {}; state.devInfo = {}; renderDevInfo();
        state.loginFrame = buildFrame("619", { sIP: state.localIp, iPort: state.boundRecv });
        state.loginAt = Date.now();
        log("tx", state.loginFrame);
        ws.send(JSON.stringify({ type: "send", frame: state.loginFrame }));
        stopResendKeepFrame();
        state.resendTimer = setInterval(function () {
          if (ws.readyState === WebSocket.OPEN && state.loginFrame) {
            ws.send(JSON.stringify({ type: "send", frame: state.loginFrame }));
          }
        }, 15000);
        $("ctl-login-state").textContent = "已登录 " + state.localIp + ":" + state.boundRecv;
        clearSearchResults(); // 连接成功后清除搜索结果
        saveCfg(); renderStatus(); setConnUi();
        startVertLoop(); // 垂直速度循环默认开启
        state.devInfo = {}; renderDevInfo();
        queryDevInfo(); // 631 查 SN/版本/授权 681, 无反馈自动重试
        setTimeout(function () { queryConfigParams(); }, 800); // 连接成功后主动查一次 737 配置文件参数
        setTimeout(querySportMode, 1200); // 连接后查一次 743 运动模式真实状态
        start739Loop(); // 连接后循环查 739 剩余频点信息 (5 s)
      } else if (msg.type.indexOf("search") === 0) {
        handleSearchMsg(msg);
      } else if (msg.type === "packet") {
        handlePacket(String(msg.frame || ""), String(msg.from || ""));
      } else if (msg.type === "error") {
        log("err", "桥接：" + String(msg.message || "未知错误"));
        if (!state.ready) { state.connecting = false; setConnUi(); }
      }
    };
    ws.onerror = function () { /* onclose 统一处理 */ };
    ws.onclose = function () {
      clearTimeout(failTimer);
      if (state.ws !== ws) return;
      var wasReady = state.ready;
      state.ws = null; state.ready = false; state.connecting = false;
      stopResend(); stopGuard(); stopLoops();
      state.hb = null; state.hbAt = 0; state.hbTimedOut = false; state.synced = false; state.devInfo = {}; renderDevInfo();
      if (!opened) log("err", "桥接连接失败");
      else if (wasReady) log("err", "桥接断开");
      $("ctl-login-state").textContent = "未登录";
      renderStatus(); setConnUi();
    };
  }
  function stopResendKeepFrame() {
    if (state.resendTimer) { clearInterval(state.resendTimer); state.resendTimer = null; }
  }

  /* ---------- 局域网搜索: 桥接广播 632, 收 682/681 ---------- */
  var searchState = null;
  function clearSearchResults() {
    if (searchState && searchState.ws && searchState.ws !== state.ws) {
      try { searchState.ws.close(); } catch (e) { /* 忽略 */ }
    }
    searchState = null;
    var btn = $("ctl-search");
    btn.disabled = false; btn.textContent = "搜索";
    $("ctl-search-results").textContent = "";
  }
  function renderSearchResults() {
    var box = $("ctl-search-results");
    box.textContent = "";
    if (!searchState) return;
    if (!searchState.devices.length) {
      box.textContent = searchState.done ? "未搜到设备" : "搜索中…";
      return;
    }
    searchState.devices.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn-ghost ctl-search-dev";
      b.textContent = d.ip + (d.sDevNum ? " · " + d.sDevNum : "");
      b.addEventListener("click", function () {
        $("ctl-host").value = d.ip; saveCfg();
        clearSearchResults(); // 点选填入后清除搜索结果
      });
      box.appendChild(b);
    });
  }
  function finishSearch() {
    if (!searchState) return;
    searchState.done = true;
    var btn = $("ctl-search");
    btn.disabled = false; btn.textContent = "搜索";
    if (searchState.ws && searchState.ws !== state.ws) {
      try { searchState.ws.close(); } catch (e) { /* 忽略 */ }
    }
    renderSearchResults();
  }
  function handleSearchMsg(msg) {
    if (!searchState || String(msg.searchId) !== String(searchState.id)) return;
    if (msg.type === "searchDevice" && msg.device && msg.device.ip) {
      var ip = String(msg.device.ip);
      if (!searchState.devices.some(function (d) { return d.ip === ip; })) {
        searchState.devices.push({ ip: ip, sDevNum: msg.device.sDevNum || "" });
        renderSearchResults();
      }
    } else if (msg.type === "searchDone") {
      (msg.devices || []).forEach(function (d) {
        if (d && d.ip && !searchState.devices.some(function (x) { return x.ip === String(d.ip); })) {
          searchState.devices.push({ ip: String(d.ip), sDevNum: d.sDevNum || "" });
        }
      });
      finishSearch();
    } else if (msg.type === "searchError") {
      log("err", "搜索：" + String(msg.message || "失败"));
      finishSearch();
    }
  }
  function startSearch() {
    if (searchState && !searchState.done) return;
    var id = "ctl-" + Date.now();
    searchState = { id: id, devices: [], done: false, ws: null };
    var btn = $("ctl-search");
    btn.disabled = true; btn.textContent = "搜索中…";
    renderSearchResults();
    var payload = JSON.stringify({ type: "search", searchId: id, timeoutMs: 5000, localIp: $("ctl-local-ip").value });
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      searchState.ws = state.ws;
      state.ws.send(payload);
      return;
    }
    var ws = new WebSocket("ws://127.0.0.1:" + ($("ctl-bridge-port").value.trim() || "8765"));
    searchState.ws = ws;
    var opened = false;
    var failTimer = setTimeout(function () { if (!opened) { try { ws.close(); } catch (e) { /* 忽略 */ } } }, 3500);
    ws.onopen = function () { opened = true; clearTimeout(failTimer); ws.send(payload); };
    ws.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(String(ev.data)); } catch (e) { return; }
      if (msg.type === "hello" || msg.type === "localIps" || msg.type === "localIpChanged") applyLocalIps(msg);
      else if (msg.type.indexOf("search") === 0) handleSearchMsg(msg);
    };
    ws.onclose = function () {
      clearTimeout(failTimer);
      if (searchState && !searchState.done) {
        if (!opened) log("err", "桥接连接失败");
        finishSearch();
      }
    };
  }
  $("ctl-search").addEventListener("click", startSearch);
  $("ctl-connect").addEventListener("click", connect);
  $("ctl-disconnect").addEventListener("click", function () { disconnect(true); });

  /* ---------- 600 心跳解析与状态条 ---------- */
  function hbNum(d, k) {
    var v = d ? d[k] : undefined;
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
    return null;
  }
  function hbRaw(d, k) {
    if (!d || !(k in d)) return "—";
    var v = d[k];
    return typeof v === "object" ? JSON.stringify(v) : String(v);
  }
  function fmtNum(n) {
    if (n === null) return "—";
    return String(Number(n.toFixed(6)));
  }
  function workStaWords(d) {
    var out = [];
    ["L1", "B1I", "G1", "E1", "GPS", "BDS", "GLO", "GAL"].forEach(function (s) {
      var v = d ? d["sWorkSta" + s] : undefined;
      if (typeof v === "string" && /^[01]{8}$/.test(v)) out.push({ suffix: s, word: v });
    });
    return out;
  }
  /* sWorkSta 格式 B7..B0, 每位 0 正常 1 异常:
   * B2 星历 / B3 射频 / B4 GNSS 发射 / B5 发射通道 / B6 FPGA */
  function aggBit(d, bit) {
    var words = workStaWords(d);
    if (!words.length) return null;
    return words.some(function (w) { return w.word[7 - bit] === "1"; }) ? 1 : 0;
  }
  function tsBit(d, bit) {
    var v = d ? d.sTsSyncSta : undefined;
    if (typeof v !== "string" || !/^[01]{8}$/.test(v)) return null;
    return v[7 - bit] === "1" ? 1 : 0;
  }
  function bitStat(name, v, okText, badText, meta) {
    if (v === null) return { name: name, value: "—", meta: meta || "600 未上报", tone: "unknown" };
    return { name: name, value: v ? badText : okText, meta: meta || "", tone: v ? "bad" : "ok" };
  }
  function availableBits(d) {
    var dev = hbNum(d, "iDevType");
    if (dev === null) return null;
    var set = {};
    FREQS.forEach(function (f, i) { if ((dev >>> i) & 1) set[f[1]] = true; });
    return set;
  }
  function onBits(d) {
    var sw = hbNum(d, "iFreqSwitchSta");
    var set = {};
    if (sw !== null) FREQS.forEach(function (f, i) { if ((sw >>> i) & 1) set[f[1]] = true; });
    return set;
  }
  function parseSTime(v) {
    v = String(v || "").trim();
    if (/^\d{14}$/.test(v)) v += "000";
    if (!/^\d{17}$/.test(v)) return "";
    var date = new Date(Date.UTC(+v.slice(0, 4), +v.slice(4, 6) - 1, +v.slice(6, 8),
      +v.slice(8, 10), +v.slice(10, 12), +v.slice(12, 14), +v.slice(14, 17)));
    if (isNaN(date)) return "";
    var bj = new Date(date.getTime() + 8 * 3600 * 1000);
    var p = function (n) { return String(n).padStart(2, "0"); };
    return bj.getUTCFullYear() + "-" + p(bj.getUTCMonth() + 1) + "-" + p(bj.getUTCDate()) +
      " " + p(bj.getUTCHours()) + ":" + p(bj.getUTCMinutes()) + ":" + p(bj.getUTCSeconds()) + " 北京时间";
  }
  /* 设备类型行星历数: 789 aFreqInfo<后缀>[0].iSatNum (频点转发卫星数,
   * aPRN 长度兜底) 优先; 789 无 L1/B1I/G1/E1 四个 1 频点 (协议定义),
   * 该四频点取 600 iSatNum<后缀>。颜色: 0 红 / 1-2 黄 / >=3 绿。 */
  function freqEphCount(suffix) {
    var info = state.freq789[suffix];
    if (info) {
      var n = Number(info.iSatNum);
      if (isFinite(n)) return n;
      if (Array.isArray(info.aPRN)) return info.aPRN.length;
    }
    return FIRST4.indexOf(suffix) >= 0 ? hbNum(state.hb, "iSatNum" + suffix) : null;
  }
  /* 详细频点 PRN: L1/B1I/G1/E1 四频点取 600 a<后缀>PRN,
   * 其余频点取 789 aFreqInfo<后缀>.aPRN; 均为真实上报, 无数据显 —。 */
  function freqPrnList(suffix) {
    var norm = function (v) {
      if (!Array.isArray(v)) return null;
      return v.filter(function (x) { return x !== null && x !== "" && Number(x) !== 0; })
        .map(function (x) { return String(x); })
        .sort(function (a, b) { return Number(a) - Number(b); }); /* PRN 从小到大 */
    };
    var from600 = state.hb ? norm(state.hb["a" + suffix + "PRN"]) : null;
    var info = state.freq789[suffix];
    var from789 = info ? norm(info.aPRN) : null;
    return FIRST4.indexOf(suffix) >= 0 ? (from600 || from789) : (from789 || from600);
  }
  function renderFreqPrn(avail) {
    var grid = $("ctl-prn-grid");
    if (!grid) return;
    var shown = avail ? FREQS.filter(function (f) { return avail[f[1]]; }) : [];
    var rows = shown.map(function (f) {
      var prns = freqPrnList(f[1]);
      return [f[0].replace("GPS-","").replace("BDS-","").replace("GLO-","").replace("GAL-",""),
        prns && prns.length ? prns.join(",") : "—", prns ? prns.length : null];
    });
    var sig = JSON.stringify(rows);
    if (state.prnSig === sig) return; /* 值不变不重渲染, 防每秒心跳闪烁 */
    state.prnSig = sig;
    grid.textContent = "";
    if (!rows.length) {
      var note = document.createElement("span");
      note.className = "ctl-note"; note.textContent = "—";
      grid.appendChild(note);
      return;
    }
    rows.forEach(function (r) {
      var cell = document.createElement("div");
      cell.className = "ctl-prn-cell";
      var name = document.createElement("b");
      name.className = r[2] === null ? "" : r[2] === 0 ? "is-eph-none" : r[2] < 3 ? "is-eph-low" : "is-eph-ok";
      name.textContent = r[0] + (r[2] === null ? "" : "(" + r[2] + ")");
      var val = document.createElement("span");
      val.textContent = r[1];
      cell.appendChild(name); cell.appendChild(val);
      grid.appendChild(cell);
    });
  }
  function renderFreqList() {
    var list = $("ctl-freq-list");
    if (!list) return;
    list.textContent = "";
    var avail = availableBits(state.hb), on = onBits(state.hb);
    renderFreqPrn(avail);
    if (!avail) {
      var note = document.createElement("span");
      note.className = "ctl-note"; note.textContent = "—";
      list.appendChild(note);
      return;
    }
    var shown = FREQS.filter(function (f) { return avail[f[1]]; });
    shown.forEach(function (f, idx) {
      var cnt = freqEphCount(f[1]);
      var tone = cnt === null ? "" : cnt === 0 ? " is-eph-none" : cnt < 3 ? " is-eph-low" : " is-eph-ok";
      var chip = document.createElement("span");
      chip.className = "ctl-freq-chip" + (on[f[1]] ? " is-on" : "") + tone;
      chip.textContent = f[0].replace("GPS-","").replace("BDS-","").replace("GLO-","").replace("GAL-","") + (cnt === null ? "" : "(" + cnt + ")") + " /";
      list.appendChild(chip);
      /* 每行最多 15 个频点, 超出换行 (21 频点 = 15+6 两行) */
      if ((idx + 1) % 15 === 0 && idx + 1 < shown.length) {
        var brk = document.createElement("span");
        brk.className = "ctl-freq-break";
        list.appendChild(brk);
      }
    });
    if (!list.children.length) list.textContent = "—";
  }
  function renderStatus() {
    if (typeof recordTrack === "function" && typeof mapState !== "undefined") { recordTrack(); if (state.activeTab === "map") drawMap(); }
    var d = state.hb;
    var grid = $("ctl-status-grid");
    grid.textContent = "";
    var sysSta = hbNum(d, "iSysSta"), emit = hbNum(d, "iEmitMode");
    var emitLabels = emit === null ? [] : EMIT_BITS.filter(function (b) { return (emit >>> b[0]) & 1; })
      .map(function (b) { return b[1]; });
    var avail = availableBits(d), on = onBits(d);
    var availCount = avail ? Object.keys(avail).length : null;
    var onCount = Object.keys(on).length;
    var prnTotal = 0, prnMeta = [];
    FIRST4.forEach(function (s) {
      var n = hbNum(d, "iSatNum" + s);
      var prn = d ? d["a" + s + "PRN"] : undefined;
      if (n !== null) prnTotal += n;
      if (n !== null || Array.isArray(prn)) {
        prnMeta.push(s + " " + (n === null ? "—" : n) + " 颗" +
          (Array.isArray(prn) && prn.length ? " [" + prn.join(",") + "]" : ""));
      }
    });
    var runSec = hbNum(d, "iSysRunTime");
    var stats = [
      { name: "系统状态", value: sysSta === null ? "—" : (SYS_STA[sysSta] || ("未知 " + sysSta)),
        meta: d ? ("编号 " + hbRaw(d, "sDevNum") + " · ARM " + hbRaw(d, "sARMVer") + " · FPGA " + hbRaw(d, "sFPGAVer")) : "未连接",
        tone: sysSta === 2 || sysSta === 3 || sysSta === 5 ? "ok" : sysSta === null ? "unknown" : "bad" },
      { name: "发射模式", value: emit === null ? "—" : (emitLabels.length ? emitLabels.join(" + ") : "未发射"),
        meta: d ? ("诱骗模式 " + (hbNum(d, "iDecepMode") === null ? "—" : hbNum(d, "iDecepMode") + 1) +
          " · 功放 iPASwitch " + hbRaw(d, "iPASwitch")) : "",
        tone: emitLabels.length ? "ok" : "unknown" },
      bitStat("授时状态", tsBit(d, 3), (availCount===null?"正常":onCount+"/"+availCount+" 正常"), "异常",
        d ? ("整点授时 " + (hbNum(d, "iAutoTimingSw") === 1 ? "开" : hbNum(d, "iAutoTimingSw") === 0 ? "关" : "—") +
          " · " + (parseSTime(d.sTime) || hbRaw(d, "sTime"))) : ""),
      bitStat("FPGA", aggBit(d, 6), (availCount===null?"正常":availCount+"/"+availCount+" 正常"), "异常", d ? "FPGA 版本 " + hbRaw(d, "sFPGAVer") : ""),
      bitStat("RF", aggBit(d, 3), (availCount===null?"正常":availCount+"/"+availCount+" 正常"), "异常", ""),
      bitStat("星历", aggBit(d, 2), (availCount===null?"正常":availCount+"/"+availCount+" 正常"), "异常/不足", ""),
      { name: "PRN星历", value: d ? (availCount===null?"":availCount+"频点 ") + prnTotal + "条" : "—",
        meta: prnMeta.join(" · ") || "600 未上报", tone: d && prnTotal > 0 ? "ok" : "unknown" },
      bitStat("GNSS发射", aggBit(d, 4), (availCount===null?"正常":availCount+"频点信号发射"), "异常",
        d ? "功放 iPASwitch " + hbRaw(d, "iPASwitch") + "" : ""),
      { name: "频点开关", value: availCount === null ? "—" : onCount === 0 ? "全部关闭" : onCount + "/" + availCount + " 开",
        meta: "", tone: onCount ? "ok" : availCount === null ? "unknown" : "bad" },
      bitStat("发射通道", aggBit(d, 5), (availCount===null?"正常":availCount+"/"+availCount+" 正常"), "异常", ""),
      { name: "接收机",
        value: !d || tsBit(d, 0) === null ? "—" :
          (tsBit(d, 0) ? "工作异常" : "工作正常") + " · " + (tsBit(d, 1) ? "未定位" : "已定位"),
        meta: d ? ("定位 " + fmtNum(hbNum(d, "dbFixLon")) + ", " + fmtNum(hbNum(d, "dbFixLat")) +
          " · 晶振 " + (OCXO_STA[hbNum(d, "iOcxoSta")] || hbRaw(d, "iOcxoSta"))) : "",
        tone: !d || tsBit(d, 0) === null ? "unknown" : (tsBit(d, 0) || tsBit(d, 1)) ? "bad" : "ok" },
      { name: "GNSS天线",
        value: !d || tsBit(d, 7) === null ? "—" : tsBit(d, 7) ? "天线开路" : "连接正常",
        meta: d ? "天线馈电 iAntSup " + hbRaw(d, "iAntSup") : "",
        tone: !d || tsBit(d, 7) === null ? "unknown" : tsBit(d, 7) ? "bad" : "ok" },
    ];
    if (emit !== null && !emitLabels.length) { stats[7].tone = "bad"; stats[7].value = (availCount===null?"":availCount+"频点") + "信号关闭"; }
    stats.forEach(function (s) {
      var card = document.createElement("div");
      card.className = "ctl-stat is-" + s.tone;
      var n = document.createElement("span"); n.className = "ctl-stat-name"; n.textContent = s.name;
      var v = document.createElement("span"); v.className = "ctl-stat-value"; v.textContent = s.value;
      var m = document.createElement("span"); m.className = "ctl-stat-meta"; m.textContent = s.meta;
      card.appendChild(n); card.appendChild(v); card.appendChild(m);
      grid.appendChild(card);
    });
    renderFreqList();
    renderKv($("ctl-device-info"), d ? [
      ["设备编号", hbRaw(d, "sDevNum")], ["硬件版本", hbRaw(d, "sHWVer")],
      ["协议", PROTOCOL_TYPE[hbNum(d, "iProtocol")] || hbRaw(d, "iProtocol")],
      ["上电自动发射", hbRaw(d, "iAutoTranSw")], ["运动模式", hbRaw(d, "iSportModeSw")],
      ["GNSS 接收", hbRaw(d, "iGnssRecv")], ["GNSS 屏蔽", hbRaw(d, "iGnssScreenSw")],
      ["低功耗", hbRaw(d, "iLowPowerSw")],
    ] : []);
    renderKv($("ctl-pos-info"), d ? [
      ["定位位置 dbFix", fmtNum(hbNum(d, "dbFixLon")) + ", " + fmtNum(hbNum(d, "dbFixLat")) + ", " + fmtNum(hbNum(d, "dbFixAlt")) + " m"],
      ["当前诱骗位置 dbSimu", fmtNum(hbNum(d, "dbSimuLon")) + ", " + fmtNum(hbNum(d, "dbSimuLat")) + ", " + fmtNum(hbNum(d, "dbSimuAlt")) + " m"],
      ["初速度", fmtNum(hbNum(d, "fInitSpeedVal")) + " m/s · " + fmtNum(hbNum(d, "fInitSpeedHead")) + "°"],
      ["圆周运动", "半径 " + fmtNum(hbNum(d, "fCirRadius")) + " m · 周期 " + fmtNum(hbNum(d, "fCirCycle")) + " s"],
    ] : []);
    renderSwitchStates();
    var setText = function (id, v) { var e = $(id); if (e && e.textContent !== String(v)) e.textContent = v; };
    setText("ctl-dev-lat", hbNum(d,"dbFixLat")===null?"—":fmtNum(hbNum(d,"dbFixLat"))+"°");
    setText("ctl-dev-lon", hbNum(d,"dbFixLon")===null?"—":fmtNum(hbNum(d,"dbFixLon"))+"°");
    setText("ctl-dev-alt", hbNum(d,"dbFixAlt")===null?"—":fmtNum(hbNum(d,"dbFixAlt"))+" m");
    setText("ctl-info-time", d ? (parseSTime(d.sTime)||hbRaw(d,"sTime")) : "—");
    setText("ctl-info-precision", hbNum(d,"fTimeAccur")===null?"—":fmtNum(hbNum(d,"fTimeAccur"))+" ns");
    var posInput = $("ctl-pos-input"), syncLoc = $("ctl-syncloc-check");
    if (d && syncLoc && syncLoc.checked) {
      if (hbNum(d,"dbFixLat")!==null) $("ctl-lat").value = hbNum(d,"dbFixLat");
      if (hbNum(d,"dbFixLon")!==null) $("ctl-lon").value = hbNum(d,"dbFixLon");
      if (hbNum(d,"dbFixAlt")!==null) $("ctl-alt").value = hbNum(d,"dbFixAlt");
    } else if (d && !(posInput && posInput.checked)) {
      if (hbNum(d,"dbSimuLat")!==null) $("ctl-lat").value = hbNum(d,"dbSimuLat");
      if (hbNum(d,"dbSimuLon")!==null) $("ctl-lon").value = hbNum(d,"dbSimuLon");
      if (hbNum(d,"dbSimuAlt")!==null) $("ctl-alt").value = hbNum(d,"dbSimuAlt");
    }
    setText("ctl-info-temp", hbNum(d,"fEnvTemp")===null?"—":fmtNum(hbNum(d,"fEnvTemp"))+" ℃");
    setText("ctl-info-ocxo", d ? (OCXO_STA[hbNum(d,"iOcxoSta")]||hbRaw(d,"iOcxoSta")) : "—");
    setText("ctl-info-sync", !d||tsBit(d,3)===null?"—":tsBit(d,3)?"异常":"同步");
    setText("ctl-info-runtime", runSec===null?"—":String(Math.floor(runSec/3600)).padStart(2,"0")+":"+String(Math.floor(runSec%3600/60)).padStart(2,"0")+":"+String(runSec%60).padStart(2,"0"));
    setText("ctl-cur-init", hbNum(d,"fInitSpeedVal")===null?"—":fmtNum(hbNum(d,"fInitSpeedVal"))+" m/s");
    setText("ctl-cur-init-head", hbNum(d,"fInitSpeedHead")===null?"—":fmtNum(hbNum(d,"fInitSpeedHead"))+"°");
    setText("ctl-cur-cir", hbNum(d,"fCirRadius")===null?"—":fmtNum(hbNum(d,"fCirRadius"))+" m");
    setText("ctl-cur-cycle", hbNum(d,"fCirCycle")===null?"—":fmtNum(hbNum(d,"fCirCycle"))+" s");
    renderAttenDelayMean(); // 600 四频点 + 789 其余频点合并均值, 计数为有数据频点数
    if (typeof renderAirportMeta === "function") renderAirportMeta();
    /* 发射计时以 600 iFreqSwitchSta 实际开启频点为准 (非 iEmitMode 模式位):
     * 首帧开启记时间戳, 全部关闭清零; 602 切 625 期间频点持续开启不断计时;
     * 秒数用时间戳差计算, 切后台定时器节流不累积误差, 回前台立即刷新 */
    if (onCount > 0 && !state.emitSince) state.emitSince = Date.now();
    if (onCount === 0) state.emitSince = 0;
    var emitSec = state.emitSince ? Math.floor((Date.now()-state.emitSince)/1000) : 0;
    setText("ctl-emit-sec", emitSec+"秒"); setText("ctl-emit-sec2", emitSec+"秒");
    /* 便携状态区以 786 (736 查询) 为准: 600 与 786 枚举文案不同
     * (如运行状态 设备准备就绪 vs 初始化完成), 两路每秒交替写同一
     * 元素会闪烁跳变; 仅 786 超过 2.5 s 未更新 (停查/切页/关使能)
     * 时才用 600 兜底回填。 */
    if (Date.now() - state.p786At > 2500) {
      setText("ctl-p-emit", emitLabels.length ? emitLabels.join("+")+"发射" : "信号关闭");
      setText("ctl-p-recv", !d?"—":prnTotal>0?"锁定且星历充足":"星历不足");
      setText("ctl-p-warn", !d||tsBit(d,7)===null?"—":tsBit(d,7)?"未检测到天线":"设备正常");
      setText("ctl-p-run", sysSta===null?"—":(SYS_STA[sysSta]||sysSta));
    }
    document.querySelectorAll("[data-quick-sw]").forEach(function (cb) {
      var f = cb.dataset.quickSw.split(",")[1];
      if (document.activeElement !== cb) cb.checked = hbNum(d, f) === 1;
    });
    applySportState(hbNum(d, "iSportModeSw")); // 两处运动模式复选框以 600 iSportModeSw 真实回填
    setText("ctl-cur-acc", hbNum(d,"fAccSpeedVal")===null?"—":fmtNum(hbNum(d,"fAccSpeedVal"))+" m/s\u00b2");
    setText("ctl-cur-acc-head", hbNum(d,"fAccSpeedHead")===null?"—":fmtNum(hbNum(d,"fAccSpeedHead"))+"\u00b0");
    setText("ctl-cur-cir-dir", hbNum(d,"iCirRotDir")===null?"—":hbNum(d,"iCirRotDir")===1?"逆时针":"顺时针");
    /* 新运动模式行状态: 初速度方向 (600 fInitSpeedHead) 与圆周方向
     * (600 iCirRotDir) 真实回填, 无数据显 —, 不用下发值冒充 */
    setText("ctl-cur-sport-angle", hbNum(d,"fInitSpeedHead")===null?"—":fmtNum(hbNum(d,"fInitSpeedHead"))+"\u00b0");
    setText("ctl-cur-sport-dir", hbNum(d,"iCirRotDir")===null?"—":hbNum(d,"iCirRotDir")===1?"逆时针":"顺时针");
    var dm = $("ctl-decep-mode");
    if (dm && hbNum(d,"iDecepMode")!==null && document.activeElement !== dm) dm.value = String(hbNum(d,"iDecepMode"));
    /* 705 真实回填: 600 iEmitMode Bit7=自适应检测关闭发射(巡检), iTime 为检测时间 */
    var guardSel = $("ctl-emit-guard"), guardTime = $("ctl-emit-time");
    if (emit === null) setText("ctl-cur-705", "—");
    else {
      var patrol = (emit >>> 7) & 1, it = hbNum(d, "iTime");
      setText("ctl-cur-705", (patrol ? "巡检" : "常规") + (it === null ? "" : " · iTime " + it + " s"));
      if (guardSel && document.activeElement !== guardSel) guardSel.value = patrol ? "1" : "0";
      if (guardTime && it !== null && document.activeElement !== guardTime) guardTime.value = it;
    }
    renderEmitButtons(on, avail);
  }
  function renderKv(box, pairs) {
    box.textContent = "";
    pairs.forEach(function (p) {
      var row = document.createElement("div");
      var s = document.createElement("span"); s.textContent = p[0];
      var b = document.createElement("b"); b.textContent = p[1];
      row.appendChild(s); row.appendChild(b); box.appendChild(row);
    });
  }

  /* ---------- 频点勾选 / 衰减时延表 ---------- */
  function freqCheckbox(suffix, label, store, avail) {
    var wrap = document.createElement("label");
    var supported = !avail || avail[suffix];
    wrap.className = "ctl-freq-switch" + (supported ? "" : " is-unsupported");
    wrap.title = supported ? label : label + "：设备不支持（iDevType 未置位），已禁用";
    var input = document.createElement("input");
    input.type = "checkbox"; input.checked = !!store[suffix];
    input.disabled = !state.ready || !supported;
    input.addEventListener("change", function () { store[suffix] = input.checked; });
    wrap.appendChild(input);
    wrap.appendChild(document.createTextNode(label));
    return wrap;
  }
  function renderFreqSwitches() {
    var box = $("ctl-freq-switches"), avail = availableBits(state.hb);
    box.textContent = "";
    FREQS.forEach(function (f) { box.appendChild(freqCheckbox(f[1], f[0], state.checked, avail)); });
  }
  function numVal(v) {
    if (typeof v === "number" && isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "" && isFinite(Number(v))) return Number(v);
    return null;
  }
  /* 衰减/时延当前值: 600 心跳只有 L1/B1I/G1/E1 四频点 fAtten/fDelay,
   * 其余频点全部取 789 aFreqInfo<后缀>[0].fAtten/fDelay (739 循环查询);
   * 两路合并, 789 有值覆盖同频点, 缺字段保留 600 值, 不互相清零闪烁。 */
  function currentAttenDelay(suffix) {
    var d = state.hb, info = state.freq789[suffix];
    var atten = hbNum(d, "fAtten" + suffix);
    var delay = hbNum(d, "fDelay" + suffix);
    if (info) {
      var a = numVal(info.fAtten !== undefined ? info.fAtten : info["fAtten" + suffix]);
      var dl = numVal(info.fDelay !== undefined ? info.fDelay : info["fDelay" + suffix]);
      if (a !== null) atten = a;
      if (dl !== null) delay = dl;
    }
    return { atten: atten, delay: delay };
  }
  /* 603/604 均值: 选择范围内支持频点为分母, 有当前值 (600+789 合并)
   * 的频点为分子并参与均值; 600 每秒与 789 回包都调用, 值不变不写 DOM。 */
  function renderAttenDelayMean() {
    if (!state.hb && !Object.keys(state.freq789).length) {
      var st0 = function (id, v) { var e = $(id); if (e && e.textContent !== v) e.textContent = v; };
      st0("ctl-atten-mean", "均值 — dB"); st0("ctl-delay-mean", "均值 — ns");
      return;
    }
    var avail = availableBits(state.hb);
    var meanInfo = function (kind, selId) {
      var sel = $(selId) ? $(selId).value : "ALL", vals = [], tot = 0;
      FREQS.forEach(function (f) {
        if (avail && !avail[f[1]]) return;
        if (!freqInSel(sel, f[1])) return;
        tot++;
        var c = currentAttenDelay(f[1]), v = kind === "atten" ? c.atten : c.delay;
        if (v !== null) vals.push(v);
      });
      return { mean: vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null,
               tot: tot, dataN: vals.length };
    };
    var setText = function (id, v) { var e = $(id); if (e && e.textContent !== String(v)) e.textContent = v; };
    var ma = meanInfo("atten", "ctl-atten-freq"), md = meanInfo("delay", "ctl-delay-freq");
    setText("ctl-atten-mean", ma.dataN + "/" + ma.tot + "频点均值 " + (ma.mean === null ? "—" : ma.mean.toFixed(2)) + " dB");
    setText("ctl-delay-mean", md.dataN + "/" + md.tot + "频点均值 " + (md.mean === null ? "—" : md.mean.toFixed(3)) + " ns");
  }
  function renderAttenDelay() {
    var body = $("ctl-atten-delay-body"), avail = availableBits(state.hb);
    /* 已有明细行时只原地更新当前值列 (789 每 5 秒回包), 不重建输入框,
     * 避免打断编辑与闪烁; 行集合变化 (支持频点变化) 时才重建。 */
    var rowsNow = FREQS.filter(function (f) { return !avail || avail[f[1]]; });
    if (!state.hb && !avail) rowsNow = FREQS.slice(0, 4);
    var existing = body.querySelectorAll("tr[data-suffix]");
    if (existing.length === rowsNow.length && existing.length &&
        Array.prototype.every.call(existing, function (tr, i) { return tr.dataset.suffix === rowsNow[i][1]; })) {
      existing.forEach(function (tr) {
        var suffix = tr.dataset.suffix, cur = currentAttenDelay(suffix);
        var tdCur = tr.querySelector(".ctl-cur");
        var text = "衰减 " + fmtNum(cur.atten) + " dB · 时延 " + fmtNum(cur.delay) + " ns" +
          (FIRST4.indexOf(suffix) < 0 && !state.freq789[suffix] ? "（739 查询后回填）" : "");
        if (tdCur && tdCur.textContent !== text) tdCur.textContent = text;
      });
      return;
    }
    body.textContent = "";
    var rows = FREQS.filter(function (f) { return !avail || avail[f[1]]; });
    if (!state.hb && !avail) rows = FREQS.slice(0, 4);
    rows.forEach(function (f) {
      var suffix = f[1], cur = currentAttenDelay(suffix);
      var tr = document.createElement("tr"); tr.dataset.suffix = suffix;
      var tdName = document.createElement("td"); tdName.textContent = f[0];
      tr.appendChild(tdName);
      [["attenIn", "603 衰减"], ["delayIn", "604 时延"]].forEach(function (cfg) {
        var td = document.createElement("td");
        var input = document.createElement("input");
        input.type = "number"; input.step = "any";
        input.placeholder = cfg[1];
        input.value = state[cfg[0]][suffix] !== undefined ? state[cfg[0]][suffix] : "";
        input.disabled = !state.ready;
        input.addEventListener("input", function () { state[cfg[0]][suffix] = input.value; });
        td.appendChild(input); tr.appendChild(td);
      });
      var tdCur = document.createElement("td");
      tdCur.className = "ctl-cur";
      tdCur.textContent = "衰减 " + fmtNum(cur.atten) + " dB · 时延 " + fmtNum(cur.delay) + " ns" +
        (FIRST4.indexOf(suffix) < 0 && !state.freq789[suffix] ? "（739 查询后回填）" : "");
      tr.appendChild(tdCur);
      body.appendChild(tr);
    });
  }
  function syncFromHb() {
    var d = state.hb; if (!d) return;
    var on = onBits(d);
    FREQS.forEach(function (f) {
      state.checked[f[1]] = !!on[f[1]];
      var cur = currentAttenDelay(f[1]);
      if (cur.atten !== null) state.attenIn[f[1]] = String(cur.atten);
      if (cur.delay !== null) state.delayIn[f[1]] = String(cur.delay);
    });
    if (!$("ctl-lon").value && hbNum(d, "dbSimuLon") !== null) {
      $("ctl-lon").value = hbNum(d, "dbSimuLon");
      $("ctl-lat").value = hbNum(d, "dbSimuLat");
      $("ctl-alt").value = hbNum(d, "dbSimuAlt");
    }
    renderFreqSwitches(); renderAttenDelay();
  }

  /* ---------- 常用开关 (614/611/617/627/621/707/622) ---------- */
  var SWITCHES = [
    { name: "上电自动发射", code: "614", field: "iAutoTranSw", hb: "iAutoTranSw", confirmOn: "确认打开上电自动发射（614）？设备上电后将自动发射。" },
    { name: "整点自动授时", code: "611", field: "iAutoTimingSw", hb: "iAutoTimingSw" },
    { name: "天线馈电", code: "617", field: "iAntSup", hb: "iAntSup" },
    { name: "GNSS 信号接收", code: "627", field: "iGnssRecv", hb: "iGnssRecv" },
    { name: "GNSS 屏蔽", code: "621", field: "iSwitch", hb: "iGnssScreenSw", confirmOn: "确认打开 GNSS 屏蔽（621）？其开/关通过 602 发射开关实现。" },
    { name: "低功耗模式", code: "707", field: "iLowPowerSw", hb: "iLowPowerSw" },
    { name: "外部引脚 1（F3）", code: "622", field: "iPinLevel1", hb: "iPinLevel1", onText: "高电平", offText: "低电平" },
    { name: "外部引脚 2（F5）", code: "622", field: "iPinLevel2", hb: "iPinLevel2", onText: "高电平", offText: "低电平" },
    { name: "外部引脚 3（F7）", code: "622", field: "iPinLevel3", hb: "iPinLevel3", onText: "高电平", offText: "低电平" },
  ];
  (function renderSwitches() {
    var box = $("ctl-device-switches");
    SWITCHES.forEach(function (sw) {
      var row = document.createElement("div");
      row.className = "ctl-switch-row";
      var name = document.createElement("span");
      name.className = "ctl-switch-name";
      name.textContent = sw.name;
      var small = document.createElement("small");
      small.textContent = sw.code + " " + sw.field + " · 600 " + sw.hb;
      name.appendChild(small);
      var stateSpan = document.createElement("span");
      stateSpan.className = "ctl-switch-state";
      stateSpan.id = "ctl-sw-state-" + sw.field;
      stateSpan.textContent = "—";
      var seg = document.createElement("span");
      seg.className = "ctl-seg";
      [[1, sw.onText || "开"], [0, sw.offText || "关"]].forEach(function (opt) {
        var btn = document.createElement("button");
        btn.type = "button"; btn.textContent = opt[1];
        btn.setAttribute("data-need-conn", ""); btn.disabled = true;
        btn.id = "ctl-sw-" + sw.field + "-" + opt[0];
        btn.addEventListener("click", function () {
          var payload = {}; payload[sw.field] = opt[0];
          send(sw.code, payload, opt[0] === 1 ? sw.confirmOn : null);
        });
        seg.appendChild(btn);
      });
      row.appendChild(name); row.appendChild(stateSpan); row.appendChild(seg);
      box.appendChild(row);
    });
  })();
  function renderSwitchStates() {
    SWITCHES.forEach(function (sw) {
      var span = $("ctl-sw-state-" + sw.field);
      if (!span) return;
      var v = hbNum(state.hb, sw.hb);
      span.textContent = v === null ? "—" : v === 2 ? "不支持" : v ? (sw.onText || "开") : (sw.offText || "关");
      span.className = "ctl-switch-state" + (v === 1 ? " is-on" : "");
      [0, 1].forEach(function (opt) {
        var btn = $("ctl-sw-" + sw.field + "-" + opt);
        if (btn) btn.setAttribute("aria-pressed", v === opt ? "true" : "false");
      });
    });
  }

  /* ---------- 收包: 600 心跳 / 786 / 787 / 789 / 通用反馈 ---------- */

  var HB_KEYS = ["iSysSta", "sTime", "sDevNum", "iDevType", "sARMVer", "sFPGAVer",
    "sHWVer", "iFreqSwitchSta", "iSysRunTime", "iProtocol", "fEnvTemp",
    "sTsSyncSta", "dbFixLon", "dbFixLat", "dbFixAlt", "iOcxoSta", "fTimeAccur", "iEmitMode",
    "iDecepMode", "iTime", "iPASwitch", "dbSimuLon", "dbSimuLat", "dbSimuAlt",
    "iAutoTimingSw", "iAutoTranSw", "iAntSup", "iGnssRecv", "iGnssScreenSw",
    "sWorkStaL1", "sWorkStaB1I", "sWorkStaG1", "sWorkStaE1",
    "iSatNumL1", "iSatNumB1I", "iSatNumG1", "iSatNumE1",
    "aL1PRN", "aB1IPRN", "aG1PRN", "aE1PRN",
    "fAttenL1", "fAttenB1I", "fAttenG1", "fAttenE1",
    "fDelayL1", "fDelayB1I", "fDelayG1", "fDelayE1",
    "iSportModeSw", "fInitSpeedVal", "fInitSpeedHead",
    "fAccSpeedVal", "fAccSpeedHead", "fCirRadius", "fCirCycle", "iCirRotDir"];
  function salvage600(body) {
    var out = {};
    HB_KEYS.forEach(function (key) {
      var re = new RegExp('["\']?' + key + '["\']?\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?|\\[[^\\]]*\\])');
      var m = re.exec(body);
      if (!m) return;
      try { out[key] = JSON.parse(m[1]); } catch (e) { out[key] = m[1]; }
    });
    return out;
  }
  function handlePacket(frame, from) {
    var sourceIp = from.split(":")[0].trim();
    if (!state.ready || sourceIp !== state.host) return; // 只认已连接设备 IP (与 B4 页一致)
    var parsed = parseFrame(frame);
    if (!parsed) { log("rx", frame); return; }
    if (parsed.code === "600") {
      // JSON 能解析但字段不全时也宽松捞一遍合并, 不只二选一
      var recovered = state.hbTimedOut;
      state.hb = Object.assign(salvage600(parsed.body), parsed.json || {}); state.hbAt = Date.now();
      state.hbTimedOut = false;
      applyDevInfo(state.hb, parsed.body);
      if (!state.synced) { state.synced = true; syncFromHb(); log("sys", "600 心跳已同步"); }
      renderStatus(); setConnUiLight();
      if (recovered) {
        /* 心跳恢复: SN/版本/授权、配置/档位、运动模式重新查询补齐
         * (739 循环未停, 736 待 787 确认 file_cfg 后自动恢复) */
        log("sys", "600 心跳已恢复，重新填充页面数据");
        queryDevInfo();
        setTimeout(function () { queryConfigParams(); }, 300);
        setTimeout(querySportMode, 600);
      }
      return;
    }
    if (state.hbTimedOut) return; // 超时清空后非 600 回包不回填, 等心跳恢复
    if (parsed.code !== "786" && parsed.code !== "789") log("rx", frame); // 786/789 周期查询回包只回填, 不刷日志
    var j = parsed.json;
    if (!j) return;
    var iStateNum = typeof j.iState === "number" ? j.iState
      : (typeof j.iState === "string" && j.iState.trim() !== "" ? Number(j.iState) : NaN);
    if (Number.isFinite(iStateNum) && parsed.code !== "786" && parsed.code !== "789") {
      log(iStateNum === 1 ? "sys" : "err", parsed.code + " 反馈 iState=" + iStateNum +
        (iStateNum === 1 ? "（成功）" : iStateNum === 0 ? "（失败）" : "（不支持）"));
      handle602Feedback(parsed.code, iStateNum);
    }
    applyDevInfo(j, parsed.body); // 任意反馈帧带 SN/版本/授权都回填 (681/682 等)
    if (parsed.code === "681") {
      log("sys", "681 系统版本/授权已回填");
    } else if (parsed.code === "682") {
      if (j.sIP) $("ctl-net-ip").value = j.sIP;
      if (j.sMASK) $("ctl-net-mask").value = j.sMASK;
      if (j.sGATEWAY || j.sGATE) $("ctl-net-gate").value = j.sGATEWAY || j.sGATE;
      log("sys", "682 网络配置已回填");
    } else if (parsed.code === "793") {
      /* 查询运行模式反馈: iSportModeSwSta + fHeadMoveAngle/iCircleMoveDir 互斥回传 */
      if ("iSportModeSwSta" in j) {
        state.sportPending = null;
        applySportState(numVal(j.iSportModeSwSta), true);
      }
      if (numVal(j.fHeadMoveAngle) !== null) {
        $("ctl-sport-mode").value = "line";
        $("ctl-cur-sport-angle").textContent = fmtNum(numVal(j.fHeadMoveAngle)) + "\u00b0";
        if (document.activeElement !== $("ctl-sport-angle")) $("ctl-sport-angle").value = numVal(j.fHeadMoveAngle);
      }
      if (numVal(j.iCircleMoveDir) !== null) {
        $("ctl-sport-mode").value = "circle";
        $("ctl-sport-circle-dir").value = numVal(j.iCircleMoveDir) === 1 ? "1" : "0";
        $("ctl-cur-sport-dir").textContent = numVal(j.iCircleMoveDir) === 1 ? "逆时针" : "顺时针";
      }
      log("sys", "793 运动模式状态已回填");
    } else if (parsed.code === "754") {
      /* 704 反馈: 成功查 793 确认, 失败/不支持回滚勾选到 600 状态 */
      if (iStateNum === 1) setTimeout(querySportMode, 300);
      else if (iStateNum === 0 || iStateNum === 2) {
        state.sportPending = null;
        applySportState(state.hb ? hbNum(state.hb, "iSportModeSw") : 0, true);
      }
    } else     if (parsed.code === "786") {
      var run = { 0: "未知", 1: "正在初始化", 2: "初始化完成" };
      var emit = { 0: "信号关闭", 1: "干扰信号发射", 2: "诱骗信号发射" };
      var rcv = { 0: "无法接收卫星信号", 1: "跟踪且星历不足", 2: "跟踪或星历不足", 3: "锁定且星历充足" };
      var warn = { 0: "设备正常", 1: "未检测到天线", 2: "设备异常（RF/FPGA/接收机）" };
      var mode = { 0: "未知模式", 1: "压制干扰", 2: "驱离模式", 6: "圆周运动", 7: "迫降" };
      state.p786At = Date.now(); // 便携状态区此后以 786 为准, 600 不再覆盖
      var st786 = function(id,v){var e=$(id); if(e && e.textContent!==String(v))e.textContent=v;};
      if ("iDevRunRequest" in j) st786("ctl-p-run", run[j.iDevRunRequest] || hbRaw(j, "iDevRunRequest"));
      if ("iDevEmitRequest" in j) st786("ctl-p-emit", emit[j.iDevEmitRequest] || hbRaw(j, "iDevEmitRequest"));
      if ("iDevRcvRequest" in j) st786("ctl-p-recv", rcv[j.iDevRcvRequest] || hbRaw(j, "iDevRcvRequest"));
      if ("iDevWarnRequest" in j) st786("ctl-p-warn", warn[j.iDevWarnRequest] || hbRaw(j, "iDevWarnRequest"));
      if ("iDevModeRequest" in j) st786("ctl-p-mode", mode[j.iDevModeRequest] || hbRaw(j, "iDevModeRequest"));
      applyGearSelection(j.iDevSpeedGearRequest, j.iDevPowerGearRequest);
    } else if (parsed.code === "787") {
      applyConfig787(j);
      var pairs = Object.keys(j).filter(function (k) { return k !== "sDevNum" && k !== "iState"; })
        .slice(0, 24).map(function (k) { return [k, hbRaw(j, k)]; });
      renderKv($("ctl-787-info"), pairs.length ? pairs : [["787 反馈", "无参数字段"]]);
    } else if (parsed.code === "789") {
      var first789 = !Object.keys(state.freq789).length, filled789 = 0;
      FREQS.forEach(function (f) {
        var arr = j["aFreqInfo" + f[1]] || j["iFreqInfo" + f[1]];
        var info = Array.isArray(arr) ? arr[0] : (arr && typeof arr === "object" ? arr : null);
        var top = {};
        if (j["fAtten" + f[1]] !== undefined) top.fAtten = j["fAtten" + f[1]];
        if (j["fDelay" + f[1]] !== undefined) top.fDelay = j["fDelay" + f[1]];
        if ((info && typeof info === "object") || Object.keys(top).length) {
          /* 合并而非替换: 本轮缺字段保留上一轮值, 两路不互相覆盖闪烁 */
          state.freq789[f[1]] = Object.assign({}, state.freq789[f[1]], info || {}, top);
          filled789++;
          var cur789 = currentAttenDelay(f[1]);
          if (state.attenIn[f[1]] === undefined && cur789.atten !== null) state.attenIn[f[1]] = String(cur789.atten);
          if (state.delayIn[f[1]] === undefined && cur789.delay !== null) state.delayIn[f[1]] = String(cur789.delay);
        }
      });
      renderAttenDelay(); // 各频点衰减/时延当前值与明细回填 (600 无数据频点取 789)
      renderAttenDelayMean(); // 789 到达立即刷新 603/604 均值, 不等下一帧 600
      renderFreqList(); // 设备类型行星历数按 789 iSatNum 刷新
      if (first789 && filled789) log("sys", "789 已回填 " + filled789 + " 个频点"); // 周期回包不刷日志
    }
  }
  /* 心跳每秒到达: 只刷新徽标, 不重渲染勾选/输入 (避免打断编辑) */
  function setConnUiLight() {
    var badge = $("ctl-conn-badge"), text = $("ctl-conn-text");
    if (state.ready && state.hbTimedOut) {
      badge.dataset.state = "bad";
      text.textContent = "已连接 " + state.host + " · 心跳超时";
    } else if (state.ready) {
      badge.dataset.state = "ok";
      text.textContent = "已连接 " + state.host + " · 心跳正常";
    }
  }

  /* ---------- 左栏按钮 ---------- */
  function checkedBitmap(store) {
    var bits = 0;
    FREQS.forEach(function (f, i) { if (store[f[1]]) bits |= (1 << i); });
    return bits >>> 0;
  }
  function workMode() { return Number($("ctl-work-mode").value) || 1; }
  $("ctl-work-mode").addEventListener("change", function () {
    var tone = workMode() === 3;
    $("ctl-tone-g1-wrap").hidden = !tone;
    $("ctl-tone-g2-wrap").hidden = !tone;
  });
  $("ctl-any-emit").addEventListener("click", function () {
    var avail = availableBits(state.hb);
    var payload = { iWorkMode: workMode() }, anyOn = [];
    FREQS.forEach(function (f) {
      if (avail && !avail[f[1]]) return; // 只发送支持频点的开关字段
      payload["iSwitch" + f[1]] = state.checked[f[1]] ? 1 : 0;
      if (state.checked[f[1]]) anyOn.push(f[0]);
    });
    if (workMode() === 3) {
      var g1 = numOf("ctl-tone-g1"), g2 = numOf("ctl-tone-g2");
      if (g1 === null || g1 < -7 || g1 > 6 || g2 === null || g2 < -7 || g2 > 6) {
        log("err", "未发送 602：单载波通道号须为 -7~6"); return;
      }
      if (!avail || avail.G1) payload.iToneG1Chan = g1;
      if (!avail || avail.G2) payload.iToneG2Chan = g2;
    }
    if (!anyOn.length) { log("err", "未发送：未勾选任何频点"); return; }
    send("602", payload,
      "确认按勾选频点发射（工作模式 " + workMode() + "）？开启频点：" + anyOn.join("、"));
  });
  $("ctl-sync-switches").addEventListener("click", function () { syncFromHb(); log("sys", "600 已同步"); });
  $("ctl-any-off").addEventListener("click", function () {
    send("602", { iWorkMode: workMode(), iSwitch: 0 }); // 已切625时 send 内自动改625关
    send("625", { iSwitchEmit: 0, iSwitchEmitAsType: 0 }); // 便携625发射一并关闭
  });
  function send625Emit(on) {
    send("625", { iSwitchEmit: on ? 1 : 0 },
      on ? "确认开启便携发射（625 iSwitchEmit=1）？须已先选功能且 file_cfg_sw=1。" : null);
  }
  function send625Bitmap() {
    var bits = checkedBitmap(state.checked);
    send("625", { iSwitchEmitAsType: bits },
      bits ? "确认按分频点位图发射（625 iSwitchEmitAsType=" + bits + "）？" : null);
  }
  $("ctl-portable-bitmap").addEventListener("click", send625Bitmap);
  $("ctl-portable-on").addEventListener("click", function () { send625Emit(true); });
  $("ctl-portable-off").addEventListener("click", function () { send625Emit(false); });

  function sendAttenDelay(kind) {
    var avail = availableBits(state.hb);
    var qFreq = $(kind === "603" ? "ctl-atten-freq" : "ctl-delay-freq").value;
    var qVal = $(kind === "603" ? "ctl-atten-val" : "ctl-delay-val").value.trim();
    if (qVal !== "") {
      var qStore = kind === "603" ? state.attenIn : state.delayIn;
      FREQS.forEach(function (f) {
        if (avail && !avail[f[1]]) return;
        if (freqInSel(qFreq, f[1])) qStore[f[1]] = qVal;
      });
      renderAttenDelay();
    }
    var store = kind === "603" ? state.attenIn : state.delayIn;
    var prefix = kind === "603" ? "fAtten" : "fDelay";
    var payload = {}, bad = "";
    FREQS.forEach(function (f) {
      if (avail && !avail[f[1]]) return;
      var raw = store[f[1]];
      if (raw === undefined || String(raw).trim() === "") return;
      var n = Number(raw);
      if (!Number.isFinite(n)) { bad = f[0] + " 不是数字"; return; }
      if (kind === "603" && (n < 0 || n > 89)) { bad = f[0] + " 衰减须在 0~89 dB"; return; }
      payload[prefix + f[1]] = n;
    });
    if (bad) { log("err", "未发送 " + kind + "：" + bad); return; }
    if (!Object.keys(payload).length) { log("err", "未发送 " + kind + "：没有已填写的频点"); return; }
    send(kind, payload);
  }
  /* 自动补偿时延: 二维水平距离(模拟位置-设备定位位置) x -3.33564095 ns/m,
   * 保留 3 位小数; 勾选后在开启发射时下发一次全部支持频点,
   * 取消勾选立即下发 0 ns 恢复。位置变化不自动重发。 */
  function autoDelayValue() {
    var d = state.hb;
    var simuLat = hbNum(d, "dbSimuLat"), simuLon = hbNum(d, "dbSimuLon");
    var fixLat = hbNum(d, "dbFixLat"), fixLon = hbNum(d, "dbFixLon");
    if (simuLat === null || simuLon === null || fixLat === null || fixLon === null) return null;
    var rad = Math.PI / 180, R = 6371000;
    var dLat = (simuLat - fixLat) * rad, dLon = (simuLon - fixLon) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(fixLat * rad) * Math.cos(simuLat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    var dist = 2 * R * Math.asin(Math.sqrt(a)); // 二维水平距离 m
    return { dist: dist, ns: Math.round(dist * -3.33564095 * 1000) / 1000 };
  }
  function sendAutoDelay(ns) {
    var avail = availableBits(state.hb), payload = {};
    FREQS.forEach(function (f) {
      if (avail && !avail[f[1]]) return;
      payload["fDelay" + f[1]] = ns;
      state.delayIn[f[1]] = String(ns);
    });
    if (!Object.keys(payload).length) { log("err", "未发送 604 自动补偿：无支持频点"); return false; }
    renderAttenDelay();
    return send("604", payload, null, { silent: true });
  }
  function applyAutoDelayOnEmit() {
    if (!$("ctl-delay-auto").checked) return;
    var v = autoDelayValue();
    if (!v) { log("err", "自动补偿未下发：600 无模拟/定位位置"); return; }
    $("ctl-delay-val").value = v.ns.toFixed(3);
    if (sendAutoDelay(v.ns)) log("sys", "自动补偿 " + v.dist.toFixed(1) + " m → " + v.ns.toFixed(3) + " ns");
  }
  $("ctl-delay-auto").addEventListener("change", function () {
    var apBox = $("ctl-airport-delay-auto"); if (apBox) apBox.checked = this.checked;
    if (this.checked) {
      var v = autoDelayValue();
      if (v) $("ctl-delay-val").value = v.ns.toFixed(3);
      log("sys", "自动补偿已勾选，下发信号时补偿一次");
    } else if (state.ready) {
      $("ctl-delay-val").value = "0.000";
      if (sendAutoDelay(0)) log("sys", "自动补偿已取消，时延恢复 0 ns");
    }
  });
  $("ctl-603-apply").addEventListener("click", function () { sendAttenDelay("603"); });
  $("ctl-604-apply").addEventListener("click", function () { sendAttenDelay("604"); });
  /* 739 查询剩余频点信息: 4 个 1 频点明细在 600 内, 739 无其查询
   * 字段; 只查 iDevType 支持的其余频点, 789 aFreqInfo* 回填。 */
  function query739Payload() {
    var avail = availableBits(state.hb), payload = {};
    FREQS.forEach(function (f) {
      if (FIRST4.indexOf(f[1]) >= 0) return;
      if (avail && !avail[f[1]]) return;
      payload["iFreqInfoReq" + f[1]] = 1;
    });
    return payload;
  }
  $("ctl-739-query").addEventListener("click", function () {
    var payload = query739Payload();
    if (!Object.keys(payload).length) { log("err", "未发送 739：无可查询频点"); return; }
    send("739", payload);
  });
  /* 连接后循环查 739 (5 s): 首查延后 1.2 s 等首帧 600 到达, 以便按
   * iDevType 只查支持频点; 周期帧走 sendRawFrame 不记发送日志,
   * 789 回包只回填不记日志; 断开 stopLoops 停止。 */
  function start739Loop() {
    stop739Loop();
    var tick = function () {
      if (!state.ready) return;
      var payload = query739Payload();
      if (Object.keys(payload).length) sendRawFrame(buildFrame("739", payload));
    };
    state.q739Delay = setTimeout(function () { state.q739Delay = null; tick(); }, 1200);
    state.q739Timer = setInterval(tick, 5000);
    log("sys", "739 循环查询已开启（5 s）");
  }
  function stop739Loop() {
    if (state.q739Delay) { clearTimeout(state.q739Delay); state.q739Delay = null; }
    if (state.q739Timer) { clearInterval(state.q739Timer); state.q739Timer = null; }
  }
  /* 702: 每个节名只能填一个参数, 多参数逐帧发送 */
  function send702(section, pairs) {
    var sent = 0;
    pairs.forEach(function (p) {
      if (p[1] === null || p[1] === "") return;
      var payload = {};
      payload[section] = "[" + p[0] + " = " + p[1] + "]";
      if (send("702", payload)) sent++;
    });
    if (!sent) log("err", "未发送 702 " + section + "：没有已填写的参数");
    else scheduleConfigQuery(); // 702 发送后复查 737, 以 787 真实值回填
    return sent;
  }
  $("ctl-702-range").addEventListener("click", function () {
    var gear = numOf("ctl-range-gear");
    if (gear === null || gear < 1 || gear > 5) { log("err", "未发送 702：范围档位须为 1~5"); return; }
    send702("Range Gear Setting", [
      ["chn_delay[" + gear + "]", numOf("ctl-range-delay")],
      ["power_atten[" + gear + "]", numOf("ctl-range-atten")],
      ["out_dist[" + gear + "]", numOf("ctl-range-dist")],
    ]);
  });
  $("ctl-702-save").addEventListener("click", function () { if (send("702", { save: 1 })) scheduleConfigQuery(); });
  $("ctl-737-lure").addEventListener("click", function () { queryConfigParams(true); });
  $("ctl-737-config").addEventListener("click", function () { queryConfigParams(true); });
  $("ctl-query-config").addEventListener("click", function () { queryConfigParams(true); });
  var q736 = $("ctl-query-736"); if (q736) q736.addEventListener("click", function () {
    send("736", { iDevRunRequest: 1, iDevEmitRequest: 1, iDevRcvRequest: 1, iDevWarnRequest: 1,
      iDevModeRequest: 1, iDevPowerGearRequest: 1, iDevSpeedGearRequest: 1 });
  });
  document.querySelectorAll("[data-send]").forEach(function (btn) {
    btn.addEventListener("click", function () { send(btn.dataset.send, {}); });
  });

  $("ctl-601-apply").addEventListener("click", function () {
    var p = needNums([["ctl-lon", "dbLon"], ["ctl-lat", "dbLat"], ["ctl-alt", "dbAlt"]]);
    if (p && (p.dbLat < -90 || p.dbLat > 90 || p.dbLon < -180 || p.dbLon > 180)) {
      log("err", "未发送 601：纬度须 -90~90、经度须 -180~180"); return;
    }
    if (p) send("601", p);
  });
  $("ctl-pos-from-fix").addEventListener("click", function () { fillPos("dbFix"); });
  $("ctl-pos-from-simu").addEventListener("click", function () { fillPos("dbSimu"); });
  function fillPos(prefix) {
    if (!state.hb) { log("err", "暂无 600 心跳"); return; }
    $("ctl-pos-input").checked = true; // 锁定编辑, 防实时更新覆盖
    $("ctl-lon").value = hbNum(state.hb, prefix + "Lon");
    $("ctl-lat").value = hbNum(state.hb, prefix + "Lat");
    $("ctl-alt").value = hbNum(state.hb, prefix + "Alt");
    drawMap();
  }
  $("ctl-net-apply").addEventListener("click", function () {
    var ip = $("ctl-net-ip").value.trim(), mask = $("ctl-net-mask").value.trim(), gate = $("ctl-net-gate").value.trim();
    var ipRe = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (![ip, mask, gate].every(function (v) { return ipRe.test(v) && v.split(".").every(function (o) { return Number(o) <= 255; }); })) {
      log("err", "未发送 700：IP/掩码/网关格式不正确"); return;
    }
    send("700", { sIP: ip, sMASK: mask, sGATE: gate },
      "确认设置设备网络参数（700）？修改后设备 IP 变化，需按新 IP 重新连接。");
  });
  $("ctl-cycle-apply").addEventListener("click", function () {
    var n = numOf("ctl-cycle");
    if (n === null || n < 1 || n > 30) { log("err", "未发送 615：心跳周期须为 1~30 s"); return; }
    send("615", { iCycle: Math.round(n) });
  });
  $("ctl-protocol-apply").addEventListener("click", function () {
    send("708", { iProtocolType: Number($("ctl-protocol-type").value) },
      "确认设置协议类型（708）？切换后心跳/命令格式随之变化，可能需重新连接。");
  });
  function send613(date) {
    return send("613", { iYear: date.getUTCFullYear(), iMonth: date.getUTCMonth() + 1, iDay: date.getUTCDate(),
      iHour: date.getUTCHours(), iMin: date.getUTCMinutes(), iSec: date.getUTCSeconds() });
  }
  function fmtLocalInput(date) {
    var q = function (n) { return String(n).padStart(2, "0"); };
    return date.getFullYear() + "-" + q(date.getMonth() + 1) + "-" + q(date.getDate()) +
      "T" + q(date.getHours()) + ":" + q(date.getMinutes()) + ":" + q(date.getSeconds());
  }
  $("ctl-time-input").value = fmtLocalInput(new Date());
  /* 授时: 自动下发当前准确时间 (613 UTC) */
  $("ctl-time-apply").addEventListener("click", function () {
    $("ctl-time-input").value = fmtLocalInput(new Date());
    if (send613(new Date())) log("sys", "授时已下发当前时间");
  });
  /* 时间设置: 手动输入时间下发 (输入为本地时间, 转 UTC 613) */
  $("ctl-time-set").addEventListener("click", function () {
    var v = $("ctl-time-input").value;
    var date = v ? new Date(v) : null;
    if (!date || isNaN(date)) { log("err", "未发送 613：请先填写手动时间"); return; }
    if (send613(date)) log("sys", "时间设置已下发 " + v.replace("T", " "));
  });
  /* 重启强行确认: 无论「下发指令显示」勾选与否, 都弹窗显示 605
   * 指令帧并确认才发送, 取消不发送 (send 内 forceConfirm) */
  function reboot605() {
    send("605", { sReboot: "REBOOT" }, "确认重启设备（605）？重启期间心跳与发射将中断。",
      { forceConfirm: true });
  }
  $("ctl-reboot").addEventListener("click", reboot605);
  $("ctl-reboot-top").addEventListener("click", reboot605);

  /* ---------- 右栏页签 ---------- */
  document.querySelectorAll("[data-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-tab]").forEach(function (b) {
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      document.querySelectorAll("[data-tabpage]").forEach(function (page) {
        page.hidden = page.dataset.tabpage !== btn.dataset.tab;
      });
      state.activeTab = btn.dataset.tab;
      sync736Loop(); // 切离便携页自动停查, 切回恢复
      if (btn.dataset.tab === "map") drawMap();
      if (btn.dataset.tab === "deny") renderAirportList();
    });
  });

  /* 常用参数 */
  $("ctl-608-apply").addEventListener("click", function () {
    var p = needNums([["ctl-init-speed", "fInitSpeedVal"], ["ctl-init-head", "fInitSpeedHead"]]);
    if (p) send("608", p);
  });
  $("ctl-609-apply").addEventListener("click", function () {
    var p = needNums([["ctl-acc-speed", "fAccSpeedVal"], ["ctl-acc-head", "fAccSpeedHead"]]);
    if (p) send("609", p);
  });
  function send701(silent) {
    var p = needNums([["ctl-vert-speed", "fVertSpeed"]]);
    if (!p) return false;
    p.iVertDir = Number($("ctl-vert-dir").value);
    /* 循环发送 silent 不参与下发指令显示; 手动「设置701」才弹窗 */
    if (!send("701", p, null, silent ? { silent: true } : null)) return false;
    /* 600 无垂直速度字段, 当前值显示最近一次实际下发值;
     * 心跳超时清空期间不回填, 恢复后下一轮循环自动显示 */
    if (!state.hbTimedOut) {
      $("ctl-cur-vert").textContent = p.fVertSpeed.toFixed(3) + " m/s";
      $("ctl-cur-vert-dir").textContent = p.iVertDir === 1 ? "向下" : "向上";
    }
    return true;
  }
  $("ctl-701-apply").addEventListener("click", function () { send701(false); });
  /* 垂直速度循环发送 701 (1 s): 默认勾选, 连接成功自动开始, 取消复选/断开停止 */
  function startVertLoop() {
    stopVert();
    if (!$("ctl-vert-auto").checked || !state.ready) return;
    if (!send701(true)) { $("ctl-vert-auto").checked = false; return; }
    state.vertTimer = setInterval(function () {
      if (!state.ready) { stopVert(); return; }
      if (!send701(true)) { stopVert(); $("ctl-vert-auto").checked = false; }
    }, 1000);
    log("sys", "垂直速度循环发送 701（1 s）");
  }
  $("ctl-vert-auto").addEventListener("change", function () {
    stopVert();
    if (!this.checked) { log("sys", "垂直速度循环已停止"); return; }
    if (!state.ready) { log("sys", "垂直速度循环已开启，连接后自动发送"); return; }
    startVertLoop();
  });
  function stopVert() {
    if (state.vertTimer) { clearInterval(state.vertTimer); state.vertTimer = null; }
  }
  /* 新运动模式 (704 设置运动模式开关): 协议字段 iSwitchSportMode
   * (0 关/1 开) + fHeadMoveAngle (直线角度 0~360°) 或
   * iCircleMoveDir (圆周方向 0 顺/1 逆), 后两者互斥, 无单独模式
   * 类型字段, 模式由所带参数区分。开启必须一帧同时带开关+模式
   * 参数, 单发 iSwitchSportMode:1 设备不认; 关闭只发开关 0。
   * 状态以 600 iSportModeSw (0 关/1 开/2 不支持) 与 743->793
   * 查询回填为准; 下发后 4 s 内 600 未跟上时保持勾选不闪回。 */
  function setSportChecks(on, unsupported) {
    ["ctl-sport-check", "ctl-newsport-check"].forEach(function (id) {
      var cb = $(id); if (!cb) return;
      cb.checked = !!on; cb.disabled = !!unsupported;
      cb.title = unsupported ? "设备不支持运动模式（600 iSportModeSw=2）" : "";
    });
  }
  function applySportState(sw, force) {
    if (sw === null || sw === undefined || !isFinite(sw)) return;
    var p = state.sportPending;
    if (p && !force) {
      if (sw === p.expected) state.sportPending = null;
      else if (Date.now() - p.at < 4000) { setSportChecks(p.expected === 1); return; }
      else state.sportPending = null; // 超时未跟上, 以设备真实状态为准
    }
    setSportChecks(sw === 1, sw === 2);
  }
  function querySportMode() { if (state.ready) send("743", {}, null, { silent: true }); }
  function send704(on) {
    var payload = { iSwitchSportMode: on ? 1 : 0 };
    if (on) {
      if ($("ctl-sport-mode").value === "circle") {
        payload.iCircleMoveDir = Number($("ctl-sport-circle-dir").value) === 1 ? 1 : 0;
      } else {
        var angle = numOf("ctl-sport-angle");
        if (angle === null || angle < 0 || angle > 360) { log("err", "未发送 704：直线运动角度须为 0~360°"); return false; }
        payload.fHeadMoveAngle = angle;
      }
    }
    if (!send("704", payload)) return false;
    state.sportPending = { expected: on ? 1 : 0, at: Date.now() };
    setSportChecks(on);
    setTimeout(querySportMode, 600); // 743 查 793 真实状态回填
    return true;
  }
  /* 设置按钮: 按所选模式+参数开启 (一帧带齐); 关闭取消勾选即可 */
  $("ctl-704-apply").addEventListener("click", function () { send704(true); });
  /* 已开启时改模式/方向/角度, 立即按新模式+参数重发 704 */
  ["ctl-sport-mode", "ctl-sport-circle-dir", "ctl-sport-angle"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      if ($("ctl-newsport-check").checked) send704(true);
    });
  });
  $("ctl-709-apply").addEventListener("click", function () {
    send("709", { iDecepMode: Number($("ctl-decep-mode").value) });
  });
  $("ctl-705-apply").addEventListener("click", function () {
    var mode = Number($("ctl-emit-guard").value), t = numOf("ctl-emit-time");
    if (mode === 1 && (t === null || t < 6 || t > 600)) { log("err", "未发送 705：自适应检测时间须为 6~600 s"); return; }
    var payload = { iEmitMode: mode };
    if (mode === 1 && t !== null) payload.iTime = Math.round(t);
    if (send("705", payload)) { restartGuard(); log("sys", "705 已下发，当前模式以 600 Bit7 回填为准"); }
  });
  $("ctl-706-apply").addEventListener("click", function () { send("706", { iUserHeartBeat: 1 }); });
  $("ctl-706-auto").addEventListener("change", restartGuard);
  function stopGuard() {
    if (state.guardTimer) { clearInterval(state.guardTimer); state.guardTimer = null; }
  }
  /* 705 巡检模式: 超过 iTime 未收到 706 设备自动关发射;
   * 本页周期发送间隔取 iTime 一半 (上限 30 s), 属页面行为。 */
  function restartGuard() {
    stopGuard();
    if (!$("ctl-706-auto").checked || Number($("ctl-emit-guard").value) !== 1) return;
    var t = numOf("ctl-emit-time") || 10;
    var interval = Math.min(30000, Math.max(2000, t * 500));
    state.guardTimer = setInterval(function () {
      if (state.ready) send("706", { iUserHeartBeat: 1 }, null, { silent: true });
    }, interval);
    log("sys", "706 间隔 " + Math.round(interval / 1000) + " s");
  }

  /* 便携 */
  $("ctl-portable-apply").addEventListener("click", function () {
    var p = needNums([["ctl-heading-ctrl", "iSwitchHeadingCtrl"], ["ctl-portable-heading", "iDeviceHeading"]]);
    if (!p) return;
    p.iSwitchLureCtrl = Number($("ctl-lure-ctrl").value);
    p.iSwitchSpeedGear = Number($("ctl-speed-gear").value);
    p.iSwitchPowerGear = Number($("ctl-power-gear").value);
    send("625", p);
  });
  $("ctl-702-config").addEventListener("click", function () {
    send702("Config", [
      ["file_cfg_sw", $("ctl-file-cfg").value],
      ["auto_local_sw", $("ctl-auto-local").value],
    ]);
  });
  $("ctl-702-speed").addEventListener("click", function () {
    send702("Speed Gear Setting", [
      ["sharp_speed[1]", numOf("ctl-sharp-1")],
      ["sharp_speed[2]", numOf("ctl-sharp-2")],
      ["sharp_speed[3]", numOf("ctl-sharp-3")],
    ]);
  });

  /* 区域拒止: 机场选择。数据 public/static/airports.js
   * (window.CTL_AIRPORTS, [纬度,经度,名称]); 距参考位置
   * (模拟位置 dbSimu / 设备定位 dbFix) Haversine 距离升序,
   * 地球半径 6371.0088 km; 单击选中, 双击或按钮发 601
   * 设置模拟位置 (高度用当前模拟高度, 无则参考高度)。 */
  var selectedAirport = null; // [lat, lon, name]
  function airportRefPos() {
    var prefix = $("ctl-airport-ref").value === "fix" ? "dbFix" : "dbSimu";
    var lat = hbNum(state.hb, prefix + "Lat"), lon = hbNum(state.hb, prefix + "Lon");
    if (lat === null || lon === null) return null;
    return { lat: lat, lon: lon, alt: hbNum(state.hb, prefix + "Alt") };
  }
  function airportDistKm(ref, lat, lon) {
    var rad = Math.PI / 180;
    var dLat = (lat - ref.lat) * rad, dLon = (lon - ref.lon) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(ref.lat * rad) * Math.cos(lat * rad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * 6371.0088 * Math.asin(Math.sqrt(a));
  }
  /* 参考坐标 + 自动补偿时延均值: 600/789 合并时延均值与
   * 模拟-定位距离 (Km); 复选与左栏 604「自动」同一状态 */
  function renderAirportMeta() {
    var coordEl = $("ctl-airport-coord"), meanEl = $("ctl-airport-delay-mean");
    if (!coordEl || !meanEl) return;
    var ref = airportRefPos();
    coordEl.textContent = ref
      ? "参考坐标: " + ref.lat.toFixed(6) + "°, " + ref.lon.toFixed(6) + "°, " +
        (ref.alt === null ? "—" : ref.alt.toFixed(1) + " m")
      : "参考坐标: —";
    var avail = availableBits(state.hb), vals = [], tot = 0;
    FREQS.forEach(function (f) {
      if (avail && !avail[f[1]]) return;
      tot++;
      var v = currentAttenDelay(f[1]).delay;
      if (v !== null) vals.push(v);
    });
    var mean = vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : null;
    var auto = autoDelayValue();
    meanEl.textContent = !state.hb ? "—" : vals.length + "/" + tot + "频点均值 " +
      (mean === null ? "—" : mean.toFixed(3)) + " ns" +
      (auto ? " (" + (auto.dist / 1000).toFixed(3) + "Km)" : "");
    var box = $("ctl-airport-delay-auto"), main = $("ctl-delay-auto");
    if (box && main && document.activeElement !== box) box.checked = main.checked;
  }
  function renderAirportList() {
    var body = $("ctl-airport-body");
    if (!body) return;
    var ref = airportRefPos();
    var kw = $("ctl-airport-filter").value.trim();
    var rows = (window.CTL_AIRPORTS || []).filter(function (a) {
      return !kw || a[2].indexOf(kw) >= 0;
    }).map(function (a) {
      return { a: a, dist: ref ? airportDistKm(ref, a[0], a[1]) : null };
    });
    if (ref) rows.sort(function (x, y) { return x.dist - y.dist; });
    body.textContent = "";
    var frag = document.createDocumentFragment();
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.dataset.lat = r.a[0]; tr.dataset.lon = r.a[1]; tr.dataset.name = r.a[2];
      if (selectedAirport && selectedAirport[2] === r.a[2] &&
          selectedAirport[0] === r.a[0] && selectedAirport[1] === r.a[1])
        tr.className = "is-selected";
      [r.a[2], r.dist === null ? "—" : r.dist.toFixed(2) + " km",
       r.a[1].toFixed(6) + "°", r.a[0].toFixed(6) + "°"].forEach(function (t, idx) {
        var td = document.createElement("td"); td.textContent = t;
        if (idx === 0) td.title = t; // 名称列省略号截断时悬停看全名
        tr.appendChild(td);
      });
      frag.appendChild(tr);
    });
    if (!rows.length) {
      var tr0 = document.createElement("tr"), td0 = document.createElement("td");
      td0.colSpan = 4; td0.textContent = "无匹配机场"; tr0.appendChild(td0);
      frag.appendChild(tr0);
    }
    body.appendChild(frag);
    renderAirportMeta();
  }
  function selectAirport(tr) {
    selectedAirport = [Number(tr.dataset.lat), Number(tr.dataset.lon), tr.dataset.name];
    document.querySelectorAll("#ctl-airport-body tr").forEach(function (n) {
      n.classList.toggle("is-selected", n === tr);
    });
    $("ctl-airport-selected").textContent = "已选目标: " + selectedAirport[2];
    $("ctl-airport-apply").disabled = !state.ready;
  }
  function applyAirport601() {
    if (!selectedAirport) { log("err", "未发送 601：未选择机场"); return; }
    var ref = airportRefPos();
    var alt = hbNum(state.hb, "dbSimuAlt");
    if (alt === null && ref) alt = ref.alt;
    if (alt === null) alt = numOf("ctl-alt");
    if (alt === null) { log("err", "未发送 601：无模拟/参考高度"); return; }
    if (send("601", { dbLon: selectedAirport[1], dbLat: selectedAirport[0], dbAlt: alt }))
      log("sys", "已设置模拟位置为 " + selectedAirport[2]);
  }
  $("ctl-airport-body").addEventListener("click", function (e) {
    var tr = e.target.closest("tr[data-name]"); if (tr) selectAirport(tr);
  });
  $("ctl-airport-body").addEventListener("dblclick", function (e) {
    var tr = e.target.closest("tr[data-name]");
    if (tr) { selectAirport(tr); applyAirport601(); }
  });
  $("ctl-airport-apply").addEventListener("click", applyAirport601);
  $("ctl-airport-refresh").addEventListener("click", renderAirportList);
  $("ctl-airport-ref").addEventListener("change", renderAirportList);
  $("ctl-airport-filter").addEventListener("input", renderAirportList);
  /* 自动补偿复选与左栏 604「自动」同步, 走同一处理逻辑 */
  $("ctl-airport-delay-auto").addEventListener("change", function () {
    var main = $("ctl-delay-auto");
    main.checked = this.checked;
    main.dispatchEvent(new Event("change"));
  });
  renderAirportList();

  /* 圆周参数 610（常用参数） */
  $("ctl-610-apply").addEventListener("click", function () {
    var p = needNums([["ctl-cir-radius", "fCirRadius"], ["ctl-cir-cycle", "fCirCycle"]]);
    if (p) { p.iCirRotDir = Number($("ctl-cir-dir").value); send("610", p); }
  });

  /* 位置地图: 免费瓦片 (免 key, 无第三方库, 自研墨卡托渲染)
     默认高德瓦片国内直连快, 为 GCJ-02 坐标系, 显示前 WGS84->GCJ02, 点击回填反算;
     OSM/CARTO 为 WGS84 直显, 国内可能慢/不通; 瓦片失败自动保留经纬网格示意。 */
  var MAP_SOURCES = {
    amap: { name: "高德", gcj: true,
      url: function (z, x, y) { return "https://webrd0" + (1 + (x + y) % 4) +
        ".is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=" + x + "&y=" + y + "&z=" + z; } },
    osm: { name: "OSM", gcj: false,
      url: function (z, x, y) { return "https://tile.openstreetmap.org/" + z + "/" + x + "/" + y + ".png"; } },
    carto: { name: "CARTO", gcj: false,
      url: function (z, x, y) { return "https://basemaps.cartocdn.com/light_all/" + z + "/" + x + "/" + y + ".png"; } },
    none: { name: "示意", gcj: false, url: null },
  };
  var mapState = { lon: null, lat: null, zoom: 15, source: "amap", follow: true,
    track: [], tiles: {}, tileFail: 0, drag: null, moved: false, speed: null, speedAt: 0 };
  try {
    var savedSrc = localStorage.getItem("ctl-map-source");
    if (savedSrc && MAP_SOURCES[savedSrc]) mapState.source = savedSrc;
  } catch (e) { /* localStorage 不可用时用默认高德 */ }
  function outOfChina(lon, lat) { return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271; }
  function gcjDelta(lon, lat) {
    var a = 6378245.0, ee = 0.00669342162296594323;
    var dLat = -100 + 2 * lon + 3 * lat + 0.2 * lat * lat + 0.1 * lon * lat + 0.2 * Math.sqrt(Math.abs(lon));
    dLat += (20 * Math.sin(6 * lon * Math.PI) + 20 * Math.sin(2 * lon * Math.PI)) * 2 / 3;
    dLat += (20 * Math.sin(lat * Math.PI) + 40 * Math.sin(lat / 3 * Math.PI)) * 2 / 3;
    dLat += (160 * Math.sin(lat / 12 * Math.PI) + 320 * Math.sin(lat * Math.PI / 30)) * 2 / 3;
    var dLon = 300 + lon + 2 * lat + 0.1 * lon * lon + 0.1 * lon * lat + 0.1 * Math.sqrt(Math.abs(lon));
    dLon += (20 * Math.sin(6 * lon * Math.PI) + 20 * Math.sin(2 * lon * Math.PI)) * 2 / 3;
    dLon += (20 * Math.sin(lon * Math.PI) + 40 * Math.sin(lon / 3 * Math.PI)) * 2 / 3;
    dLon += (150 * Math.sin(lon / 12 * Math.PI) + 300 * Math.sin(lon / 30 * Math.PI)) * 2 / 3;
    var rad = lat / 180 * Math.PI, magic = 1 - ee * Math.sin(rad) * Math.sin(rad);
    dLat = dLat * 180 / ((a * (1 - ee)) / (magic * Math.sqrt(magic)) * Math.PI);
    dLon = dLon * 180 / (a / Math.sqrt(magic) * Math.cos(rad) * Math.PI);
    return [dLon, dLat];
  }
  function wgsToGcj(lon, lat) {
    if (outOfChina(lon, lat)) return [lon, lat];
    var d = gcjDelta(lon - 105, lat - 35);
    return [lon + d[0], lat + d[1]];
  }
  function gcjToWgs(lon, lat) {
    if (outOfChina(lon, lat)) return [lon, lat];
    var w = [lon, lat];
    for (var i = 0; i < 3; i++) { var g = wgsToGcj(w[0], w[1]); w = [w[0] + lon - g[0], w[1] + lat - g[1]]; }
    return w;
  }
  function toDisplay(lon, lat) {
    return MAP_SOURCES[mapState.source].gcj ? wgsToGcj(lon, lat) : [lon, lat];
  }
  function fromDisplay(lon, lat) {
    return MAP_SOURCES[mapState.source].gcj ? gcjToWgs(lon, lat) : [lon, lat];
  }
  function haversineM(lon1, lat1, lon2, lat2) {
    var r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function recordTrack() {
    var lon = hbNum(state.hb, "dbSimuLon"), lat = hbNum(state.hb, "dbSimuLat");
    if (lon === null || lat === null || (lon === 0 && lat === 0)) { mapState.speed = null; return; }
    var now = Date.now();
    var last = mapState.track[mapState.track.length - 1];
    if (last && Math.abs(last[0] - lon) < 1e-7 && Math.abs(last[1] - lat) < 1e-7) {
      /* 位置未变化不算速度样本: renderStatus 另有 1 s 定时重渲染, 与 600
         心跳交替调用本函数, 旧逻辑把同位置重渲染算成 v=0 并清零, 下一
         真实样本再经 0.5 平滑只剩一半 (匀速 5 m/s 显示约 2.5 m/s) */
      if (now - last[2] > 3000) { mapState.speed = 0; mapState.speedAt = now; } /* 静止显 0 */
      return;
    }
    if (last) {
      /* 相邻两个不同模拟位置的距离/真实时间差, 直接作瞬时速度不平滑;
         设备位置更新间隔大于心跳间隔时 dt 随之变大, 结果仍准确 */
      var dt = (now - last[2]) / 1000;
      if (dt >= 0.3) {
        var v = haversineM(last[0], last[1], lon, lat) / dt;
        mapState.speed = v < 0.05 ? 0 : v;
        mapState.speedAt = now;
      }
    }
    mapState.track.push([lon, lat, now]);
    if (mapState.track.length > 2000) mapState.track.splice(0, mapState.track.length - 2000);
  }
  function simuSpeedText() {
    if (mapState.speed === null || Date.now() - mapState.speedAt > 10000) return "—";
    return mapState.speed.toFixed(2) + " m/s (" + (mapState.speed * 3.6).toFixed(2) + " km/h)";
  }
  function mapCenterWgs() {
    if (mapState.lon !== null) return [mapState.lon, mapState.lat];
    var d = state.hb;
    if (hbNum(d, "dbSimuLon") !== null) return [hbNum(d, "dbSimuLon"), hbNum(d, "dbSimuLat")];
    if (hbNum(d, "dbFixLon") !== null) return [hbNum(d, "dbFixLon"), hbNum(d, "dbFixLat")];
    var inLon = numOf("ctl-lon"), inLat = numOf("ctl-lat");
    if (inLon !== null && inLat !== null) return [inLon, inLat];
    return [104.0668, 30.5728]; // 无数据时成都示意中心
  }
  function project(lon, lat, zoom) {
    var s = 256 * Math.pow(2, zoom);
    var sin = Math.sin(Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180);
    return [(lon + 180) / 360 * s, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s];
  }
  function unproject(x, y, zoom) {
    var s = 256 * Math.pow(2, zoom);
    return [x / s * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y / s))) * 180 / Math.PI];
  }
  function drawMap() {
    recordTrack();
    var canvas = $("ctl-map-canvas");
    var page = document.querySelector('[data-tabpage="map"]');
    if (!canvas || (page && page.hidden)) return;
    var followEl = $("ctl-map-follow");
    mapState.follow = !followEl || followEl.checked;
    if (mapState.follow) {
      var sLon = hbNum(state.hb, "dbSimuLon"), sLat = hbNum(state.hb, "dbSimuLat");
      var fLon = hbNum(state.hb, "dbFixLon"), fLat = hbNum(state.hb, "dbFixLat");
      if (sLon !== null && sLat !== null) { mapState.lon = sLon; mapState.lat = sLat; }
      else if (fLon !== null && fLat !== null) { mapState.lon = fLon; mapState.lat = fLat; }
    }
    var rect = canvas.getBoundingClientRect();
    var W = Math.max(320, Math.round(rect.width)), H = 460;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + "px";
    }
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    ctx.fillStyle = dark ? "#16222e" : "#eef3f6"; ctx.fillRect(0, 0, W, H);
    var centerWgs = mapCenterWgs();
    var center = toDisplay(centerWgs[0], centerWgs[1]);
    var zoom = mapState.zoom;
    var cPx = project(center[0], center[1], zoom);
    var originX = cPx[0] - W / 2, originY = cPx[1] - H / 2;
    var src = MAP_SOURCES[mapState.source];
    if (src.url) {
      var maxTile = Math.pow(2, zoom);
      var tx0 = Math.floor(originX / 256), tx1 = Math.floor((originX + W) / 256);
      var ty0 = Math.floor(originY / 256), ty1 = Math.floor((originY + H) / 256);
      for (var tx = tx0; tx <= tx1; tx++) for (var ty = ty0; ty <= ty1; ty++) {
        if (ty < 0 || ty >= maxTile) continue;
        var wx = ((tx % maxTile) + maxTile) % maxTile;
        var key = mapState.source + "/" + zoom + "/" + wx + "/" + ty;
        var img = mapState.tiles[key];
        if (!img) {
          img = new Image(); img.crossOrigin = "anonymous";
          img.onload = function () { drawMap(); };
          img.onerror = function () { this.dataset.fail = "1"; mapState.tileFail++; drawMap(); };
          img.src = src.url(zoom, wx, ty);
          mapState.tiles[key] = img;
          if (Object.keys(mapState.tiles).length > 400) mapState.tiles = {};
        }
        if (img.complete && img.naturalWidth) {
          ctx.drawImage(img, tx * 256 - originX, ty * 256 - originY, 256, 256);
        }
      }
    } else {
      ctx.strokeStyle = dark ? "rgba(160,190,220,.25)" : "rgba(40,80,120,.22)";
      ctx.fillStyle = dark ? "#9db8d2" : "#46617a"; ctx.font = "12px sans-serif";
      for (var gx = 0; gx <= W; gx += 110) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        var gl = fromDisplay(unproject(originX + gx, originY, zoom)[0], center[1]);
        ctx.fillText(gl[0].toFixed(5), gx + 4, H - 8);
      }
      for (var gy = 0; gy <= H; gy += 110) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        var gt = fromDisplay(center[0], unproject(originX, originY + gy, zoom)[1]);
        ctx.fillText(gt[1].toFixed(5), 6, gy - 4);
      }
    }
    function xyOf(lon, lat) {
      var disp = toDisplay(lon, lat), px = project(disp[0], disp[1], zoom);
      return [px[0] - originX, px[1] - originY];
    }
    if (mapState.track.length > 1) {
      /* 轨迹纯红折线: 缩小地图时仍能看到红线 */
      ctx.strokeStyle = "#ff0000"; ctx.lineWidth = 3; ctx.beginPath();
      mapState.track.forEach(function (pt, i) {
        var xy = xyOf(pt[0], pt[1]);
        if (i === 0) ctx.moveTo(xy[0], xy[1]); else ctx.lineTo(xy[0], xy[1]);
      });
      ctx.stroke(); ctx.lineWidth = 1;
      /* 轨迹按点标记: 每点画半径 6px 完全红色圆点, 无白描边 */
      mapState.track.forEach(function (pt) {
        var xy = xyOf(pt[0], pt[1]);
        ctx.fillStyle = "#ff0000";
        ctx.beginPath(); ctx.arc(xy[0], xy[1], 6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.lineWidth = 1;
    }
    var points = [
      ["设备定位", hbNum(state.hb, "dbFixLon"), hbNum(state.hb, "dbFixLat"), "#1a7f37"],
      ["模拟位置", hbNum(state.hb, "dbSimuLon"), hbNum(state.hb, "dbSimuLat"), "#cf222e"],
    ];
    /* 输入位置标记仅勾选「输入」(编辑模式) 时显示, 未勾选不显示 */
    var posInputEl = $("ctl-pos-input");
    if (posInputEl && posInputEl.checked) {
      points.push(["输入位置", numOf("ctl-lon"), numOf("ctl-lat"), "#0969da"]);
    }
    ctx.font = "bold 12px sans-serif";
    points.forEach(function (pt) {
      if (pt[1] === null || pt[2] === null) return;
      var xy = xyOf(pt[1], pt[2]);
      ctx.fillStyle = pt[3]; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(xy[0], xy[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      /* 模拟位置两行: 经度,纬度，高度 / 速度; 其余标记一行 */
      var lines = pt[0] === "模拟位置"
        ? [pt[0] + " " + pt[1].toFixed(6) + "," + pt[2].toFixed(6) + "，" + fmtNum(hbNum(state.hb, "dbSimuAlt")),
           simuSpeedText()]
        : [pt[0] + " " + pt[1].toFixed(6) + ", " + pt[2].toFixed(6)];
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.85)";
      lines.forEach(function (label, li) {
        var ly = xy[1] + (lines.length > 1 ? -2 + li * 15 : 4);
        ctx.strokeText(label, xy[0] + 11, ly);
        ctx.fillText(label, xy[0] + 11, ly);
      });
      ctx.lineWidth = 1;
    });
    var note = $("ctl-map-note");
    if (note) note.textContent = src.name + " z" + zoom + " · 模拟速度 " + simuSpeedText() + " · 轨迹 " + mapState.track.length + " 点" +
      (mapState.tileFail ? " · 瓦片失败 " + mapState.tileFail + "（可切换图源）" : "");
  }
  (function initMap() {
    var sel = $("ctl-map-source");
    if (sel) {
      sel.value = mapState.source;
      sel.addEventListener("change", function () {
        mapState.source = sel.value; mapState.tileFail = 0;
        try { localStorage.setItem("ctl-map-source", sel.value); } catch (e) {}
        drawMap();
      });
    }
    var canvas = $("ctl-map-canvas");
    if (!canvas) return;
    function zoomBy(d, ev) {
      var old = mapState.zoom;
      mapState.zoom = Math.max(3, Math.min(18, old + d));
      if (mapState.zoom === old) return;
      if (ev) { /* 以鼠标位置为锚缩放 */
        var rect = canvas.getBoundingClientRect();
        var fx = ev.clientX - rect.left, fy = ev.clientY - rect.top;
        var center = toDisplay(mapCenterWgs()[0], mapCenterWgs()[1]);
        var cPx = project(center[0], center[1], old);
        var anchor = unproject(cPx[0] - rect.width / 2 + fx, cPx[1] - 460 / 2 + fy, old);
        var aPx = project(anchor[0], anchor[1], mapState.zoom);
        var newCenter = unproject(aPx[0] - fx + rect.width / 2, aPx[1] - fy + 460 / 2, mapState.zoom);
        var wgs = fromDisplay(newCenter[0], newCenter[1]);
        mapState.lon = wgs[0]; mapState.lat = wgs[1];
        var f = $("ctl-map-follow"); if (f) f.checked = false;
      }
      drawMap();
    }
    canvas.addEventListener("wheel", function (ev) {
      ev.preventDefault(); zoomBy(ev.deltaY < 0 ? 1 : -1, ev);
    }, { passive: false });
    canvas.addEventListener("pointerdown", function (ev) {
      mapState.drag = { x: ev.clientX, y: ev.clientY }; mapState.moved = false;
      canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener("pointermove", function (ev) {
      if (!mapState.drag) return;
      var dx = ev.clientX - mapState.drag.x, dy = ev.clientY - mapState.drag.y;
      if (Math.abs(dx) + Math.abs(dy) < 3) return;
      mapState.moved = true;
      var center = toDisplay(mapCenterWgs()[0], mapCenterWgs()[1]);
      var cPx = project(center[0], center[1], mapState.zoom);
      var nc = unproject(cPx[0] - dx, cPx[1] - dy, mapState.zoom);
      var wgs = fromDisplay(nc[0], nc[1]);
      mapState.lon = wgs[0]; mapState.lat = wgs[1];
      mapState.drag = { x: ev.clientX, y: ev.clientY };
      var f = $("ctl-map-follow"); if (f) f.checked = false;
      drawMap();
    });
    canvas.addEventListener("pointerup", function (ev) {
      var wasDrag = mapState.moved;
      mapState.drag = null; mapState.moved = false;
      if (wasDrag) return;
      var rect = canvas.getBoundingClientRect();
      var center = toDisplay(mapCenterWgs()[0], mapCenterWgs()[1]);
      var cPx = project(center[0], center[1], mapState.zoom);
      var disp = unproject(cPx[0] - rect.width / 2 + (ev.clientX - rect.left),
        cPx[1] - 460 / 2 + (ev.clientY - rect.top), mapState.zoom);
      var wgs = fromDisplay(disp[0], disp[1]);
      $("ctl-lon").value = wgs[0].toFixed(7);
      $("ctl-lat").value = wgs[1].toFixed(7);
      var inp = $("ctl-pos-input"); if (inp) inp.checked = true;
      log("sys", "地图选点 " + wgs[0].toFixed(7) + ", " + wgs[1].toFixed(7) + " 已回填 601 输入");
      drawMap();
    });
    var zin = $("ctl-map-zoom-in"), zout = $("ctl-map-zoom-out");
    if (zin) zin.addEventListener("click", function () { zoomBy(1); });
    if (zout) zout.addEventListener("click", function () { zoomBy(-1); });
    var clear = $("ctl-map-track-clear");
    if (clear) clear.addEventListener("click", function () { mapState.track = []; drawMap(); });
    var follow = $("ctl-map-follow");
    if (follow) follow.addEventListener("change", drawMap);
    window.addEventListener("resize", drawMap);
  })();


  /* ---------- 截图控件: 预设频点/快捷行/挡位/罗盘 ---------- */
  var PRESETS = {
    g12: ["L2","G2","B3I","E5A","E5B","B2I","B2A","B2B","NAVICL5","QZSSL2C","QZSSL5"],
    g15: ["L1","B1I","G1","E1","B1C","L1C","QZSSL1CA","QZSSL1C","NAVICL1"],
    four: ["L1","B1I","G1","E1"],
  };
  ["ctl-atten-freq","ctl-delay-freq"].forEach(function(id){
    var sel=$(id);
    [["G15","1.5G"],["G12","1.2G"],["FOUR","四频点"]].forEach(function(g){
      var o=document.createElement("option"); o.value=g[0]; o.textContent=g[1]; sel.appendChild(o); });
    FREQS.forEach(function(f){ var o=document.createElement("option"); o.value=f[1]; o.textContent=f[0]; sel.appendChild(o); });
    sel.addEventListener("change", function(){ renderStatus(); });
  });
  /* 发射状态以 600 iFreqSwitchSta 为准: 预设内可用频点全开=开启(绿) */
  function presetOn(kind, on, avail){
    if (kind==="any") return Object.keys(on).length>0;
    var list = kind==="all" ? FREQS.map(function(f){return f[1];}) : (PRESETS[kind]||[]);
    var targets=list.filter(function(x){return !avail||avail[x];});
    return targets.length>0 && targets.every(function(x){return on[x];});
  }
  function renderEmitButtons(on, avail){
    document.querySelectorAll("[data-preset],[data-portable-preset]").forEach(function(btn){
      btn.classList.toggle("is-emitting", presetOn(btn.dataset.preset||btn.dataset.portablePreset, on, avail));
    });
    var any=$("ctl-preset-any");
    if (any) any.classList.toggle("is-emitting", presetOn("any", on, avail));
  }
  document.querySelectorAll("[data-preset]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var kind=btn.dataset.preset, avail=availableBits(state.hb), on=onBits(state.hb);
      if (presetOn(kind,on,avail)) { /* 已开启再按=关闭, 不确认 */
        if (kind==="all") { send("602",{iWorkMode:workMode(),iSwitch:0}); return; }
        var off={iWorkMode:workMode()};
        (PRESETS[kind]||[]).forEach(function(x){ if(!avail||avail[x]){ off["iSwitch"+x]=0; state.checked[x]=false; } });
        renderFreqSwitches(); send("602",off); return;
      }
      if (kind==="all") { send("602",{iWorkMode:workMode(),iSwitch:1},"确认全频点打开发射（602）？"); return; }
      var list=PRESETS[kind]||[], payload={iWorkMode:workMode()}, names=[];
      FREQS.forEach(function(f){
        if (avail && !avail[f[1]]) return;
        var en=list.indexOf(f[1])>=0;
        state.checked[f[1]]=en; payload["iSwitch"+f[1]]=en?1:0;
        if(en) names.push(f[0]);
      });
      renderFreqSwitches();
      send("602",payload,"确认按预设频点发射（602）？开启："+names.join("、"));
    });
  });
  /* 便携发射频点走 625: 全频点 iSwitchEmit, 分组 iSwitchEmitAsType 位图 */
  document.querySelectorAll("[data-portable-preset]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var kind=btn.dataset.portablePreset, avail=availableBits(state.hb), on=onBits(state.hb);
      if (presetOn(kind,on,avail)) { /* 已开启再按=关闭625, 不确认 */
        if (kind==="all") send("625",{iSwitchEmit:0});
        else send("625",{iSwitchEmitAsType:0});
        return;
      }
      if (kind==="all") { send("625",{iSwitchEmit:1},"确认全频点开启便携发射（625 iSwitchEmit=1）？须已先选功能且 file_cfg_sw=1。"); return; }
      var list=PRESETS[kind]||[], bits=0, names=[];
      FREQS.forEach(function(f,i){
        if (list.indexOf(f[1])>=0 && (!avail||avail[f[1]])) { bits|=(1<<i); names.push(f[0]); }
      });
      send("625",{iSwitchEmitAsType:bits>>>0},"确认按频点开启便携发射（625 位图）？开启："+names.join("、"));
    });
  });
  $("ctl-preset-any").addEventListener("click", function(){
    if (presetOn("any",onBits(state.hb),availableBits(state.hb))) {
      send("602",{iWorkMode:workMode(),iSwitch:0}); return;
    }
    var d=$("ctl-any-freq"); d.open=!d.open;
  });
  document.querySelectorAll("[data-quick-sw]").forEach(function(cb){
    cb.addEventListener("change", function(){
      var parts=cb.dataset.quickSw.split(","), payload={}; payload[parts[1]]=cb.checked?1:0;
      if(!send(parts[0],payload,cb.checked&&parts[0]==="614"?"确认打开上电自动发射（614）？":null)) cb.checked=!cb.checked;
    });
  });
  /* 两处运动模式复选框同义: 勾选一帧带开关+模式+参数开启,
   * 取消只发关闭; 发送失败回滚到 600 真实状态 */
  ["ctl-sport-check", "ctl-newsport-check"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      if (!send704(this.checked)) {
        state.sportPending = null;
        applySportState(state.hb ? hbNum(state.hb, "iSportModeSw") : 0, true);
      }
    });
  });
  $("ctl-filecfg-check").addEventListener("change", function(){
    if(!send("702",{Config:"[file_cfg_sw = "+(this.checked?1:0)+"]"})) { this.checked=!this.checked; return; }
    if (!this.checked) { state.fileCfg = false; sync736Loop(); } // 关闭使能立即停查 736
    scheduleConfigQuery(); // 发送后复查真实状态, 开启后由 787 确认恢复查询
  });
  $("ctl-pos-input").addEventListener("change", function(){
    if(!this.checked) renderStatus();
    drawMap(); // 输入位置标记随勾选即时显示/隐藏
  });
  ["ctl-lon", "ctl-lat"].forEach(function (id) {
    $(id).addEventListener("input", function () {
      if ($("ctl-pos-input").checked) drawMap(); // 编辑时输入位置标记实时跟随
    });
  });
  $("ctl-syncloc-check").addEventListener("change", function(){
    if(!send("702",{Config:"[auto_local_sw = "+(this.checked?1:0)+"]"})) { this.checked=!this.checked; return; }
    scheduleConfigQuery(); // 同步定位使能走 702 auto_local_sw, 不再自动下发 601
  });
  $("ctl-ephload-check").addEventListener("change", function(){
    if (this.checked) startEphLoad(); else stopEphLoad();
  });
  $("ctl-ephload-system").addEventListener("change", function(){
    if ($("ctl-ephload-check").checked) startEphLoad(); // 切换系统后按新选择重新加注
  });
  $("ctl-net-query").addEventListener("click", function(){
    send("632",{sNetSet:"NETSET"});
  });
  $("ctl-lock-open").addEventListener("click", function(){
    if (send("702",{Config:"[file_cfg_sw = 1]"})) scheduleConfigQuery();
  });
  $("ctl-open-config-tool").addEventListener("click", function(){
    var panel=$("ctl-config-tool"), open=panel.hidden;
    panel.hidden=!open; this.setAttribute("aria-expanded",open?"true":"false");
    this.textContent=open?"收起配置":"打开配置";
    if(open) queryConfigParams(true);
  });
  document.querySelectorAll("[data-lure]").forEach(function(btn){
    btn.addEventListener("click", function(){
      document.querySelectorAll("[data-lure]").forEach(function(b){b.classList.toggle("is-active",b===btn);});
      $("ctl-lure-ctrl").value=btn.dataset.lure;
      $("ctl-expel").classList.remove("is-active");
      // 工作模式不乐观回填按钮文案 (与 786 枚举文案不同会跳变), 以 786 为准
      if (send("625",{iSwitchLureCtrl:Number(btn.dataset.lure)})) setTimeout(queryPortableState, 600);
    });
  });
  var GEAR_NAME=["一档","二档","三档","四档","五档"];
  document.querySelectorAll("[data-gear]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var parts=btn.dataset.gear.split(","), kind=parts[0], val=Number(parts[1]), ok;
      if(kind==="speed"){ $("ctl-speed-gear").value=val; ok=send("625",{iSwitchSpeedGear:val}); }
      else { $("ctl-power-gear").value=val; ok=send("625",{iSwitchPowerGear:val}); }
      if (ok) setTimeout(queryPortableState, 600); // 选中态以设备 786 回报为准, 不乐观切换
    });
  });
  function renderCompass(){
    var v=((Number($("ctl-heading-ctrl").value)||0)%360+360)%360;
    var dirs=["正北","东北","正东","东南","正南","西南","正西","西北"];
    var name=dirs[Math.round(v/45)%8];
    $("ctl-compass-val").textContent=Math.round(v)+"°";
    $("ctl-compass-cap").textContent=Math.round(v)+"° "+name+"方向";
    $("ctl-compass").style.setProperty("--deg",v+"deg");
    $("ctl-compass").setAttribute("aria-valuenow",Math.round(v));
    $("ctl-p-heading").textContent=($("ctl-portable-heading").value||0)+"°";
    $("ctl-p-expel").textContent=Math.round(v)+"°";
  }
  $("ctl-portable-heading").addEventListener("input",renderCompass);
  $("ctl-heading-ctrl").addEventListener("input",renderCompass);
  /* 罗盘点击/拖动设置驱离方向, 同步输入框 */
  (function(){
    var el=$("ctl-compass"), dragging=false;
    function setFromEvent(e){
      var r=el.getBoundingClientRect();
      var dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
      if (!dx && !dy) return;
      var deg=Math.round((Math.atan2(dx,-dy)*180/Math.PI+360)%360);
      $("ctl-heading-ctrl").value=deg; renderCompass();
    }
    el.addEventListener("pointerdown",function(e){dragging=true;el.setPointerCapture(e.pointerId);setFromEvent(e);});
    el.addEventListener("pointermove",function(e){if(dragging)setFromEvent(e);});
    el.addEventListener("pointerup",function(){dragging=false;});
    el.addEventListener("pointercancel",function(){dragging=false;});
    el.addEventListener("keydown",function(e){
      var v=Number($("ctl-heading-ctrl").value)||0;
      if(e.key==="ArrowRight"||e.key==="ArrowUp")v+=5;
      else if(e.key==="ArrowLeft"||e.key==="ArrowDown")v-=5; else return;
      e.preventDefault(); $("ctl-heading-ctrl").value=((v%360)+360)%360; renderCompass();
    });
  })();
  /* 定向驱离: 625 航向诱导 (设备朝向+驱离方向), 与诱骗模式互斥 */
  $("ctl-expel").addEventListener("click", function(){
    var heading=Number($("ctl-portable-heading").value), dir=Number($("ctl-heading-ctrl").value);
    if(!Number.isFinite(heading)||!Number.isFinite(dir)){log("err","未发送 625：设备朝向/驱离方向须为数字");return;}
    if(send("625",{iDeviceHeading:Math.round(heading),iSwitchHeadingCtrl:Math.round(dir)})){
      document.querySelectorAll("[data-lure]").forEach(function(b){b.classList.remove("is-active");});
      this.classList.add("is-active");
      log("sys","定向驱离已下发（625 驱离方向 "+Math.round(dir)+"°），开发射用发射频点按钮");
    }
  });
  renderCompass();


  /* ---------- 配置文件参数: 737 查询 -> 787 真实回填 ---------- */
  function cfgBool(v) { return v === true || v === "true" || Number(v) === 1; }
  function cfgNum(v) { var n = Number(v); return Number.isFinite(n) ? n : null; }
  function cfgFmt(v) {
    var n = cfgNum(v); if (n === null) return "—";
    return String(Math.round(n * 1000) / 1000);
  }
  function queryPortableState() {
    if (state.ready) send("736", { iDevRunRequest: 1, iDevEmitRequest: 1, iDevRcvRequest: 1,
      iDevWarnRequest: 1, iDevModeRequest: 1, iDevPowerGearRequest: 1, iDevSpeedGearRequest: 1 }, null, { silent: true });
  }
  /* 736 持续查询 (1 s): 复选默认勾选; 仅便携页签 + 已连接 +
   * 配置文件使能开启 (787 真实状态) 时查询, 任一不满足自动停,
   * 条件恢复自动续查。周期帧走 sendRawFrame 不刷发送日志。 */
  function q736ShouldRun() {
    var box = $("ctl-736-auto");
    return !!(box && box.checked && state.activeTab === "portable" &&
      state.ready && state.fileCfg === true);
  }
  function sync736Loop() {
    if (!q736ShouldRun()) {
      if (state.q736Timer) { clearInterval(state.q736Timer); state.q736Timer = null; }
      return;
    }
    if (state.q736Timer) return;
    var tick = function () {
      if (!q736ShouldRun()) { sync736Loop(); return; }
      sendRawFrame(buildFrame("736", { iDevRunRequest: 1, iDevEmitRequest: 1,
        iDevRcvRequest: 1, iDevWarnRequest: 1, iDevModeRequest: 1,
        iDevPowerGearRequest: 1, iDevSpeedGearRequest: 1 }));
    };
    tick();
    state.q736Timer = setInterval(tick, 1000);
    log("sys", "736 持续查询已开启（1 s）");
  }
  $("ctl-736-auto").addEventListener("change", function () {
    sync736Loop();
    log("sys", this.checked ? "736 持续查询已开启（便携页+配置文件使能时查询）" : "736 持续查询已停止");
  });
  function queryConfigParams(manual) {
    if (!state.ready) { if (manual) log("err", "未连接，未查询配置"); return; }
    send("737", { iLureParmRequest: 1 }, null, { silent: true }); // 速度/功率/圆周档位参数
    setTimeout(function () { if (state.ready) send("737", { iConfigSwitchParmRequest: 1 }, null, { silent: true }); }, 250);
    setTimeout(queryPortableState, 500); // 档位选中态以 786 回报为准
    if (manual) log("sys", "已查询配置文件参数（737）");
  }
  function scheduleConfigQuery() {
    if (state.configQueryTimer) clearTimeout(state.configQueryTimer);
    state.configQueryTimer = setTimeout(function () {
      state.configQueryTimer = null; queryConfigParams();
    }, 700);
  }
  function applyFileCfg(v) {
    var on = cfgBool(v);
    state.fileCfg = on;
    $("ctl-filecfg-check").checked = on;
    $("ctl-filecfg-state").textContent = on ? "开" : "关";
    var sel = $("ctl-file-cfg"); if (sel) sel.value = on ? "1" : "0";
    var bar = $("ctl-lockbar"); if (bar) bar.hidden = on; // 已开启不再显示锁定提示
    log("sys", "配置文件使能真实状态：" + (on ? "开" : "关") + "（787）");
    sync736Loop(); // 使能开启恢复持续查询, 关闭自动停查
  }
  function applyAutoLocal(v) {
    var on = cfgBool(v);
    state.autoLocal = on;
    $("ctl-syncloc-check").checked = on;
    $("ctl-syncloc-state").textContent = on ? "开" : "关";
    var sel = $("ctl-auto-local"); if (sel) sel.value = on ? "1" : "0";
    log("sys", "同步定位使能真实状态：" + (on ? "开" : "关") + "（787 auto_local_sw）");
  }
  function gearValueText(kind, gear) {
    var key = kind === "speed" ? "sharp_speed[" + gear + "]" : "power_atten[" + gear + "]";
    var v = state.config787[key];
    return v === undefined ? "" : " · " + cfgFmt(v) + (kind === "speed" ? " m/s" : " dB");
  }
  function applyGearSelection(speed, power) {
    [["speed", Number(speed), 3, "ctl-speed-gear", "ctl-p-speed"],
     ["power", Number(power), 5, "ctl-power-gear", "ctl-p-power"]].forEach(function (g) {
      if (!Number.isInteger(g[1]) || g[1] < 1 || g[1] > g[2]) return;
      $(g[3]).value = String(g[1]);
      document.querySelectorAll('[data-gear^="' + g[0] + ',"]').forEach(function (b) {
        b.classList.toggle("is-active", Number(b.dataset.gear.split(",")[1]) === g[1]);
      });
      var gearText = GEAR_NAME[g[1] - 1] + gearValueText(g[0], g[1]);
      if ($(g[4]).textContent !== gearText) $(g[4]).textContent = gearText;
    });
  }
  function refillRangeInputs() {
    var gear = Math.min(5, Math.max(1, Math.round(numOf("ctl-range-gear") || 1)));
    [["ctl-range-delay", "chn_delay"], ["ctl-range-atten", "power_atten"],
     ["ctl-range-dist", "out_dist"]].forEach(function (f) {
      var v = state.config787[f[1] + "[" + gear + "]"];
      if (v !== undefined) $(f[0]).value = cfgFmt(v);
    });
  }
  $("ctl-range-gear").addEventListener("change", refillRangeInputs);
  function applyConfig787(j) {
    Object.keys(j).forEach(function (k) { state.config787[k] = j[k]; });
    if ("file_cfg_sw" in j) applyFileCfg(j.file_cfg_sw);
    if ("auto_local_sw" in j) applyAutoLocal(j.auto_local_sw);
    for (var n = 1; n <= 3; n++) {
      var sv = j["sharp_speed[" + n + "]"];
      if (sv !== undefined) $("ctl-sharp-" + n).value = cfgFmt(sv);
    }
    document.querySelectorAll("[data-gear-label]").forEach(function (el) {
      var parts = el.dataset.gearLabel.split(","), kind = parts[0], gear = Number(parts[1]);
      var key = kind === "speed" ? "sharp_speed[" + gear + "]" : "power_atten[" + gear + "]";
      if (state.config787[key] !== undefined)
        el.textContent = cfgFmt(state.config787[key]) + (kind === "speed" ? "m/s" : "dB");
    });
    refillRangeInputs();
    // 档位值更新后刷新当前选中档位显示 (选中档位本身来自 786)
    applyGearSelection($("ctl-speed-gear").value, $("ctl-power-gear").value);
    document.querySelectorAll("[data-cfg-cur]").forEach(function (el) {
      var v = state.config787[el.dataset.cfgCur];
      if (v !== undefined) el.textContent = cfgFmt(v);
    });
    if ("file_cfg_sw" in j) {
      $("cfgtool-file").value = cfgBool(j.file_cfg_sw) ? "True" : "False";
      $("cfgtool-file-cur").textContent = cfgBool(j.file_cfg_sw) ? "True" : "False";
    }
    if ("auto_local_sw" in j) {
      $("cfgtool-auto").value = cfgBool(j.auto_local_sw) ? "True" : "False";
      $("cfgtool-auto-cur").textContent = cfgBool(j.auto_local_sw) ? "True" : "False";
    }
    var pts = [];
    Object.keys(j).forEach(function (k) {
      var m = /^point\[(\d+)\]$/.exec(k);
      if (m) pts[Number(m[1])] = String(j[k]);
    });
    if (pts.length || "NoFlyPointNum" in j) {
      var prevNoFly = state.noFlyPoints.join("\n");
      state.noFlyPoints = pts.filter(Boolean).map(function (v) {
        var a = v.split(",").map(function (x) { return x.trim(); });
        if (a.length < 3) return v;
        // 协议示例 point[0]="39.910292, 116.413390, 200.123" 为纬度,经度,高度;
        // 按量级判序: 首值 |x|<=90 且次值 |x|>90 时交换为经度,纬度,高度, 已是经度在前则不换
        return Math.abs(Number(a[0])) <= 90 && Math.abs(Number(a[1])) > 90
          ? [a[1], a[0], a[2]].join(", ") : a.slice(0, 3).join(", ");
      });
      $("cfgtool-nofly-count").textContent = state.noFlyPoints.length + " 个禁飞区";
      // 查询即显示: 文本框为空或仍是上次查询结果时直接填入; 用户已编辑则不覆盖,
      // 点「查询禁飞区/导入禁飞区」(pendingNoFlyImport) 时强制刷新
      var listEl = $("cfgtool-nofly-list");
      if (state.pendingNoFlyImport || !listEl.value.trim() || listEl.value === prevNoFly) {
        state.pendingNoFlyImport = false;
        listEl.value = state.noFlyPoints.join("\n");
        setCfgToolStatus(state.noFlyPoints.length ? "禁飞区查询成功" : "无禁飞区");
      }
    }
    if (state.pendingCfgImport) { state.pendingCfgImport = false; importConfigParams(); }
    setCfgToolStatus("配置参数查询成功");
    log("sys", "配置文件参数已回填（787）");
  }
  /* ---------- 配置参数工具面板 ---------- */
  function setCfgToolStatus(text) { var el = $("cfgtool-status"); if (el) el.textContent = text; }
  function cfgToolTab(name) {
    document.querySelectorAll("[data-cfgtool-tab]").forEach(function (b) {
      b.classList.toggle("is-active", b.dataset.cfgtoolTab === name);
    });
    document.querySelectorAll("[data-cfgtool-page]").forEach(function (pg) {
      pg.hidden = pg.dataset.cfgtoolPage !== name;
    });
  }
  document.querySelectorAll("[data-cfgtool-tab]").forEach(function (b) {
    b.addEventListener("click", function () { cfgToolTab(b.dataset.cfgtoolTab); });
  });
  $("cfgtool-back").addEventListener("click", function () {
    $("ctl-config-tool").hidden = true;
    var btn = $("ctl-open-config-tool");
    btn.setAttribute("aria-expanded", "false"); btn.textContent = "打开配置";
  });
  $("cfgtool-query").addEventListener("click", function () { queryConfigParams(true); });
  $("cfgtool-switch-query").addEventListener("click", function () { queryConfigParams(true); });
  function importConfigParams() {
    var cfg = state.config787, n = 0;
    var fill = function (id, key) { if (cfg[key] !== undefined) { $(id).value = cfgFmt(cfg[key]); n++; } };
    for (var g = 1; g <= 5; g++) {
      fill("cfgtool-delay-" + g, "chn_delay[" + g + "]");
      fill("cfgtool-atten-" + g, "power_atten[" + g + "]");
      fill("cfgtool-dist-" + g, "out_dist[" + g + "]");
    }
    for (var k = 1; k <= 3; k++) fill("cfgtool-speed-" + k, "sharp_speed[" + k + "]");
    fill("cfgtool-radius", "radius"); fill("cfgtool-shift-dist", "shift_dist");
    fill("cfgtool-shift-dir", "shift_dir"); fill("cfgtool-dir", "dir");
    fill("cfgtool-user-alt", "user_alt");
    if (cfg.file_cfg_sw !== undefined) $("cfgtool-file").value = cfgBool(cfg.file_cfg_sw) ? "True" : "False";
    if (cfg.auto_local_sw !== undefined) $("cfgtool-auto").value = cfgBool(cfg.auto_local_sw) ? "True" : "False";
    setCfgToolStatus(n ? "参数已导入输入框" : "无当前值，请先查询");
    log("sys", "导入参数：" + n + " 项已填入输入框");
  }
  $("cfgtool-import").addEventListener("click", function () {
    cfgToolTab("params");
    if (Object.keys(state.config787).length) importConfigParams();
    else { state.pendingCfgImport = true; queryConfigParams(true); }
  });
  function queryNoFly(manual) {
    if (!state.ready) { if (manual) log("err", "未连接，未查询禁飞区"); return; }
    state.pendingNoFlyImport = true; // 787 回包后填入文本框显示
    /* 手动查询才弹窗; 写入/删除后自动复查 silent 不参与下发指令显示 */
    send("737", { iNoFlyParmRequest: 1 }, null, manual ? null : { silent: true });
    setCfgToolStatus("禁飞区查询中");
  }
  $("cfgtool-query-nofly").addEventListener("click", function () { cfgToolTab("nofly"); queryNoFly(true); });
  function importNoFly() {
    $("cfgtool-nofly-list").value = state.noFlyPoints.join("\n");
    $("cfgtool-nofly-count").textContent = state.noFlyPoints.length + " 个禁飞区";
    setCfgToolStatus("禁飞区已导入");
    log("sys", "导入禁飞区：" + state.noFlyPoints.length + " 个坐标已填入");
  }
  $("cfgtool-import-nofly").addEventListener("click", function () {
    cfgToolTab("nofly");
    if (state.noFlyPoints.length) importNoFly();
    else { state.pendingNoFlyImport = true; queryNoFly(true); }
  });
  $("cfgtool-reset").addEventListener("click", function () {
    document.querySelectorAll("#ctl-config-tool input").forEach(function (el) { el.value = ""; });
    $("cfgtool-nofly-list").value = "";
    setCfgToolStatus("输入已重置");
  });
  function writeCfgSection(section, pairs, label) {
    if (!state.ready) { log("err", "未连接，未写入" + label); return; }
    var sent = send702(section, pairs);
    if (!sent) { setCfgToolStatus(label + "无可写参数"); return; }
    if (send("702", { save: 1 })) sent++;
    setCfgToolStatus(label + "已写入，查询确认中");
    log("sys", label + "写入：已下发 " + sent + " 帧 702，写后查询 737 回填");
    scheduleConfigQuery();
  }
  $("cfgtool-write-range").addEventListener("click", function () {
    var pairs = [];
    for (var g = 1; g <= 5; g++) {
      pairs.push(["chn_delay[" + g + "]", numOf("cfgtool-delay-" + g)]);
      pairs.push(["power_atten[" + g + "]", numOf("cfgtool-atten-" + g)]);
      pairs.push(["out_dist[" + g + "]", numOf("cfgtool-dist-" + g)]);
    }
    writeCfgSection("Range Gear Setting", pairs, "功率范围档位");
  });
  $("cfgtool-write-speed").addEventListener("click", function () {
    writeCfgSection("Speed Gear Setting", [1, 2, 3].map(function (n) {
      return ["sharp_speed[" + n + "]", numOf("cfgtool-speed-" + n)];
    }), "速度档位");
  });
  $("cfgtool-write-circle").addEventListener("click", function () {
    writeCfgSection("Circle Gear Setting", [
      ["radius", numOf("cfgtool-radius")], ["shift_dist", numOf("cfgtool-shift-dist")],
      ["shift_dir", numOf("cfgtool-shift-dir")], ["dir", numOf("cfgtool-dir")],
      ["user_alt", numOf("cfgtool-user-alt")],
    ], "坠机模式参数");
  });
  $("cfgtool-switch-write").addEventListener("click", function () {
    writeCfgSection("Config", [
      ["file_cfg_sw", $("cfgtool-file").value === "True" ? 1 : 0],
      ["auto_local_sw", $("cfgtool-auto").value === "True" ? 1 : 0],
    ], "配置开关");
  });
  function noFlyLines() {
    return $("cfgtool-nofly-list").value.split(/\r?\n/).map(function (x) { return x.trim(); })
      .filter(Boolean).map(function (line) {
        var a = line.split(/[,，\s]+/).map(Number);
        return a.length >= 3 && a.every(Number.isFinite) ? a : null;
      });
  }
  function writeNoFly(sign) {
    if (!state.ready) { log("err", "未连接，未写入禁飞区"); return; }
    var lines = noFlyLines();
    if (!lines.length || lines.some(function (x) { return !x; })) {
      log("err", "未写入禁飞区：每行须为经度, 纬度, 高度"); return;
    }
    var sent = 0;
    lines.forEach(function (a) {
      if (send("702", { "No Fly Spot List": "[" + a[0] + ", " + a[1] + ", " + a[2] + "]" + sign })) sent++;
    });
    if (sent && send("702", { save: 1 })) sent++;
    setCfgToolStatus("禁飞区已" + (sign === "+" ? "写入" : "删除") + "，查询确认中");
    log("sys", "禁飞区" + (sign === "+" ? "写入" : "删除") + "：已下发 " + sent + " 帧 702");
    setTimeout(function () { queryNoFly(); }, 700);
  }
  $("cfgtool-nofly-add").addEventListener("click", function () { writeNoFly("+"); });
  $("cfgtool-nofly-del").addEventListener("click", function () { writeNoFly("-"); });

  /* ---------- 星历加注: 六系统同时 / 单系统, 一次性加注 ---------- */
  var EPH_SYSTEMS = {
    GPS: ["GPS", "/api/v1/b4_gps"], BDS: ["北斗", "/api/v1/b4_bds"],
    GLO: ["GLONASS", "/api/v1/b4_glo"], GAL: ["Galileo", "/api/v1/b4_gal"],
    QZSS: ["QZSS", "/api/v1/b4_qzss"], NAVIC: ["NavIC", "/api/v1/b4_navic"],
  };
  var EPH_ITYPE_SYS = { 0: "GPS", 1: "BDS", 2: "GLO", 3: "GAL", 17: "QZSS", 16: "NAVIC" };
  function parseEphFrames(text, fallbackSys) {
    return text.split(/\r?\n/).map(function (x) { return x.trim(); })
      .filter(function (x) { return /^FF\d{4}\d{3}/.test(x); })
      .map(function (frame) {
        var sys = fallbackSys;
        try {
          var body = JSON.parse(frame.slice(9));
          if (EPH_ITYPE_SYS[body.iType]) sys = EPH_ITYPE_SYS[body.iType];
        } catch (e) { /* 保留来源系统 */ }
        return { sys: sys, cmd: frame.slice(6, 9), frame: frame };
      });
  }
  function fetchEphFrames(sel) {
    var url = sel === "ALL" ? "/api/v1/b4_all" : EPH_SYSTEMS[sel][1];
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (text) {
      var frames = parseEphFrames(text, sel === "ALL" ? null : sel);
      if (!frames.length) throw new Error("无加注帧");
      /* 按系统分组排序: GPS -> 北斗 -> GLONASS -> Galileo -> QZSS -> NavIC, 逐系统完整下发 */
      var order = { GPS: 0, BDS: 1, GLO: 2, GAL: 3, QZSS: 4, NAVIC: 5 };
      /* 注意 order.GPS=0 为假值, 必须用 ?? 不能用 ||, 否则 GPS 被排到最后 */
      frames.sort(function (a, b) { return (order[a.sys] ?? 9) - (order[b.sys] ?? 9); });
      return frames;
    });
  }
  function loadEphOnce(token, sel) {
    var label = sel === "ALL" ? "全部六系统" : EPH_SYSTEMS[sel][0];
    return fetchEphFrames(sel).then(function (frames) {
      var counts = {}, cmds = {};
      frames.forEach(function (f) {
        counts[f.sys] = (counts[f.sys] || 0) + 1;
        (cmds[f.sys] = cmds[f.sys] || {})[f.cmd] = 1;
      });
      ["GPS", "BDS", "GLO", "GAL", "QZSS", "NAVIC"].forEach(function (sys) {
        if (!counts[sys]) return;
        log("sys", "星历加注：取到" + EPH_SYSTEMS[sys][0] + " " + counts[sys] +
          " 帧（命令 " + Object.keys(cmds[sys]).join("/") + "）");
      });
      log("sys", "星历加注（" + label + "）：共 " + frames.length + " 帧，开始下发");
      var i = 0, sentBySys = {};
      return new Promise(function (resolve) {
        (function step() {
          if (token !== state.ephToken || !$("ctl-ephload-check").checked) { resolve(false); return; }
          if (i >= frames.length) {
            $("ctl-ephload-state").textContent = label + " " + frames.length + " 帧";
            ["GPS", "BDS", "GLO", "GAL", "QZSS", "NAVIC"].forEach(function (sys) {
              if (!sentBySys[sys]) return;
              log("sys", "星历加注已下发" + EPH_SYSTEMS[sys][0] + " " + sentBySys[sys] +
                " 帧（命令 " + Object.keys(cmds[sys] || {}).join("/") + "）");
            });
            log("sys", "星历加注完成（" + label + "）：" + frames.length + " 帧");
            resolve(true); return;
          }
          var cur = frames[i];
          if (!sendRawFrame(cur.frame)) { log("err", "星历加注中断：未连接"); resolve(false); return; }
          sentBySys[cur.sys] = (sentBySys[cur.sys] || 0) + 1;
          i++;
          if (i % 10 === 0 || i === frames.length) {
            $("ctl-ephload-state").textContent = label + " " + i + "/" + frames.length;
          }
          /* 50ms/帧; 系统切换时停顿 200ms 并记录该系统完成 */
          var delay = 50;
          if (i < frames.length && frames[i].sys !== cur.sys) {
            log("sys", "星历加注已下发" + (EPH_SYSTEMS[cur.sys] ? EPH_SYSTEMS[cur.sys][0] : cur.sys) +
              " " + sentBySys[cur.sys] + " 帧（命令 " + cur.cmd + "）");
            delay = 200;
          }
          setTimeout(step, delay);
        })();
      });
    });
  }
  function startEphLoad() {
    stopEphLoad(true);
    if (!state.ready) {
      log("err", "未连接，星历加注未启动");
      $("ctl-ephload-check").checked = false; return;
    }
    var token = ++state.ephToken;
    /* 一次性加注: 完成或失败后自动取消勾选, 不再周期刷新 */
    loadEphOnce(token, $("ctl-ephload-system").value).then(function (ok) {
      if (token !== state.ephToken) return;
      $("ctl-ephload-check").checked = false;
      if (!ok) log("err", "星历加注未完成，已取消勾选");
    }).catch(function (e) {
      if (token !== state.ephToken) return;
      log("err", "星历加注失败：" + e.message + "，已取消勾选");
      $("ctl-ephload-state").textContent = "失败";
      $("ctl-ephload-check").checked = false;
    });
  }
  function stopEphLoad(keepCheck) {
    state.ephToken++;
    if (state.ephTimer) { clearInterval(state.ephTimer); state.ephTimer = null; }
    if (!keepCheck) { $("ctl-ephload-state").textContent = "—"; log("sys", "星历加注已停止"); }
  }

  function stopLoops() {
    stopEphLoad(true);
    if (state.configQueryTimer) { clearTimeout(state.configQueryTimer); state.configQueryTimer = null; }
    if (state.q736Timer) { clearInterval(state.q736Timer); state.q736Timer = null; }
    stop739Loop();
    if (typeof stopVert === "function") stopVert();
    ["ctl-syncloc-check", "ctl-ephload-check", "ctl-filecfg-check"].forEach(function (id) {
      var el = $(id); if (el) el.checked = false;
    });
    var es = $("ctl-ephload-state"); if (es) es.textContent = "—";
    state.fileCfg = null; state.autoLocal = null; state.config787 = {}; state.p786At = 0;
    state.pending602 = null; state.emit625 = null; state.emitBoth602 = false; state.emitSince = 0; state.sportPending = null;
    setSportChecks(false);
    ["ctl-emit-sec", "ctl-emit-sec2"].forEach(function (id) { var el = $(id); if (el) el.textContent = "0秒"; });
    ["ctl-filecfg-state", "ctl-syncloc-state", "ctl-p-speed", "ctl-p-power"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "—";
    });
    var bar = $("ctl-lockbar"); if (bar) bar.hidden = false;
    document.querySelectorAll("[data-gear]").forEach(function (b) { b.classList.remove("is-active"); });
    document.querySelectorAll("[data-gear-label]").forEach(function (el) { el.textContent = "—"; });
    state.noFlyPoints = []; state.pendingCfgImport = false; state.pendingNoFlyImport = false;
    document.querySelectorAll("[data-cfg-cur]").forEach(function (el) { el.textContent = "—"; });
    ["cfgtool-file-cur", "cfgtool-auto-cur", "cfgtool-nofly-count", "cfgtool-status"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "—";
    });
  }

  /* ---------- 初始化 ---------- */
  renderStatus();
  setConnUi();
  drawMap();
  setInterval(function () {
    checkHeartbeatTimeout(); // 6 秒无 600 清空页面数据
    if (state.ready) { renderStatus(); setConnUiLight(); }
  }, 1000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && state.ready) {
      checkHeartbeatTimeout(); // 后台定时器节流, 回前台先判超时
      renderStatus(); // 回前台立即按时间戳差刷新计时
    }
  });
})();
