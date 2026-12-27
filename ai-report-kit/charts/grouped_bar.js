/**
 * ai-report-kit | charts/grouped_bar.js
 * Signature: window.AIReportCharts.grouped_bar(el, data, opts) (alias: groupedBar)
 * Data: [{ label: "항목 A", baseline: 92.0, current: 95.4 }]
 * Options: { unit: "%", targetLine: null, highlightIdx: null, showDelta: true, height: 240, width: 560 }
 */
(function () {
  window.AIReportCharts = window.AIReportCharts || {};
  const NS = "http://www.w3.org/2000/svg";
  const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  const C = { ink: "#1F2937", muted: "#6B7280", grid: "#E5E7EB", accent: "#1E3A5F", dim: "#64748B", base: "#CBD5E1", pos: "#15803D", neg: "#B91C1C" };
  const fin = (v) => (v === null || v === undefined || v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : null));
  const mk = (tag, attrs, parent, txt) => {
    const el = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (txt !== undefined) el.textContent = String(txt);
    if (parent) parent.appendChild(el);
    return el;
  };

  function renderGroupedBar(containerEl, data, options = {}) {
    if (!containerEl) return;
    containerEl.textContent = "";
    const o = Object.assign({ unit: "%", targetLine: null, highlightIdx: null, showDelta: true, height: 240, width: 560, baselineLabel: "기준값", currentLabel: "현재값" }, options || {});
    const W = fin(o.width) > 120 ? fin(o.width) : 560;
    const H = fin(o.height) > 100 ? fin(o.height) : 240;
    const svg = mk("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "그룹 막대 비교 차트", style: `display:block;max-width:100%;height:auto;font-family:${FONT};font-variant-numeric:tabular-nums;` }, containerEl);

    const rows = Array.isArray(data) ? data.filter((d) => d && typeof d === "object") : [];
    const tLine = fin(o.targetLine);
    const nums = rows.flatMap((d) => [fin(d.baseline), fin(d.current)]).filter((n) => n !== null);
    if (tLine !== null) nums.push(tLine);
    if (!rows.length || !nums.length) {
      mk("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: C.muted, "font-size": 12.5 }, svg, "표시할 데이터가 없습니다 (—)");
      return;
    }

    const pad = { top: 38, right: 16, bottom: 32, left: 40 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const rawMax = Math.max(10, ...nums), rawMin = Math.min(0, ...nums), span = rawMax - rawMin || 10;
    const yMax = Math.ceil((rawMax + span * 0.18) / 10) * 10;
    const yMin = rawMin < 0 ? Math.floor((rawMin - span * 0.1) / 10) * 10 : 0;
    const ySpan = yMax - yMin || 1;
    const yOf = (v) => pad.top + plotH - ((v - yMin) / ySpan) * plotH;

    // Top-right legend
    let lx = W - pad.right;
    const addLeg = (label, color, dashed) => {
      lx -= label.length * 9 + 20;
      if (dashed) mk("line", { x1: lx, y1: 12, x2: lx + 12, y2: 12, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "3 2" }, svg);
      else mk("rect", { x: lx, y: 7.5, width: 9, height: 9, rx: 1.5, fill: color }, svg);
      mk("text", { x: lx + 14, y: 15.5, fill: C.muted, "font-size": 11 }, svg, label);
      lx -= 10;
    };
    if (tLine !== null) addLeg(`목표 ${tLine.toFixed(1)}${o.unit || ""}`, C.ink, true);
    addLeg(o.currentLabel, C.accent, false);
    addLeg(o.baselineLabel, C.base, false);

    // Y gridlines
    for (let i = 0; i <= 4; i++) {
      const val = yMin + (ySpan * i) / 4, y = yOf(val);
      mk("line", { x1: pad.left, y1: y, x2: W - pad.right, y2: y, stroke: i === 0 ? "#CBD5E1" : C.grid, "stroke-width": 1 }, svg);
      mk("text", { x: pad.left - 8, y: y + 3.5, "text-anchor": "end", fill: C.muted, "font-size": 11 }, svg, Math.round(val));
    }

    const slotW = plotW / rows.length, barW = Math.min(30, Math.max(12, slotW * 0.26)), gap = 5, zeroY = yOf(0);
    const hasHi = Number.isInteger(o.highlightIdx) && o.highlightIdx >= 0 && o.highlightIdx < rows.length;
    const deltaUnit = o.unit === "%" ? "%p" : (o.unit || "");
    const labelGroup = mk("g", {}, svg);

    rows.forEach((d, idx) => {
      const cx = pad.left + slotW * (idx + 0.5), bVal = fin(d.baseline), cVal = fin(d.current);
      const curFill = hasHi && idx !== o.highlightIdx ? C.dim : C.accent;
      const drawBar = (x, val, fill, txtFill, bold) => {
        if (val === null) {
          mk("text", { x: x + barW / 2, y: zeroY - 6, "text-anchor": "middle", fill: C.muted, "font-size": 11 }, labelGroup, "—");
          return;
        }
        const yTop = Math.min(yOf(val), zeroY), bh = Math.max(1, Math.abs(zeroY - yOf(val)));
        mk("rect", { x: x.toFixed(1), y: yTop.toFixed(1), width: barW.toFixed(1), height: bh.toFixed(1), rx: 2, fill }, svg);
        mk("text", { x: (x + barW / 2).toFixed(1), y: Math.max(pad.top + 8, yTop - 5).toFixed(1), "text-anchor": "middle", fill: txtFill, "font-size": 11, "font-weight": bold ? 600 : 500, style: "paint-order:stroke;stroke:var(--chart-surface,#FFFFFF);stroke-width:3px;stroke-linejoin:round;" }, labelGroup, val.toFixed(1));
      };
      drawBar(cx - barW - gap / 2, bVal, C.base, C.muted, false);
      drawBar(cx + gap / 2, cVal, curFill, curFill, true);

      if (o.showDelta && bVal !== null && cVal !== null) {
        const diff = cVal - bVal, topY = Math.min(yOf(bVal), yOf(cVal));
        const dColor = Math.abs(diff) < 0.05 ? C.muted : (diff > 0 ? C.pos : C.neg);
        mk("text", { x: cx.toFixed(1), y: Math.max(pad.top - 2, topY - 19).toFixed(1), "text-anchor": "middle", fill: dColor, "font-size": 10.5, "font-weight": 600, style: "paint-order:stroke;stroke:var(--chart-surface,#FFFFFF);stroke-width:3px;" }, labelGroup, `${diff > 0 ? "+" : ""}${diff.toFixed(1)}${deltaUnit}`);
      }
      mk("text", { x: cx.toFixed(1), y: H - 10, "text-anchor": "middle", fill: hasHi && idx === o.highlightIdx ? C.ink : C.muted, "font-size": 11.5, "font-weight": hasHi && idx === o.highlightIdx ? 600 : 500 }, svg, d.label || `항목 ${idx + 1}`);
    });

    // Target line sits above bars, behind value labels
    if (tLine !== null) {
      const ty = yOf(tLine);
      svg.insertBefore(mk("line", { x1: pad.left, y1: ty, x2: W - pad.right, y2: ty, stroke: C.ink, "stroke-width": 1.25, "stroke-dasharray": "4 3" }), labelGroup);
    }
    svg.appendChild(labelGroup);
  }

  window.AIReportCharts.grouped_bar = renderGroupedBar;
  window.AIReportCharts.groupedBar = renderGroupedBar;
})();
