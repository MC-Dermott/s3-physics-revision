/* S3 Physics simulations. Each one is a few sliders and a picture drawn on a canvas.
   window.SIMS.list describes them; window.SIMS.mount(element, id) builds one. */
(function () {
  "use strict";
  const INK = "#24292f", BLUE = "#1f6fb2", RED = "#c0392b", GREEN = "#1b7a3d", GOLD = "#e0a100", GREY = "#8b949e";

  // ---------------------------------------------------------------- building blocks
  const make = (parent, tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return parent.appendChild(e);
  };
  function slider(box, label, min, max, step, value, unit, change) {
    const row = make(box, "label", "simrow");
    make(row, "span", "simlabel", label);
    const input = make(row, "input");
    Object.assign(input, {type: "range", min, max, step, value});
    const out = make(row, "output", "", `${value} ${unit}`);
    input.addEventListener("input", () => { out.textContent = `${input.value} ${unit}`; change && change(); });
    return () => +input.value;
  }
  function choice(box, label, options, change) {
    const row = make(box, "div", "simrow");
    make(row, "span", "simlabel", label);
    const group = make(row, "span", "row");
    let current = options[0];
    const buttons = options.map(o => {
      const b = make(group, "button", "btn" + (o === current ? " on" : ""), o);
      b.type = "button";
      b.addEventListener("click", () => {
        current = o;
        buttons.forEach(x => x.classList.toggle("on", x === b));
        change && change(o);
      });
      return b;
    });
    return () => current;
  }
  function action(box, label, fn) {
    const b = make(box, "button", "btn primary", label);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function canvas(box, w, h) {
    const c = make(box, "canvas", "simcanvas");
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * ratio; c.height = h * ratio;
    const g = c.getContext("2d");
    g.scale(ratio, ratio);
    g.clear = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); };
    g.clear();
    return g;
  }
  const line = (g, x1, y1, x2, y2, colour = INK, width = 2, dash) => {
    g.beginPath(); g.strokeStyle = colour; g.lineWidth = width; g.setLineDash(dash || []);
    g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]);
  };
  const text = (g, s, x, y, colour = INK, size = 13, align = "center", weight = "600") => {
    g.fillStyle = colour; g.font = `${weight} ${size}px system-ui,sans-serif`; g.textAlign = align; g.textBaseline = "middle";
    g.fillText(s, x, y);
  };
  const rect = (g, x, y, w, h, fill, stroke) => {
    if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
  };
  const dot = (g, x, y, r, fill) => { g.beginPath(); g.fillStyle = fill; g.arc(x, y, r, 0, 7); g.fill(); };
  function arrow(g, x1, y1, x2, y2, colour = INK, width = 2.5) {
    const a = Math.atan2(y2 - y1, x2 - x1), n = 8;
    line(g, x1, y1, x2, y2, colour, width);
    g.beginPath(); g.fillStyle = colour; g.moveTo(x2, y2);
    g.lineTo(x2 - n * Math.cos(a - .45), y2 - n * Math.sin(a - .45));
    g.lineTo(x2 - n * Math.cos(a + .45), y2 - n * Math.sin(a + .45));
    g.fill();
  }
  /* calls frame(seconds since the last one) until the simulation leaves the page */
  function animate(g, frame) {
    let last = performance.now(), seen = false;
    (function tick(now) {
      if (g.canvas.isConnected) seen = true; else if (seen) return;
      frame(Math.min(.05, Math.max(0, (now - last) / 1000) || 0));
      last = now;
      requestAnimationFrame(tick);
    })(last);
  }
  const say = box => make(box, "div", "simout");
  const n = (v, figures = 3) => String(Number(v.toPrecision(figures)));
  const sci = v => { const [m, e] = v.toExponential(2).split("e+"); return `${m} × 10<sup>${e}</sup>`; };
  const spaced = v => v.toLocaleString("en-GB").replace(/,/g, "\u202f");

  const list = [];
  const sim = (id, unit, name, what, build) => list.push({id, unit, name, what, build});

  // ---------------------------------------------------------------- motion
  sim("lightgate", "Motion", "Average and instantaneous speed", "A trolley speeds up down a ramp. Move the light gate.", box => {
    const c = make(box, "div");
    let t = -1;
    const pos = slider(c, "Light gate position", 0.2, 1.8, 0.1, 1.0, "m", () => { t = -1; }), acc = slider(c, "Acceleration of trolley", 0.5, 3, 0.5, 1.5, "m/s²", () => { t = -1; });
    action(c, "Release the trolley", () => { t = 0; });
    const g = canvas(box, 640, 230), out = say(box);
    const X = m => 40 + m * 280, Y = m => 60 + m * 55;
    animate(g, dt => {
      if (t >= 0 && t < 3) t += dt;
      g.clear();
      line(g, X(0), Y(0), X(2), Y(2), INK, 5); line(g, X(0), 185, X(2.05), 185, GREY, 2);
      const d = pos(), a = acc();
      line(g, X(d), Y(d) - 48, X(d), Y(d) + 2, RED, 3); text(g, "light gate", X(d), Y(d) - 58, RED);
      const s = t < 0 ? 0 : Math.min(2, 0.5 * a * t * t);
      g.save(); g.translate(X(s), Y(s)); g.rotate(Math.atan2(55, 280));
      rect(g, -18, -18, 36, 13, BLUE); rect(g, -7, -34, 14, 16, INK); dot(g, -11, -4, 4, INK); dot(g, 11, -4, 4, INK); g.restore();
      text(g, "start", X(0), Y(0) - 46, GREY);
      const tGate = Math.sqrt(2 * d / a), inGate = Math.sqrt(2 * (d + 0.05) / a) - tGate;
      out.innerHTML = t >= 0 && s >= d
        ? `The 5 cm card blocks the gate for <b>${n(inGate)} s</b> → instantaneous speed = 0.05 ÷ ${n(inGate)} = <b>${n(.05 / inGate)} m/s</b><br>Start to gate: ${d} m in ${n(tGate)} s → average speed = <b>${n(d / tGate)} m/s</b> (about half the speed at the gate)`
        : "Release the trolley to take the measurements.";
    });
  });

  sim("vtgraph", "Motion", "Speed-time graph builder", "Change the journey and see the acceleration and the distance.", box => {
    const c = make(box, "div");
    const u = slider(c, "Starting speed", 0, 20, 2, 0, "m/s", draw), v = slider(c, "Steady speed", 0, 30, 2, 20, "m/s", draw);
    const t1 = slider(c, "Time changing speed", 1, 10, 1, 5, "s", draw), t2 = slider(c, "Time at steady speed", 0, 10, 1, 6, "s", draw);
    const t3 = slider(c, "Time to stop", 1, 10, 1, 4, "s", draw);
    const g = canvas(box, 640, 300), out = say(box);
    function draw() {
      g.clear();
      const X = t => 50 + t * 19, Y = s => 260 - s * 7.5;
      for (let s = 0; s <= 30; s += 5) { line(g, 50, Y(s), 620, Y(s), "#e5e7eb", 1); text(g, s, 40, Y(s), INK, 12, "right"); }
      for (let t = 0; t <= 30; t += 5) { line(g, X(t), Y(0), X(t), Y(31), "#e5e7eb", 1); text(g, t, X(t), 274, INK, 12); }
      text(g, "time (s)", 335, 290); g.save(); g.translate(14, 140); g.rotate(-Math.PI / 2); text(g, "speed (m/s)", 0, 0); g.restore();
      const pts = [[0, u()], [t1(), v()], [t1() + t2(), v()], [t1() + t2() + t3(), 0]];
      const colours = ["rgba(31,111,178,.20)", "rgba(27,122,61,.20)", "rgba(192,57,43,.20)"];
      for (let i = 0; i < 3; i++) {
        const [a, p] = pts[i], [b, q] = pts[i + 1];
        g.beginPath(); g.moveTo(X(a), Y(0)); g.lineTo(X(a), Y(p)); g.lineTo(X(b), Y(q)); g.lineTo(X(b), Y(0)); g.fillStyle = colours[i]; g.fill();
        line(g, X(a), Y(p), X(b), Y(q), BLUE, 3);
      }
      pts.forEach(([a, p], i) => { dot(g, X(a), Y(p), 4, RED); text(g, "ABCD"[i], X(a), Y(p) - 13); });
      line(g, 50, Y(0), 620, Y(0)); line(g, 50, Y(0), 50, Y(31));
      const d1 = (u() + v()) / 2 * t1(), d2 = v() * t2(), d3 = v() / 2 * t3();
      out.innerHTML = `A→B: a = (${v()} − ${u()}) ÷ ${t1()} = <b>${n((v() - u()) / t1())} m/s²</b> · B→C: a = <b>0</b> · C→D: a = (0 − ${v()}) ÷ ${t3()} = <b>${n(-v() / t3())} m/s²</b><br>Distance = area = ${n(d1, 4)} + ${n(d2, 4)} + ${n(d3, 4)} = <b>${n(d1 + d2 + d3, 4)} m</b>`;
    }
    draw();
  });

  // ---------------------------------------------------------------- forces
  sim("weight", "Forces", "Weight on different planets", "The mass stays the same. The weight changes.", box => {
    const planets = {Earth: 9.8, Moon: 1.6, Mercury: 3.7, Venus: 8.8, Mars: 3.7, Jupiter: 23, Saturn: 9.0, Neptune: 11};
    const c = make(box, "div");
    const m = slider(c, "Mass", 5, 100, 5, 60, "kg", draw), p = choice(c, "Place", Object.keys(planets), draw);
    const g = canvas(box, 640, 260), out = say(box);
    function draw() {
      g.clear();
      const gs = planets[p()], w = m() * gs, stretch = 30 + w / 2300 * 100;
      line(g, 260, 20, 380, 20, INK, 5); line(g, 320, 20, 320, 34);
      g.beginPath(); g.strokeStyle = GREY; g.lineWidth = 3;
      for (let i = 0; i <= 14; i++) g.lineTo(320 + (i % 2 ? 12 : -12), 34 + stretch * i / 14);
      g.stroke();
      const y = 34 + stretch;
      rect(g, 290, y, 60, 36, "#cfd8e3", INK); text(g, m() + " kg", 320, y + 18);
      arrow(g, 370, y + 18, 370, y + 32 + w / 2300 * 70, RED, 4); text(g, `w = ${n(w, 4)} N`, 382, y + 22, RED, 15, "left");
      text(g, `${p()}: g = ${gs} N/kg`, 100, 130, INK, 15);
      out.innerHTML = `w = mg = ${m()} × ${gs} = <b>${n(w, 4)} N</b>. The mass is still ${m()} kg.`;
    }
    draw();
  });

  // ---------------------------------------------------------------- waves
  sim("waves", "Waves", "Wave explorer", "Change amplitude, frequency and wavelength.", box => {
    const c = make(box, "div");
    const A = slider(c, "Amplitude", 0.2, 2, 0.2, 1, "m"), f = slider(c, "Frequency", 0.2, 2, 0.2, 0.6, "Hz"), L = slider(c, "Wavelength", 1, 8, 0.5, 4, "m");
    let running = true;
    const pause = action(c, "Pause", () => { running = !running; pause.textContent = running ? "Pause" : "Play"; });
    const g = canvas(box, 640, 260), out = say(box);
    let t = 0;
    animate(g, dt => {
      if (running) t += dt;
      g.clear();
      const X = m => 30 + m * 36, mid = 130, Y = m => mid - m * 45;
      const y = m => A() * Math.sin(2 * Math.PI * (m / L() - f() * t));
      line(g, 30, mid, 610, mid, GREY, 1, [6, 5]);
      for (let m = 0; m <= 16; m += 2) { line(g, X(m), mid - 3, X(m), mid + 3, GREY, 1); text(g, m + " m", X(m), 248, GREY, 11); }
      g.beginPath(); g.strokeStyle = BLUE; g.lineWidth = 3;
      for (let px = 30; px <= 606; px += 2) g.lineTo(px, Y(y((px - 30) / 36)));
      g.stroke();
      const crest = (((0.25 + f() * t) * L()) % L() + L()) % L(), y0 = Y(A()) - 16;
      arrow(g, X(crest), y0, X(crest + L()), y0, RED); arrow(g, X(crest + L()), y0, X(crest), y0, RED);
      text(g, `λ = ${L()} m`, X(crest + L() / 2), y0 - 11, RED);
      const ax = X(crest + L());
      arrow(g, ax, mid, ax, Y(A()), GREEN); text(g, `A = ${A()} m`, ax + 6, (mid + Y(A())) / 2, GREEN, 13, "left");
      dot(g, X(8), Y(y(8)), 6, GOLD);
      out.innerHTML = `v = fλ = ${f()} × ${L()} = <b>${n(f() * L())} m/s</b> · period T = 1/f = <b>${n(1 / f())} s</b>. The yellow float only goes up and down.`;
    });
  });

  sim("longitudinal", "Waves", "Transverse and longitudinal", "Watch how the particles move in each type of wave.", box => {
    const c = make(box, "div");
    const kind = choice(c, "Type", ["Transverse", "Longitudinal"]);
    const g = canvas(box, 640, 200), out = say(box);
    let t = 0;
    animate(g, dt => {
      t += dt; g.clear();
      const long = kind() === "Longitudinal";
      for (let row = 0; row < (long ? 5 : 1); row++) for (let i = 0; i < 40; i++) {
        const s = Math.sin(i / 10 * 2 * Math.PI - t * 3);
        dot(g, 20 + i * 15.6 + (long ? 11 * s : 0), long ? 55 + row * 22 : 100 - 50 * s, i === 14 ? 6 : 4, i === 14 ? RED : BLUE);
      }
      arrow(g, 250, 178, 390, 178); text(g, "energy travels this way", 320, 191, INK, 12);
      out.innerHTML = long ? "Each particle oscillates <b>parallel to</b> the direction of travel of the wave (sound)."
        : "Each particle oscillates <b>perpendicular to</b> the direction of travel of the wave (light, water).";
    });
  });

  sim("diffraction", "Waves", "Ripple tank: diffraction", "Change the gap and the wavelength.", box => {
    const c = make(box, "div");
    const L = slider(c, "Wavelength", 1, 6, 0.5, 3, "cm"), gap = slider(c, "Gap width", 1, 16, 1, 3, "cm");
    const g = canvas(box, 640, 320), out = say(box);
    const wall = 220;
    let t = 0;
    animate(g, dt => {
      t += dt; g.clear();
      const lam = L() * 12, half = gap() * 6, shift = (t * 30) % lam;
      for (let x = shift; x < wall; x += lam) line(g, x, 20, x, 300, BLUE, 2);
      /* after the gap: straight in the middle, curved at each edge; a gap that is many wavelengths wide curves less */
      const ratio = gap() / L(), bend = Math.min(Math.PI / 2, Math.asin(Math.min(1, 1 / ratio)) + .25);
      for (let r = shift; r < 440; r += lam) {
        g.strokeStyle = BLUE; g.lineWidth = 2; g.globalAlpha = Math.max(.15, 1 - r / 500);
        g.beginPath();
        g.arc(wall, 160 - half, r, -bend, 0);
        g.lineTo(wall + r, 160 + half);
        g.arc(wall, 160 + half, r, 0, bend);
        g.stroke(); g.globalAlpha = 1;
      }
      rect(g, wall - 5, 10, 10, 150 - half, INK); rect(g, wall - 5, 160 + half, 10, 150 - half, INK);
      out.innerHTML = `The gap is ${n(ratio, 2)} × the wavelength: <b>${ratio <= 1.5 ? "a lot of diffraction (waves spread into curves)" : ratio <= 3 ? "some diffraction" : "little diffraction (only the edges bend)"}</b>. Wavelength, speed and frequency do not change.`;
    });
  });

  // ---------------------------------------------------------------- sound and light
  sim("echo", "Sound and Light", "Sonar and echoes", "Send a pulse to the sea bed and time the echo.", box => {
    const c = make(box, "div");
    let t = -1;
    const d = slider(c, "Depth of water", 150, 1500, 75, 750, "m", () => { t = -1; });
    action(c, "Send a pulse", () => { t = 0; });
    const g = canvas(box, 640, 300), out = say(box);
    animate(g, dt => {
      const total = 2 * d() / 1500;
      if (t >= 0 && t < total) t = Math.min(total, t + dt);
      g.clear();
      const bed = 70 + d() / 1500 * 200;
      rect(g, 0, 55, 640, 245, "#d7ecfb"); rect(g, 0, bed, 640, 300 - bed, "#c9a96e");
      rect(g, 270, 40, 100, 24, "#59636e"); rect(g, 300, 20, 35, 20, GREY);
      if (t >= 0 && t < total) {
        const half = total / 2, y = t < half ? 70 + (bed - 70) * t / half : bed - (bed - 70) * (t - half) / half;
        g.strokeStyle = t < half ? BLUE : RED; g.lineWidth = 3; g.beginPath();
        if (t < half) g.arc(320, y - 18, 24, .5, Math.PI - .5); else g.arc(320, y + 18, 24, Math.PI + .5, -.5);
        g.stroke();
      }
      arrow(g, 420, 70, 420, bed - 2); text(g, `${d()} m`, 432, (70 + bed) / 2, INK, 14, "left");
      if (t >= 0) text(g, `timer: ${t.toFixed(2)} s`, 20, 25, INK, 16, "left");
      out.innerHTML = t >= total ? `Echo after <b>${n(total)} s</b>. Distance travelled = 1500 × ${n(total)} = ${2 * d()} m (down and back), so depth = <b>${d()} m</b>.` : "Sound travels at 1500 m/s in water.";
    });
  });

  sim("sound", "Sound and Light", "See and hear sound", "Loudness is amplitude. Pitch is frequency.", box => {
    const c = make(box, "div");
    let audio = null, osc = null, gain = null;
    const f = slider(c, "Frequency", 100, 2000, 50, 400, "Hz", update), v = slider(c, "Loudness", 1, 10, 1, 4, "", update);
    const b = action(c, "🔊 Play", () => {
      if (osc) return stop();
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      osc = audio.createOscillator(); gain = audio.createGain();
      osc.connect(gain).connect(audio.destination); update(); osc.start(); b.textContent = "■ Stop";
    });
    function stop() { if (osc) { osc.stop(); osc = null; b.textContent = "🔊 Play"; } }
    const g = canvas(box, 640, 200), out = say(box);
    function update() {
      if (osc) { osc.frequency.value = f(); gain.gain.value = v() / 60; }
      g.clear();
      line(g, 0, 100, 640, 100, GREY, 1, [6, 5]);
      g.beginPath(); g.strokeStyle = GREEN; g.lineWidth = 3;
      for (let x = 0; x <= 640; x++) g.lineTo(x, 100 - v() * 8 * Math.sin(2 * Math.PI * f() * x / 640 * 0.01));
      g.stroke();
      text(g, "screen shows 0.01 s", 560, 188, GREY, 12);
      out.innerHTML = `${n(f() * .01)} waves in 0.01 s. Period = 1 ÷ ${f()} = <b>${n(1 / f())} s</b>.`;
    }
    window.addEventListener("hashchange", stop, {once: true});
    update();
  });

  sim("spectrum", "Sound and Light", "Electromagnetic spectrum", "Pick a part of the spectrum.", box => {
    const bands = [["Radio", "about 1 m to 1 km", "aerials", "radio and TV", "aerial", "little known risk at normal levels"],
      ["Microwave", "about 1 cm", "magnetron", "phones, satellites, cooking", "diode probe", "heats body tissue"],
      ["Infrared", "about 0.01 mm", "warm objects", "thermal cameras, remote controls", "blackened thermometer", "burns"],
      ["Visible", "400 to 700 nm", "Sun, lamps", "seeing, laser surgery", "eye, camera", "bright light damages the retina"],
      ["Ultraviolet", "about 100 nm", "Sun, UV lamps", "treating skin conditions", "fluorescent paint", "sunburn, skin cancer"],
      ["X-ray", "about 0.1 nm", "X-ray tube", "seeing broken bones, airport scanners", "photographic film", "can damage cells and cause cancer"],
      ["Gamma", "less than 0.01 nm", "radioactive nuclei", "treating cancer, sterilising", "Geiger–Müller tube", "can damage cells and cause cancer"]];
    const c = make(box, "div");
    const pick = choice(c, "Wave", bands.map(b => b[0]), draw);
    const g = canvas(box, 640, 170), out = say(box);
    function draw() {
      g.clear();
      const i = bands.findIndex(b => b[0] === pick()), colours = ["#66737a", "#8e6e53", "#c0392b", "#2e9e4f", "#7d3cbe", "#2a5cb8", "#24292f"];
      bands.forEach((b, j) => { rect(g, 10 + j * 89, 20, 87, 40, colours[j]); text(g, b[0], 53 + j * 89, 40, "#fff", 12); });
      rect(g, 10 + i * 89, 18, 87, 44, null, GOLD);
      g.beginPath(); g.strokeStyle = colours[i]; g.lineWidth = 2.5;
      for (let x = 10; x <= 630; x++) g.lineTo(x, 108 - 26 * Math.sin(2 * Math.PI * (x - 10) / (240 / Math.pow(1.75, i))));
      g.stroke();
      arrow(g, 180, 158, 460, 158, GREY); text(g, "frequency and energy increase", 320, 146, GREY, 12);
      const b = bands[i];
      out.innerHTML = `<b>${b[0]}</b><br>Wavelength: ${b[1]}<br>Source: ${b[2]}<br>Used for: ${b[3]}<br>Detector: ${b[4]}<br>Hazard: ${b[5]}<br>Speed in a vacuum: 300 000 000 m/s, like all of them.`;
    }
    draw();
  });

  sim("refraction", "Sound and Light", "Refraction in a block", "Change the angle and watch the ray bend.", box => {
    const c = make(box, "div");
    const a = slider(c, "Angle of incidence", 0, 75, 5, 45, "°", draw), m = choice(c, "Material", ["Glass", "Water", "Diamond"], draw);
    const g = canvas(box, 640, 340), out = say(box);
    function draw() {
      g.clear();
      const idx = {Glass: 1.5, Water: 1.33, Diamond: 2.4}[m()], i = a() * Math.PI / 180, r = Math.asin(Math.sin(i) / idx);
      rect(g, 80, 100, 480, 140, "#dceefa", BLUE);
      const x0 = 270, x1 = x0 + 140 * Math.tan(r);
      line(g, x0, 20, x0, 170, GREY, 1.5, [7, 5]); line(g, x1, 170, x1, 320, GREY, 1.5, [7, 5]);
      arrow(g, x0 - 90 * Math.tan(i), 10, x0, 100, RED, 3);
      line(g, x0, 100, x1, 240, RED, 3);
      arrow(g, x1, 240, x1 + 90 * Math.tan(i), 330, RED, 3);
      line(g, x0, 100, x0 + 140 * Math.tan(i), 240, GREY, 1, [3, 4]);
      text(g, m(), 520, 115, BLUE); text(g, "normal", x0 + 30, 30, GREY, 12);
      text(g, `${a()}°`, x0 - 26, 62, RED); text(g, `${Math.round(r * 180 / Math.PI)}°`, x0 + 22, 148, RED);
      out.innerHTML = a() === 0 ? "Along the normal: the light slows down but does <b>not</b> change direction."
        : `Entering ${m().toLowerCase()} the light slows down and bends <b>towards</b> the normal. Leaving, it speeds up and bends <b>away</b>. The ray comes out parallel to the way it went in.`;
    }
    draw();
  });

  sim("lenses", "Sound and Light", "Lenses and eye defects", "Fix long and short sight with glasses.", box => {
    const c = make(box, "div");
    const eye = choice(c, "Eye", ["Normal", "Short sighted", "Long sighted"], draw), lens = choice(c, "Glasses", ["None", "Convex", "Concave"], draw);
    const g = canvas(box, 640, 280), out = say(box);
    function draw() {
      g.clear();
      const e = eye(), l = lens(), right = (e === "Short sighted" && l === "Concave") || (e === "Long sighted" && l === "Convex") || (e === "Normal" && l === "None");
      const focus = {Normal: 0, "Short sighted": -55, "Long sighted": 60}[e] + (l === "Concave" ? 55 : l === "Convex" ? -60 : 0);
      const retina = 520;
      g.beginPath(); g.strokeStyle = INK; g.lineWidth = 3; g.arc(430, 140, 90, 0, 7); g.stroke();
      g.beginPath(); g.fillStyle = "#cfe6f7"; g.ellipse(345, 140, 14, 55, 0, 0, 7); g.fill(); g.stroke();
      line(g, retina, 105, retina, 175, RED, 4); text(g, "retina", retina + 36, 140, RED);
      if (l !== "None") {
        g.beginPath(); g.fillStyle = "#dceefa"; g.strokeStyle = INK;
        if (l === "Convex") { g.moveTo(210, 70); g.quadraticCurveTo(242, 140, 210, 210); g.quadraticCurveTo(178, 140, 210, 70); }
        else { g.moveTo(196, 70); g.lineTo(226, 70); g.quadraticCurveTo(204, 140, 226, 210); g.lineTo(196, 210); g.quadraticCurveTo(218, 140, 196, 70); }
        g.fill(); g.stroke();
        text(g, l.toLowerCase() + " lens", 211, 230);
      }
      const fx = retina + focus, bend = l === "Convex" ? -8 : l === "Concave" ? 8 : 0;
      for (const dy of [-40, -20, 20, 40]) {
        const y = 140 + dy + Math.sign(dy) * bend, stop = Math.max(fx, retina);
        line(g, 30, 140 + dy, 211, 140 + dy, GOLD, 2.5);
        line(g, 211, 140 + dy, 345, y, GOLD, 2.5);
        line(g, 345, y, stop, y + (140 - y) * (stop - 345) / (fx - 345), GOLD, 2.5);
      }
      dot(g, fx, 140, 5, BLUE);
      out.innerHTML = right ? "✓ The light focuses <b>on the retina</b>: a clear image." : focus < 0
        ? "The light focuses <b>in front of</b> the retina: blurred. The rays need to be spread out first." : focus > 0
        ? "The light would focus <b>behind</b> the retina: blurred. The rays need to be brought together more." : "This eye does not need those glasses.";
    }
    draw();
  });

  // ---------------------------------------------------------------- electricity
  sim("fields", "Electricity", "Electric fields", "See the field lines around charges and between plates.", box => {
    const c = make(box, "div");
    const kind = choice(c, "Show", ["Positive charge", "Negative charge", "Two like charges", "Two unlike charges", "Uniform field"], draw);
    const g = canvas(box, 640, 300), out = say(box);
    function draw() {
      g.clear();
      const k = kind();
      if (k === "Uniform field") {
        rect(g, 100, 30, 440, 14, RED); rect(g, 100, 256, 440, 14, BLUE);
        for (let x = 140; x <= 500; x += 60) { arrow(g, x, 46, x, 252, INK, 2); text(g, "+", x, 18, RED, 18); text(g, "−", x, 284, BLUE, 18); }
        out.innerHTML = "Parallel, equally spaced lines: the force is the <b>same everywhere</b> between the plates."; return;
      }
      const q = k === "Positive charge" ? [[320, 150, 1]] : k === "Negative charge" ? [[320, 150, -1]]
        : k === "Two like charges" ? [[220, 150, 1], [420, 150, 1]] : [[220, 150, 1], [420, 150, -1]];
      for (const [cx, cy, s] of q) {
        if (k === "Two unlike charges" && s < 0) continue;       // the lines from the + charge already end on it
        for (let i = 0; i < 16; i++) {
          const a = (i + .5) / 16 * 2 * Math.PI;
          let x = cx + 18 * Math.cos(a), y = cy + 18 * Math.sin(a);
          const path = [[x, y]];
          for (let step = 0; step < 400; step++) {
            let ex = 0, ey = 0, reached = false;
            for (const [qx, qy, qs] of q) {
              const dx = x - qx, dy = y - qy, r = Math.hypot(dx, dy);
              if (r < 16 && qs !== s) reached = true;
              ex += qs * dx / r ** 3; ey += qs * dy / r ** 3;
            }
            const m = Math.hypot(ex, ey) || 1;
            x += s * 4 * ex / m; y += s * 4 * ey / m;
            path.push([x, y]);
            if (reached || x < 0 || x > 640 || y < 0 || y > 300) break;
          }
          g.beginPath(); g.strokeStyle = INK; g.lineWidth = 1.6; path.forEach(p => g.lineTo(p[0], p[1])); g.stroke();
          const j = Math.max(0, Math.min(12, path.length - 2)), [ax, ay] = path[j], [bx, by] = path[j + 1];
          if (s > 0) arrow(g, ax, ay, bx, by, INK, 1.6); else arrow(g, bx, by, ax, ay, INK, 1.6);
        }
      }
      for (const [x, y, s] of q) { dot(g, x, y, 17, s > 0 ? RED : BLUE); text(g, s > 0 ? "+" : "−", x, y, "#fff", 22); }
      out.innerHTML = {"Positive charge": "Arrows point <b>away</b> from a positive charge.", "Negative charge": "Arrows point <b>towards</b> a negative charge.",
        "Two like charges": "Like charges <b>repel</b>.", "Two unlike charges": "Unlike charges <b>attract</b>."}[k] + " Closer lines mean a stronger field.";
    }
    draw();
  });

  sim("circuit", "Electricity", "Series and parallel circuits", "Change the resistors and read every meter.", box => {
    const c = make(box, "div");
    const kind = choice(c, "Circuit", ["Series", "Parallel"]);
    const V = slider(c, "Supply voltage", 2, 12, 1, 12, "V"), R1 = slider(c, "Resistor 1", 2, 24, 2, 4, "Ω"), R2 = slider(c, "Resistor 2", 2, 24, 2, 12, "Ω");
    const g = canvas(box, 640, 280), out = say(box);
    let t = 0;
    const res = (x, y, label, v, i) => {
      rect(g, x - 36, y - 14, 72, 28, "#fff", INK); text(g, label, x, y);
      text(g, `${n(v)} V`, x, y - 28, RED); text(g, `${n(i)} A`, x, y + 28, BLUE);
    };
    const wire = p => { g.beginPath(); g.strokeStyle = INK; g.lineWidth = 2; p.forEach(q => g.lineTo(...q)); g.stroke(); };
    function flow(path, current) {
      let len = 0;
      const parts = path.slice(1).map((p, i) => { const a = path[i], l = Math.hypot(p[0] - a[0], p[1] - a[1]); len += l; return [a, p, l]; });
      for (let s = (t * current * 40) % 34; s < len; s += 34) {
        let d = s;
        for (const [a, b, l] of parts) { if (d <= l) { dot(g, a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, 3.5, GOLD); break; } d -= l; }
      }
    }
    animate(g, dt => {
      t += dt; g.clear();
      const series = kind() === "Series";
      const RT = series ? R1() + R2() : 1 / (1 / R1() + 1 / R2()), I = V() / RT;
      const battery = () => { rect(g, 296, 30, 48, 30, "#fff"); line(g, 308, 28, 308, 62, INK, 3); line(g, 320, 36, 320, 54, INK, 7); line(g, 332, 28, 332, 62, INK, 3); text(g, `${V()} V`, 320, 14); };
      if (series) {
        const loop = [[320, 45], [520, 45], [520, 190], [120, 190], [120, 45], [320, 45]];
        wire(loop); flow(loop, I); battery();
        res(240, 190, R1() + " Ω", I * R1(), I); res(420, 190, R2() + " Ω", I * R2(), I);
      } else {
        const a = [[320, 45], [520, 45], [520, 140], [120, 140], [120, 45], [320, 45]], b = [[520, 140], [520, 225], [120, 225], [120, 140]];
        wire(a); wire(b);
        flow([[320, 45], [520, 45], [520, 140]], I); flow([[120, 140], [120, 45], [320, 45]], I);
        flow([[520, 140], [120, 140]], V() / R1()); flow(b, V() / R2());
        battery(); dot(g, 520, 140, 5, INK); dot(g, 120, 140, 5, INK);
        res(320, 140, R1() + " Ω", V(), V() / R1()); res(320, 225, R2() + " Ω", V(), V() / R2());
      }
      text(g, `supply current ${n(I)} A`, 440, 26, BLUE);
      out.innerHTML = series ? `R<sub>T</sub> = ${R1()} + ${R2()} = <b>${RT} Ω</b>. Same current everywhere. Voltages add: ${n(I * R1())} + ${n(I * R2())} = ${V()} V.`
        : `1/R<sub>T</sub> = 1/${R1()} + 1/${R2()}, so R<sub>T</sub> = <b>${n(RT)} Ω</b>. Same voltage on each branch. Currents add: ${n(V() / R1())} + ${n(V() / R2())} = ${n(I)} A.`;
    });
  });

  sim("vilab", "Electricity", "V–I graph lab", "Take readings and plot a graph for a resistor, lamp and diode.", box => {
    const volts = {Resistor: i => i * 8, "Filament lamp": i => 3 * i + 12 * i * i * i, Diode: i => i > 0 ? 0.65 + 0.12 * Math.log(1 + i * 20) : 0};
    const why = {Resistor: "V ÷ I is always the same: ohmic.", "Filament lamp": "V ÷ I gets bigger as the lamp heats up: not ohmic.", Diode: "Almost no current until about 0.7 V: not ohmic."};
    const c = make(box, "div");
    let points = {};
    const comp = choice(c, "Component", Object.keys(volts), draw), I = slider(c, "Current", 0, 1, 0.05, 0.2, "A", draw);
    action(c, "Record a reading", () => { (points[comp()] = points[comp()] || []).push(I()); draw(); });
    action(c, "Clear", () => { points = {}; draw(); });
    const g = canvas(box, 640, 320), out = say(box);
    function draw() {
      g.clear();
      const X = i => 60 + i * 540, Y = v => 270 - v * 16;
      for (let v = 0; v <= 16; v += 2) { line(g, 60, Y(v), 600, Y(v), "#e5e7eb", 1); text(g, v, 50, Y(v), INK, 12, "right"); }
      for (let i = 0; i <= 10; i += 2) { line(g, X(i / 10), 270, X(i / 10), 14, "#e5e7eb", 1); text(g, i / 10, X(i / 10), 284, INK, 12); }
      line(g, 60, 270, 600, 270); line(g, 60, 270, 60, 14);
      text(g, "current (A)", 330, 304); g.save(); g.translate(18, 140); g.rotate(-Math.PI / 2); text(g, "voltage (V)", 0, 0); g.restore();
      const colours = {Resistor: BLUE, "Filament lamp": RED, Diode: GREEN};
      for (const k of Object.keys(points)) for (const i of points[k]) dot(g, X(i), Y(volts[k](i)), 5, colours[k]);
      const v = volts[comp()](I());
      g.strokeStyle = colours[comp()]; g.lineWidth = 2; g.beginPath(); g.arc(X(I()), Y(v), 8, 0, 7); g.stroke();
      out.innerHTML = `Ammeter: <b>${I().toFixed(2)} A</b> · Voltmeter: <b>${v.toFixed(2)} V</b>` + (I() ? ` · V ÷ I = <b>${n(v / I())} Ω</b>` : "") + `<br>${why[comp()]}`;
    }
    draw();
  });

  sim("scope", "Electricity", "a.c. and d.c. on an oscilloscope", "Compare a battery with a generator.", box => {
    const c = make(box, "div");
    const kind = choice(c, "Supply", ["Battery (d.c.)", "Generator (a.c.)"]), A = slider(c, "Size of voltage", 1, 5, 1, 3, "V"), f = slider(c, "a.c. frequency", 1, 8, 1, 2, "Hz");
    const g = canvas(box, 640, 260), out = say(box);
    let t = 0;
    animate(g, dt => {
      t += dt; rect(g, 0, 0, 640, 260, "#0d1f17");
      for (let x = 0; x <= 640; x += 40) line(g, x, 0, x, 260, "#1f4030", 1);
      for (let y = 10; y <= 260; y += 40) line(g, 0, y, 640, y, "#1f4030", 1);
      line(g, 0, 130, 640, 130, "#4b7a60", 2);
      const ac = kind().startsWith("Gen");
      g.beginPath(); g.strokeStyle = "#5dfc8c"; g.lineWidth = 3;
      for (let x = 0; x <= 640; x += 2) g.lineTo(x, 130 - A() * 22 * (ac ? Math.sin(2 * Math.PI * f() * (x / 640 - t / 4)) : 1));
      g.stroke();
      for (let i = 0; i < 20; i++) { const x = (i * 34 + (ac ? 16 * Math.sin(2 * Math.PI * f() * t / 4) : t * 40) + 680) % 680; dot(g, x, 245, 5, GOLD); }
      out.innerHTML = ac ? "<b>a.c.</b>: the voltage goes above and below zero, and the electrons (yellow) move <b>back and forth</b>." : "<b>d.c.</b>: one side of zero only, and the electrons (yellow) drift <b>one way</b>.";
    });
  });

  sim("sensor", "Electricity", "Night light and frost alarm", "Change the light or temperature and watch the transistor switch.", box => {
    const c = make(box, "div");
    const kind = choice(c, "Circuit", ["Night light (LDR)", "Frost alarm (thermistor)"], draw);
    const level = slider(c, "Light level or temperature", 0, 100, 5, 70, "%", draw), R = slider(c, "Variable resistor", 1, 50, 1, 20, "kΩ", draw);
    const g = canvas(box, 640, 300), out = say(box);
    function draw() {
      g.clear();
      const ldr = kind().startsWith("Night"), Rs = 0.5 * Math.pow(200, 1 - level() / 100), V = 6 * Rs / (Rs + R()), on = V >= 0.7;
      line(g, 80, 40, 520, 40); line(g, 80, 260, 520, 260); text(g, "+6 V", 60, 40); text(g, "0 V", 60, 260);
      line(g, 160, 40, 160, 260); dot(g, 160, 150, 4, INK);
      rect(g, 146, 70, 28, 56, "#fff", INK); text(g, `${R()} kΩ`, 110, 98);
      rect(g, 146, 180, 28, 56, "#fff", INK);
      if (ldr) { arrow(g, 116, 172, 140, 192, INK, 1.5); arrow(g, 116, 192, 140, 212, INK, 1.5); } else line(g, 138, 232, 182, 184, INK, 2);
      text(g, ldr ? "LDR" : "thermistor", 225, 222); text(g, `${n(Rs, 2)} kΩ`, 225, 204);
      line(g, 160, 150, 330, 150); line(g, 330, 122, 330, 178, INK, 4);
      line(g, 330, 135, 368, 112); line(g, 368, 112, 368, 40);
      line(g, 330, 165, 368, 188); arrow(g, 334, 168, 362, 185, INK, 2); line(g, 368, 188, 368, 260);
      text(g, "transistor", 415, 150);
      dot(g, 368, 75, 17, on ? "#ffd84d" : "#e5e7eb"); text(g, "LED", 368, 75);
      if (on) for (let a = 0; a < 6.2; a += .8) line(g, 368 + 22 * Math.cos(a), 75 + 22 * Math.sin(a), 368 + 32 * Math.cos(a), 75 + 32 * Math.sin(a), GOLD, 2);
      text(g, `${V.toFixed(2)} V`, 250, 135, on ? GREEN : RED, 16);
      if (ldr) { rect(g, 480, 90, 120, 90, `hsl(210,60%,${15 + level() * .7}%)`); dot(g, 540, 135, 22, level() > 40 ? "#ffd84d" : "#e8e8d8"); }
      else { rect(g, 530, 90, 20, 100, "#fff", INK); rect(g, 532, 188 - level() * .94, 16, level() * .94, RED); dot(g, 540, 200, 16, RED); }
      out.innerHTML = `${ldr ? "Light level" : "Temperature"} ${level() > 50 ? "high" : "low"} → ${ldr ? "LDR" : "thermistor"} resistance <b>${n(Rs, 2)} kΩ</b> → voltage across it <b>${V.toFixed(2)} V</b> → transistor <b>${on ? "ON, LED lights" : "OFF, LED dark"}</b> (switches at about 0.7 V).`;
    }
    draw();
  });

  sim("power", "Electricity", "Power and energy", "Compare appliances and the energy they use.", box => {
    const things = {"LED lamp": 9, "Laptop": 60, "Games console": 150, "Hair dryer": 1800, "Kettle": 2300, "Electric shower": 9000};
    const c = make(box, "div");
    const k = choice(c, "Appliance", Object.keys(things), draw), m = slider(c, "Time switched on", 1, 60, 1, 5, "minutes", draw);
    const g = canvas(box, 640, 220), out = say(box);
    function draw() {
      g.clear();
      Object.entries(things).forEach(([name, P], i) => {
        const y = 24 + i * 34, w = Math.max(3, P / 9000 * 400);
        text(g, name, 130, y, name === k() ? BLUE : INK, 13, "right");
        rect(g, 140, y - 11, w, 22, name === k() ? BLUE : "#cbd5e1"); text(g, P + " W", 148 + w, y, INK, 12, "left");
      });
      const P = things[k()], E = P * m() * 60;
      out.innerHTML = `E = P × t = ${P} × ${m() * 60} = <b>${spaced(E)} J</b> · current from 230 V: I = P ÷ V = <b>${n(P / 230)} A</b>`;
    }
    draw();
  });

  // ---------------------------------------------------------------- gases and heat
  sim("gas", "Gases and Heat", "Gas particles", "Change temperature and volume and watch the pressure.", box => {
    const c = make(box, "div");
    const T = slider(c, "Temperature", 50, 600, 25, 300, "K"), V = slider(c, "Volume", 2, 10, 1, 6, "litres");
    const g = canvas(box, 640, 260), out = say(box);
    const balls = Array.from({length: 45}, () => { const a = Math.random() * 7; return {x: Math.random(), y: Math.random(), dx: Math.cos(a), dy: Math.sin(a)}; });
    animate(g, dt => {
      g.clear();
      const w = V() * 44, h = 210, x0 = 20, y0 = 25, speed = Math.sqrt(T()) * 11;
      for (const b of balls) {
        b.x += b.dx * speed * dt / w; b.y += b.dy * speed * dt / h;
        for (const [p, v] of [["x", "dx"], ["y", "dy"]]) {
          if (b[p] < 0) { b[p] = 0; b[v] = Math.abs(b[v]); }
          if (b[p] > 1) { b[p] = 1; b[v] = -Math.abs(b[v]); }
        }
        dot(g, x0 + b.x * w, y0 + b.y * h, 4.5, T() > 350 ? RED : BLUE);
      }
      rect(g, x0 - 5, y0 - 5, w + 10, h + 10, null, INK); rect(g, x0 + w + 5, y0 - 5, 14, h + 10, GREY);
      const P = 101 * (T() / 300) * (6 / V()), angle = Math.PI * (1 - Math.min(1, P / 620));
      g.beginPath(); g.arc(560, 165, 62, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      arrow(g, 560, 165, 560 + 52 * Math.cos(angle), 165 - 52 * Math.sin(angle), RED, 3);
      text(g, `${Math.round(P)} kPa`, 560, 190, INK, 16); text(g, "pressure", 560, 210, GREY, 12);
      out.innerHTML = `${T()} K = ${T() - 273} °C. Hotter → particles <b>faster</b> → more and harder hits on the walls → <b>more pressure</b>. Smaller space → hits <b>more often</b> → more pressure.`;
    });
  });

  sim("pressure", "Gases and Heat", "Pressure and area", "The same weight on a bigger or smaller area.", box => {
    const area = {"Stiletto heels": 0.0002, "Trainers": 0.035, "Skis": 0.3, "Snow shoes": 0.4};
    const c = make(box, "div");
    const m = slider(c, "Mass of person", 30, 100, 5, 60, "kg", draw), shoe = choice(c, "Wearing", Object.keys(area), draw);
    const g = canvas(box, 640, 230), out = say(box);
    function draw() {
      g.clear();
      const A = area[shoe()], W = m() * 9.8, P = W / A, sink = Math.min(80, Math.sqrt(P) / 14), width = 20 + Math.sqrt(A) * 260;
      rect(g, 0, 130, 640, 100, "#e8f3fb"); rect(g, 320 - width / 2, 130, width, sink, "#fff");
      dot(g, 320, 30 + sink, 16, "#59636e"); line(g, 320, 46 + sink, 320, 95 + sink, INK, 7); line(g, 320, 95 + sink, 305, 125 + sink, INK, 6); line(g, 320, 95 + sink, 335, 125 + sink, INK, 6);
      rect(g, 320 - width / 2, 123 + sink, width, 8, RED);
      arrow(g, 250, 40, 250, 100, RED, 3); text(g, `${n(W)} N`, 215, 70, RED);
      out.innerHTML = `P = F ÷ A = ${n(W)} ÷ ${A} = <b>${spaced(Math.round(P))} Pa</b>. Bigger area → smaller pressure → sinks less.`;
    }
    draw();
  });

  // ---------------------------------------------------------------- space
  sim("lightyear", "Space", "How far is a light year?", "Send light from the Sun and see how long it takes.", box => {
    const places = {"the Earth": [500, "8 minutes 20 s"], "Jupiter": [2600, "43 minutes"], "Neptune": [15000, "about 4 hours"],
      "Proxima Centauri (nearest star)": [4.2 * 3.15e7, "4.2 years"], "the centre of our galaxy": [26000 * 3.15e7, "26 000 years"], "the Andromeda galaxy": [2.5e6 * 3.15e7, "2 500 000 years"]};
    const c = make(box, "div");
    let t = 0;
    const to = choice(c, "Light from the Sun to", Object.keys(places), () => { t = 0; });
    const g = canvas(box, 640, 120), out = say(box);
    animate(g, dt => {
      t = (t + dt / 4) % 1.3;
      rect(g, 0, 0, 640, 120, "#0b1026");
      dot(g, 40, 60, 24, "#ffd84d"); dot(g, 600, 60, 10, "#7fb7ff");
      line(g, 64, 60, 64 + Math.min(1, t) * 524, 60, "#fff3a0", 3);
      const [seconds, words] = places[to()];
      text(g, to(), 620, 100, "#fff", 13, "right"); text(g, "Sun", 40, 100, "#fff");
      out.innerHTML = `Light takes <b>${words}</b>. Distance = 300 000 000 m/s × ${sci(seconds)} s = <b>${sci(3e8 * seconds)} m</b>. (The picture is not to scale.)`;
    });
  });

  sim("rocket", "Space", "Rocket launch", "Newton's third law and unbalanced force.", box => {
    const c = make(box, "div");
    let h = 0, v = 0, on = false;
    const reset = () => { h = 0; v = 0; on = false; };
    const thrust = slider(c, "Thrust from the engines", 0, 40, 2, 20, "kN", reset), m = slider(c, "Mass of rocket", 500, 3000, 250, 1000, "kg", reset);
    action(c, "Launch", () => { reset(); on = true; });
    const g = canvas(box, 640, 320), out = say(box);
    animate(g, dt => {
      const W = m() * 9.8, F = thrust() * 1000, a = Math.max(0, (F - W) / m());
      if (on && h < 200) { v += a * dt; h += v * dt; }
      rect(g, 0, 0, 640, 320, "#eaf4fc"); rect(g, 0, 290, 640, 30, "#8a9a5b");
      const y = 290 - Math.min(190, h);
      rect(g, 185, y - 70, 30, 60, "#cfd8e3", INK); g.beginPath(); g.fillStyle = RED; g.moveTo(182, y - 70); g.lineTo(200, y - 100); g.lineTo(218, y - 70); g.fill();
      if (on && F > 0) { g.beginPath(); g.fillStyle = "#ff9d00"; g.moveTo(188, y - 10); g.lineTo(200, y + 10 + Math.random() * 14); g.lineTo(212, y - 10); g.fill(); }
      arrow(g, 250, y - 40, 250, y - 60 - F / 700, BLUE, 4); text(g, `thrust ${n(F, 4)} N`, 262, y - 60, BLUE, 13, "left");
      arrow(g, 150, y - 40, 150, y - 40 + Math.min(y > 250 ? 38 : 70, W / 700), RED, 4); text(g, `weight ${n(W, 4)} N`, 138, y - 30, RED, 13, "right");
      out.innerHTML = F > W ? `The rocket pushes gas down; the gas pushes the rocket up. Unbalanced force = ${n(F, 4)} − ${n(W, 4)} = ${n(F - W, 4)} N, so a = <b>${n(a)} m/s²</b>.`
        : "The thrust is not bigger than the weight: the rocket <b>stays on the ground</b>.";
    });
  });

  sim("expansion", "Space", "The expanding Universe", "Run time forwards and watch the galaxies move apart.", box => {
    const c = make(box, "div");
    const age = slider(c, "Time since the Big Bang", 1, 14, 1, 7, "billion years", draw);
    const g = canvas(box, 640, 320), out = say(box);
    let seed = 7;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const galaxies = Array.from({length: 40}, () => ({a: rand() * 2 * Math.PI, r: 20 + rand() * 300}));
    function draw() {
      rect(g, 0, 0, 640, 320, "#0b1026");
      const s = age() / 14;
      galaxies.forEach(q => dot(g, 320 + q.r * s * Math.cos(q.a), 160 + q.r * s * Math.sin(q.a) * .55, 4, `hsl(${220 - q.r * s * .7},80%,70%)`));
      dot(g, 320, 160, 6, "#fff"); text(g, "us", 320, 143, "#fff");
      out.innerHTML = "Every galaxy is moving away from us, and the further ones move faster, so their light is <b>red shifted</b> more. Run time backwards and everything was together: the <b>Big Bang</b>. (We are not at a special centre; every galaxy sees the same.)";
    }
    draw();
  });

  // ---------------------------------------------------------------- public
  function mount(el, id) {
    const s = list.find(x => x.id === id);
    if (!s) return;
    make(el, "div", "kicker", "Simulation");
    make(el, "h3", "", s.name);
    make(el, "p", "soft", s.what);
    s.build(make(el, "div", "sim"));
  }
  window.SIMS = {list, mount};
})();
