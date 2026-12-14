"""Gases and heat, from the S3 properties of matter summary and scheme of work."""
import random

from content.common import calc, mc, explain, bank, fmt

R = random.choice


def pressure_p():
    A, P = R([(0.5, 1000), (2, 400), (0.04, 20000), (0.25, 3200), (4, 250), (0.02, 15000)])
    F = P * A
    return calc(f"A force of {fmt(F)} N presses on an area of {fmt(A)} m².\n\nCalculate the pressure.", P, "Pa",
                ["P = F/A", f"P = {fmt(F)} ÷ {fmt(A)}", f"P = {P} Pa"],
                [(F * A, "Divide the force by the area."), (A / F, "Upside down: P = F ÷ A.")])


def pressure_f():
    A, P = R([(0.5, 2000), (2, 400), (0.04, 25000), (1.5, 1000), (0.1, 101000)])
    F = P * A
    return calc(f"The pressure on a window of area {fmt(A)} m² is {fmt(P)} Pa.\n\nCalculate the force on the window.", F, "N",
                ["P = F/A", f"{fmt(P)} = F ÷ {fmt(A)}", f"F = {fmt(P)} × {fmt(A)} = {fmt(F)} N"],
                [(P / A, "F = P × A, so multiply.")])


def pressure_weight():
    m, A = R([(65, 0.049), (50, 0.035), (400, 0.14), (80, 0.04), (70, 0.028), (1200, 0.08)])
    W = m * 9.8
    P = round(W / A)
    thing = "car (four tyres together)" if m > 500 else ("cow (four hooves together)" if m > 200 else "person (both feet together)")
    return calc(f"A {thing} has a mass of {m} kg and touches the ground over {fmt(A)} m².\n\nCalculate the pressure on the ground, to the nearest pascal. Take g = 9.8 N/kg.", P, "Pa",
                ["W = mg", f"W = {m} × 9.8 = {fmt(W)} N", "P = F/A", f"P = {fmt(W)} ÷ {fmt(A)} = {P} Pa"],
                [(m / A, "You used the mass. The force is the weight: W = mg.")],
                [("What is the weight?", W, "N"), ("What is the pressure?", P, "Pa")])


def area_units():
    cm2 = R([200, 226, 400, 150, 1500, 5000])
    return calc(f"Change {cm2} cm² into m².", cm2 / 10000, "m²",
                ["1 m² = 100 cm × 100 cm = 10 000 cm²", f"{cm2} ÷ 10 000 = {fmt(cm2 / 10000)} m²"],
                [(cm2 / 100, "There are 10 000 cm² in 1 m², not 100.")])


PRESSURE_FACTS = bank(
    lambda: mc("What is pressure?", "The force on each square metre of area", ["The force on each kilogram", "The energy used each second", "The mass in each cubic metre"]),
    lambda: mc("What is the unit of pressure?", "pascal (Pa)", ["newton (N)", "joule (J)", "watt (W)"], "1 Pa = 1 N/m²."),
    lambda: explain("People in the Arctic wear wide snow shoes.\n\nExplain why they do not sink into the snow as far.",
                    "The snow shoes have a larger area, so the same weight makes a smaller pressure on the snow.",
                    ["The shoes have a **larger area**", "the **force (weight) is the same**", "so the **pressure is smaller** (P = F/A)"]),
    lambda: explain("Explain why a sharp knife cuts more easily than a blunt one.",
                    "A sharp knife has a very small area, so the same force gives a much larger pressure.",
                    ["A sharp edge has a **smaller area**", "for the **same force**", "the **pressure is bigger**"]),
)

