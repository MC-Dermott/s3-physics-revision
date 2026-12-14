#!/usr/bin/env python
"""Build the S3 Physics revision site's question bank.

    ~/Documents/Projects/Physics/N5physics/.venv/bin/python export_bank.py
    node tests/test_site.js

Motion, Forces, Waves and Rearranging questions come from the N5physics app's S3 generators (read only).
Sound and light, Electricity, Gases and heat, and Space are written in content/. Lessons are in content/lessons.py.
Writes site/data/bank.js, site/img/*.svg and site/widgets/*.html.
"""
import os
import sys

# the app builds some questions from sets, so fix their order: the same question ids (saved progress) every build
if __name__ == "__main__" and os.environ.get("PYTHONHASHSEED") != "0":
    os.execve(sys.executable, [sys.executable, *sys.argv], {**os.environ, "PYTHONHASHSEED": "0"})

import contextlib
import hashlib
import io
import json
import random
import re
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
APP = HERE.parent / "N5physics"
SITE = HERE / "site"
SIMS = Path.home() / "Library/CloudStorage/OneDrive-GlowScotland/Resources/Physics/S3/Simulations"
sys.path.insert(0, str(APP))
sys.path.insert(1, str(HERE))

from core.engine import question_factory as factory      # noqa: E402
from content.common import md, inline, plain_number      # noqa: E402
from content.graphs import figure_svg                    # noqa: E402
from content import electricity, sound_light, matter, space, lessons   # noqa: E402
from content import principles, graph_skills, explain_trainer, wave_pictures, tap_game

PER_SKILL, TRIES, SEED = 14, 90, 2027

# (site unit, app unit, app topic, site topic name)
APP_TOPICS = [
    ("Motion", "Dynamics Part 1 (Motion)", "Speed, Distance & Time", "Speed"),
    ("Motion", "Dynamics Part 1 (Motion)", "Instantaneous Speed", "Instantaneous Speed"),
    ("Motion", "Dynamics Part 1 (Motion)", "Acceleration", "Acceleration"),
    ("Motion", "Dynamics Part 1 (Motion)", "V-T Graphs", "Speed-Time Graphs"),
    ("Motion", "Dynamics Part 1 (Motion)", "Definitions", "Motion Words"),
    ("Forces", "Dynamics Part 2 (Forces)", "Weight Calculations", "Mass and Weight"),
    ("Forces", "Dynamics Part 2 (Forces)", "Unbalanced Forces", "Unbalanced Forces"),
    ("Forces", "Dynamics Part 2 (Forces)", "Definitions", "Force Words"),
    ("Waves", "Waves", "Wave Properties", "Wave Properties"),
    ("Waves", "Waves", "Period & Frequency", "Frequency and Period"),
    ("Waves", "Waves", "Wave Speed", "Wave Speed"),
    ("Waves", "Waves", "Waves Combined", "Two-Step Wave Problems"),
    ("Waves", "Waves", "Wave Graphs", "Wave Graphs"),
    ("Waves", "Waves", "Diffraction", "Diffraction"),
    ("Waves", "Waves", "Definitions", "Wave Words"),
    ("Sound and Light", "Waves", "Echoes", "Echoes and Sonar"),
]
SKILL_NAMES = {None: {"Speed": "Speed, Distance and Time", "Mass and Weight": "Weight, Mass and g"}}


def slug(*bits):
    return re.sub(r"[^a-z0-9]+", "-", " ".join(bits).lower()).strip("-")


def save_svg(svg):
    name = hashlib.sha1(svg.encode()).hexdigest()[:14] + ".svg"
    (SITE / "img" / name).write_text(svg)
    w = re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+) ([\d.]+)"', svg)
    return {"src": "img/" + name, "w": round(float(w.group(1))), "h": round(float(w.group(2)))}


def picture_of(meta):
    if meta.get("main_figure") is not None:
        return save_svg(figure_svg(meta["main_figure"]))
    d = meta.get("diagram")
    if d and str(d).lstrip().startswith("<svg"):
        return save_svg(d)
    return None


def steps_of(scaffold):
    out = []
    for s in scaffold or []:
        if s.get("answer") is None:
            d = {"p": md(s["prompt"]), "info": True}
            if s.get("svg"):
                d["img"] = save_svg(s["svg"])
        else:
            d = {"p": md(s["prompt"]), "a": plain_number(s["answer"])}
            if s.get("unit"):
                d["unit"] = s["unit"]
        out.append(d)
    return out


def working_html(working):
    out = []
    for w in working or []:
        c = w["content"]
        if w["type"] == "latex":
            out.append(f'<p class="eq">{inline("$" + c + "$")}</p>')
        elif w["type"] == "diagram":
            p = save_svg(c)
            out.append(f'<img src="{p["src"]}" width="{p["w"]}" height="{p["h"]}" alt="Diagram">')
        else:
            out.append(md(c))
    return out


