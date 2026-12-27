(function () {
  "use strict";

  var FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",-apple-system,sans-serif';
  var NS = "http://www.w3.org/2000/svg";
  var seq = 0;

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

  function renderArch2d(containerEl, data, options) {
    var noop = { setFocus: function () {}, reset: function () {} };
    if (!containerEl) return noop;
    options = options || {};
    containerEl.innerHTML = "";
    if (!data || typeof data !== "object" || !Array.isArray(data.nodes) || !data.nodes.length) {
      containerEl.textContent = "—";
      return noop;
    }

    var uid = "arch2d_" + (++seq);
    var svg = el("svg", {
      viewBox: "0 0 680 310",
      width: "100%",
      role: "img",
      "aria-label": options.title || "2D System Architecture Diagram",
      style: "display:block;font-family:" + FONT + ";font-variant-numeric:tabular-nums;"
    });

    var defs = el("defs");
    function addMarker(id, color) {
      var m = el("marker", { id: id, viewBox: "0 0 10 10", refX: "8.5", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto" });
      m.appendChild(el("path", { d: "M 0 1.5 L 9 5 L 0 8.5 z", fill: color }));
      defs.appendChild(m);
    }
    addMarker(uid + "_arr", "var(--chart-muted, #6B7280)");
    addMarker(uid + "_arr_hi", "var(--chart-accent, #1E3A5F)");
    svg.appendChild(defs);

    var colX = [16, 242, 468], colW = 196, nodeW = 168, nodeH = 68;
    var rowY = [46, 148];

    (data.groups || []).forEach(function (g) {
      var c = Math.max(0, Math.min(2, Number(g.col) || 0));
      svg.appendChild(el("rect", {
        x: colX[c], y: 14, width: colW, height: 224, rx: "10",
        fill: "var(--chart-surface, #FFFFFF)", stroke: "var(--chart-grid, #E5E7EB)",
        "stroke-width": "1.2", "stroke-dasharray": "4 3"
      }));
      svg.appendChild(el("text", {
        x: colX[c] + 12, y: 31, fill: "var(--chart-muted, #6B7280)",
        "font-size": "10", "font-weight": "700", "letter-spacing": "0.03em"
      }, g.title || ""));
    });

    var colCounts = [0, 0, 0];
    data.nodes.forEach(function (n) { colCounts[Math.max(0, Math.min(2, Number(n.col) || 0))]++; });

    var nodeMap = {};
    var nodeEls = [];
    data.nodes.forEach(function (n) {
      var c = Math.max(0, Math.min(2, Number(n.col) || 0));
      var r = n.row === 1 ? 1 : 0;
      var x = colX[c] + (colW - nodeW) / 2;
      var y = (colCounts[c] === 1 && n.row === undefined) ? 97 : rowY[r];
      nodeMap[n.id] = { x: x, y: y, w: nodeW, h: nodeH, cx: x + nodeW / 2, cy: y + nodeH / 2, col: c, row: r, data: n };
    });

    var edgeEls = [];
    function drawBadge(g, x, y, text) {
      if (!text) return null;
      var bw = Math.min(130, Math.max(40, text.length * 6.2 + 12));
      var rect = el("rect", {
        x: (x - bw / 2).toFixed(1), y: (y - 9).toFixed(1), width: bw.toFixed(1), height: "18", rx: "9",
        fill: "var(--chart-surface, #FFFFFF)", stroke: "var(--chart-grid, #E5E7EB)", "stroke-width": "1"
      });
      var label = el("text", {
        x: x.toFixed(1), y: (y + 3.2).toFixed(1), "text-anchor": "middle",
        fill: "var(--chart-muted, #6B7280)", "font-size": "9", "font-weight": "600"
      }, text);
      g.appendChild(rect);
      g.appendChild(label);
      return { rect: rect, label: label };
    }

    (data.edges || []).forEach(function (e) {
      var a = nodeMap[e.from], b = nodeMap[e.to];
      if (!a || !b) return;
      var g = el("g");
      var d, bx, by;
      if (a.col === b.col) {
        var down = b.y > a.y;
        var y1 = down ? a.y + a.h : a.y, y2 = down ? b.y : b.y + b.h;
        d = "M " + a.cx + " " + y1 + " L " + b.cx + " " + y2;
        bx = a.cx; by = (y1 + y2) / 2;
      } else {
        var right = b.col > a.col;
        var x1 = right ? a.x + a.w : a.x, x2 = right ? b.x : b.x + b.w;
        var mx = (x1 + x2) / 2;
        d = Math.abs(a.cy - b.cy) < 2
          ? "M " + x1 + " " + a.cy + " L " + x2 + " " + b.cy
          : "M " + x1 + " " + a.cy + " L " + mx + " " + a.cy + " L " + mx + " " + b.cy + " L " + x2 + " " + b.cy;
        bx = mx; by = (a.cy + b.cy) / 2 - (Math.abs(a.cy - b.cy) < 2 ? 11 : 0);
      }
      var path = el("path", {
        d: d, fill: "none", stroke: "var(--chart-muted, #6B7280)",
        "stroke-width": "1.4", "marker-end": "url(#" + uid + "_arr)"
      });
      g.appendChild(path);
      var badge = drawBadge(g, bx, by, e.label);
      svg.appendChild(g);
      edgeEls.push({ g: g, path: path, badge: badge, step: e.step });
    });

    if (data.feedback && nodeMap[data.feedback.from] && nodeMap[data.feedback.to]) {
      var fa = nodeMap[data.feedback.from], fb = nodeMap[data.feedback.to];
      var fg = el("g"), fy = 278;
      var fd = "M " + fa.cx + " " + (fa.y + fa.h) + " L " + fa.cx + " " + fy + " L " + fb.cx + " " + fy + " L " + fb.cx + " " + (fb.y + fb.h + 2);
      var fpath = el("path", {
        d: fd, fill: "none", stroke: "var(--chart-muted, #6B7280)",
        "stroke-width": "1.35", "stroke-dasharray": "5 3", "marker-end": "url(#" + uid + "_arr)"
      });
      fg.appendChild(fpath);
      var fbadge = drawBadge(fg, (fa.cx + fb.cx) / 2, fy, data.feedback.label);
      svg.appendChild(fg);
      edgeEls.push({ g: fg, path: fpath, badge: fbadge, step: data.feedback.step });
    }

    data.nodes.forEach(function (n) {
      var m = nodeMap[n.id];
      var g = el("g");
      var box = el("rect", {
        x: m.x, y: m.y, width: m.w, height: m.h, rx: "8",
        fill: "var(--chart-surface, #FFFFFF)", stroke: "var(--chart-ink, #1F2937)", "stroke-width": "1.2"
      });
      var title = el("text", { x: m.x + 12, y: m.y + 28, fill: "var(--chart-ink, #1F2937)", "font-size": "12", "font-weight": "700" }, n.title || n.id);
      var sub = el("text", { x: m.x + 12, y: m.y + 47, fill: "var(--chart-muted, #6B7280)", "font-size": "10" }, n.sub || "");
      g.appendChild(box);
      g.appendChild(title);
      g.appendChild(sub);
      svg.appendChild(g);
      nodeEls.push({ g: g, box: box, title: title, sub: sub, step: n.step });
    });

    function applyFocus(stepIdx) {
      var hasFocus = stepIdx !== null && stepIdx !== undefined && isFinite(Number(stepIdx));
      var target = hasFocus ? Number(stepIdx) : null;
      nodeEls.forEach(function (item) {
        var active = !hasFocus || item.step === target;
        item.box.setAttribute("stroke", hasFocus && active ? "var(--chart-accent, #1E3A5F)" : (hasFocus ? "var(--chart-grid, #E5E7EB)" : "var(--chart-ink, #1F2937)"));
        item.box.setAttribute("stroke-width", hasFocus && active ? "2" : "1.2");
        item.title.setAttribute("fill", active ? "var(--chart-ink, #1F2937)" : "var(--chart-muted, #6B7280)");
        item.g.setAttribute("opacity", active ? "1" : "0.52");
      });
      edgeEls.forEach(function (item) {
        var active = !hasFocus || item.step === target;
        var hi = hasFocus && active;
        item.path.setAttribute("stroke", hi ? "var(--chart-accent, #1E3A5F)" : "var(--chart-muted, #6B7280)");
        item.path.setAttribute("stroke-width", hi ? "2" : "1.4");
        item.path.setAttribute("marker-end", "url(#" + uid + (hi ? "_arr_hi)" : "_arr)"));
        if (item.badge) {
          item.badge.rect.setAttribute("stroke", hi ? "var(--chart-accent, #1E3A5F)" : "var(--chart-grid, #E5E7EB)");
          item.badge.label.setAttribute("fill", hi ? "var(--chart-accent, #1E3A5F)" : "var(--chart-muted, #6B7280)");
        }
        item.g.setAttribute("opacity", active ? "1" : "0.32");
      });
    }

    containerEl.appendChild(svg);
    return {
      setFocus: function (stepIdx) { applyFocus(stepIdx); },
      reset: function () { applyFocus(null); }
    };
  }

  window.AIReportDiagrams = window.AIReportDiagrams || {};
  window.AIReportDiagrams.arch_2d = renderArch2d;
  window.AIReportDiagrams.arch2d = renderArch2d;
})();
