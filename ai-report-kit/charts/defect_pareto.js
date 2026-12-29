(function () {
  "use strict";

  var FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  var NS = "http://www.w3.org/2000/svg";
  var HALO = "paint-order:stroke;stroke:var(--chart-surface, #FFFFFF);stroke-width:3px;stroke-linejoin:round;";

  function el(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }

  function renderEmpty(containerEl) {
    var d = document.createElement("div");
    d.setAttribute("style", "padding:20px 12px;text-align:center;color:var(--chart-muted, #6B7280);font-size:12px;font-family:" + FONT + ";");
    d.textContent = "표시할 데이터가 없습니다 (—)";
    containerEl.appendChild(d);
  }

  function niceMax(v) {
    if (v <= 0) return 4;
    var raw = v * 1.12;
    var exp = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var frac = raw / exp;
    var nice = frac <= 1 ? 1 : (frac <= 2 ? 2 : (frac <= 4 ? 4 : (frac <= 5 ? 5 : (frac <= 8 ? 8 : 10))));
    var ceil = nice * exp;
    return ceil < v ? v : ceil;
  }

  function fmtCount(v, unit) {
    var s = Math.abs(v) >= 100 || v % 1 === 0 ? Math.round(v).toLocaleString("en-US") : (Math.round(v * 10) / 10).toString();
    return unit ? s + unit : s;
  }

  function truncate(str, maxLen) {
    var s = String(str || "");
    return s.length > maxLen ? s.slice(0, maxLen - 1) + "…" : s;
  }

  function renderDefectPareto(containerEl, data, options) {
    if (!containerEl) return;
    options = options || {};
    containerEl.innerHTML = "";
    if (!Array.isArray(data) || !data.length) {
      renderEmpty(containerEl);
      return;
    }

    var rows = [];
    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      if (!row || typeof row !== "object") continue;
      if (row.count === undefined || row.count === null || row.count === "") continue;
      var cnt = Number(row.count);
      if (!isFinite(cnt) || cnt < 0) continue;
      rows.push({
        label: row.label !== undefined && row.label !== null ? String(row.label) : String(i + 1),
        count: cnt
      });
    }

    var totalCount = rows.reduce(function (acc, r) { return acc + r.count; }, 0);
    if (!rows.length || totalCount <= 0) {
      renderEmpty(containerEl);
      return;
    }

    var sortDesc = options.sortDescending !== false;
    if (sortDesc) {
      rows.sort(function (a, b) { return b.count - a.count; });
    }

    var W = isFinite(Number(options.width)) && Number(options.width) > 120 ? Number(options.width) : 560;
    var H = isFinite(Number(options.height)) && Number(options.height) > 100 ? Number(options.height) : 240;
    var unit = options.unit !== undefined && options.unit !== null ? String(options.unit) : "건";
    var threshold = options.threshold !== undefined && options.threshold !== null && isFinite(Number(options.threshold))
      ? Math.max(0, Math.min(100, Number(options.threshold)))
      : 80;

    var running = 0;
    var items = rows.map(function (r) {
      var cumBefore = (running / totalCount) * 100;
      running += r.count;
      var cumPct = (running / totalCount) * 100;
      return {
        label: r.label,
        count: r.count,
        cumBefore: cumBefore,
        cumPct: cumPct,
        isVitalFew: cumBefore < threshold
      };
    });

    var maxCount = Math.max.apply(null, items.map(function (it) { return it.count; }));
    var yMaxCount = niceMax(maxCount);

    var padL = 52, padR = 46, padT = 26, padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function yCount(c) {
      return padT + ((yMaxCount - c) / yMaxCount) * plotH;
    }
    function yPct(p) {
      return padT + ((100 - p) / 100) * plotH;
    }

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%",
      role: "img",
      "aria-label": "Defect Pareto Chart",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    // Horizontal gridlines & dual Y-axis ticks (0%, 25%, 50%, 75%, 100%)
    var pctTicks = [0, 25, 50, 75, 100];
    pctTicks.forEach(function (pct, idx) {
      var gy = yPct(pct);
      var countTick = (yMaxCount * pct) / 100;
      svg.appendChild(el("line", {
        x1: padL, y1: gy, x2: padL + plotW, y2: gy,
        stroke: idx === 0 ? "var(--chart-base-line, #94A3B8)" : "var(--chart-grid, #E5E7EB)",
        "stroke-width": idx === 0 ? "1" : "0.8"
      }));
      svg.appendChild(el("text", {
        x: padL - 7, y: gy + 3.5, "text-anchor": "end",
        fill: "var(--chart-muted, #6B7280)", "font-size": "9.5"
      }, fmtCount(countTick, unit)));
      svg.appendChild(el("text", {
        x: padL + plotW + 7, y: gy + 3.5, "text-anchor": "start",
        fill: "var(--chart-muted, #6B7280)", "font-size": "9.5"
      }, pct + "%"));
    });

    var slotW = plotW / items.length;
    var barW = Math.min(54, Math.max(14, slotW * 0.56));
    var maxChars = Math.max(5, Math.floor(slotW / 7.2));

    var pts = items.map(function (it, idx) {
      var cx = padL + slotW * (idx + 0.5);
      var x = cx - barW / 2;
      var barY = yCount(it.count);
      var barH = Math.max(1, (padT + plotH) - barY);
      var py = yPct(it.cumPct);
      return { item: it, idx: idx, cx: cx, x: x, barY: barY, barH: barH, py: py };
    });

    // Bars
    pts.forEach(function (p) {
      svg.appendChild(el("rect", {
        x: p.x.toFixed(1),
        y: p.barY.toFixed(1),
        width: barW.toFixed(1),
        height: p.barH.toFixed(1),
        rx: "2",
        fill: p.item.isVitalFew ? "var(--chart-accent, #1E3A5F)" : "var(--chart-base, #CBD5E1)"
      }));

      // Subtle count label inside/above bar if space allows without hitting cumulative dot
      var countY = p.barH >= 18 ? p.barY + 12 : p.barY - 5;
      var insideBar = p.barH >= 18;
      var nearDot = Math.abs(countY - p.py) < 11;
      if (!nearDot) {
        svg.appendChild(el("text", {
          x: p.cx.toFixed(1),
          y: countY.toFixed(1),
          "text-anchor": "middle",
          fill: insideBar && p.item.isVitalFew ? "var(--chart-surface, #FFFFFF)" : "var(--chart-ink, #1F2937)",
          "font-size": "9",
          "font-weight": "600",
          style: insideBar && p.item.isVitalFew ? "" : HALO
        }, fmtCount(p.item.count, "")));
      }

      svg.appendChild(el("text", {
        x: p.cx.toFixed(1),
        y: (H - 11).toFixed(1),
        "text-anchor": "middle",
        fill: p.item.isVitalFew ? "var(--chart-ink, #1F2937)" : "var(--chart-muted, #6B7280)",
        "font-size": "9.5",
        "font-weight": p.item.isVitalFew ? "600" : "400"
      }, truncate(p.item.label, maxChars)));
    });

    // Threshold reference line (default 80%)
    var yThresh = yPct(threshold);
    svg.appendChild(el("line", {
      x1: padL, y1: yThresh, x2: padL + plotW, y2: yThresh,
      stroke: "var(--color-negative, #B91C1C)",
      "stroke-width": "1.1",
      "stroke-dasharray": "4 3"
    }));
    svg.appendChild(el("text", {
      x: padL + 4, y: Math.max(padT + 9, yThresh - 4),
      "text-anchor": "start",
      fill: "var(--color-negative, #B91C1C)",
      "font-size": "9.5",
      "font-weight": "600",
      style: HALO
    }, Math.round(threshold) + "% 기준"));

    // Cumulative percentage polyline
    var polyPoints = pts.map(function (p) {
      return p.cx.toFixed(1) + "," + p.py.toFixed(1);
    }).join(" ");
    svg.appendChild(el("polyline", {
      points: polyPoints,
      fill: "none",
      stroke: "var(--chart-ink, #1F2937)",
      "stroke-width": "1.8",
      "stroke-linejoin": "round",
      "stroke-linecap": "round"
    }));

    // Determine key indices for % labels
    var crossIdx = -1;
    for (var k = 0; k < pts.length; k++) {
      if (pts[k].item.cumPct >= threshold) {
        crossIdx = k;
        break;
      }
    }

    pts.forEach(function (p, idx) {
      svg.appendChild(el("circle", {
        cx: p.cx.toFixed(1),
        cy: p.py.toFixed(1),
        r: "3",
        fill: "var(--chart-surface, #FFFFFF)",
        stroke: "var(--chart-ink, #1F2937)",
        "stroke-width": "1.6"
      }));

      var showPct = pts.length <= 7 || idx === 0 || idx === crossIdx || idx === pts.length - 1;
      if (showPct) {
        var pctY = p.py <= padT + 14 ? p.py + 14 : p.py - 7;
        svg.appendChild(el("text", {
          x: p.cx.toFixed(1),
          y: pctY.toFixed(1),
          "text-anchor": "middle",
          fill: "var(--chart-ink, #1F2937)",
          "font-size": "9",
          "font-weight": "600",
          style: HALO
        }, Math.round(p.item.cumPct) + "%"));
      }
    });

    containerEl.appendChild(svg);
  }

  window.AIReportCharts = window.AIReportCharts || {};
  window.AIReportCharts.defect_pareto = renderDefectPareto;
  window.AIReportCharts.defectPareto = renderDefectPareto;
})();
