/* "Continue the ray" questions: tap where the ray leaves the glass, then tap where it goes next.
   window.RAY.mount(element, spec, report). spec: shape (corners), from, hit, block (rectangle). y is downwards. */
(function (root) {
  const N = 1.5, DEG = 180 / Math.PI;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const angle = (u, v) => Math.atan2(cross(u, v), dot(u, v));            // signed, from u to v
  const turn = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];

  const edges = shape => shape.map((a, i) => [a, shape[(i + 1) % shape.length]]);
  const nearest = (p, [a, b]) => {
    const e = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), e) / dot(e, e)));
    return add(a, e, t);
  };
  const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const edgeAt = (shape, p) => edges(shape).map((e, i) => [distance(p, nearest(p, e)), i]).sort((x, y) => x[0] - y[0])[0][1];
  const outward = (shape, i) => {
    const [a, b] = edges(shape)[i], n = unit([b[1] - a[1], a[0] - b[0]]);
    const centre = shape.reduce((s, p) => add(s, p, 1 / shape.length), [0, 0]);
    return dot(n, sub(a, centre)) > 0 ? n : [-n[0], -n[1]];
  };

  /* The true path. */
  function solve(spec) {
    const {shape, hit} = spec, first = edgeAt(shape, hit), out1 = outward(shape, first), n1 = [-out1[0], -out1[1]];
    const inc = unit(sub(hit, spec.from)), i = angle(n1, inc), d1 = turn(n1, Math.asin(Math.sin(i) / N));
    let leave, second, best = Infinity;
    edges(shape).forEach(([a, b], k) => {
      const e = sub(b, a), den = cross(d1, e);
      if (k === first || !den) return;
      const t = cross(sub(a, hit), e) / den, u = cross(sub(a, hit), d1) / den;
      if (t > 1 && u >= 0 && u <= 1 && t < best) { best = t; second = k; leave = add(hit, d1, t); }
    });
    const n2 = outward(shape, second), a2 = angle(n2, d1), d2 = turn(n2, Math.asin(Math.max(-1, Math.min(1, N * Math.sin(a2)))));
    return {first, second, n1, n2, inc, i, leave, d1, d2, a2};
  }

  /* Marking a drawing: `leave` is where the pupil's ray leaves the glass, `onward` a point it then passes through. */
  function mark(spec, leave, onward) {
    const s = solve(spec), no = why => ({ok: false, why});
    const dIn = unit(sub(leave, spec.hit)), theta = angle(s.n1, dIn) * DEG, i = s.i * DEG, headOn = Math.abs(i) < 1;
    if (headOn) {
      if (Math.abs(theta) > 5) return no("The ray hits the glass at 90° (along the normal), so it goes straight on without bending.");
    } else {
      const t = theta * Math.sign(i), size = Math.abs(i);
      if (t > size + 3) return no("Your ray bends away from the normal. Going into glass, light bends towards the normal.");
      if (t > 0.86 * size) return no("Your ray goes almost straight on. It slows down in glass, so it bends towards the normal.");
      if (t < 0) return no("Your ray has crossed to the other side of the normal. It bends towards the normal, but not past it.");
      if (t < 0.4 * size) return no("Your ray bends too far. It bends towards the normal, but not right onto it.");
    }
    if (edgeAt(spec.shape, leave) !== s.second) return no("Your ray leaves the glass through the wrong side.");
    const dOut = unit(sub(onward, leave));
    if (dot(dOut, s.n2) <= 0) return no("After the second surface the ray should carry on out of the glass.");
    const off = Math.abs(angle(spec.block ? s.inc : s.d2, dOut)) * DEG;
    if (off <= (spec.block ? 10 : 12)) return {ok: true};
    if (headOn && spec.block) return no("The first part is right. It meets the second surface at 90° too, so it carries straight on.");
    const inside = angle(s.n2, dIn) * DEG, after = angle(s.n2, dOut) * DEG;
    if (after * Math.sign(inside) <= Math.abs(inside) + 3) return no("The first part is right. Leaving the glass, light speeds up and bends away from the normal.");
    return no(spec.block ? "The first part is right. Out of a rectangular block, the ray comes out parallel to the way it went in."
      : "The first part is right and it does bend away from the normal, but check how far it bends.");
  }

  function explain(spec) {
    const s = solve(spec);
    if (Math.abs(s.i) * DEG < 1) {
      return spec.block ? "It meets both surfaces at 90°, so it goes straight through without changing direction."
        : "It meets the first surface at 90°, so it goes straight on. Leaving the glass it speeds up and bends away from the normal.";
    }
    return "Going into the glass it slows down and bends towards the normal. Coming out it speeds up and bends away from the normal"
      + (spec.block ? ", so it leaves parallel to the ray that went in." : ".");
  }

  function mount(parent, spec, report) {
    const NS = "http://www.w3.org/2000/svg", s = solve(spec);
    const node = (p, tag, attrs) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      return p.appendChild(e);
    };
    const html = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    };
    parent.appendChild(html("p", "soft small", "Tap where the ray leaves the glass, then tap a point the ray passes through after it comes out. A third tap starts again."));
    const svg = node(parent, "svg", {viewBox: "0 0 600 380", class: "plotgrid", role: "img", "aria-label": "A ray of light meeting a glass shape"});
    node(svg, "rect", {width: 600, height: 380, fill: "#fff"});
    node(svg, "polygon", {points: spec.shape.join(" "), fill: "#dbeefb", stroke: "#4b7fa8", "stroke-width": 2});
    const ray = (g, a, b, colour, dash) => {
      node(g, "line", {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: colour, "stroke-width": 3, "stroke-dasharray": dash || "none"});
      const d = unit(sub(b, a)), m = add(a, sub(b, a), 0.55);
      node(g, "polygon", {points: [add(m, d, 9), add(m, turn(d, 2.5), 9), add(m, turn(d, -2.5), 9)].join(" "), fill: colour});
    };
    const guides = node(svg, "g", {}), shown = node(svg, "g", {}), mine = node(svg, "g", {});
    ray(svg, spec.from, spec.hit, "#c0392b");

    let leave = null, onward = null, first = true;
    const say = html("div");
    say.setAttribute("aria-live", "polite");
    const message = (cls, text) => { say.textContent = ""; say.appendChild(html("div", "fb " + cls, text)); };
    const inGlass = p => spec.shape.every((_, k) => dot(sub(p, edges(spec.shape)[k][0]), outward(spec.shape, k)) < 0);
    function draw() {
      mine.textContent = "";
      if (!leave) return;
      ray(mine, spec.hit, leave, "#1f6fb2");
      if (onward) ray(mine, leave, add(leave, unit(sub(onward, leave)), 120), "#1f6fb2");
      else node(mine, "circle", {cx: leave[0], cy: leave[1], r: 4, fill: "#1f6fb2"});
    }
    svg.addEventListener("click", e => {
      const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), p = [at.x, at.y];
      say.textContent = "";
      if (leave && onward) leave = onward = null;
      if (!leave) {
        const spots = edges(spec.shape).map((edge, k) => k === s.first ? null : nearest(p, edge)).filter(Boolean)
          .sort((a, b) => distance(p, a) - distance(p, b));
        if (distance(p, spots[0]) > 30) return message("warn", "Tap on the edge of the glass, where the ray leaves it.");
        leave = spots[0];
      } else {
        if (inGlass(p) || distance(p, leave) < 20) return message("warn", "Now tap a point outside the glass, a little way from it.");
        onward = p;
      }
      draw();
    });

    const row = html("div", "row");
    const button = (text, fn, cls) => {
      const b = html("button", "btn " + (cls || ""), text);
      b.type = "button";
      b.addEventListener("click", fn);
      row.appendChild(b);
    };
    const record = ok => { if (first) { first = false; report(ok); } };
    const normals = () => {
      guides.textContent = "";
      for (const [p, n] of [[spec.hit, s.n1], [s.leave, s.n2]]) {
        const a = add(p, n, -55), b = add(p, n, 55);
        node(guides, "line", {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#666", "stroke-width": 1.5, "stroke-dasharray": "6 5"});
      }
    };
    button("Check my ray", () => {
      if (!leave || !onward) return message("warn", "Draw both parts of the ray first: inside the glass, then outside.");
      const r = mark(spec, leave, onward);
      message(r.ok ? "good" : "bad", r.ok ? "✓ That is a good ray path." : "✗ " + r.why);
      record(r.ok);
    }, "primary");
    button("Clear", () => { leave = onward = null; say.textContent = ""; shown.textContent = guides.textContent = ""; draw(); });
    button("Show the first normal", () => {
      const a = add(spec.hit, s.n1, -55), b = add(spec.hit, s.n1, 55);
      guides.textContent = "";
      node(guides, "line", {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#666", "stroke-width": 1.5, "stroke-dasharray": "6 5"});
    });
    button("Show the answer", () => {
      shown.textContent = "";
      normals();
      ray(shown, spec.hit, s.leave, "#1b7a3d", "7 5");
      ray(shown, s.leave, add(s.leave, s.d2, 120), "#1b7a3d", "7 5");
      message("good", explain(spec));
      record(false);
    });
    parent.appendChild(row);
    parent.appendChild(say);
  }

  const api = {mount, solve, mark, edgeAt};
  if (typeof module !== "undefined") module.exports = api; else root.RAY = api;
})(this);
