const species = (f, charge = 0) => ({ f, charge });

export const OXIDATION_QUESTIONS = [
  { formula: species("NO2"), target: "central N atom in NO₂", value: 4 },
  { formula: species("N2O"), target: "average oxidation number of N in N₂O", value: 1 },
  { formula: species("NO3", -1), target: "N in NO₃⁻", value: 5 },
  { formula: species("NH4", 1), target: "N in NH₄⁺", value: -3 },
  { formula: species("S2O3", -2), target: "average oxidation number of S in S₂O₃²⁻", value: 2 },
  { formula: species("S2O3", -2), target: "central S atom in S₂O₃²⁻", value: 5 },
  { formula: species("S2O3", -2), target: "terminal S atom in S₂O₃²⁻", value: -1 },
  { formula: species("H2O2"), target: "O in H₂O₂", value: -1 },
  { formula: species("MnO4", -1), target: "Mn in MnO₄⁻", value: 7 },
  { formula: species("ClO3", -1), target: "Cl in ClO₃⁻", value: 5 },
  { formula: species("Cr2O7", -2), target: "Cr in Cr₂O₇²⁻", value: 6 },
  { formula: species("CO3", -2), target: "C in CO₃²⁻", value: 4 },
  { formula: species("H3PO4"), target: "P in H₃PO₄", value: 5 },
  { formula: species("NH4NO3"), target: "N in the ammonium part of NH₄NO₃", value: -3 },
  { formula: species("NH4NO3"), target: "N in the nitrate part of NH₄NO₃", value: 5 }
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
    r("chlorate-iodine", [species("ClO3", -1), species("I2"), species("H2O")], [species("IO3", -1), species("H", 1), species("Cl", -1)], [5, 3, 9, 6, 18, 5], 30),
    r("permanganate-oxalic", [species("MnO4", -1), species("H2C2O4"), species("H", 1)], [species("Mn", 2), species("CO2"), species("H2O")], [2, 5, 16, 2, 10, 8], 10),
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
  if (!raw) return { ok: false, msg: "Enter the coefficients." };
  const tokens = raw.split(/[,\s،;]+/).filter(Boolean);
  const count = reaction.reactants.length + reaction.products.length;
  if (tokens.length !== count) {
    return { ok: false, msg: "Enter " + count + " coefficients, from left to right." };
  }

  const values = tokens.map(token => /^\d+$/.test(token) ? Number(token) : NaN);
  if (values.some(value => !Number.isSafeInteger(value) || value <= 0)) {
    return { ok: false, msg: "Each coefficient must be a positive whole number." };
  }
  if (!isReactionBalanced(reaction, values)) {
    return { ok: false, msg: "Those coefficients do not balance every atom and the total charge." };
  }

  const reduced = primitive(values);
  if (reduced.some((value, index) => value !== reaction.coefficients[index])) {
    return { ok: false, msg: "The equation is balanced, but use its smallest whole-number ratio." };
  }
  return { ok: true };
};

const parseNumber = input => {
  const value = asciiDigits(input).trim().replace(/[−–—]/g, "-");
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const signed = value => value > 0 ? "+" + value : value < 0 ? "−" + Math.abs(value) : "0";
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
    coefficients ? '<span class="reaction-coeff">' + coefficients[index] + '</span>' : "";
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
  badge: "Oxidation number",
  prompt: "Find the oxidation number of <b>" + item.target + "</b> in:<div class=\"big\">" + formatSpecies(item.formula) + "</div>",
  fields: [field("value", "Oxidation number", "e.g. +4 or −1")],
  check: values => {
    const value = parseNumber(values.value);
    if (value === null) return { value: { ok: false, msg: "Enter a signed number." } };
    return { value: Math.abs(value - item.value) < 1e-9
      ? { ok: true }
      : { ok: false, msg: "The oxidation number is incorrect." } };
  },
  answer: signed(item.value)
});

const balancingQuestion = (item, type) => ({
  badge: type === "balance" ? "General balancing" :
    type === "half" ? "Half-reaction balancing" : "Redox balancing",
  prompt: "Balance the " + (type === "half" ? "half-reaction" : "reaction") +
    " using the smallest whole-number coefficients:<div class=\"big\">" +
    equationHtml(item) + "</div><p class=\"reaction-hint\">Enter every coefficient in order: reactants first, then products. Include 1.</p>",
  fields: [field("coeffs", "Coefficients (left to right)", "e.g. 2 1 2")],
  check: values => ({ coeffs: checkCoefficients(values.coeffs, item) }),
  answer: equationHtml(item, true),
  note: "The coefficients shown are in the same left-to-right order as the question."
});

const electronQuestion = item => ({
  badge: "Electron transfer",
  prompt: "For 1 mol of reaction as written with its smallest whole-number coefficients, how many moles of electrons are transferred?<div class=\"big\">" +
    equationHtml(item, true) + "</div>",
  fields: [field("value", "Moles of electrons", "e.g. 10")],
  check: values => {
    const value = parseNumber(values.value);
    if (value === null) return { value: { ok: false, msg: "Enter a number." } };
    return { value: Math.abs(value - item.electronCount) < 1e-9
      ? { ok: true }
      : { ok: false, msg: "The number of transferred electrons is incorrect." } };
  },
  answer: item.electronCount + " mol e⁻"
});

export const buildRedoxBag = (mode, config = {}) => {
  const bag = [];
  if (mode === "oxidation") {
    OXIDATION_QUESTIONS.forEach(item => bag.push({ k: "redox", type: "oxidation", item }));
    REACTION_BANK.redox.forEach(item => bag.push({ k: "redox", type: "redox", item }));
    REACTION_BANK.half.forEach(item => bag.push({ k: "redox", type: "half", item }));
    REACTION_BANK.redox.forEach(item => bag.push({ k: "redox", type: "electrons", item }));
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
