/* Night Cluster: dials, lamps, centre screen and controls. No dependencies.
   Load at the end of the page, after screens.js if you use the ready-made screens. Calls are described in references/kit.md. */
const nc = (() => {
  const NS = "http://www.w3.org/2000/svg", still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), num = (n) => Math.round(n).toLocaleString("en-US");
  const svg = (p, tag, attrs = {}, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text !== undefined) n.textContent = text; p.append(n); return n; };
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; if (tag === "button") n.type = "button"; n.append(...kids); return n; };
  const LEVEL = { stop: "var(--red)", warn: "var(--amber)", on: "var(--green)", info: "var(--blue)" };
  const ICONS = {
    engine: '<path d="M7 9h8l2 3h3v7h-3l-2 2H8l-2-2H4v-7h1zM9 9V6h5M7 6h9M2 12v7M22 13v5"/><path class="f" d="m12.6 11-3.4 4.6h2.4L10.8 19l3.8-4.8h-2.5z"/>',
    wrench: '<path d="M20.5 6.5a5 5 0 0 1-6.6 6L7 19.5a2.1 2.1 0 0 1-3-3L11 9.7a5 5 0 0 1 6-6.6l-3 3 0.6 2.8 2.80.6z"/>',
    battery: '<path d="M3 8h18v11H3zM6 8V5h3v3M15 8V5h3v3M6 13h4M14 13h4M16 11v4"/>',
    oil: '<path d="M2 11l3-1 3 2h6l6-4 2 1-5 8H8v-5M9 12V9M7 9h5"/><path class="f" d="M21 13.5c1 1.5 1.3 2 1.3 2.6a1.3 1.3 0 0 1-2.6 0c0-0.60.3-1.1 1.3-2.6z"/>',
    heat: '<path d="M12 14V4M12 5h4M12 8h4M12 11h3M3 17c1.5 0 1.5 1 3 1s1.5-1 3-1M15 17c1.5 0 1.5 1 3 1s1.5-1 3-1M3 21c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1"/><circle class="f" cx="12" cy="16" r="2.6"/>',
    fuel: '<path d="M5 21V4h9v17M3 21h13M7 7h5v4H7zM14 11h2v6a1.7 1.7 0 0 0 3.5 0V9L17 6"/>',
    stop: '<circle cx="12" cy="12" r="7.5"/><path d="M12 8v5M4 5a11 11 0 0 0 0 14M20 5a11 11 0 0 1 0 14"/><circle class="f" cx="12" cy="15.7" r="1.2"/>',
    shield: '<path d="M12 3l7.5 3v5c0 5-3.5 8-7.5 10-4-2-7.5-5-7.5-10V6zM12 8v5"/><circle class="f" cx="12" cy="16" r="1.2"/>',
    leaf: '<path d="M4 19C3 9 10 5 21 5c0 10-5 15-13 13M4 21c1-5 5-8 10-9.5"/>',
    gauge: '<path d="M4.5 17a9 9 0 1 1 15 0M12 13l5-5M7 13h0.01M9 8.5h0.01M12 20h7M16.5 17.5 19 20l-2.5 2.5"/><circle class="f" cx="12" cy="13" r="1.8"/>',
    beam: '<path d="M13 5c5 0 8 3 8 7s-3 7-8 7c-2-4-2-10 0-14zM2 7h7M2 10.3h6M2 13.7h6M2 17h7"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3M3.5 11l3.8-1.3L6.5 5.7M20.5 13l-3.8 1.30.8 4M3.5 13l3.8 1.3-0.8 4M20.5 11l-3.8-1.30.8-4"/>',
    belt: '<circle cx="11" cy="5" r="2.5"/><path d="M6 21v-7a5 5 0 0 1 10 0v7M7 11l9 9M18 4v0"/>',
    link: '<path d="M9 15l6-6M10.5 6.5l2-2a4.5 4.5 0 0 1 6.5 6.5l-2 2M13.5 17.5l-2 2A4.5 4.5 0 0 1 5 13l2-2M3 4l2.5 2.5M18.5 17.5 21 20"/>',
    door: '<path d="M8 21V9l3-5h4l3 5v12zM8 11h10M8 14 2 17v4M18 14l4 2.5V21M11 17h4"/>',
    skid: '<path d="M7 5h10l1.5 5v5h-13v-5zM5.5 10h13M8 15v2M16 15v2M4 22c3-1 1-3 4-4M13 22c3-1 1-3 4-4"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21.5h4M12 5V3"/>',
    moon: '<path d="M19.5 14.5A8 8 0 1 1 10 4.2a6.5 6.5 0 0 0 9.5 10.3zM17 4v4M15 6h4"/>',
    drop: '<path d="M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2-6 6-11zM9.5 14.5a2.7 2.7 0 0 0 2.5 2.5"/>',
    lock: '<path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.5 2.2"/>',
    mail: '<path d="M3 6h18v13H3zM3.5 7l8.5 7 8.5-7"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
    drum: '<ellipse cx="12" cy="8" rx="8.5" ry="3.5"/><path d="M3.5 8v8c0 2 4 3.5 8.5 3.5s8.5-1.5 8.5-3.5V8M7 11v7.5M17 11v7.5"/>',
    note: '<path d="M9 18V5l10-2v13"/><circle class="f" cx="6.5" cy="18" r="2.8"/><circle class="f" cx="16.5" cy="16" r="2.8"/>',
    wave: '<path d="M2 12h3l2-6 3.5 13L14 5l3 11 2-4h3"/>',
  };
  const picture = (name) => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || name}</svg>`; return t.content.firstChild; };

  /* Needles: one damped spring each, all in one loop. */
  const needles = new Set();
  requestAnimationFrame(function loop() {
    for (const n of needles) { if (n.x === n.to && !n.v) continue; if (still) n.x = n.to; else { n.v = (n.v + (n.to - n.x) * 0.045) * 0.8; n.x += n.v; if (Math.abs(n.to - n.x) + Math.abs(n.v) < n.max * 1e-4) { n.x = n.to; n.v = 0; } } n.draw(n.x); }
    requestAnimationFrame(loop);
  });

  let uid = 0;
  /* nc.dial(svg, { max: 8, step: 1, red: 6, unit: "x100 a second" }) gives { to(value), read(text, under, bad), max } */
  function dial(root, { max, step, red = max, unit = "", format = String }) {
    const id = "ncd" + uid++, cx = 230, cy = 224, r = 200, A0 = -122, A1 = 122, ang = (v) => A0 + (A1 - A0) * v / max;
    const at = (rad, d) => { const a = (d - 90) * Math.PI / 180; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
    const shape = (rad, h) => { const w = Math.sqrt(rad * rad - h * h); return `M${cx - w} ${cy + h}A${rad} ${rad} 0 1 1 ${cx + w} ${cy + h}Z`; };
    const wedge = (a, b, o, i) => { const big = b - a > 180 ? 1 : 0; return `M${at(o, a)}A${o} ${o} 0 ${big} 1 ${at(o, b)}L${at(i, b)}A${i} ${i} 0 ${big} 0 ${at(i, a)}Z`; };
    const add = (...a) => svg(root, ...a), around = `gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"`;
    root.replaceChildren(); root.classList.add("nc-dial"); root.setAttribute("viewBox", "0 0 460 392"); root.setAttribute("role", "img");
    add("defs").innerHTML = `<linearGradient id="${id}m" x2="1" y2="1"><stop stop-color="#e8ecef"/><stop offset=".3" stop-color="#7d868d"/><stop offset=".55" stop-color="#30363b"/><stop offset=".8" stop-color="#a5adb3"/><stop offset="1" stop-color="#4a5258"/></linearGradient>
      <pattern id="${id}c" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#111314"/><path d="M0 0h5v5H0zM5 5h5v5H5z" fill="#1b1e20"/><path d="M0 0h5v1.5H0zM5 5h5v1.5H5z" fill="#26292c"/></pattern>
      <radialGradient id="${id}g" ${around}><stop offset=".72" stop-color="var(--glow)" stop-opacity="0"/><stop offset=".9" stop-color="var(--glow)" stop-opacity=".34"/><stop offset="1" stop-color="var(--glow)" stop-opacity=".95"/></radialGradient>
      <radialGradient id="${id}r" ${around}><stop offset=".72" stop-color="#ff2a1f" stop-opacity="0"/><stop offset=".88" stop-color="#ff2a1f" stop-opacity=".5"/><stop offset="1" stop-color="#ff5a4d"/></radialGradient>
      <radialGradient id="${id}v" ${around}><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>`;
    add("path", { d: shape(r + 14, 152), fill: `url(#${id}m)` }); add("path", { d: shape(r + 7, 146), fill: "#050607" });
    add("path", { d: shape(r + 1, 141), fill: `url(#${id}c)` }); add("path", { d: shape(r + 1, 141), fill: `url(#${id}v)` });
    add("path", { d: wedge(A0, ang(red), r, 140), fill: `url(#${id}g)` }); if (red < max) add("path", { d: wedge(ang(red), A1, r, 140), fill: `url(#${id}r)` });
    add("path", { d: shape(r + 2, 142), fill: "none", stroke: "var(--glow)", "stroke-width": 2, opacity: 0.85 });
    const long = format(max).length > 2;
    for (let i = 0; i <= Math.round(max / step) * 10; i++) {
      const v = i * step / 10, main = i % 10 === 0, mid = i % 5 === 0, [x1, y1] = at(r - 3, ang(v)), [x2, y2] = at(main ? 174 : mid ? 181 : 188, ang(v));
      add("line", { x1, y1, x2, y2, stroke: "#fff", "stroke-width": main ? 4.5 : mid ? 2.2 : 1.1, opacity: mid ? 1 : 0.8 });
      if (main) { const [x, y] = at(long ? 148 : 152, ang(v)); add("text", { x, y: y + 9, "font-size": long ? 25 : 31 }, format(v)); }
    }
    add("text", { x: cx, y: cy - 58, "font-size": 18, style: "fill:var(--soft)" }, unit);
    const big = add("text", { x: cx, y: cy + 90, "font-size": 44 }), small = add("text", { x: cx, y: cy + 116, "font-size": 17, style: "fill:var(--soft)" });
    const g = add("g", { style: "filter:drop-shadow(0 0 6px rgb(255 40 30 / .75))" });
    svg(g, "path", { d: `M${cx - 5} ${cy + 34}L${cx - 1.3} ${cy - 184}h2.6L${cx + 5} ${cy + 34}Z`, fill: "#f5271c" }); svg(g, "path", { d: `M${cx} ${cy + 30}V${cy - 182}`, stroke: "#ff9d94", "stroke-width": 1 });
    add("circle", { cx, cy, r: 23, fill: "#1a1d1f", stroke: "#3d4449", "stroke-width": 1.5 }); add("circle", { cx, cy, r: 12, fill: "#0a0b0c" });
    const n = { x: 0, v: 0, to: 0, max, draw: (v) => g.setAttribute("transform", `rotate(${ang(clamp(v, 0, max * 1.01))} ${cx} ${cy})`) };
    n.draw(0); needles.add(n);
    return { max, to(v) { n.to = clamp(v, 0, max); }, read(text, under = "", bad = false) { big.textContent = text; small.textContent = under; big.style.fill = bad ? "var(--red)" : ""; root.setAttribute("aria-label", `${text} ${under}`); } };
  }

  /* A lamp is a button. Level: "stop" red, "warn" amber, "on" green, "info" blue. */
  function lamp({ icon, level = "warn", name }) {
    const b = el("button", "nc-lamp", picture(icon));
    b.style.setProperty("--c", LEVEL[level]); b.title = name;
    b.set = (on) => { b.classList.toggle("on", !!on); b.setAttribute("aria-label", `${name}, ${on ? "lit" : "off"}`); };
    b.set(false); return b;
  }

  const HEAT = ["#3f8fd8", "#3fa9d0", "#46b98f", "#62c558", "#8fd03c", "#bcd433", "#e2cf2c", "#f3b427", "#f79425", "#f97026", "#fb4d2a", "#ff3b30"];
  /* nc.bar({ name: "Disk free", ends: ["E", "F"], heat: false }) gives a node with set(0 to 1, "62%", low) */
  function bar({ name, ends = ["0", "1"], heat = false }) {
    const seg = el("div", "nc-seg"), t = el("span"), a = el("span", "", ends[0]), z = el("span", "", ends[1]), n = el("div", "nc-bar", el("p", "", el("span", "", name), t), a, seg, z);
    HEAT.forEach((c, i) => { const s = el("i"); if (heat) s.style.cssText = `height:${30 + i * 6.4}%;--sc:${c}`; seg.append(s); });
    if (heat) { a.style.color = "var(--blue)"; z.style.color = "var(--red)"; }
    n.set = (f, text, low) => { [...seg.children].forEach((s, i) => { s.classList.toggle("on", i < Math.ceil(clamp(f) * 12 - 1e-6)); if (!heat) s.style.setProperty("--sc", low ? "var(--amber)" : "var(--ink)"); }); t.textContent = text; };
    return n;
  }

  /* nc.gears({ P: ["Closed", "stop"], D: ["Open", "on"] }, "D", (key) => {}) */
  function gears(items, value, onpick) {
    const keys = Object.keys(items), n = el("div", "nc-gears"); n.setAttribute("role", "radiogroup"); n.setAttribute("aria-label", "Mode");
    n.set = (k) => { n.value = k; [...n.children].forEach((b, i) => { b.setAttribute("aria-checked", keys[i] === k); b.tabIndex = keys[i] === k ? 0 : -1; }); };
    keys.forEach((k) => { const b = el("button", "", k); b.setAttribute("role", "radio"); b.setAttribute("aria-label", `${k}: ${items[k][0]}`); b.title = items[k][0]; b.onclick = () => { n.set(k); onpick?.(k, items[k][0]); }; n.append(b); });
    n.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const b = n.children[(keys.indexOf(n.value) + d + keys.length) % keys.length]; b.click(); b.focus(); };
    n.set(value); return n;
  }
  /* nc.pedal("Visitors", { max: 100, value: 46, format: (v) => v + " now", oninput: (v) => {} }) */
  function pedal(label, { min = 0, max = 100, step = 1, value = 0, format = String, oninput }) {
    const t = el("span"), i = el("input"), n = el("label", "nc-pedal", el("span", "", label, t), i);
    Object.assign(i, { type: "range", min, max, step, value }); i.oninput = () => { t.textContent = format(+i.value); oninput?.(+i.value); }; t.textContent = format(value); n.input = i; return n;
  }
  function start(onpress) { const b = el("button", "nc-start"); b.set = (on) => { b.textContent = on ? "STOP" : "START"; b.style.setProperty("--led", on ? "var(--green)" : "var(--amber)"); }; b.set(false); b.onclick = onpress; return b; }

  /* ---- rows for the centre screen ---- */
  const line = (label, value, unit = "") => { const d = el("dd", "", el("b", "", value)); if (unit) d.append(el("small", "", " " + unit)); return el("dl", "nc-line", el("dt", "", label), d); };
  const counters = (list, letter, level) => { const t = el("div", "nc-trips"), n = el("div", "nc-line", t); list.forEach(([k, v]) => t.append(el("div", "", el("i", "", k), v))); if (letter) { const g = el("span", "nc-gear", letter); g.style.color = LEVEL[level] || "#fff"; n.append(g); } return n; };
  const strength = (label, n, of = 6) => { const s = el("span", "nc-strength"); for (let i = 0; i < of; i++) { const b = el("i", i < n ? "on" : ""); b.style.height = 25 + i * 75 / Math.max(1, of - 1) + "%"; s.append(b); } return el("dl", "nc-line", el("dt", "", label), s, el("dd", "", el("b", "", n))); };
  const list = (items) => { const u = el("ul", "nc-list"); items.forEach(({ text, level, note, onclick }) => { const b = el(onclick ? "button" : "span", level ? "nc-dot" : "", text); if (level) b.style.setProperty("--c", LEVEL[level] || "var(--soft)"); if (onclick) b.onclick = onclick; const li = el("li", "", b); if (note !== undefined) li.append(el("span", "nc-k", note)); u.append(li); }); return u; };
  const check = (label, checked, onchange) => { const i = el("input"); i.type = "checkbox"; i.checked = checked; i.onchange = () => onchange(i.checked); return el("label", "nc-check", label, i); };
  const action = (text, run, main) => { const b = el("button", "nc-act" + (main ? " main" : ""), text); b.onclick = run; return b; };
  const about = (text) => el("p", "nc-about", text);
  /* nc.trend([{ name, values, max, format, red }]): one or two traces, newest at the right */
  function trend(traces, room = 60) {
    const s = document.createElementNS(NS, "svg"), H = 290 / traces.length; s.setAttribute("class", "nc-trend"); s.setAttribute("viewBox", "0 0 240 290");
    traces.forEach(({ name, values, max, format = num, red }, k) => {
      const y = H * k + (k ? 3 : 0), c = red ? "var(--red)" : "var(--glow)", h = H - 49, v = values.slice(-room);
      svg(s, "text", { x: 0, y: y + 18 }, name); svg(s, "text", { x: 240, y: y + 19, style: "fill:var(--ink);font-size:20px;font-weight:600;text-anchor:end" }, format(v.at(-1) ?? 0));
      [0, 0.5, 1].forEach((f) => svg(s, "line", { x1: 0, x2: 240, y1: y + 32 + h * f, y2: y + 32 + h * f, stroke: "#2b3035" }));
      const p = v.map((q, i) => `${((i + room - v.length) * 240 / (room - 1)).toFixed(1)},${(y + 32 + h - h * clamp(q / max)).toFixed(1)}`);
      if (p.length > 1) { svg(s, "path", { d: `M${p[0].split(",")[0]} ${y + 32 + h}L${p.join("L")}V${y + 32 + h}Z`, fill: c, opacity: 0.16 }); svg(s, "polyline", { points: p.join(" "), fill: "none", stroke: c, "stroke-width": 2.2 }); }
    });
    return s;
  }
  const lights = () => { const d = el("div", "nc-lights"), root = document.documentElement; for (const k of ["ice", "amber", "white"]) { const b = el("button", "", k[0].toUpperCase() + k.slice(1)); b.setAttribute("aria-pressed", (root.dataset.light || "ice") === k); b.onclick = () => { root.dataset.light = k; [...d.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); }; d.append(b); } return d; };

  /* ---- the whole cluster ---- */
  function cluster(host, cfg) {
    const g1 = svg(host, "svg"), g2 = svg(host, "svg"), box = [el("div", "nc-lamps l"), el("div", "nc-lamps r")], screen = el("div", "nc-screen"), title = el("button", "nc-page"), what = el("p", "nc-what");
    const arrow = (d, label) => { const b = el("button", "", picture("")); b.firstChild.setAttribute("viewBox", "0 0 30 28"); b.firstChild.innerHTML = `<path d="${d}"/>`; b.setAttribute("aria-label", label); return b; };
    const prev = arrow("M0 14 17 0v8h13v12H17v8z", "Page before"), next = arrow("M30 14 13 0v8H0v12h13v8z", "Next page"), bars = (cfg.bars || []).map(bar), centre = el("section", "nc-centre", el("div", "nc-nav", prev, el("h1", "", title), next), screen);
    if (bars.length) centre.append(el("div", "nc-bars", ...bars));
    centre.setAttribute("aria-label", "Centre screen"); title.title = "All pages"; what.setAttribute("role", "status"); box.forEach((b, i) => { b.setAttribute("role", "group"); b.setAttribute("aria-label", i ? "Lamps, right" : "Lamps, left"); });
    const frame = el("div", "nc-cluster nc-off", box[0], g1, centre, box[1], g2), floor = el("div", "nc-floor"); host.replaceChildren(frame, floor);
    const left = dial(g1, cfg.left), right = dial(g2, cfg.right); g1.classList.add("l"); g2.classList.add("r");
    const lamps = cfg.lamps.map((l, i) => { const b = lamp(l); b.onclick = () => { if (c.on) show(page === l ? home : l); }; box[i < Math.ceil(cfg.lamps.length / 2) ? 0 : 1].append(b); return { ...l, l, b }; });
    const side = Math.ceil(cfg.lamps.length / 2); if (side <= 5) box.forEach((b) => b.style.setProperty("--n", Math.max(4, side))); const urgent = (l) => !l.quiet && (l.level === "stop" || l.level === "warn" || !l.level);
    const ready = typeof ncApps === "undefined" ? [] : ncApps.list.filter((a) => cfg.apps === true || cfg.apps?.includes(a.name)).map((a) => { let n; return { name: a.name, make: () => [n ||= ncApps.mount(a)] }; });
    const pages = [...cfg.pages, { name: "Lamps lit", live: true, make: () => { const on = cfg.lamps.filter((l) => urgent(l) && l.on()); return on.length ? [list(on.slice(0, 7).map((l) => ({ text: l.name, level: l.level || "warn", onclick: () => show(l) })))] : [about("No warnings. Enjoy the drive.")]; } }, ...ready];
    pages.push({ name: "All pages", make: () => { const g = el("div", "nc-apps"); pages.slice(0, -1).forEach((p) => { const b = el("button", "", p.name); b.onclick = () => show(p); g.append(b); }); return [g]; } });
    let page = pages[0], home = page, was = null, timer, held = false, checking = false;
    const isLamp = () => cfg.lamps.includes(page);
    screen.addEventListener("pointerdown", () => { held = true; }); addEventListener("pointerup", () => { setTimeout(() => { held = false; }); }); addEventListener("pointercancel", () => { held = false; });

    function paint() {
      title.textContent = isLamp() ? "Lamp" : page.name;
      if (!isLamp()) { screen.replaceChildren(...page.make()); return; }
      const l = page, h = el("div", "nc-big", picture(l.icon), l.name), kids = [h, about(l.about())]; h.style.setProperty("--c", l.on() ? LEVEL[l.level || "warn"] : "var(--soft)");
      if (l.act && (l.on() || typeof l.act[0] === "function")) kids.push(action(typeof l.act[0] === "function" ? l.act[0]() : l.act[0], () => { l.act[1](); c.say(`${l.name}: done`); show(home); refresh(); }, true));
      kids.push(action("Back", () => show(home))); screen.replaceChildren(...kids);
    }
    /* show(page, lamp or page name). With brief, it goes back by itself after six seconds. */
    function show(p, brief) { if (typeof p === "string") p = pages.find((q) => q.name === p); clearTimeout(timer); if (!isLamp()) home = page; page = p; paint(); if (brief) timer = setTimeout(() => { if (page === p) show(home); }, 6000); }
    const turn = (d) => show(isLamp() ? home : pages[(pages.indexOf(page) + d + pages.length) % pages.length]);
    /* Call after the data changes: lamps, bars and live pages follow. */
    function refresh() {
      const lit = new Set(); lamps.forEach((q) => { const on = checking || (c.on && q.l.on()); if (on) lit.add(q.l); q.b.set(on); });
      if (checking) return;
      if (was && c.on) { const fresh = lamps.filter((q) => lit.has(q.l) && !was.has(q.l) && urgent(q.l)); fresh.forEach((q) => { q.b.classList.add("new"); setTimeout(() => q.b.classList.remove("new"), 3000); }); const red = fresh.find((q) => q.l.level === "stop"); if (red && !isLamp() && !screen.contains(document.activeElement)) show(red.l, true); }
      was = c.on ? lit : null; if (!c.on || held) return;
      if (isLamp()) screen.querySelector(".nc-about").textContent = page.about(); else if (page.live && !screen.contains(document.activeElement)) paint();
    }
    /* Start: every lamp lights and both needles sweep, so a dead lamp would be noticed. */
    async function power() {
      if (checking) return;
      c.on = !c.on; frame.classList.toggle("nc-off", !c.on); c.button.set(c.on);
      if (!c.on) { left.to(0); right.to(0); refresh(); c.say("Screen off. Press start."); cfg.onpower?.(false); return; }
      show(pages[0]); if (!still) { checking = true; c.say("Checking lamps and needles"); refresh(); left.to(left.max); right.to(right.max); await new Promise((r) => setTimeout(r, 850)); left.to(0); right.to(0); await new Promise((r) => setTimeout(r, 650)); checking = false; }
      c.say(cfg.hello || ""); cfg.onpower?.(true); refresh();
    }
    const c = { on: false, left, right, bars, pages, show, refresh, power, get ready() { return c.on && !checking; }, say(t) { what.textContent = t; } };
    c.button = start(power); floor.append(c.button, ...(cfg.controls || []), what);
    title.onclick = () => show("All pages"); prev.onclick = () => turn(-1); next.onclick = () => turn(1);
    addEventListener("keydown", (e) => { if (!c.on || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.("input, textarea, select")) return; if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); if (e.key === "Escape" && isLamp()) show(home); });
    power(); return c;
  }
  return { cluster, dial, lamp, bar, gears, pedal, start, line, counters, strength, list, check, action, about, trend, lights, icons: Object.keys(ICONS), clamp, num, el };
})();
