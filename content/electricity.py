"""S3 Electricity questions, from the S3 electricity notes and the relationships sheet."""
import random

from utils.circuit_diagram import comp, par, loop_circuit, divider
from content.common import calc, mc, explain, bank, words, fmt

R = random.choice


def lamp_circuit(*elements):
    return loop_circuit(list(elements))


# ---------------------------------------------------------------- charge and current

def charge():
    I, t = R([0.2, 0.5, 1.5, 2, 3, 4, 6]), R([4, 10, 20, 30, 60, 120, 300])
    Q = I * t
    return calc(f"A current of {fmt(I)} A flows for {t} s.\n\nHow much charge is transferred?", Q, "C",
                ["Q = It", f"Q = {fmt(I)} × {t}", f"Q = {fmt(Q)} C"],
                [(I / t, "You divided. Q = It means multiply the current by the time."),
                 (t / I, "You divided the time by the current. Multiply: Q = It.")])


def current_from_charge():
    I, t = R([0.2, 0.5, 1.5, 2, 3, 4]), R([10, 20, 30, 50, 60, 200])
    Q = I * t
    return calc(f"{fmt(Q)} C of charge passes through a lamp in {t} s.\n\nCalculate the current.", I, "A",
                ["Q = It", f"{fmt(Q)} = I × {t}", f"I = {fmt(Q)} ÷ {t} = {fmt(I)} A"],
                [(Q * t, "You multiplied. Divide the charge by the time to get the current."),
                 (t / Q, "Upside down: the current is charge ÷ time.")])


def charge_minutes():
    I, m = R([0.1, 0.5, 2, 3, 5]), R([2, 3, 5, 10, 15])
    Q = I * m * 60
    return calc(f"A phone charger supplies a current of {fmt(I)} A for {m} minutes.\n\nCalculate the charge transferred.", Q, "C",
                [f"t = {m} × 60 = {m * 60} s", "Q = It", f"Q = {fmt(I)} × {m * 60}", f"Q = {fmt(Q)} C"],
                [(I * m, "The time must be in seconds. Multiply the minutes by 60 first.")],
                [("What is the time in seconds?", m * 60, "s"), ("What is the charge?", Q, "C")])


CHARGE_FACTS = bank(
    lambda: mc("Two positive charges are placed close together.\n\nWhat happens?", "They repel", ["They attract", "Nothing happens", "They become neutral"], "Like charges repel. Unlike charges attract."),
    lambda: mc("A positive charge and a negative charge are placed close together.\n\nWhat happens?", "They attract", ["They repel", "Nothing happens", "Both move to the left"], "Unlike charges attract."),
    lambda: mc("What do the arrows on electric field lines show?", "The direction of the force on a positive charge",
               ["The direction of the force on a negative charge", "The direction the field is getting weaker", "The path of a neutron"], "Field arrows show which way a positive charge would be pushed."),
    lambda: mc("How would you draw a uniform electric field?", "Parallel lines, the same distance apart",
               ["Lines spreading out from a point", "Circles around a point", "Lines that get closer together"], "Uniform means the same everywhere."),
    lambda: mc("Field lines are closer together in one place. What does this tell you?", "The field is stronger there",
               ["The field is weaker there", "There is no charge", "The charge is negative"]),
    lambda: mc("What is the unit of electric charge?", "coulomb (C)", ["ampere (A)", "volt (V)", "ohm (Ω)"]),
    lambda: mc("What is electric current?", "The charge transferred per second", ["The energy given to each coulomb", "The opposition to the flow of charge", "The energy used per second"],
               "Current is the amount of charge passing each second: Q = It."),
    lambda: mc("Which of these is an insulator?", "Plastic", ["Copper", "Aluminium", "Iron"], "Metals are conductors. Plastic is not."),
)

