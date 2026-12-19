const species = (f, charge = 0) => ({ f, charge });

export const OXIDATION_QUESTIONS = [
  { formula: species("NO2"), target: "اتم مرکزی N در NO₂", value: 4 },
  { formula: species("N2O"), target: "عدد اکسایش میانگین N در N₂O", value: 1 },
  { formula: species("NO3", -1), target: "N در یون NO₃⁻", value: 5 },
  { formula: species("NH4", 1), target: "N در یون NH₄⁺", value: -3 },
  { formula: species("S2O3", -2), target: "عدد اکسایش میانگین S در یون S₂O₃²⁻", value: 2 },
  { formula: species("S2O3", -2), target: "اتم مرکزی S در یون S₂O₃²⁻", value: 5 },
  { formula: species("S2O3", -2), target: "اتم انتهایی S در یون S₂O₃²⁻", value: -1 },
  { formula: species("H2O2"), target: "O در H₂O₂", value: -1 },
  { formula: species("MnO4", -1), target: "Mn در یون MnO₄⁻", value: 7 },
  { formula: species("ClO3", -1), target: "Cl در یون ClO₃⁻", value: 5 },
  { formula: species("Cr2O7", -2), target: "Cr در یون Cr₂O₇²⁻", value: 6 },
  { formula: species("CO3", -2), target: "C در یون CO₃²⁻", value: 4 },
  { formula: species("H3PO4"), target: "P در H₃PO₄", value: 5 },
  { formula: species("NH4NO3"), target: "N در بخش آمونیوم NH₄NO₃", value: -3 },
  { formula: species("NH4NO3"), target: "N در بخش نیترات NH₄NO₃", value: 5 }
];

const r = (id, reactants, products, coefficients, electronCount = null) => ({
  id, reactants, products, coefficients, electronCount
});

export const REACTION_BANK = {
  ordinary: [
    r("water", [species("H2"), species("O2")], [species("H2O")], [2, 1, 2]),
    r("iron-oxide", [species("Fe"), species("O2")], [species("Fe2O3")], [4, 3, 2]),
    r("aluminum-acid", [species("Al"), species("HCl")], [species("AlCl3"), species("H2")], [2, 6, 2, 3]),
    r("propane-combustion", [species("C3H8"), species("O2")], [species("CO2"), species("H2O")], [1, 5, 3, 4]),
    r("phosphate", [species("Na3PO4"), species("MgCl2")], [species("Mg3(PO4)2"), species("NaCl")], [2, 3, 1, 6]),
    r("potassium-chlorate", [species("KClO3")], [species("KCl"), species("O2")], [2, 2, 3]),
    r("ammonia-oxidation", [species("NH3"), species("O2")], [species("NO"), species("H2O")], [4, 5, 4, 6]),
    r("phosphorus-oxide", [species("P4"), species("O2")], [species("P2O5")], [1, 5, 2]),
    r("calcium-phosphate", [species("Ca(OH)2"), species("H3PO4")], [species("Ca3(PO4)2"), species("H2O")], [3, 2, 1, 6])
  ],
  redox: [
    r("chlorate-iodine", [species("ClO3", -1), species("I2"), species("H2O")], [species("IO3", -1), species("H", 1), species("Cl", -1)], [5, 3, 3, 6, 6, 5], 30),
    r("permanganate-oxalic", [species("MnO4", -1), species("H2C2O4"), species("H", 1)], [species("Mn", 2), species("CO2"), species("H2O")], [2, 5, 6, 2, 10, 8], 10),
    r("zinc-copper", [species("Zn"), species("Cu", 2)], [species("Zn", 2), species("Cu")], [1, 1, 1, 1], 2),
    r("iron-cerium", [species("Fe", 2), species("Ce", 4)], [species("Fe", 3), species("Ce", 3)], [1, 1, 1, 1], 1)
  ],
  half: [
    r("antimony-oxide", [species("Sb"), species("H2O")], [species("Sb2O3"), species("H", 1), species("e", -1)], [2, 3, 1, 6, 6]),
    r("permanganate-half", [species("MnO4", -1), species("H", 1), species("e", -1)], [species("Mn", 2), species("H2O")], [1, 8, 5, 1, 4]),
    r("dichromate-half", [species("Cr2O7", -2), species("H", 1), species("e", -1)], [species("Cr", 3), species("H2O")], [1, 14, 6, 2, 7]),
    r("chlorate-half", [species("ClO3", -1), species("H", 1), species("e", -1)], [species("Cl", -1), species("H2O")], [1, 6, 6, 1, 3])
  ]
};

const digitMap = "۰۱۲۳۴۵۶۷۸۹";
const arabicDigitMap = "٠١٢٣٤٥٦٧٨٩";
const asciiDigits = value => String(value)
  .replace(/[۰-۹]/g, digit => String(digitMap.indexOf(digit)))
  .replace(/[٠-٩]/g, digit => String(arabicDigitMap.indexOf(digit)));