KINETIC = bank(
    lambda: mc("Which describes the particles of a gas?", "Far apart, moving quickly in random directions", ["Close together, vibrating in place", "Close together, sliding past each other", "Not moving at all"]),
    lambda: mc("The temperature of a gas tells us about…", "the average kinetic energy of the particles", ["the number of particles", "the size of the particles", "the mass of the container"]),
    lambda: mc("What causes the pressure of a gas on its container?", "Particles colliding with the walls", ["Particles sticking to the walls", "Particles getting bigger", "The weight of the container"]),
    lambda: mc("What is the volume of a gas in a sealed box?", "The volume of the box", ["The volume of the particles only", "Zero", "It cannot be known"]),
    lambda: mc("What happens to atmospheric pressure as you go up a mountain?", "It decreases", ["It increases", "It stays the same"], "There are fewer air particles higher up."),
    lambda: explain("A car tyre's pressure goes up on a warm day. The volume of the tyre does not change.\n\nUse the kinetic model to explain this.",
                    "The particles gain kinetic energy and move faster, so they hit the walls more often and with more force, giving a bigger pressure.",
                    ["The particles **gain kinetic energy / move faster**", "they **hit the walls more often**", "and with **more force**", "so the **pressure increases**"]),
    lambda: explain("A syringe of gas is squashed to half the volume at the same temperature.\n\nUse the kinetic model to explain what happens to the pressure.",
                    "The particles have less space, so they hit the walls more often. The pressure increases.",
                    ["The same particles are in a **smaller space**", "so they **hit the walls more often**", "the **pressure increases**"]),
    lambda: explain("A balloon is put in a freezer and gets smaller.\n\nUse the kinetic model to explain why.",
                    "The particles lose kinetic energy and move more slowly, so they hit the walls less often and less hard. The balloon shrinks until the pressure inside balances the pressure outside.",
                    ["The particles **move more slowly**", "they hit the walls **less often and less hard**", "so the balloon **gets smaller** until the pressures balance"]),
)


def kelvin():
    if random.random() < 0.6:
        c = R([-200, -40, -10, 0, 20, 27, 78, 100, 250])
        return calc(f"Change {c} °C into kelvin.", c + 273, "K", ["T(K) = T(°C) + 273", f"{c} + 273 = {c + 273} K"],
                    [(c - 273, "To get kelvin, add 273.")])
    k = R([4, 77, 200, 273, 300, 373, 600])
    return calc(f"Change {k} K into degrees Celsius.", k - 273, "°C", ["T(°C) = T(K) − 273", f"{k} − 273 = {k - 273} °C"],
                [(k + 273, "To get Celsius, take away 273.")])


def _table(head, rows):
    return f"| {head[0]} | {head[1]} |\n|---|---|\n" + "\n".join(f"| {a} | {b} |" for a, b in rows)


def pressure_temperature():
    k = R([320, 340, 350, 400])
    temps = [250, 300, 350, 400]
    ask = R([450, 500, 600])
    rows = [(t, fmt(t * k / 1000)) for t in temps]
    ans = ask * k / 1000
    return calc("The pressure of a fixed mass of gas at constant volume is measured.\n\n" + _table(("Temperature (K)", "Pressure (kPa)"), rows)
                + f"\n\nUse all the data to work out the pressure at {ask} K.", ans, "kPa",
                ["Divide pressure by temperature for every pair: P/T is the same each time.", f"P/T = {fmt(k / 1000)} for every row",
                 f"P = {fmt(k / 1000)} × {ask} = {fmt(ans)} kPa"],
                [(ask - temps[-1] + temps[-1] * k / 1000, "The pressure does not go up by the same number as the temperature. Use P ÷ T.")],
                [("What is pressure ÷ temperature (from any row)?", k / 1000, ""), (f"What is the pressure at {ask} K?", ans, "kPa")])


def boyle():
    k = R([1200, 2400, 3000, 3600])
    vols = [10, 20, 30, 40]
    ask = R([15, 50, 60])
    ask = ask if k % ask == 0 else 50
    rows = [(v, fmt(k / v)) for v in vols]
    ans = k / ask
    return calc("The volume of a fixed mass of gas at constant temperature is changed.\n\n" + _table(("Volume (cm³)", "Pressure (kPa)"), rows)
                + f"\n\nUse all the data to work out the pressure when the volume is {ask} cm³.", ans, "kPa",
                ["Multiply pressure by volume for every pair: P × V is the same each time.", f"P × V = {k} for every row",
                 f"P = {k} ÷ {ask} = {fmt(ans)} kPa"],
                [(k * ask, "Divide the constant by the new volume.")],
                [("What is pressure × volume (from any row)?", k, ""), (f"What is the pressure at {ask} cm³?", ans, "kPa")])


