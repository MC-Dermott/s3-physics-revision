(function () {
  "use strict";
  const B = window.BANK, GAPS = window.GAPS, {mark, isCorrect, UNITS: MEASURES, SEP} = window.CHECK;
  const app = document.getElementById("app");
  const COLOURS = {"Motion": "#1f6fb2", "Forces": "#c2530b", "Waves": "#0b6e6a", "Sound and Light": "#8a3ffc", "Electricity": "#b07d00",
    "Gases and Heat": "#b3341f", "Space": "#3f4bb8", "Skills": "#4f6b63"};
  const UNITS = B.units;
  const COURSE = B.topics;

  // ---------------------------------------------------------------- storage (this browser only)
  const KEY = "s3phys-revision-v1";
  let store;
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  store.done = store.done || {};      // question id -> true (right) / false
  store.flags = store.flags || {};
  store.tests = store.tests || [];
  store.best = store.best || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode */ } };

  // ---------------------------------------------------------------- index
  const BYID = {};
  for (const t of B.topics) for (const l of t.levels) for (const q of l.questions) BYID[q.id] = {q, t, l};
  const allOf = t => t.levels.flatMap(l => l.questions);
  const stats = qs => ({n: qs.length, tried: qs.filter(q => q.id in store.done).length, right: qs.filter(q => store.done[q.id]).length});

  // ---------------------------------------------------------------- helpers
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]);
    }
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  const add = (parent, tag, attrs, html) => parent.appendChild(el(tag, attrs, html));
  const button = (parent, label, onclick, cls = "") => add(parent, "button", {type: "button", class: "btn " + cls, onclick}, label);
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* n questions spread across the skills: unanswered first, then wrong, then right. */
  function pick(levels, n) {
    const rank = q => !(q.id in store.done) ? 0 : store.done[q.id] ? 2 : 1;
    const queues = shuffle(levels).map(l => shuffle(l.questions).sort((a, b) => rank(a) - rank(b)));
    const out = [], seen = new Set();
    while (out.length < n && queues.some(x => x.length)) {
      for (const queue of queues) {
        if (out.length >= n) break;
        const q = queue.shift();
        if (q && !seen.has(q.id)) { seen.add(q.id); out.push(q); }
      }
    }
    return out;
  }
  const partsOf = q => q.parts || [q];
  const optsFor = () => ({});
  const placeholder = () => "Your answer";
  function tally() {
    // the running tally is only shown on the Results page now
  }

  // ---------------------------------------------------------------- question card
  function header(card, q, number) {
    const {t, l} = BYID[q.id];
    const head = add(card, "div", {class: "head"});
    add(head, "h3", {}, `${number} · ${esc(t.name)}`);
    const right = add(head, "div", {class: "row"});
    if (partsOf(q).some(p => typeof p.a === "number")) {        // a calculation: the equation sheet is one tap away
      const eq = button(right, "Equations sheet", () => document.getElementById("formulae").showModal());
      eq.classList.add("eq-btn", "eq"); eq.classList.remove("btn");
      eq.title = "Open the relationships sheet";
    }
    add(right, "span", {class: "pill"}, esc(l.name));
    const flag = button(right, store.flags[q.id] ? "⚑ Flagged" : "⚐ Flag", () => {
      if (store.flags[q.id]) delete store.flags[q.id]; else store.flags[q.id] = true;
      flag.innerHTML = store.flags[q.id] ? "⚑ Flagged" : "⚐ Flag";
      save();
    });
    add(card, "div", {}, q.text);
    if (q.img) {
      const img = add(card, "img", {src: q.img.src, width: q.img.w, height: q.img.h, alt: "Diagram for this question", loading: "lazy"});
    }
  }

  /* A sentence with blanks: literal text, and a drop-down wherever there is a list of choices. */
  function sentence(parent, frame, initial, onChange) {
    const box = add(parent, "div", {class: "frame"}), blanks = [];
    for (const piece of frame) {
      if (typeof piece === "string") { box.appendChild(document.createTextNode(piece)); continue; }
      const s = add(box, "select", {"aria-label": "Blank " + (blanks.length + 1)});
      add(s, "option", {value: ""}, "choose…");
      for (const o of piece) add(s, "option", {value: o}, esc(o));
      blanks.push(s);
    }
    const value = () => {
      if (blanks.some(b => !b.value)) return "";
      let i = 0;
      return frame.map(p => typeof p === "string" ? p : blanks[i++].value).join("");
    };
    if (initial) {   // put a saved sentence back (test mode)
      const lists = frame.filter(p => typeof p !== "string");
      const combos = lists.reduce((all, list) => all.flatMap(c => list.map(o => [...c, o])), [[]]);
      const found = combos.find(c => { let i = 0; return frame.map(p => typeof p === "string" ? p : c[i++]).join("") === initial; });
      if (found) found.forEach((v, i) => { blanks[i].value = v; });
    }
    blanks.forEach(b => b.addEventListener("change", () => onChange && onChange(value())));
    return value;
  }

  /* An answer input; returns a function giving the current answer. A numerical answer with a unit also needs the unit picked. */
  function input(parent, part, name, initial, onChange) {
    if (part.frame) return sentence(parent, part.frame, initial, onChange);
    if (part.opts) {
      const box = add(parent, "div", {class: "answer"});
      for (const o of part.opts) {
        const label = add(box, "label", {class: "opt"});
        const r = add(label, "input", {type: "radio", name, value: o});
        r.checked = initial === o;
        r.addEventListener("change", () => onChange && onChange(o));
        add(label, "span", {}, o);
      }
      return () => (box.querySelector("input:checked") || {}).value || "";
    }
    const box = add(parent, "input", {type: "text", placeholder: placeholder(part), "aria-label": "Your answer", autocomplete: "off"});
    const [num, picked] = String(initial || "").split(SEP);
    box.value = num;
    if (!part.unit) {
      box.addEventListener("input", () => onChange && onChange(box.value));
      return () => box.value;
    }
    const list = add(parent, "select", {class: "unit", "aria-label": "Unit"});
    add(list, "option", {value: ""}, "unit…");
    for (const u of MEASURES) add(list, "option", {value: u}, u);
    list.value = picked || "";
    const value = () => box.value.trim() ? box.value + SEP + list.value : "";
    box.addEventListener("input", () => onChange && onChange(value()));
    list.addEventListener("change", () => onChange && onChange(value()));
    return value;
  }

  const shown = part => typeof part.a === "number" ? `${fmt(part.a)} ${esc(part.unit || "")}` : part.opts ? part.a : esc(part.a);
  const fmt = v => Math.abs(v) >= 1e9 ? v.toExponential(3).replace(/\.?0+e\+?/, " × 10^") : String(v);
  function solution(parent, part) {
    const box = el("div", {class: "sol"}, (part.sol || []).join("") + `<p><strong>Answer:</strong> ${shown(part)}</p>`);
    parent.appendChild(box);
    return box;
  }

  /* Explain questions: (a) choose the key physics principle, then (b) write an answer that applies it.
     The pupil marks (b) by ticking each idea it contains. Pure recall questions have no part (a). */
  function explainPart(wrap, part, report) {
    let principle = null;                                  // null until part (a) is checked
    const second = el("div");
    if (part.principle) {
      const first = add(wrap, "fieldset", {class: "principle"}, "<legend>(a) Choose the key physics principle needed to answer this.</legend>");
      const name = "p" + Math.random().toString(36).slice(2);
      const radios = part.choices.map(c => [Math.random(), c]).sort((x, y) => x[0] - y[0]).map(([, c]) => {
        const label = add(first, "label", {class: "opt"});
        const r = add(label, "input", {type: "radio", name, value: c});
        add(label, "span", {}, c);
        return r;
      });
      const said = add(first, "div", {"aria-live": "polite"});
      const check = button(add(first, "div", {class: "row"}), "Check principle", () => {
        const picked = radios.find(r => r.checked);
        if (!picked) { said.innerHTML = '<div class="fb warn">Choose one principle first.</div>'; return; }
        principle = picked.value === part.principle;
        radios.forEach(r => { r.disabled = true; });
        check.disabled = true;
        said.innerHTML = principle ? '<div class="fb good">✓ Correct principle</div>'
          : `<div class="fb bad">✗ The principle needed is: ${esc(part.principle)}</div>`;
        second.hidden = false;
      }, "primary");
      second.hidden = true;
    }
    wrap.appendChild(second);
    if (part.principle) add(second, "p", {}, "<strong>(b) Use this principle to answer the question.</strong> Link it to what is happening here: …so…");
    const box = add(second, "textarea", {rows: 4, "aria-label": "Your answer", placeholder: "Write your answer, then check it."});
    const out = add(second, "div", {"aria-live": "polite"});
    const b = button(add(second, "div", {class: "row"}), "Check my answer", () => {
      if (!box.value.trim()) { out.innerHTML = '<div class="fb warn">Write something first.</div>'; return; }
      b.disabled = true; out.innerHTML = "";
      add(out, "div", {class: "sol"}, `<p><strong>Model answer:</strong> ${esc(part.a)}</p>`);
      add(out, "p", {}, "<strong>Tick each idea that is in your answer:</strong>");
      const ticks = part.points.map(p => {
        const label = add(out, "label", {class: "opt"});
        const t = add(label, "input", {type: "checkbox"});
        add(label, "span", {}, p);
        return t;
      });
      const result = add(out, "div");
      button(add(out, "div", {class: "row"}), "Save my mark", () => {
        const extra = part.principle ? 1 : 0;              // one mark for the principle
        const got = ticks.filter(t => t.checked).length + (principle ? 1 : 0), all = ticks.length + extra;
        result.innerHTML = `<div class="fb ${got === all ? "good" : "warn"}">You scored ${got} out of ${all}.</div>`;
        report(got === all);
      }, "primary");
    }, "primary");
  }

  /* One part in practice mode: answer, step-by-step help, worked solution. */
  function practicePart(parent, q, part, key, report) {
    const wrap = add(parent, "div", {class: q.parts ? "part" : ""});
    if (q.parts) add(wrap, "div", {}, `<strong>${esc(part.label)}</strong> ${part.text}`);
    if (part.explain) return explainPart(wrap, part, report);
    if (part.plot) return window.PLOT.mount(wrap, part.plot, report);
    if (part.ray) return window.RAY.mount(wrap, part.ray, report);
    const form = add(wrap, "form", {class: "answer"});
    const get = input(form, part, key);
    add(form, "button", {class: "btn primary", type: "submit"}, "Check");
    const help = add(wrap, "div", {class: "row"});
    const feedback = add(wrap, "div", {"aria-live": "polite"});
    const stepsBox = add(wrap, "div");
    const solBox = add(wrap, "div");
    let first = true, shown = 0;

    form.addEventListener("submit", e => {
      e.preventDefault();
      const answer = get();
      if (!answer.trim()) return;
      feedback.innerHTML = "";
      if (answer.endsWith(SEP)) { add(feedback, "div", {class: "fb warn"}, "Choose a unit from the list."); return; }
      const r = mark(answer, part, optsFor(q, part));
      if (r.ok) add(feedback, "div", {class: "fb good"}, "✓ Correct");
      else {
        add(feedback, "div", {class: "fb bad"}, "✗ Not yet. Check your working and try again, or use the steps.");
        if (r.note) add(feedback, "div", {class: "fb warn"}, r.note);
        if (r.mistake) add(feedback, "div", {class: "fb warn"}, `<strong>Common mistake:</strong> ${r.mistake}`);
      }
      if (first) { first = false; report(r.ok); }   // only the first try counts
    });

    const steps = part.steps || [];
    if (steps.length) {
      const b = button(help, "Step-by-step help", () => {
        const s = steps[shown++];
        const box = add(stepsBox, "div", {class: "step"}, `<strong>Step ${shown} of ${steps.length}</strong>${s.p}`);
        if (shown >= steps.length) b.disabled = true; else b.innerHTML = "Next step";
        if (s.info) {
          if (s.img) add(box, "img", {src: s.img.src, width: s.img.w, height: s.img.h, alt: "Example free body diagram"});
          return;
        }
        const f = add(box, "form", {class: "answer"});
        const g = input(f, {a: s.a, unit: s.unit}, key + "s" + shown);
        add(f, "button", {class: "btn", type: "submit"}, "Check step");
        const out = add(f, "span", {"aria-live": "polite"});
        f.addEventListener("submit", e => {
          e.preventDefault();
          const r = mark(g(), {a: s.a, unit: s.unit}, {});
          out.innerHTML = r.ok ? "✓ Correct" : `✗ Not quite. ${r.note || ""} <button type="button" class="btn">Show it</button>`;
          const reveal = out.querySelector("button");
          if (reveal) reveal.addEventListener("click", () => { out.textContent = `Answer: ${s.a} ${s.unit || ""}`; });
        });
      });
    }
    const sb = button(help, "Worked solution", () => {
      sb.disabled = true;
      solution(solBox, part);
      if (first) { first = false; report(false); }
    });
  }

  function practiceCard(q, number, where = {}) {
    const card = el("article", {class: "card q"});
    header(card, q, number);
    const results = {}, needed = partsOf(q).length;
    partsOf(q).forEach((part, i) => practicePart(card, q, part, `${q.id}-${i}`, ok => {
      results[i] = ok;
      if (!ok) store.done[q.id] = false;
      else if (Object.keys(results).length === needed && Object.values(results).every(Boolean)) store.done[q.id] = true;
      save(); tally();
      if (store.done[q.id] && where.onRight) where.onRight();
    }));
    if (where.lesson) return card;
    const {t, l} = BYID[q.id];
    const foot = add(card, "div", {class: "row", style: "margin-top:12px"});
    const taught = lessonLink(l.base || l.name, t.id);
    if (taught) add(foot, "a", {class: "btn", href: taught}, "Stuck? Read the lesson");
    button(foot, "Try another like this", () => {
      const others = l.questions.filter(x => x.id !== q.id);
      if (!others.length) return;
      const next = practiceCard(pick([{questions: others}], 1)[0], number, where);
      card.replaceWith(next);
    });
    return card;
  }

  function runSet(title, intro, makeQuestions, back) {
    app.innerHTML = "";
    add(app, "p", {}, `<a href="${back}">← Back</a>`);
    app.querySelector("a").addEventListener("click", () => { if (location.hash === back) route(); });
    add(app, "h1", {}, esc(title));
    if (intro) add(app, "p", {class: "soft"}, intro);
    const list = add(app, "div");
    const fill = () => { list.innerHTML = ""; makeQuestions().forEach((q, i) => list.appendChild(practiceCard(q, i + 1))); };
    fill();
    button(app, "New set", () => { fill(); window.scrollTo(0, 0); }, "primary");
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- learn
  // A lesson is one flowing page: for each section, the method, worked examples, any simulation,
  // then a check question that can be swapped for a new one.
  const sectionLevels = section => section.refs.map(([id, skill]) =>
    B.topics.find(t => t.id === id).levels.find(l => l.name === skill));
  const sectionDone = section => sectionLevels(section).some(l => l.questions.some(q => store.done[q.id]));
  /* Where a skill is taught: "#/learn/<lesson>/<section number>", or "" if nowhere. */
  function lessonLink(skill, topicId) {
    for (const lesson of B.lessons) {
      const j = lesson.sections.findIndex(s => s.refs.some(([id, name]) => id === topicId && name === skill));
      if (j >= 0) return `#/learn/${lesson.id}/${j + 1}`;
    }
    return "";
  }

  function learn() {
    app.innerHTML = `<h1>Learn</h1><p class="soft">Read how to do it. Look at an example. Then try one yourself.</p>`;
    for (const u of UNITS) {
      add(app, "h2", {}, u);
      const grid = add(app, "div", {class: "grid"});
      for (const lesson of B.lessons.filter(x => x.unit === u)) {
        const checkable = lesson.sections.filter(s => s.refs.length), done = checkable.filter(sectionDone).length;
        add(grid, "a", {class: "card", href: "#/learn/" + lesson.id, style: `--unit:${COLOURS[u] || "var(--accent)"}`},
          `<h3>${esc(lesson.title)}</h3><div class="soft small">${lesson.sections.length} section${lesson.sections.length > 1 ? "s" : ""}</div>
           <div class="bar"><i style="width:${100 * done / (checkable.length || 1)}%"></i></div><div class="soft small">${done}/${checkable.length} checked</div>`);
      }
    }
  }

  function speakButton(parent, element) {
    if (!window.speechSynthesis) return;
    const b = button(parent, "🔈 Listen", () => {
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
      const u = new SpeechSynthesisUtterance(element.innerText);
      u.lang = "en-GB";
      speechSynthesis.speak(u);
    });
    b.title = "Read this to me (press again to stop)";
  }

  function workedExample(parent, example) {
    const card = add(parent, "div", {class: "card q example"});
    add(card, "div", {}, example.intro);
    const out = add(card, "div", {class: "sol", "aria-live": "polite"});
    const row = add(card, "div", {class: "row"});
    let shown = 0;
    const reveal = () => {
      add(out, "div", {}, example.lines[shown++]);
      if (shown >= example.lines.length) row.remove();
    };
    button(row, "Show next line", reveal, "primary");
    button(row, "Show the whole answer", () => { while (shown < example.lines.length) reveal(); });
  }

  /* A class simulation: opened on demand, fitted to its height. */
  function autoFit(frame) {
    frame.addEventListener("load", () => {
      try {
        const body = frame.contentDocument.body;
        const fit = () => { frame.height = Math.max(300, Math.ceil(body.getBoundingClientRect().height) + 40); };
        new frame.contentWindow.ResizeObserver(fit).observe(body);
        fit();
      } catch (e) { /* opened straight from a file: keep the set height */ }
    });
  }
  function toolFrame(parent, tool) {
    const slot = add(parent, "div", {class: "card q"});
    const b = button(slot, "▶ Open the " + tool.name.toLowerCase(), () => {
      b.remove();
      const frame = add(slot, "iframe", {src: tool.src, class: "widget", height: tool.h, title: tool.name});
      autoFit(frame);
    }, "primary");
  }

  function checkBlock(parent, section, onRight) {
    const levels = sectionLevels(section);
    const box = add(parent, "div", {class: "check"});
    const head = add(box, "div", {class: "parthead"});
    add(head, "div", {class: "kicker"}, "Check you've got it");
    const slot = add(box, "div");
    let last = null;
    const fill = () => {
      const pool = levels.flatMap(l => l.questions).filter(q => !last || q.id !== last.id);
      last = pick([{questions: pool}], 1)[0];
      slot.innerHTML = "";
      slot.appendChild(practiceCard(last, "Check", {lesson: true, onRight}));
    };
    button(head, "↻ New question", fill, "primary");
    fill();
  }

  function lessonPage(id, number) {
    const lesson = B.lessons.find(x => x.id === id);
    if (!lesson) return learn();
    const n = lesson.sections.length;
    const topicIds = [...new Set(lesson.sections.flatMap(s => s.refs.map(r => r[0])))];
    const colour = COLOURS[lesson.unit] || "var(--accent)";

    // every section is a page of its own; Spot the Mistake, where there is one, is the last page
    
    const titles = lesson.sections.map(x => x.title);
    const pages = titles.length;
    const part = parseInt(number, 10), onSection = part >= 1 && part <= pages;
    const href = j => `#/learn/${lesson.id}/${j}`;
    const done = j => j < n && sectionDone(lesson.sections[j]);
    app.innerHTML = "";

    /* The lesson's front page: what it is, then one button per section. */
    if (!onSection) {
      const hero = add(app, "section", {class: "hero", style: `--unit:${colour}`});
      const words = add(hero, "div", {}, `<p class="crumb"><a href="#/learn">All lessons</a> / ${esc(lesson.unit)}</p><h1>${esc(lesson.title)}</h1>` +
        `<p class="row"><span class="pill">${n} section${n > 1 ? "s" : ""}</span></p>`);
      const actions = add(words, "div", {class: "row"});
      add(actions, "a", {class: "btn primary", href: href(1)}, "Start the lesson →");
      button(actions, "Teach this lesson", () => { document.body.classList.add("teaching"); location.hash = href(1); });
      const list = add(app, "div", {class: "sections"});
      add(list, "h2", {}, "Sections");
      titles.forEach((title, j) => add(list, "a", {class: "card secbtn", href: href(j + 1), style: `--unit:${colour}`},
        `<span class="num">${j + 1}</span><strong>${esc(title)}</strong><i>${done(j) ? "✓ done" : "Open →"}</i>`));
      const foot = add(app, "div", {class: "row foot"});
      add(foot, "a", {class: "btn", href: "#/learn"}, "← All lessons");
      for (const t of topicIds.slice(0, 1)) add(foot, "a", {class: "btn", href: "#/topic/" + t}, "Go straight to practice →");
      return;
    }

    /* One section on its own page. */
    add(app, "div", {class: "lessonbar"}, `<p class="crumb"><a href="#/learn">All lessons</a> / <a href="#/learn/${lesson.id}">${esc(lesson.title)}</a> / Section ${part} of ${pages}</p>`);
    const layout = add(app, "div", {class: "lesson"});
    const side = add(layout, "aside");
    add(side, "div", {class: "kicker"}, "In this lesson");
    const contents = add(side, "div", {class: "contents"});
    const links = titles.map((title, j) => add(contents, "button", {type: "button", class: j + 1 === part ? "on" : "", onclick: () => { location.hash = href(j + 1); }},
      `<span>${j + 1}</span>${esc(title)}<i>${done(j) ? " ✓" : ""}</i>`));
    add(side, "p", {class: "small"}, `<a href="#/learn/${lesson.id}">← All sections</a>`);
    add(side, "div", {class: "kicker"}, "Then");
    for (const t of topicIds) add(side, "p", {class: "small"}, `<a href="#/topic/${t}">Practise ${esc(B.topics.find(x => x.id === t).name)}</a>`);

    button(side, "Teach this lesson", () => document.body.classList.add("teaching"));

    const main = add(layout, "article");
    button(main, "Leave teaching view", () => document.body.classList.remove("teaching"), "leave");
    lesson.sections.forEach((section, j) => {
      if (j + 1 !== part) return;
      const block = add(main, "section", {id: "s" + (j + 1), class: "partblock"});
      const head = add(block, "div", {class: "parthead"});
      add(head, "h2", {}, `<span class="num">${j + 1}</span> ${esc(section.title)}`);
      const body = el("div", {class: "teach"}, section.teach);
      speakButton(head, body);
      block.appendChild(body);
      section.examples.forEach((e, k) => {
        add(block, "div", {class: "kicker"}, section.examples.length > 1 ? `Worked example ${k + 1}` : "Worked example");
        workedExample(block, e);
      });
      for (const name of section.sims) window.SIMS.mount(add(block, "div", {class: "card q"}), name);
      for (const tool of section.tools) toolFrame(block, tool);
      if (section.warnings.length) add(block, "details", {class: "card q tips"},
        `<summary>⚠ Watch out!</summary>` + section.warnings.map(w => `<div class="fb warn">${w}</div>`).join(""));
      if (section.refs.length) checkBlock(block, section, () => { links[j].querySelector("i").textContent = " ✓"; });
    });
    const foot = add(main, "div", {class: "row foot"});
    if (part > 1) add(foot, "a", {class: "btn", href: href(part - 1)}, `← ${esc(titles[part - 2])}`);
    else add(foot, "a", {class: "btn", href: `#/learn/${lesson.id}`}, "← All sections");
    if (part < pages) add(foot, "a", {class: "btn primary", href: href(part + 1)}, `Next: ${esc(titles[part])} →`);
    else for (const t of topicIds.slice(0, 1)) add(foot, "a", {class: "btn primary", href: "#/topic/" + t}, "Now practise →");
  }

  // ---------------------------------------------------------------- pages
  function topicCards(parent, topics, href) {
    const grid = add(parent, "div", {class: "grid"});
    for (const t of topics) {
      const s = stats(allOf(t));
      add(grid, "a", {class: "card", href: href(t), style: `--unit:${COLOURS[t.unit] || "var(--accent)"}`},
        `<h3>${esc(t.name)}</h3><div class="soft small">${t.levels.length} skill${t.levels.length > 1 ? "s" : ""}</div>
         <div class="bar"><i style="width:${100 * s.right / s.n}%"></i></div><div class="soft small">${s.right}/${s.n} right</div>`);
    }
  }

  function home() {
    const count = COURSE.reduce((n, t) => n + allOf(t).length, 0);
    app.innerHTML = `<h1>Revise S3 Physics</h1><p class="soft">Learn it. Play with it. Practise it. Then test yourself.</p>
      <p class="row"><span class="pill">${count} questions</span><span class="pill">${B.lessons.length} lessons</span><span class="pill">${window.SIMS.list.length} simulations</span></p>
      <div class="grid">
        <a class="card" href="#/learn"><h3>Learn</h3><p class="soft">Short notes and worked examples.</p></a>
        <a class="card" href="#/sims"><h3>Simulations</h3><p class="soft">Move the sliders and see what happens.</p></a>
        <a class="card" href="#/gym"><h3>Skills Gym</h3><p class="soft">Matching games, proportional thinking, explain questions and quick drills.</p></a>
        <a class="card" href="#/practice"><h3>Practice</h3><p class="soft">Try questions. Get help if you are stuck.</p></a>
        <a class="card" href="#/gaps"><h3>Gap Buster</h3><p class="soft">Fix the mistakes people often make.</p></a>
        <a class="card" href="#/test"><h3>Test</h3><p class="soft">Timed, no help, marked at the end with what to revise.</p></a>
        <a class="card" href="#/results"><h3>Results</h3><p class="soft">See which topics to work on.</p></a>
      </div>
      <p class="soft small" style="margin-top:24px">Your work is saved on this device only. Nothing is sent away.</p>`;
  }

  function simsPage(name) {
    app.innerHTML = "";
    if (name) {
      add(app, "p", {}, `<a href="#/sims">← All simulations</a>`);
      const tool = TOOL_PAGES.find(t => t.id === name);
      if (tool) { add(app, "h1", {}, esc(tool.name)); autoFit(add(app, "iframe", {src: tool.src, class: "widget", height: tool.h, title: tool.name})); return; }
      window.SIMS.mount(add(app, "div", {class: "card q"}), name);
      return;
    }
    add(app, "h1", {}, "Simulations");
    for (const u of UNITS) {
      const mine = window.SIMS.list.filter(x => x.unit === u).map(x => ({id: x.id, name: x.name, what: x.what}))
        .concat(TOOL_PAGES.filter(x => x.unit === u));
      if (!mine.length) continue;
      add(app, "h2", {}, u);
      const grid = add(app, "div", {class: "grid"});
      for (const x of mine) add(grid, "a", {class: "card", href: "#/sims/" + x.id, style: `--unit:${COLOURS[u]}`},
        `<h3>${esc(x.name)}</h3><p class="soft small">${esc(x.what)}</p>`);
    }
  }
  const TOOL_PAGES = [
    {id: "acceleration", unit: "Motion", name: "Acceleration simulator", what: "Watch speed change and measure the acceleration.", h: 760},
    {id: "free-body", unit: "Forces", name: "Free body diagrams", what: "Draw the forces on an object.", h: 900},
    {id: "friction", unit: "Forces", name: "Friction and motion lab", what: "Push a block and change the friction.", h: 900},
    {id: "newton", unit: "Forces", name: "Newton's laws", what: "Link forces to motion.", h: 1350},
    {id: "reflection", unit: "Sound and Light", name: "Smooth and rough surfaces", what: "Why some surfaces make reflections.", h: 700},
    {id: "heating", unit: "Gases and Heat", name: "Heating curve", what: "Heat a material through melting and boiling.", h: 1500},
  ].map(t => Object.assign(t, {src: `widgets/${t.id}.html`}));

  function practice() {
    app.innerHTML = `<h1>Practice</h1>`;
    const row = add(app, "div", {class: "row"});
    add(row, "span", {class: "soft"}, "Mixed set of 10:");
    for (const u of ["All units", ...UNITS]) {
      button(row, u, () => {
        const topics = COURSE.filter(t => u === "All units" || t.unit === u);
        runSet(`Mixed set: ${u}`, "10 questions from different topics.",
          () => shuffle(topics).slice(0, 10).concat(shuffle(topics)).slice(0, 10).map(t => pick([shuffle(t.levels)[0]], 1)[0]), "#/practice");
      }, u === "All units" ? "primary" : "");
    }
    const flagged = Object.keys(store.flags).filter(id => BYID[id]);
    const wrong = Object.keys(store.done).filter(id => !store.done[id] && BYID[id]);
    const row2 = add(app, "div", {class: "row", style: "margin-top:8px"});
    button(row2, `Not yet right (${wrong.length})`, () => runSet("Not yet right", "Questions you got wrong before.",
      () => shuffle(wrong.filter(id => !store.done[id])).slice(0, 10).map(id => BYID[id].q), "#/practice")).disabled = !wrong.length;
    button(row2, `Flagged (${flagged.length})`, () => runSet("Flagged", "",
      () => flagged.map(id => BYID[id].q), "#/practice")).disabled = !flagged.length;

    for (const u of UNITS) {
      add(app, "h2", {}, u);
      topicCards(app, COURSE.filter(t => t.unit === u), t => "#/topic/" + t.id);
    }

  }

  function topic(id) {
    const t = B.topics.find(x => x.id === id);
    if (!t) return practice();
    app.innerHTML = `<p><a href="#/practice">← All topics</a></p><h1>${esc(t.name)}</h1>`;
    const actions = add(app, "div", {class: "row"});
    button(actions, "A mix of everything", () => runSet(t.name, "", () => pick(t.levels, 8), "#/topic/" + t.id), "primary");
    const taught = lessonLink(t.levels[0].name, t.id);
    if (taught) add(actions, "a", {class: "btn", href: taught.replace(/\/\d+$/, "")}, "Read the lesson");
    add(app, "h2", {}, "Or one skill at a time");
    const grid = add(app, "div", {class: "grid"});
    for (const l of t.levels) {
      const s = stats(l.questions);
      const a = add(grid, "a", {class: "card", href: "#/topic/" + t.id, style: `--unit:${COLOURS[t.unit] || "var(--accent)"}`},
        `<h3>${esc(l.name)}</h3><div class="bar"><i style="width:${100 * s.right / s.n}%"></i></div><div class="soft small">${s.right}/${s.n} right</div>`);
      a.addEventListener("click", e => { e.preventDefault(); runSet(l.name, esc(t.name), () => pick([l], 6), "#/topic/" + t.id); });
    }
  }

  /* ---------- Skills Gym: matching games, then quick runs of the Skills questions ---------- */
  const GAMES = [
    ["prefixes", "Prefixes", "Match symbols, names and powers of ten: k, M, G, m, μ and n."],
    ["circuits", "Circuit symbols", "Match each component diagram with its name and what it does."],
    ["quantities", "Quantities and units", "Match quantities with their symbols and units."],
  ];

  const PROP_ACTIVITIES = [
    ["axes", "Choose the axes", "Pick what goes on each axis to get a straight line through the origin."],
    ["relation", "Name the relationship", "Read a graph and decide whether it shows y ÷ x or y × x = constant."],
    ["gradient", "What is the gradient?", "Work out what the gradient of the line is equal to, and its value."],
  ];
  function gym(arg) {
    if (arg && window.PROP && PROP_ACTIVITIES.some(x => x[0] === arg)) {
      return PROP.run(arg, {app, add, button, shuffle, store, save, back: () => { location.hash = "#/gym"; }});
    }
    app.innerHTML = `<h1>Skills Gym</h1><p class="soft">Short, quick practice. Little and often works best.</p><h2>Matching games</h2>` +
      `<div class="grid">${GAMES.map(([id, name, what]) => `<a class="card" href="tap.html?pack=${id}"><h3>${name}</h3><p class="soft">${what}</p></a>`).join("")}</div>` +
      `<h2>Proportional thinking</h2><p class="soft">Straight lines through the origin: what to plot, what the graph tells you, and what the gradient means.</p>` +
      `<div class="grid">${PROP_ACTIVITIES.map(([id, name, what]) => `<a class="card" href="#/gym/${id}"><h3>${name}</h3><p class="soft">${what}</p>${store.best["prop-" + id] ? `<div class="soft small">Best: ${store.best["prop-" + id]} out of 8</div>` : ""}</a>`).join("")}</div>` +
      `<h2>Explain questions</h2><p class="soft">Pick the key principle, then build and mark an explanation. Learn the key principles with flashcards.</p>` +
      `<div class="grid"><a class="card" href="explain.html"><h3>Explain question trainer</h3><p class="soft">Choose the key principle, link it to the situation and mark your answer.</p></a>` +
      `<a class="card" href="flashcards.html"><h3>Key principle flashcards</h3><p class="soft">Learn the key ideas and definitions that explain answers are built from.</p></a></div>` +
      `<h2>Skills</h2>`;
    for (const t of B.topics.filter(t => t.unit === "Skills")) {
      const card = add(app, "div", {class: "card q"});
      add(card, "h3", {}, esc(t.name));
      const row = add(card, "div", {class: "row"});
      for (const l of t.levels) button(row, esc(l.name), () => drill(t, l.name, [l]));
      button(row, "Mixed", () => drill(t, "Mixed", t.levels), "primary");
      if (store.best[t.id]) add(card, "div", {class: "soft small", style: "margin-top:8px"}, `Best run in a row: ${store.best[t.id]}`);
    }
  }

  function drill(t, label, levels) {
    const qs = shuffle(pick(levels, 10));
    let i = 0, right = 0, streak = 0;
    function next() {
      app.innerHTML = "";
      button(app, "← Skills Gym", () => { gym(); window.scrollTo(0, 0); });
      if (i >= qs.length) {
        add(app, "h1", {}, `${right} out of ${qs.length}`);
        add(app, "p", {class: "soft"}, `${esc(t.name)} · ${esc(label)}`);
        button(add(app, "div", {class: "row"}), "Go again", () => drill(t, label, levels), "primary");
        return;
      }
      const q = qs[i], results = {}, needed = partsOf(q).length;
      add(app, "p", {class: "row"}, `<span class="pill">${esc(t.name)}</span><span class="pill">Question ${i + 1} of ${qs.length}</span><span class="pill">In a row: ${streak}</span>`);
      const card = add(app, "article", {class: "card q"});
      header(card, q, i + 1);
      let counted = false;
      partsOf(q).forEach((part, j) => practicePart(card, q, part, `gym-${q.id}-${j}`, ok => {
        results[j] = ok;
        if (counted || (ok && Object.keys(results).length < needed)) return;
        counted = true;
        const all = ok && Object.values(results).every(Boolean);
        store.done[q.id] = all;
        if (all) { right++; streak++; store.best[t.id] = Math.max(store.best[t.id] || 0, streak); } else streak = 0;
        save(); tally();
      }));
      button(add(app, "div", {class: "row"}), i + 1 < qs.length ? "Next question →" : "See my score", () => { i++; next(); }, "primary");
      window.scrollTo(0, 0);
    }
    next();
  }

  const gapLevels = g => g.from.flatMap(([name, skills]) => {
    const t = COURSE.find(x => x.name === name);
    return t.levels.filter(l => !skills.length || skills.includes(l.name));
  });

  /* "#/gaps" lists the units; "#/gaps/<unit>" lists the gaps in that unit. */
  function gaps(unit) {
    const inUnit = u => GAPS.filter(x => x.unit === u);
    if (!UNITS.includes(unit) || !inUnit(unit).length) {
      app.innerHTML = `<h1>Gap Buster</h1><p class="soft">These are mistakes people often make. Choose a unit.</p>`;
      const list = add(app, "div", {class: "sections"});
      for (const u of UNITS.filter(u => inUnit(u).length))
        add(list, "a", {class: "card secbtn", href: "#/gaps/" + u, style: `--unit:${COLOURS[u] || "var(--accent)"}`},
          `<strong>${esc(u)}</strong><i>${inUnit(u).length} gaps →</i>`);
      return;
    }
    app.innerHTML = `<p class="crumb"><a href="#/gaps">Gap Buster</a> / ${esc(unit)}</p><h1>${esc(unit)} gaps</h1>` +
      `<p class="soft">Read the tip. Then try some questions.</p>`;
    for (const g of inUnit(unit)) {
      const levels = gapLevels(g), s = stats(levels.flatMap(l => l.questions));
      const card = add(app, "div", {class: "card q"});
      add(card, "h3", {}, esc(g.title));
      add(card, "p", {}, esc(g.tip));
      const row = add(card, "div", {class: "row"});
      button(row, "Bust this gap", () => runSet(g.title, `<strong>Tip:</strong> ${esc(g.tip)}`, () => pick(levels, 6), "#/gaps/" + unit), "primary");
      add(row, "span", {class: "soft small"}, `${s.right} right so far`);
    }
    add(add(app, "div", {class: "row foot"}), "a", {class: "btn", href: "#/gaps"}, "← All units");
  }

  // ---------------------------------------------------------------- timed test
  let clock = null, test = null;
  const stopClock = () => { clearInterval(clock); clock = null; };

  function testSetup() {
    app.innerHTML = `<h1>Timed test</h1><p class="soft">There is no help. You get your marks at the end. Each question is worth 1 mark.</p>`;
    const chosen = new Set(UNITS);
    add(app, "h2", {}, "Units");
    add(app, "p", {class: "soft"}, "Tick every unit you want in the test.");
    const row = add(app, "div", {class: "row"});
    for (const u of UNITS) {
      const label = add(row, "label", {class: "btn tick on"});
      const box = add(label, "input", {type: "checkbox"});
      label.append(" " + u);
      box.checked = true;
      box.addEventListener("change", () => {
        if (box.checked) chosen.add(u); else chosen.delete(u);
        label.classList.toggle("on", box.checked);
        warn.textContent = "";
      });
    }
    add(app, "h2", {}, "Length");
    const row2 = add(app, "div", {class: "row"});
    const warn = add(app, "p", {class: "soft"});
    for (const [label, n, mins] of [["Short: 10 questions, 20 minutes", 10, 20], ["Full: 20 questions, 45 minutes", 20, 45]]) {
      button(row2, label, () => {
        if (!chosen.size) { warn.textContent = "Choose at least one unit."; return; }
        startTest(COURSE.filter(t => chosen.has(t.unit)), n, mins);
      }, "primary");
    }
  }

  /* One question per topic where possible, from exam-style skills or the harder half of the skills. */
  function startTest(topics, n, mins) {
    let order = [];
    while (order.length < n) order = order.concat(shuffle(topics));
    const used = new Set(), questions = [];
    for (const t of order) {
      if (questions.length >= n) break;
      const levels = t.levels;
      const pool = levels.flatMap(l => l.questions).filter(q => !used.has(q.id) && partsOf(q).some(p => !p.explain && !p.plot && !p.ray));
      if (!pool.length) continue;
      const q = shuffle(pool)[0];
      used.add(q.id);
      questions.push(q);
    }
    test = {questions, answers: {}, ends: Date.now() + mins * 60000};
    app.innerHTML = "";
    const bar = add(app, "div", {class: "timer"});
    const time = add(bar, "b", {role: "timer"});
    const finish = button(bar, "Finish and mark", () => {
      if (finish.dataset.sure) return markTest();
      finish.dataset.sure = "1";
      finish.textContent = "Tap again to finish";
      setTimeout(() => { delete finish.dataset.sure; finish.textContent = "Finish and mark"; }, 4000);
    }, "primary");
    questions.forEach((q, i) => {
      const card = add(app, "article", {class: "card q"});
      header(card, q, i + 1);
      card.querySelectorAll(".head .row > :not(.eq)").forEach(n => n.remove());      // no skill name or flag in a test
      partsOf(q).forEach((part, j) => {
        if (part.explain || part.plot || part.ray) return;
        const wrap = add(card, "div", {class: q.parts ? "part" : ""});
        if (q.parts) add(wrap, "div", {}, `<strong>${esc(part.label)}</strong> ${part.text}`);
        const box = add(wrap, "div", {class: "answer"});
        input(box, part, `t-${q.id}-${j}`, "", v => { test.answers[`${q.id}-${j}`] = v; });
      });
    });
    const tick = () => {
      const left = Math.max(0, Math.round((test.ends - Date.now()) / 1000));
      time.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      time.classList.toggle("low", left < 120);
      if (!left) markTest();
    };
    stopClock();
    clock = setInterval(tick, 500);
    tick();
    window.scrollTo(0, 0);
  }

  function markTest() {
    stopClock();
    const {questions, answers} = test;
    let score = 0, total = 0;
    const byTopic = {};
    const cards = questions.map((q, i) => {
      const {t} = BYID[q.id];
      const card = el("article", {class: "card q"});
      header(card, q, i + 1);
      let all = true;
      partsOf(q).forEach((part, j) => {
        if (part.explain || part.plot || part.ray) return;
        const given = answers[`${q.id}-${j}`] || "";
        const r = mark(given, part, optsFor(q, part));
        total++; score += r.ok ? 1 : 0; all = all && r.ok;
        const s = byTopic[t.id] = byTopic[t.id] || {right: 0, n: 0};
        s.n++; s.right += r.ok ? 1 : 0;
        const wrap = add(card, "div", {class: q.parts ? "part" : ""});
        if (q.parts) add(wrap, "div", {}, `<strong>${esc(part.label)}</strong> ${part.text}`);
        add(wrap, "div", {class: "fb " + (r.ok ? "good" : "bad")},
          `${r.ok ? "✓" : "✗"} Your answer: ${given ? (part.opts ? given : esc(given.replace(SEP, " "))) : "<em>blank</em>"}${r.ok ? "" : ` · Correct answer: ${shown(part)}`}`);
        if (r.note) add(wrap, "div", {class: "fb warn"}, r.note);
        if (r.mistake) add(wrap, "div", {class: "fb warn"}, `<strong>Common mistake:</strong> ${r.mistake}`);
        const d = add(wrap, "details");
        add(d, "summary", {}, "Worked solution");
        solution(d, part);
      });
      store.done[q.id] = all;
      return card;
    });
    store.tests.push({when: new Date().toISOString().slice(0, 10), score, total});
    store.tests = store.tests.slice(-20);
    save(); tally();
    app.innerHTML = `<h1>${score} out of ${total}</h1><p class="soft">${Math.round(100 * score / total)}% on this test.</p>`;
    const weak = Object.entries(byTopic).filter(([, s]) => s.right < s.n);
    if (weak.length) {
      add(app, "h2", {}, "Revise next");
      const row = add(app, "div", {class: "row"});
      for (const [id] of weak) add(row, "a", {class: "btn", href: "#/topic/" + id}, esc(B.topics.find(t => t.id === id).name));
    }
    add(app, "h2", {}, "Your marking");
    cards.forEach(c => app.appendChild(c));
    add(app, "a", {class: "btn primary", href: "#/results"}, "See all results");
    test = null;
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- results
  function results() {
    app.innerHTML = `<h1>Results</h1><p class="soft">Saved on this device only.</p>`;
    const rows = COURSE.map(t => ({t, s: stats(allOf(t))})).filter(r => r.s.tried)
      .sort((a, b) => a.s.right / a.s.tried - b.s.right / b.s.tried);
    if (!rows.length) add(app, "p", {}, `Nothing yet. <a href="#/practice">Start practising</a> and the topics you need to work on will show here.`);
    else {
      add(app, "h2", {}, "Topics, weakest first");
      for (const {t, s} of rows) {
        add(app, "a", {class: "card q", href: "#/topic/" + t.id, style: `--unit:${COLOURS[t.unit]}`},
          `<h3>${esc(t.name)}</h3><div class="bar"><i style="width:${100 * s.right / s.tried}%"></i></div>
           <div class="soft small">${s.right} right out of ${s.tried} tried</div>`);
      }
    }
    if (store.tests.length) {
      add(app, "h2", {}, "Tests");
      add(app, "table", {}, `<thead><tr><th>Date</th><th>Score</th></tr></thead><tbody>` +
        store.tests.slice().reverse().map(x => `<tr><td>${esc(x.when)}</td><td>${x.score}/${x.total}</td></tr>`).join("") + "</tbody>");
    }
    add(app, "h2", {}, "Start again");
    const clear = button(app, "Clear all my answers", () => {
      if (!clear.dataset.sure) { clear.dataset.sure = "1"; clear.textContent = "Tap again to delete everything"; return; }
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      store = {done: {}, flags: {}, tests: [], best: {}};
      tally(); results();
    });
  }

  // ---------------------------------------------------------------- routing
  function route() {
    stopClock(); test = null;
    if (window.speechSynthesis) speechSynthesis.cancel();
    const [page = "", arg, sub] = location.hash.replace(/^#\/?/, "").split("/");
    const pages = {"": home, learn: () => arg ? lessonPage(arg, sub) : learn(), practice, topic: () => topic(arg), gaps: () => gaps(arg),
      test: testSetup, results, sims: () => simsPage(arg), gym: () => gym(arg)};
    const inLesson = page === "learn" && !!arg;
    document.body.classList.toggle("wide", inLesson || (page === "sims" && !!arg));
    if (!inLesson) document.body.classList.remove("teaching");
    // "#/topic/<id>/s2" (from the search box) goes straight to one skill
    const skill = /^s(\d+)$/.exec(sub || ""), found = skill && B.topics.find(t => t.id === arg), level = found && found.levels[+skill[1]];
    if (level && page === "topic") runSet(level.name, esc(found.name), () => pick([level], 6), "#/topic/" + found.id);
    else (pages[page] || home)();
    const here = page === "topic" ? "practice" : page;
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/" + here));
    tally();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("keydown", e => { if (e.key === "Escape") document.body.classList.remove("teaching"); });
  // clicking the tab you are already on goes back to that tab's start
  document.getElementById("nav").addEventListener("click", e => {
    if (e.target.getAttribute("href") === (location.hash || "#/")) route();
  });
  window.addEventListener("beforeunload", e => { if (test) { e.preventDefault(); e.returnValue = ""; } });

  const root = document.documentElement;
  const setTheme = m => { root.dataset.theme = m; };
  setTheme(store.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  document.getElementById("themeBtn").addEventListener("click", () => {
    store.theme = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(store.theme); save();
  });
  document.getElementById("formulaeBtn").addEventListener("click", () => document.getElementById("formulae").showModal());
  route();
})();
