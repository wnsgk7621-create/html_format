/**
 * ai-report-kit | charts/stacked_bar.js
 * Signature: window.AIReportCharts.stacked_bar(el, data, opts) (alias: stackedBar)
 * Data: { categories: ["Q1", "Q2"], series: [{ name: "정상", values: [82, 86] }, ...] }
 * Options: { orientation: "horizontal", showPercent: true, highlightSeriesIdx: 0, height: 220, width: 560 }
 */
(function () {
  window.AIReportCharts = window.AIReportCharts || {};
  const NS = "http://www.w3.org/2000/svg";
  const FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  const C = { ink: "#1F2937", muted: "#6B7280", accent: "#1E3A5F", grays: ["#64748B", "#CBD5E1", "#E2E8F0", "#F1F5F9"], light: "#FFFFFF" };
  const finPos = (v) => (v === null || v === undefined || v === "" ? 0 : (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0));
  const mk = (tag, attrs, parent, txt) => {
    const el = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (txt !== undefined) el.textContent = String(txt);
    if (parent) parent.appendChild(el);
    return el;
  };

  function renderStackedBar(containerEl, data, options = {}) {
    if (!containerEl) return;
    containerEl.textContent = "";
    const o = Object.assign({ orientation: "horizontal", showPercent: true, highlightSeriesIdx: 0, height: 220, width: 560 }, options || {});
    const W = Number.isFinite(Number(o.width)) && Number(o.width) > 160 ? Number(o.width) : 560;
    const H = Number.isFinite(Number(o.height)) && Number(o.height) > 100 ? Number(o.height) : 220;
    const svg = mk("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": "100% 구성비 스택 막대 차트", style: `display:block;max-width:100%;height:auto;font-family:${FONT};font-variant-numeric:tabular-nums;` }, containerEl);

    const cats = data && Array.isArray(data.categories) ? data.categories : [];
    const series = data && Array.isArray(data.series) ? data.series.filter((s) => s && Array.isArray(s.values)) : [];
    if (!cats.length || !series.length) {
      mk("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: C.muted, "font-size": 12.5 }, svg, "표시할 데이터가 없습니다 (—)");
      return;
    }

    let gPtr = 0;
    const pal = series.map((_, i) => (i === o.highlightSeriesIdx
      ? { fill: C.accent, txt: C.light }
      : { fill: C.grays[gPtr % C.grays.length], txt: gPtr++ === 0 ? C.light : C.ink }));

    let lx = 12;
    series.forEach((s, i) => {
      const name = s.name || `시리즈 ${i + 1}`;
      mk("rect", { x: lx, y: 9, width: 10, height: 10, rx: 1.5, fill: pal[i].fill }, svg);
      mk("text", { x: lx + 14, y: 17.5, fill: i === o.highlightSeriesIdx ? C.ink : C.muted, "font-size": 11.5, "font-weight": i === o.highlightSeriesIdx ? 600 : 500 }, svg, name);
      lx += name.length * 10 + 28;
    });

    if (o.orientation === "vertical") {
      const pad = { top: 34, right: 16, bottom: 30, left: 38 }, plotW = W - pad.left - pad.right, plotH = H - pad.top - pad.bottom;
      const slotW = plotW / cats.length, barW = Math.min(46, Math.max(20, slotW * 0.46));
      [0, 50, 100].forEach((p) => {
        const y = pad.top + plotH - (p / 100) * plotH;
        mk("line", { x1: pad.left, y1: y, x2: W - pad.right, y2: y, stroke: "#E5E7EB", "stroke-width": 1 }, svg);
        mk("text", { x: pad.left - 6, y: y + 3.5, "text-anchor": "end", fill: C.muted, "font-size": 10.5 }, svg, `${p}%`);
      });
      cats.forEach((cat, ci) => {
        const total = series.reduce((a, s) => a + finPos(s.values[ci]), 0);
        const bx = pad.left + slotW * (ci + 0.5) - barW / 2;
        let cy = pad.top + plotH;
        if (total > 0) {
          series.forEach((s, si) => {
            const pct = (finPos(s.values[ci]) / total) * 100, sh = (pct / 100) * plotH;
            cy -= sh;
            if (sh > 0.5) {
              mk("rect", { x: bx.toFixed(1), y: cy.toFixed(1), width: barW.toFixed(1), height: sh.toFixed(1), fill: pal[si].fill }, svg);
              if (o.showPercent && pct >= 10) mk("text", { x: (bx + barW / 2).toFixed(1), y: (cy + sh / 2 + 4).toFixed(1), "text-anchor": "middle", fill: pal[si].txt, "font-size": 11, "font-weight": 600 }, svg, `${Math.round(pct)}%`);
            }
          });
        } else {
          mk("text", { x: (bx + barW / 2).toFixed(1), y: pad.top + plotH / 2, "text-anchor": "middle", fill: C.muted, "font-size": 11 }, svg, "—");
        }
        mk("text", { x: (bx + barW / 2).toFixed(1), y: H - 8, "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 500 }, svg, cat);
      });
    } else {
      const pad = { top: 34, right: 16, bottom: 24, left: 60 }, plotW = W - pad.left - pad.right, plotH = H - pad.top - pad.bottom;
      const rowH = plotH / cats.length, barH = Math.min(28, Math.max(16, rowH * 0.58));
      cats.forEach((cat, ci) => {
        const total = series.reduce((a, s) => a + finPos(s.values[ci]), 0);
        const by = pad.top + rowH * ci + (rowH - barH) / 2;
        mk("text", { x: pad.left - 10, y: by + barH / 2 + 4, "text-anchor": "end", fill: C.ink, "font-size": 12, "font-weight": 500 }, svg, cat);
        if (total <= 0) { mk("text", { x: pad.left + 8, y: by + barH / 2 + 4, fill: C.muted, "font-size": 11 }, svg, "—"); return; }
        let cx = pad.left;
        series.forEach((s, si) => {
          const pct = (finPos(s.values[ci]) / total) * 100, sw = (pct / 100) * plotW;
          if (sw > 0.5) {
            mk("rect", { x: cx.toFixed(1), y: by.toFixed(1), width: sw.toFixed(1), height: barH.toFixed(1), fill: pal[si].fill }, svg);
            if (o.showPercent && pct >= 10) mk("text", { x: (cx + sw / 2).toFixed(1), y: (by + barH / 2 + 4).toFixed(1), "text-anchor": "middle", fill: pal[si].txt, "font-size": 11, "font-weight": 600 }, svg, `${Math.round(pct)}%`);
            cx += sw;
          }
        });
      });
      [0, 50, 100].forEach((p) => {
        mk("text", { x: (pad.left + (p / 100) * plotW).toFixed(1), y: H - 6, "text-anchor": p === 0 ? "start" : (p === 100 ? "end" : "middle"), fill: C.muted, "font-size": 10.5 }, svg, `${p}%`);
      });
    }
  }

  window.AIReportCharts.stacked_bar = renderStackedBar;
  window.AIReportCharts.stackedBar = renderStackedBar;
})();
