"""Sound, the electromagnetic spectrum, light and lenses, from the S3 waves notes."""
import random

from content.common import calc, mc, explain, bank, fmt
from content.rays import ray_block, ray_prism

R = random.choice

SOUND = bank(
    lambda: mc("How is sound produced?", "By something vibrating", ["By something glowing", "By an electric field", "By a magnet only"]),
    lambda: mc("What type of wave is sound?", "Longitudinal", ["Transverse", "Electromagnetic"], "The oscillations are parallel to the direction of travel of the wave."),
    lambda: mc("A sound gets louder. What has happened to the wave?", "Its amplitude is bigger", ["Its frequency is higher", "Its speed is greater", "Its wavelength is shorter"]),
    lambda: mc("A note gets higher in pitch. What has happened to the wave?", "Its frequency is higher", ["Its amplitude is bigger", "Its amplitude is smaller", "Its frequency is lower"]),
    lambda: mc("In which does sound travel fastest?", "Solids", ["Gases", "Liquids", "A vacuum"], "The particles are closest together in a solid."),
    lambda: mc("Why can sound not travel through space?", "There are no particles to vibrate", ["It is too cold", "There is no gravity", "Space is too big"]),
    lambda: mc("What is ultrasound?", "Sound with a frequency too high for people to hear", ["Very loud sound", "Sound with a frequency too low to hear", "Sound that travels at the speed of light"]),
    lambda: mc("What is infrasound?", "Sound with a frequency too low for people to hear", ["Very quiet sound", "Sound above 20 000 Hz", "Reflected sound"]),
    lambda: mc("What range of frequencies can a person hear?", "About 20 Hz to 20 000 Hz", ["0 Hz to 20 Hz", "20 000 Hz to 200 000 Hz", "1 Hz to 100 Hz"]),
)

NOISE = bank(
    lambda: mc("What unit is used to measure sound level?", "decibel (dB)", ["hertz (Hz)", "watt (W)", "metre (m)"]),
    lambda: mc("Above about what sound level can hearing be damaged?", "90 dB", ["20 dB", "40 dB", "60 dB"]),
    lambda: mc("Which is closest to the sound level of normal talking?", "60 dB", ["10 dB", "100 dB", "140 dB"]),
    lambda: mc("How do noise-cancelling headphones work?", "A microphone picks up noise and the headphones play the opposite wave to cancel it",
               ["They block the ears with foam only", "They make the music much louder", "They turn sound into light"]),
    lambda: mc("Which would NOT protect the hearing of a worker near loud machines?", "Standing closer to the machine", ["Wearing ear defenders", "Spending less time near the noise", "Moving further away"]),
    lambda: explain("A person measures the speed of sound by banging cymbals. A second person across a field starts a stopwatch when they see the bang and stops it when they hear it.\n\nExplain why using two microphones and an electronic timer is better.",
                    "The sound takes a very short time, so human reaction time causes a large error. Microphones start and stop the timer automatically.",
                    ["The time being measured is **very short**", "so **human reaction time** makes a big error", "the microphones start and stop the timer **automatically**"]),
)


def speed_of_sound():
    d = R([1.7, 3.4, 5.1, 6.8, 10.2])
    t = d / 340
    return calc(f"Two microphones are {fmt(d)} m apart. An electronic timer shows the sound takes {fmt(t)} s to travel between them.\n\nCalculate the speed of sound.", 340, "m/s",
                ["v = d/t", f"v = {fmt(d)} ÷ {fmt(t)}", "v = 340 m/s"],
                [(d * t, "Divide the distance by the time.")])


def thunder():
    t = R([2, 3, 4, 5, 6, 10])
    return calc(f"Thunder is heard {t} s after the lightning is seen. Sound travels at 340 m/s.\n\nHow far away is the lightning?", 340 * t, "m",
                ["v = d/t", f"340 = d ÷ {t}", f"d = 340 × {t} = {340 * t} m"],
                [(170 * t, "This is not an echo: the sound only travels one way, so do not halve."), (340 / t, "d = v × t, so multiply.")])


