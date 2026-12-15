/* Skills Gym: proportional thinking. Three activities:
   axes    - choose what goes on each axis to get a straight line through the origin (y against x for direct, y against 1/x for inverse)
   relation - read the relationship (e.g. p × V = constant) from a graph
   gradient - work out what the gradient of a straight line through the origin is equal to, and its value */
(function (root) {
  const U = (n, s, u) => ({n, s, u});
  // one entry per physics situation. type: direct (y = k x) or inverse (y = k / x). ks: possible values of the constant.
  const ENTRIES = [
    {y: U("voltage", "V", "V"), x: U("current", "I", "A"), type: "direct", xs: [0.1, 0.2, 0.3, 0.4, 0.5], ks: [10, 20, 25, 40, 50],
     ctx: "A student measures the voltage across a resistor for different currents through it. The resistor is not changed.",
     k: {opt: "the resistance, R", unit: "Ω", bad: ["the power, P", "the charge, Q", "the current, I"]}},
    {y: U("distance", "d", "m"), x: U("time", "t", "s"), type: "direct", xs: [2, 4, 6, 8, 10], ks: [2, 3, 5, 8, 12],
     ctx: "A car travels at a steady speed. A student records the distance it has travelled at different times.",
     k: {opt: "the speed, v", unit: "m/s", bad: ["the acceleration, a", "the time, t", "the force, F"]}},
    {y: U("weight", "w", "N"), x: U("mass", "m", "kg"), type: "direct", xs: [0.2, 0.4, 0.6, 0.8, 1], ks: [9.8],
     ctx: "A student hangs different masses from a newtonmeter on Earth and reads the weight of each.",
     k: {opt: "the gravitational field strength, g", unit: "N/kg", bad: ["the mass, m", "the speed, v", "the force, F"]}},
    {y: U("weight", "w", "N"), x: U("mass", "m", "kg"), type: "direct", xs: [1, 2, 3, 4, 5], ks: [1.6],
     ctx: "An astronaut on the Moon measures the weight of different masses.",
     k: {opt: "the gravitational field strength, g", unit: "N/kg", bad: ["the mass, m", "the time, t", "the power, P"]}},
    {y: U("charge", "Q", "C"), x: U("time", "t", "s"), type: "direct", xs: [10, 20, 30, 40, 50], ks: [0.2, 0.5, 1.5, 2],
     ctx: "A steady current flows in a circuit. A student measures the charge that has passed a point after different times.",
     k: {opt: "the current, I", unit: "A", bad: ["the voltage, V", "the resistance, R", "the energy, E"]}},
    {y: U("force", "F", "N"), x: U("acceleration", "a", "m/s²"), type: "direct", xs: [0.5, 1, 1.5, 2, 2.5], ks: [0.5, 1, 2, 4],
     ctx: "A trolley of fixed mass is pulled by different forces. A student measures the acceleration for each force.",
     k: {opt: "the mass, m", unit: "kg", bad: ["the weight, w", "the speed, v", "the time, t"]}},
    {y: U("energy", "E", "J"), x: U("time", "t", "s"), type: "direct", xs: [10, 20, 30, 40, 50], ks: [20, 50, 60, 100],
     ctx: "A heater has a constant power. A student measures the energy it transfers after different times.",
     k: {opt: "the power, P", unit: "W", bad: ["the current, I", "the voltage, V", "the charge, Q"]}},
    {y: U("speed", "v", "m/s"), x: U("time", "t", "s"), type: "direct", xs: [1, 2, 3, 4, 5], ks: [0.5, 1, 2, 3],
     ctx: "A trolley speeds up steadily from rest. A student measures its speed after different times.",
     k: {opt: "the acceleration, a", unit: "m/s²", bad: ["the distance, d", "the force, F", "the mass, m"]}},
    {y: U("pressure", "p", "kPa"), x: U("temperature", "T", "K"), type: "direct", xs: [200, 250, 300, 350, 400], ks: [0.4, 0.5, 0.6],
     ctx: "A sealed container of gas has a fixed volume. A student heats it and measures the pressure at different temperatures (in kelvin).",
     k: {opt: "p ÷ T (a constant)", unit: "kPa/K", bad: ["T ÷ p", "p × T", "p + T"]}},
    {y: U("volume", "V", "cm³"), x: U("temperature", "T", "K"), type: "direct", xs: [200, 250, 300, 350, 400], ks: [0.1, 0.2, 0.25],
     ctx: "A gas is kept at a constant pressure. A student measures its volume at different temperatures (in kelvin).",
     k: {opt: "V ÷ T (a constant)", unit: "cm³/K", bad: ["T ÷ V", "V × T", "V − T"]}},
    {y: U("power", "P", "W"), x: U("current", "I", "A"), type: "direct", xs: [0.5, 1, 1.5, 2, 2.5], ks: [6, 12, 24],
     ctx: "A device is connected to a power supply with a fixed voltage. A student measures the power at different currents.",
     k: {opt: "the voltage, V", unit: "V", bad: ["the resistance, R", "the charge, Q", "the energy, E"]}},
    {y: U("pressure", "p", "kPa"), x: U("volume", "V", "cm³"), type: "inverse", xs: [20, 25, 40, 50, 100], ks: [1200, 2000],
     ctx: "A student squeezes a fixed amount of gas at a constant temperature and measures the pressure for different volumes.",
     k: {opt: "p × V (a constant)", unit: "kPa cm³", bad: ["p ÷ V", "V ÷ p", "p + V"]}},
    {y: U("current", "I", "A"), x: U("resistance", "R", "Ω"), type: "inverse", xs: [10, 20, 25, 50, 100], ks: [6, 12],
     ctx: "A student keeps the voltage of a power supply the same and measures the current for different resistances.",
     k: {opt: "the voltage, V", unit: "V", bad: ["the power, P", "the charge, Q", "the time, t"]}},
    {y: U("frequency", "f", "Hz"), x: U("wavelength", "λ", "m"), type: "inverse", xs: [0.1, 0.2, 0.25, 0.5, 1], ks: [2, 4],
     ctx: "Waves of different wavelengths travel at the same speed in a ripple tank. A student works out the frequency of each.",
     k: {opt: "the wave speed, v", unit: "m/s", bad: ["the period, T", "the amplitude, A", "the distance, d"]}},
    {y: U("time", "t", "s"), x: U("speed", "v", "m/s"), type: "inverse", xs: [4, 5, 10, 20, 25], ks: [100, 200],
     ctx: "A cyclist rides the same course at different speeds and records the time taken each time.",
     k: {opt: "the distance, d", unit: "m", bad: ["the acceleration, a", "the force, F", "the mass, m"]}},
    {y: U("acceleration", "a", "m/s²"), x: U("mass", "m", "kg"), type: "inverse", xs: [0.5, 1, 2, 4, 5], ks: [2, 4, 5],
     ctx: "The same force is used to accelerate trolleys of different masses. A student measures the acceleration of each.",
     k: {opt: "the force, F", unit: "N", bad: ["the weight, w", "the speed, v", "the time, t"]}},
  ];

  const clean = n => Number(Number(n).toPrecision(3));
  const fmt = n => String(clean(n));
  const recip = u => /[\/ ²³·]/.test(u) ? `1/(${u})` : `1/${u}`;
  const lab = (v, inv) => inv ? `1/${v.s}` : v.s;
  const labU = (v, inv) => `${lab(v, inv)} (${inv ? recip(v.u) : v.u})`;

  function niceMax(v) {
    const raw = v / 5, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw * 0.999);
    return {step, max: Math.ceil(v / step - 1e-9) * step};
  }

  /* An SVG graph. o: xl, yl (axis titles), pts [[x,y]], line (true: through the origin), curve (fn of x, from x0), marks [[x,y]] */
  function graph(o) {
    const W = 520, H = 340, L = 64, R = 16, T = 14, Bm = 50, NS = "http://www.w3.org/2000/svg";
    const xm = niceMax(Math.max(...o.pts.map(p => p[0])) * 1.08), ym = niceMax(Math.max(...o.pts.map(p => p[1])) * 1.08);
    const X = x => L + x / xm.max * (W - L - R), Y = y => H - Bm - y / ym.max * (H - Bm - T);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="pgraph" role="img" aria-label="Graph of ${o.yl} against ${o.xl}">`;
    for (let i = 0; i * xm.step <= xm.max + 1e-9; i++) {
      const v = clean(i * xm.step);
      s += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(ym.max)}" class="g"/><text x="${X(v)}" y="${H - Bm + 17}" text-anchor="middle">${v}</text>`;
    }
    for (let j = 0; j * ym.step <= ym.max + 1e-9; j++) {
      const v = clean(j * ym.step);
      s += `<line x1="${X(0)}" y1="${Y(v)}" x2="${X(xm.max)}" y2="${Y(v)}" class="g"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    }
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(xm.max)}" y2="${Y(0)}" class="ax"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(ym.max)}" class="ax"/>`;
    s += `<text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle" class="t">${o.xl}</text>`;
    s += `<text transform="translate(16 ${(T + H - Bm) / 2}) rotate(-90)" text-anchor="middle" class="t">${o.yl}</text>`;
    if (o.line) {
      const k = o.pts[0][1] / o.pts[0][0], ex = Math.min(xm.max, ym.max / k);
      s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(ex)}" y2="${Y(k * ex)}" class="ln"/>`;
    }
    if (o.curve) {
      let d = "";
      for (let i = 0; i <= 80; i++) {
        const x = o.curveFrom + (xm.max - o.curveFrom) * i / 80, y = o.curve(x);
        if (y > ym.max * 1.001) continue;
        d += (d ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1);
      }
      s += `<path d="${d}" class="ln" fill="none"/>`;
    }
    for (const p of o.pts) s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" class="pt"/>`;
    for (const p of o.marks || []) {
      s += `<line x1="${X(0)}" y1="${Y(p[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" class="dash"/><line x1="${X(p[0])}" y1="${Y(0)}" x2="${X(p[0])}" y2="${Y(p[1])}" class="dash"/>` +
        `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" class="mk"/><text x="${X(p[0]) + 9}" y="${Y(p[1]) + 20}" class="mt">(${fmt(p[0])}, ${fmt(p[1])})</text>`;
    }
    return s + "</svg>";
  }

  /* data for one entry with one value of the constant */
  function make(e, k) {
    const xs = e.xs, ys = xs.map(x => e.type === "direct" ? k * x : k / x);
    return {e, k, xs, ys};
  }
  // the plotted value of an option ("y", "x", "1/y", "1/x") for each data point
  const vals = (d, opt) => d.xs.map((x, i) => ({y: d.ys[i], x, "1/y": 1 / d.ys[i], "1/x": 1 / x}[opt]));
  const throughOrigin = (a, b) => { const r = a.map((v, i) => v / b[i]); return r.every(q => Math.abs(q - r[0]) <= 1e-6 * Math.abs(r[0])); };
  const OPTS = ["y", "x", "1/y", "1/x"];
  const optVar = (e, o) => o.endsWith("y") ? e.y : e.x;
  const optLabel = (e, o) => lab(optVar(e, o), o[0] === "1");
  const optLabelU = (e, o) => labU(optVar(e, o), o[0] === "1");
  const baseOf = o => o.replace("1/", "");

  /* Marks a choice of axes. ok: a straight line through the origin; simple: no unnecessary reciprocal of both. */
  function judgeAxes(d, yo, xo) {
    if (yo === xo) return {kind: "same"};
    if (!throughOrigin(vals(d, yo), vals(d, xo))) return {kind: "curve", ok: false};
    return {kind: "line", ok: true, simple: !(yo[0] === "1" && xo[0] === "1")};
  }

  // how to read the gradient from the units, then compare with the relationships sheet
  const CMP = {
    "V|I": "Compare with V = IR. Rearranging gives R = V ÷ I, so the gradient is a resistance.",
    "d|t": "Compare with d = vt. Rearranging gives v = d ÷ t, so the gradient is a speed.",
    "w|m": "Compare with w = mg. Rearranging gives g = w ÷ m, so the gradient is the gravitational field strength.",
    "Q|t": "Compare with Q = It. Rearranging gives I = Q ÷ t, so the gradient is a current.",
    "F|a": "Compare with F = ma. Rearranging gives m = F ÷ a, so the gradient is a mass.",
    "E|t": "Compare with P = E ÷ t. The gradient is E ÷ t, so it is a power.",
    "v|t": "Compare with a = Δv ÷ t. The gradient is a speed ÷ a time, so it is an acceleration.",
    "p|T": "For a fixed volume of gas, p ÷ T is constant (the pressure law). The gradient is that constant, p ÷ T.",
    "V|T": "For a gas at constant pressure, V ÷ T is constant (Charles' law). The gradient is that constant, V ÷ T.",
    "P|I": "Compare with P = IV. Rearranging gives V = P ÷ I, so the gradient is a voltage.",
    "p|V": "For a fixed mass of gas at constant temperature, p × V is constant (Boyle's law). The gradient is that constant, p × V.",
    "I|R": "Compare with V = IR. The gradient is I × R, which is a voltage.",
    "f|λ": "Compare with v = fλ. The gradient is f × λ, which is a wave speed.",
    "t|v": "Compare with d = vt. The gradient is t × v, which is a distance.",
    "a|m": "Compare with F = ma. The gradient is a × m, which is a force.",
  };
  /* Explains the gradient from the quantities that make it up, then compares with the equation. */
  function gradientWhy(e) {
    const base = e.type === "direct"
      ? `The gradient is the change in ${e.y.n} ÷ the change in ${e.x.n} (${e.y.u} ÷ ${e.x.u}), so on this graph it is ${e.y.n} ÷ ${e.x.n}.`
      : `The gradient is the change in ${e.y.n} ÷ the change in 1/${e.x.s}, which works out as ${e.y.n} × ${e.x.n}.`;
    return `${base} ${CMP[e.y.s + "|" + e.x.s] || ""}`;
  }

  const quantities = e => e.type === "direct" ? `${e.y.s} ∝ ${e.x.s}` : `${e.y.s} ∝ 1/${e.x.s}`;
  const rule = e => e.type === "direct"
    ? `When ${e.x.n} doubles, ${e.y.n} doubles too, so ${e.y.s} is directly proportional to ${e.x.s}. Plot ${e.y.s} against ${e.x.s}.`
    : `When ${e.x.n} doubles, ${e.y.n} halves, so ${e.y.s} is inversely proportional to ${e.x.s}. Plot ${e.y.s} against 1/${e.x.s}.`;
  const consts = e => e.type === "direct" ? `${e.y.s} ÷ ${e.x.s} = constant` : `${e.y.s} × ${e.x.s} = constant`;

  const pickSet = n => {
    const sh = a => a.slice().sort(() => Math.random() - .5);
    const d = sh(ENTRIES.filter(e => e.type === "direct")), i = sh(ENTRIES.filter(e => e.type === "inverse"));
    const out = [];
    while (out.length < n && (d.length || i.length)) { if (d.length && out.length % 2 === 0) out.push(d.pop()); else if (i.length) out.push(i.pop()); else out.push(d.pop()); }
    return sh(out);
  };
  const choose = a => a[Math.floor(Math.random() * a.length)];

  const INTRO = `<div class="card pg-rule"><strong>The big idea:</strong> a graph of <b>y against x</b> is a straight line through the origin when <b>y is directly proportional to x</b>.
    If y is <b>inversely</b> proportional to x, plot <b>y against 1/x</b>. The gradient of the line is then the constant.</div>`;

  function run(id, H) {
    const {app, add, button, shuffle, store, save, back} = H;
    const N = 8, items = pickSet(N).map(e => make(e, choose(e.ks)));
    let i = 0, score = 0;
    const key = "prop-" + id, TITLES = {axes: "Choose the axes", relation: "Name the relationship", gradient: "What is the gradient?"};
    function finish() {
      app.innerHTML = "";
      button(app, "← Skills Gym", back);
      add(app, "h1", {}, `${score} out of ${N}`);
      add(app, "p", {class: "soft"}, `Proportional thinking · ${TITLES[id]}`);
      store.best[key] = Math.max(store.best[key] || 0, score); save();
      button(add(app, "div", {class: "row"}), "Go again", () => run(id, H), "primary");
    }
    function frame(d, fn) {
      app.innerHTML = "";
      button(app, "← Skills Gym", back);
      add(app, "h1", {}, TITLES[id]);
      add(app, "div", {}, INTRO);
      add(app, "p", {class: "row"}, `<span class="pill">Question ${i + 1} of ${N}</span><span class="pill">Score: ${score}</span>`);
      const card = add(app, "article", {class: "card q"});
      fn(card);
      window.scrollTo(0, 0);
    }
    const nextBtn = (host) => button(add(host, "div", {class: "row"}), i + 1 < N ? "Next question →" : "See my score", () => { i++; i < N ? show() : finish(); }, "primary");
    const table = d => `<div class="pgtable"><table><tr><th>${d.e.x.s} (${d.e.x.u})</th>${d.xs.map(x => `<td>${fmt(x)}</td>`).join("")}</tr><tr><th>${d.e.y.s} (${d.e.y.u})</th>${d.ys.map(y => `<td>${fmt(y)}</td>`).join("")}</tr></table></div>`;

    function axes(d) {
      const e = d.e; let first = true, done = false, ySel = null, xSel = null;
      frame(d, card => {
        add(card, "p", {}, esc(e.ctx));
        add(card, "div", {}, table(d));
        add(card, "p", {}, `<strong>Choose what to put on each axis to get a straight line through the origin.</strong>`);
        const mk = (title, set) => {
          const row = add(card, "div", {class: "row pgopts"}); add(row, "span", {class: "soft"}, title);
          const bs = OPTS.map(o => button(row, `${optLabel(e, o)}`, () => { set(o); bs.forEach(b => b.classList.remove("on")); bs[OPTS.indexOf(o)].classList.add("on"); }));
        };
        mk("y-axis:", o => { ySel = o; }); mk("x-axis:", o => { xSel = o; });
        const out = add(card, "div", {}), row = add(card, "div", {class: "row"});
        button(row, "Check my axes", () => {
          if (done) return;
          if (!ySel || !xSel) { out.innerHTML = `<div class="fb warn">Choose something for both axes.</div>`; return; }
          if (ySel === xSel) { out.innerHTML = `<div class="fb warn">Choose two different things.</div>`; return; }
          const r = judgeAxes(d, ySel, xSel);
          const g = graph({xl: optLabelU(e, xSel), yl: optLabelU(e, ySel), pts: vals(d, xSel).map((x, j) => [x, vals(d, ySel)[j]]), line: r.ok});
          if (r.ok) {
            done = true; if (first) score++;
            out.innerHTML = `<div class="fb good">✓ A straight line through the origin. ${esc(rule(e))}${r.simple ? "" : " (Plotting the reciprocal of both also works, but it is not needed.)"}</div>` + g;
            nextBtn(out);
          } else {
            first = false;
            out.innerHTML = `<div class="fb bad">✗ That graph is a curve, not a straight line through the origin. Look at what happens to ${e.y.s} when ${e.x.s} doubles, then try again.</div>` + g;
          }
        }, "primary");
        button(row, "Show me", () => { if (!done) { first = false; done = true; const yo = "y", xo = e.type === "direct" ? "x" : "1/x";
          out.innerHTML = `<div class="fb warn">${esc(rule(e))}</div>` + graph({xl: optLabelU(e, xo), yl: optLabelU(e, yo), pts: vals(d, xo).map((x, j) => [x, d.ys[j]]), line: true}); nextBtn(out); } });
      });
    }

    function relation(d) {
      const e = d.e, shape = e.type === "direct" ? "A" : choose(["B", "C"]);
      frame(d, card => {
        let xo = shape === "B" ? "1/x" : "x", pts = d.xs.map((x, j) => [shape === "B" ? 1 / x : x, d.ys[j]]);
        add(card, "p", {}, `<strong>${esc(e.ctx)}</strong> The graph shows the results.`);
        add(card, "div", {}, graph({xl: optLabelU(e, xo), yl: optLabelU(e, "y"), pts, line: shape !== "C", curve: shape === "C" ? (x => d.k / x) : null, curveFrom: Math.min(...d.xs) * 0.55}));
        add(card, "p", {}, `<strong>Which statement describes the relationship?</strong>`);
        const correct = consts(e), all = [`${e.y.s} ÷ ${e.x.s} = constant`, `${e.y.s} × ${e.x.s} = constant`, `${e.y.s} + ${e.x.s} = constant`, `${e.y.s} − ${e.x.s} = constant`];
        const out = add(card, "div", {}); let done = false;
        const row = add(card, "div", {class: "row pgopts"});
        shuffle(all).forEach(t => button(row, esc(t), () => {
          if (done) return; done = true;
          const ok = t === correct; if (ok) score++;
          const why = shape === "A" ? `The graph of ${e.y.s} against ${e.x.s} is a straight line through the origin, so ${e.y.s} ∝ ${e.x.s} and ${correct}.`
            : shape === "B" ? `The graph of ${e.y.s} against 1/${e.x.s} is a straight line through the origin, so ${e.y.s} ∝ 1/${e.x.s}. That means ${correct}.`
            : `The curve falls: when ${e.x.s} doubles, ${e.y.s} halves. That is inverse proportion, so ${correct}. (Plotting ${e.y.s} against 1/${e.x.s} would give a straight line through the origin.)`;
          out.innerHTML = `<div class="fb ${ok ? "good" : "bad"}">${ok ? "✓ Correct." : "✗ Not quite. The answer is " + esc(correct) + "."} ${esc(why)}</div>`;
          nextBtn(out);
        }));
      });
    }

    function gradient(d) {
      const e = d.e, inv = e.type === "inverse", xo = inv ? "1/x" : "x";
      const px = vals(d, xo), py = d.ys, a = 1, b = d.xs.length - 1, marks = [[px[a], py[a]], [px[b], py[b]]];
      frame(d, card => {
        add(card, "p", {}, `<strong>${esc(e.ctx)}</strong> The graph shows the results.`);
        add(card, "div", {}, graph({xl: optLabelU(e, xo), yl: optLabelU(e, "y"), pts: px.map((x, j) => [x, py[j]]), line: true, marks}));
        add(card, "p", {}, `<strong>1. What is the gradient of this line equal to?</strong>`);
        let part1 = null, part2 = null;
        const out1 = add(card, "div", {}), row = add(card, "div", {class: "row pgopts"});
        const out2 = add(card, "div", {});
        const stage2 = () => {
          add(out2, "p", {}, `<strong>2. Use the two marked points to work out the value of the gradient.</strong> Gradient = change in ${e.y.s} ÷ change in ${labU(e.x, inv)}.`);
          const r = add(out2, "div", {class: "row"}), inp = add(r, "input", {type: "text", inputmode: "decimal", class: "pginput", placeholder: "Your answer", "aria-label": "Gradient value"});
          add(r, "span", {class: "soft"}, esc(e.k.unit));
          const fb = add(out2, "div", {});
          const chk = button(r, "Check", () => {
            if (part2 !== null) return;
            const v = Number(inp.value.trim().replace(/[^\d.\-]/g, "")), ok = isFinite(v) && Math.abs(v - d.k) <= 0.03 * Math.abs(d.k);
            part2 = ok;
            const dy = marks[1][1] - marks[0][1], dx = marks[1][0] - marks[0][0];
            fb.innerHTML = `<div class="fb ${ok ? "good" : "bad"}">${ok ? "✓ Correct." : "✗ Not quite."} Gradient = (${fmt(marks[1][1])} − ${fmt(marks[0][1])}) ÷ (${fmt(marks[1][0])} − ${fmt(marks[0][0])}) = ${fmt(dy)} ÷ ${fmt(dx)} = <b>${fmt(d.k)} ${esc(e.k.unit)}</b>. ` +
              `On a straight line through the origin you can also use any one point: gradient = ${e.y.s} ÷ ${inv ? "(1/" + e.x.s + ")" : e.x.s}.</div>`;
            if (ok && part1) score++;
            nextBtn(fb);
          }, "primary");
          inp.addEventListener("keydown", ev => { if (ev.key === "Enter") chk.click(); });
        };
        const correct = e.k.opt;
        shuffle([correct, ...e.k.bad]).forEach(t => button(row, esc(t), () => {
          if (part1 !== null) return; part1 = t === correct;
          out1.innerHTML = `<div class="fb ${part1 ? "good" : "bad"}">${part1 ? "✓ Correct." : "✗ Not quite: the gradient is " + esc(correct) + "."} ${esc(gradNote(d))}</div>`;
          stage2();
        }));
      });
    }
    const gradNote = d => gradientWhy(d.e);
    const show = () => ({axes, relation, gradient})[id](items[i]);
    show();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));

  const api = {gradientWhy, run, ENTRIES, make, vals, throughOrigin, judgeAxes, consts, graph, fmt, OPTS};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PROP = api;
})(typeof window !== "undefined" ? window : globalThis);