def question_data(q):
    """A PhysicsQuestion (from the app or from content/) as the site's JSON."""
    meta = q.metadata
    d = {"text": md(q.question_text)}
    img = picture_of(meta)
    if img:
        d["img"] = img
    if meta.get("plot"):                         # plotted on the grid by the pupil
        d["plot"] = meta["plot"]
        d["a"] = ""
        return d
    if meta.get("ray"):                          # drawn through the glass by the pupil
        d["ray"] = meta["ray"]
        d["a"] = ""
        return d
    if meta.get("points"):                       # self-marked explain question
        d["explain"] = True
        d["a"] = str(q.correct_answer)
        d["points"] = [inline(p["text"] if isinstance(p, dict) else p) for p in meta["points"]]
        key = principles.choices(q.question_text)
        if key:                                  # (a) pick the principle, then (b) apply it
            d["text"] = md(principles.reword(q.question_text))
            d["principle"], d["choices"] = key
        return d
    if meta.get("options"):
        d["opts"] = [inline(o) for o in meta["options"]]
        d["a"] = inline(q.correct_answer)
    else:
        d["a"] = plain_number(q.correct_answer)
        if q.unit:
            d["unit"] = q.unit
    wrong = [{"v": inline(x["value"]) if meta.get("options") else plain_number(x["value"]), "m": inline(x["mistake"])}
             for x in q.distractors if x.get("mistake")]
    if wrong:
        d["wrong"] = wrong
    steps = steps_of(q.scaffold)
    if steps:
        d["steps"] = steps
    sol = working_html(q.working)
    if sol:
        d["sol"] = sol
    return d


def collect(make, unit, topic, skill):
    seen, out = set(), []
    for _ in range(TRIES):
        if len(out) >= PER_SKILL:
            break
        q = make()
        key = (q.question_text, str(q.correct_answer), str(picture_of(q.metadata)))
        if q.metadata.get("ray"):
            key += (str(q.metadata["ray"]),)
        if key in seen:
            continue
        seen.add(key)
        data = question_data(q)
        if skill in wave_pictures.SKILLS:           # added after the key, so saved progress keeps its ids
            data["img"] = save_svg(wave_pictures.picture(skill, q.question_text))
        data["id"] = slug(unit, topic, skill) + "-" + hashlib.sha1(repr(key).encode()).hexdigest()[:8]
        out.append(data)
    return out


def app_topics():
    out = []
    for unit, app_unit, app_topic, name in APP_TOPICS:
        entry = factory.QUAL_REGISTRY["S3"][app_unit][app_topic]
        skills = list(entry) if isinstance(entry, dict) else [None]
        levels = []
        for skill in skills:
            label = skill or SKILL_NAMES[None].get(name, name)
            with contextlib.redirect_stdout(io.StringIO()):
                qs = collect(lambda s=skill: factory.generate_question("S3", app_unit, app_topic, s), unit, name, label)
            levels.append({"name": label, "questions": qs})
        out.append({"id": slug(unit, name), "unit": unit, "name": name, "gym": False, "exact": False, "levels": levels})
    return out


def own_topics():
    out = []
    for module in (sound_light, electricity, matter, space, graph_skills):
        for unit, name, skills in module.topics():
            levels = [{"name": label, "questions": collect(make, unit, name, label)} for label, make in skills.items()]
            out.append({"id": slug(unit, name), "unit": unit, "name": name, "gym": False, "exact": False, "levels": levels})
    return out


def rearranging_topic():
    levels = []
    for skill, fn in factory.QUAL_REGISTRY["S3"]["Skills"]["Rearranging Relationships"].items():
        with contextlib.redirect_stdout(io.StringIO()):
            qs = collect(lambda s=skill: factory.generate_question("S3", "Skills", "Rearranging Relationships", s),
                         "Skills", "Rearranging", skill)
        levels.append({"name": skill, "questions": qs})
    return {"id": "skills-rearranging", "unit": "Skills", "name": "Rearranging Equations", "gym": False, "exact": False, "levels": levels}


def widgets():
    """The class simulations (S3/Simulations and the app's) as self-contained pages: no calls to outside services."""
    sources = {
        "acceleration": SIMS / "Dynamics/acceleration_simulator.html",
        "free-body": SIMS / "Dynamics/free-body-diagram.html",
        "friction": SIMS / "Dynamics/friction-motion-lab.html",
        "newton": SIMS / "Dynamics/newtons_laws_simulator.html",
        "reflection": SIMS / "Waves/reflection_smooth_rough_simulation.html",
        "heating": APP / "core/data/specific_latent_heat_widget.html",
    }
    for name, src in sources.items():
        code = src.read_text(encoding="utf-8")
        code = re.sub(r"@import url\(['\"]?https?://[^)]*\);?", "", code)
        code = re.sub(r"<link[^>]+https?://[^>]*>", "", code)
        if re.search(r"(src|href)\s*=\s*['\"]https?://", code):
            raise RuntimeError(f"{src.name} still loads something from outside")
        if "<!doctype" not in code[:200].lower():
            code = ('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
                    "<style>html{padding:10px 12px}</style>" + code)
        (SITE / "widgets" / f"{name}.html").write_text(code, encoding="utf-8")


def main():
    random.seed(SEED)
    for folder in ("img", "widgets"):
        shutil.rmtree(SITE / folder, ignore_errors=True)
        (SITE / folder).mkdir(parents=True)
    widgets()
    explain_trainer.build()
    tap_game.build()
    topics = app_topics() + [rearranging_topic()] + own_topics()
    order = ["Motion", "Forces", "Waves", "Sound and Light", "Electricity", "Gases and Heat", "Space", "Skills"]
    topics.sort(key=lambda t: order.index(t["unit"]))
    bank = {"course": "S3 Physics", "units": order, "topics": topics,
            "lessons": lessons.build(topics, save_svg), "pastPapers": {}}
    (SITE / "data").mkdir(exist_ok=True)
    (SITE / "data/bank.js").write_text("window.BANK = " + json.dumps(bank, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for t in topics:
        print(f"{t['unit']:16} {t['name']:28} " + ", ".join(str(len(l["questions"])) for l in t["levels"]))
    print(sum(len(l["questions"]) for t in topics for l in t["levels"]), "questions;",
          len(list((SITE / "img").iterdir())), "pictures")


if __name__ == "__main__":
    main()