GAS_LAWS = bank(
    lambda: mc("For a fixed mass of gas at constant volume, when the temperature in kelvin doubles, the pressure…", "doubles", ["halves", "stays the same", "goes up by 273"]),
    lambda: mc("For a fixed mass of gas at constant temperature, when the volume halves, the pressure…", "doubles", ["halves", "stays the same"]),
    lambda: mc("For a fixed mass of gas at constant pressure, when the temperature in kelvin doubles, the volume…", "doubles", ["halves", "stays the same"]),
    lambda: mc("Which temperature scale must be used with the gas laws?", "Kelvin", ["Celsius", "Either one"]),
    lambda: mc("What is absolute zero?", "0 K, or −273 °C", ["0 °C", "273 °C", "−100 °C"]),
)

HEAT = bank(
    lambda: mc("What is the difference between heat and temperature?", "Heat is energy (J); temperature measures how hot something is (°C)", ["They are the same", "Heat is measured in °C", "Temperature is measured in joules"]),
    lambda: mc("How does heat travel through a metal bar?", "Conduction", ["Convection", "Radiation"]),
    lambda: mc("How does heat travel from the Sun to the Earth?", "Radiation", ["Conduction", "Convection"], "Space has no particles."),
    lambda: mc("Which way of moving heat happens in liquids and gases as the warm part rises?", "Convection", ["Conduction", "Radiation"]),
    lambda: mc("Which surface absorbs heat radiation best?", "Matt black", ["Shiny silver", "White", "A mirror"]),
    lambda: mc("Heat flows from…", "hot places to colder places", ["cold places to hotter places", "low places to high places"]),
    lambda: mc("Why does double glazing cut heat loss?", "The trapped gas is a poor conductor", ["Glass makes heat", "It stops all radiation", "It makes the room smaller"]),
    lambda: mc("While ice is melting, its temperature…", "stays at 0 °C", ["rises steadily", "falls"], "The energy is changing the state, not the temperature."),
    lambda: mc("The energy needed to change the temperature of 1 kg of a substance by 1 °C is its…", "specific heat capacity", ["latent heat", "power", "pressure"]),
)


def shc():
    mat, c = R([("water", 4180), ("aluminium", 902), ("copper", 386), ("oil", 2130)])
    m, dT = R([0.5, 1, 2, 3]), R([10, 20, 30, 50])
    E = c * m * dT
    return calc(f"{fmt(m)} kg of {mat} is heated by {dT} °C. The specific heat capacity of {mat} is {c} J/kg °C.\n\nCalculate the energy needed.", E, "J",
                ["E = cmΔT", f"E = {c} × {fmt(m)} × {dT}", f"E = {fmt(E)} J"],
                [(c * dT, "Include the mass."), (E / dT, "Multiply by the temperature change.")])


def topics():
    return [
        ("Gases and Heat", "Pressure", {"Pressure = Force ÷ Area": pressure_p, "Finding the Force": pressure_f, "Weight then Pressure": pressure_weight,
                                        "Area Units": area_units, "Pressure Ideas": PRESSURE_FACTS}),
        ("Gases and Heat", "Gases", {"Kinetic Model": KINETIC, "Celsius and Kelvin": kelvin, "Gas Laws": GAS_LAWS,
                                     "Using All the Data: Temperature": pressure_temperature, "Using All the Data: Volume": boyle}),
        ("Gases and Heat", "Heat", {"Heat and Energy Transfer": HEAT, "Specific Heat Capacity": shc}),
    ]
