const LAYOUT = {1: [1, 1], 2: [2, 1], 4: [2, 2], 6: [3, 2], 8: [4, 2]}; // [cols, rows]
const DEFAULTS = ["hyperliquid|BTC|5m", "hyperliquid|ETH|5m", "hyperliquid|SOL|5m", "commodities|GC=F|5m",
  "commodities|SI=F|5m", "commodities|CL=F|5m", "yfinance|^NSEI|5m", "yfinance|RELIANCE.NS|5m"];
const TF = {"1m": 60, "3m": 180, "5m": 300, "15m": 900, "30m": 1800, "1h": 3600, "4h": 14400, "1d": 86400, "1w": 604800, "1M": 2592000};
const TFL = {"1h": "1H", "4h": "4H", "1d": "1D", "1w": "1W"};
const COLORS = ["#ff9800", "#2196f3", "#e91e63", "#4caf50", "#9c27b0", "#00bcd4"];
const FIB = [0, .236, .382, .5, .618, .786, 1], FIBC = ["#787b86", "#f23645", "#ff9800", "#4caf50", "#089981", "#00bcd4", "#787b86"];
const GROUPS = [
  {id: "cur", ic: "✛", t: "Cursors", items: [["cross", "✛", "Cross"], ["dot", "•", "Dot"], ["arrowc", "➤", "Arrow"], ["demo", "◉", "Demonstration"], "-", ["eraser", "⌫", "Eraser"]]},
  {id: "lines", ic: "╱", t: "Lines & channels", items: ["LINES", ["trend", "╱", "Trendline", "Alt+T"], ["ray", "↗", "Ray"], ["info", "ⓘ", "Info line"], ["ext", "⟷", "Extended line"],
    ["angle", "∠", "Trend angle"], ["h", "―", "Horizontal line", "Alt+H"], ["hray", "⟶", "Horizontal ray", "Alt+J"], ["v", "┆", "Vertical line", "Alt+V"], ["cross", "┼", "Crossline", "Alt+C"],
    "-", "CHANNELS", ["channel", "∥", "Parallel channel"], ["reg", "≈", "Regression trend"], ["flat", "⏤", "Flat top/bottom"], ["disjoint", "⋰", "Disjoint channel"]]},
  {id: "fib", ic: "Fib", t: "Fibonacci", items: [["fib", "Fib", "Fib retracement"]]},
  {id: "shapes", ic: "⬡", t: "Brushes, arrows, shapes", items: ["BRUSHES", ["brush", "✎", "Brush"], ["hl", "🖍", "Highlighter"], "-", "ARROWS", ["amark", "⬈", "Arrow marker"], ["arrow", "➜", "Arrow"],
    ["aup", "⬆", "Arrow mark up"], ["adown", "⬇", "Arrow mark down"], ["aleft", "⬅", "Arrow mark left"], ["aright", "➡", "Arrow mark right"], "-", "SHAPES",
    ["rect", "▭", "Rectangle", "Alt+Shift+R"], ["rrect", "◇", "Rotated rectangle"], ["path", "⌇", "Path (double-click to finish)"], ["circle", "◯", "Circle"], ["ellipse", "⬭", "Ellipse"]]},
  {id: "fc", ic: "L", t: "Forecasting", items: ["FORECASTING", ["long", "L", "Long position"], ["short", "S", "Short position"]]}];
const SINGLES = [["text", "T", "Text"], ["emoji", "☺", "Emoji / sticker"], ["measure", "📏", "Measure"], ["zoom", "🔍", "Zoom to area"], ["magnet", "🧲", "Magnet (snap to OHLC)", 1],
  ["stay", "✏", "Stay in drawing mode", 1], ["lock", "🔒", "Lock all drawings", 1], ["hide", "👁", "Hide drawings", 1], ["trash", "🗑", "Delete selected (or all)"]];
const KEYS = {KeyT: "trend", KeyH: "h", KeyJ: "hray", KeyV: "v", KeyC: "cross"};
const ONE = {h: 1, v: 1, cross: 1, hray: 1, text: 1, emoji: 1, aup: 1, adown: 1, aleft: 1, aright: 1}, MAXS = {channel: 2, flat: 2, rrect: 2, disjoint: 3};
const DEFC = {hl: "#ffd54a", long: "#089981", short: "#f23645"}, UP = "#089981", DN = "#f23645";
const TZ = [["local", "Browser local time"], ["UTC", "UTC"], ["Asia/Kolkata", "(UTC+5:30) Kolkata"], ["Asia/Dubai", "(UTC+4) Dubai"], ["Asia/Singapore", "(UTC+8) Singapore"],
  ["Asia/Tokyo", "(UTC+9) Tokyo"], ["Europe/London", "London"], ["America/New_York", "New York"], ["Australia/Sydney", "Sydney"]];
const DS = {prevClose: false, bodyOn: true, borderOn: true, wickOn: true, upBody: "#ffffff", dnBody: "#000000", upBorder: "#000000", dnBorder: "#000000", upWick: "#000000", dnWick: "#000000",
  precision: "auto", tz: "local", title: true, titleMode: "name", vals: true, chg: true, vol: false, indTitles: true, indInputs: true, indVals: true,
  mode: "normal", place: "auto", countdown: true, lastLine: true, bg: "#ffffff", grid: "none", gridColor: "#f0f3fa", sep: "#e0e3eb", cross: "#758696", crossStyle: "dashed",
  wm: "hidden", wmColor: "#9598a1", txt: "#131722", txtSize: 12, lines: "#e0e3eb"};
const DEF_IND = () => [{kind: "ema", len: 9, tf: "chart"}, {kind: "ema", len: 15, tf: "chart"}, {kind: "rsi", len: 14, tf: "chart"}];
const $ = s => document.querySelector(s);
let fails = 0, catalog, ws, wsOK = false, panes = [], cfg, active = null;
const save = () => localStorage.setItem("cfg2", JSON.stringify(cfg));
const fmt = n => n.toLocaleString(undefined, {maximumFractionDigits: Math.abs(n) < 1 ? 6 : 2});
const fmtV = n => new Intl.NumberFormat(undefined, {notation: "compact", maximumFractionDigits: 2}).format(n || 0);
const pad = n => String(n).padStart(2, "0");
const fmtRem = s => { s = Math.floor(s); const h = s / 3600 | 0; return (h ? h + ":" : "") + pad((s % 3600) / 60 | 0) + ":" + pad(s % 60); };
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const sma = (B, n) => { const o = []; let s = 0;
  B.forEach((b, i) => { s += b.close; if (i >= n) s -= B[i - n].close; if (i >= n - 1) o.push({time: b.time, value: s / n}); }); return o; };
const ema = (B, n) => { const o = [], k = 2 / (n + 1); let e = 0, sum = 0;
  B.forEach((b, i) => { sum += b.close; if (i < n - 1) return; e = i === n - 1 ? sum / n : b.close * k + e * (1 - k); o.push({time: b.time, value: e}); }); return o; };
const rsi = (B, n) => { const o = []; let g = 0, l = 0;
  for (let i = 1; i < B.length; i++) {
    const d = B[i].close - B[i - 1].close, u = Math.max(d, 0), v = Math.max(-d, 0);
    if (i <= n) { g += u / n; l += v / n; } else { g = (g * (n - 1) + u) / n; l = (l * (n - 1) + v) / n; }
    if (i >= n) o.push({time: B[i].time, value: l === 0 ? 100 : 100 - 100 / (1 + g / l)});
  } return o; };
const calc = (s, B) => (s.kind === "rsi" ? rsi : s.kind === "sma" ? sma : ema)(B, s.len);

function showFly(pane, btn, g) { // tool flyout menu
  const f = $("#fly");
  f.innerHTML = g.items.map(it => typeof it === "string" ? (it === "-" ? "<hr>" : `<h6>${it}</h6>`) :
    `<button data-t="${it[0]}"><i>${it[1]}</i><span>${it[2]}</span><em>${it[3] || ""}</em></button>`).join("");
  f.classList.add("open"); const r = btn.getBoundingClientRect();
  f.style.left = Math.min(r.right + 4, innerWidth - f.offsetWidth - 4) + "px"; f.style.top = Math.max(4, Math.min(r.top, innerHeight - f.offsetHeight - 8)) + "px";
  f.onclick = e => { const b = e.target.closest("button"); if (!b) return; pane.pick(g, b.dataset.t); f.classList.remove("open"); };
}
document.addEventListener("pointerdown", e => { if (!e.target.closest("#fly,.gbtn")) $("#fly").classList.remove("open"); });

