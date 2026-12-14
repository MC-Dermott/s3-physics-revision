/* Answer checking. Pure functions, shared by the site and by tests/test_site.js. */
(function (root) {
  const clean = s => String(s).trim().toLowerCase().replace(/[−–]/g, "-").replace(/\s+/g, " ");

  /* "1 500 m/s", "9.46 x 10^15 m", "0.5Ω", "3,920 N", "120 kPa" -> the number typed (units are not marked). */
  function typed(s) {
    let t = clean(s).replace(/,/g, "").replace(/(\d) (?=\d{3}(\D|$))/g, "$1");
    const m = t.match(/^(-?\d*\.?\d+)\s*(?:(?:x|×|\*)\s*10\s*\^?\s*(-?\d+)|e(-?\d+))?(.*)$/);
    if (!m) return null;
    const unit = m[4].trim();
    // what follows the number must look like a unit, not more numbers or working
    if (unit && !/^(°\s?c|°|%|[a-zΩω]+(\s?\/\s?[a-z°]+)?(\s?\^?[-]?[23²³])?(\s[a-z]+)?)$/.test(unit)) return null;
    const power = m[2] !== undefined ? +m[2] : m[3] !== undefined ? +m[3] : 0;
    return {value: parseFloat(m[1]) * Math.pow(10, power), mantissa: m[1]};
  }
  const number = s => { const t = typed(s); return t ? t.value : null; };

  /* Right if within 0.6 %, or if it is the answer correctly rounded to the (2 or more) figures typed. */
  function close(t, expected, exact) {
    const u = t.value;
    if (expected === 0) return Math.abs(u) < 1e-9;
    if (Math.abs(u - expected) <= Math.abs(expected) * 1e-9) return true;
    if (exact) return false;
    if (Number.isInteger(expected) && Math.abs(expected) < 1000) return false;
    if (Math.abs(u - expected) <= Math.abs(expected) * 0.006) return true;
    const figures = t.mantissa.replace(/[-.]/g, "").replace(/^0+/, "").length;
    return figures >= 2 && Math.abs(Number(expected.toPrecision(figures)) - u) <= Math.abs(expected) * 1e-9;
  }

  /* opts: {exact, tol} */
  function isCorrect(user, expected, opts = {}) {
    if (String(user).trim() === "") return false;
    if (typeof expected === "number") {
      const t = typed(user);
      if (!t) return false;
      if (typeof opts.tol === "number") return Math.abs(t.value - expected) <= opts.tol + 1e-9;
      return close(t, expected, opts.exact);
    }
    return clean(user) === clean(expected);
  }

  /* The common error matching a pupil's answer, if any. */
  function mistake(user, part) {
    for (const w of part.wrong || []) {
      if (typeof w.v === "number") {
        const u = number(user);
        if (u !== null && Math.abs(u - w.v) <= Math.abs(w.v) * 0.005 + 1e-12) return w;
      } else if (clean(user) === clean(w.v)) return w;
    }
    return null;
  }

  /* Pupils pick the unit from this list. A picked answer arrives as "number<SEP>unit". */
  const SEP = "\u001f";
  const UNITS = ["m", "cm", "km", "m²", "s", "m/s", "km/h", "m/s²", "kg", "g", "N", "N/kg", "Pa", "kPa",
    "J", "kJ", "W", "kW", "Hz", "waves", "C", "A", "V", "Ω", "°", "°C", "K"];
  const SIZE = {m: ["length", 1], cm: ["length", .01], km: ["length", 1000], Pa: ["pressure", 1], kPa: ["pressure", 1000],
    J: ["energy", 1], kJ: ["energy", 1000], W: ["power", 1], kW: ["power", 1000], kg: ["mass", 1], g: ["mass", .001]};

  /* Right only with the right number AND unit. note says what is wrong with the unit. */
  function mark(user, part, opts) {
    const picked = String(user).includes(SEP);
    const [num, unit] = String(user).split(SEP);
    const r = markValue(num, part, opts);
    if (!picked || !part.unit || unit === part.unit) return r;
    const from = SIZE[unit], to = SIZE[part.unit], v = number(num);
    let note;
    if (!unit) note = "Choose a unit from the list.";
    else if (from && to && from[0] === to[0] && v !== null && markValue(String(Number((v * from[1] / to[1]).toPrecision(12))), part, opts).ok)
      return {ok: false, mistake: null, note: `That is the right size in ${unit}, but give your answer in ${part.unit}.`};
    else note = r.ok ? "Your number is right, but check the unit." : "Check your unit too.";
    return {ok: false, mistake: r.mistake, note};
  }

  /* Marking of the number or words: a listed common error is never accepted just for being close. */
  function markValue(user, part, opts) {
    const w = mistake(user, part);
    const u = number(user);
    const exactHit = typeof part.a === "number" && u !== null && Math.abs(u - part.a) <= Math.abs(part.a) * 1e-9;
    if (typeof part.tol === "number") opts = Object.assign({}, opts, {tol: part.tol});
    const ok = isCorrect(user, part.a, opts) && (!w || exactHit);
    return {ok, mistake: ok || !w ? null : w.m};
  }

  const api = {isCorrect, mistake, mark, number, UNITS, SEP};
  if (typeof module !== "undefined") module.exports = api; else root.CHECK = api;
})(this);
