"""Explain questions are asked in two parts: (a) choose the key physics principle, (b) write an answer that
applies it to the context. Every explain question needs a rule here (or a place in WHOLE, for pure recall)."""
import re

P = {
    "n1": "If the forces on an object are balanced, it stays at rest or moves at a constant velocity (Newton's first law).",
    "n2": "An unbalanced force makes an object accelerate in the direction of that force (Newton's second law).",
    "n3": "When object A pushes on object B, B pushes back on A with an equal force in the opposite direction (Newton's third law).",
    "drag": "Air resistance gets bigger as speed increases, and the speed is steady once the forces are balanced.",
    "heavier": "Heavier objects always fall faster than lighter ones.",
    "force_motion": "A force is needed to keep an object moving at a steady speed.",
    "diffract": "Waves with a longer wavelength diffract (bend round obstacles and through gaps) more than waves with a shorter wavelength.",
    "refract": "Light changes speed, and can change direction, when it passes from one material into another.",
    "reflect": "When waves reflect, the angle of incidence equals the angle of reflection.",
    "speed_em": "All electromagnetic waves travel at the same speed in a vacuum.",
    "freq": "A wave with a higher frequency has a shorter period.",
    "reaction": "Human reaction time causes a large error when the time being measured is very short.",
    "lens": "A concave lens spreads light rays apart and a convex lens brings them together.",
    "mirror": "A mirror reverses the direction of light without changing its speed.",
    "divider": "In a series circuit, the component with the larger resistance has the larger share of the supply voltage.",
    "series_i": "The current is the same at every point in a series circuit.",
    "parallel_v": "The voltage is the same across every branch of a parallel circuit.",
    "ohm": "The resistance of a resistor stays the same when the voltage across it changes.",
    "pressure": "Pressure is the force on each square metre: for the same force, a bigger area gives a smaller pressure.",
    "weight": "Weight depends on the mass of an object and the gravitational field strength.",
    "density": "A heavier object always produces a bigger pressure, whatever area it rests on.",
    "kinetic": "Gas pressure is caused by particles hitting the walls, and the hotter the gas the faster the particles move.",
    "expand": "Gas particles get bigger when heated and smaller when cooled.",
    "conduct": "Heat always moves from a colder place to a hotter place.",
    "nolaw": "A gas has no pressure unless it is being heated.",
}

FORCES = ["heavier", "force_motion"]
# (pattern in the question, correct principle, three other choices)
RULES = [
    (r"stops speeding up", "n1", ["n2", *FORCES]),
    (r"steady speed with the parachute closed", "n1", ["n2", *FORCES]),
    (r"new, lower, steady speed", "drag", ["n3", *FORCES]),
    (r"opens the parachute", "n2", ["n3", *FORCES]),
    (r"resistive forces total 700 N", "n2", ["n1", "n3", "force_motion"]),
    (r"resistive forces total 2000 N", "n1", ["n2", "n3", "force_motion"]),
    (r"engines are switched off", "n1", ["n2", "n3", "force_motion"]),
    (r"wavelength", "diffract", ["refract", "reflect", "speed_em"]),
    (r"two microphones", "reaction", ["speed_em", "freq", "reflect"]),
    (r"short-sighted", "lens", ["reflect", "mirror", "diffract"]),
    (r"This circuit", "divider", ["series_i", "parallel_v", "ohm"]),
    (r"snow shoes|sharp knife", "pressure", ["density", "weight", "n3"]),
    (r"car tyre|syringe|balloon", "kinetic", ["expand", "conduct", "nolaw"]),
    (r"rocket takes off", "n3", ["n1", "heavier", "force_motion"]),
]
# Pure recall: asked whole.
WHOLE = [r"evidence for the Big Bang", r"two difficulties"]

# Wording that only made sense for multiple choice, or that gave the principle away.
REWORD = [
    ("Which explanation is correct?", "Explain why."),
    ("Which statement best explains this?", "Explain why."),
    ("What is the size of the air resistance?", "What is the size of the air resistance? Explain your answer."),
    ("Describe the car's motion.", "Describe the car's motion. Explain your answer."),
    ("Describe its motion.", "Describe its motion. Explain your answer."),
    ("Use the kinetic model to explain this.", "Explain why."),
    ("Use the kinetic model to explain what happens to the pressure.", "Explain what happens to the pressure."),
    ("Use the kinetic model to explain why.", "Explain why."),
    ("Explain, using Newton's third law, how a rocket takes off.", "Explain how a rocket takes off."),
]


def reword(text):
    for old, new in REWORD:
        text = text.replace(old, new)
    return text


def choices(text):
    """(correct principle, all four choices), or None when the question is pure recall."""
    if any(re.search(p, text) for p in WHOLE):
        return None
    for pattern, key, others in RULES:
        if re.search(pattern, text):
            return P[key], [P[key]] + [P[o] for o in others]
    raise ValueError("explain question with no key principle (add it to content/principles.py): " + text)