function openSettings(p) {
  const S = p.S, d = $("#dlg");
  const ck = (k, l) => `<label class="r"><input type="checkbox" data-s="${k}" ${S[k] ? "checked" : ""}> ${l}</label>`, co = k => `<input type="color" data-s="${k}" value="${S[k]}">`;
  const se = (k, o) => `<select data-s="${k}">${o.map(([v, l]) => `<option value="${v}" ${String(S[k]) === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const row = (l, ...c) => `<div class="r"><span>${l}</span>${c.join("")}</div>`, nums = a => a.map(n => [String(n), String(n)]);
  const pages = [
    `<h5>CANDLES</h5>${ck("prevClose", "Color bars based on previous close")}<div class="r">${ck("bodyOn", "Body")}${co("upBody")}${co("dnBody")}</div><div class="r">${ck("borderOn", "Borders")}${co("upBorder")}${co("dnBorder")}</div>
     <div class="r">${ck("wickOn", "Wick")}${co("upWick")}${co("dnWick")}</div><h5>DATA MODIFICATION</h5>${row("Precision", se("precision", [["auto", "Default"], ...nums([0, 1, 2, 3, 4, 5, 6, 8])]))}${row("Timezone", se("tz", TZ))}`,
    `<h5>INSTRUMENT</h5><div class="r">${ck("title", "Title")}${se("titleMode", [["name", "Name"], ["desc", "Description"]])}</div>${ck("vals", "Chart values")}${ck("chg", "Bar change values")}${ck("vol", "Volume")}
     <h5>INDICATORS</h5>${ck("indTitles", "Titles")}${ck("indInputs", "Inputs")}${ck("indVals", "Values")}`,
    `<h5>PRICE SCALE</h5>${row("Scale mode", se("mode", [["normal", "Regular"], ["log", "Logarithmic"], ["percent", "Percentage"]]))}${row("Scales placement", se("place", [["auto", "Auto"], ["right", "Right"], ["left", "Left"]]))}
     <h5>PRICE LABELS & LINES</h5>${ck("countdown", "Countdown to bar close")}${ck("lastLine", "Last price line & label")}`,
    `<h5>CHART BASIC STYLES</h5>${row("Background", co("bg"))}${row("Grid lines", se("grid", [["none", "None"], ["vert", "Vert"], ["horz", "Horz"], ["both", "Vert and horz"]]), co("gridColor"))}${row("Pane separators", co("sep"))}
     ${row("Crosshair", co("cross"), se("crossStyle", [["solid", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]]))}${row("Watermark", se("wm", [["hidden", "Hidden"], ["symbol", "Symbol"]]), co("wmColor"))}
     <h5>SCALES</h5>${row("Text", co("txt"), se("txtSize", nums([10, 11, 12, 14, 16])))}${row("Lines", co("lines"))}`];
  d.innerHTML = `<div class="dbox"><div class="dh"><b>Settings</b><button class="dx">✕</button></div><div class="dm"><nav>${["Symbol", "Status line", "Scales and lines", "Canvas"].map((t, i) =>
    `<button data-tab="${i}" class="${i ? "" : "on"}">${t}</button>`).join("")}</nav><div class="dp">${pages.map((h, i) => `<section ${i ? "hidden" : ""}>${h}</section>`).join("")}</div></div>
    <div class="df"><label><input type="checkbox" id="dall"> Apply to all charts</label><span></span><button class="dc">Cancel</button><button class="dok">Ok</button></div></div>`;
  d.classList.add("open");
  d.onclick = e => { const t = e.target;
    if (t.dataset.tab != null) { d.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b === t)); d.querySelectorAll(".dp section").forEach((s, i) => s.hidden = i != t.dataset.tab); }
    else if (t === d || t.classList.contains("dx") || t.classList.contains("dc")) d.classList.remove("open");
    else if (t.classList.contains("dok")) { const N = {};
      d.querySelectorAll("[data-s]").forEach(el => { N[el.dataset.s] = el.type === "checkbox" ? el.checked : el.dataset.s === "txtSize" ? +el.value : el.value; });
      (d.querySelector("#dall").checked ? panes : [p]).forEach(q => { Object.assign(q.S, N); localStorage.setItem("set|" + q.i, JSON.stringify(q.S)); q.applyS(); }); d.classList.remove("open"); } };
}