const parseFormula = formula => {
  if (formula === "e") return {};
  const source = String(formula);
  let index = 0;

  const readCount = () => {
    const match = source.slice(index).match(/^\d+/);
    if (!match) return 1;
    index += match[0].length;
    return Number(match[0]);
  };

  const parseGroup = () => {
    const counts = {};
    while (index < source.length && source[index] !== ")") {
      if (source[index] === "(") {
        index++;
        const nested = parseGroup();
        if (source[index] !== ")") throw new Error("Unclosed formula group: " + formula);
        index++;
        const multiplier = readCount();
        for (const [element, count] of Object.entries(nested)) {
          counts[element] = (counts[element] || 0) + count * multiplier;
        }
        continue;
      }

      const match = source.slice(index).match(/^([A-Z][a-z]?)/);
      if (!match) throw new Error("Invalid formula: " + formula);
      const element = match[1];
      index += element.length;
      counts[element] = (counts[element] || 0) + readCount();
    }
    return counts;
  };

  const counts = parseGroup();
  if (index !== source.length) throw new Error("Invalid formula group: " + formula);
  return counts;
};

export const isReactionBalanced = (reaction, coefficients) => {
  const allSpecies = reaction.reactants.concat(reaction.products);
  if (!Array.isArray(coefficients) || coefficients.length !== allSpecies.length) return false;
  if (coefficients.some(value => !Number.isInteger(value) || value <= 0)) return false;

  const atomTotals = {};
  let chargeTotal = 0;
  let index = 0;

  for (const [side, direction] of [[reaction.reactants, 1], [reaction.products, -1]]) {
    for (const item of side) {
      const multiplier = coefficients[index++] * direction;
      for (const [element, count] of Object.entries(parseFormula(item.f))) {
        atomTotals[element] = (atomTotals[element] || 0) + multiplier * count;
      }
      chargeTotal += multiplier * item.charge;
    }
  }

  return Object.values(atomTotals).every(total => total === 0) && chargeTotal === 0;
};

const gcd = (a, b) => b ? gcd(b, a % b) : a;
const primitive = values => {
  const divisor = values.reduce((current, value) => gcd(current, value));
  return values.map(value => value / divisor);
};

const checkCoefficients = (input, reaction) => {
  const raw = asciiDigits(input).trim();
  if (!raw) return { ok: false, msg: "ضرایب را وارد نکرده‌ای." };
  const tokens = raw.split(/[,\s،;]+/).filter(Boolean);
  const count = reaction.reactants.length + reaction.products.length;
  if (tokens.length !== count) {
    return { ok: false, msg: "باید " + count + " ضریب را به‌ترتیب از چپ به راست وارد کنی." };
  }

  const values = tokens.map(token => /^\d+$/.test(token) ? Number(token) : NaN);
  if (values.some(value => !Number.isSafeInteger(value) || value <= 0)) {
    return { ok: false, msg: "همهٔ ضرایب باید عدد صحیح مثبت باشند." };
  }
  if (!isReactionBalanced(reaction, values)) {
    return { ok: false, msg: "تعداد اتم‌ها یا مجموع بارهای الکتریکی در دو طرف برابر نیست." };
  }

  const reduced = primitive(values);
  if (reduced.some((value, index) => value !== reaction.coefficients[index])) {
    return { ok: false, msg: "واکنش موازنه شده است، اما باید کوچک‌ترین نسبت ضرایب صحیح را وارد کنی." };
  }
  return { ok: true };
};

