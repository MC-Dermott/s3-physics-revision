"""Space, from the S3 space learning outcomes."""
import random

from content.common import calc, mc, explain, bank, fmt

R = random.choice

UNIVERSE = bank(
    lambda: mc("About how old is the Universe?", "13.8 billion years", ["4.6 billion years", "13.8 million years", "2000 years"], "4.6 billion years is about the age of the Sun and Earth."),
    lambda: mc("What is the Big Bang theory?", "The Universe began very hot and dense and has been expanding ever since", ["A star exploding", "Two planets colliding", "The Universe has always been the same size"]),
    lambda: mc("Light from distant galaxies is shifted towards red. What does this show?", "They are moving away from us", ["They are moving towards us", "They are cooling down", "They are not moving"]),
    lambda: mc("What is the cosmic microwave background radiation?", "Radiation left over from the Big Bang, coming from all directions", ["Radiation from mobile phones", "Light from the Sun", "Radiation from one distant star"]),
    lambda: mc("Which list is in order from smallest to largest?", "Planet, solar system, galaxy, Universe", ["Galaxy, planet, Universe, solar system", "Planet, galaxy, solar system, Universe", "Solar system, planet, Universe, galaxy"]),
    lambda: mc("What is a galaxy?", "A very large group of stars", ["A group of planets round one star", "A very large planet", "A cloud in the Earth's sky"]),
    lambda: mc("What is at the centre of our solar system?", "The Sun", ["The Earth", "The Moon", "A black hole"]),
    lambda: explain("State two pieces of evidence for the Big Bang and say what each one shows.",
                    "Red shift of light from distant galaxies shows they are moving apart, so the Universe is expanding. Cosmic microwave background radiation is the leftover heat from a very hot early Universe.",
                    ["**Red shift** of light from distant galaxies", "shows galaxies are moving apart: the Universe is **expanding**", "**Cosmic microwave background radiation**", "is left over from a very **hot early Universe**"]),
)


def light_time():
    if random.random() < 0.5:
        name, t = R([("the Sun to the Earth", 500), ("the Moon to the Earth", 1.3), ("the Sun to Jupiter", 2600), ("the Earth to a probe", 3000)])
        d = 3e8 * t
        return calc(f"Light takes {fmt(t)} s to travel from {name}. Light travels at 300 000 000 m/s.\n\nCalculate the distance in metres.", d, "m",
                    ["v = d/t", f"300 000 000 = d ÷ {fmt(t)}", f"d = 300 000 000 × {fmt(t)} = {fmt(d)} m"],
                    [(3e8 / t, "d = v × t, so multiply.")])
    d = R([6e8, 1.5e11, 9e9, 3e10])
    t = d / 3e8
    return calc(f"A radio signal travels {fmt(d)} m to a space probe at 300 000 000 m/s.\n\nHow long does it take?", t, "s",
                ["v = d/t", f"300 000 000 = {fmt(d)} ÷ t", f"t = {fmt(d)} ÷ 300 000 000 = {fmt(t)} s"],
                [(d * 3e8, "Divide the distance by the speed.")])


def light_years():
    star, ly = R([("Proxima Centauri", 4.2), ("Sirius", 8.6), ("Vega", 25), ("a star", 10), ("a star", 50), ("the Andromeda galaxy", 2500000)])
    return mc(f"{star[0].upper() + star[1:]} is {fmt(ly)} light years away.\n\nHow long does its light take to reach us?", f"{fmt(ly)} years",
              [f"{fmt(ly * 365)} years", "8 minutes", f"{fmt(ly * 2)} years"], "A light year is the distance light travels in one year.")


LIGHT_YEAR = bank(
    lambda: mc("What is a light year?", "The distance light travels in one year", ["The time light takes to cross the galaxy", "A year with more daylight", "The speed of light"]),
    lambda: mc("A light year is a unit of…", "distance", ["time", "speed", "brightness"]),
    lambda: calc("Calculate how many seconds there are in one year (365 days).", 31536000, "s",
                 ["seconds = 365 × 24 × 60 × 60", "= 31 536 000 s"], [(365 * 24 * 60, "That is the number of minutes. Multiply by 60 again.")]),
    lambda: calc("Light travels at 300 000 000 m/s. A year is 31 536 000 s.\n\nHow many metres are in one light year? (Type it in full, or as 9.46 x 10^15.)", 9460800000000000, "m",
                 ["d = v × t", "d = 300 000 000 × 31 536 000", "d = 9.46 × 10^15 m"], [(31536000 / 3e8, "d = v × t, so multiply.")]),
)

TRAVEL = bank(
    lambda: mc("A rocket pushes hot gas downwards. What pushes the rocket up?", "The gas pushes back on the rocket", ["The ground pushes it all the way", "The air pulls it up", "Gravity"], "Newton's third law: forces come in equal and opposite pairs."),
    lambda: mc("Why can a rocket engine work in empty space?", "It pushes on its own exhaust gases, not on air", ["There is air in space", "It uses sound waves", "It cannot work in space"]),
    lambda: mc("A probe far from any planet turns its engines off. What happens to it?", "It carries on at a steady speed in a straight line", ["It stops straight away", "It slows down and falls", "It speeds up"], "There are no unbalanced forces."),
    lambda: mc("What is a gravitational slingshot used for?", "Using a planet's gravity to change a probe's speed and direction", ["Stopping a rocket on the launch pad", "Making fuel", "Blocking radiation"]),
    lambda: mc("Why is an ion engine useful for very long journeys?", "Its small force acts for a long time using very little fuel", ["It gives a huge force at launch", "It needs no power", "It uses air as fuel"]),
    lambda: mc("Which is a danger for astronauts on a long journey?", "Radiation from space", ["Too much gravity", "Sound from the stars", "Rain"]),
    lambda: mc("Astronauts floating for months can have…", "weaker muscles and bones", ["stronger muscles", "no effect at all", "better eyesight"]),
    lambda: explain("A journey to another star would take thousands of years with today's rockets.\n\nDescribe two difficulties of such a long journey.",
                    "Any two, for example: carrying enough fuel; food, water and oxygen; radiation; weak muscles and bones; the time taken and communication delays.",
                    ["One difficulty described (fuel / supplies / radiation / health / time / communication)", "A second, different difficulty described"]),
    lambda: explain("Explain, using Newton's third law, how a rocket takes off.",
                    "The rocket pushes the exhaust gases down. The gases push the rocket up with an equal force. This is bigger than the weight, so the rocket accelerates upwards.",
                    ["The **rocket pushes the gases down**", "the **gases push the rocket up** with an equal force", "the upward force is **bigger than the weight**, so it accelerates"]),
)


def topics():
    return [
        ("Space", "The Universe", {"The Universe and the Big Bang": UNIVERSE}),
        ("Space", "Light Years", {"What is a Light Year?": LIGHT_YEAR, "Light Travel Time": light_years, "Distance and Time with Light": light_time}),
        ("Space", "Space Travel", {"Rockets and Long Journeys": TRAVEL}),
    ]
