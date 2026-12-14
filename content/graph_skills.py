"""Skills: plotting scatter graphs and calculating gradients.

Graphs are on a grid of nx by ny large squares, each split into 5 small ones. `chart` draws a fixed picture;
a question with metadata["plot"] is drawn by the site instead, and the pupil plots on it."""
import random

from content.common import mc, bank, _q, calc, fmt

W, H, LEFT, RIGHT, TOP, BOTTOM = 520, 420, 64, 14, 14, 56


def tidy(v):
    v = round(float(v), 4)
    return int(v) if v.is_integer() else v


def chart(xl, yl, xstep, nx, ystep, ny, points=(), line=None, marks=()):
    """line is (m, c); marks are points on the line shown as dots."""
    xmax, ymax = xstep * nx, ystep * ny
    X = lambda v: LEFT + v / xmax * (W - LEFT - RIGHT)
    Y = lambda v: H - BOTTOM - v / ymax * (H - BOTTOM - TOP)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="sans-serif" font-size="13">',
           f'<rect width="{W}" height="{H}" fill="#fff"/>']
    seg = lambda x1, y1, x2, y2, c, w: out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}"/>')
    text = lambda s, x, y, a="middle", extra="": out.append(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" fill="#222" {extra}>{s}</text>')
    for i in range(nx * 5 + 1):
        seg(X(i * xstep / 5), Y(0), X(i * xstep / 5), Y(ymax), "#b9c4d0" if i % 5 == 0 else "#e6ebf1", 1)
    for j in range(ny * 5 + 1):
        seg(X(0), Y(j * ystep / 5), X(xmax), Y(j * ystep / 5), "#b9c4d0" if j % 5 == 0 else "#e6ebf1", 1)
    seg(X(0), Y(0), X(xmax), Y(0), "#222", 2)
    seg(X(0), Y(0), X(0), Y(ymax), "#222", 2)
    for i in range(nx + 1):
        text(fmt(tidy(i * xstep)), X(i * xstep), H - BOTTOM + 18)
    for j in range(ny + 1):
        text(fmt(tidy(j * ystep)), LEFT - 8, Y(j * ystep) + 4, "end")
    text(xl, (LEFT + W - RIGHT) / 2, H - 14)
    text(yl, 0, 0, extra=f'transform="translate(18 {(TOP + H - BOTTOM) / 2:.0f}) rotate(-90)"')
    if line:
        m, c = line
        end = min(xmax, (ymax - c) / m)
        seg(X(0), Y(c), X(end), Y(c + m * end), "#1f6fb2", 2.5)
    for x, y in points:
        seg(X(x) - 5, Y(y) - 5, X(x) + 5, Y(y) + 5, "#c0392b", 2.2)
        seg(X(x) - 5, Y(y) + 5, X(x) + 5, Y(y) - 5, "#c0392b", 2.2)
    for x, y in marks:
        out.append(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="4.5" fill="#1b7a3d"/>')
    return "".join(out) + "</svg>"


def context():
    """An experiment whose results lie near a straight line through the origin."""
    kind = random.choice(["vi", "dt", "vt", "wm"])
    if kind == "vi":
        r = random.choice([5, 10, 20])
        c = dict(xn="current", xu="A", yn="voltage", yu="V", xl="Current (A)", yl="Voltage (V)", xstep=0.2, k=r, unit="Ω",
                 means="the resistance", story="A pupil measures the voltage across a resistor for different currents.")
    elif kind == "dt":
        k = random.choice([2, 4, 5])
        c = dict(xn="time", xu="s", yn="distance", yu="m", xl="Time (s)", yl="Distance (m)", xstep=2, k=k, unit="m/s",
                 means="the speed", story="A pupil times a toy car travelling along a bench.")
    elif kind == "vt":
        k = random.choice([2, 4])
        c = dict(xn="time", xu="s", yn="speed", yu="m/s", xl="Time (s)", yl="Speed (m/s)", xstep=1, k=k, unit="m/s²",
                 means="the acceleration", story="A pupil measures the speed of a trolley on a slope at different times.")
    else:
        k = random.choice([4, 10])
        c = dict(xn="mass", xu="kg", yn="weight", yu="N", xl="Mass (kg)", yl="Weight (N)", xstep=1, k=k, unit="N/kg",
                 means="the gravitational field strength", story="Masses are hung from a newton balance on a distant planet.")
    c["ystep"] = tidy(c["k"] * c["xstep"])
    c["nx"], c["ny"] = 5, 6
    return c


def results(c):
    """Five results with a little scatter, each on a small grid square."""
    small = c["ystep"] / 5
    while True:
        jitter = [random.randint(-2, 2) for _ in range(5)]
        if abs(sum(jitter)) <= 2 and len(set(jitter)) >= 3:
            break
    return [(tidy(i * c["xstep"]), tidy(i * c["ystep"] + j * small)) for i, j in zip(range(1, 6), jitter)]


def grid(c, **extra):
    return dict(xl=c["xl"], yl=c["yl"], xstep=c["xstep"], nx=c["nx"], ystep=c["ystep"], ny=c["ny"], **extra)


def table(c, points):
    return "\n".join([f"| {c['xl']} | " + " | ".join(fmt(x) for x, _ in points) + " |",
                      f"| {c['yl']} | " + " | ".join(fmt(y) for _, y in points) + " |"])


def best_fit(points):
    n = len(points)
    mx, my = sum(x for x, _ in points) / n, sum(y for _, y in points) / n
    m = sum((x - mx) * (y - my) for x, y in points) / sum((x - mx) ** 2 for x, _ in points)
    return [round(m, 4), round(my - m * mx, 4)]


# ---------------------------------------------------------------- scatter graphs

def plotting():
    c = context()
    points = results(c)
    text = f"{c['story']}\n\n{table(c, points)}\n\nPlot these results as a scatter graph."
    return _q(question_text=text, correct_answer="plot " + str(points), unit="",
              metadata={"plot": grid(c, kind="points", points=points)})


def fit_line():
    c = context()
    points = results(c)
    text = f"{c['story']} The results have been plotted.\n\nDraw the line of best fit."
    return _q(question_text=text, correct_answer="fit " + str(points), unit="",
              metadata={"plot": grid(c, kind="fit", points=points, fit=best_fit(points))})


def read_point():
    c = context()
    points = results(c)
    x, y = random.choice(points)
    return calc(f"{c['story']}\n\nWhat {c['yn']} was recorded when the {c['xn']} was {fmt(x)} {c['xu']}?", y, c["yu"],
                [f"Go up from {fmt(x)} {c['xu']} to the cross, then across to the {c['yn']} axis.", f"{c['yn']} = {fmt(y)} {c['yu']}"],
                wrong=[(yy, "That is a different result. Start from the right value on the horizontal axis.") for xx, yy in points if xx != x],
                svg=chart(points=points, **grid(c)))


def odd_result():
    c = context()
    points = [(tidy(i * c["xstep"]), tidy(i * c["ystep"])) for i in range(1, 6)]
    i = random.randrange(1, 4)
    x, y = points[i]
    points[i] = (x, tidy(y + random.choice([-1.6, 1.6]) * c["ystep"]))
    return calc(f"{c['story']} One result does not fit the pattern.\n\nAt what {c['xn']} was it taken?", x, c["xu"],
                ["The other crosses lie on a straight line.", f"The cross at {fmt(x)} {c['xu']} is far from that line, so it should be checked and repeated."],
                svg=chart(points=points, **grid(c)))


GRAPH_RULES = bank(
    lambda: mc("Which quantity goes on the horizontal (x) axis of a graph?", "The one you change (independent variable)",
               ["The one you measure as a result (dependent variable)", "The one with the biggest numbers"]),
    lambda: mc("What must each axis of a graph be labelled with?", "The quantity and its unit", ["Only the unit", "Only the numbers"]),
    lambda: mc("Which describes a line of best fit for points that follow a straight-line pattern?",
               "One straight ruled line with points spread evenly above and below it",
               ["A line joining each point to the next", "A line from the first point to the last point, whatever the others do"]),
    lambda: mc("A graph is a straight line through the origin. What does this show about the two quantities?",
               "They are directly proportional", ["They are equal", "They are not connected"]),
    lambda: mc("A scale on an axis should...", "go up in equal steps", ["use the numbers from the table in order", "always start at the first result"]),
    lambda: mc("One point is far from the pattern of the others. What should you do?", "Check it and repeat the measurement",
               ["Draw the line through it", "Change its value to fit"]),
)


# ---------------------------------------------------------------- gradients

RULE = "gradient = change in y ÷ change in x"


def gradient_question(text, x1, y1, x2, y2, unit, svg=None, wrong=()):
    dy, dx = tidy(y2 - y1), tidy(x2 - x1)
    g = tidy(dy / dx)
    common = [(dx / dy, "Upside down: it is change in y ÷ change in x.") if dy else (0, ""),
              (y2 / x2, "Take away the first point: use the CHANGE in y and the CHANGE in x.") if x1 or y1 else (0, ""),
              (dy, "That is only the change in y. Divide it by the change in x.")]
    return calc(text, g, unit,
                [RULE, f"gradient = ({fmt(y2)} − {fmt(y1)}) ÷ ({fmt(x2)} − {fmt(x1)})", f"gradient = {fmt(dy)} ÷ {fmt(dx)} = {fmt(g)} {unit}".strip()],
                wrong=[w for w in [*common, *wrong] if w[1]],
                steps=[("Work out the change in y.", dy, ""), ("Work out the change in x.", dx, ""), ("Divide the change in y by the change in x.", g, unit)],
                svg=svg)


def two_points():
    x1, run = random.randint(0, 4), random.choice([2, 4, 5, 10])
    g, y1 = random.choice([0.5, 1.5, 2, 3, 4, 5]), random.randint(0, 8)
    x2, y2 = x1 + run, tidy(y1 + g * run)
    return gradient_question(f"A straight line passes through the points ({x1}, {y1}) and ({x2}, {fmt(y2)}).\n\nCalculate the gradient of the line.",
                             x1, y1, x2, y2, "")


def from_graph():
    c = context()
    a, b = 1, random.choice([3, 4, 5])
    p1, p2 = [(tidy(i * c["xstep"]), tidy(i * c["ystep"])) for i in (a, b)]
    return gradient_question(f"Calculate the gradient of the line. Use the two marked points.", *p1, *p2, c["unit"],
                             svg=chart(line=(c["k"], 0), marks=[p1, p2], **grid(c)))


def from_best_fit():
    c = context()
    points = results(c)
    p2 = (tidy(5 * c["xstep"]), tidy(5 * c["ystep"]))
    q = gradient_question(f"{c['story']} The line of best fit has been drawn.\n\nCalculate the gradient of the line. Read two points ON THE LINE.",
                          0, 0, *p2, c["unit"], svg=chart(points=points, line=(c["k"], 0), **grid(c)))
    return q


def not_origin():
    k, extra = random.choice([2, 4]), random.choice([1, 2])
    c = dict(xl="Time (s)", yl="Speed (m/s)", xstep=1, nx=5, ystep=k, ny=8)
    u = tidy(extra * k)
    p1, p2 = (0, u), (random.choice([3, 4, 5]), 0)
    p2 = (p2[0], tidy(u + k * p2[0]))
    return gradient_question("Calculate the gradient of this speed-time graph. Use the two marked points.", *p1, *p2, "m/s²",
                             svg=chart(line=(k, u), marks=[p1, p2], **c))


MEANS = [("voltage (y) against current (x)", "The resistance"), ("distance (y) against time (x)", "The speed"),
         ("speed (y) against time (x)", "The acceleration"), ("weight (y) against mass (x)", "The gravitational field strength")]


def meaning():
    what, answer = random.choice(MEANS)
    return mc(f"What does the gradient of a graph of {what} give?", answer, [a for _, a in MEANS if a != answer])


def topics():
    return [("Skills", "Scatter Graphs", {"Plotting Points": plotting, "Line of Best Fit": fit_line, "Reading a Point": read_point,
                                          "Spotting an Odd Result": odd_result, "Graph Rules": GRAPH_RULES}),
            ("Skills", "Gradients", {"Gradient from Two Points": two_points, "Gradient from a Graph": from_graph,
                                     "Gradient of a Best-Fit Line": from_best_fit, "Line Not Through the Origin": not_origin,
                                     "What the Gradient Means": meaning})]
