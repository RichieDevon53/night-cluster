/* Night Cluster: sixteen things a centre screen can hold. No dependencies. All data is made up: copy a screen and feed it your own.
   ncApps.mount(ncApps.list[0]) gives a node that fills any .screen box. It only animates while it is on the page. */
const ncApps = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, f) => a + (b - a) * f;
  const h = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const btn = (text, run, cls = "") => { const b = h("button", "nc-btn " + cls, text); b.type = "button"; b.onclick = run; return b; };
  const range = (label, min, max, value, run, step = 1) => { const i = h("input", "nc-range"); Object.assign(i, { type: "range", min, max, step, value }); i.setAttribute("aria-label", label); i.oninput = () => run(+i.value); return i; };
  const text = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  let P = {};
  const colours = () => { const s = getComputedStyle(document.documentElement); for (const k of ["glow", "edge", "ink", "soft", "off", "red", "amber", "green", "blue"]) P[k] = s.getPropertyValue("--" + k).trim(); };
  const live = new Set();
  let last = 0, seen = 0;
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (t - seen > 400) { seen = t; colours(); }
    for (const a of live) if (a.shown && a.node.isConnected) a.frame(dt, t / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* A canvas that fills the space left over and is redrawn at the size it has. */
  function canvas(label, draw) {
    const c = h("canvas", "nc-canvas"), g = c.getContext("2d");
    c.setAttribute("role", "img"); c.setAttribute("aria-label", label);
    c.paint = (dt, t) => {
      const W = c.clientWidth, H = c.clientHeight, D = Math.min(2, devicePixelRatio || 1);
      if (!W || !H) return;
      if (c.width !== Math.round(W * D) || c.height !== Math.round(H * D)) { c.width = Math.round(W * D); c.height = Math.round(H * D); }
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); draw(g, W, H, dt, t);
    };
    return c;
  }
  const put = (g, t, x, y, size, fill, align = "center", weight = 600) => { g.font = `${weight} ${size}px Barlow, sans-serif`; g.textAlign = align; g.fillStyle = fill; g.fillText(t, x, y); };
  const glow = (g, c, n, run) => { g.save(); g.shadowColor = c; g.shadowBlur = n; run(); g.restore(); };
  const line = (g, pts, c, w) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const title = (a, b) => { const big = h("strong", "nc-title", a), small = h("span", "nc-sub", b); return { node: h("div", "nc-head", big, small), set(x, y) { text(big, x); text(small, y); } }; };

  const APPS = [
    { name: "Radio", use: "Music, podcasts, channels", make() {
      const st = [[88.4, "Slow Tide", "Harbour lights"], [92.1, "Radio Orchard", "Bees, part two"], [97.7, "Night Bus FM", "Last stop, first song"], [103.2, "Copper Wire", "Hum in B flat"]];
      let f = 95, to = 97.7; const top = title("", "");
      const near = () => st.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a);
      const c = canvas("Radio dial and level bars", (g, W, H, dt, t) => {
        f += (to - f) * Math.min(1, dt * 4); const s = near(), clear = clamp(1 - Math.abs(s[0] - f) * 1.4), base = H - 74;
        for (let i = 0; i < 22; i++) { const x = i * W / 22, v = mix(Math.random() * 0.22, 0.18 + 0.8 * Math.abs(Math.sin(t * (1.5 + i % 5 * 0.45) + i * 1.7) * Math.cos(t * 0.9 + i * 0.6)), clear), n = Math.round(v * base / 7); for (let k = 0; k < n; k++) { g.fillStyle = k > base / 7 * 0.72 ? P.red : clear > 0.5 ? P.glow : P.soft; g.globalAlpha = 0.35 + 0.65 * k / Math.max(1, n); g.fillRect(x, base - k * 7 - 5, W / 22 - 3, 5); } }
        g.globalAlpha = 1;
        for (let v = Math.floor((f - 5) * 5) / 5; v < f + 5; v += 0.2) { const x = W / 2 + (v - f) * 26, whole = Math.abs(v - Math.round(v)) < 0.05, near = 1 - Math.abs(x - W / 2) / (W / 2); g.globalAlpha = clamp(near * 1.4); g.fillStyle = P.ink; g.fillRect(x, H - 50, whole ? 2 : 1, whole ? 20 : 11); if (whole && Math.round(v) % 2 === 0) put(g, String(Math.round(v)), x, H - 8, 16, P.soft); }
        g.globalAlpha = 1; st.forEach((q) => { const x = W / 2 + (q[0] - f) * 26; g.fillStyle = P.green; g.beginPath(); g.arc(x, H - 58, 3, 0, TAU); g.fill(); });
        glow(g, P.red, 10, () => { g.fillStyle = P.red; g.fillRect(W / 2 - 1, H - 66, 2.5, 44); });
        top.set(clear > 0.5 ? s[1] : "Between stations", `${f.toFixed(1)} MHz${clear > 0.5 ? ", " + s[2] : ""}`);
      });
      const r = range("Frequency", 87, 105, to, (v) => { to = v; }, 0.1), seek = (d) => { const l = st.map((s) => s[0]), n = d > 0 ? l.find((v) => v > to + 0.05) ?? l[0] : l.findLast((v) => v < to - 0.05) ?? l.at(-1); to = n; r.value = n; };
      return [[top.node, c, r, h("div", "nc-row", btn("Seek down", () => seek(-1)), btn("Seek up", () => seek(1)))], c.paint];
    } },
    { name: "Route", use: "Project steps, recipes, onboarding", make() {
      const legs = [[1, "Design review", 320], [0, "Write the copy", 480], [-1, "Print test", 260], [1, "Ship to the shop", 400]]; let i = 0, d = 320, bend = 0; const top = title("", "");
      const next = () => { i = (i + 1) % legs.length; d = legs[i][2]; };
      const c = canvas("Road ahead with the next turn", (g, W, H, dt, t) => {
        d -= dt * 26; if (d <= 0) next(); const dir = legs[i][0], close = clamp(1 - d / 220); bend += (dir * close - bend) * Math.min(1, dt * 3);
        const hz = H * 0.36, far = hz + (H - hz) / 6, sky = g.createLinearGradient(0, 0, 0, far); sky.addColorStop(0, "transparent"); sky.addColorStop(1, P.edge); g.globalAlpha = 0.5; g.fillStyle = sky; g.fillRect(0, 0, W, far); g.globalAlpha = 1; line(g, [[0, far], [W, far]], P.edge, 1);
        const at = (z) => { const k = 1 / (1 + z * 5), y = hz + (H - hz) * k; return [W / 2 + bend * z * z * W * 0.62, y, W * 0.62 * k]; };
        const L = [], R = []; for (let z = 0; z <= 1.001; z += 0.05) { const [x, y, w] = at(z); L.push([x - w, y]); R.unshift([x + w, y]); }
        g.beginPath(); [...L, ...R].forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = "#15191c"; g.fill(); glow(g, P.glow, 8, () => { line(g, L, P.glow, 2.5); line(g, R, P.glow, 2.5); });
        for (let k = 0; k < 9; k++) { const z = ((k / 9 - t * 0.16) % 1 + 1) % 1, a = at(z), b = at(Math.min(1, z + 0.045)); g.globalAlpha = 1 - z; line(g, [a, b], P.ink, Math.max(1, 7 * (1 - z))); } g.globalAlpha = 1;
        for (let k = 0; k < 3; k++) { const z = 0.2 + k * 0.12, [x, y, w] = at(z), s = w * 0.3, on = (t * 2.4 % 3 | 0) === k; g.globalAlpha = on ? 1 : 0.35; line(g, [[x - s, y + s * 0.4], [x + dir * s * 0.5, y - s * 0.2], [x + s, y + s * 0.4]], P.green, 5 * (1 - z)); } g.globalAlpha = 1;
        g.save(); g.translate(W / 2, 32); g.strokeStyle = P.ink; g.lineWidth = 8; g.lineJoin = "round"; g.beginPath(); if (dir) { g.moveTo(-dir * 14, 26); g.lineTo(-dir * 14, 0); g.lineTo(dir * 14, 0); g.stroke(); g.beginPath(); g.moveTo(dir * 11, -13); g.lineTo(dir * 28, 0); g.lineTo(dir * 11, 13); } else { g.moveTo(0, 26); g.lineTo(0, -8); g.stroke(); g.beginPath(); g.moveTo(-13, -6); g.lineTo(0, -24); g.lineTo(13, -6); } g.closePath(); g.fillStyle = P.ink; g.fill(); g.restore();
        top.set(legs[i][1], `${["Turn left", "Straight on", "Turn right"][dir + 1]} in ${Math.ceil(d / 10) * 10} m`);
      });
      const then = h("p", "nc-sub"); return [[top.node, c, h("div", "nc-row", btn("Done, next step", next))], c.paint];
    } },
    { name: "Parking", use: "Deadlines, budgets, stock limits", make() {
      let days = 6, z = 6; const top = title("", ""), say = (d) => d === 0 ? "Stop. It is due today" : d < 3 ? "Very close. Drop the extras" : d < 7 ? "Slow down and finish" : "Plenty of room";
      const c = canvas("Rear camera with the deadline as a wall", (g, W, H, dt, t) => {
        z += (days - z) * Math.min(1, dt * 5); const hz = H * 0.16, y = (n) => hz + (H - hz) / (1 + n * 0.3), w = (n) => W * 0.46 / (1 + n * 0.3);
        g.fillStyle = "#101315"; g.fillRect(0, hz, W, H - hz); for (let n = 0; n < 40; n += 1.5) line(g, [[0, y(n)], [W, y(n)]], "#1d2225", 1);
        const wy = y(z), k = 1 / (1 + z * 0.3), ww = W * 1.05 * k, wh = H * 0.62 * k; g.fillStyle = "#3a2523"; g.fillRect(W / 2 - ww / 2, wy - wh, ww, wh); g.save(); g.beginPath(); g.rect(W / 2 - ww / 2, wy - wh, ww, wh * 0.24); g.clip(); for (let s = -20; s < 40; s += 2) { g.fillStyle = P.amber; const q = ww / 14; g.beginPath(); g.moveTo(W / 2 + s * q, wy); g.lineTo(W / 2 + (s + 1) * q, wy); g.lineTo(W / 2 + (s + 1) * q + wh, wy - wh); g.lineTo(W / 2 + s * q + wh, wy - wh); g.fill(); } g.restore(); put(g, "DEADLINE", W / 2, wy - wh * 0.34, Math.max(9, 40 * k), P.ink);
        [[0.2, 2.4, P.red], [2.7, 6.5, P.amber], [7, 14, P.green]].forEach(([a, b, col]) => { const x = b < z ? 1 : 0.28; g.globalAlpha = x; glow(g, col, 7, () => { line(g, [[W / 2 - w(a), y(a)], [W / 2 - w(b), y(b)], [W / 2 + w(b), y(b)], [W / 2 + w(a), y(a)]], col, 3); }); }); g.globalAlpha = 1;
        const lit = days < 3 ? 4 : days < 7 ? 3 : days < 10 ? 2 : 1, beat = t * (days < 3 ? 6 : days < 7 ? 2.5 : 1) % 1 < 0.6; for (let s = 0; s < 4; s++) { g.fillStyle = s < lit && beat ? [P.green, P.green, P.amber, P.red][s] : P.off; g.fillRect(W / 2 - 58 + s * 30, 2, 26, 7); }
        top.set(`${days} day${days === 1 ? "" : "s"} left`, say(days));
      });
      return [[top.node, c, range("Days left", 0, 14, days, (v) => { days = v; })], c.paint];
    } },
    { name: "Night drive", use: "A game for loading and waiting", make() {
      let lane = 1, x = 1, cars = [], score = 0, best = 0, wait = 0, hit = 0, auto = true; const top = title("", "");
      const steer = (d) => { if (auto) { auto = false; score = 0; cars = []; } lane = clamp(lane + d, 0, 2); };
      const c = canvas("Three lane road. Left and right arrows steer.", (g, W, H, dt, t) => {
        const v = 0.42 + score * 0.004, L = W / 3, py = H - 46; hit = Math.max(0, hit - dt); if ((wait -= dt * v) < 0) { wait = 0.34; cars.push({ l: Math.random() * 3 | 0, y: -0.15, c: [P.amber, P.glow, P.soft][Math.random() * 3 | 0] }); }
        cars.forEach((k) => { k.y += dt * v; }); const gone = cars.filter((k) => k.y > 1.15).length; if (!hit) score += gone; cars = cars.filter((k) => k.y <= 1.15); best = Math.max(best, auto ? 0 : score);
        if (auto) { const bad = (l) => cars.some((k) => k.l === l && k.y > 0.25 && k.y < 0.98); if (bad(lane)) lane = [lane, 1, 0, 2].find((l) => Math.abs(l - lane) < 2 && !bad(l)) ?? lane; }
        x += (lane - x) * Math.min(1, dt * 12); const cx = (x + 0.5) * L;
        for (let l = 1; l < 3; l++) for (let k = -1; k < 8; k++) { g.fillStyle = "#3a4248"; g.fillRect(l * L - 1.5, ((k + t * v * 5.4) % 8) * H / 7 - 20, 3, 24); }
        const beam = g.createLinearGradient(0, py, 0, py - 130); beam.addColorStop(0, "rgb(255 244 205 / .34)"); beam.addColorStop(1, "rgb(255 244 205 / 0)"); g.fillStyle = beam; g.beginPath(); g.moveTo(cx - 12, py); g.lineTo(cx - 46, py - 130); g.lineTo(cx + 46, py - 130); g.lineTo(cx + 12, py); g.fill();
        const car = (px, y, col, me) => { g.fillStyle = col; g.beginPath(); g.roundRect(px - 14, y - 24, 28, 48, 8); g.fill(); g.fillStyle = "#0b0c0d"; g.fillRect(px - 10, y - (me ? 10 : 12), 20, 9); g.fillRect(px - 9, y + 9, 18, 6); g.fillStyle = P.red; glow(g, P.red, 8, () => { g.fillRect(px - 12, y + 21, 7, 3); g.fillRect(px + 5, y + 21, 7, 3); }); };
        cars.forEach((k) => { car((k.l + 0.5) * L, k.y * H, k.c); if (!hit && Math.abs(k.y * H - py) < 42 && Math.abs((k.l + 0.5) * L - cx) < 24) { hit = 1; score = 0; } });
        if (!hit || hit * 10 % 2 < 1) car(cx, py, P.ink, true); top.set(auto ? "Autopilot" : hit ? "Bump" : `${score} passed`, auto ? "Steer to take over" : `Best ${best}`);
      });
      c.tabIndex = 0; c.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); steer(d); } };
      return [[top.node, c, h("div", "nc-row", btn("Left", () => steer(-1)), btn("Right", () => steer(1)))], c.paint];
    } },
    { name: "Tyres", use: "Habits, teams, stock in four places", make() {
      const T = [["Sleep", 2.3], ["Walks", 1.5], ["Water", 2.1], ["Friends", 1.8]], top = title("", ""), box = h("div", "nc-tyres");
      box.innerHTML = '<svg viewBox="0 0 110 220" aria-hidden="true"><path d="M30 26Q55 6 80 26Q91 40 90 74V178Q90 204 74 210H36Q20 204 20 178V74Q19 40 30 26Z" fill="#14181a" stroke="var(--edge)" stroke-width="2"/><path d="M31 80Q55 64 79 80L73 102H37Z M36 168H74L80 190Q55 199 30 190Z" fill="#2a3238"/><path d="M37 108H73V162H37Z" fill="none" stroke="#2a3238" stroke-width="2"/><path d="M27 38l9-7M83 38l-9-7" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><path d="M27 202h12M83 202h-12" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/></svg>';
      const b = T.map((q) => { const n = h("button", "nc-tyre", h("b"), h("span", "", q[0])); n.type = "button"; n.onclick = () => { q[1] = Math.min(2.6, q[1] + 0.3); }; box.append(n); return n; });
      return [[top.node, box, h("p", "nc-sub nc-mid", "Press a tyre to pump it up")], (dt) => { T.forEach((q, i) => { q[1] = Math.max(0.6, q[1] - dt * 0.012); text(b[i].firstChild, q[1].toFixed(1)); b[i].dataset.s = q[1] < 1.4 ? "bad" : q[1] < 1.9 ? "low" : "ok"; b[i].setAttribute("aria-label", `${q[0]}, ${q[1].toFixed(1)} bar. Pump up`); }); const w = T.reduce((a, q) => q[1] < a[1] ? q : a); top.set(w[1] < 1.9 ? `Low on ${w[0].toLowerCase()}` : "All good", w[1] < 1.9 ? "It pulls you to one side" : "The week runs straight"); }];
    } },
    { name: "Climate", use: "Smart home, any one value to set", make() {
      const rooms = { Kitchen: [21, 19], Bedroom: [17, 18.4], Shed: [9, 12] }; let room = "Kitchen"; const top = title("", ""), tabs = h("div", "nc-row");
      const warm = (v) => `hsl(${mix(205, 8, clamp((v - 8) / 20))} 90% 62%)`;
      const c = canvas("Room temperature and air flow", (g, W, H, dt, t) => {
        const q = rooms[room]; q[1] += (q[0] - q[1]) * dt * 0.25; const cx = W / 2, cy = H * 0.6, r = Math.min(W * 0.4, H * 0.5), a0 = Math.PI * 0.8, span = Math.PI * 1.4, col = warm(q[0]);
        for (let i = 0; i <= 60; i++) { const f = i / 60, v = 6 + f * 24, a = a0 + span * f, on = v <= q[0], n = i % 10 === 0 ? 17 : 11; g.globalAlpha = on ? 1 : 0.25; line(g, [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * (r - n), cy + Math.sin(a) * (r - n)]], on ? warm(v) : P.soft, 2.6); } g.globalAlpha = 1;
        const a = a0 + span * clamp((q[1] - 6) / 24); glow(g, P.ink, 8, () => { g.fillStyle = P.ink; g.beginPath(); g.arc(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 4, 0, TAU); g.fill(); });
        put(g, `${q[0]}\u00b0`, cx + 6, cy + 12, 54, P.ink); put(g, `now ${q[1].toFixed(1)}\u00b0`, cx, cy + 36, 17, P.soft, "center", 500);
        const push = clamp(Math.abs(q[0] - q[1]) / 3, 0.12); for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 14; k++) pts.push([cx - 44 + i * 22 + Math.sin(t * 3 + k * 0.7 + i) * 4 * push, H - 2 - k * 2.4]); g.globalAlpha = push; line(g, pts, col, 2.5); } g.globalAlpha = 1;
        top.set(room, Math.abs(q[0] - q[1]) < 0.3 ? "Just right" : q[0] > q[1] ? "Warming up" : "Cooling down");
      });
      const r = range("Temperature", 6, 30, 21, (v) => { rooms[room][0] = v; });
      Object.keys(rooms).forEach((k) => { const b = btn(k, () => { room = k; r.value = rooms[k][0]; [...tabs.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); }); b.setAttribute("aria-pressed", k === room); tabs.append(b); });
      return [[top.node, c, r, tabs], c.paint];
    } },
    { name: "Rain", use: "Notices that pile up on the glass", make() {
      let drops = [], arm = -1, wait = 0; const top = title("", ""), lights = Array.from({ length: 16 }, (_, i) => [i * 37 % 100 / 100, 0.25 + i * 53 % 60 / 100, 10 + i * 17 % 20, i % 4]);
      const c = canvas("Rain on a windscreen", (g, W, H, dt, t) => {
        lights.forEach(([x, y, r, k], i) => { g.globalAlpha = 0.2 + 0.08 * Math.sin(t + i); g.fillStyle = [P.amber, P.red, P.glow, P.green][k]; g.beginPath(); g.arc(((x - t * 0.008 * (1 + k)) % 1 + 1) % 1 * (W + 60) - 30, y * H, r, 0, TAU); g.fill(); }); g.globalAlpha = 1;
        if ((wait -= dt) < 0 && drops.length < 99) { wait = 0.16 + Math.random() * 0.3; drops.push({ x: Math.random() * W, y: Math.random() * H * 0.9, r: 2 + Math.random() * 5, v: 0 }); }
        const px = W / 2, py = H + 24, R = Math.hypot(W / 2, H); if (arm >= 0) { arm += dt * 1.7; if (arm > 2) arm = -1; }
        const f = arm < 0 ? 0 : arm < 1 ? arm : 2 - arm, a = Math.PI + 0.1 + (Math.PI - 0.2) * (0.5 - 0.5 * Math.cos(f * Math.PI));
        if (arm >= 0) drops = drops.filter((d) => { let q = Math.atan2(d.y - py, d.x - px); if (q < 0) q += TAU; return arm < 1 ? q > a : false; });
        drops.forEach((d) => { if (d.r > 5) { d.v += dt * 9; d.y += d.v * dt * 6; } const q = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.4, 0, d.x, d.y, d.r); q.addColorStop(0, "#fff"); q.addColorStop(0.35, "rgb(190 220 235 / .5)"); q.addColorStop(1, "rgb(120 150 170 / .16)"); g.fillStyle = q; g.beginPath(); g.ellipse(d.x, d.y, d.r * 0.86, d.r * (1 + Math.min(0.6, d.v * 0.1)), 0, 0, TAU); g.fill(); }); drops = drops.filter((d) => d.y < H + 8);
        g.lineCap = "round"; line(g, [[px, py], [px + Math.cos(a) * R * 0.94, py + Math.sin(a) * R * 0.94]], "#050607", 7); line(g, [[px + Math.cos(a) * 40, py + Math.sin(a) * 40], [px + Math.cos(a) * R * 0.94, py + Math.sin(a) * R * 0.94]], "#59636b", 2); g.lineCap = "butt";
        top.set(drops.length ? `${drops.length} unread` : "All clear", drops.length > 40 ? "Hard to see the road" : "Each drop is a notice");
      });
      return [[top.node, c, h("div", "nc-row", btn("Wipe", () => { if (arm < 0) arm = 0; }, "main"))], c.paint];
    } },
    { name: "Call", use: "Calls, voice notes, support queue", make() {
      let state = "ring", since = 0; const top = title("Aunt Rosalind", ""), row = h("div", "nc-row");
      const set = (s) => { state = s; since = 0; row.replaceChildren(...({ ring: [btn("Decline", () => set("off"), "red"), btn("Answer", () => set("on"), "green")], on: [btn("Hang up", () => set("off"), "red")], off: [btn("Call back", () => set("on"), "green")] })[s]); };
      const c = canvas("Caller and voice", (g, W, H, dt, t) => {
        since += dt; const cx = W / 2, cy = H * 0.44, r = 40, on = state === "on";
        if (state === "ring") for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1; g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = P.green; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, r + f * 48, 0, TAU); g.stroke(); } g.globalAlpha = 1;
        if (on) for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, talk = Math.max(0, Math.sin(t * 0.8)) * 0.9 + 0.1, n = 5 + 26 * talk * Math.abs(Math.sin(i * 0.9 + t * 7) * Math.sin(i * 0.37 - t * 4)); line(g, [[cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7)], [cx + Math.cos(a) * (r + 7 + n), cy + Math.sin(a) * (r + 7 + n)]], P.glow, 2.4); }
        g.fillStyle = state === "off" ? P.off : P.edge; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); put(g, "AR", cx, cy + 12, 34, P.ink);
        const s = Math.floor(since); top.set("Aunt Rosalind", state === "ring" ? "is calling" : on ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}, she has a lot to say` : "Call ended");
      }); set("ring"); return [[top.node, c, row], c.paint];
    } },
    { name: "Laps", use: "Focus timer, workouts, time sheets", make() {
      let run = true, s = 83.4, laps = [31.2, 27.9]; const big = h("strong", "nc-clock"), list = h("ol", "nc-laps"), go = btn("Pause", () => { run = !run; text(go, run ? "Pause" : "Go on"); });
      const show = (v) => `${Math.floor(v / 60)}:${(v % 60).toFixed(1).padStart(4, "0")}`, sum = () => laps.reduce((a, b) => a + b, 0);
      const c = canvas("Lap ring", (g, W, H, dt) => {
        if (run) s += dt; const now = s - sum(), best = Math.min(...laps, 30), cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - 8, f = now / best; g.lineWidth = 9; g.strokeStyle = P.off; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        glow(g, f > 1 ? P.red : P.green, 10, () => { g.strokeStyle = f > 1 ? P.red : P.green; g.beginPath(); g.arc(cx, cy, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, f)); g.stroke(); }); put(g, now.toFixed(1), cx, cy + 10, 40, P.ink); put(g, f > 1 ? "behind best" : "ahead of best", cx, cy + 32, 15, P.soft, "center", 500); text(big, show(s));
      });
      const draw = () => { const best = Math.min(...laps); list.replaceChildren(...laps.map((v, i) => h("li", v === best ? "best" : "", h("span", "", `Lap ${i + 1}`), h("b", "", v.toFixed(1)))).slice(-3).reverse()); }; draw();
      return [[h("div", "nc-head", big), c, list, h("div", "nc-row", go, btn("Lap", () => { laps.push(s - sum()); draw(); }, "main"))], c.paint];
    } },
    { name: "Agent", use: "AI at work, with you holding the brake", make() {
      const steps = ["Read the brief", "Found 214 customers", "Wrote three drafts", "Checked the names"]; let n = 0, t0 = 0, asked = false; const top = title("", ""), list = h("ul", "nc-steps"), foot = h("div", "nc-foot");
      const add = (t, k) => { list.append(h("li", k || "", t)); while (list.children.length > 6) list.firstChild.remove(); }, reset = () => { n = 0; t0 = 0; asked = false; list.replaceChildren(); foot.replaceChildren(); };
      const end = (t, k) => { add(t, k); foot.replaceChildren(btn("Run again", reset)); };
      return [[top.node, list, foot], (dt) => {
        t0 += dt; if (n < steps.length && t0 > 1.1) { t0 = 0; add(steps[n++]); }
        if (n === steps.length && !asked && t0 > 0.7) { asked = true; foot.replaceChildren(h("p", "", "Send the first draft to 214 people?"), h("div", "nc-row", btn("Not yet", () => end("Stopped before sending", "stop")), btn("Send", () => end("Sent to 214 people"), "main"))); }
        const wait = asked && foot.firstChild?.tagName === "P"; top.set(wait ? "Needs you" : asked ? "Finished" : "Working", wait ? "It cannot be undone" : asked ? "Nothing is running" : "You can take over at any time"); top.node.dataset.s = wait ? "ask" : asked ? "" : "busy";
      }];
    } },
    { name: "Balance", use: "Workload, mood, risk against gain", make() {
      let x = 0.3, y = -0.2, tx = null, ty = 0, trail = []; const top = title("", "");
      const c = canvas("Two way balance. Point or use arrows to move the dot.", (g, W, H, dt, t) => {
        const cx = W / 2, cy = H / 2, r = Math.min(W, H) / 2 - 16, gx = tx ?? Math.sin(t * 0.7) * 0.62, gy = tx === null ? Math.cos(t * 0.53) * 0.5 : ty; x += (gx - x) * Math.min(1, dt * 5); y += (gy - y) * Math.min(1, dt * 5); trail.push([x, y]); if (trail.length > 70) trail.shift();
        [1, 0.66, 0.33].forEach((k) => { g.strokeStyle = k === 1 ? P.edge : "#2b3035"; g.lineWidth = k === 1 ? 2 : 1.2; g.beginPath(); g.arc(cx, cy, r * k, 0, TAU); g.stroke(); }); line(g, [[cx - r, cy], [cx + r, cy]], "#2b3035", 1); line(g, [[cx, cy - r], [cx, cy + r]], "#2b3035", 1);
        [["Work", 0, -1], ["Rest", 0, 1], ["Alone", -1, 0], ["People", 1, 0]].forEach(([n, a, b]) => { g.save(); g.fillStyle = "#060708"; g.font = "600 15px Barlow, sans-serif"; const w = g.measureText(n).width + 10, px = cx + a * (r - 14), py = cy + b * r; g.fillRect(px - w / 2, py - 10, w, 20); g.restore(); put(g, n, px, py + 5, 15, P.soft); });
        const far = Math.hypot(x, y), col = far > 0.75 ? P.red : far > 0.45 ? P.amber : P.green; trail.forEach(([a, b], i) => { g.globalAlpha = i / trail.length * 0.5; g.fillStyle = col; g.beginPath(); g.arc(cx + a * r, cy + b * r, 1 + i / trail.length * 6, 0, TAU); g.fill(); }); g.globalAlpha = 1; glow(g, col, 14, () => { g.fillStyle = col; g.beginPath(); g.arc(cx + x * r, cy + y * r, 9, 0, TAU); g.fill(); });
        const side = Math.abs(x) > Math.abs(y) ? x > 0 ? "people" : "time alone" : y < 0 ? "work" : "rest"; top.set(far < 0.45 ? "In balance" : `Too much ${side}`, `${(far * 1.2).toFixed(1)} g`);
      });
      const to = (e) => { const b = c.getBoundingClientRect(), r = Math.min(b.width, b.height) / 2 - 16; tx = (e.clientX - b.left - b.width / 2) / r; ty = (e.clientY - b.top - b.height / 2) / r; const k = Math.hypot(tx, ty); if (k > 1) { tx /= k; ty /= k; } };
      c.onpointermove = to; c.onpointerdown = to; c.onpointerleave = () => { if (document.activeElement !== c) tx = null; }; c.tabIndex = 0; c.onblur = () => { tx = null; };
      c.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); tx = clamp((tx ?? x) + d[0] * 0.15, -0.95, 0.95); ty = clamp((tx === null ? y : ty) + d[1] * 0.15, -0.95, 0.95); } };
      return [[top.node, c], c.paint];
    } },
    { name: "Garden", use: "Savings, streaks, anything that grows", make() {
      let n = 19, grow = 19; const top = title("", ""), rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
      const c = canvas("A tree that grows with every good day", (g, W, H, dt, t) => {
        grow += (n - grow) * dt * 1.6; const G = clamp(grow / 24, 0.05), ground = H - 14; let id = 0; g.lineCap = "round";
        const branch = (x, y, a, len, w, d) => { const k = ++id, part = clamp(G * 7 - (6 - d)); if (part <= 0) return; const s = a + Math.sin(t * 1.1 + d + k * 0.3) * 0.014 * (7 - d), x2 = x + Math.cos(s) * len * part, y2 = y + Math.sin(s) * len * part; line(g, [[x, y], [x2, y2]], d > 3 ? "#8a6a4a" : "#6f8a4a", w * (0.4 + G * 0.6)); if (part > 0.3 && (d <= 2 || G * 7 - (7 - d) < 0.5)) for (let q = 0; q < (d > 2 ? 3 : 1); q++) { g.fillStyle = rnd(k) > 0.86 && G > 0.75 ? P.red : P.green; g.globalAlpha = 0.45 + rnd(k) * 0.5; g.beginPath(); g.ellipse(x2 + (q - (d > 2 ? 1 : 0)) * 6, y2 - (q % 2) * 4, 6 * part, 3.6 * part, s + rnd(k + q) * 2, 0, TAU); g.fill(); g.globalAlpha = 1; } if (!d) return; branch(x2, y2, a - 0.32 - rnd(k) * 0.22, len * 0.77, w * 0.68, d - 1); branch(x2, y2, a + 0.3 + rnd(k + 9) * 0.22, len * 0.77, w * 0.68, d - 1); };
        branch(W / 2, ground, -Math.PI / 2, H * 0.245 * (0.5 + G * 0.5), 11, 6); g.lineCap = "butt"; line(g, [[20, ground], [W - 20, ground]], P.edge, 2); for (let i = 0; i < 24; i++) line(g, [[24 + i * (W - 48) / 23, ground], [26 + i * (W - 48) / 23 + Math.sin(t + i) * 1.5, ground - 3 - rnd(i) * 7]], P.green, 1.5);
        top.set(`${n} good day${n === 1 ? "" : "s"}`, n >= 24 ? "It bears fruit now" : `${24 - n} more until it bears fruit`);
      });
      return [[top.node, c, h("div", "nc-row", btn("Start over", () => { n = 1; }), btn("Good day", () => { n = Math.min(24, n + 1); }, "main"))], c.paint];
    } },
    { name: "Power", use: "Energy, money or data moving between places", make() {
      let hour = 13, batt = 0.55, phase = 0; const top = title("", "");
      const c = canvas("Power between sun, house, battery and street", (g, W, H, dt, t) => {
        const sun = Math.max(0, Math.sin((hour - 6) / 12 * Math.PI)) * 5.2, use = 1.1 + (hour > 17 && hour < 23 ? 1.9 : 0.4), spare = sun - use, toBatt = spare > 0 ? batt < 0.99 ? Math.min(spare, 3) : 0 : batt > 0.05 ? Math.max(spare, -3) : 0, street = spare - toBatt; batt = clamp(batt + toBatt * dt * 0.015); phase = (phase + dt * 0.55) % 1;
        const N = { s: [W / 2, 34], h: [W / 2, H / 2 + 6], b: [44, H - 40], g: [W - 44, H - 40] }, flow = (a, b, kw, col) => { const on = Math.abs(kw) > 0.05, [p, q] = kw >= 0 ? [a, b] : [b, a]; line(g, [a, b], on ? col : P.off, 2); if (on) glow(g, col, 9, () => { for (let i = 0; i < 4; i++) { const f = (phase + i / 4) % 1; g.fillStyle = col; g.beginPath(); g.arc(mix(p[0], q[0], f), mix(p[1], q[1], f), 2.5 + Math.min(3, Math.abs(kw)), 0, TAU); g.fill(); } }); };
        flow(N.s, N.h, sun, P.amber); flow(N.h, N.b, toBatt, P.green); flow(N.h, N.g, street, P.blue);
        const node = ([x, y], name, v, col, f) => { g.fillStyle = "#0a0c0d"; g.beginPath(); g.arc(x, y, 31, 0, TAU); g.fill(); g.strokeStyle = P.off; g.lineWidth = 4; g.stroke(); g.strokeStyle = col; g.beginPath(); g.arc(x, y, 31, -TAU / 4, -TAU / 4 + TAU * clamp(f)); g.stroke(); put(g, v, x, y + 2, 19, P.ink); put(g, name, x, y + 17, 13, P.soft, "center", 500); };
        node(N.s, "Sun", sun.toFixed(1), P.amber, sun / 5.2); node(N.h, "House", use.toFixed(1), P.ink, use / 4); node(N.b, "Battery", Math.round(batt * 100) + "%", P.green, batt); node(N.g, "Street", Math.abs(street).toFixed(1), P.blue, Math.abs(street) / 4);
        top.set(`${String(hour).padStart(2, "0")}:00`, street > 0.05 ? "Selling to the street" : street < -0.05 ? "Buying from the street" : toBatt > 0 ? "Filling the battery" : "Running on the battery");
      });
      return [[top.node, c, range("Hour of the day", 0, 23, hour, (v) => { hour = v; })], c.paint];
    } },
    { name: "Night camera", use: "Security, faults in a crowd of data", make() {
      let hot = false; const w = 72, H0 = 66, low = document.createElement("canvas"), lg = low.getContext("2d"), top = title("", ""); low.width = w; low.height = H0; const im = lg.createImageData(w, H0);
      const ramp = (v) => { if (hot) return [v * 235, v * 245, v * 250]; const s = [[4, 4, 18], [58, 14, 92], [170, 34, 88], [240, 110, 34], [255, 216, 90], [255, 255, 235]], p = clamp(v) * 4.999, i = p | 0, f = p - i; return s[i].map((q, k) => mix(q, s[i + 1][k], f)); };
      const blob = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.4);
      const c = canvas("Heat camera", (g, W, H, dt, t) => {
        const px = (t * 5) % (w + 24) - 12, cx = w - (t * 8.5) % (w + 30) + 12, st = Math.sin(t * 7) * 2.4, run = Math.sin(t * 13) * 2;
        for (let y = 0; y < H0; y++) for (let x = 0; x < w; x++) {
          let v = 0.1 + (y > 34 ? 0.13 + (y - 34) * 0.0022 : 0.02) + Math.random() * 0.05 + (x > 52 && x < 66 && y > 8 && y < 36 ? 0.09 + ((x - 54) % 5 < 2 && (y - 12) % 7 < 3 ? 0.17 : 0) : 0);
          v += blob(x, y, px, 20, 2.8, 3.2) * 0.95 + blob(x, y, px, 30, 3.8, 7.5) * 0.8 + blob(x, y, px - st, 43, 1.8, 6.5) * 0.6 + blob(x, y, px + st, 43, 1.8, 6.5) * 0.6;
          v += blob(x, y, cx, 53, 5.2, 2.7) * 0.85 + blob(x, y, cx - 6, 50, 2.3, 2.3) * 0.95 + blob(x, y, cx - 4 + run, 57, 1, 3) * 0.55 + blob(x, y, cx + 4 - run, 57, 1, 3) * 0.55 + blob(x, y, cx + 7, 48, 1, 4) * 0.5;
          const [r, q, b] = ramp(v), k = (y * w + x) * 4; im.data[k] = r; im.data[k + 1] = q; im.data[k + 2] = b; im.data[k + 3] = 255;
        }
        lg.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, W, H); const sx = W / w, sy = H / H0;
        const mark = (x, y, a, b, name, col) => { if (x + a / 2 < 1 || x + a / 2 > w - 1) return 0; const q = [x * sx, y * sy, a * sx, b * sy], L = 9; [[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]].forEach(([i, j, dx, dy]) => line(g, [[q[0] + i * q[2] + dx * L, q[1] + j * q[3]], [q[0] + i * q[2], q[1] + j * q[3]], [q[0] + i * q[2], q[1] + j * q[3] + dy * L]], col, 2.5)); g.font = "600 14px Barlow, sans-serif"; const tw = g.measureText(name).width + 8, tx = clamp(q[0], 0, W - tw); g.fillStyle = col; g.fillRect(tx, q[1] - 19, tw, 17); put(g, name, tx + 4, q[1] - 6, 14, "#0b0c0d", "left"); return 1; };
        const a = mark(px - 6, 14, 12, 37, "Person 14 m", P.amber), b = mark(cx - 9, 43, 18, 18, "Cat 6 m", P.green); top.set(a ? "Someone is there" : b ? "Only the cat" : "Nobody there", a ? "Walking past the shed" : "Back garden");
      });
      const b = btn("White is hot", () => { hot = !hot; text(b, hot ? "In colour" : "White is hot"); }); return [[top.node, c, h("div", "nc-row", b)], c.paint];
    } },
    { name: "Compass", use: "Places, goals, where a team is heading", make() {
      let to = 214, a = 150; const places = [["Home", 214], ["Work", 48], ["Sea", 300], ["Ruth", 130]], top = title("", ""), diff = (p, q) => ((p - q + 540) % 360) - 180, stars = Array.from({ length: 46 }, (_, i) => [i * 97 % 360, (i * 61 % 100) / 100, 0.6 + i % 3 * 0.5]);
      const c = canvas("Compass band under a night sky", (g, W, H, dt, t) => {
        a = (a + diff(to, a) * Math.min(1, dt * 3) + 360) % 360; const X = (d) => W / 2 + Math.sin(d * Math.PI / 180) * W * 0.62, base = H - 58;
        stars.forEach(([s, y, r], i) => { const d = diff(s, a); if (Math.abs(d) > 60) return; g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2 + i); g.fillStyle = P.ink; g.beginPath(); g.arc(X(d), 6 + y * (base - 60), r, 0, TAU); g.fill(); }); g.globalAlpha = 1;
        const md = diff(250, a); if (Math.abs(md) < 80) { const mx = X(md); g.fillStyle = "#f3ecd2"; glow(g, "#f3ecd2", 18, () => { g.beginPath(); g.arc(mx, 40, 17, 0, TAU); g.fill(); }); g.fillStyle = "#060708"; g.beginPath(); g.arc(mx + 9, 36, 15, 0, TAU); g.fill(); }
        g.beginPath(); g.moveTo(0, base); for (let x = 0; x <= W; x += 4) { const q = a + (x - W / 2) * 0.32; g.lineTo(x, base - 14 - 13 * Math.sin(q * 0.07) - 8 * Math.sin(q * 0.19 + 1) - 4 * Math.sin(q * 0.5)); } g.lineTo(W, base); g.fillStyle = "#1a2126"; g.fill();
        places.forEach(([n, d]) => { const q = diff(d, a); if (Math.abs(q) > 52) return; const x = X(q), on = Math.abs(q) < 6; line(g, [[x, base], [x, base - 52]], on ? P.green : P.soft, 1.5); put(g, n, x, base - 58, 16, on ? P.green : P.ink); });
        for (let d = Math.ceil((a - 80) / 5) * 5; d < a + 80; d += 5) { const q = d - a, x = X(q), k = Math.cos(q * Math.PI / 180), v = (d + 360) % 360, m = v % 45 === 0; g.globalAlpha = clamp(k * 1.3 - 0.2); g.fillStyle = P.ink; g.fillRect(x, base + 4, m ? 2.5 : 1, m ? 16 : v % 15 ? 7 : 11); if (m) put(g, ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][v / 45], x, base + 42, v % 90 ? 17 : 25, v === 0 ? P.red : P.ink); } g.globalAlpha = 1;
        g.fillStyle = P.red; g.beginPath(); g.moveTo(W / 2 - 7, base - 4); g.lineTo(W / 2 + 7, base - 4); g.lineTo(W / 2, base + 7); g.fill(); const hit = places.find(([, d]) => Math.abs(diff(d, a)) < 6); top.set(`${Math.round(a) % 360}\u00b0`, hit ? `Straight to ${hit[0]}` : "Pick a place, or turn");
      });
      const r = range("Heading", 0, 359, to, (v) => { to = v; }); return [[top.node, c, r, h("div", "nc-row", ...places.slice(0, 3).map(([n, d]) => btn(n, () => { to = d; r.value = d; })))], c.paint];
    } },
    { name: "Co-driver", use: "A mascot that shows how things are going", make() {
      let mood = 0.6, blink = 0, mx = 0, my = 0, pat = 0; const top = title("", ""), M = ["..a.........a...", ".aba.......aba..", ".abba.....abba..", ".aaaaaaaaaaaaa..", "aaaaaaaaaaaaaaa.", "aaaaaaaaaaaaaaa.", "aaaaaaaaaaaaaaa.", "aaaaaaaaaaaaaaa.", "aaaaaacccaaaaaa.", "aaaaacccccaaaaa.", ".aaaacccccaaaa..", "..aaaaaaaaaaa..."];
      const c = canvas("A cat sits beside you", (g, W, H, dt, t) => {
        mood = Math.max(0, mood - dt * 0.02); pat = Math.max(0, pat - dt); blink = t % 3.4 < 0.14 ? 1 : 0; const u = Math.floor(Math.min(W / 17, H / 15)), ox = Math.round((W - 15 * u) / 2), sleep = mood < 0.2 && !pat, oy = Math.round((H - 13 * u) / 2 + (sleep ? Math.sin(t * 1.4) * 2 + 5 : pat ? Math.abs(Math.sin(t * 12)) * -7 : Math.sin(t * 2.2) * 1.5)), col = { a: P.amber, b: "#ff9f9a", c: "#fff1d6" }, q = (x, y, w, k, f) => { g.fillStyle = f; g.fillRect(ox + x * u, oy + y * u, w * u, k * u); };
        glow(g, P.amber, 16, () => M.forEach((r, y) => [...r].forEach((k, x) => { if (k !== "." ) q(x, y, 1.03, 1.03, col[k]); }))); M.forEach((r, y) => [...r].forEach((k, x) => { if (k !== ".") q(x, y, 1.03, 1.03, col[k]); })); [[6, 3], [8, 3], [0, 7], [14, 7], [1, 9], [13, 9]].forEach(([x, y]) => q(x, y, 1, 1, "#c97a14"));
        const dx = Math.round(mx), dy = Math.round(my); if (sleep || blink || pat) { [3, 9].forEach((x) => { q(x, 6.4, 3, 0.6, "#17120a"); if (pat) { q(x, 6.4, 0.8, 1.1, "#17120a"); q(x + 2.2, 6.4, 0.8, 1.1, "#17120a"); } }); } else [3, 9].forEach((x) => { q(x, 5, 3, 3, "#fff"); q(x + 1 + dx * 0.9, 5.6 + dy * 0.8, 1.2, 1.8, "#17120a"); });
        q(6.9, 8.2, 1.3, 0.8, "#e2574c"); q(6.1, 9.8, 1, 0.5, "#17120a"); q(8, 9.8, 1, 0.5, "#17120a"); if (sleep) [0, 1, 2].forEach((i) => { const f = (t * 0.4 + i / 3) % 1; g.globalAlpha = 1 - f; put(g, "z", W - 48 + f * 24, 60 - f * 44, 16 + i * 5, P.ink); }); g.globalAlpha = 1;
        top.set(pat ? "Prrrr" : sleep ? "Fast asleep" : mood > 0.75 ? "Best trip ever" : mood > 0.4 ? "Eyes on the road" : "Are we there yet?", sleep ? "Wake him with a pat" : `Mood ${Math.round(mood * 100)}%`);
      });
      const look = (e) => { const b = c.getBoundingClientRect(); if (!b.width) return; mx = clamp((e.clientX - b.left - b.width / 2) / 90, -1, 1); my = clamp((e.clientY - b.top - b.height / 2) / 90, -1, 1); }; addEventListener("pointermove", look);
      return [[top.node, c, h("div", "nc-row", btn("Tell him to nap", () => { mood = 0.1; }), btn("Pat", () => { mood = Math.min(1, mood + 0.2); pat = 1.1; }, "main"))], c.paint];
    } },
  ];

  function mount(app) {
    const [kids, frame] = app.make(), node = h("div", "nc-app", ...kids);
    node.setAttribute("role", "group"); node.setAttribute("aria-label", app.name);
    if (!P.glow) colours();
    const a = { node, frame, shown: true };
    live.add(a);
    new IntersectionObserver((e) => { a.shown = e.at(-1).isIntersecting; }).observe(node);
    return node;
  }
  return { list: APPS, mount };
})();