ACDC = bank(
    lambda: mc("Which source gives alternating current (a.c.)?", "The mains supply", ["A battery", "A solar cell", "A single cell"]),
    lambda: mc("Which source gives direct current (d.c.)?", "A battery", ["The mains socket", "A power station generator"]),
    lambda: mc("What happens to the electrons in an a.c. circuit?", "They keep changing direction", ["They always move the same way", "They stay completely still", "They are used up"]),
    lambda: mc("On an oscilloscope, a flat horizontal line above zero shows…", "d.c.", ["a.c.", "no supply", "an open switch"], "d.c. stays on one side of zero."),
    lambda: mc("On an oscilloscope, a wave that goes above and below zero shows…", "a.c.", ["d.c.", "no current", "a fault"], "Above and below zero means the current changes direction."),
)


# ---------------------------------------------------------------- circuits

def series_current():
    I = R([0.1, 0.2, 0.25, 0.4, 0.5, 1.2])
    svg = lamp_circuit(comp("ammeter", "A1"), comp("lamp", "X"), comp("lamp", "Y"), comp("ammeter", "A2"))
    return mc(f"In this series circuit, ammeter A1 reads {fmt(I)} A.\n\nWhat does ammeter A2 read?", f"{fmt(I)} A",
              [f"{fmt(I / 2)} A", f"{fmt(I * 2)} A", "0 A"], "Current is the same everywhere in a series circuit.",
              {f"{fmt(I / 2)} A": "Current is not shared out or used up in a series circuit. It is the same everywhere."}, svg=svg)


def parallel_current():
    a, b = R([(0.2, 0.3), (0.5, 0.25), (1.2, 0.8), (0.1, 0.4), (0.6, 0.9)])
    svg = loop_circuit([comp("ammeter", "As"), par([comp("lamp", "X"), comp("ammeter", "A1")], [comp("lamp", "Y"), comp("ammeter", "A2")])])
    if random.random() < 0.5:
        return calc(f"A1 reads {fmt(a)} A and A2 reads {fmt(b)} A.\n\nWhat is the supply current, As?", a + b, "A",
                    ["In parallel the branch currents add to give the supply current.", f"Is = {fmt(a)} + {fmt(b)} = {fmt(a + b)} A"],
                    [(abs(a - b), "Add the branch currents. Do not take them away.")], svg=svg)
    s = a + b
    return calc(f"The supply current As is {fmt(s)} A. A1 reads {fmt(a)} A.\n\nWhat does A2 read?", b, "A",
                ["Branch currents add to give the supply current.", f"I2 = {fmt(s)} − {fmt(a)} = {fmt(b)} A"],
                [(s + a, "The branch current cannot be bigger than the supply current. Take away.")], svg=svg)


def series_voltage():
    Vs, V1 = R([(6, 2), (9, 5), (12, 4.5), (12, 8), (6, 3.5), (24, 9)])
    svg = loop_circuit([comp("lamp", "X", voltmeter="V1"), comp("lamp", "Y", voltmeter="V2")], supply_label=f"{Vs} V")
    return calc(f"The supply is {Vs} V. Voltmeter V1 reads {fmt(V1)} V.\n\nWhat does V2 read?", Vs - V1, "V",
                ["In series the voltages add up to the supply voltage.", f"V2 = {Vs} − {fmt(V1)} = {fmt(Vs - V1)} V"],
                [(Vs, "The supply voltage is shared between the lamps in series."), (Vs + V1, "Take away: the two voltages add up to the supply.")], svg=svg)


def parallel_voltage():
    Vs = R([3, 6, 9, 12, 230])
    svg = loop_circuit([par([comp("lamp", "X")], [comp("lamp", "Y", voltmeter="V")])], supply_label=f"{Vs} V")
    return mc(f"The supply is {Vs} V and the lamps are in parallel.\n\nWhat is the voltage across lamp Y?", f"{Vs} V",
              [f"{fmt(Vs / 2)} V", f"{Vs * 2} V", "0 V"], "Components in parallel each get the full supply voltage.",
              {f"{fmt(Vs / 2)} V": "The voltage is shared in series, not in parallel."}, svg=svg)