const parseNumber = input => {
  let value = asciiDigits(input).trim().replace(/[−–—]/g, "-");
  const trailingSign = value.match(/^(\d+(?:\.\d+)?|\.\d+)([+-])$/);
  if (trailingSign) value = trailingSign[2] + trailingSign[1];
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const toFa = value => String(value).replace(/\d/g, digit => digitMap[Number(digit)]);
const signed = value => value > 0 ? "+" + toFa(value) : value < 0 ? "−" + toFa(Math.abs(value)) : "۰";

const formatCharge = charge => {
  if (!charge) return "";
  const sign = charge > 0 ? "+" : "−";
  return "<sup>" + (Math.abs(charge) === 1 ? "" : Math.abs(charge)) + sign + "</sup>";
};
const formatSpecies = item => {
  const formula = item.f === "e" ? "e" : item.f.replace(/(\d+)/g, "<sub>$1</sub>");
  return '<span class="chem">' + formula + "</span>" + formatCharge(item.charge);
};
const sideHtml = (items, coefficients = null, blank = false) => items.map((item, index) => {
  const coefficient = blank ? '<span class="reaction-coeff">□</span>' :
    coefficients ? '<span class="reaction-coeff">' + toFa(coefficients[index]) + '</span>' : "";
  return '<span class="reaction-species">' + coefficient + formatSpecies(item) + "</span>";
}).join('<span class="reaction-plus">+</span>');
const equationHtml = (reaction, balanced = false) => {
  const leftCoefficients = reaction.coefficients.slice(0, reaction.reactants.length);
  const rightCoefficients = reaction.coefficients.slice(reaction.reactants.length);
  return '<div class="reaction-equation" dir="ltr">' +
    sideHtml(reaction.reactants, balanced ? leftCoefficients : null, !balanced) +
    '<span class="reaction-arrow">→</span>' +
    sideHtml(reaction.products, balanced ? rightCoefficients : null, !balanced) +
    "</div>";
};

const field = (id, label, placeholder) => ({
  id, label, ph: placeholder, dir: "ltr"
});

const oxidationQuestion = item => ({
  badge: "عدد اکسایش",
  prompt: "عدد اکسایش <b>" + item.target + "</b> را در ترکیب یا یون زیر پیدا کن:<div class=\"big\">" + formatSpecies(item.formula) + "</div>",
  fields: [field("value", "عدد اکسایش", "مثلاً ۴+ یا ۱−")],
  check: values => {
    const value = parseNumber(values.value);
    if (value === null) return { value: { ok: false, msg: "یک عدد علامت‌دار وارد کن." } };
    return { value: Math.abs(value - item.value) < 1e-9
      ? { ok: true }
      : { ok: false, msg: "عدد اکسایش واردشده درست نیست." } };
  },
  answer: signed(item.value)
});

const balancingQuestion = (item, type) => ({
  badge: type === "balance" ? "موازنهٔ معمولی" :
    type === "half" ? "موازنهٔ نیم‌واکنش" : "موازنهٔ اکسایش‌کاهش",
  prompt: (type === "half" ? "نیم‌واکنش زیر را" : "واکنش زیر را") +
    " با کوچک‌ترین ضرایب صحیح موازنه کن:<div class=\"big\">" +
    equationHtml(item) + "</div><p class=\"reaction-hint\">ضرایب همهٔ مواد را به‌ترتیب از چپ به راست وارد کن؛ ضریب ۱ را هم بنویس.</p>",
  fields: [field("coeffs", "ضرایب از چپ به راست", "مثلاً ۲ ۱ ۲")],
  check: values => ({ coeffs: checkCoefficients(values.coeffs, item) }),
  answer: equationHtml(item, true),
  note: "ضرایب پاسخ به همان ترتیبِ مواد در معادله نوشته شده‌اند."
});

const electronQuestion = item => ({
  badge: "مقدار الکترون مبادله‌شده",
  prompt: "برای پیشرفت واکنش به اندازهٔ ۱ مول، طبق معادلهٔ موازنه‌شدهٔ زیر چند مول الکترون مبادله می‌شود؟<div class=\"big\">" +
    equationHtml(item, true) + "</div>",
  fields: [field("value", "مول الکترون مبادله‌شده", "مثلاً ۱۰")],
  check: values => {
    const value = parseNumber(values.value);
    if (value === null) return { value: { ok: false, msg: "یک عدد وارد کن." } };
    return { value: Math.abs(value - item.electronCount) < 1e-9
      ? { ok: true }
      : { ok: false, msg: "مقدار مول الکترون مبادله‌شده درست نیست." } };
  },
  answer: toFa(item.electronCount) + " مول e⁻"
});

export const buildRedoxBag = (mode, config = {}) => {
  const bag = [];
  if (mode === "oxidation") {
    if (config.oxidationNumbers) OXIDATION_QUESTIONS.forEach(item => bag.push({ k: "redox", type: "oxidation", item }));
    if (config.redox) REACTION_BANK.redox.forEach(item => bag.push({ k: "redox", type: "redox", item }));
    if (config.half) REACTION_BANK.half.forEach(item => bag.push({ k: "redox", type: "half", item }));
    if (config.electrons) REACTION_BANK.redox.forEach(item => bag.push({ k: "redox", type: "electrons", item }));
  } else if (mode === "balancing") {
    REACTION_BANK.ordinary.forEach(item => bag.push({ k: "redox", type: "balance", item }));
    if (config.includeRedox) {
      REACTION_BANK.redox.forEach(item => bag.push({ k: "redox", type: "redox", item }));
      REACTION_BANK.half.forEach(item => bag.push({ k: "redox", type: "half", item }));
    }
  }
  return bag;
};

export const makeRedoxQuestion = descriptor => {
  if (descriptor.type === "oxidation") return oxidationQuestion(descriptor.item);
  if (descriptor.type === "electrons") return electronQuestion(descriptor.item);
  return balancingQuestion(descriptor.item, descriptor.type);
};
