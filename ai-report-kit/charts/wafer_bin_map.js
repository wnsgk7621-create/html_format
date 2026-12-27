(function () {
  "use strict";

  var FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  var NS = "http://www.w3.org/2000/svg";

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

  function hash2d(x, y) {
    var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  }

  function buildGridDies(pattern) {
    var dies = [];
    var p = pattern || "edge-ring";
    for (var gy = -8; gy <= 8; gy++) {
      for (var gx = -8; gx <= 8; gx++) {
        var r = Math.sqrt(gx * gx + gy * gy);
        if (r > 8.15 || (gy === 8 && gx === 0)) continue;
        var normR = r / 8.15;
        var h = hash2d(gx, gy);
        var status = "pass";
        if (p === "edge-ring") {
          if (normR > 0.87 && h < 0.72) status = "fail";
          else if (normR > 0.80 && h < 0.42) status = "warn";
          else if (h < 0.025) status = "fail";
        } else if (p === "scratch") {
          var curve = 0.62 * gx - 1.1 + 0.06 * gx * gx;
          var d = Math.abs(gy - curve);
          if (gx >= -6 && gx <= 6 && d < 0.68) status = "fail";
          else if (gx >= -6 && gx <= 6 && d < 1.18 && h < 0.65) status = "warn";
          else if (h < 0.02) status = "fail";
        } else if (p === "cluster") {
          var dc = Math.sqrt(Math.pow(gx - 3.1, 2) + Math.pow(gy + 2.3, 2));
          if (dc < 2.1 && h < 0.88) status = "fail";
          else if (dc < 3.0 && h < 0.55) status = "warn";
          else if (h < 0.025) status = "fail";
        } else if (p === "center") {
          if (normR < 0.28 && h < 0.88) status = "fail";
          else if (normR < 0.41 && h < 0.58) status = "warn";
          else if (h < 0.02) status = "fail";
        } else {
          if (h < 0.06) status = "fail";
          else if (h < 0.11) status = "warn";
        }
        dies.push({ x: gx, y: gy, status: status });
      }
    }
    return dies;
  }

  function normalizeCustomDies(raw) {
    var xs = raw.map(function (d) { return Number(d.x); }).filter(isFinite);
    var ys = raw.map(function (d) { return Number(d.y); }).filter(isFinite);
    if (!xs.length || !ys.length) return [];
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var inGrid = minX >= -8.5 && maxX <= 8.5 && minY >= -8.5 && maxY <= 8.5;
    var spanX = maxX - minX || 1, spanY = maxY - minY || 1;
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var rx = Number(raw[i].x), ry = Number(raw[i].y);
      if (!isFinite(rx) || !isFinite(ry)) continue;
      var gx = inGrid ? rx : ((rx - minX) / spanX) * 14 - 7;
      var gy = inGrid ? ry : ((ry - minY) / spanY) * 14 - 7;
      if (Math.sqrt(gx * gx + gy * gy) > 8.2) continue;
      var st = raw[i].status === "fail" || raw[i].status === "warn" ? raw[i].status : "pass";
      out.push({ x: gx, y: gy, status: st });
    }
    return out;
  }

  function renderWaferBinMap(containerEl, data, options) {
    if (!containerEl) return;
    options = options || {};
    containerEl.innerHTML = "";
    var valid = data && typeof data === "object" && (
      isFinite(Number(data.yieldPct)) ||
      (Array.isArray(data.dies) && data.dies.length > 0) ||
      typeof data.pattern === "string"
    );
    if (!valid) {
      containerEl.textContent = "—";
      return;
    }

    var dies = Array.isArray(data.dies) && data.dies.length ? normalizeCustomDies(data.dies) : buildGridDies(data.pattern);
    if (!dies.length) {
      containerEl.textContent = "—";
      return;
    }

    var counts = { pass: 0, fail: 0, warn: 0 };
    dies.forEach(function (d) { counts[d.status] = (counts[d.status] || 0) + 1; });
    var yieldVal = isFinite(Number(data.yieldPct)) ? Number(data.yieldPct) : (counts.pass / dies.length) * 100;

    var cx = 136, cy = 152, R = 114, pitch = 12.6, cell = 10.6;
    var svg = el("svg", {
      viewBox: "0 0 360 300",
      width: "100%",
      role: "img",
      "aria-label": "Wafer Bin Map",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    var notchDx = 6, notchDy = Math.sqrt(R * R - notchDx * notchDx);
    var waferPath = "M " + (cx + notchDx).toFixed(2) + " " + (cy + notchDy).toFixed(2) +
      " A " + R + " " + R + " 0 1 0 " + (cx - notchDx).toFixed(2) + " " + (cy + notchDy).toFixed(2) +
      " L " + cx + " " + (cy + R - 7.5).toFixed(2) + " Z";

    svg.appendChild(el("path", {
      d: waferPath,
      fill: "var(--chart-surface, #FFFFFF)",
      stroke: "var(--chart-ink, #1F2937)",
      "stroke-width": "1.6"
    }));

    var colors = {
      pass: { fill: "var(--chart-accent, #1E3A5F)", opacity: "0.22", stroke: "var(--chart-accent, #1E3A5F)", sOp: "0.35" },
      fail: { fill: "var(--color-negative, #B91C1C)", opacity: "0.88", stroke: "var(--color-negative, #B91C1C)", sOp: "1" },
      warn: { fill: "var(--heat-warn-ink, #B45309)", opacity: "0.78", stroke: "var(--heat-warn-ink, #B45309)", sOp: "0.95" }
    };

    var dieGroup = el("g");
    dies.forEach(function (d) {
      var st = colors[d.status] || colors.pass;
      dieGroup.appendChild(el("rect", {
        x: (cx + d.x * pitch - cell / 2).toFixed(1),
        y: (cy + d.y * pitch - cell / 2).toFixed(1),
        width: cell,
        height: cell,
        rx: "1.6",
        fill: st.fill,
        "fill-opacity": st.opacity,
        stroke: st.stroke,
        "stroke-opacity": st.sOp,
        "stroke-width": "0.6"
      }));
    });
    svg.appendChild(dieGroup);

    var rx = 266;
    svg.appendChild(el("text", { x: rx, y: 46, fill: "var(--chart-muted, #6B7280)", "font-size": "10.5", "font-weight": "600" }, options.title || "WAFER YIELD"));
    svg.appendChild(el("text", { x: rx, y: 76, fill: "var(--chart-ink, #1F2937)", "font-size": "24", "font-weight": "700" }, yieldVal.toFixed(1) + "%"));
    svg.appendChild(el("text", { x: rx, y: 94, fill: "var(--chart-muted, #6B7280)", "font-size": "10" }, "총 " + dies.length + " dies"));

    if (data.defectSummary || data.pattern) {
      var summary = String(data.defectSummary || data.pattern);
      svg.appendChild(el("rect", { x: rx, y: 108, width: 84, height: 22, rx: "4", fill: "var(--chart-grid, #E5E7EB)", "fill-opacity": "0.55" }));
      svg.appendChild(el("text", { x: rx + 6, y: 122.5, fill: "var(--chart-ink, #1F2937)", "font-size": "9.5", "font-weight": "600" }, summary.length > 12 ? summary.slice(0, 12) + "…" : summary));
    }

    var legend = [
      { key: "pass", label: "정상", count: counts.pass },
      { key: "fail", label: "불량", count: counts.fail },
      { key: "warn", label: "주의", count: counts.warn }
    ];
    legend.forEach(function (item, idx) {
      var ly = 160 + idx * 28;
      var st = colors[item.key];
      svg.appendChild(el("rect", { x: rx, y: ly - 9, width: 10, height: 10, rx: "2", fill: st.fill, "fill-opacity": st.opacity, stroke: st.stroke, "stroke-width": "0.8" }));
      svg.appendChild(el("text", { x: rx + 16, y: ly, fill: "var(--chart-ink, #1F2937)", "font-size": "11", "font-weight": "500" }, item.label));
      svg.appendChild(el("text", { x: 350, y: ly, "text-anchor": "end", fill: "var(--chart-muted, #6B7280)", "font-size": "11", "font-weight": "600" }, item.count));
    });

    svg.appendChild(el("text", { x: cx, y: 286, "text-anchor": "middle", fill: "var(--chart-muted, #6B7280)", "font-size": "9.5" }, "Notch (6h)"));
    containerEl.appendChild(svg);
  }

  window.AIReportCharts = window.AIReportCharts || {};
  window.AIReportCharts.wafer_bin_map = renderWaferBinMap;
  window.AIReportCharts.waferBinMap = renderWaferBinMap;
})();