METERS = bank(
    lambda: mc("How is an ammeter connected to measure the current in a lamp?", "In series with the lamp", ["In parallel with the lamp", "Across the battery only", "Not connected at all"]),
    lambda: mc("How is a voltmeter connected to measure the voltage across a lamp?", "In parallel with the lamp", ["In series with the lamp", "In place of the lamp", "Between the battery and switch only"]),
    lambda: mc("What is voltage?", "The energy given to (or used by) each coulomb of charge", ["The charge passing each second", "The opposition to current", "The number of electrons"],
               "1 volt = 1 joule per coulomb."),
    lambda: mc("One lamp in a series circuit breaks. What happens to the other lamp?", "It goes out", ["It gets brighter", "Nothing changes", "It flashes"], "There is only one path, so the current stops."),
    lambda: mc("One lamp in a parallel circuit breaks. What happens to the other lamp?", "It stays on", ["It goes out", "It blows", "It gets much dimmer"], "Each lamp has its own loop."),
    lambda: mc("Why are the lights in a house wired in parallel?", "Each can be switched on or off on its own and gets the full voltage",
               ["They use less wire", "The current is the same in each", "The voltage is shared between them"]),
)


# ---------------------------------------------------------------- resistance

def rt_series():
    rs = random.sample([4, 5, 10, 12, 15, 20, 22, 33, 47, 100], R([2, 3]))
    svg = loop_circuit([comp("resistor", f"{r} Ω") for r in rs])
    total = sum(rs)
    return calc("Calculate the total resistance of this circuit.", total, "Ω",
                ["RT = R1 + R2 + …", "RT = " + " + ".join(map(str, rs)), f"RT = {total} Ω"],
                [(1 / sum(1 / r for r in rs), "That is the parallel rule. In series, just add.")], svg=svg)


def rt_parallel():
    a, b, total = R([(10, 10, 5), (20, 20, 10), (6, 3, 2), (12, 4, 3), (30, 15, 10), (60, 30, 20), (100, 25, 20), (12, 6, 4), (40, 10, 8)])
    svg = loop_circuit([par([comp("resistor", f"{a} Ω")], [comp("resistor", f"{b} Ω")])])
    return calc("Calculate the total resistance of the two resistors in parallel.", total, "Ω",
                ["1/RT = 1/R1 + 1/R2", f"1/RT = 1/{a} + 1/{b}", f"1/RT = {fmt(round(1 / a + 1 / b, 4))}", f"RT = {total} Ω (remember to turn it upside down)"],
                [(a + b, "That is the series rule. For parallel use 1/RT = 1/R1 + 1/R2."),
                 (1 / a + 1 / b, "You found 1/RT. Turn it upside down to get RT.")],
                [("Work out 1/R1 + 1/R2 (3 decimal places)", round(1 / a + 1 / b, 3), ""), ("Turn it upside down: RT", total, "Ω")], svg=svg)


RESISTANCE_FACTS = bank(
    lambda: mc("What happens to the total resistance when you add another resistor in series?", "It goes up", ["It goes down", "It stays the same"]),
    lambda: mc("What happens to the total resistance when you add another resistor in parallel?", "It goes down", ["It goes up", "It stays the same"], "There is an extra path for the current."),
    lambda: mc("Which wire has the most resistance?", "Long and thin", ["Short and thick", "Short and thin", "Long and thick"]),
    lambda: mc("What happens to the resistance of a metal wire when it gets hotter?", "It increases", ["It decreases", "It does not change"]),
    lambda: mc("What is the unit of resistance?", "ohm (Ω)", ["volt (V)", "ampere (A)", "watt (W)"]),
    lambda: mc("What is resistance?", "How hard it is for charge to get through a component", ["The charge transferred each second", "The energy used each second", "The energy given to each coulomb"]),
)


