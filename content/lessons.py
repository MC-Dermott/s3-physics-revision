"""The lessons. Worked examples follow the class worksheets and notes; wording is kept short and plain.

S(title, teach, ex=[(question, [working lines], svg)], warn=[...], refs=[(topic, skill)], sims=[...], tools=[...])
sims are drawn by site/sims.js; tools are the class simulation pages in site/widgets/.
A ref skill of "*" means every skill of the topic."""
from utils.circuit_diagram import comp, par, loop_circuit, divider

from content.common import md, inline
from content.graph_skills import chart
from content.rays import BLOCK_DIAGRAM, PRISM_DIAGRAM

TOOL_NAMES = {"acceleration": ("Acceleration simulator", 760), "free-body": ("Free body diagram builder", 900),
              "friction": ("Friction and motion lab", 900), "newton": ("Newton's laws simulator", 1350),
              "reflection": ("Smooth and rough surfaces", 700), "heating": ("Heating curve simulator", 1500)}


def S(title, teach, ex=(), warn=(), refs=(), sims=(), tools=()):
    return dict(title=title, teach=teach, ex=ex, warn=warn, refs=refs, sims=sims, tools=tools)


def graph(points, label=True):
    import plotly.graph_objects as go
    from content.graphs import figure_svg
    fig = go.Figure(go.Scatter(x=[p[0] for p in points], y=[p[1] for p in points], mode="lines+markers+text" if label else "lines",
                               text=list("ABCDE")[:len(points)], textposition="top center", fill="tozeroy"))
    fig.update_layout(xaxis_title="Time (s)", yaxis_title="Speed (m/s)", yaxis_range=[0, max(p[1] for p in points) * 1.3])
    return figure_svg(fig)


