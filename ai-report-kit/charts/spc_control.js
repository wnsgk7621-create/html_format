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

  function fmtNum(v, unit) {
    var s = Math.abs(v) >= 100 ? v.toFixed(0) : (Math.round(v * 10) / 10).toString();
    return unit ? s + unit : s;
  }

  function renderSpcControl(containerEl, data, options) {
    if (!containerEl) return;
    options = options || {};
    containerEl.innerHTML = "";
    if (!Array.isArray(data) || !data.length) {
      containerEl.textContent = "—";
      return;
    }

    var pts = [];
    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      if (!row || typeof row !== "object") continue;
      var val = Number(row.value);
      if (!isFinite(val)) continue;
      pts.push({ x: row.x !== undefined && row.x !== null ? String(row.x) : String(i + 1), value: val });
    }
    if (!pts.length) {
      containerEl.textContent = "—";
      return;
    }

    var W = isFinite(Number(options.width)) && Number(options.width) > 120 ? Number(options.width) : 560;
    var H = isFinite(Number(options.height)) && Number(options.height) > 100 ? Number(options.height) : 240;
    var unit = options.unit ? String(options.unit) : "";

    var vals = pts.map(function (p) { return p.value; });
    var mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    var cl = isFinite(Number(options.cl)) ? Number(options.cl) : mean;
    var variance = vals.reduce(function (a, b) { return a + Math.pow(b - cl, 2); }, 0) / Math.max(1, vals.length);
    var sigma = Math.sqrt(variance) || Math.max(1, Math.abs(cl) * 0.05);
    var ucl = isFinite(Number(options.ucl)) ? Number(options.ucl) : cl + 3 * sigma;
    var lcl = isFinite(Number(options.lcl)) ? Number(options.lcl) : cl - 3 * sigma;

    var minV = Math.min.apply(null, vals.concat([lcl, cl]));
    var maxV = Math.max.apply(null, vals.concat([ucl, cl]));
    var padV = (maxV - minV) * 0.16 || 1;
    minV -= padV;
    maxV += padV;

    var padL = 46, padR = 74, padT = 26, padB = 30;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function xPos(idx) {
      return pts.length === 1 ? padL + plotW / 2 : padL + (idx / (pts.length - 1)) * plotW;
    }
    function yPos(v) {
      return padT + ((maxV - v) / (maxV - minV)) * plotH;
    }

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%",
      role: "img",
      "aria-label": "SPC Control Chart",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    var yUcl = yPos(ucl), yCl = yPos(cl), yLcl = yPos(lcl);
    svg.appendChild(el("rect", {
      x: padL, y: Math.min(yUcl, yLcl), width: plotW, height: Math.abs(yLcl - yUcl),
      fill: "var(--chart-accent, #1E3A5F)", "fill-opacity": "0.045"
    }));

    for (var g = 0; g <= 3; g++) {
      var gv = minV + ((maxV - minV) * g) / 3;
      var gy = yPos(gv);
      svg.appendChild(el("line", { x1: padL, y1: gy, x2: padL + plotW, y2: gy, stroke: "var(--chart-grid, #E5E7EB)", "stroke-width": "0.8" }));
      svg.appendChild(el("text", { x: padL - 7, y: gy + 3.5, "text-anchor": "end", fill: "var(--chart-muted, #6B7280)", "font-size": "9.5" }, fmtNum(gv, unit)));
    }

    var limits = [
      { y: yUcl, label: "UCL " + fmtNum(ucl, unit), color: "var(--color-negative, #B91C1C)", dash: "4 3" },
      { y: yCl, label: "CL " + fmtNum(cl, unit), color: "var(--chart-muted, #6B7280)", dash: "3 3" },
      { y: yLcl, label: "LCL " + fmtNum(lcl, unit), color: "var(--color-negative, #B91C1C)", dash: "4 3" }
    ];
    limits.forEach(function (lm) {
      svg.appendChild(el("line", {
        x1: padL, y1: lm.y, x2: padL + plotW, y2: lm.y,
        stroke: lm.color, "stroke-width": "1.1", "stroke-dasharray": lm.dash
      }));
      svg.appendChild(el("text", {
        x: padL + plotW + 6, y: lm.y + 3.5, fill: lm.color, "font-size": "9.5", "font-weight": "600"
      }, lm.label));
    });

    var polyPts = pts.map(function (p, idx) {
      return xPos(idx).toFixed(1) + "," + yPos(p.value).toFixed(1);
    }).join(" ");
    svg.appendChild(el("polyline", {
      points: polyPts, fill: "none", stroke: "var(--chart-accent, #1E3A5F)",
      "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round"
    }));

    var oocCount = 0;
    var step = Math.max(1, Math.ceil(pts.length / 8));
    pts.forEach(function (p, idx) {
      var cx = xPos(idx), cy = yPos(p.value);
      var isOoc = p.value > ucl || p.value < lcl;
      if (isOoc) {
        oocCount++;
        svg.appendChild(el("circle", { cx: cx, cy: cy, r: "6.5", fill: "none", stroke: "var(--color-negative, #B91C1C)", "stroke-width": "1.6" }));
        svg.appendChild(el("circle", { cx: cx, cy: cy, r: "3", fill: "var(--color-negative, #B91C1C)" }));
        var labelY = p.value > ucl ? Math.max(padT + 9, cy - 10) : Math.min(padT + plotH - 4, cy + 16);
        svg.appendChild(el("text", {
          x: cx, y: labelY, "text-anchor": "middle",
          fill: "var(--color-negative, #B91C1C)", "font-size": "9", "font-weight": "700"
        }, "OOC " + fmtNum(p.value, unit)));
      } else {
        svg.appendChild(el("circle", {
          cx: cx, cy: cy, r: "2.8", fill: "var(--chart-surface, #FFFFFF)",
          stroke: "var(--chart-accent, #1E3A5F)", "stroke-width": "1.6"
        }));
      }

      if (idx % step === 0 || idx === pts.length - 1) {
        svg.appendChild(el("text", {
          x: cx, y: H - 10, "text-anchor": "middle", fill: "var(--chart-muted, #6B7280)", "font-size": "9.5"
        }, p.x));
      }
    });

    svg.appendChild(el("text", {
      x: padL, y: 14, fill: oocCount ? "var(--color-negative, #B91C1C)" : "var(--chart-muted, #6B7280)",
      "font-size": "10", "font-weight": "600"
    }, oocCount ? ("OOC 감지: " + oocCount + "건") : "SPC 정상 범위 내"));

    containerEl.appendChild(svg);
  }

  window.AIReportCharts = window.AIReportCharts || {};
  window.AIReportCharts.spc_control = renderSpcControl;
  window.AIReportCharts.spcControl = renderSpcControl;
})();
