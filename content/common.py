"""Text helpers (Markdown and the little LaTeX the app uses, to HTML) and question builders for content/."""
import html
import random
import re

from core.models.question_model import PhysicsQuestion
from utils.definitions import make_definition_generators


def plain_number(v):
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return str(v)
    if float(v).is_integer():
        return int(v)
    return float(f"{v:.6g}")


# ---------------------------------------------------------------- LaTeX

SYMBOLS = {"times": "×", "lambda": "λ", "Delta": "Δ", "Rightarrow": "⇒", "div": "÷", "quad": "  ", " ": " ",
           ";": " ", ",": " ", "Omega": "Ω", "circ": "°", "cdot": "·", "approx": "≈", "large": "", "left": "", "right": ""}


def _group(s, i):
    """The {…} group (or single token) starting at s[i]; returns (contents, next index)."""
    while i < len(s) and s[i] == " ":
        i += 1
    if i < len(s) and s[i] == "{":
        depth = 0
        for j in range(i, len(s)):
            if s[j] == "{":
                depth += 1
            elif s[j] == "}":
                depth -= 1
                if not depth:
                    return s[i + 1:j], j + 1
    if i < len(s) and s[i] == "\\":
        m = re.match(r"\\([A-Za-z]+|.)", s[i:])
        return m.group(0), i + m.end()
    return s[i:i + 1], i + 1


def tex(s):
    out, i = "", 0
    while i < len(s):
        c = s[i]
        if c == "\\":
            m = re.match(r"\\([A-Za-z]+|.)", s[i:])
            cmd, i = m.group(1), i + m.end()
            if cmd in ("frac", "dfrac", "tfrac"):
                top, i = _group(s, i)
                bottom, i = _group(s, i)
                out += f'<span class="frac"><span>{tex(top)}</span><span>{tex(bottom)}</span></span>'
            elif cmd in ("mathrm", "text"):
                inner, i = _group(s, i)
                out += tex(inner)
            elif cmd == "sqrt":
                inner, i = _group(s, i)
                out += f'√<span class="root">{tex(inner)}</span>'
            elif cmd == "boxed":
                inner, i = _group(s, i)
                out += f'<span class="boxed">{tex(inner).strip()}</span>'
            elif cmd in SYMBOLS:
                out += SYMBOLS[cmd]
            else:
                raise ValueError(f"unknown LaTeX command \\{cmd} in {s!r}")
        elif c in "_^":
            inner, i = _group(s, i + 1)
            tag = "sub" if c == "_" else "sup"
            out += f"<{tag}>{tex(inner)}</{tag}>"
        elif c in "{}":
            i += 1
        else:
            out += html.escape(c, quote=False)
            i += 1
    return out


def inline(text):
    """Bold, italics and $maths$ in one line of text."""
    parts = re.split(r"(\$\$.+?\$\$|\$[^$]+?\$)", str(text), flags=re.S)
    out = ""
    for p in parts:
        if len(p) > 1 and p.startswith("$") and p.endswith("$"):
            out += tex(p.strip("$").strip())
            continue
        t = html.escape(p.replace("&nbsp;", " "), quote=False)
        t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
        out += re.sub(r"(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    return out


def md(text):
    """Paragraphs, lists, tables and quotes."""
    lines = str(text or "").strip("\n").split("\n")
    out, i = [], 0
    while i < len(lines):
        s = lines[i].strip()
        if not s:
            i += 1
        elif s.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c or "-") for c in cells):
                    rows.append(cells)
                i += 1
            head = "".join(f"<th>{inline(c)}</th>" for c in rows[0])
            body = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
            out.append(f'<div class="scroll"><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>')
        elif s.startswith(("!def ", "!key ")):           # highlighted definition / key principle box
            kind, items = s[:4], []
            while i < len(lines) and lines[i].strip().startswith(kind + " "):
                items.append(lines[i].strip()[5:])
                i += 1
            name, css = ("Definition", "def") if kind == "!def" else ("Key principle", "law")
            out.append(f'<div class="keybox {css}"><span class="keytag">{name}{"s" if len(items) > 1 else ""}</span>'
                       + "".join(f"<p>{inline(x)}</p>" for x in items) + "</div>")
        elif s.startswith(">"):
            out.append(f"<blockquote>{inline(s.lstrip('> '))}</blockquote>")
            i += 1
        elif re.match(r"([-*•]|\d+\.)\s+", s):
            tag = "ol" if s[0].isdigit() else "ul"
            items = []
            while i < len(lines) and re.match(r"([-*•]|\d+\.)\s+", lines[i].strip()):
                items.append(re.sub(r"^([-*•]|\d+\.)\s+", "", lines[i].strip()))
                i += 1
            out.append(f"<{tag}>" + "".join(f"<li>{inline(x)}</li>" for x in items) + f"</{tag}>")
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"(\||>|!(def|key) |([-*•]|\d+\.)\s)", lines[i].strip()):
                para.append(inline(lines[i].strip()))
                i += 1
            if para:
                out.append("<p>" + "<br>".join(para) + "</p>")
    return "".join(out)


# ---------------------------------------------------------------- question builders

def _q(**kw):
    kw.setdefault("topic", "")
    kw.setdefault("question_type", "")
    return PhysicsQuestion(level="S3", **kw)


def fmt(v):
    """A number as a pupil would write it: no e-notation, no trailing zeros."""
    v = plain_number(v)
    if isinstance(v, int):
        return f"{v:,}".replace(",", " ") if abs(v) >= 10000 else str(v)
    return f"{v:.10f}".rstrip("0").rstrip(".")


def calc(text, answer, unit, working, wrong=(), steps=(), svg=None):
    """A calculation. `working` is a list of lines (relationship, substitution, answer);
    `wrong` is [(value, what went wrong)]; `steps` is [(prompt, answer, unit)]."""
    distractors = [{"value": float(v), "mistake": m} for v, m in wrong
                   if abs(float(v) - answer) > 0.03 * abs(answer or 1)]
    return _q(question_text=text, correct_answer=float(answer), unit=unit, distractors=distractors,
              working=[{"type": "text", "content": w} for w in working],
              scaffold=[{"prompt": p, "answer": float(a), "unit": u} for p, a, u in steps],
              metadata={"diagram": svg} if svg else {})


def mc(text, answer, others, why="", mistakes=None, svg=None):
    """Multiple choice. `mistakes` maps a wrong option to what is wrong with it."""
    options = [answer] + [o for o in others if o != answer]
    random.shuffle(options)
    mistakes = mistakes or {}
    meta = {"options": options}
    if svg:
        meta["diagram"] = svg
    return _q(question_text=text, correct_answer=answer, unit="", metadata=meta,
              distractors=[{"value": o, "mistake": mistakes[o]} for o in options if o in mistakes],
              working=[{"type": "text", "content": why}] if why else [])


def explain(text, model, points, svg=None):
    meta = {"points": points}
    if svg:
        meta["diagram"] = svg
    return _q(question_text=text, correct_answer=model, unit="", metadata=meta)


def bank(*items):
    """A skill made of fixed questions: each call gives one of them (a function, so options reshuffle)."""
    return lambda: random.choice(items)()


def words(topic, definitions, statements):
    """The three definition skills, from the app's own definitions engine."""
    group = lambda d, c: {"group": "g", "definition": d, "confusables": [], "traps": []}
    full = {term: group(d, None) for term, d in definitions.items()}
    gens = make_definition_generators(topic, full, statements)
    return {name: (lambda f=fn: f(level="S3")) for name, fn in gens.items()}
