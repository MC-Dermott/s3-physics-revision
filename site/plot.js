/* Tap-to-plot graph grid for the Skills questions. Same geometry as content/graph_skills.py: nx by ny large squares, each of 5 small ones.
   window.PLOT.mount(element, spec, report): spec.kind is "points" (plot the results) or "fit" (draw the line of best fit). */
(function (root) {
  const W = 520, H = 420, LEFT = 64, RIGHT = 14, TOP = 14, BOTTOM = 56;
  const tidy = v => Number(v.toFixed(4));

  /* Marking, in small squares: kept pure so tests can run it. */
  const units = (spec, [x, y]) => [Math.round(x / (spec.xstep / 5)), Math.round(y / (spec.ystep / 5))];
  function markPoints(spec, marks) {                 // marks in small squares
    const want = spec.points.map(p => units(spec, p).join());
    const wrong = marks.filter(m => !want.includes(m.join()));
    const right = marks.length - wrong.length;
    return {ok: right === want.length && !wrong.length, right, wrong};
  }
  function markLine(spec, ends) {                    // two ends in small squares
    const [[a, b], [c, d]] = ends, dx = spec.xstep / 5, dy = spec.ystep / 5;
    if (a === c) return {ok: false, why: "Your line is straight up. Tap two places with different x values."};
    const m = (d - b) * dy / ((c - a) * dx), k = b * dy - m * a * dx, [fm, fc] = spec.fit;
    const off = [spec.points[0][0], spec.points[spec.points.length - 1][0]].map(x => (m * x + k) - (fm * x + fc));
    if (off.every(e => Math.abs(e) <= 1.6 * dy)) return {ok: true};
    if (off.every(e => e > 0)) return {ok: false, why: "Your line is too high: have about as many crosses above it as below."};
    if (off.every(e => e < 0)) return {ok: false, why: "Your line is too low: have about as many crosses above it as below."};
    return {ok: false, why: "Your line is too steep or too flat. Follow the pattern of all the crosses."};
  }

  function mount(parent, spec, report) {
    const NS = "http://www.w3.org/2000/svg", xmax = spec.xstep * spec.nx, ymax = spec.ystep * spec.ny;
    const X = i => LEFT + i / (spec.nx * 5) * (W - LEFT - RIGHT), Y = j => H - BOTTOM - j / (spec.ny * 5) * (H - BOTTOM - TOP);
    const node = (parentNode, tag, attrs, text) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (text !== undefined) e.textContent = text;
      return parentNode.appendChild(e);
    };
    const html = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    };
    const fit = spec.kind === "fit";
    parent.appendChild(html("p", "soft small", fit ? "Draw your line as you would with a ruler: press where it starts, drag to the other end and let go. You can also tap the two ends. Drag a blue dot to move it."
      : "Tap the grid to mark each result with a cross. Tap a cross again to remove it."));
    const svg = node(parent, "svg", {viewBox: `0 0 ${W} ${H}`, class: fit ? "plotgrid fit" : "plotgrid", role: "img", "aria-label": `Graph grid: ${spec.yl} against ${spec.xl}`});
    node(svg, "rect", {width: W, height: H, fill: "#fff"});
    const line = (g, x1, y1, x2, y2, stroke, width, dash) => node(g, "line", {x1, y1, x2, y2, stroke, "stroke-width": width, "stroke-dasharray": dash || "none"});
    for (let i = 0; i <= spec.nx * 5; i++) line(svg, X(i), Y(0), X(i), Y(spec.ny * 5), i % 5 ? "#e6ebf1" : "#b9c4d0", 1);
    for (let j = 0; j <= spec.ny * 5; j++) line(svg, X(0), Y(j), X(spec.nx * 5), Y(j), j % 5 ? "#e6ebf1" : "#b9c4d0", 1);
    line(svg, X(0), Y(0), X(spec.nx * 5), Y(0), "#222", 2);
    line(svg, X(0), Y(0), X(0), Y(spec.ny * 5), "#222", 2);
    const label = (x, y, s, attrs) => node(svg, "text", Object.assign({x, y, fill: "#222", "font-size": 13, "text-anchor": "middle"}, attrs), s);
    for (let i = 0; i <= spec.nx; i++) label(X(i * 5), H - BOTTOM + 18, tidy(i * spec.xstep));
    for (let j = 0; j <= spec.ny; j++) label(LEFT - 8, Y(j * 5) + 4, tidy(j * spec.ystep), {"text-anchor": "end"});
    label((LEFT + W - RIGHT) / 2, H - 14, spec.xl);
    label(0, 0, spec.yl, {transform: `translate(18 ${(TOP + H - BOTTOM) / 2}) rotate(-90)`});

    const given = node(svg, "g", {}), shown = node(svg, "g", {}), mine = node(svg, "g", {});
    const cross = (g, [i, j], colour) => {
      line(g, X(i) - 5, Y(j) - 5, X(i) + 5, Y(j) + 5, colour, 2.4);
      line(g, X(i) - 5, Y(j) + 5, X(i) + 5, Y(j) - 5, colour, 2.4);
    };
    const across = (g, m, c, colour, dash) => {      // y = mx + c, clipped to the grid
      let a = 0, b = xmax;
      if (m > 0) { a = Math.max(a, -c / m); b = Math.min(b, (ymax - c) / m); }
      else if (m < 0) { a = Math.max(a, (ymax - c) / m); b = Math.min(b, -c / m); }
      const px = x => X(x / (spec.xstep / 5)), py = x => Y((m * x + c) / (spec.ystep / 5));
      if (b > a) line(g, px(a), py(a), px(b), py(b), colour, 2.5, dash);
    };
    if (fit) spec.points.forEach(p => cross(given, units(spec, p), "#c0392b"));

    let marks = [], done = false, first = true;
    const say = html("div");
    say.setAttribute("aria-live", "polite");
    const message = (cls, text) => { say.textContent = ""; say.appendChild(html("div", "fb " + cls, text)); };
    function draw(wrong = []) {
      mine.textContent = "";
      if (fit) {
        if (marks.length === 2 && marks[0][0] !== marks[1][0]) {
          const [[a, b], [c, d]] = marks, dx = spec.xstep / 5, dy = spec.ystep / 5, m = (d - b) * dy / ((c - a) * dx);
          across(mine, m, b * dy - m * a * dx, "#1f6fb2");
        }
        marks.forEach(([i, j]) => node(mine, "circle", {cx: X(i), cy: Y(j), r: 7, fill: "#1f6fb2", stroke: "#fff", "stroke-width": 2}));
        return;
      }
      marks.forEach(m => {
        cross(mine, m, wrong.some(w => w.join() === m.join()) ? "#d98a00" : "#1f6fb2");
        if (wrong.some(w => w.join() === m.join())) node(mine, "circle", {cx: X(m[0]), cy: Y(m[1]), r: 10, fill: "none", stroke: "#d98a00", "stroke-width": 2});
      });
    }
    /* The grid square under the pointer, or null outside the grid (`inside` pulls it back to the edge instead). */
    const square = (e, inside) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      let i = Math.round((p.x - LEFT) / (W - LEFT - RIGHT) * spec.nx * 5), j = Math.round((H - BOTTOM - p.y) / (H - BOTTOM - TOP) * spec.ny * 5);
      if (inside) { i = Math.max(0, Math.min(spec.nx * 5, i)); j = Math.max(0, Math.min(spec.ny * 5, j)); }
      return i < 0 || j < 0 || i > spec.nx * 5 || j > spec.ny * 5 ? null : [i, j];
    };
    const apart = (a, b) => Math.hypot(X(a[0]) - X(b[0]), Y(a[1]) - Y(b[1]));

    if (!fit) svg.addEventListener("click", e => {
      const at_ = square(e);
      if (!at_) return;
      const at = marks.findIndex(m => apart(m, at_) < 9);
      if (at >= 0) marks.splice(at, 1); else marks.push(at_);
      say.textContent = "";
      draw();
    });
    else {
      let drag = null;       // {end: index of a dot being moved} or {start, first: the dot already waiting}
      svg.addEventListener("pointerdown", e => {
        const p = square(e);
        if (!p) return;
        e.preventDefault();
        svg.setPointerCapture(e.pointerId);
        say.textContent = "";
        const end = marks.findIndex(m => apart(m, p) < 16);
        if (end >= 0 && marks.length === 2) drag = {end};
        else {
          drag = {start: p, first: marks.length === 1 ? marks[0] : null};
          marks = drag.first ? [drag.first, p] : [p];
          draw();
        }
      });
      svg.addEventListener("pointermove", e => {
        if (!drag) return;
        const p = square(e, true);
        if (drag.start) {
          if (!drag.moved && apart(drag.start, p) < 12) return;
          drag.moved = true;
          marks = [drag.start, p];
        } else marks[drag.end] = p;
        draw();
      });
      const release = () => {
        if (!drag) return;
        if (marks.length === 1) message("warn", "Now tap the other end of your line, or drag to draw it.");
        drag = null;
      };
      svg.addEventListener("pointerup", release);
      svg.addEventListener("pointercancel", release);
    }

    const row = html("div", "row");
    const button = (text, fn, cls) => {
      const b = html("button", "btn " + (cls || ""), text);
      b.type = "button";
      b.addEventListener("click", fn);
      row.appendChild(b);
      return b;
    };
    const record = ok => { if (first) { first = false; report(ok); } };
    button(fit ? "Check my line" : "Check my points", () => {
      if (fit) {
        if (marks.length < 2) return message("warn", "Draw your line first.");
        const r = markLine(spec, marks);
        message(r.ok ? "good" : "bad", r.ok ? "✓ That is a good line of best fit." : "✗ " + r.why);
        record(r.ok);
      } else {
        if (!marks.length) return message("warn", "Plot the points first.");
        const r = markPoints(spec, marks);
        draw(r.wrong);
        message(r.ok ? "good" : "bad", r.ok ? "✓ All your points are plotted correctly."
          : `✗ ${r.right} of ${spec.points.length} points are right.` + (r.wrong.length ? " The circled crosses are in the wrong place." : " Some are still missing."));
        record(r.ok);
      }
    }, "primary");
    button("Clear", () => { marks = []; say.textContent = ""; shown.textContent = ""; done = false; draw(); });
    button(fit ? "Show a good line" : "Show the correct points", () => {
      if (done) return;
      done = true;
      if (fit) across(shown, spec.fit[0], spec.fit[1], "#1b7a3d", "7 5");
      else spec.points.forEach(p => node(shown, "circle", Object.assign({r: 7, fill: "none", stroke: "#1b7a3d", "stroke-width": 2.5},
        {cx: X(units(spec, p)[0]), cy: Y(units(spec, p)[1])})));
      record(false);
    });
    parent.appendChild(row);
    parent.appendChild(say);
  }

  const api = {mount, markPoints, markLine, units};
  if (typeof module !== "undefined") module.exports = api; else root.PLOT = api;
})(this);
