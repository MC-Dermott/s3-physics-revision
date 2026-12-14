"""Draws the app's plotly line graphs as plain SVG, so the site needs no graph library."""
import html
import math

W, H, L, R, T, B = 560, 320, 62, 20, 16, 48


def _nice(span):
    step = 10 ** math.floor(math.log10(span / 6 or 1))
    for m in (1, 2, 5, 10):
        if span / (step * m) <= 8:
            return step * m
    return step * 10


def _t(x, y, s, anchor="middle", size=13, colour="#24292f", weight="500", extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" fill="{colour}" font-size="{size}" font-weight="{weight}" font-family="sans-serif" '
            f'text-anchor="{anchor}" dominant-baseline="middle"{extra}>{html.escape(str(s))}</text>')


def figure_svg(figure):
    d = figure.to_dict()
    layout, traces = d["layout"], d["data"]
    axes = {}
    for key, k in (("xaxis", "x"), ("yaxis", "y")):
        ax = layout.get(key, {})
        values = [v for tr in traces for v in tr.get(k, [])]
        lo, hi = ax.get("range") or (min(0, min(values)), max(values) * 1.08 if max(values) > 0 else 0)
        if not ax.get("range") and min(values) < 0:
            lo = min(values) * 1.15
        axes[k] = (float(lo), float(hi), ax)
    (x0, x1, xa), (y0, y1, ya) = axes["x"], axes["y"]
    X = lambda v: L + (float(v) - x0) / (x1 - x0) * (W - L - R)
    Y = lambda v: H - B - (float(v) - y0) / (y1 - y0) * (H - T - B)
    out = []
    for k, lo, hi, ax in (("x", x0, x1, xa), ("y", y0, y1, ya)):
        step = ax.get("dtick") or _nice(hi - lo)
        ticks = ax.get("showticklabels", True)
        n = math.ceil(lo / step - 1e-9)
        while n * step <= hi + 1e-9 and ticks:
            v = round(n * step, 6)
            label = f"{v:g}"
            if k == "x":
                out.append(f'<line x1="{X(v):.1f}" y1="{T}" x2="{X(v):.1f}" y2="{H - B}" stroke="#dcdfe3"/>')
                out.append(_t(X(v), H - B + 14, label, size=12))
            else:
                out.append(f'<line x1="{L}" y1="{Y(v):.1f}" x2="{W - R}" y2="{Y(v):.1f}" stroke="#dcdfe3"/>')
                out.append(_t(L - 7, Y(v), label, "end", 12))
            n += 1
    zero = Y(0) if y0 <= 0 <= y1 else H - B
    out.append(f'<line x1="{L}" y1="{zero:.1f}" x2="{W - R}" y2="{zero:.1f}" stroke="#555" stroke-width="1.6"/>')
    out.append(f'<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" stroke="#555" stroke-width="1.6"/>')
    for tr in traces:
        pts = list(zip(tr.get("x", []), tr.get("y", [])))
        colour = tr.get("line", {}).get("color") or tr.get("marker", {}).get("color") or "#1f4e8c"
        path = " ".join(f"{X(a):.1f},{Y(b):.1f}" for a, b in pts)
        mode = tr.get("mode", "lines")
        if tr.get("fill") == "tozeroy":
            out.append(f'<polygon points="{X(pts[0][0]):.1f},{zero:.1f} {path} {X(pts[-1][0]):.1f},{zero:.1f}" fill="#1f4e8c" fill-opacity=".14"/>')
        if "lines" in mode:
            dash = ' stroke-dasharray="6 5"' if tr.get("line", {}).get("dash") else ""
            out.append(f'<polyline points="{path}" fill="none" stroke="{colour}" stroke-width="{tr.get("line", {}).get("width", 2)}"{dash} stroke-linejoin="round"/>')
        if "markers" in mode:
            r = tr.get("marker", {}).get("size", 7) / 2
            out += [f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="{r}" fill="{tr.get("marker", {}).get("color", colour)}"/>' for a, b in pts]
        if "text" in mode:
            where = tr.get("textposition", "top center")
            for (a, b), label in zip(pts, tr.get("text", [])):
                right = "right" in where
                out.append(_t(X(a) + (9 if right else 0), Y(b) - (0 if right else 12), label, "start" if right else "middle",
                              14, tr.get("textfont", {}).get("color", "#444"), "700"))
    for note in layout.get("annotations", []):
        out.append(_t(X(note["x"]), Y(note["y"]) - 10, note.get("text", "")))
    title = lambda ax: (ax.get("title") or {}).get("text", "")
    out.append(_t((L + W - R) / 2, H - 10, title(xa), size=14, weight="700"))
    out.append(_t(16, (T + H - B) / 2, title(ya), size=14, weight="700", extra=f' transform="rotate(-90 16 {(T + H - B) / 2:.1f})"'))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'<rect width="100%" height="100%" rx="8" fill="white"/>{"".join(out)}</svg>')