# ---------------------------------------------------------------- Ohm's law

def _vir():
    return R([0.1, 0.2, 0.5, 1.5, 2, 3]), R([4, 5, 10, 20, 47, 100, 220])


def ohm_v():
    I, Rr = _vir()
    V = I * Rr
    svg = loop_circuit([comp("ammeter", "A"), comp("resistor", f"{Rr} Ω", voltmeter="V")])
    return calc(f"The ammeter reads {fmt(I)} A. The resistor is {Rr} Ω.\n\nCalculate the voltage across the resistor.", V, "V",
                ["V = IR", f"V = {fmt(I)} × {Rr}", f"V = {fmt(V)} V"],
                [(Rr / I, "Multiply the current by the resistance."), (I / Rr, "Multiply, do not divide.")], svg=svg)


def ohm_i():
    I, Rr = _vir()
    V = I * Rr
    svg = loop_circuit([comp("ammeter", "A"), comp("resistor", f"{Rr} Ω")], supply_label=f"{fmt(V)} V")
    return calc(f"A {fmt(V)} V supply is connected to a {Rr} Ω resistor.\n\nCalculate the current.", I, "A",
                ["V = IR", f"{fmt(V)} = I × {Rr}", f"I = {fmt(V)} ÷ {Rr} = {fmt(I)} A"],
                [(V * Rr, "Divide the voltage by the resistance."), (Rr / V, "Upside down: I = V ÷ R.")], svg=svg)


def ohm_r():
    I, Rr = _vir()
    V = I * Rr
    svg = loop_circuit([comp("ammeter", "A"), comp("resistor", "R", voltmeter="V")])
    return calc(f"The voltmeter reads {fmt(V)} V and the ammeter reads {fmt(I)} A.\n\nCalculate the resistance R.", Rr, "Ω",
                ["V = IR", f"{fmt(V)} = {fmt(I)} × R", f"R = {fmt(V)} ÷ {fmt(I)} = {Rr} Ω"],
                [(V * I, "Divide the voltage by the current."), (I / V, "Upside down: R = V ÷ I.")], svg=svg)


def _vi_graph(points, name):
    import plotly.graph_objects as go
    from content.graphs import figure_svg
    fig = go.Figure(go.Scatter(x=[p[0] for p in points], y=[p[1] for p in points], mode="lines+markers"))
    fig.update_layout(xaxis_title="Current (A)", yaxis_title="Voltage (V)")
    return figure_svg(fig)


def graph_resistance():
    Rr = R([2, 4, 5, 10, 20, 25])
    step = R([0.1, 0.2, 0.5])
    pts = [(round(step * i, 2), round(step * i * Rr, 2)) for i in range(6)]
    I, V = pts[5]
    return calc("The graph shows the voltage across a resistor and the current in it.\n\nUse the graph to find the resistance.", Rr, "Ω",
                ["R = V ÷ I (the gradient of this graph)", f"R = {fmt(V)} ÷ {fmt(I)}", f"R = {Rr} Ω"],
                [(I / V, "You divided the current by the voltage. R = V ÷ I.")], svg=_vi_graph(pts, "r"))


COMPONENTS = bank(
    lambda: mc("The V–I graph for a resistor is…", "a straight line through the origin", ["a curve that gets steeper", "a horizontal line", "a straight line not through the origin"], "V and I are directly proportional."),
    lambda: mc("A component whose V–I graph is a straight line through the origin is called…", "ohmic", ["non-ohmic", "a diode", "a thermistor"]),
    lambda: mc("Why is a filament lamp non-ohmic?", "Its resistance increases as it gets hotter", ["Its resistance stays the same", "It only lets current flow one way", "It has no resistance"]),
    lambda: mc("Which component only lets current flow one way?", "A diode", ["A resistor", "A filament lamp", "A fuse"]),
    lambda: mc("Why is a resistor connected in series with an LED?", "To stop too much current damaging the LED", ["To make the LED brighter", "To change d.c. into a.c.", "To store charge"]),
    lambda: mc("The voltage across a resistor doubles. What happens to the current?", "It doubles", ["It halves", "It stays the same", "It goes up by one amp"], "Ohm's law: I is directly proportional to V."),
)


