/**
 * ai-report-kit | figures/hairline_pack.js
 * 100% Offline Isometric Hairline Figure Registry (10 Figures)
 * Namespace: window.AIReportFigures = { mount(container, kind, opts), isValid(kind), list() }
 * Figures: hub, exploded, pipeline, loop, matrix, funnel, bridge, tree, vault, scale
 *
 * Rules preserved:
 * - 5:4 viewBox (400x320), 2:1 isometric projection Cam(45, 0.5, S)
 * - 100% opaque plate occlusion (fill: var(--hairline-plate), dimmed via stroke only)
 * - Floor guides/rails drawn strictly behind solid plates
 * - Bidirectional sync: mount() returns { setFocus(idx), reset() }; opts.onSelect(idx) on click
 * - 700ms ease-out tween (EASE_LIFT) with prefers-reduced-motion instant fallback
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const r2 = (n) => Math.round(n * 100) / 100;
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeLift = (t) => (t <= 0 ? 0 : (t >= 1 ? 1 : 1 - (1 - t) ** 3 * (1 - 0.28 * t)));
  const reducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const Cam = (azDeg, k, S) => {
    const a = (azDeg * Math.PI) / 180;
    return { ca: Math.cos(a), sa: Math.sin(a), k, S, ox: 200, oy: 160 };
  };
  const rawProj = (C, x, y, z) => [(x * C.ca - y * C.sa) * C.S, ((x * C.sa + y * C.ca) * C.k - z) * C.S];
  const fit = (C, pts, cx, cy) => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(([x, y, z]) => {
      const [sx, sy] = rawProj(C, x, y, z);
      minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
    });
    C.ox = cx - (minX + maxX) / 2;
    C.oy = cy - (minY + maxY) / 2;
  };
  const proj = (C) => (x, y, z) => { const [sx, sy] = rawProj(C, x, y, z); return [r2(C.ox + sx), r2(C.oy + sy)]; };
  const unproj = (C, sx, sy, z) => {
    const px = (sx - C.ox) / C.S;
    const py = ((sy - C.oy) / C.S + z) / C.k;
    return [px * C.ca + py * C.sa, -px * C.sa + py * C.ca];
  };
  const facing = (C) => (s) => s.nu * C.sa + s.nv * C.ca > 0;
  const rrect = (u0, v0, u1, v1, r, n = 5) => {
    const rad = Math.max(0.1, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
    const corners = [
      [u1 - rad, v0 + rad, -Math.PI / 2, 0],
      [u1 - rad, v1 - rad, 0, Math.PI / 2],
      [u0 + rad, v1 - rad, Math.PI / 2, Math.PI],
      [u0 + rad, v0 + rad, Math.PI, Math.PI * 1.5]
    ];
    const out = [];
    corners.forEach(([cx, cy, a0, a1]) => {
      for (let i = 0; i <= n; i++) {
        const a = lerp(a0, a1, i / n), nu = Math.cos(a), nv = Math.sin(a);
        out.push({ u: cx + rad * nu, v: cy + rad * nv, nu, nv });
      }
    });
    return out;
  };
  const rings = (x0, y0, x1, y1, r, b) => [
    rrect(x0, y0, x1, y1, r, 5),
    rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.2, r - b), 5)
  ];
  const ringAt = (P, ring, z) => ring.map((s) => P(s.u, s.v, z));
  const hull = (pts) => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length <= 2) return p;
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const pt of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], pt) <= 0) lo.pop(); lo.push(pt); }
    for (let i = p.length - 1; i >= 0; i--) { const pt = p[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], pt) <= 0) hi.pop(); hi.push(pt); }
    lo.pop(); hi.pop();
    return lo.concat(hi);
  };
  const run = (ring, keep) => {
    const flags = ring.map(keep), n = ring.length;
    let start = -1;
    for (let i = 0; i < n; i++) if (flags[i] && !flags[(i - 1 + n) % n]) { start = i; break; }
    if (start < 0) return ring.filter(keep);
    const out = [];
    for (let k = 0; k < n; k++) { const idx = (start + k) % n; if (!flags[idx]) break; out.push(ring[idx]); }
    return out;
  };
  const poly = (pts) => (pts.length ? "M" + pts.map((p) => `${p[0]},${p[1]}`).join("L") + "Z" : "");
  const open = (pts) => (pts.length ? "M" + pts.map((p) => `${p[0]},${p[1]}`).join("L") : "");
  const seg = (a, b) => `M${a[0]},${a[1]}L${b[0]},${b[1]}`;
  const prism = (P, front, ring, inner, z0, z1) => ({
    sil: poly(hull(ringAt(P, ring, z0).concat(ringAt(P, ring, z1)))),
    crease: open(ringAt(P, run(inner, front), z1))
  });
  const mk = (tag, attrs, parent) => {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (parent) parent.appendChild(el);
    return el;
  };
  const solid = (parent) => { const g = mk("g", {}, parent); return { g, sil: mk("path", { class: "sil" }, g), cr: mk("path", { class: "lo" }, g) }; };
  const put = (s, paths) => { s.sil.setAttribute("d", paths.sil); s.cr.setAttribute("d", paths.crease); };
  const flatDot = (parent, C, r, cls) => mk("ellipse", { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls || "dot" }, parent);
  const place = (el, pt) => { el.setAttribute("cx", String(pt[0])); el.setAttribute("cy", String(pt[1])); };
  const tween = (v, dur = 700) => ({ from: v, to: v, start: 0, dur, delay: 0 });
  const tval = (tw, now) => {
    if (reducedMotion()) return tw.to;
    const e = now - tw.start - tw.delay;
    return e <= 0 ? tw.from : (e >= tw.dur ? tw.to : lerp(tw.from, tw.to, easeLift(e / tw.dur)));
  };
  const tset = (tw, to, now, delay = 0) => {
    if (Math.abs(tw.to - to) < 1e-4) return;
    tw.from = tval(tw, now); tw.to = to; tw.start = now; tw.delay = delay;
  };
  const tdone = (tw, now) => reducedMotion() || now - tw.start - tw.delay >= tw.dur;

  function createLoop(stage, onTick, hitTest, onHover, onClick, onLeave) {
    let raf = 0;
    const step = (now) => { raf = 0; if (onTick(now)) raf = requestAnimationFrame(step); };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const toVB = (e) => {
      const r = stage.getBoundingClientRect();
      return r.width && r.height ? [((e.clientX - r.left) / r.width) * 400, ((e.clientY - r.top) / r.height) * 320] : null;
    };
    stage.addEventListener("pointermove", (e) => { const pt = toVB(e); if (pt) { onHover(hitTest(pt), performance.now()); wake(); } });
    stage.addEventListener("click", (e) => { const pt = toVB(e); if (pt) { const idx = hitTest(pt); if (idx !== null) { onClick(idx, performance.now()); wake(); } } });
    stage.addEventListener("pointerleave", () => { onLeave(performance.now()); wake(); });
    onTick(performance.now());
    return wake;
  }

  /* 1. HUB: Central core + 4 outer satellite nodes */
  function mountHub(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.82);
    const nodesDef = [
      { idx: 0, x: 0, y: -62, w: 30, h: 30, zRest: 2, zLift: 18, r: 6 },
      { idx: 1, x: -62, y: 0, w: 30, h: 30, zRest: 2, zLift: 18, r: 6 },
      { idx: -1, x: 0, y: 0, w: 46, h: 46, zRest: 12, zLift: 22, r: 9, isCore: true },
      { idx: 2, x: 62, y: 0, w: 30, h: 30, zRest: 2, zLift: 18, r: 6 },
      { idx: 3, x: 0, y: 62, w: 30, h: 30, zRest: 2, zLift: 18, r: 6 }
    ];
    fit(C, nodesDef.flatMap((n) => [[n.x - n.w / 2, n.y - n.h / 2, 0], [n.x + n.w / 2, n.y + n.h / 2, n.zLift + 16]]), 200, 168);
    const P = proj(C), front = facing(C);
    const traceGroup = mk("g", {}, svg);
    const traceEls = [
      { idx: 0, a: [0, -23], b: [0, -47] },
      { idx: 1, a: [-23, 0], b: [-47, 0] },
      { idx: 2, a: [23, 0], b: [47, 0] },
      { idx: 3, a: [0, 23], b: [0, 47] }
    ].map((t) => ({ idx: t.idx, el: mk("path", { class: "dash", d: seg(P(t.a[0], t.a[1], 0), P(t.b[0], t.b[1], 0)) }, traceGroup) }));

    const items = nodesDef.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y)).map((n) => {
      const [outer, inner] = rings(n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2, n.r, 1.8);
      const wrap = mk("g", {}, svg);
      return { def: n, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dot: flatDot(wrap, C, n.isCore ? 2.4 : 1.8, n.isCore ? "dot" : "dot off"), tw: tween(n.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : (it.def.isCore ? 8 : it.def.zRest)), now, it.def.idx === cur ? 0 : 40));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      traceEls.forEach((t) => t.el.classList.toggle("hi", cur === t.idx));
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? Boolean(it.def.isCore) : it.def.idx === cur;
        const isDim = cur !== null && !isHi && !it.def.isCore;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          const th = it.def.isCore ? 14 : 10;
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : (it.def.isCore ? "dot m" : "dot off"));
          place(it.dot, P(it.def.x, it.def.y, z + th));
          it.drop.setAttribute("d", z > 1 ? seg(P(it.def.x, it.def.y, 0), P(it.def.x, it.def.y, z)) : "");
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 6);
      let best = null, bestD = 38;
      nodesDef.forEach((n) => { if (n.idx < 0) return; const d = Math.hypot(wx - n.x, wy - n.y); if (d < bestD) { bestD = d; best = n.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 2. EXPLODED: 4 stacked isometric platform layers */
  function mountExploded(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.72), N = 4, gap = 22, th = 8, W = 74, H = 74;
    fit(C, [[-W / 2, -H / 2, 0], [W / 2, H / 2, (N - 1) * gap + 34]], 200, 166);
    const P = proj(C), front = facing(C);
    const guides = [[-W / 2 + 8, -H / 2 + 8], [W / 2 - 8, -H / 2 + 8], [-W / 2 + 8, H / 2 - 8]];
    const gGroup = mk("g", {}, svg), gPaths = guides.map(() => mk("path", { class: "dash" }, gGroup));
    const [outer, inner] = rings(-W / 2, -H / 2, W / 2, H / 2, 10, 2.0);
    const layers = Array.from({ length: N }, (_, i) => {
      const wrap = mk("g", {}, svg);
      return { idx: i, wrap, solid: solid(wrap), dots: Array.from({ length: i + 1 }, () => flatDot(wrap, C, 1.7, i === N - 1 ? "dot" : "dot off")), tw: tween(i * gap, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      layers.forEach((ly) => {
        const off = cur === null ? 0 : (ly.idx > cur ? 16 : (ly.idx === cur ? 6 : -4));
        const dly = cur === null ? Math.abs(ly.idx - (N - 1)) * 35 : Math.abs(ly.idx - cur) * 45;
        tset(ly.tw, Math.max(0, ly.idx * gap + off), now, dly);
      });
    };
    const draw = (now) => {
      let moving = false, zMin = Infinity, zMax = -Infinity;
      const cur = curIdx();
      layers.forEach((ly) => {
        const z = tval(ly.tw, now); if (!tdone(ly.tw, now)) moving = true;
        zMin = Math.min(zMin, z); zMax = Math.max(zMax, z + th);
        const isHi = cur === null ? ly.idx === N - 1 : ly.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (ly.lastKey !== key) {
          put(ly.solid, prism(P, front, outer, inner, z, z + th));
          ly.solid.sil.classList.toggle("hi", isHi);
          ly.wrap.classList.toggle("is-dim", isDim);
          ly.dots.forEach((dot, dIdx) => { dot.setAttribute("class", isHi ? "dot" : "dot off"); place(dot, P(-W / 2 + 16 + dIdx * 9, H / 2 - 14, z + th)); });
          ly.lastKey = key;
        }
      });
      guides.forEach(([gx, gy], idx) => gPaths[idx].setAttribute("d", seg(P(gx, gy, zMin), P(gx, gy, zMax))));
      return moving;
    };
    const hit = ([sx, sy]) => {
      if (sx < 60 || sx > 340) return null;
      let best = 0, bestD = Infinity;
      for (let i = 0; i < N; i++) { const d = Math.abs(sy - P(0, 0, i * gap + th)[1]); if (d < bestD) { bestD = d; best = i; } }
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % N); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 3. PIPELINE: 4 sequential gate/filter plates on floor rails */
  function mountPipeline(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.85), N = 4, sp = 36, gW = 14, gH = 54, th = 28;
    const xs = Array.from({ length: N }, (_, i) => (i - (N - 1) / 2) * sp);
    fit(C, [[xs[0] - 18, -gH / 2 - 6, 0], [xs[N - 1] + 18, gH / 2 + 6, th + 24]], 200, 168);
    const P = proj(C), front = facing(C);
    const railGroup = mk("g", {}, svg);
    [-14, 0, 14].forEach((ry) => mk("path", { class: "dash", d: seg(P(xs[0] - 20, ry, 0), P(xs[N - 1] + 20, ry, 0)) }, railGroup));
    const activeRail = mk("path", { class: "dash hi", d: "" }, railGroup);

    const gates = xs.map((gx, i) => {
      const [outer, inner] = rings(gx - gW / 2, -gH / 2, gx + gW / 2, gH / 2, 4.5, 1.4);
      const wrap = mk("g", {}, svg);
      const zRest = 4 + (i % 2) * 3;
      return { idx: i, gx, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dots: Array.from({ length: i + 1 }, () => flatDot(wrap, C, 1.5, i === 0 ? "dot" : "dot off")), zRest, tw: tween(zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      gates.forEach((g) => tset(g.tw, cur === null ? g.zRest : (g.idx === cur ? 20 : (Math.abs(g.idx - cur) === 1 ? 7 : 3)), now, cur === null ? g.idx * 35 : Math.abs(g.idx - cur) * 45));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      const railEndIdx = cur === null ? 0 : cur;
      activeRail.setAttribute("d", seg(P(xs[0] - 20, 0, 0), P(xs[railEndIdx], 0, 0)));
      gates.forEach((g) => {
        const z = tval(g.tw, now); if (!tdone(g.tw, now)) moving = true;
        const isHi = cur === null ? g.idx === 0 : g.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (g.lastKey !== key) {
          put(g.solid, prism(P, front, g.outer, g.inner, z, z + th));
          g.solid.sil.classList.toggle("hi", isHi);
          g.wrap.classList.toggle("is-dim", isDim);
          g.dots.forEach((dot, dIdx) => { dot.setAttribute("class", isHi ? "dot" : "dot off"); place(dot, P(g.gx, -gH / 2 + 10 + dIdx * 8, z + th)); });
          g.drop.setAttribute("d", seg(P(g.gx, 0, 0), P(g.gx, 0, z)));
          g.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 14);
      if (Math.abs(wy) > 46) return null;
      let best = null, bestD = 22;
      gates.forEach((g) => { const d = Math.abs(wx - g.gx); if (d < bestD) { bestD = d; best = g.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % N); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 4. LOOP: Feedback ring of 4 clockwise segments around central core */
  function mountLoop(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.75), R = 52;
    const partsDef = [
      { idx: 0, x: -R, y: -R, w: 34, h: 24, zRest: 4, zLift: 18, r: 6 },
      { idx: 1, x: R, y: -R, w: 24, h: 34, zRest: 4, zLift: 18, r: 6 },
      { idx: -1, x: 0, y: 0, w: 32, h: 32, zRest: 10, zLift: 20, r: 10, isCore: true },
      { idx: 3, x: -R, y: R, w: 24, h: 34, zRest: 4, zLift: 18, r: 6 },
      { idx: 2, x: R, y: R, w: 34, h: 24, zRest: 4, zLift: 18, r: 6 }
    ];
    fit(C, partsDef.flatMap((n) => [[n.x - n.w / 2, n.y - n.h / 2, 0], [n.x + n.w / 2, n.y + n.h / 2, n.zLift + 14]]), 200, 168);
    const P = proj(C), front = facing(C);
    const linkGroup = mk("g", {}, svg);
    const linkEls = [
      { idx: 0, a: [-R, -R], b: [R, -R] },
      { idx: 1, a: [R, -R], b: [R, R] },
      { idx: 2, a: [R, R], b: [-R, R] },
      { idx: 3, a: [-R, R], b: [-R, -R] }
    ].map((l) => ({ idx: l.idx, el: mk("path", { class: "dash", d: seg(P(l.a[0], l.a[1], 4), P(l.b[0], l.b[1], 4)) }, linkGroup) }));

    const items = partsDef.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y)).map((n) => {
      const [outer, inner] = rings(n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2, n.r, 1.8);
      const wrap = mk("g", {}, svg);
      return { def: n, outer, inner, wrap, solid: solid(wrap), dot: flatDot(wrap, C, n.isCore ? 2.4 : 1.7, n.isCore ? "dot" : "dot off"), tw: tween(n.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : (it.def.isCore ? 8 : it.def.zRest)), now, it.def.idx === cur ? 0 : 40));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      linkEls.forEach((l) => l.el.classList.toggle("hi", cur === l.idx));
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? Boolean(it.def.isCore) : it.def.idx === cur;
        const isDim = cur !== null && !isHi && !it.def.isCore;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          const th = it.def.isCore ? 12 : 9;
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : (it.def.isCore ? "dot m" : "dot off"));
          place(it.dot, P(it.def.x, it.def.y, z + th));
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 8);
      let best = null, bestD = 36;
      partsDef.forEach((n) => { if (n.idx < 0) return; const d = Math.hypot(wx - n.x, wy - n.y); if (d < bestD) { bestD = d; best = n.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 5. MATRIX: 2x2 strategic priority quadrants on orthogonal axes */
  function mountMatrix(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.8), D = 34, S = 52;
    const quads = [
      { idx: 0, x: -D, y: -D, zRest: 10, zLift: 24, th: 12 }, // Top-far (High/High)
      { idx: 1, x: D, y: -D, zRest: 4, zLift: 20, th: 10 },
      { idx: 2, x: -D, y: D, zRest: 4, zLift: 20, th: 10 },
      { idx: 3, x: D, y: D, zRest: 2, zLift: 18, th: 9 }
    ];
    fit(C, [[-D - S / 2 - 14, -D - S / 2 - 14, 0], [D + S / 2 + 14, D + S / 2 + 14, 38]], 200, 168);
    const P = proj(C), front = facing(C);
    const axisGroup = mk("g", {}, svg);
    mk("path", { class: "dash", d: seg(P(-D - S / 2 - 14, 0, 0), P(D + S / 2 + 14, 0, 0)) }, axisGroup);
    mk("path", { class: "dash", d: seg(P(0, -D - S / 2 - 14, 0), P(0, D + S / 2 + 14, 0)) }, axisGroup);

    const items = quads.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y)).map((q) => {
      const [outer, inner] = rings(q.x - S / 2, q.y - S / 2, q.x + S / 2, q.y + S / 2, 8, 1.8);
      const wrap = mk("g", {}, svg);
      const dots = Array.from({ length: q.idx + 1 }, () => flatDot(wrap, C, 1.6, q.idx === 0 ? "dot" : "dot off"));
      return { def: q, outer, inner, wrap, solid: solid(wrap), dots, tw: tween(q.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : 2), now, cur === null ? it.def.idx * 30 : Math.abs(it.def.idx - cur) * 40));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? it.def.idx === 0 : it.def.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + it.def.th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dots.forEach((dot, dIdx) => {
            dot.setAttribute("class", isHi ? "dot" : "dot off");
            place(dot, P(it.def.x - 12 + dIdx * 8, it.def.y + 12, z + it.def.th));
          });
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 8);
      let best = null, bestD = 38;
      quads.forEach((q) => { const d = Math.hypot(wx - q.x, wy - q.y); if (d < bestD) { bestD = d; best = q.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 6. FUNNEL: 4 vertically tapering conversion stages (0=widest top .. 3=narrowest bottom) */
  function mountFunnel(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.65), th = 9;
    // Paint order strictly bottom (idx 3) to top (idx 0) for honest occlusion
    const defs = [
      { idx: 3, size: 34, zBase: 4, r: 6 },
      { idx: 2, size: 50, zBase: 28, r: 8 },
      { idx: 1, size: 68, zBase: 52, r: 9 },
      { idx: 0, size: 86, zBase: 76, r: 11 }
    ];
    fit(C, [[-46, -46, 0], [46, 46, 106]], 200, 166);
    const P = proj(C), front = facing(C);
    const axis = mk("path", { class: "dash", d: seg(P(0, 0, 0), P(0, 0, 96)) }, svg);

    const stages = defs.map((d) => {
      const half = d.size / 2;
      const [outer, inner] = rings(-half, -half, half, half, d.r, 1.8);
      const wrap = mk("g", {}, svg);
      return { def: d, outer, inner, wrap, solid: solid(wrap), dot: flatDot(wrap, C, 1.9, d.idx === 0 ? "dot" : "dot off"), tw: tween(d.zBase, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      stages.forEach((st) => {
        const off = cur === null ? 0 : (st.def.idx < cur ? 12 : (st.def.idx === cur ? 5 : -3));
        const dly = cur === null ? st.def.idx * 35 : Math.abs(st.def.idx - cur) * 45;
        tset(st.tw, Math.max(0, st.def.zBase + off), now, dly);
      });
    };
    const draw = (now) => {
      let moving = false, zMax = 0;
      const cur = curIdx();
      stages.forEach((st) => {
        const z = tval(st.tw, now); if (!tdone(st.tw, now)) moving = true;
        zMax = Math.max(zMax, z + th);
        const isHi = cur === null ? st.def.idx === 0 : st.def.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (st.lastKey !== key) {
          put(st.solid, prism(P, front, st.outer, st.inner, z, z + th));
          st.solid.sil.classList.toggle("hi", isHi);
          st.wrap.classList.toggle("is-dim", isDim);
          st.dot.setAttribute("class", isHi ? "dot" : "dot off");
          place(st.dot, P(0, st.def.size / 2 - 9, z + th));
          st.lastKey = key;
        }
      });
      axis.setAttribute("d", seg(P(0, 0, 0), P(0, 0, zMax + 4)));
      return moving;
    };
    const hit = ([sx, sy]) => {
      if (sx < 60 || sx > 340) return null;
      let best = 0, bestD = Infinity;
      defs.forEach((d) => { const dist = Math.abs(sy - P(0, 0, d.zBase + th)[1]); if (dist < bestD) { bestD = dist; best = d.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 7. BRIDGE: As-Is to To-Be stepped transition piers */
  function mountBridge(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.72);
    const piers = [
      { idx: 0, x: -64, y: 0, w: 30, h: 48, zRest: 2, zLift: 12, th: 16 },
      { idx: 1, x: -22, y: 0, w: 22, h: 34, zRest: 8, zLift: 20, th: 10 },
      { idx: 2, x: 22, y: 0, w: 22, h: 34, zRest: 16, zLift: 28, th: 10 },
      { idx: 3, x: 64, y: 0, w: 32, h: 48, zRest: 22, zLift: 34, th: 18 }
    ];
    fit(C, [[-82, -28, 0], [84, 28, 56]], 200, 170);
    const P = proj(C), front = facing(C);
    const spanGroup = mk("g", {}, svg);
    mk("path", { class: "dash", d: seg(P(-64, 0, 0), P(64, 0, 0)) }, spanGroup);
    const activeSpan = mk("path", { class: "dash hi", d: "" }, spanGroup);

    const items = piers.map((p) => {
      const [outer, inner] = rings(p.x - p.w / 2, -p.h / 2, p.x + p.w / 2, p.h / 2, 6, 1.6);
      const wrap = mk("g", {}, svg);
      return { def: p, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dot: flatDot(wrap, C, 1.8, p.idx === 3 ? "dot" : "dot off"), tw: tween(p.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : it.def.zRest), now, cur === null ? it.def.idx * 35 : Math.abs(it.def.idx - cur) * 45));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      const endX = piers[cur === null ? 3 : cur].x;
      activeSpan.setAttribute("d", seg(P(-64, 0, 0), P(endX, 0, 0)));
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? it.def.idx === 3 : it.def.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + it.def.th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : "dot off");
          place(it.dot, P(it.def.x, 0, z + it.def.th));
          it.drop.setAttribute("d", z > 2 ? seg(P(it.def.x, 0, 0), P(it.def.x, 0, z)) : "");
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 14);
      if (Math.abs(wy) > 42) return null;
      let best = null, bestD = 24;
      piers.forEach((p) => { const d = Math.abs(wx - p.x); if (d < bestD) { bestD = d; best = p.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 8. TREE: 1 rear root prism branching to 3 forward child nodes */
  function mountTree(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.75);
    const nodes = [
      { idx: 0, x: -46, y: -46, w: 42, h: 42, zRest: 12, zLift: 24, th: 14, r: 8 }, // Root
      { idx: 1, x: 46, y: -46, w: 30, h: 30, zRest: 4, zLift: 18, th: 10, r: 6 },
      { idx: 2, x: 26, y: 26, w: 30, h: 30, zRest: 4, zLift: 18, th: 10, r: 6 },
      { idx: 3, x: -46, y: 46, w: 30, h: 30, zRest: 4, zLift: 18, th: 10, r: 6 }
    ];
    fit(C, [[-70, -70, 0], [66, 66, 40]], 200, 168);
    const P = proj(C), front = facing(C);
    const branchGroup = mk("g", {}, svg);
    const branches = [
      { idx: 1, d: open([P(-46, -46, 0), P(0, -46, 0), P(46, -46, 0)]) },
      { idx: 2, d: open([P(-46, -46, 0), P(0, 0, 0), P(26, 26, 0)]) },
      { idx: 3, d: open([P(-46, -46, 0), P(-46, 0, 0), P(-46, 46, 0)]) }
    ].map((b) => ({ idx: b.idx, el: mk("path", { class: "dash", d: b.d }, branchGroup) }));

    const items = nodes.slice().sort((a, b) => (a.x + a.y) - (b.x + b.y)).map((n) => {
      const [outer, inner] = rings(n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2, n.r, 1.8);
      const wrap = mk("g", {}, svg);
      return { def: n, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dot: flatDot(wrap, C, n.idx === 0 ? 2.3 : 1.7, n.idx === 0 ? "dot" : "dot off"), tw: tween(n.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : it.def.zRest), now, it.def.idx === cur ? 0 : 40));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      branches.forEach((b) => b.el.classList.toggle("hi", cur === 0 || cur === b.idx));
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? it.def.idx === 0 : it.def.idx === cur;
        const isDim = cur !== null && !isHi && !(it.def.idx === 0 && cur > 0);
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + it.def.th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : (it.def.idx === 0 ? "dot m" : "dot off"));
          place(it.dot, P(it.def.x, it.def.y, z + it.def.th));
          it.drop.setAttribute("d", z > 2 ? seg(P(it.def.x, it.def.y, 0), P(it.def.x, it.def.y, z)) : "");
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 8);
      let best = null, bestD = 36;
      nodes.forEach((n) => { const d = Math.hypot(wx - n.x, wy - n.y); if (d < bestD) { bestD = d; best = n.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 9. VAULT: 3 stepped security barrier shields protecting an elevated inner core */
  function mountVault(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.82);
    // Back-to-front along +y (core farthest at y=-54, shields stepping forward to y=+48)
    const defs = [
      { idx: 3, x: 0, y: -50, w: 36, h: 36, zRest: 14, zLift: 26, th: 26, r: 8, isCore: true },
      { idx: 2, x: 0, y: -12, w: 54, h: 12, zRest: 6, zLift: 18, th: 24, r: 4 },
      { idx: 1, x: 0, y: 18, w: 66, h: 12, zRest: 4, zLift: 16, th: 22, r: 4 },
      { idx: 0, x: 0, y: 48, w: 78, h: 12, zRest: 2, zLift: 14, th: 20, r: 4 }
    ];
    fit(C, [[-44, -72, 0], [44, 60, 54]], 200, 168);
    const P = proj(C), front = facing(C);
    const floorGroup = mk("g", {}, svg);
    mk("path", { class: "dash", d: seg(P(0, -50, 0), P(0, 62, 0)) }, floorGroup);
    mk("path", { class: "dash", d: seg(P(-42, 48, 0), P(42, 48, 0)) }, floorGroup);

    const items = defs.map((d) => {
      const [outer, inner] = rings(d.x - d.w / 2, d.y - d.h / 2, d.x + d.w / 2, d.y + d.h / 2, d.r, 1.5);
      const wrap = mk("g", {}, svg);
      return { def: d, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dot: flatDot(wrap, C, d.isCore ? 2.4 : 1.6, d.isCore ? "dot" : "dot off"), tw: tween(d.zRest, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      items.forEach((it) => tset(it.tw, cur === null ? it.def.zRest : (it.def.idx === cur ? it.def.zLift : it.def.zRest), now, cur === null ? it.def.idx * 35 : Math.abs(it.def.idx - cur) * 45));
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? Boolean(it.def.isCore) : it.def.idx === cur;
        const isDim = cur !== null && !isHi;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + it.def.th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : (it.def.isCore ? "dot m" : "dot off"));
          place(it.dot, P(it.def.x, it.def.y, z + it.def.th));
          it.drop.setAttribute("d", z > 2 ? seg(P(it.def.x, it.def.y, 0), P(it.def.x, it.def.y, z)) : "");
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 14);
      if (Math.abs(wx) > 48) return null;
      let best = null, bestD = 24;
      defs.forEach((d) => { const dist = Math.abs(wy - d.y); if (dist < bestD) { bestD = dist; best = d.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  /* 10. SCALE: Trade-off balance beam (0=Left tray, 1=Center pivot, 2=Right tray, 3=Balanced) */
  function mountScale(stage, opts) {
    const svg = mk("svg", { viewBox: "0 0 400 320", class: "hl-svg", "aria-hidden": "true" }, stage);
    const C = Cam(45, 0.5, 1.82);
    const defs = [
      { idx: 0, x: -58, y: 0, w: 38, h: 38, th: 12, r: 7 },
      { idx: 1, x: 0, y: 0, w: 28, h: 28, th: 24, r: 6, isPivot: true },
      { idx: 2, x: 58, y: 0, w: 38, h: 38, th: 12, r: 7 }
    ];
    fit(C, [[-82, -26, 0], [82, 26, 48]], 200, 170);
    const P = proj(C), front = facing(C);
    const beamGroup = mk("g", {}, svg);
    mk("path", { class: "dash", d: seg(P(-58, 0, 0), P(58, 0, 0)) }, beamGroup);
    const beamLine = mk("path", { class: "sil", d: "" }, beamGroup);

    const items = defs.map((d) => {
      const [outer, inner] = rings(d.x - d.w / 2, -d.h / 2, d.x + d.w / 2, d.h / 2, d.r, 1.7);
      const wrap = mk("g", {}, svg);
      const zInit = d.isPivot ? 2 : 18;
      return { def: d, outer, inner, wrap, drop: mk("path", { class: "dash" }, wrap), solid: solid(wrap), dot: flatDot(wrap, C, d.isPivot ? 2.2 : 1.8, d.isPivot ? "dot" : "dot off"), tw: tween(zInit, 700), lastKey: "" };
    });

    let ext = null, hov = null;
    const curIdx = () => (hov !== null ? hov : ext);
    const apply = (now) => {
      const cur = curIdx();
      // 0 tilts left up / right down; 2 tilts right up / left down; 1 or 3 or null = balanced
      items.forEach((it) => {
        let zTarget = it.def.isPivot ? 2 : 18;
        if (cur === 0) zTarget = it.def.idx === 0 ? 28 : (it.def.idx === 2 ? 8 : 2);
        else if (cur === 2) zTarget = it.def.idx === 2 ? 28 : (it.def.idx === 0 ? 8 : 2);
        else if (cur === 1) zTarget = it.def.isPivot ? 8 : 20;
        tset(it.tw, zTarget, now, 0);
      });
    };
    const draw = (now) => {
      let moving = false;
      const cur = curIdx();
      const zL = tval(items[0].tw, now), zR = tval(items[2].tw, now);
      beamLine.setAttribute("d", seg(P(-58, 0, zL), P(58, 0, zR)));
      beamLine.classList.toggle("hi", cur === 1 || cur === 3);
      items.forEach((it) => {
        const z = tval(it.tw, now); if (!tdone(it.tw, now)) moving = true;
        const isHi = cur === null ? Boolean(it.def.isPivot) : (cur === 3 ? true : it.def.idx === cur);
        const isDim = cur !== null && cur !== 3 && !isHi && !it.def.isPivot;
        const key = `${r2(z)}|${isHi}|${isDim}`;
        if (it.lastKey !== key) {
          put(it.solid, prism(P, front, it.outer, it.inner, z, z + it.def.th));
          it.solid.sil.classList.toggle("hi", isHi);
          it.wrap.classList.toggle("is-dim", isDim);
          it.dot.setAttribute("class", isHi ? "dot" : (it.def.isPivot ? "dot m" : "dot off"));
          place(it.dot, P(it.def.x, 0, z + it.def.th));
          it.drop.setAttribute("d", !it.def.isPivot ? seg(P(it.def.x, 0, 0), P(it.def.x, 0, z)) : "");
          it.lastKey = key;
        }
      });
      return moving;
    };
    const hit = ([sx, sy]) => {
      const [wx, wy] = unproj(C, sx, sy, 16);
      if (Math.abs(wy) > 36) return null;
      let best = null, bestD = 28;
      defs.forEach((d) => { const dist = Math.abs(wx - d.x); if (dist < bestD) { bestD = dist; best = d.idx; } });
      return best;
    };
    const wake = createLoop(stage, draw, hit, (i, n) => { hov = i; apply(n); }, (i, n) => { ext = i; apply(n); if (opts.onSelect) opts.onSelect(i); }, (n) => { hov = null; apply(n); });
    return { setFocus(i) { ext = i === null || i === undefined ? null : (i % 4); apply(performance.now()); wake(); }, reset() { ext = null; hov = null; apply(performance.now()); wake(); } };
  }

  const REGISTRY = {
    hub: { fn: mountHub, label: "중앙 허브 연결 구조 아이소메트릭 도형" },
    exploded: { fn: mountExploded, label: "4계층 분리 스택 아이소메트릭 도형" },
    pipeline: { fn: mountPipeline, label: "4단계 게이트 파이프라인 아이소메트릭 도형" },
    loop: { fn: mountLoop, label: "4구간 순환 피드백 루프 아이소메트릭 도형" },
    matrix: { fn: mountMatrix, label: "2x2 전략 매트릭스 사분면 아이소메트릭 도형" },
    funnel: { fn: mountFunnel, label: "4단계 전환 깔때기 아이소메트릭 도형" },
    bridge: { fn: mountBridge, label: "As-Is에서 To-Be 전환 브리지 아이소메트릭 도형" },
    tree: { fn: mountTree, label: "계층 분기 트리 아이소메트릭 도형" },
    vault: { fn: mountVault, label: "다중 보안 격리 방벽 아이소메트릭 도형" },
    scale: { fn: mountScale, label: "트레이드오프 균형 저울 아이소메트릭 도형" }
  };

  window.AIReportFigures = {
    list: () => Object.keys(REGISTRY),
    isValid: (kind) => Boolean(kind && Object.prototype.hasOwnProperty.call(REGISTRY, kind)),
    mount: (container, kind, opts = {}) => {
      if (!container || !Object.prototype.hasOwnProperty.call(REGISTRY, kind)) return null;
      const stage = document.createElement("div");
      stage.className = "hl-stage";
      stage.setAttribute("role", "img");
      stage.setAttribute("aria-label", REGISTRY[kind].label);
      container.appendChild(stage);
      return REGISTRY[kind].fn(stage, opts || {});
    }
  };
})();
