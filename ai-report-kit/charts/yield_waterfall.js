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

  function hasNum(v) {
    return v !== undefined && v !== null && v !== "" && isFinite(Number(v));
  }

  function fmtVal(v, unit, isDelta) {
    var abs = Math.abs(v);
    var numStr = abs >= 1000 ? abs.toFixed(0) : (Math.round(abs * 10) / 10).toFixed(unit === "%" || abs % 1 !== 0 ? 1 : 0);
    var suffix = isDelta && unit === "%" ? "%p" : (unit || "");
    if (isDelta) {
      var sign = v > 0 ? "+" : (v < 0 ? "-" : "");
      return sign + numStr + suffix;
    }
    return (v < 0 ? "-" : "") + numStr + suffix;
  }

  function fmtTick(v, unit) {
    var abs = Math.abs(v);
    var s = abs >= 1000 ? v.toFixed(0) : (Math.round(v * 10) / 10).toString();
    return unit ? s + unit : s;
  }

  function truncate(str, maxLen) {
    var s = String(str || "");
    return s.length > maxLen ? s.slice(0, maxLen - 1) + "…" : s;
  }

  function renderYieldWaterfall(containerEl, data, options) {
    if (!containerEl) return;
    options = options || {};
    containerEl.innerHTML = "";
    if (!Array.isArray(data) || !data.length) {
      renderEmpty(containerEl);
      return;
    }

    var items = [];
    var running = 0;
    var hasValidNum = false;

    for (var i = 0; i < data.length; i++) {
      var row = data[i];
      if (!row || typeof row !== "object") continue;
      var type = row.type === "total" ? "total" : "delta";
      var label = row.label !== undefined && row.label !== null ? String(row.label) : String(i + 1);

      if (hasNum(row.value)) {
        var val = Number(row.value);
        hasValidNum = true;
        if (type === "total") {
          items.push({ label: label, value: val, type: "total", start: 0, end: val });
          running = val;
        } else {
          var start = running;
          var end = running + val;
          items.push({ label: label, value: val, type: "delta", start: start, end: end });
          running = end;
        }
      } else if (type === "total" && hasValidNum) {
        items.push({ label: label, value: running, type: "total", start: 0, end: running });
      }
    }

    if (!items.length || !hasValidNum) {
      renderEmpty(containerEl);
      return;
    }

    var W = isFinite(Number(options.width)) && Number(options.width) > 120 ? Number(options.width) : 560;
    var H = isFinite(Number(options.height)) && Number(options.height) > 100 ? Number(options.height) : 240;
    var unit = options.unit !== undefined && options.unit !== null ? String(options.unit) : "%";

    var levels = [];
    items.forEach(function (it) {
      levels.push(it.end);
      if (it.type === "delta") levels.push(it.start);
    });
    var lo = Math.min.apply(null, levels);
    var hi = Math.max.apply(null, levels);

    var yMin, yMax;
    if (hasNum(options.yMin)) {
      yMin = Number(options.yMin);
    } else if (lo > 0 && (hi - lo) < hi * 0.45) {
      var span = Math.max(hi - lo, hi * 0.04, 1);
      yMin = Math.max(0, Math.floor((lo - span * 0.65) * 2) / 2);
    } else {
      var rawLo = Math.min(0, lo);
      var rawSpan = Math.max(hi - rawLo, 1);
      yMin = rawLo < 0 ? rawLo - rawSpan * 0.15 : 0;
    }

    if (hasNum(options.yMax)) {
      yMax = Number(options.yMax);
    } else {
      var topSpan = Math.max(hi - yMin, 1);
      yMax = hi + topSpan * 0.18;
      if (unit === "%" && hi <= 100 && yMax > 100 && hi + topSpan * 0.08 <= 100) {
        yMax = 100;
      }
    }
    if (yMax <= yMin) yMax = yMin + 1;

    var baseVal = (yMin <= 0 && yMax >= 0) ? 0 : yMin;
    var padL = 48, padR = 16, padT = 26, padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    function yPos(v) {
      return padT + ((yMax - v) / (yMax - yMin)) * plotH;
    }

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%",
      role: "img",
      "aria-label": "Yield Waterfall Chart",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    var gridSteps = 4;
    for (var g = 0; g <= gridSteps; g++) {
      var gv = yMin + ((yMax - yMin) * g) / gridSteps;
      var gy = yPos(gv);
      svg.appendChild(el("line", {
        x1: padL, y1: gy, x2: padL + plotW, y2: gy,
        stroke: g === 0 ? "var(--chart-base-line, #94A3B8)" : "var(--chart-grid, #E5E7EB)",
        "stroke-width": g === 0 ? "1" : "0.8"
      }));
      svg.appendChild(el("text", {
        x: padL - 7, y: gy + 3.5, "text-anchor": "end",
        fill: "var(--chart-muted, #6B7280)", "font-size": "9.5"
      }, fmtTick(gv, unit)));
    }

    var lastTotalIdx = -1;
    for (var t = items.length - 1; t >= 0; t--) {
      if (items[t].type === "total") {
        lastTotalIdx = t;
        break;
      }
    }

    var slotW = plotW / items.length;
    var barW = Math.min(54, Math.max(14, slotW * 0.56));
    var maxChars = Math.max(5, Math.floor(slotW / 7.2));

    var geom = items.map(function (it, idx) {
      var cx = padL + slotW * (idx + 0.5);
      var x = cx - barW / 2;
      var vStart = it.type === "total" ? baseVal : it.start;
      var vEnd = it.end;
      var y1 = yPos(vStart);
      var y2 = yPos(vEnd);
      var top = Math.min(y1, y2);
      var bottom = Math.max(y1, y2);
      var h = bottom - top;
      if (h < 2 && it.value !== 0) {
        if (vEnd >= vStart) top = bottom - 2;
        else bottom = top + 2;
        h = 2;
      }
      return { item: it, idx: idx, cx: cx, x: x, top: top, bottom: bottom, h: Math.max(1, h), yEnd: y2 };
    });

    // Dashed connector lines between consecutive bars
    for (var c = 0; c < geom.length - 1; c++) {
      var cur = geom[c];
      var nxt = geom[c + 1];
      svg.appendChild(el("line", {
        x1: cur.x + barW, y1: cur.yEnd,
        x2: nxt.x, y2: cur.yEnd,
        stroke: "var(--chart-base-line, #94A3B8)",
        "stroke-width": "1",
        "stroke-dasharray": "2 2"
      }));
    }

    // Bars and labels
    geom.forEach(function (gm) {
      var it = gm.item;
      var fill, opacity, textFill;

      if (it.type === "total") {
        var isFinal = gm.idx === lastTotalIdx && (gm.idx > 0 || items.length === 1);
        fill = isFinal ? "var(--chart-accent, #1E3A5F)" : "var(--chart-base, #CBD5E1)";
        opacity = "1";
        textFill = isFinal ? "var(--chart-accent, #1E3A5F)" : "var(--chart-ink, #1F2937)";
      } else if (it.value < 0) {
        fill = "var(--color-negative, #B91C1C)";
        opacity = "0.85";
        textFill = "var(--color-negative, #B91C1C)";
      } else {
        fill = "var(--color-positive, #15803D)";
        opacity = "0.85";
        textFill = "var(--color-positive, #15803D)";
      }

      svg.appendChild(el("rect", {
        x: gm.x.toFixed(1),
        y: gm.top.toFixed(1),
        width: barW.toFixed(1),
        height: gm.h.toFixed(1),
        rx: "2",
        fill: fill,
        "fill-opacity": opacity
      }));

      var valLabel = fmtVal(it.value, unit, it.type === "delta");
      var placeBelow = it.type === "delta" && it.value < 0 && (gm.bottom + 13 <= padT + plotH);
      var labelY = placeBelow ? gm.bottom + 12 : Math.max(padT - 6, gm.top - 6);

      svg.appendChild(el("text", {
        x: gm.cx.toFixed(1),
        y: labelY.toFixed(1),
        "text-anchor": "middle",
        fill: textFill,
        "font-size": "9.5",
        "font-weight": it.type === "total" ? "700" : "600",
        style: HALO
      }, valLabel));

      svg.appendChild(el("text", {
        x: gm.cx.toFixed(1),
        y: (H - 11).toFixed(1),
        "text-anchor": "middle",
        fill: it.type === "total" ? "var(--chart-ink, #1F2937)" : "var(--chart-muted, #6B7280)",
        "font-size": "9.5",
        "font-weight": it.type === "total" ? "600" : "400"
      }, truncate(it.label, maxChars)));
    });

    containerEl.appendChild(svg);
  }

  window.AIReportCharts = window.AIReportCharts || {};
  window.AIReportCharts.yield_waterfall = renderYieldWaterfall;
  window.AIReportCharts.yieldWaterfall = renderYieldWaterfall;
})();