class Pane {
  constructor(i) {
    Object.assign(this, {i, px: null, key: null, bars: [], dr: [], tool: "cursor", cur: "cross", tmp: null, htf: {}, htfB: {}, ohlc: "", sel: -1, ver: 0, ox: 0, mouse: null,
      magnet: false, locked: false, hidden: false, stay: false, emoji: "🚀", pend: null, timer: 0, lastSig: "", lc: "", _ds: -2, lastBar: null});
    this.S = {...DS, ...JSON.parse(localStorage.getItem("set|" + i) || "{}")};
    this.ind = JSON.parse(localStorage.getItem("ind|" + i) || "null") || DEF_IND();
    this.showVol = localStorage.getItem("vol|" + i) !== "0"; this.ctype = localStorage.getItem("ctype|" + i) || "candles";
    const el = this.el = document.createElement("section"); el.className = "pane";
    el.innerHTML = `<div class="bar"><select class="sym"></select><button class="add" title="Any Yahoo Finance ticker">＋</button><div class="tfs"></div><select class="tf" hidden></select>
        <select class="ctype" title="Chart type"><option value="candles">Candles</option><option value="bars">Bars</option><option value="line">Line</option><option value="area">Area</option></select>
        <button class="tgl vol" title="Show / hide volume">Vol</button><button class="tgl rsi" title="Show / hide RSI">RSI</button><button class="indbtn" title="Indicators">ƒx</button>
        <button class="gear" title="Chart settings">⚙</button><button class="shot" title="Screenshot">📷</button><button class="fs" title="Fullscreen">⛶</button></div><div class="indpanel"></div>
      <div class="ticker"><span class="name"></span><span class="px">–</span><span class="chg"></span><span class="leg"></span></div>
      <div class="body"><div class="tools">${GROUPS.map(g => `<button class="gbtn" data-g="${g.id}" title="${g.t}"><b>${g.ic}</b></button>`).join("")}
        ${SINGLES.map(([id, ic, t, tg]) => `<button data-tool="${id}" title="${t}" class="${tg ? "tg" : ""}">${ic}</button>`).join("")}</div>
        <div class="chart"><div class="dtb" hidden><span class="grip" title="Drag">⋮⋮</span><input type="color" data-p="color" title="Color">
          <select data-p="w" title="Thickness">${[1, 2, 3, 4, 6].map(n => `<option value="${n}">${n}px</option>`).join("")}</select>
          <select data-p="ls" title="Line style"><option value="solid">━━</option><option value="dash">╍╍</option><option value="dot">┈┈</option></select>
          <button data-p="lock" title="Lock">🔓</button><button data-p="clone" title="Clone">⧉</button><button data-p="del" title="Delete">🗑</button></div>
        <div class="nav"><button data-nav="-" title="Zoom out">−</button><button data-nav="+" title="Zoom in">+</button>
        <button data-nav="<" title="Scroll left">‹</button><button data-nav=">" title="Scroll right">›</button><button data-nav="r" title="Reset view">↺</button></div><canvas class="ov"></canvas></div></div>`;
    $("#grid").append(el); el.addEventListener("pointerenter", () => active = this);
    const q = s => el.querySelector(s); this.q = q;
    Object.assign(this, {symSel: q(".bar .sym"), tfSel: q(".tf"), ticker: q(".ticker"), chartEl: q(".chart"), cv: q(".ov"), panel: q(".indpanel"), dtb: q(".dtb")});
    for (const [src, p] of Object.entries(catalog)) {
      const g = document.createElement("optgroup"); g.label = p.label; g.dataset.src = src;
      Object.entries(p.symbols).forEach(([id, name]) => g.append(new Option(name === id ? id : `${name} (${id})`, `${src}|${id}`)));
      this.symSel.append(g);
    }
    const [src, sym, tf] = cfg[i].split("|");
    this.ensureOpt(`${src}|${sym}`); this.symSel.value = `${src}|${sym}`; this.fillTf(tf);
    this.chart = LightweightCharts.createChart(this.chartEl, {autoSize: true, layout: {attributionLogo: false}, timeScale: {timeVisible: true, secondsVisible: false, rightOffset: 6}});
    q(".ctype").value = this.ctype; this.series = this.mkSeries(); this.pl = this.S.place; this.buildInd(); this.applyS();
    q(".ctype").onchange = e => { this.ctype = e.target.value; localStorage.setItem("ctype|" + i, this.ctype); this.setType(); };
    q(".indbtn").onclick = () => { this.renderPanel(); this.panel.classList.toggle("open"); };
    q(".vol").onclick = () => { this.showVol = !this.showVol; localStorage.setItem("vol|" + i, this.showVol ? 1 : 0); this.indChanged(); };
    q(".rsi").onclick = () => { this.ind = this.ind.some(s => s.kind === "rsi") ? this.ind.filter(s => s.kind !== "rsi") : [...this.ind, {kind: "rsi", len: 14, tf: "chart"}]; this.indChanged(); };
    q(".gear").onclick = () => openSettings(this);
    this.panel.onchange = e => { const f = e.target.dataset.f;
      if (f === "vol") { this.showVol = e.target.checked; localStorage.setItem("vol|" + i, this.showVol ? 1 : 0); return this.indChanged(); }
      const row = e.target.closest("[data-k]"); if (!row) return; const s = this.ind[+row.dataset.k];
      s[f] = f === "len" ? Math.min(500, Math.max(2, +e.target.value || 9)) : e.target.value; this.indChanged(); };
    this.panel.onclick = e => { const f = e.target.dataset.f;
      if (f === "add") this.ind.push({kind: "ema", len: 21, tf: "chart"}); else if (f === "del") this.ind.splice(+e.target.closest("[data-k]").dataset.k, 1); else return;
      this.indChanged(); this.renderPanel(); };
    this.symSel.onchange = () => { this.fillTf(this.tfSel.value); this.load(); };
    q(".tfs").onclick = e => { const t = e.target.dataset.tf; if (t) { this.tfSel.value = t; this.load(); } };
    q(".add").onclick = () => { const s = (prompt("Yahoo Finance ticker (e.g. TATAMOTORS.NS, AAPL, ^NSEI):") || "").trim().toUpperCase();
      if (!s) return; this.ensureOpt(`yfinance|${s}`); this.symSel.value = `yfinance|${s}`; this.fillTf(this.tfSel.value); this.load(); };
    q(".shot").onclick = () => this.shot(); q(".fs").onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.();
    q(".tools").onclick = e => { const gb = e.target.closest(".gbtn"); if (gb) return showFly(this, gb, GROUPS.find(g => g.id === gb.dataset.g));
      const b = e.target.closest("button"), t = b?.dataset.tool; if (!t) return;
      if (["magnet", "lock", "hide", "stay"].includes(t)) { const k = {magnet: "magnet", lock: "locked", hide: "hidden", stay: "stay"}[t]; this[k] = !this[k]; b.classList.toggle("on", this[k]); this.ver++; }
      else if (t === "trash") this.trash(); else this.setTool(t); };
    q(".nav").onclick = e => { const a = e.target.closest("button")?.dataset.nav; if (a) this.nav(a); };
    // floating properties bar for the selected drawing
    this.dtb.oninput = e => { const d = this.dr[this.sel], p = e.target.dataset.p; if (!d) return; if (p === "color") d.color = e.target.value; else if (p === "w") d.w = +e.target.value; else if (p === "ls") d.ls = e.target.value; this.saveDr(); };
    this.dtb.onclick = e => { const p = e.target.closest("button")?.dataset.p, d = this.dr[this.sel]; if (!p || !d) return;
      if (p === "del") this.delSel(); else if (p === "lock") { d.lock = !d.lock; this.saveDr(); this.syncDtb(); } else if (p === "clone") this.clone(); };
    q(".grip").onpointerdown = e => { const r = this.dtb.getBoundingClientRect(), pr = this.chartEl.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      const mv = ev => { Object.assign(this.dtb.style, {left: ev.clientX - pr.left - ox + "px", top: ev.clientY - pr.top - oy + "px", bottom: "auto", transform: "none"}); };
      const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); e.preventDefault(); };
    this.chartEl.addEventListener("pointerdown", e => this.pdown(e), true);
    this.chartEl.addEventListener("dblclick", () => { if (this.tmp?.k === "path") this.finish(); });
    this.onMove = e => this.pmove(e); this.onUp = e => this.pup(e);
    addEventListener("pointermove", this.onMove); addEventListener("pointerup", this.onUp);
    this.load();
  }
  ensureOpt(v) { if ([...this.symSel.options].some(o => o.value === v)) return;
    this.symSel.querySelector('optgroup[data-src="yfinance"]').append(new Option(v.split("|")[1], v)); }
  fillTf(want) {
    const tfs = catalog[this.symSel.value.split("|")[0]].timeframes;
    this.tfSel.replaceChildren(...tfs.map(t => new Option(t, t))); this.tfSel.value = tfs.includes(want) ? want : tfs[0];
  }
  renderTf() { this.q(".tfs").innerHTML = [...this.tfSel.options].map(o =>
    `<button data-tf="${o.value}" class="${o.value === this.tfSel.value ? "on" : ""}">${TFL[o.value] || o.value}</button>`).join(""); }
  send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({pane: this.i, ...o})); }
  subscribe() { const [source, symbol, tf] = this.key.split("|"); this.send({op: "sub", source, symbol, tf}); }
  // ---- chart settings ----
  psid() { return this.S.place === "left" ? "left" : "right"; }
  fmtT() { const tz = this.S.tz === "local" ? undefined : this.S.tz;
    return {tick: (t, type) => { const d = new Date(t * 1000); return type < 3 ? d.toLocaleDateString([], {month: "short", day: "numeric", timeZone: tz}) : d.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit", timeZone: tz}); },
      full: t => new Date(t * 1000).toLocaleString([], {dateStyle: "short", timeStyle: "short", timeZone: tz})}; }
  prec() { const p = this.S.precision, px = this.lastBar ? this.lastBar.close : 1, n = p === "auto" ? (px < 1 ? 6 : px < 10 ? 4 : 2) : +p;
    this.series.applyOptions({priceFormat: {type: "price", precision: n, minMove: 10 ** -n}}); }
  applyS() {
    const S = this.S, ch = this.chart, f = this.fmtT(), cs = {solid: 0, dotted: 1, dashed: 2}[S.crossStyle], hv = k => ({visible: S.grid === "both" || S.grid === k, color: S.gridColor});
    const ch0 = {color: S.cross, style: cs, labelBackgroundColor: S.cross};
    ch.applyOptions({layout: {background: {color: S.bg}, textColor: S.txt, fontSize: +S.txtSize, panes: {separatorColor: S.sep}}, grid: {vertLines: hv("vert"), horzLines: hv("horz")},
      crosshair: {vertLine: ch0, horzLine: ch0}, rightPriceScale: {borderColor: S.lines, visible: S.place !== "left"}, leftPriceScale: {borderColor: S.lines, visible: S.place === "left"},
      timeScale: {borderColor: S.lines, tickMarkFormatter: f.tick}, localization: {timeFormatter: f.full}});
    if (this.pl !== S.place) { this.pl = S.place; return this.setType(); }
    if (this.ctype === "candles") this.series.applyOptions(this.candleOpts());
    this.series.applyOptions({priceLineVisible: S.lastLine, lastValueVisible: S.lastLine});
    this.series.priceScale().applyOptions({mode: {normal: 0, log: 1, percent: 2}[S.mode]}); this.prec();
    if (this.bars.length) this.pushData(); this.wmUpdate(); this.setName(); this.legend(); this.ver++;
  }
  wmUpdate() { if (!LightweightCharts.createTextWatermark || !this.key) return;
    try { const lines = this.S.wm === "symbol" ? [{text: this.symSel.value.split("|")[1], color: this.S.wmColor + "40", fontSize: 48}] : [{text: "", color: "#0000", fontSize: 12}];
      if (this.wmk) this.wmk.applyOptions({lines}); else this.wmk = LightweightCharts.createTextWatermark(this.chart.panes()[0], {horzAlign: "center", vertAlign: "center", lines}); } catch (e) {} }
  setName() { if (!this.key) return; const [src, sym] = this.key.split("|"), n = catalog[src].symbols[sym] || sym, tf = this.tfSel.value;
    this.ticker.querySelector(".name").textContent = (this.S.titleMode === "desc" ? `${n} · ${catalog[src].label}` : sym) + ` · ${TFL[tf] || tf}`; }
  // ---- series ----
  candleOpts() { const S = this.S, t = "rgba(0,0,0,0)"; return {upColor: S.bodyOn ? S.upBody : t, downColor: S.bodyOn ? S.dnBody : t, borderUpColor: S.borderOn ? S.upBorder : t,
    borderDownColor: S.borderOn ? S.dnBorder : t, wickUpColor: S.wickOn ? S.upWick : t, wickDownColor: S.wickOn ? S.dnWick : t}; }
  mkSeries() {
    const LC = LightweightCharts, c = this.chart, base = {priceLineStyle: 1, priceLineWidth: 1, priceScaleId: this.psid()}, t = this.ctype;
    if (t === "bars") return c.addSeries(LC.BarSeries, {upColor: UP, downColor: DN, ...base}, 0);
    if (t === "line") return c.addSeries(LC.LineSeries, {color: "#2962ff", lineWidth: 2, ...base}, 0);
    if (t === "area") return c.addSeries(LC.AreaSeries, {lineColor: "#2962ff", topColor: "rgba(41,98,255,.3)", bottomColor: "rgba(41,98,255,0)", ...base}, 0);
    return c.addSeries(LC.CandlestickSeries, {...this.candleOpts(), ...base}, 0);
  }
  pd(b, prev) {
    if (this.ctype === "line" || this.ctype === "area") return {time: b.time, value: b.close};
    if (this.ctype === "candles" && this.S.prevClose && prev) { const S = this.S, u = b.close >= prev.close, t = "rgba(0,0,0,0)";
      return {...b, color: S.bodyOn ? (u ? S.upBody : S.dnBody) : t, borderColor: S.borderOn ? (u ? S.upBorder : S.dnBorder) : t, wickColor: S.wickOn ? (u ? S.upWick : S.dnWick) : t}; }
    return b;
  }
  pushData() { const B = this.bars; this.series.setData(B.map((b, i) => this.pd(b, B[i - 1]))); }
  setType() { const old = this.series; this.series = this.mkSeries(); this.pushData(); this.chart.removeSeries(old); this.lc = "";
    this.buildInd(); this.recalcAll(); this.applyS(); this.ver++; }
  async load() {
    const [source, symbol] = this.symSel.value.split("|"), tf = this.tfSel.value;
    const key = this.key = `${source}|${symbol}|${tf}`; cfg[this.i] = key; save(); this.renderTf();
    Object.assign(this, {bars: [], px: null, tmp: null, htf: {}, htfB: {}, sel: -1, pend: null, lastBar: null});
    this.series.setData([]); this.ind.forEach(s => { s.series.setData([]); s.val = null; }); this.buildInd();
    this.drKey = `dr|${source}|${symbol}`; this.dr = JSON.parse(localStorage.getItem(this.drKey) || "[]"); this.ver++;
    this.setName(); this.wmUpdate(); this.el.querySelectorAll(".err").forEach(e => e.remove()); this.subscribe();
    try {
      const r = await fetch(`/api/history?source=${source}&symbol=${encodeURIComponent(symbol)}&tf=${tf}`), bars = await r.json();
      if (!r.ok) throw new Error(bars.error); if (key !== this.key) return;
      this.bars = bars; this.pushData(); this.chart.timeScale().fitContent();
      if (bars.length) this.tick(bars[bars.length - 1]); this.prec(); this.recalcAll(); this.ver++;
    } catch (e) { const d = document.createElement("div"); d.className = "err"; d.textContent = e.message; this.chartEl.append(d); }
  }
  onBar(b) { // live ticks coalesced to ~8 updates/s per pane
    if (this.pend && this.pend.time !== b.time) { const x = this.pend; this.pend = null; this.apply(x); }
    this.pend = b; if (this.timer) return;
    this.timer = setTimeout(() => { this.timer = 0; const x = this.pend; this.pend = null; if (x) this.apply(x); }, 120);
  }
  apply(b) {
    const B = this.bars, last = B[B.length - 1]; if (!last || b.time < last.time) return;
    if (b.time === last.time) B[B.length - 1] = b; else B.push(b);
    this.series.update(this.pd(b, B[B.length - 2])); this.liveInd(b); this.tick(b);
  }
  // ---- indicators / volume ----
  saveInd() { localStorage.setItem("ind|" + this.i, JSON.stringify(this.ind.map(({kind, len, tf}) => ({kind, len, tf})))); }
  indChanged() { this.saveInd(); this.buildInd(); this.recalcAll(); }
  isMtf(s) { return s.tf !== "chart" && s.tf !== this.tfSel.value; }
  buildInd() {
    const LC = LightweightCharts, ch = this.chart, id = this.psid(); let ci = 0;
    this.ind.forEach(s => { if (s.series) { try { ch.removeSeries(s.series); } catch (e) {} s.series = null; } });
    if (this.vol) { try { ch.removeSeries(this.vol); } catch (e) {} this.vol = null; }
    if (this.showVol) this.vol = ch.addSeries(LC.HistogramSeries, {priceFormat: {type: "volume"}, priceLineVisible: false, lastValueVisible: false, priceScaleId: id}, 1);
    this.ind.forEach(s => {
      const r = s.kind === "rsi"; s.color = r ? "#7e57c2" : COLORS[ci++ % COLORS.length]; s.val = null;
      s.series = ch.addSeries(LC.LineSeries, {color: s.color, lineWidth: 1, priceLineVisible: false, crosshairMarkerVisible: false, priceScaleId: id,
        ...(r ? {autoscaleInfoProvider: () => ({priceRange: {minValue: 0, maxValue: 100}})} : {})}, r ? (this.showVol ? 2 : 1) : 0);
      if (r) [70, 50, 30].forEach(p => s.series.createPriceLine({price: p, color: "#b2b5be", lineWidth: 1, lineStyle: 2, axisLabelVisible: p === 50}));
    });
    (ch.panes ? ch.panes() : []).forEach((p, j) => p.setStretchFactor?.(j ? 1 : 4));
    this.q(".vol").classList.toggle("on", this.showVol); this.q(".rsi").classList.toggle("on", this.ind.some(s => s.kind === "rsi")); this.ver++;
  }
  vdata(b) { return {time: b.time, value: b.volume || 0, color: b.close >= b.open ? "#26a69a99" : "#ef535099"}; }
  renderPanel() {
    const tfs = ["chart", ...catalog[this.symSel.value.split("|")[0]].timeframes], opt = (l, c) => l.map(x => `<option ${x === c ? "selected" : ""}>${x}</option>`).join("");
    this.panel.innerHTML = `<label><input type="checkbox" data-f="vol" ${this.showVol ? "checked" : ""}> Volume</label>` + this.ind.map((s, k) => `<div data-k="${k}"><select data-f="kind">${opt(["ema", "sma", "rsi"], s.kind)}</select>
      <input data-f="len" type="number" min="2" max="500" value="${s.len}"><select data-f="tf" title="Timeframe the indicator is calculated on">${opt(tfs, s.tf)}</select>
      <button data-f="del">×</button></div>`).join("") + `<button data-f="add">＋ Add indicator</button>`;
  }
  async getHtf(tf) {
    if (!this.htf[tf]) { const [source, symbol] = this.key.split("|");
      this.htf[tf] = fetch(`/api/history?source=${source}&symbol=${encodeURIComponent(symbol)}&tf=${tf}`).then(async r => {
        const j = await r.json(); if (!r.ok) throw new Error(j.error); this.htfB[tf] = j; return j; }); }
    return this.htf[tf];
  }
  async recalcAll() { const key = this.key; this.vol?.setData(this.bars.map(b => this.vdata(b))); for (const s of this.ind) await this.recalc(s, key); }
  async recalc(s, key) {
    try {
      const mtf = this.isMtf(s); let src = this.bars;
      if (mtf) { src = await this.getHtf(s.tf); if (key !== this.key) return; }
      const vals = calc(s, src); let data = vals;
      if (mtf) { data = []; let j = 0;
        for (const b of this.bars) { while (j + 1 < vals.length && vals[j + 1].time <= b.time) j++;
          if (vals.length && vals[0].time <= b.time) data.push({time: b.time, value: vals[j].value}); } }
      s.series.setData(data); s.val = data.length ? data[data.length - 1].value : null;
    } catch (e) { delete this.htf[s.tf]; s.series.setData([]); s.val = null; }
    this.legend();
  }
  liveInd(b) {
    this.vol?.update(this.vdata(b));
    for (const s of this.ind) {
      let src = this.bars;
      if (this.isMtf(s)) { const H = this.htfB[s.tf]; if (!H || !H.length) continue; const l = H[H.length - 1], p = TF[s.tf];
        if (b.time >= l.time + p) H.push({time: l.time + Math.floor((b.time - l.time) / p) * p, open: b.close, high: b.close, low: b.close, close: b.close, volume: 0});
        else { l.close = b.close; l.high = Math.max(l.high, b.close); l.low = Math.min(l.low, b.close); } src = H; }
      const v = calc(s, src); if (!v.length) continue; s.val = v[v.length - 1].value; s.series.update({time: b.time, value: s.val});
    }
  }
  legend() {
    const S = this.S, b = this.lastBar; let h = S.vals ? this.ohlc : "";
    if (S.vol && b) h += `<i style="color:#787b86">Vol ${fmtV(b.volume)}</i>`;
    h += this.ind.map(s => s.val == null ? "" : `<i style="color:${s.color}">${S.indTitles ? s.kind.toUpperCase() : ""}${S.indInputs ? s.len + (this.isMtf(s) ? "·" + s.tf : "") : ""} ${S.indVals ? (s.kind === "rsi" ? s.val.toFixed(2) : fmt(s.val)) : ""}</i>`).join("");
    this.ticker.querySelector(".leg").innerHTML = h; this.ticker.querySelector(".chg").style.display = S.chg ? "" : "none"; this.ticker.querySelector(".name").style.display = S.title ? "" : "none";
  }
  tick(b) {
    const t = this.ticker, px = b.close, pct = (px / b.open - 1) * 100; this.lastBar = b;
    t.querySelector(".px").textContent = fmt(px);
    const chg = t.querySelector(".chg"); chg.textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`; chg.className = "chg " + (pct >= 0 ? "up" : "dn");
    this.ohlc = `O ${fmt(b.open)} H ${fmt(b.high)} L ${fmt(b.low)} C ${fmt(b.close)}`; this.legend();
    const c = px >= b.open ? UP : DN; if (c !== this.lc) { this.lc = c; this.series.applyOptions({priceLineColor: c}); }
    if (this.px !== null && px !== this.px) { t.classList.remove("flash-up", "flash-dn"); void t.offsetWidth; t.classList.add(px > this.px ? "flash-up" : "flash-dn"); }
    this.px = px;
  }
  nav(a) {
    const ts = this.chart.timeScale(), r = ts.getVisibleLogicalRange(); if (!r) return;
    if (a === "r") { ts.fitContent(); this.series.priceScale().applyOptions({autoScale: true}); return; }
    const n = r.to - r.from, c = (r.from + r.to) / 2, k = {"-": [c - n * .65, c + n * .65], "+": [c - n * .385, c + n * .385], "<": [r.from - n * .2, r.to - n * .2], ">": [r.from + n * .2, r.to + n * .2]}[a];
    ts.setVisibleLogicalRange({from: k[0], to: k[1]});
  }
  shot() { const c = this.chart.takeScreenshot(); c.getContext("2d").drawImage(this.cv, 0, 0, c.width, c.height);
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = this.key.replace(/[^\w.]/g, "_") + ".png"; a.click(); }); }
  // ---- drawing tools ----
  pick(g, id) { const it = g.items.find(i => i[0] === id); this.q(`.gbtn[data-g="${g.id}"] b`).textContent = it[1]; this.setTool(id); }
  setTool(t) {
    if (["cross", "dot", "arrowc", "demo"].includes(t)) { this.cur = t; this.chart.applyOptions({crosshair: {mode: t === "cross" ? 0 : 2}}); t = "cursor"; }
    if (this.tmp && this.tmp.k === "path" && this.tmp.pts.length > 1) { this.dr.push(this.tmp); this.saveDr(); }
    this.tool = t; this.tmp = null; this.sel = -1; this.ver++; this.chartEl.style.touchAction = t === "cursor" ? "" : "none"; this.chartEl.style.cursor = t === "cursor" ? "" : t === "eraser" ? "pointer" : "crosshair";
    if (t === "emoji") this.emoji = prompt("Emoji / sticker:", this.emoji) || this.emoji;
    const act = t === "cursor" ? this.cur : t;
    this.el.querySelectorAll(".gbtn").forEach(b => b.classList.toggle("on", GROUPS.find(g => g.id === b.dataset.g).items.some(i => i[0] === act)));
    this.el.querySelectorAll(".tools [data-tool]:not(.tg)").forEach(b => b.classList.toggle("on", b.dataset.tool === t));
  }
  trash() { if (this.sel >= 0) this.delSel(); else if (this.dr.length && confirm("Remove all drawings on this symbol?")) { this.dr = []; this.saveDr(); } }
  delSel() { if (this.sel < 0) return; this.dr.splice(this.sel, 1); this.sel = -1; this.saveDr(); }
  clone() { const d = this.dr[this.sel]; if (!d) return; const c = JSON.parse(JSON.stringify(d)), dt = TF[this.tfSel.value] * 4;
    ["t1", "t2", "t3"].forEach(k => { if (c[k] != null) c[k] += dt; }); c.pts?.forEach(q => q.t += dt); if (c.k === "h") c.p *= 1.002; delete c.lock;
    this.dr.push(c); this.sel = this.dr.length - 1; this.saveDr(); }
  syncDtb() { const d = this.dr[this.sel], t = this.dtb; t.hidden = !d; if (!d) return;
    t.querySelector('[data-p="color"]').value = d.color || this.defCol(d); t.querySelector('[data-p="w"]').value = d.w || (d.k === "hl" ? 6 : 2);
    t.querySelector('[data-p="ls"]').value = d.ls || "solid"; t.querySelector('[data-p="lock"]').textContent = d.lock ? "🔒" : "🔓"; }
  defCol(d) { return d.k === "measure" ? (d.p2 >= d.p1 ? UP : DN) : DEFC[d.k] || "#2962ff"; }
  saveDr() { localStorage.setItem(this.drKey, JSON.stringify(this.dr)); this.ver++; }
  tAt(x) { const ts = this.chart.timeScale(), t = ts.coordinateToTime(x); if (t != null) return t;
    const B = this.bars, l = ts.coordinateToLogical(x); if (!B.length || l == null) return null; const n = B.length - 1;
    return Math.round(B[n].time + (l - n) * TF[this.tfSel.value]); }
  xAt(t) { const ts = this.chart.timeScale(), x = ts.timeToCoordinate(t); if (x != null) return x;
    const B = this.bars; if (!B.length) return null; const n = B.length - 1; return ts.logicalToCoordinate(n + (t - B[n].time) / TF[this.tfSel.value]); }
  Y(p) { return this.series.priceToCoordinate(p); }
  xy(e) { const r = this.chartEl.getBoundingClientRect(); return {x: e.clientX - r.left - this.ox, y: e.clientY - r.top}; }
  at(pos) {
    const t = this.tAt(pos.x); let p = this.series.coordinateToPrice(pos.y); if (t == null || p == null) return {};
    if (this.magnet) { const B = this.bars; let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; B[m].time < t ? lo = m + 1 : hi = m; }
      const b = B[lo]; if (b) p = [b.open, b.high, b.low, b.close].reduce((a, v) => Math.abs(v - p) < Math.abs(a - p) ? v : a); }
    return {t, p};
  }
  pdown(e) {
    if (e.target.closest(".nav,.dtb") || e.button > 0) return; const pos = this.xy(e);
    panes.forEach(p => { if (p !== this && p.sel >= 0) { p.sel = -1; p.ver++; } });
    if (this.tool === "eraser") { e.stopPropagation(); e.preventDefault(); const i = this.hitTest(pos.x, pos.y); if (i >= 0) { this.dr.splice(i, 1); this.saveDr(); } return; }
    if (this.tool === "cursor") { if (this.locked || this.hidden) return;
      const i = this.hitTest(pos.x, pos.y); this.sel = i; this.ver++; if (i < 0 || this.dr[i].lock) return;
      e.stopPropagation(); e.preventDefault(); this.drag = {x: pos.x, y: pos.y, d0: JSON.parse(JSON.stringify(this.dr[i])), moved: false}; return; }
    e.stopPropagation(); e.preventDefault();
    const {t, p} = this.at(pos), k = this.tool; if (t == null) return;
    if (this.tmp) { const d = this.tmp;
      if (d.k === "path") { d.pts.push({t, p}); this.ver++; return; }
      this.upd(pos); const mx = MAXS[d.k] || 1; if ((d.stage || 1) < mx) { d.stage = (d.stage || 1) + 1; this.initStage(d); return; } return this.finish(); }
    if (k === "h" || k === "v" || k === "cross" || k === "hray") return this.commit({k, t1: t, p1: p, p});
    if (k === "text") { const txt = prompt("Text:"); return txt ? this.commit({k, t1: t, p1: p, txt}) : this.setTool("cursor"); }
    if (k === "emoji") return this.commit({k, t1: t, p1: p, txt: this.emoji});
    if (ONE[k]) return this.commit({k, t1: t, p1: p});
    if (k === "path") { this.tmp = {k, pts: [{t, p}]}; this.ver++; return; }
    this.tmp = k === "brush" || k === "hl" ? {k, pts: [{t, p}]} : {k, t1: t, p1: p, t2: t, p2: p, t3: t, p3: p, dp: 0, q1: p, q2: p}; this.dstart = pos; this.ver++;
  }
  initStage(d) { if (d.k === "disjoint") { if (d.stage === 2) d.q1 = d.p1; else d.q2 = d.q1; } else if (d.k === "flat") d.p3 = d.p1; else if (d.k === "rrect") { d.t3 = d.t2; d.p3 = d.p2; } }
  upd(pos) { const {t, p} = this.at(pos), d = this.tmp; if (t == null || !d) return;
    if (d.k === "path") d.hover = {t, p}; else if (d.pts) d.pts.push({t, p});
    else if (d.stage === 2) { if (d.k === "channel") d.dp = p - (d.p1 + (d.t2 === d.t1 ? 0 : (d.p2 - d.p1) * (t - d.t1) / (d.t2 - d.t1))); else if (d.k === "flat") d.p3 = p;
      else if (d.k === "disjoint") d.q1 = p; else if (d.k === "rrect") { d.t3 = t; d.p3 = p; } }
    else if (d.stage === 3) d.q2 = p; else { d.t2 = t; d.p2 = p; } this.ver++; }
  pmove(e) {
    const r = this.chartEl.getBoundingClientRect(), inn = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom, m = inn ? this.xy(e) : null;
    if ((this.cur === "dot" || this.cur === "demo") && (m || this.mouse)) this.ver++; this.mouse = m;
    if (this.drag) { const pos = this.xy(e), dx = pos.x - this.drag.x, dy = pos.y - this.drag.y, d0 = this.drag.d0, d = this.dr[this.sel]; if (!d) return;
      if (Math.hypot(dx, dy) > 3) this.drag.moved = true;
      const mv = (t, p) => { const x = this.xAt(t), y = this.Y(p); return x == null || y == null ? [t, p] : [this.tAt(x + dx), this.series.coordinateToPrice(y + dy)]; };
      for (const [a, b] of [["t1", "p1"], ["t2", "p2"], ["t3", "p3"]]) if (d0[a] != null && d0[b] != null) { const [t, p] = mv(d0[a], d0[b]); if (t != null && p != null) { d[a] = t; d[b] = p; } }
      if (d0.k === "h") { const p = this.series.coordinateToPrice(this.Y(d0.p) + dy); if (p != null) { d.p = p; d.p1 = p; } }
      if (d0.k === "v") { const x = this.xAt(d0.t1), t = x == null ? null : this.tAt(x + dx); if (t != null) d.t1 = t; }
      if (d0.q1 != null && d0.p1 != null) { const np = this.series.coordinateToPrice(this.Y(d0.p1) + dy); if (np != null) { d.q1 = d0.q1 + np - d0.p1; d.q2 = d0.q2 + np - d0.p1; } }
      if (d0.pts) d.pts = d0.pts.map(q => { const [t, p] = mv(q.t, q.p); return {t, p}; });
      this.ver++; return; }
    if (this.tmp && (this.dstart || this.tmp.stage || this.tmp.k !== "brush") && m) this.upd(m);
  }
  pup(e) {
    if (this.drag) { if (this.drag.moved) this.saveDr(); this.drag = null; return; }
    if (!this.tmp || !this.dstart) return; const pos = this.xy(e), moved = Math.hypot(pos.x - this.dstart.x, pos.y - this.dstart.y) > 8; this.dstart = null;
    if (this.tmp.pts) return this.finish();
    if (moved) { this.upd(pos); if ((MAXS[this.tmp.k] || 1) > 1) { this.tmp.stage = 2; this.initStage(this.tmp); } else this.finish(); }
  }
  commit(d) { this.dr.push(d); this.saveDr(); if (this.stay) return; this.setTool("cursor"); this.sel = this.dr.length - 1; this.ver++; }
  finish() { const d = this.tmp; this.tmp = null; if (!d) return;
    if (d.k === "zoom") { const ts = this.chart.timeScale(), a = ts.coordinateToLogical(this.xAt(d.t1)), b = ts.coordinateToLogical(this.xAt(d.t2));
      if (a != null && b != null && a !== b) ts.setVisibleLogicalRange({from: Math.min(a, b), to: Math.max(a, b)}); return this.setTool("cursor"); }
    if (d.pts && d.pts.length < 2) return; delete d.hover; this.commit(d); }
  hitTest(x, y) { for (let i = this.dr.length - 1; i >= 0; i--) if (this.hit(this.dr[i], x, y)) return i; return -1; }
  hit(d, x, y) {
    const k = d.k, N = 7, X = t => this.xAt(t), x1 = d.t1 != null ? X(d.t1) : null, y1 = d.p1 != null ? this.Y(d.p1) : null, x2 = d.t2 != null ? X(d.t2) : null, y2 = d.p2 != null ? this.Y(d.p2) : null;
    const D = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - u * dx, y - ay - u * dy); };
    if (k === "h") { const yy = this.Y(d.p); return yy != null && Math.abs(yy - y) < N; }
    if (k === "hray") return x1 != null && y1 != null && x >= x1 - N && Math.abs(y1 - y) < N;
    if (k === "v") return x1 != null && Math.abs(x1 - x) < N;
    if (k === "cross") return x1 != null && y1 != null && (Math.abs(x1 - x) < N || Math.abs(y1 - y) < N);
    if (k === "text" || k === "emoji") return x1 != null && y1 != null && x > x1 - 8 && x < x1 + 80 && y > y1 - 26 && y < y1 + 10;
    if (["aup", "adown", "aleft", "aright"].includes(k)) return x1 != null && y1 != null && Math.hypot(x - x1, y - y1) < 32;
    if (d.pts) { const P = d.pts.map(q => [X(q.t), this.Y(q.p)]); return P.some((q, i) => i && !q.concat(P[i - 1]).includes(null) && D(P[i - 1][0], P[i - 1][1], q[0], q[1]) < N + (k === "hl" ? 6 : 0)); }
    if ([x1, y1, x2, y2].includes(null)) return false;
    const bx = x >= Math.min(x1, x2) - N && x <= Math.max(x1, x2) + N, by = y >= Math.min(y1, y2) - N && y <= Math.max(y1, y2) + N;
    if (["rect", "zoom", "measure", "ellipse", "rrect"].includes(k)) return bx && by;
    if (k === "reg" || k === "long" || k === "short") return bx && y >= Math.min(y1, y2) - 60 && y <= Math.max(y1, y2) + 60;
    if (k === "circle") return Math.hypot(x - x1, y - y1) <= Math.hypot(x2 - x1, y2 - y1) + N;
    if (k === "fib") return x >= Math.min(x1, x2) - N && by;
    if (k === "ray") return D(x1, y1, x1 + (x2 - x1) * 1e3, y1 + (y2 - y1) * 1e3) < N;
    if (k === "ext") return D(x1 - (x2 - x1) * 1e3, y1 - (y2 - y1) * 1e3, x1 + (x2 - x1) * 1e3, y1 + (y2 - y1) * 1e3) < N;
    if (k === "channel") { const o = this.Y(d.p1 + d.dp) - y1; return D(x1, y1, x2, y2) < N || D(x1, y1 + o, x2, y2 + o) < N; }
    if (k === "flat") { const yf = this.Y(d.p3); return D(x1, y1, x2, y2) < N || (yf != null && Math.abs(yf - y) < N && bx); }
    if (k === "disjoint") return D(x1, y1, x2, y2) < N || D(x1, this.Y(d.q1), x2, this.Y(d.q2)) < N;
    return D(x1, y1, x2, y2) < N;
  }
  draw() {
    const ts = this.chart.timeScale(), r = ts.getVisibleLogicalRange(), lb = this.bars[this.bars.length - 1], w = this.chartEl.clientWidth, h = this.chartEl.clientHeight, S = this.S, left = S.place === "left";
    if (this.sel !== this._ds) { this._ds = this.sel; this.syncDtb(); }
    const ox = left ? this.chart.priceScale("left").width() : 0; this.ox = ox;
    const sig = [r && r.from, r && r.to, w, h, ox, this.Y(0), this.Y(1), lb && lb.close, this.ver, Math.floor(Date.now() / 1000)].join();
    if (sig === this.lastSig) return; this.lastSig = sig;
    const cv = this.cv, c = cv.getContext("2d"), dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px"; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const pw = ts.width ? ts.width() : w - 60, p0 = this.chart.panes && this.chart.panes()[0], ph = p0 ? p0.getHeight() : h - 26, Y = p => this.Y(p), X = t => this.xAt(t);
    const line = (a, b, d, e) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }, poly = (P, fill) => { c.beginPath(); P.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); if (fill) c.fill(); c.stroke(); };
    c.save(); c.translate(ox, 0); c.beginPath(); c.rect(0, 0, pw, ph); c.clip(); c.font = "11px sans-serif";
    if (!this.hidden) [...this.dr, ...(this.tmp ? [this.tmp] : [])].forEach((d, di) => {
      const k = d.k, isSel = di === this.sel, col = d.color || this.defCol(d), lw = d.w || (k === "hl" ? 14 : 2), dash = d.ls === "dash" ? [8, 5] : d.ls === "dot" ? [2, 4] : [], fillc = rgba(col, .15), hd = [];
      c.lineWidth = isSel ? lw + 1 : lw; c.strokeStyle = c.fillStyle = col; c.setLineDash(dash); c.lineCap = "butt";
      const tag = (txt, x, y) => { c.font = "12px sans-serif"; const tw = c.measureText(txt).width + 12; c.fillStyle = col; c.fillRect(x - tw / 2, y, tw, 18); c.fillStyle = "#fff"; c.fillText(txt, x - tw / 2 + 6, y + 13); c.font = "11px sans-serif"; };
      if (k === "h" || k === "hray") { const y = Y(k === "h" ? d.p : d.p1), x = k === "h" ? 0 : X(d.t1); if (y == null || x == null) return; line(x, y, pw, y);
        c.fillStyle = col; c.fillRect(pw - 70, y - 9, 70, 18); c.fillStyle = "#fff"; c.fillText(fmt(k === "h" ? d.p : d.p1), pw - 64, y + 4); hd.push([k === "h" ? pw / 2 : x, y]); }
      else if (k === "v" || k === "cross") { const x = X(d.t1), y = k === "cross" ? Y(d.p1) : null; if (x == null) return; line(x, 0, x, ph); if (y != null) line(0, y, pw, y); hd.push([x, y == null ? ph / 2 : y]); }
      else if (k === "text" || k === "emoji") { const x = X(d.t1), y = Y(d.p1); if (x == null || y == null) return; c.font = k === "emoji" ? "24px sans-serif" : "14px sans-serif"; c.fillText(d.txt, x, y); c.font = "11px sans-serif"; hd.push([x, y]); }
      else if (["aup", "adown", "aleft", "aright"].includes(k)) { const x = X(d.t1), y = Y(d.p1); if (x == null || y == null) return; c.save(); c.translate(x, y); c.rotate({aup: 0, aright: Math.PI / 2, adown: Math.PI, aleft: -Math.PI / 2}[k]);
        c.setLineDash([]); c.beginPath(); [[0, 0], [11, 13], [4, 13], [4, 30], [-4, 30], [-4, 13], [-11, 13]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); c.restore(); hd.push([x, y]); }
      else if (d.pts) { const ptsP = d.pts.map(q => [X(q.t), Y(q.p)]).filter(q => q[0] != null && q[1] != null); if (d.hover) { const a = X(d.hover.t), b = Y(d.hover.p); if (a != null && b != null) ptsP.push([a, b]); }
        if (k === "hl") { c.globalAlpha = .35; c.lineCap = "round"; } else if (k === "brush") c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); ptsP.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); c.globalAlpha = 1; if (k === "path") ptsP.forEach(q => hd.push(q)); }
      else { const x1 = X(d.t1), x2 = X(d.t2), y1 = Y(d.p1), y2 = Y(d.p2); if ([x1, x2, y1, y2].includes(null)) return; hd.push([x1, y1], [x2, y2]);
        const dp = d.p2 - d.p1, bars = Math.round((d.t2 - d.t1) / TF[this.tfSel.value]), info = `${dp >= 0 ? "+" : ""}${fmt(dp)} (${(dp / d.p1 * 100).toFixed(2)}%) · ${bars} bars`;
        if (k === "rect" || k === "zoom") { c.fillStyle = fillc; if (k === "zoom") c.setLineDash([5, 4]); c.fillRect(x1, y1, x2 - x1, y2 - y1); c.strokeRect(x1, y1, x2 - x1, y2 - y1); }
        else if (k === "ellipse") { c.fillStyle = fillc; c.beginPath(); c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, 7); c.fill(); c.stroke(); }
        else if (k === "circle") { c.fillStyle = fillc; c.beginPath(); c.arc(x1, y1, Math.hypot(x2 - x1, y2 - y1), 0, 7); c.fill(); c.stroke(); }
        else if (k === "trend") line(x1, y1, x2, y2);
        else if (k === "info") { line(x1, y1, x2, y2); tag(info, (x1 + x2) / 2, (y1 + y2) / 2 - 24); }
        else if (k === "angle") { line(x1, y1, x2, y2); c.setLineDash([4, 4]); line(x1, y1, x2 > x1 ? x1 + 80 : x1 - 80, y1); c.setLineDash([]); c.fillText(`${(Math.atan2(y1 - y2, Math.abs(x2 - x1)) * 180 / Math.PI).toFixed(1)}°`, x1 + (x2 > x1 ? 30 : -50), y1 - 6); }
        else if (k === "arrow" || k === "amark") { c.lineWidth *= k === "amark" ? 2 : 1; line(x1, y1, x2, y2); const a = Math.atan2(y2 - y1, x2 - x1), s = k === "amark" ? 18 : 12;
          c.setLineDash([]); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - s * Math.cos(a - .5), y2 - s * Math.sin(a - .5)); c.lineTo(x2 - s * Math.cos(a + .5), y2 - s * Math.sin(a + .5)); c.fill(); }
        else if (k === "ray") { const dx = x2 - x1; if (dx === 0) line(x1, y1, x1, y2 > y1 ? ph : 0); else { const xe = dx > 0 ? pw : 0; line(x1, y1, xe, y1 + (y2 - y1) / dx * (xe - x1)); } }
        else if (k === "ext") line(x1 - (x2 - x1) * 1e3, y1 - (y2 - y1) * 1e3, x1 + (x2 - x1) * 1e3, y1 + (y2 - y1) * 1e3);
        else if (k === "channel") { const o = Y(d.p1 + d.dp) - y1; line(x1, y1, x2, y2); line(x1, y1 + o, x2, y2 + o); c.fillStyle = fillc; poly([[x1, y1], [x2, y2], [x2, y2 + o], [x1, y1 + o]], 1); }
        else if (k === "flat") { const yf = Y(d.p3); if (yf == null) return; c.fillStyle = fillc; poly([[x1, y1], [x2, y2], [x2, yf], [x1, yf]], 1); }
        else if (k === "disjoint") { const a = Y(d.q1), b = Y(d.q2); if (a == null || b == null) return; c.fillStyle = fillc; poly([[x1, y1], [x2, y2], [x2, b], [x1, a]], 1); }
        else if (k === "rrect") { const xc = X(d.t3), yc = Y(d.p3); if (xc == null || yc == null) return; const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, t = (xc - x1) * nx + (yc - y1) * ny;
          c.fillStyle = fillc; poly([[x1, y1], [x2, y2], [x2 + nx * t, y2 + ny * t], [x1 + nx * t, y1 + ny * t]], 1); }
        else if (k === "reg") { const B = this.bars; if (B.length < 3) return; const idx = t => { let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; B[m].time < t ? lo = m + 1 : hi = m; } return lo; };
          let a = idx(d.t1), b = idx(d.t2); if (a > b) [a, b] = [b, a]; if (b - a < 2) return; const n = b - a + 1; let sx = 0, sy = 0, sxy = 0, sxx = 0;
          for (let i = a; i <= b; i++) { const xx = i - a, yy = B[i].close; sx += xx; sy += yy; sxy += xx * yy; sxx += xx * xx; }
          const m = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), c0 = (sy - m * sx) / n; let v = 0; for (let i = a; i <= b; i++) { const e2 = B[i].close - (c0 + m * (i - a)); v += e2 * e2; }
          const sd = Math.sqrt(v / n) * 2, xa = X(B[a].time), xb = X(B[b].time), f = (i, o) => Y(c0 + m * i + o), P = [[xa, f(0, sd)], [xb, f(b - a, sd)], [xb, f(b - a, -sd)], [xa, f(0, -sd)]];
          if ([xa, xb, ...P.map(q => q[1])].includes(null)) return; c.fillStyle = fillc; poly(P, 1); c.setLineDash([6, 4]); line(xa, f(0, 0), xb, f(b - a, 0)); }
        else if (k === "fib") { const xs = Math.min(x1, x2), cw = d.color; c.lineWidth = isSel ? 2 : Math.min(lw, 1.5);
          FIB.forEach((L, j) => { const pr = d.p2 + (d.p1 - d.p2) * L, y = Y(pr); if (y == null) return; c.strokeStyle = c.fillStyle = cw || FIBC[j]; line(xs, y, pw, y); c.fillText(`${L} (${fmt(pr)})`, xs + 4, y - 3); });
          c.strokeStyle = "#787b86"; c.setLineDash([4, 4]); line(x1, y1, x2, y2); }
        else if (k === "measure") { c.fillStyle = rgba(col, .15); c.fillRect(x1, y1, x2 - x1, y2 - y1); line(x1, y1, x2, y2); tag(info, x2, dp >= 0 ? y2 - 24 : y2 + 6); }
        else if (k === "long" || k === "short") { const ys = Y(d.p1 - dp / 2); if (ys == null) return; c.setLineDash([]);
          c.fillStyle = rgba(UP, .22); c.fillRect(x1, Math.min(y1, y2), x2 - x1, Math.abs(y2 - y1)); c.fillStyle = rgba(DN, .22); c.fillRect(x1, Math.min(y1, ys), x2 - x1, Math.abs(ys - y1));
          c.strokeStyle = "#787b86"; c.lineWidth = 1; line(x1, y1, x2, y1); c.fillStyle = "#131722"; c.fillText(`${k === "long" ? "Long" : "Short"} · R:R 2.00 · target ${(dp / d.p1 * 100).toFixed(2)}%`, x1 + 4, Math.min(y1, y2) - 4); hd.push([x1, ys]); }
      }
      if (isSel) { c.setLineDash([]); c.lineWidth = 2; hd.forEach(([x, y]) => { c.fillStyle = "#fff"; c.strokeStyle = "#2962ff"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.stroke(); }); }
    });
    if (this.mouse && this.tool === "cursor" && (this.cur === "dot" || this.cur === "demo")) { const m = this.mouse; c.setLineDash([]); c.beginPath();
      if (this.cur === "demo") { c.fillStyle = "rgba(242,54,69,.35)"; c.arc(m.x, m.y, 12, 0, 7); c.fill(); c.beginPath(); c.fillStyle = "#f23645"; c.arc(m.x, m.y, 4, 0, 7); } else { c.fillStyle = "#131722"; c.arc(m.x, m.y, 3, 0, 7); } c.fill(); }
    c.restore();
    const y = lb ? Y(lb.close) : null; // candle-close countdown under the price label
    if (S.countdown && lb && y != null && this.tfSel.value !== "1M") { const rem = lb.time + TF[this.tfSel.value] - Date.now() / 1000;
      if (rem > -5 && rem < TF[this.tfSel.value] + 5) { const bx = left ? 1 : ox + pw + 1, bw = left ? ox - 2 : w - ox - pw - 1;
        c.fillStyle = this.lc || UP; c.fillRect(bx, y + 11, bw, 17); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "11px sans-serif"; c.fillText(fmtRem(Math.max(0, rem)), bx + bw / 2, y + 23); c.textAlign = "start"; } }
  }
  destroy() { clearTimeout(this.timer); removeEventListener("pointermove", this.onMove); removeEventListener("pointerup", this.onUp);
    this.send({op: "unsub"}); this.chart.remove(); this.el.remove(); }
}

function render(n) {
  panes.forEach(p => p.destroy());
  const [cols, rows] = LAYOUT[n], g = $("#grid");
  g.style.gridTemplateColumns = `repeat(${cols},1fr)`; g.style.gridTemplateRows = `repeat(${rows},1fr)`;
  panes = Array.from({length: n}, (_, i) => new Pane(i));
}
function connect() {
  try { ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`); } catch (e) { return setTimeout(connect, 5000); }
  ws.onopen = () => { wsOK = true; fails = 0; $("#status").textContent = "● live"; panes.forEach(p => p.key && p.subscribe()); };
  ws.onmessage = e => { const m = JSON.parse(e.data), p = panes[m.pane]; if (p && p.key === m.k) p.onBar(m.bar); };
  ws.onclose = () => { wsOK = false; $("#status").textContent = "● polling"; if (++fails < 4) setTimeout(connect, 5000); };
}
setInterval(() => { if (wsOK) return; // REST fallback when websockets are blocked
  panes.forEach(async p => { const k = p.key; if (!k) return; const [s, y, t] = k.split("|");
    try { const bars = await (await fetch(`/api/last?source=${s}&symbol=${encodeURIComponent(y)}&tf=${t}`)).json();
      if (Array.isArray(bars) && p.key === k) bars.forEach(b => p.onBar(b)); } catch (e) {} }); }, 4000);

