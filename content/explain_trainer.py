"""Builds site/explain.html: Luke's Explain Question Trainer (same page and marking) with only the S3 questions.
The page comes from the trainer's own source in OneDrive, so later changes to it are picked up on the next build."""
import json
import re
from pathlib import Path

from content.explain_s3 import TOPICS, QUESTIONS

SRC = Path.home() / "Library/CloudStorage/OneDrive-GlowScotland/Resources/Physics/Higher/Explain trainer/src"
SITE = Path(__file__).resolve().parent.parent / "site"

MENU = """function setMenu(){
 const el=document.getElementById('menu');if(el)el.innerHTML='<a href="index.html">← S3 revision site</a>';
}
"""


def data():
    course = {"name": "S3 Physics", "short": "S3", "idp": "s3_",
              "topics": [{"k": k, "u": u, "n": n, "pr": pr} for k, u, n, pr in TOPICS],
              "raw": [[t, "Original question", ctx, q, pr, links, pts, avoid] for t, ctx, q, pr, links, pts, avoid in QUESTIONS]}
    return "COURSES.s3=" + json.dumps(course, ensure_ascii=False) + ";"


def build():
    page = (SRC / "template.html").read_text()
    pio = (SRC / "progress_io.js").read_text()
    pio = pio[:pio.index("/* The same menu on every trainer page")] + MENU
    pio = pio.replace(" It covers both the Explain Question Trainer and the flashcards.", "")

    def swap(text, old, new):
        if old not in text:
            raise RuntimeError(f"the trainer template has changed: {old!r} not found")
        return text.replace(old, new)

    page = swap(page, "/*__PROGIO__*/", pio)
    page = swap(page, "/*__DATA__*/", data())
    page = swap(page, "/*__MARKX__*/", (SRC / "mark_explain.js").read_text())
    page = swap(page, "||'higher');", "||'s3');")
    page = swap(page, "k='higher';", "k='s3';")
    page = swap(page, "courseBar();\nsetCourse", "setCourse")
    # one course and all-original questions: no course buttons, source filter or source tags
    page = swap(page, "</style>", "#courses,label:has(#source),label:has(#fs),.tag.own,.tag.sqa{display:none}\n</style>")
    page = re.sub(r"<footer>.*?</footer>", "<footer>Your progress is saved in this browser only.</footer>", page, flags=re.S)
    page = swap(page, "${q.orig?'':esc(q.src)+' '}${tagOf(q)} · Level ${S.level}", "Level ${S.level}")
    # every revision site shares one web address, so this page needs its own saved-progress names
    page = page.replace("higherExplainTrainer.", "s3phys.explain.").replace("explainTrainer.", "s3phys.trainer.")
    (SITE / "explain.html").write_text(page)
