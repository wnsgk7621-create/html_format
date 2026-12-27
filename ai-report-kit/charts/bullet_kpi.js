/**
 * ai-report-kit | charts/bullet_kpi.js
 * Signature: window.AIReportCharts.bullet_kpi(el, data, opts) (alias: bulletKpi)
 * Data: [{ label: "지표 A", value: 94.2, target: 95.0, ranges: [85, 92, 100] }]
 * Options: { unit: "%", higherIsBetter: true, height: "auto", width: 560 }
 */
(function () {
  window.AIReportCharts = window.AIReportCharts || {};
  const NS = "http://www.w3.org/2000/svg";
  const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  const C = { ink: "#1F2937", muted: "#6B7280", accent: "#1E3A5F", b0: "#E5E7EB", b1: "#F1F5F9", b2: "#F8FAFC", border: "#D1D5DB", pos: "#15803D", neg: "#B91C1C" };
  const fin = (v) => {
    if (typeof v === "number") return Number.isFinite(v) ? v : null;
    if (typeof v === "string" && v.trim() !== "") {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  };
  const parseDim = (v, min, fallback) => {
    const n = fin(v);
    return n !== null && n > min ? n : fallback;
  };
  const isTargetMet = (val, tgt, higherIsBetter) => (higherIsBetter !== false ? val >= tgt : val <= tgt);
  const mk = (tag, attrs, parent, txt) => {
    const el = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (txt !== undefined) el.textContent = String(txt);
    if (parent) parent.appendChild(el);
    return el;
  };

  function renderBulletKpi(containerEl, data, options = {}) {
    if (!containerEl) return;
    containerEl.textContent = "";
    const o = Object.assign({ unit: "%", higherIsBetter: true, height: "auto", width: 560 }, options || {});
    const rows = Array.isArray(data) ? data.filter((d) => d && typeof d === "object") : [];
    const W = parseDim(o.width, 160, 560);
    const rowH = 56, pad = { top: 10, right: 12, bottom: 16, left: 12 };
    const autoH = Math.max(80, pad.top + rows.length * rowH + pad.bottom);
    const H = o.height === "auto" ? autoH : parseDim(o.height, autoH, autoH);
    const svg = mk("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "핵심 KPI 불릿 차트", style: `display:block;max-width:100%;height:auto;font-family:${FONT};font-variant-numeric:tabular-nums;` }, containerEl);

    if (!rows.length) {
      mk("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: C.muted, "font-size": 12.5 }, svg, "표시할 데이터가 없습니다 (—)");
      return;
    }

    const barX = pad.left, barW = W - pad.left - pad.right, bandH = 18, actH = 8;
    rows.forEach((d, idx) => {
      const y0 = pad.top + idx * rowH, val = fin(d.value), tgt = fin(d.target);
      const ranges = Array.isArray(d.ranges) ? d.ranges.map(fin).filter((n) => n !== null).sort((a, b) => a - b) : [];
      const maxRange = ranges.length ? ranges[ranges.length - 1] : 0;
      const maxD = Math.max(1, maxRange, val ?? 0, tgt ?? 0);
      const xOf = (v) => barX + Math.max(0, Math.min(1, v / maxD)) * barW;

      mk("text", { x: barX, y: y0 + 13, fill: C.ink, "font-size": 12.5, "font-weight": 600 }, svg, d.label || `지표 ${idx + 1}`);
      const unit = d.unit !== undefined ? d.unit : (o.unit || "");
      const statusCol = val !== null && tgt !== null ? (isTargetMet(val, tgt, o.higherIsBetter) ? C.pos : C.neg) : C.ink;
      const rt = mk("text", { x: barX + barW, y: y0 + 13, "text-anchor": "end", "font-size": 12 }, svg);
      mk("tspan", { fill: statusCol, "font-weight": 700 }, rt, val !== null ? `${val.toFixed(1)}${unit}` : "—");
      mk("tspan", { fill: C.muted }, rt, `  /  ${tgt !== null ? `목표 ${tgt.toFixed(1)}${unit}` : "목표 —"}`);

      const by = y0 + 22;
      const r0 = ranges[0] ?? maxD * 0.6, r1 = ranges[1] ?? maxD * 0.85, r2 = ranges[2] ?? maxD;
      mk("rect", { x: barX, y: by, width: barW, height: bandH, rx: 2, fill: C.b2, stroke: C.border, "stroke-width": 0.75 }, svg);
      mk("rect", { x: barX, y: by, width: Math.max(0, xOf(r1) - barX).toFixed(1), height: bandH, rx: 1.5, fill: C.b1 }, svg);
      mk("rect", { x: barX, y: by, width: Math.max(0, xOf(r0) - barX).toFixed(1), height: bandH, rx: 1.5, fill: C.b0 }, svg);

      if (val !== null) {
        mk("rect", { x: barX, y: by + (bandH - actH) / 2, width: Math.max(2, xOf(val) - barX).toFixed(1), height: actH, rx: 1.5, fill: C.accent }, svg);
      }
      if (tgt !== null) {
        const tx = xOf(tgt).toFixed(1);
        mk("line", { x1: tx, y1: by - 3, x2: tx, y2: by + bandH + 3, stroke: C.ink, "stroke-width": 2 }, svg);
      }
      if (idx === rows.length - 1) {
        [0, r0, r1, r2].forEach((tv, ti) => {
          mk("text", { x: xOf(tv).toFixed(1), y: by + bandH + 14, "text-anchor": ti === 0 ? "start" : (ti === 3 ? "end" : "middle"), fill: C.muted, "font-size": 10.5 }, svg, Math.round(tv));
        });
      }
    });
  }

  window.AIReportCharts.bullet_kpi = renderBulletKpi;
  window.AIReportCharts.bulletKpi = renderBulletKpi;
})();
