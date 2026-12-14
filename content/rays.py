"""'Continue the ray' questions: a ray meets a glass block or prism and the pupil draws the rest (site/ray.js marks it).
Points are in a 600 x 380 picture with y downwards."""
import math
import random

from content.common import _q

N = 1.5                                     # glass; never quoted to pupils
BLOCK = [(140, 110), (460, 110), (460, 260), (140, 260)]
PRISM = [(300, 60), (430, 285), (170, 285)]


def wedge(slope):
    """Right-angled prism: upright left face, sloping face at `slope` degrees to it."""
    return [(220, 60), (220 + 240 * math.tan(math.radians(slope)), 300), (220, 300)]


def _spec(shape, hit, heading, block, length=130):
    """`heading` is the direction of the incoming ray in degrees (0 = to the right, 90 = down)."""
    a = math.radians(heading)
    start = (hit[0] - length * math.cos(a), hit[1] - length * math.sin(a))
    mirror, flip = random.random() < 0.5, random.random() < 0.5
    move = lambda p: [round(600 - p[0] if mirror else p[0], 1), round(380 - p[1] if flip else p[1], 1)]
    return {"shape": [move(p) for p in shape], "from": move(start), "hit": move(hit), "block": block}


def block_spec():
    i = random.choice([0, 30, 40, 45, 50, 45, 40, 50])
    return _spec(BLOCK, (random.choice([210, 230, 250, 270]), 110), 90 - i, True, 100)


def prism_spec():
    if random.random() < 0.6:               # equilateral, ray from the side
        t = random.choice([0.45, 0.5, 0.55])
        (ax, ay), (bx, by) = PRISM[0], PRISM[2]
        return _spec(PRISM, (ax + (bx - ax) * t, ay + (by - ay) * t), 30 - random.choice([40, 45, 50]), False)
    return _spec(wedge(random.choice([30, 35])), (220, random.choice([200, 220, 240])), 0, False)


def _ask(shape, spec):
    return _q(question_text=f"A ray of light hits {shape}.\n\n**Complete the path** of the ray through the glass and out the other side.",
              correct_answer="", unit="", metadata={"ray": spec})


def ray_block():
    return _ask("a rectangular glass block", block_spec())


def ray_prism():
    return _ask("a triangular glass prism", prism_spec())


def picture(shape, path, normals):
    """A worked diagram for the lesson. `path` is the points of the ray; `normals` are [(point, edge start, edge end)]."""
    pts = " ".join(f"{x:.0f},{y:.0f}" for x, y in shape)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380" width="600" height="380"><rect width="600" height="380" fill="#fff"/>',
           f'<polygon points="{pts}" fill="#dbeefb" stroke="#4b7fa8" stroke-width="2"/>']
    for (px, py), (ax, ay), (bx, by) in normals:
        size = math.hypot(bx - ax, by - ay)
        nx, ny = -(by - ay) / size * 55, (bx - ax) / size * 55
        out.append(f'<line x1="{px - nx:.0f}" y1="{py - ny:.0f}" x2="{px + nx:.0f}" y2="{py + ny:.0f}" stroke="#666" stroke-width="1.5" stroke-dasharray="6 5"/>')
    line = " ".join(f"{x:.0f},{y:.0f}" for x, y in path)
    out.append(f'<polyline points="{line}" fill="none" stroke="#c0392b" stroke-width="3"/>')
    for (ax, ay), (bx, by) in zip(path, path[1:]):
        a = math.atan2(by - ay, bx - ax)
        mx, my = (ax + bx) / 2, (ay + by) / 2
        head = [(mx + 9 * math.cos(a), my + 9 * math.sin(a)), (mx + 9 * math.cos(a + 2.5), my + 9 * math.sin(a + 2.5)),
                (mx + 9 * math.cos(a - 2.5), my + 9 * math.sin(a - 2.5))]
        out.append('<polygon points="' + " ".join(f"{x:.0f},{y:.0f}" for x, y in head) + '" fill="#c0392b"/>')
    return "".join(out) + "</svg>"


def _diagrams():
    # block: in at 50 degrees, bends to 31 degrees, out parallel
    r = math.asin(math.sin(math.radians(50)) / N)
    hit = (230, 110)
    start = (hit[0] - 100 * math.sin(math.radians(50)), hit[1] - 100 * math.cos(math.radians(50)))
    out = (hit[0] + 150 * math.tan(r), 260)
    end = (out[0] + 110 * math.sin(math.radians(50)), 260 + 110 * math.cos(math.radians(50)))
    block = picture(BLOCK, [start, hit, out, end], [(hit, BLOCK[0], BLOCK[1]), (out, BLOCK[2], BLOCK[3])])
    # prism: nearly level inside, then down
    hit = (235, 172.5)
    d1 = math.radians(30 - math.degrees(math.asin(math.sin(math.radians(45)) / N)))
    start = (hit[0] - 130 * math.cos(math.radians(-15)), hit[1] - 130 * math.sin(math.radians(-15)))
    (ax, ay), (bx, by) = PRISM[0], PRISM[1]
    ex, ey = bx - ax, by - ay
    t = ((ax - hit[0]) * ey - (ay - hit[1]) * ex) / (math.cos(d1) * ey - math.sin(d1) * ex)
    out = (hit[0] + t * math.cos(d1), hit[1] + t * math.sin(d1))
    a = d1 - math.radians(-30)              # angle to the outward normal of the right face
    d2 = math.radians(-30) + math.asin(N * math.sin(a))
    end = (out[0] + 140 * math.cos(d2), out[1] + 140 * math.sin(d2))
    prism = picture(PRISM, [start, hit, out, end], [(hit, PRISM[0], PRISM[2]), (out, PRISM[0], PRISM[1])])
    return block, prism


BLOCK_DIAGRAM, PRISM_DIAGRAM = _diagrams()
