"""Diagrams for the app's amplitude and wavelength questions, drawn from the numbers in the question.
Only the measurement the question gives is labelled, never the one it asks for."""
import math
import re

W, H, MID, AMP = 560, 260, 130, 70
LEFT, RIGHT = 50, 490

CTT = "Amplitude from Crest to Trough"
AMPLITUDE = "Crest to Trough from Amplitude"
SEVERAL = "Wavelength from Several Waves"


def _text(x, y, words, anchor="middle"):
    return f'<text x="{x:.0f}" y="{y:.0f}" font-family="Arial, sans-serif" font-size="17" fill="#222" text-anchor="{anchor}">{words}</text>'


def _dashed(x1, y1, x2, y2):
    return f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#666" stroke-width="1.5" stroke-dasharray="6 5"/>'


def _arrow(x1, y1, x2, y2):
    """A measurement line with a head at each end."""
    a = math.atan2(y2 - y1, x2 - x1)
    out = [f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="#222" stroke-width="2"/>']
    for x, y, d in ((x2, y2, a), (x1, y1, a + math.pi)):
        pts = [(x, y), (x - 10 * math.cos(d - 0.4), y - 10 * math.sin(d - 0.4)), (x - 10 * math.cos(d + 0.4), y - 10 * math.sin(d + 0.4))]
        out.append('<polygon points="' + " ".join(f"{px:.1f},{py:.1f}" for px, py in pts) + '" fill="#222"/>')
    return "".join(out)


def _wave(waves):
    steps = int(waves * 60)
    pts = " ".join(f"{LEFT + (RIGHT - LEFT) * i / steps:.1f},{MID - AMP * math.sin(2 * math.pi * waves * i / steps):.1f}" for i in range(steps + 1))
    return f'<polyline points="{pts}" fill="none" stroke="#1f6fb2" stroke-width="3"/>'


def picture(skill, question):
    if skill == SEVERAL:
        m = re.search(r"(\d+) complete waves.*?measure ([\d.]+) (\w+)", question, re.S)
        waves = int(m[1])
    else:
        m = re.search(r"(?:trough.*?is|amplitude of) ([\d.]+) (\w+)", question, re.S)
        waves = 2
    body = [_dashed(LEFT - 10, MID, RIGHT + 10, MID), _wave(waves)]
    crest, trough = LEFT + (RIGHT - LEFT) / (4 * waves), LEFT + (RIGHT - LEFT) * 3 / (4 * waves)
    if skill == CTT:
        x = RIGHT + 28
        body += [_dashed(crest, MID - AMP, x + 8, MID - AMP), _dashed(trough, MID + AMP, x + 8, MID + AMP),
                 _arrow(x, MID - AMP, x, MID + AMP), _text(x + 8, MID - 8, f"{m[1]} {m[2]}", "start")]
    elif skill == AMPLITUDE:
        body += [_arrow(crest, MID, crest, MID - AMP), _text(crest, MID + 24, f"{m[1]} {m[2]}")]
    else:
        y = MID + AMP + 30
        body += [_dashed(LEFT, MID, LEFT, y + 8), _dashed(RIGHT, MID, RIGHT, y + 8),
                 _arrow(LEFT, y, RIGHT, y), _text((LEFT + RIGHT) / 2, y + 24, f"{m[2]} {m[3]}")]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'<rect width="{W}" height="{H}" fill="#fff"/>' + "".join(body) + "</svg>")


SKILLS = (CTT, AMPLITUDE, SEVERAL)