LESSONS = [
# ================================================================ Motion
("Motion", "Speed", [
 S("Average speed", """!def **Speed** is the distance travelled each second.

$v = \\frac{d}{t}$

- v is speed in metres per second (m/s)
- d is distance in metres (m)
- t is time in seconds (s)

!def **Average speed** is the total distance ÷ total time, for a whole journey.""",
   ex=[("A sprinter runs 300 m in 60 s. Calculate the average speed.", ["d = 300 m, t = 60 s, v = ?", "v = d/t", "v = 300 ÷ 60", "v = 5 m/s"], None),
       ("A car travels at 20 m/s for 2 minutes. How far does it go?", ["v = 20 m/s, t = 2 × 60 = 120 s", "v = d/t", "20 = d ÷ 120", "d = 20 × 120 = 2400 m"], None)],
   warn=["Change minutes into seconds, and kilometres into metres, before you start."], refs=[("Speed", "*")]),
 S("Instantaneous speed", """!def **Instantaneous speed** is the speed at one moment, like the reading on a speedometer.

To measure it we time over a very short distance. A **light gate** times how long a card takes to pass through its beam.

instantaneous speed = length of card ÷ time in the gate

A light gate is better than a stopwatch because there is no human reaction time.""",
   ex=[("A trolley with a 5 cm card passes through a light gate. The card blocks the beam for 0.02 s. Calculate the speed.",
        ["length of card = 5 cm = 0.05 m", "v = d/t", "v = 0.05 ÷ 0.02", "v = 2.5 m/s"], None)],
   warn=["Use the length of the card (or ball), not the length of the ramp.", "Change cm into m first."],
   refs=[("Instantaneous Speed", "*"), ("Motion Words", "*")], sims=["lightgate"]),
]),
("Motion", "Acceleration", [
 S("Acceleration and change in speed", """!def **Acceleration** is the change in speed each second.

$a = \\frac{\\Delta v}{t}$

Δv (change in speed) = v − u

- u is the speed at the start (m/s)
- v is the speed at the end (m/s)
- a is acceleration in m/s²

A **negative** acceleration means slowing down.""",
   ex=[("A boat speeds up from 2 m/s to 10 m/s in 4 s. Calculate its acceleration.", ["u = 2 m/s, v = 10 m/s, t = 4 s, a = ?", "a = (v − u) ÷ t", "a = (10 − 2) ÷ 4", "a = 2 m/s²"], None),
       ("A car slows from 18 m/s to 10 m/s in 4 s. Calculate its acceleration.", ["u = 18 m/s, v = 10 m/s, t = 4 s", "a = (v − u) ÷ t", "a = (10 − 18) ÷ 4", "a = −2 m/s²"], None)],
   warn=["Always do final speed minus starting speed."], refs=[("Acceleration", "Acceleration, Time & Change in Speed")], tools=["acceleration"]),
 S("Finding a starting or final speed", """Use two steps.

1. Find the change in speed with $a = \\frac{\\Delta v}{t}$
2. Use Δv = v − u to find the speed you want.""",
   ex=[("A cyclist moving at 3 m/s accelerates at 2 m/s² for 5 s. Calculate the final speed.",
        ["a = Δv/t", "2 = Δv ÷ 5, so Δv = 10 m/s", "Δv = v − u", "10 = v − 3", "v = 13 m/s"], None),
       ("A minibus moving at 12 m/s decelerates at 1.5 m/s² for 4 s. Calculate its final speed.",
        ["a = −1.5 m/s² (slowing down)", "−1.5 = Δv ÷ 4, so Δv = −6 m/s", "−6 = v − 12", "v = 6 m/s"], None)],
   refs=[("Acceleration", "Initial & Final Speed")]),
]),
("Motion", "Speed-Time Graphs", [
 S("Acceleration from a graph", """!key The **slope** of a speed-time graph shows the acceleration.

- Line going up: speeding up
- Flat line: steady speed (acceleration is zero)
- Line going down: slowing down
- Steeper line: bigger acceleration

Read u, v and t from the graph, then use $a = \\frac{v - u}{t}$""",
   ex=[("Find the acceleration from A to B.", ["From the graph: u = 0 m/s, v = 12 m/s, t = 4 s", "a = (v − u) ÷ t", "a = (12 − 0) ÷ 4", "a = 3 m/s²"], graph([(0, 0), (4, 12)]))],
   refs=[("Speed-Time Graphs", "Acceleration — Comparing Steepness"), ("Speed-Time Graphs", "Acceleration — Calculating from a Graph"), ("Speed-Time Graphs", "Acceleration — Compound Graphs")],
   sims=["vtgraph"]),
 S("Distance from a graph", """!key The **area under** a speed-time graph is the distance travelled.

- Rectangle: base × height
- Triangle: ½ × base × height

Split the shape into rectangles and triangles. Add the areas.""",
   ex=[("Find the total distance travelled from A to D.", ["distance = area under the graph", "triangle AB = ½ × 3 × 12 = 18 m", "rectangle BC = 4 × 12 = 48 m", "triangle CD = ½ × 3 × 12 = 18 m", "distance = 18 + 48 + 18 = 84 m"], graph([(0, 0), (3, 12), (7, 12), (10, 0)]))],
   warn=["Do not forget the ½ for a triangle.", "The base is the time for that part only, not the time from the start."],
   refs=[("Speed-Time Graphs", "Distance — Simple Shapes"), ("Speed-Time Graphs", "Distance — Trapezium Shapes"), ("Speed-Time Graphs", "Distance — Compound Graphs")],
   sims=["vtgraph"]),
]),
# ================================================================ Forces
("Forces", "Weight and Mass", [
 S("Weight, mass and g", """!def **Mass** is how much matter is in an object. It is measured in kilograms (kg). It is the same everywhere.
!def **Weight** is the force of gravity on an object. It is measured in newtons (N).
!def **g**, the gravitational field strength, is the weight of each kilogram (N/kg). On Earth g = 9.8 N/kg.

$w = m g$""",
   ex=[("A cow has a mass of 400 kg. Calculate its weight on Earth.", ["m = 400 kg, g = 9.8 N/kg", "w = mg", "w = 400 × 9.8", "w = 3920 N"], None),
       ("An astronaut of mass 90 kg weighs 882 N on a planet. What is g there?", ["w = mg", "882 = 90 × g", "g = 882 ÷ 90 = 9.8 N/kg (this is Earth)"], None)],
   warn=["Weight is in newtons. Mass is in kilograms."], refs=[("Mass and Weight", "*")], sims=["weight"]),
]),
("Forces", "Forces and Newton's Laws", [
 S("Balanced and unbalanced forces", """!def A **force** is a push or a pull, measured in newtons (N).

!key **Balanced forces** (equal and opposite): the object stays still, or keeps moving at a steady speed (Newton's first law).
!key **Unbalanced force**: the object speeds up, slows down or changes direction.

!def A **free body diagram** shows every force on one object as an arrow.""",
   warn=["Balanced forces do not mean 'stopped'. A moving object can have balanced forces."],
   refs=[("Unbalanced Forces", "Explain Motion"), ("Force Words", "*")], tools=["free-body", "newton"]),
 S("F = ma", """!key An **unbalanced** force makes an object accelerate in the direction of the force (Newton's second law).

$F = m a$

F is the **unbalanced** force in newtons. Always work out the unbalanced force first.

For forces along the ground: unbalanced force = driving force − friction.""",
   ex=[("A car of mass 1200 kg has an engine force of 2500 N and friction of 700 N. Calculate the acceleration.",
        ["unbalanced force = 2500 − 700 = 1800 N", "F = ma", "1800 = 1200 × a", "a = 1800 ÷ 1200 = 1.5 m/s²"], None),
       ("A car of mass 1000 kg has an engine force of 500 N and friction of 1700 N. What happens?",
        ["unbalanced force = 1700 − 500 = 1200 N backwards", "1200 = 1000 × a", "a = 1.2 m/s² backwards: the car slows down"], None)],
   warn=["Do not put just the engine force into F = ma."],
   refs=[("Unbalanced Forces", "F = ma"), ("Unbalanced Forces", "Horizontal (driving vs friction)"), ("Unbalanced Forces", "Unknown Force (friction or driving)"), ("Unbalanced Forces", "Slowing Down")],
   tools=["friction"]),
 S("Vertical forces and falling", """Going up or down, weight is one of the forces. Find it first with $w = m g$

A skydiver: at first weight is bigger than air resistance, so they speed up. Air resistance grows with speed. When it equals the weight the forces are balanced and they fall at a steady speed.

!def **Terminal velocity** is the steady speed of a falling object when air resistance equals weight.""",
   ex=[("A crane lifts a 500 kg container with a force of 6000 N. Calculate the acceleration.",
        ["w = mg = 500 × 9.8 = 4900 N", "unbalanced force = 6000 − 4900 = 1100 N up", "F = ma", "1100 = 500 × a", "a = 2.2 m/s² upwards"], None)],
   refs=[("Unbalanced Forces", "Vertical (with weight)"), ("Unbalanced Forces", "Unknown Vertical Force"), ("Unbalanced Forces", "Skydiver Calculations")]),
]),
# ================================================================ Waves
("Waves", "Wave Properties", [
 S("Types and parts of a wave", """!def A **wave** transfers energy from place to place. It does not move matter along with it.

!def **Transverse**: the oscillations are perpendicular to the direction of travel of the wave (light, water waves).
!def **Longitudinal**: the oscillations are parallel to the direction of travel of the wave (sound).

!def **Crest**: the highest point. **Trough**: the lowest point.
!def **Wavelength (λ)**: the length of one whole wave, in metres.
!def **Amplitude**: the height from the middle (rest) line to a crest. It is half the crest-to-trough height.""",
   ex=[("From crest to trough is 6 cm. Three whole waves are 15 cm long. Find the amplitude and wavelength.", ["amplitude = 6 ÷ 2 = 3 cm", "wavelength = 15 ÷ 3 = 5 cm"], None)],
   refs=[("Wave Properties", "*"), ("Wave Graphs", "Amplitude from a Graph"), ("Wave Graphs", "Wavelength from a Graph")], sims=["waves", "longitudinal"]),
]),
("Waves", "Frequency and Period", [
 S("Frequency and period", """!def **Frequency (f)** is the number of waves each second, in hertz (Hz).

$f = \\frac{N}{t}$

!def **Period (T)** is the time for one wave, in seconds.

$T = \\frac{1}{f}$""",
   ex=[("100 waves pass a pier in 50 s. Calculate the frequency.", ["N = 100, t = 50 s", "f = N/t", "f = 100 ÷ 50", "f = 2 Hz"], None),
       ("A wave has a frequency of 2 Hz. Calculate the period.", ["T = 1/f", "T = 1 ÷ 2", "T = 0.5 s"], None)],
   refs=[("Frequency and Period", "*"), ("Wave Graphs", "Frequency from a Graph")]),
]),
("Waves", "Wave Speed", [
 S("Two ways to find wave speed", """Use distance and time: $v = \\frac{d}{t}$

Or use frequency and wavelength: $v = f \\lambda$""",
   ex=[("A wave travels 40 m in 50 s. Calculate its speed.", ["v = d/t", "v = 40 ÷ 50", "v = 0.8 m/s"], None),
       ("A wave has a frequency of 500 Hz and a wavelength of 0.5 m. Calculate its speed.", ["v = fλ", "v = 500 × 0.5", "v = 250 m/s"], None)],
   refs=[("Wave Speed", "*"), ("Wave Graphs", "Reading a Line Graph")], sims=["waves"]),
 S("Two-step problems", """Sometimes you must find f or λ first, then use it in a second equation. Write each equation down separately.""",
   ex=[("A wave has a period of 0.5 s and a wavelength of 3 m. Calculate its speed.", ["T = 1/f, so 0.5 = 1 ÷ f", "f = 2 Hz", "v = fλ", "v = 2 × 3 = 6 m/s"], None)],
   warn=["When the dipper frequency changes, the speed in the same water stays the same. The wavelength changes."],
   refs=[("Two-Step Wave Problems", "*")]),
]),
("Waves", "Diffraction", [
 S("Diffraction", """!def **Diffraction** is the spreading out of waves when they pass through a gap or round an obstacle.

- Most spreading: when the gap is about the same size as the wavelength.
- Speed, frequency and wavelength stay the same.

!key Longer wavelengths diffract more than shorter ones.""",
   ex=[("A house behind a hill gets radio well but TV poorly. Radio waves are longer than TV waves. Explain why.",
        ["**(a) Key principle:** waves with a longer wavelength diffract (bend round obstacles) more.", "**(b) Link it to the question:** the radio waves are longer than the TV waves,", "so the radio waves diffract more round the hill and reach the house; the TV waves mostly do not."], None)],
   refs=[("Diffraction", "*"), ("Wave Words", "*")], sims=["diffraction"]),
]),
# ================================================================ Sound and Light
("Sound and Light", "Sound", [
 S("Making and hearing sound", """Sound is made by something **vibrating**.

!key Sound is a **longitudinal** wave and it needs particles, so it cannot travel through a vacuum.
!key Bigger amplitude: louder. Higher frequency: higher pitch.

Speed of sound in air is about **340 m/s**. It is faster in liquids and fastest in solids.

To measure it: two microphones a measured distance apart, with an electronic timer. Then $v = \\frac{d}{t}$""",
   ex=[("Microphones are 1.7 m apart. The timer shows 0.005 s. Calculate the speed of sound.", ["v = d/t", "v = 1.7 ÷ 0.005", "v = 340 m/s"], None)],
   refs=[("Sound", "Sound Facts"), ("Sound", "Speed of Sound"), ("Sound", "Thunder and Lightning")], sims=["sound"]),
 S("Echoes, sonar and ultrasound", """!def An **echo** is reflected sound.

!key An echo goes **there and back**, so halve the total distance.

!def **Sonar**: finds the depth of the sea.
!def **Ultrasound**: sound too high to hear. It reflects from boundaries inside the body to make a picture (baby scans).""",
   ex=[("A pupil claps and hears the echo from a cliff 2 s later. Sound travels at 340 m/s. How far is the cliff?", ["v = d/t", "340 = d ÷ 2", "d = 680 m (there and back)", "distance to cliff = 680 ÷ 2 = 340 m"], None)],
   warn=["Forgetting to halve (or double) is the most common echo mistake."], refs=[("Echoes and Sonar", "*")], sims=["echo"]),
 S("Noise and hearing", """Sound level is measured in **decibels (dB)**. Sound above about **90 dB** can damage hearing.

Protect hearing with ear defenders, less time near the noise, or more distance.

**Noise cancelling** headphones play the opposite wave to the noise so they cancel out.""",
   refs=[("Sound", "Noise and Hearing")]),
]),
("Sound and Light", "The Electromagnetic Spectrum", [
 S("The spectrum", """!key Electromagnetic waves all travel at the speed of light: **300 000 000 m/s** in a vacuum.

Longest wavelength → shortest:

**Radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma**

Frequency and energy go **up** along the list.""",
   refs=[("Electromagnetic Spectrum", "*")], sims=["spectrum"]),
]),
("Sound and Light", "Light", [
 S("Reflection", """!key **Law of reflection**: angle of incidence = angle of reflection.

!def The **normal** is a line at 90° to the mirror. Angles are measured from it.

A smooth surface reflects parallel rays together, so you see an image. A rough surface scatters them.

A **concave** mirror brings parallel rays to a focus. A **convex** mirror spreads them out.""",
   ex=[("A ray makes 30° with the surface of a mirror. What is the angle of reflection?", ["angle of incidence = 90 − 30 = 60°", "angle of reflection = 60°"], None)],
   refs=[("Reflection and Refraction", "Law of Reflection")], tools=["reflection"]),
 S("Refraction", """!def **Refraction** is the change of speed when light goes into a different material. If it hits at an angle, it changes direction.

- Into glass or water: slows down, bends **towards** the normal.
- Out into air: speeds up, bends **away** from the normal.
- Straight along the normal: no bend.

The wavelength changes, the frequency does not.

!key A ray leaves a **rectangular** block **parallel** to the way it went in.""",
   ex=[("Draw the path of a ray through a rectangular glass block.", ["Going in: it bends **towards** the normal.", "Coming out: it bends **away** from the normal.", "It leaves parallel to the way it went in."], BLOCK_DIAGRAM),
       ("Draw the path of a ray through a triangular glass prism.", ["Draw the normal where the ray hits each surface.", "Going in: it bends **towards** the normal.", "Coming out: it bends **away** from the normal."], PRISM_DIAGRAM)],
   refs=[("Reflection and Refraction", "Mirrors and Refraction"), ("Reflection and Refraction", "Ray Through a Block"), ("Reflection and Refraction", "Ray Through a Prism")], sims=["refraction"]),
 S("Lenses and the eye", """!key A **convex** lens brings rays together. A **concave** lens spreads rays out.

!def The **focal point** is where a convex lens brings parallel rays together.

- A thicker lens is stronger and has a shorter focal length.

**Long sight**: near things are blurred. Fixed with a **convex** lens.
**Short sight**: far things are blurred. Fixed with a **concave** lens.""",
   refs=[("Lenses and the Eye", "*")], sims=["lenses"]),
]),
# ================================================================ Electricity
("Electricity", "Charge and Current", [
 S("Charge and electric fields", """There are two kinds of charge: **positive** and **negative**. Charge is measured in coulombs (C).

!key Like charges repel. Unlike charges attract.

- Field lines show the force on a **positive** charge. Closer lines mean a stronger field.
- A **uniform** field has parallel, equally spaced lines.""",
   refs=[("Charge and Current", "Charge and Fields")], sims=["fields"]),
 S("Current", """!def **Current** is the charge transferred each second. It is measured in amperes (A).

$Q = I t$

Time must be in seconds. In a metal wire the moving charges are electrons.""",
   ex=[("How much charge is moved in 10 s by a current of 1.5 A?", ["Q = It", "Q = 1.5 × 10", "Q = 15 C"], None),
       ("5 C of charge passes in 15 s. Calculate the current.", ["Q = It", "5 = I × 15", "I = 0.33 A"], None)],
   warn=["Change minutes into seconds."], refs=[("Charge and Current", "Charge = Current × Time"), ("Charge and Current", "Finding the Current"), ("Charge and Current", "Time in Minutes")]),
 S("a.c. and d.c.", """!def **d.c.** (direct current): charges always move the same way. From cells and batteries.
!def **a.c.** (alternating current): charges keep changing direction. Mains electricity.

An oscilloscope shows d.c. as a flat line on one side of zero, and a.c. as a wave going above and below.""",
   refs=[("Charge and Current", "a.c. and d.c.")], sims=["scope"]),
]),
("Electricity", "Series and Parallel Circuits", [
 S("Current rules", """!key **Series** circuit: one loop. The current is the **same everywhere**.
!key **Parallel** circuit: more than one loop. The branch currents **add up** to the supply current.

$I_s = I_1 + I_2 + ...$

An **ammeter** goes in **series**.""",
   ex=[("The branch currents are 0.2 A and 0.3 A. What is the supply current?", ["Is = I1 + I2", "Is = 0.2 + 0.3 = 0.5 A"],
        loop_circuit([comp("ammeter", "As"), par([comp("lamp", "X"), comp("ammeter", "0.2 A")], [comp("lamp", "Y"), comp("ammeter", "0.3 A")])]))],
   refs=[("Series and Parallel Circuits", "Current in Series"), ("Series and Parallel Circuits", "Current in Parallel")], sims=["circuit"]),
 S("Voltage rules", """!def **Voltage** is the energy given to each coulomb of charge (1 V = 1 J per C).

!key Series: the voltages **add up** to the supply voltage.
!key Parallel: every branch gets the **same** voltage.

A **voltmeter** goes in **parallel** (across the component).""",
   ex=[("The supply is 9 V. One lamp has 5 V across it. What is across the other lamp?", ["Series: voltages add to the supply", "V2 = 9 − 5 = 4 V"],
        loop_circuit([comp("lamp", "X", voltmeter="5 V"), comp("lamp", "Y", voltmeter="V2")], supply_label="9 V"))],
   refs=[("Series and Parallel Circuits", "Voltage in Series"), ("Series and Parallel Circuits", "Voltage in Parallel"), ("Series and Parallel Circuits", "Meters and Circuit Facts")], sims=["circuit"]),
]),
("Electricity", "Resistance and Ohm's Law", [
 S("Resistance", """!def **Resistance** is how hard it is for charge to get through. It is measured in ohms (Ω).

A wire has more resistance if it is **longer**, **thinner** or **hotter**.""",
   refs=[("Resistance", "Resistance Facts")]),
 S("Total resistance", """Series: just add. $R_T = R_1 + R_2 + ...$

Parallel: $\\frac{1}{R_T} = \\frac{1}{R_1} + \\frac{1}{R_2} + ...$

!key In parallel the total is always **smaller** than the smallest resistor.""",
   ex=[("Find the total resistance.", ["RT = R1 + R2", "RT = 10 + 22 = 32 Ω"], loop_circuit([comp("resistor", "10 Ω"), comp("resistor", "22 Ω")])),
       ("Find the total resistance.", ["1/RT = 1/R1 + 1/R2", "1/RT = 1/6 + 1/3 = 0.5", "RT = 2 Ω"], loop_circuit([par([comp("resistor", "6 Ω")], [comp("resistor", "3 Ω")])]))],
   warn=["In parallel, remember to turn your answer upside down at the end."],
   refs=[("Resistance", "Resistors in Series"), ("Resistance", "Resistors in Parallel")], sims=["circuit"]),
 S("Ohm's law", """$V = I R$

!key For a resistor, V and I are **directly proportional**: the graph of V against I is a straight line through the origin.

!def A component like this is **ohmic**. The slope of its graph is the resistance.""",
   ex=[("A current of 2 A flows through a 5 Ω resistor. Calculate the voltage.", ["V = IR", "V = 2 × 5", "V = 10 V"],
        loop_circuit([comp("ammeter", "2 A"), comp("resistor", "5 Ω", voltmeter="V")]))],
   refs=[("Ohm's Law", "Finding Voltage"), ("Ohm's Law", "Finding Current"), ("Ohm's Law", "Finding Resistance"), ("Ohm's Law", "Resistance from a Graph")], sims=["vilab"]),
 S("Non-ohmic components", """- **Filament lamp**: its resistance goes up as it gets hotter, so the graph curves.
- **Diode** and **LED**: current only flows one way, and only above a small voltage. An LED gives out light. It needs a resistor in series to protect it.""",
   refs=[("Ohm's Law", "Ohmic and Non-ohmic")], sims=["vilab"]),
]),
("Electricity", "Electronics", [
 S("Input devices", """!key **Thermistor**: **T**emperature **U**p, **R**esistance **D**own.
!key **LDR**: **L**ight **U**p, **R**esistance **D**own.

!def A **solar cell** changes light energy into electrical energy.""",
   refs=[("Electronics", "Input Devices and Transistors")], sims=["sensor"]),
 S("Transistor switching circuits", """!def A **transistor** is an electronic switch. It switches on when the voltage across its input reaches about **0.7 V**.

!key Two resistors in series share the supply voltage. The bigger resistance gets the bigger share.

The transistor watches the **bottom** one.

!def A **relay** lets a low-voltage circuit switch a high-voltage circuit.""",
   ex=[("This LED comes on when it is dark. Explain how.", ["**(a) Key principle:** in a series circuit the larger resistance has the larger share of the voltage.", "**(b) Link it to the question:** darker → LDR resistance goes up", "so the voltage across the LDR goes up", "at 0.7 V the transistor switches on", "so the LED lights"],
        divider("resistor", "R", "ldr", "LDR", supply_label="6 V", transistor="npn"))],
   warn=["Explain the whole chain: resistance, then voltage, then transistor, then output."],
   refs=[("Electronics", "Switching Circuits")], sims=["sensor"]),
]),
("Electricity", "Electrical Power", [
 S("Power and energy", """!def **Power** is the energy transferred each second, in watts (W).

$P = \\frac{E}{t}$""",
   ex=[("A heater uses 90 000 J in 60 s. Calculate its power.", ["P = E/t", "P = 90 000 ÷ 60", "P = 1500 W"], None)],
   refs=[("Electrical Power", "Power = Energy ÷ Time"), ("Electrical Power", "Energy Used"), ("Electrical Power", "Energy Changes")], sims=["power"]),
 S("Power, current and voltage", """$P = I V$""",
   ex=[("A kettle takes 10 A from a 230 V supply. Calculate its power.", ["P = IV", "P = 10 × 230", "P = 2300 W"], None)],
   refs=[("Electrical Power", "Power = Current × Voltage"), ("Electrical Power", "Current from Power")]),
]),
# ================================================================ Gases and Heat
("Gases and Heat", "Pressure", [
 S("Pressure", """!def **Pressure** is the force on each square metre.

$P = \\frac{F}{A}$

Unit: pascal (Pa). 1 Pa = 1 N/m². On level ground the force is usually the weight, $w = m g$

1 m² = 10 000 cm².""",
   ex=[("A person weighs 790 N. Their feet cover 0.042 m². Calculate the pressure.", ["P = F/A", "P = 790 ÷ 0.042", "P = 18 800 Pa"], None)],
   warn=["Use weight (N), not mass (kg)."], refs=[("Pressure", "*")], sims=["pressure"]),
]),
("Gases and Heat", "Gases", [
 S("The kinetic model", """!key A gas is made of a **large number** of **small particles** that move **randomly** at **high speed**, and **collide** with each other and the walls.

!def **Temperature**: the average kinetic energy of the particles.
!def **Pressure**: the force of the particles hitting the walls.
!def **Volume**: the volume of the container.

Atmospheric pressure is about 101 000 Pa at sea level. It gets smaller higher up.""",
   refs=[("Gases", "Kinetic Model")], sims=["gas"]),
 S("Kelvin and the gas laws", """Kelvin temperature = Celsius + 273. 

!def **Absolute zero** is 0 K (−273 °C).

For a fixed mass of gas:

!key Constant volume: pressure ∝ temperature (in K)
!key Constant pressure: volume ∝ temperature (in K)
!key Constant temperature: pressure × volume stays the same""",
   ex=[("At 300 K the pressure is 120 kPa; at 400 K it is 160 kPa (same volume). Find it at 500 K.", ["P/T = 120 ÷ 300 = 0.4", "also 160 ÷ 400 = 0.4, so it is constant", "P = 0.4 × 500 = 200 kPa"], None)],
   warn=["'Use all the data' means check the pattern with every pair of values."],
   refs=[("Gases", "Celsius and Kelvin"), ("Gases", "Gas Laws"), ("Gases", "Using All the Data: Temperature"), ("Gases", "Using All the Data: Volume")], sims=["gas"]),
]),
("Gases and Heat", "Heat", [
 S("Moving heat", """!def **Heat** is energy (joules).
!def **Temperature** is how hot something is (°C).

!key Heat flows from hot to cold.

!def **Conduction**: passed particle to particle, mainly in solids.
!def **Convection**: warm liquid or gas rises and cool sinks.
!def **Radiation**: a wave; needs no particles. Matt black absorbs and gives out most.""",
   refs=[("Heat", "Heat and Energy Transfer")]),
 S("Specific heat capacity and changes of state", """!def The **specific heat capacity** (c) is the energy to warm 1 kg by 1 °C.

E = cmΔT

!key While something melts or boils its temperature does **not** change.

(This equation is not on the S3 relationships sheet; you will meet it again in National 5.)""",
   ex=[("Calculate the energy to warm 2 kg of water by 10 °C. c = 4180 J/kg °C.", ["E = cmΔT", "E = 4180 × 2 × 10", "E = 83 600 J"], None)],
   refs=[("Heat", "Specific Heat Capacity")], tools=["heating"]),
]),
# ================================================================ Space
("Space", "The Universe", [
 S("The Big Bang", """!def A **planet** orbits a star.
!def A **galaxy** is a huge group of stars.
!def The **Universe** is everything.

!def The **Big Bang theory**: the Universe began very hot and dense and has been expanding ever since. It is about **13.8 billion years** old.

Evidence:

- **Red shift**: distant galaxies are moving away from us.
- **Cosmic microwave background radiation**: left-over heat from the early Universe.""",
   refs=[("The Universe", "*")], sims=["expansion"]),
]),
("Space", "Light Years", [
 S("Measuring huge distances", """!def A **light year** is the **distance** light travels in one year.

distance = 300 000 000 m/s × (365 × 24 × 60 × 60) s = 9.46 × 10^15 m""",
   ex=[("A star is 4.2 light years away. How long has its light been travelling?", ["A light year is the distance light goes in a year", "so the light left 4.2 years ago"], None)],
   warn=["A light year is a distance, not a time."], refs=[("Light Years", "*")], sims=["lightyear"]),
]),
("Space", "Space Travel", [
 S("Rockets and long journeys", """!key **Newton's third law**: if A pushes B, B pushes A back with an equal force.

A rocket pushes gas down; the gas pushes the rocket up.

Difficulties: fuel, food, water and air; radiation; weak muscles and bones; very long times and slow communication.

Ways to travel far: **ion engines** (small push for a long time) and **gravity slingshots** round planets.""",
   refs=[("Space Travel", "*")], sims=["rocket"]),
]),
# ================================================================ Skills
("Skills", "Scatter Graphs", [
 S("Plotting a scatter graph", """!def A **scatter graph** shows each pair of results as one point, to look for a pattern.

!key The quantity you **change** goes on the x axis. The quantity you **measure** goes on the y axis.

1. Label both axes with the quantity and its unit.
2. Choose scales that go up in equal steps and fill most of the paper.
3. Plot each pair of results as a small cross.""",
   ex=[("Plot the result: current 0.6 A, voltage 6 V.", ["Go along the current axis to 0.6 A", "Go up until you are level with 6 V", "Draw a small cross there"],
        chart("Current (A)", "Voltage (V)", 0.2, 5, 2, 6, points=[(0.6, 6)]))],
   warn=["Check what one small square is worth on each axis before you plot."],
   refs=[("Scatter Graphs", "Plotting Points"), ("Scatter Graphs", "Reading a Point"), ("Scatter Graphs", "Graph Rules")]),
 S("Line of best fit", """!def A **line of best fit** is one line that follows the pattern of all the points.

!key A straight line through the origin shows the quantities are **directly proportional**.

- Use a ruler. Do not join the dots.
- Have about as many points above the line as below it.
- A point far from the pattern should be checked and repeated.""",
   ex=[("Draw a line of best fit for these results.", ["Look for the pattern: a straight line from the origin", "Rule one line with points evenly above and below it"],
        chart("Time (s)", "Distance (m)", 2, 5, 4, 6, points=[(2, 4.8), (4, 7.2), (6, 12), (8, 16.8), (10, 19.2)], line=(2, 0)))],
   refs=[("Scatter Graphs", "Line of Best Fit"), ("Scatter Graphs", "Spotting an Odd Result")]),
]),
("Skills", "Gradients", [
 S("Calculating a gradient", """!def The **gradient** of a line is how steep it is.

!key gradient = change in y ÷ change in x, so $m = \\frac{y_2 - y_1}{x_2 - x_1}$

1. Pick two points **on the line**, far apart.
2. Work out the change in y and the change in x.
3. Divide, and give the unit (y unit per x unit).""",
   ex=[("Calculate the gradient using the two marked points.", ["points (0.2, 2) and (0.8, 8)", "gradient = (8 − 2) ÷ (0.8 − 0.2)", "gradient = 6 ÷ 0.6 = 10 Ω"],
        chart("Current (A)", "Voltage (V)", 0.2, 5, 2, 6, line=(10, 0), marks=[(0.2, 2), (0.8, 8)]))],
   warn=["Use points on the line, not data points that are off it.", "Read the numbers from the axes; do not count squares."],
   refs=[("Gradients", "Gradient from Two Points"), ("Gradients", "Gradient from a Graph"), ("Gradients", "Gradient of a Best-Fit Line"), ("Gradients", "Line Not Through the Origin")]),
 S("What the gradient tells you", """!key The gradient of a **voltage–current** graph is the resistance.
!key The gradient of a **distance–time** graph is the speed.
!key The gradient of a **speed–time** graph is the acceleration.
!key The gradient of a **weight–mass** graph is the gravitational field strength.""",
   refs=[("Gradients", "What the Gradient Means")]),
]),
("Skills", "Using Relationships", [
 S("The four steps", """1. List what you know and what you want, with units.
2. Write the equation exactly as on the relationships sheet.
3. Put the numbers in.
4. Rearrange, solve, and give the unit.""",
   ex=[("The frequency is 4 Hz and the speed is 2 m/s. Find the wavelength.", ["v = 2 m/s, f = 4 Hz, λ = ?", "v = fλ", "2 = 4 × λ", "λ = 2 ÷ 4 = 0.5 m"], None)],
   refs=[("Rearranging Equations", "*")]),
]),
]


