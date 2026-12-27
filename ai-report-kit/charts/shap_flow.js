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

  function toneColor(tone) {
    if (tone === "accent") return "var(--chart-accent, #1E3A5F)";
    if (tone === "warn") return "var(--heat-warn-ink, #B45309)";
    return "var(--chart-muted, #6B7280)";
  }

  function renderShapFlow(containerEl, data, options) {
    if (!containerEl) return;
    options = options || {};
    containerEl.innerHTML = "";
    if (!data || typeof data !== "object" || !Array.isArray(data.features)) {
      containerEl.textContent = "—";
      return;
    }

    var features = data.features.filter(function (f) {
      return f && typeof f === "object" && isFinite(Number(f.share)) && Number(f.share) > 0;
    }).map(function (f) {
      return { name: String(f.name || "Feature"), share: Number(f.share), tone: f.tone || "neutral" };
    });

    if (!features.length) {
      containerEl.textContent = "—";
      return;
    }

    var totalShare = features.reduce(function (s, f) { return s + f.share; }, 0);
    var W = 560, H = 240;
    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%",
      role: "img",
      "aria-label": "SHAP Feature Attribution Flow",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    var leftBarX = 168, barW = 7, rightBarX = 406;
    var topY = 24, bottomY = 216, availH = bottomY - topY;
    var gap = features.length > 1 ? Math.min(12, Math.max(4, Math.floor(48 / features.length))) : 0;
    var usableLeftH = Math.max(40, availH - gap * (features.length - 1));
    var targetH = Math.min(148, Math.max(76, usableLeftH * 0.78));
    var targetTop = topY + (availH - targetH) / 2;

    var curL = topY, curR = targetTop;
    var midX = (leftBarX + barW + rightBarX) / 2;

    features.forEach(function (f) {
      var ratio = f.share / totalShare;
      var hL = Math.max(8, ratio * usableLeftH);
      var hR = Math.max(3, ratio * targetH);
      var col = toneColor(f.tone);

      var x0 = leftBarX + barW, x1 = rightBarX;
      var y0t = curL, y0b = curL + hL;
      var y1t = curR, y1b = curR + hR;

      var ribbonPath = "M " + x0 + " " + y0t.toFixed(1) +
        " C " + midX.toFixed(1) + " " + y0t.toFixed(1) + ", " + midX.toFixed(1) + " " + y1t.toFixed(1) + ", " + x1 + " " + y1t.toFixed(1) +
        " L " + x1 + " " + y1b.toFixed(1) +
        " C " + midX.toFixed(1) + " " + y1b.toFixed(1) + ", " + midX.toFixed(1) + " " + y0b.toFixed(1) + ", " + x0 + " " + y0b.toFixed(1) + " Z";

      svg.appendChild(el("path", {
        d: ribbonPath,
        fill: col,
        "fill-opacity": f.tone === "accent" ? "0.26" : "0.18",
        stroke: col,
        "stroke-opacity": "0.35",
        "stroke-width": "0.7"
      }));

      svg.appendChild(el("rect", { x: leftBarX, y: y0t.toFixed(1), width: barW, height: hL.toFixed(1), rx: "2", fill: col }));
      svg.appendChild(el("rect", { x: rightBarX, y: y1t.toFixed(1), width: barW, height: hR.toFixed(1), rx: "1.5", fill: col }));

      var labelY = y0t + hL / 2 + 3.5;
      var nameText = f.name.length > 16 ? f.name.slice(0, 15) + "…" : f.name;
      svg.appendChild(el("text", {
        x: leftBarX - 42, y: labelY, "text-anchor": "end",
        fill: "var(--chart-ink, #1F2937)", "font-size": "11", "font-weight": f.tone === "accent" ? "600" : "500"
      }, nameText));
      svg.appendChild(el("text", {
        x: leftBarX - 8, y: labelY, "text-anchor": "end",
        fill: col, "font-size": "10.5", "font-weight": "700"
      }, Math.round(f.share) + "%"));

      curL += hL + gap;
      curR += hR;
    });

    var boxX = rightBarX + barW + 8, boxW = W - boxX - 12;
    svg.appendChild(el("rect", {
      x: boxX, y: targetTop - 4, width: boxW, height: targetH + 8, rx: "8",
      fill: "var(--chart-surface, #FFFFFF)", stroke: "var(--chart-accent, #1E3A5F)", "stroke-width": "1.5"
    }));
    svg.appendChild(el("text", {
      x: boxX + boxW / 2, y: targetTop + targetH / 2 - 8, "text-anchor": "middle",
      fill: "var(--chart-muted, #6B7280)", "font-size": "10.5", "font-weight": "600"
    }, data.targetLabel || "예측 결과"));
    svg.appendChild(el("text", {
      x: boxX + boxW / 2, y: targetTop + targetH / 2 + 18, "text-anchor": "middle",
      fill: "var(--chart-ink, #1F2937)", "font-size": "21", "font-weight": "700"
    }, data.targetValue !== undefined && data.targetValue !== null ? String(data.targetValue) : "—"));

    containerEl.appendChild(svg);
  }

  window.AIReportCharts = window.AIReportCharts || {};
  window.AIReportCharts.shap_flow = renderShapFlow;
  window.AIReportCharts.shapFlow = renderShapFlow;
})();