(async () => {
  catalog = await (await fetch("/api/catalog")).json();
  cfg = (JSON.parse(localStorage.getItem("cfg2") || "null") || DEFAULTS).map((k, i) => {
    const [s, y, t] = k.split("|"), p = catalog[s]; return p && (y in p.symbols || (p.custom && y)) && p.timeframes.includes(t) ? k : DEFAULTS[i]; });
  const sel = $("#count"); Object.keys(LAYOUT).forEach(n => sel.append(new Option(n, n)));
  sel.value = LAYOUT[localStorage.getItem("count")] ? localStorage.getItem("count") : "4";
  sel.onchange = () => { localStorage.setItem("count", sel.value); render(+sel.value); };
  document.addEventListener("keydown", e => { if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.altKey && KEYS[e.code]) { e.preventDefault(); (active || panes[0])?.setTool(e.shiftKey && e.code === "KeyR" ? "rect" : KEYS[e.code]); }
    else if (e.altKey && e.shiftKey && e.code === "KeyR") { e.preventDefault(); (active || panes[0])?.setTool("rect"); }
    else if (e.key === "Escape") panes.forEach(p => p.setTool("cursor"));
    else if (e.key === "Enter") panes.forEach(p => p.tmp?.k === "path" && p.finish());
    else if (e.key === "Delete" || e.key === "Backspace") panes.forEach(p => p.delSel()); });
  render(+sel.value); connect();
  (function loop() { panes.forEach(p => { try { p.draw(); } catch (e) {} }); requestAnimationFrame(loop); })();
})();