def build(topics, save_svg):
    by_name = {t["name"]: t for t in topics}
    out, covered = [], set()
    for unit, title, sections in LESSONS:
        built = []
        for s in sections:
            refs = []
            for name, skill in s["refs"]:
                t = by_name[name]
                for l in t["levels"]:
                    if skill in ("*", l["name"]):
                        refs.append([t["id"], l["name"]])
                        covered.add((name, l["name"]))
                if skill != "*" and not any(l["name"] == skill for l in t["levels"]):
                    raise RuntimeError(f"{title}: no skill {skill!r} in {name}")
            examples = []
            for question, lines, svg in s["ex"]:
                picture = ""
                if svg:
                    p = save_svg(svg)
                    picture = f'<img src="{p["src"]}" width="{p["w"]}" height="{p["h"]}" alt="Diagram for this example">'
                examples.append({"intro": f"<p>{inline(question)}</p>{picture}", "lines": [f"<p>{inline(x)}</p>" for x in lines]})
            built.append({"title": s["title"], "teach": md(s["teach"]), "examples": examples, "warnings": [inline(w) for w in s["warn"]],
                          "refs": refs, "sims": list(s["sims"]),
                          "tools": [{"src": f"widgets/{n}.html", "name": TOOL_NAMES[n][0], "h": TOOL_NAMES[n][1]} for n in s["tools"]]})
        out.append({"id": re_slug(unit, title), "title": title, "unit": unit, "sections": built})
    missing = [(t["name"], l["name"]) for t in topics for l in t["levels"] if (t["name"], l["name"]) not in covered]
    if missing:
        raise RuntimeError(f"skills with no lesson: {missing}")
    return out


def re_slug(*bits):
    import re
    return re.sub(r"[^a-z0-9]+", "-", " ".join(bits).lower()).strip("-")
