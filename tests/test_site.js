// node tests/test_site.js — checks the bank, the answer checker, the lessons and the Gap Buster mapping.
const fs = require("fs"), path = require("path");
const site = path.join(__dirname, "..", "site");
global.window = {};
require(path.join(site, "data/bank.js"));
require(path.join(site, "gaps.js"));
require(path.join(site, "sims.js"));
const PLOT = require(path.join(site, "plot.js"));
const RAY = require(path.join(site, "ray.js"));
const {isCorrect, mark, UNITS, SEP} = require(path.join(site, "check.js"));
const {BANK, GAPS, SIMS} = global.window;
const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); };

// the checker, including things that must be REJECTED
check(isCorrect("340 m/s", 340) && isCorrect("1 500 m", 1500) && isCorrect("3,920 N", 3920), "units and spaces");
check(!isCorrect("341", 340) && !isCorrect("34", 340), "whole numbers exact");
check(isCorrect("0.067 s", 1 / 15) && isCorrect("0.33", 1 / 3) && !isCorrect("0.3", 1 / 3), "rounding");
check(isCorrect("0.004", 0.004) && !isCorrect("0.008", 0.004), "small numbers");
check(isCorrect("9.46 x 10^15 m", 9460800000000000) && isCorrect("9.46x10^15", 9460800000000000), "standard form");
check(isCorrect("1.5 m/s²", 1.5) && isCorrect("-2 m/s^2", -2) && !isCorrect("2 m/s²", -2), "acceleration");
check(isCorrect("32Ω", 32) && isCorrect("20 °C", 20) && isCorrect("120 kPa", 120), "symbols");
const m48 = (n, u) => mark(n + SEP + u, {a: 48, unit: "kPa"});
check(m48("48", "kPa").ok && !m48("48", "Pa").ok && !m48("48", "").ok, "unit must be right");
check(/right size in Pa/.test(m48("48000", "Pa").note) && /number is right/.test(m48("48", "N").note), "unit notes");
check(!isCorrect("", 0) && !isCorrect("12 + 3", 12) && !isCorrect("abc", 1), "blank and nonsense");