EM_ORDER = ["Radio", "Microwaves", "Infrared", "Visible light", "Ultraviolet", "X-rays", "Gamma rays"]


def em_order():
    kind = R(["long", "freq", "next", "speed"])
    if kind == "long":
        pick = random.sample(EM_ORDER, 4)
        best = min(pick, key=EM_ORDER.index)
        return mc("Which of these has the **longest** wavelength?", best, [p for p in pick if p != best], "Order: radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma. Radio has the longest wavelength.")
    if kind == "freq":
        pick = random.sample(EM_ORDER, 4)
        best = max(pick, key=EM_ORDER.index)
        return mc("Which of these has the **highest** frequency (and energy)?", best, [p for p in pick if p != best], "Frequency and energy go up from radio to gamma.")
    if kind == "next":
        i = random.randrange(0, 6)
        return mc(f"In order of increasing frequency, which comes straight after **{EM_ORDER[i].lower()}**?", EM_ORDER[i + 1],
                  random.sample([e for e in EM_ORDER if e != EM_ORDER[i + 1] and e != EM_ORDER[i]], 3))
    return mc("All electromagnetic waves in a vacuum travel at…", "300 000 000 m/s", ["340 m/s", "1500 m/s", "different speeds"], "This is the speed of light.")


def _use(wave, use, others=("Radio", "Microwaves", "Infrared", "Visible light", "Ultraviolet", "X-rays", "Gamma rays")):
    return lambda: mc(f"Which type of electromagnetic wave is used for: **{use}**?", wave, random.sample([o for o in others if o != wave], 3))


EM_USES = bank(
    _use("Radio", "broadcasting radio and TV"), _use("Microwaves", "mobile phone and satellite signals"), _use("Infrared", "thermal imaging cameras"),
    _use("Visible light", "laser eye surgery and seeing"), _use("Ultraviolet", "treating some skin conditions and sunbeds"), _use("X-rays", "looking for broken bones"),
    _use("Gamma rays", "sterilising medical instruments and treating cancer"),
    lambda: mc("Which detector is used for radio waves?", "An aerial", ["A Geiger–Müller tube", "Fluorescent paint", "Photographic film only"]),
    lambda: mc("Which detector is used for gamma rays?", "A Geiger–Müller tube and counter", ["An aerial", "A blackened thermometer", "A microphone"]),
    lambda: mc("Which detector can be used for infrared?", "A blackened thermometer", ["An aerial", "Fluorescent paint", "A microphone"]),
    lambda: mc("Which detector can be used for ultraviolet?", "Fluorescent paint", ["An aerial", "A blackened thermometer", "A Geiger–Müller tube"]),
    lambda: mc("Which is a hazard of too much ultraviolet?", "Skin cancer", ["Heating only", "Broken bones", "Loss of hearing"]),
    lambda: mc("Which of these is NOT an electromagnetic wave?", "Ultrasound", ["X-rays", "Microwaves", "Infrared"], "Ultrasound is a sound wave."),
)


def reflection_angle():
    a = R([15, 20, 25, 35, 40, 55, 60, 70])
    if random.random() < 0.5:
        return calc(f"A ray of light hits a plane mirror. The angle of incidence is {a}°.\n\nWhat is the angle of reflection?", a, "°",
                    ["Law of reflection: angle of incidence = angle of reflection.", f"angle of reflection = {a}°"],
                    [(90 - a, "Angles are measured from the normal, not from the mirror."), (2 * a, "The reflection angle equals the incidence angle.")])
    return calc(f"A ray of light makes an angle of {a}° with the **surface** of a plane mirror.\n\nWhat is the angle of reflection?", 90 - a, "°",
                ["Angles are measured from the normal.", f"angle of incidence = 90 − {a} = {90 - a}°", f"angle of reflection = {90 - a}°"],
                [(a, "That is the angle to the mirror. Measure from the normal: take it from 90°.")],
                [("What is the angle of incidence (from the normal)?", 90 - a, "°")])