# ---------------------------------------------------------------- input devices and switching

SENSORS = bank(
    lambda: mc("The temperature goes up. What happens to the resistance of a thermistor?", "It goes down", ["It goes up", "It stays the same"], "TURD: Temperature Up, Resistance Down."),
    lambda: mc("The light gets brighter. What happens to the resistance of an LDR?", "It goes down", ["It goes up", "It stays the same"], "LURD: Light Up, Resistance Down."),
    lambda: mc("It gets dark. What happens to the resistance of an LDR?", "It goes up", ["It goes down", "It stays the same"]),
    lambda: mc("It gets colder. What happens to the resistance of a thermistor?", "It goes up", ["It goes down", "It stays the same"]),
    lambda: mc("What energy change happens in a solar cell?", "Light to electrical", ["Electrical to light", "Heat to sound", "Electrical to kinetic"]),
    lambda: mc("What is a transistor used as in these circuits?", "An electronic switch", ["A power supply", "A light sensor", "A meter"]),
    lambda: mc("What is the switch-on voltage of the transistor in the class notes?", "0.7 V", ["7 V", "0 V", "230 V"]),
    lambda: mc("A relay is useful because…", "a low-voltage circuit can switch a high-voltage circuit", ["it stores energy", "it measures current", "it gives out light"]),
)


def _night_light():
    return divider("resistor", "R", "ldr", "LDR", supply_label="6 V", transistor="npn")


def _cold_alarm():
    return divider("resistor", "R", "thermistor", "thermistor", supply_label="6 V", transistor="npn")


SWITCHING = bank(
    lambda: explain("This circuit switches on an LED when it gets dark.\n\nExplain how it works.",
                    "As it gets darker the resistance of the LDR increases, so the voltage across the LDR increases. When it reaches 0.7 V the transistor switches on and the LED lights.",
                    ["As it gets darker, the **resistance of the LDR increases**", "so the **voltage across the LDR increases**",
                     "at about 0.7 V the **transistor switches on**", "current flows and the **LED lights**"], svg=_night_light()),
    lambda: explain("This circuit is a low-temperature warning. An LED lights when it gets cold.\n\nExplain how it works.",
                    "As the temperature falls the resistance of the thermistor increases, so the voltage across the thermistor increases. When it reaches 0.7 V the transistor switches on and the LED lights.",
                    ["As it gets colder, the **resistance of the thermistor increases**", "so the **voltage across the thermistor increases**",
                     "at about 0.7 V the **transistor switches on**", "current flows and the **LED lights**"], svg=_cold_alarm()),
    lambda: mc("It gets darker. What happens to the voltage across the LDR?", "It increases", ["It decreases", "It stays the same"],
               "Darker → LDR resistance up → it takes a bigger share of the supply voltage.", svg=_night_light()),
    lambda: mc("It gets warmer. What happens to the voltage across the thermistor?", "It decreases", ["It increases", "It stays the same"],
               "Warmer → thermistor resistance down → smaller share of the voltage.", svg=_cold_alarm()),
)


# ---------------------------------------------------------------- power

def power_et():
    P, t = R([5, 40, 60, 100, 800, 1500, 2000]), R([10, 30, 60, 120, 300])
    E = P * t
    thing = R(["heater", "lamp", "motor", "games console"])
    return calc(f"A {thing} uses {fmt(E)} J of energy in {t} s.\n\nCalculate its power.", P, "W",
                ["P = E/t", f"P = {fmt(E)} ÷ {t}", f"P = {P} W"],
                [(E * t, "Divide the energy by the time."), (t / E, "Upside down: P = E ÷ t.")])


