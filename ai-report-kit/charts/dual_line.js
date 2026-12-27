/**
 * ai-report-kit | charts/dual_line.js
 * Signature: window.AIReportCharts.dual_line(el, data, opts) (alias: dualLine)
 * Data: [{ x: "W1", baseline: 95.0, current: 95.0 }, ...]
 * Options: { unit: "%", yMin: null, yMax: null, targetLine: null, calloutIdx: null, height: 240, width: 560 }
 */
(function () {
  window.AIReportCharts = window.AIReportCharts || {};
  const NS = "http://www.w3.org/2000/svg";
  const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  const C = { ink: "#1F2937", muted: "#6B7280", grid: "#E5E7EB", accent: "#1E3A5F", base: "#94A3B8", surface: "var(--chart-surface,#FFFFFF)", pos: "#15803D", neg: "#B91C1C" };
  const fin = (v) => (v === null || v === undefined || v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : null));
  const mk = (tag, attrs, parent, txt) => {
    const el = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (txt !== undefined) el.textContent = String(txt);
    if (parent) parent.appendChild(el);
    return el;
  };

  function renderDualLine(containerEl, data, options = {}) {
    if (!containerEl) return;
    containerEl.textContent = "";
    const o = Object.assign({ unit: "%", yMin: null, yMax: null, targetLine: null, calloutIdx: null, height: 240, width: 560, baselineLabel: "기준선", currentLabel: "실적" }, options || {});
    const W = fin(o.width) > 120 ? fin(o.width) : 560;
    const H = fin(o.height) > 100 ? fin(o.height) : 240;
    const svg = mk("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "2중 라인 트렌드 차트", style: `display:block;max-width:100%;height:auto;font-family:${FONT};font-variant-numeric:tabular-nums;` }, containerEl);

    const rows = Array.isArray(data) ? data.filter((d) => d && typeof d === "object") : [];
    const tLine = fin(o.targetLine);
    const nums = rows.flatMap((d) => [fin(d.baseline), fin(d.current)]).filter((n) => n !== null);
    if (tLine !== null) nums.push(tLine);
    if (!rows.length || !nums.length) {
      mk("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: C.muted, "font-size": 12.5 }, svg, "표시할 데이터가 없습니다 (—)");
      return;
    }

    const pad = { top: 28, right: 86, bottom: 32, left: 40 };
    const plotW = W - pad.left - pad.right, plotH = H - pad.top - pad.bottom;
    const minD = Math.min(...nums), maxD = Math.max(...nums), span = maxD - minD || 10;
    const yMin = fin(o.yMin) !== null ? fin(o.yMin) : Math.floor((minD - span * 0.2) / 5) * 5;
    const yMax = fin(o.yMax) !== null ? fin(o.yMax) : Math.ceil((maxD + span * 0.2) / 5) * 5;
    const ySpan = yMax - yMin || 1;
    const xOf = (i) => (rows.length === 1 ? pad.left + plotW / 2 : pad.left + (plotW * i) / (rows.length - 1));
    const yOf = (v) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;

    for (let i = 0; i <= 4; i++) {
      const val = yMin + (ySpan * i) / 4, y = yOf(val);
      mk("line", { x1: pad.left, y1: y, x2: W - pad.right, y2: y, stroke: i === 0 ? "#CBD5E1" : C.grid, "stroke-width": 1 }, svg);
      mk("text", { x: pad.left - 8, y: y + 3.5, "text-anchor": "end", fill: C.muted, "font-size": 11 }, svg, Number(val.toFixed(1)));
    }

    if (tLine !== null) {
      const ty = yOf(tLine);
      mk("line", { x1: pad.left, y1: ty, x2: W - pad.right, y2: ty, stroke: C.ink, "stroke-width": 1.15, "stroke-dasharray": "2 3" }, svg);
      mk("text", { x: pad.left + 4, y: ty - 5, fill: C.ink, "font-size": 10.5, "font-weight": 600 }, svg, `목표 ${tLine.toFixed(1)}${o.unit || ""}`);
    }

    const buildPath = (key) => {
      let d = "", open = false;
      rows.forEach((r, i) => {
        const v = fin(r[key]);
        if (v === null) { open = false; return; }
        d += `${open ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`;
        open = true;
      });
      return d;
    };

    const baseD = buildPath("baseline"), curD = buildPath("current");
    if (baseD) mk("path", { d: baseD, fill: "none", stroke: C.base, "stroke-width": 1.8, "stroke-dasharray": "4 4" }, svg);
    if (curD) mk("path", { d: curD, fill: "none", stroke: C.accent, "stroke-width": 2.2 }, svg);

    let lastB = null, lastC = null;
    rows.forEach((r, i) => {
      const cx = xOf(i), bVal = fin(r.baseline), cVal = fin(r.current);
      if (bVal !== null) {
        lastB = { y: yOf(bVal), val: bVal };
        mk("circle", { cx: cx.toFixed(1), cy: lastB.y.toFixed(1), r: 2.6, fill: C.surface, stroke: C.base, "stroke-width": 1.5 }, svg);
      }
      if (cVal !== null) {
        lastC = { y: yOf(cVal), val: cVal };
        mk("circle", { cx: cx.toFixed(1), cy: lastC.y.toFixed(1), r: 3.6, fill: C.accent, stroke: C.surface, "stroke-width": 1.5 }, svg);
      }
      mk("text", { x: cx.toFixed(1), y: H - 10, "text-anchor": "middle", fill: C.muted, "font-size": 11.5 }, svg, r.x || `T${i + 1}`);
    });

    if (lastC && lastB) {
      let cy = lastC.y, by = lastB.y;
      if (Math.abs(cy - by) < 15) { cy += cy <= by ? -7.5 : 7.5; by += cy <= by ? 7.5 : -7.5; }
      mk("text", { x: W - pad.right + 8, y: cy + 4, fill: C.accent, "font-size": 11.5, "font-weight": 600 }, svg, `${o.currentLabel} ${lastC.val.toFixed(1)}${o.unit || ""}`);
      mk("text", { x: W - pad.right + 8, y: by + 4, fill: C.muted, "font-size": 11 }, svg, `${o.baselineLabel} ${lastB.val.toFixed(1)}${o.unit || ""}`);
    } else if (lastC) {
      mk("text", { x: W - pad.right + 8, y: lastC.y + 4, fill: C.accent, "font-size": 11.5, "font-weight": 600 }, svg, `${o.currentLabel} ${lastC.val.toFixed(1)}${o.unit || ""}`);
    }

    if (Number.isInteger(o.calloutIdx) && o.calloutIdx >= 0 && o.calloutIdx < rows.length) {
      const t = rows[o.calloutIdx], cVal = fin(t.current), bVal = fin(t.baseline);
      if (cVal !== null) {
        const cx = xOf(o.calloutIdx), cy = yOf(cVal), du = o.unit === "%" ? "%p" : (o.unit || "");
        const diff = bVal !== null ? cVal - bVal : null;
        const txt = `${cVal.toFixed(1)}${o.unit || ""}${diff !== null ? ` (${diff > 0 ? "+" : ""}${diff.toFixed(1)}${du})` : ""}`;
        const bw = Math.max(82, txt.length * 6.6 + 14), bh = 22;
        const bx = Math.min(W - pad.right - bw, Math.max(pad.left, cx - bw / 2));
        const by = cy - bh - 10 < 4 ? cy + 10 : cy - bh - 10;
        mk("circle", { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 5.5, fill: "none", stroke: C.accent, "stroke-width": 1.5 }, svg);
        mk("rect", { x: bx.toFixed(1), y: by.toFixed(1), width: bw.toFixed(1), height: bh, rx: 4, fill: C.surface, stroke: C.accent, "stroke-width": 1 }, svg);
        mk("text", { x: (bx + bw / 2).toFixed(1), y: (by + 15).toFixed(1), "text-anchor": "middle", fill: diff !== null && Math.abs(diff) >= 0.05 ? (diff > 0 ? C.pos : C.neg) : C.ink, "font-size": 11, "font-weight": 600 }, svg, txt);
      }
    }
  }

  window.AIReportCharts.dual_line = renderDualLine;
  window.AIReportCharts.dualLine = renderDualLine;
})();