LIGHT = bank(
    lambda: mc("What is the normal on a ray diagram?", "A line at 90° to the surface where the ray hits", ["The mirror itself", "The reflected ray", "A line along the surface"]),
    lambda: mc("Why can you see a reflection in a mirror but not in paper?", "The mirror is smooth, so parallel rays stay parallel", ["Paper absorbs all light", "Mirrors make their own light", "Paper is too thin"]),
    lambda: mc("Parallel rays hit a concave mirror. What happens?", "They converge to a focus", ["They spread out", "They pass through", "They stop"]),
    lambda: mc("Parallel rays hit a convex mirror. What happens?", "They spread out (diverge)", ["They converge to a focus", "They pass through", "They turn back along the same lines"]),
    lambda: mc("Light goes from air into glass at an angle. Which way does it bend?", "Towards the normal", ["Away from the normal", "It does not bend", "Back into the air"]),
    lambda: mc("Light goes from glass into air at an angle. Which way does it bend?", "Away from the normal", ["Towards the normal", "It does not bend"]),
    lambda: mc("Why does light change direction when it enters glass?", "Its speed changes", ["Its frequency changes", "It loses all its energy", "Glass pushes it"]),
    lambda: mc("Light enters a glass block at 0° to the normal. What happens?", "It slows down but does not change direction", ["It bends towards the normal", "It speeds up", "It reflects back completely"]),
    lambda: mc("When light enters glass and slows down, its wavelength…", "gets shorter", ["gets longer", "stays the same"], "The frequency stays the same, so the wavelength gets shorter."),
)

LENSES = bank(
    lambda: mc("Which lens makes parallel rays come together?", "Convex", ["Concave", "Plane"]),
    lambda: mc("Which lens makes parallel rays spread out?", "Concave", ["Convex", "Both"]),
    lambda: mc("What is the focal length of a convex lens?", "The distance from the lens to the point where parallel rays meet", ["The thickness of the lens", "The width of the lens", "The distance from the object to your eye"]),
    lambda: mc("A thicker convex lens has…", "a shorter focal length", ["a longer focal length", "the same focal length"], "A thicker lens bends light more."),
    lambda: mc("A long-sighted person can see clearly…", "far away objects", ["near objects", "nothing"]),
    lambda: mc("Which lens corrects long sight?", "Convex", ["Concave", "A flat glass block"]),
    lambda: mc("Which lens corrects short sight?", "Concave", ["Convex", "A flat glass block"]),
    lambda: mc("In a short-sighted eye, light from a distant object is focused…", "in front of the retina", ["behind the retina", "on the retina"]),
    lambda: mc("In a long-sighted eye, light from a near object would be focused…", "behind the retina", ["in front of the retina", "on the retina"]),
    lambda: explain("A pupil is short-sighted.\n\nExplain how glasses help the pupil to see distant objects clearly.",
                    "The eye focuses light from a distant object in front of the retina. A concave lens spreads the rays out a little before they reach the eye, so they focus on the retina.",
                    ["Without glasses the light is focused **in front of the retina**", "a **concave** lens is used", "it makes the rays **spread out (diverge)** before the eye", "so the light is focused **on the retina**"]),
)


def topics():
    return [
        ("Sound and Light", "Sound", {"Sound Facts": SOUND, "Noise and Hearing": NOISE, "Speed of Sound": speed_of_sound, "Thunder and Lightning": thunder}),
        ("Sound and Light", "Electromagnetic Spectrum", {"Order of the Spectrum": em_order, "Uses, Detectors and Hazards": EM_USES}),
        ("Sound and Light", "Reflection and Refraction", {"Law of Reflection": reflection_angle, "Mirrors and Refraction": LIGHT,
                                                    "Ray Through a Block": ray_block, "Ray Through a Prism": ray_prism}),
        ("Sound and Light", "Lenses and the Eye", {"Lenses and Eyesight": LENSES}),
    ]