def energy_pt():
    P, m = R([40, 60, 500, 800, 1200, 2000]), R([2, 3, 5, 10])
    E = P * m * 60
    return calc(f"A {P} W appliance is switched on for {m} minutes.\n\nHow much energy does it use?", E, "J",
                [f"t = {m} × 60 = {m * 60} s", "P = E/t", f"{P} = E ÷ {m * 60}", f"E = {P} × {m * 60} = {fmt(E)} J"],
                [(P * m, "Change the minutes into seconds first."), (P / (m * 60), "E = P × t, so multiply.")],
                [("What is the time in seconds?", m * 60, "s"), ("How much energy is used?", E, "J")])


def power_iv():
    V, I = R([(6, 0.5), (12, 2), (230, 4), (230, 10), (9, 0.2), (12, 5), (230, 0.5), (24, 1.5)])
    P = I * V
    return calc(f"A device takes a current of {fmt(I)} A from a {V} V supply.\n\nCalculate its power.", P, "W",
                ["P = IV", f"P = {fmt(I)} × {V}", f"P = {fmt(P)} W"],
                [(V / I, "Multiply current by voltage for power.")])


def current_from_power():
    V, I = R([(230, 2), (230, 8), (12, 3), (6, 0.5), (230, 13), (9, 2)])
    P = V * I
    return calc(f"A {fmt(P)} W appliance is connected to a {V} V supply.\n\nCalculate the current.", I, "A",
                ["P = IV", f"{fmt(P)} = I × {V}", f"I = {fmt(P)} ÷ {V} = {fmt(I)} A"],
                [(P * V, "Divide the power by the voltage."), (V / P, "Upside down: I = P ÷ V.")])


ENERGY_CHANGES = bank(
    lambda: mc("What is power?", "The energy transferred each second", ["The charge transferred each second", "The energy given to each coulomb", "The total energy used"]),
    lambda: mc("What is the main useful energy change in an electric motor?", "Electrical to kinetic", ["Electrical to light", "Kinetic to electrical", "Heat to electrical"]),
    lambda: mc("What is the main useful energy change in a loudspeaker?", "Electrical to sound", ["Sound to electrical", "Electrical to light", "Electrical to chemical"]),
    lambda: mc("What is the main useful energy change in a microphone?", "Sound to electrical", ["Electrical to sound", "Light to electrical", "Electrical to kinetic"]),
    lambda: mc("What is the unit of power?", "watt (W)", ["joule (J)", "volt (V)", "coulomb (C)"]),
)


def topics():
    return [
        ("Electricity", "Charge and Current", {"Charge and Fields": CHARGE_FACTS, "Charge = Current × Time": charge,
                                              "Finding the Current": current_from_charge, "Time in Minutes": charge_minutes, "a.c. and d.c.": ACDC}),
        ("Electricity", "Series and Parallel Circuits", {"Current in Series": series_current, "Current in Parallel": parallel_current,
                                                         "Voltage in Series": series_voltage, "Voltage in Parallel": parallel_voltage,
                                                         "Meters and Circuit Facts": METERS}),
        ("Electricity", "Resistance", {"Resistance Facts": RESISTANCE_FACTS, "Resistors in Series": rt_series, "Resistors in Parallel": rt_parallel}),
        ("Electricity", "Ohm's Law", {"Finding Voltage": ohm_v, "Finding Current": ohm_i, "Finding Resistance": ohm_r,
                                      "Resistance from a Graph": graph_resistance, "Ohmic and Non-ohmic": COMPONENTS}),
        ("Electricity", "Electronics", {"Input Devices and Transistors": SENSORS, "Switching Circuits": SWITCHING}),
        ("Electricity", "Electrical Power", {"Power = Energy ÷ Time": power_et, "Energy Used": energy_pt, "Power = Current × Voltage": power_iv,
                                             "Current from Power": current_from_power, "Energy Changes": ENERGY_CHANGES}),
    ]