let questions = 0, wrongs = 0;
const ids = new Set(), img = i => check(fs.existsSync(path.join(site, i.src)), "missing image " + i.src);
for (const t of BANK.topics) for (const l of t.levels) {
  check(l.questions.length > 0, `no questions: ${t.name} / ${l.name}`);
  for (const q of l.questions) {
    questions++;
    const where = `${t.name} / ${l.name} / ${q.id}: ${q.text.slice(0, 60)}`;
    check(!ids.has(q.id), "duplicate id " + q.id); ids.add(q.id);
    if (q.img) img(q.img);
    if (/^(Amplitude from Crest|Crest to Trough from|Wavelength from Several)/.test(l.name)) check(q.img, "wave question without a diagram: " + where);
    check(!/\$|\*\*|\\[a-z]{3}|undefined|NaN|\de[+-]\d/.test(JSON.stringify([q.text, q.opts, q.sol])), "markup or e-notation: " + where);
    if (q.plot) {
      const g = q.plot, on = (v, step) => Math.abs(v / (step / 5) - Math.round(v / (step / 5))) < 1e-6;
      for (const [x, y] of g.points) check(on(x, g.xstep) && on(y, g.ystep) && x <= g.xstep * g.nx && y <= g.ystep * g.ny, "point off the grid: " + where);
      check(PLOT.markPoints(g, g.points.map(p => PLOT.units(g, p))).ok && !PLOT.markPoints(g, g.points.slice(1).map(p => PLOT.units(g, p))).ok, "plot marking: " + where);
      if (g.kind === "fit") {
        const [m, c] = g.fit, end = i => PLOT.units(g, [i * g.xstep, Math.max(0, m * i * g.xstep + c)]);
        check(PLOT.markLine(g, [end(1), end(5)]).ok, "good line rejected: " + where);
        check(!PLOT.markLine(g, [end(1), [end(5)[0], end(5)[1] + 8]]).ok, "bad line accepted: " + where);
      }
      if (g.kind === "fit") check(Math.abs(g.fit[0] * g.xstep - g.ystep) < g.ystep * .4, "odd best fit: " + where);
      continue;
    }
    if (q.ray) {
      // the true path marks as correct; a straight-through line does not (unless it really is straight)
      const g = q.ray, s = RAY.solve(g), on = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k], right = RAY.mark(g, s.leave, on(s.leave, s.d2, 90));
      check(s.leave && right.ok, "true ray rejected: " + where + " " + right.why);
      check([s.leave, on(s.leave, s.d2, 90)].every(p => p[0] > 0 && p[0] < 600 && p[1] > 0 && p[1] < 380), "ray leaves the picture: " + where);
      check(Math.abs(s.a2) < Math.asin(1 / 1.5) - 0.05, "too close to total internal reflection: " + where);
      if (Math.abs(s.i) > 0.01) check(!RAY.mark(g, on(s.leave, s.d1, 0), on(s.leave, s.d1, 90)).ok, "unbent exit accepted: " + where);
      continue;
    }
    if (q.explain) {
      check(q.points.length >= 1 && q.a, "explain without points: " + where);
      if (!/evidence for the Big Bang|two difficulties/.test(q.text))
        check(q.principle && q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.includes(q.principle), "explain without a key principle: " + where);
      check(!/Which (statement|explanation)|kinetic model|third law/.test(q.text), "explain wording: " + where);
      continue;
    }
    if (q.opts) { check(q.opts.includes(q.a), `answer not among options: ${where}`); check(new Set(q.opts).size === q.opts.length, "repeated option: " + where); }
    check(mark(String(q.a), q, {}).ok, `own answer rejected: ${where}: ${q.a}`);
    if (q.unit) check(UNITS.includes(q.unit) && mark(q.a + SEP + q.unit, q, {}).ok, `unit not in the list: ${where}: ${q.unit}`);
    for (const s of q.steps || []) if (!s.info && s.unit) check(UNITS.includes(s.unit), `step unit not in the list: ${where}: ${s.unit}`);
    for (const s of q.steps || []) { if (s.img) img(s.img); if (!s.info) check(isCorrect(String(s.a), s.a), `step answer rejected: ${where}: ${s.a}`); }
    for (const w of q.wrong || []) { wrongs++; check(!mark(String(w.v), q, {}).ok, `common error accepted: ${where}: ${w.v} (answer ${q.a})`); }
  }
}
for (const g of GAPS) for (const [name, skills] of g.from) {
  const t = BANK.topics.find(x => x.name === name);
  check(t, `gap ${g.id}: no topic ${name}`);
  for (const s of skills) check(t && t.levels.some(l => l.name === s), `gap ${g.id}: no skill ${s}`);
}
let parts = 0;
const used = new Set();
for (const lesson of BANK.lessons) for (const sec of lesson.sections) {
  parts++;
  const where = `${lesson.title} / ${sec.title}`;
  check(sec.teach && sec.refs.length, "empty section: " + where);
  for (const name of sec.sims) { used.add(name); check(SIMS.list.some(s => s.id === name), `unknown simulation ${name}: ${where}`); }
  for (const tool of sec.tools) check(fs.existsSync(path.join(site, tool.src)), "missing tool " + tool.src);
  for (const [id, skill] of sec.refs) check(BANK.topics.find(x => x.id === id)?.levels.some(l => l.name === skill), `unknown skill ${skill}: ${where}`);
  const html = sec.teach + sec.examples.map(e => e.intro + e.lines.join("")).join("");
  check(!/\$|\*\*/.test(html), "unconverted markup: " + where);
  for (const m of html.matchAll(/src="([^"]+)"/g)) check(fs.existsSync(path.join(site, m[1])), "missing lesson image: " + where);
}
for (const s of SIMS.list) check(used.has(s.id), "simulation not in any lesson: " + s.id);
// the explain trainer page: its script parses and every question points at a real principle
const trainer = require("fs").readFileSync(path.join(site, "explain.html"), "utf8");
const script = trainer.slice(trainer.indexOf("<script>") + 8, trainer.lastIndexOf("</script>"));
try { new Function(script); } catch (e) { check(false, "explain.html script: " + e.message); }
check(!/higherExplainTrainer|explainTrainer\./.test(trainer), "explain trainer uses the other courses' saved-progress names");
const course = JSON.parse(script.match(/COURSES\.s3=(.*);/)[1]);
for (const r of course.raw) {
  const t = course.topics.find(t => t.k === r[0]);
  check(t && t.pr[r[4]] && r[5].length === 4 && new Set(r[5]).size === 4 && r[6].length >= 2 && !r[10], "explain trainer question: " + r[2]);
}
// the flashcards page (also in the Skills Gym) parses and is S3 only
const flash = require("fs").readFileSync(path.join(site, "flashcards.html"), "utf8");
try { new Function(flash.slice(flash.lastIndexOf("<script>") + 8, flash.lastIndexOf("</script>"))); } catch (e) { check(false, "flashcards.html script: " + e.message); }
check(/COURSES\.s3=/.test(flash) && !/COURSES\.(higher|n5|ah)=/.test(flash) && !/higherExplainTrainer|explainTrainer\./.test(flash), "flashcards page data");
check(/Skills Gym/.test(trainer) && /flashcards\.html/.test(trainer) && /explain\.html/.test(flash), "trainer menus link to the Skills Gym and each other");
// the matching games in the Skills Gym
const tap = require("fs").readFileSync(path.join(site, "tap.html"), "utf8");
try { new Function(tap.slice(tap.lastIndexOf("<script>") + 8, tap.lastIndexOf("</script>"))); } catch (e) { check(false, "tap.html script: " + e.message); }
for (const id of ["prefixes", "circuits", "quantities"]) check(tap.includes(`id: '${id}'`) && require("fs").readFileSync(path.join(site, "app.js"), "utf8").includes(`["${id}",`), "game missing: " + id);
console.log(`${BANK.lessons.length} lessons, ${parts} sections, ${SIMS.list.length} simulations, ${questions} questions, ${wrongs} common errors, ${GAPS.length} gap areas`);
// proportional thinking (Skills Gym): which axis choices give a straight line through the origin
{
  const P = require(path.join(site, "prop.js"));
  for (const e of P.ENTRIES) for (const k of e.ks) {
    const d = P.make(e, k);
    const good = e.type === "direct" ? [["y", "x"], ["x", "y"], ["1/y", "1/x"], ["1/x", "1/y"]] : [["y", "1/x"], ["1/x", "y"], ["x", "1/y"], ["1/y", "x"]];
    for (const yo of P.OPTS) for (const xo of P.OPTS) if (yo !== xo)
      check(!!P.judgeAxes(d, yo, xo).ok === good.some(([a, b]) => a === yo && b === xo), `axes ${e.y.s} ${e.x.s}: ${yo} vs ${xo}`);
    check(e.k.bad.length === 3 && !e.k.bad.includes(e.k.opt), "gradient options " + e.y.s);
    check(!d.ys.some(y => /e[+-]/.test(P.fmt(y))) && !/NaN|Infinity/.test(P.graph({xl: "x", yl: "y", pts: d.xs.map((x, i) => [x, d.ys[i]]), line: true})), "graph " + e.y.s);
  }
}
if (fails.length) { console.log(`${fails.length} FAILURES\n` + fails.slice(0, 30).join("\n")); process.exit(1); }
console.log("All checks passed");
