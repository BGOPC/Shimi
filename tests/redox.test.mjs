import test from "node:test";
import assert from "node:assert/strict";
import {
  buildRedoxBag,
  isReactionBalanced,
  makeRedoxQuestion,
  OXIDATION_QUESTIONS,
  REACTION_BANK
} from "../src/redox.js";

test("every curated equation balances atoms and total charge", () => {
  for (const group of Object.values(REACTION_BANK)) {
    for (const reaction of group) {
      assert.equal(isReactionBalanced(reaction, reaction.coefficients), true, reaction.id);
      assert.equal(reaction.coefficients.reduce((g, value) => {
        const gcd = (a, b) => b ? gcd(b, a % b) : a;
        return gcd(g, value);
      }), 1, reaction.id + " should use the smallest integer ratio");
    }
  }
});

test("oxidation questions distinguish averages from individual sulfur atoms", () => {
  const thiosulfate = OXIDATION_QUESTIONS.filter(question => question.formula.f === "S2O3");
  assert.deepEqual(thiosulfate.map(question => question.value), [2, 5, -1]);
  assert.match(thiosulfate[0].target, /average/i);
  assert.match(thiosulfate[1].target, /central/i);
  assert.match(thiosulfate[2].target, /terminal/i);
  assert.ok(OXIDATION_QUESTIONS.some(question => question.target.includes("central N")));
});

test("oxidation-number input accepts signs and Unicode minus", () => {
  const question = makeRedoxQuestion({
    type: "oxidation",
    item: OXIDATION_QUESTIONS.find(item => item.target.includes("Mn in"))
  });
  assert.equal(question.check({ value: "+7" }).value.ok, true);
  assert.equal(question.check({ value: "۷" }).value.ok, true);
  assert.equal(question.check({ value: "−7" }).value.ok, false);
});

test("balancing input validates all coefficients and accepts common multiples", () => {
  const question = makeRedoxQuestion({
    type: "balance",
    item: REACTION_BANK.ordinary.find(item => item.id === "water")
  });
  assert.equal(question.check({ coeffs: "2 1 2" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "4, 2, 4" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "1 1 1" }).coeffs.ok, false);
  assert.equal(question.check({ coeffs: "2 1" }).coeffs.ok, false);
});

test("half-reaction balancing checks charge as well as atom counts", () => {
  const question = makeRedoxQuestion({
    type: "half",
    item: REACTION_BANK.half.find(item => item.id === "antimony-oxide")
  });
  assert.equal(question.check({ coeffs: "2 3 1 6 6" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "2 3 1 6 5" }).coeffs.ok, false);
});

test("electron-transfer questions state a reaction extent and check mole counts", () => {
  const reaction = REACTION_BANK.redox.find(item => item.id === "chlorate-iodine");
  const question = makeRedoxQuestion({ type: "electrons", item: reaction });
  assert.match(question.prompt, /1 mol of reaction/);
  assert.equal(question.check({ value: "30" }).value.ok, true);
  assert.equal(question.check({ value: "15" }).value.ok, false);
});

test("oxidation quiz includes all four requested question families", () => {
  const bag = buildRedoxBag("oxidation");
  assert.ok(bag.some(question => question.type === "oxidation"));
  assert.ok(bag.some(question => question.type === "redox"));
  assert.ok(bag.some(question => question.type === "half"));
  assert.ok(bag.some(question => question.type === "electrons"));
});

test("general balancing always includes ordinary equations and optionally redox", () => {
  const ordinaryOnly = buildRedoxBag("balancing", { includeRedox: false });
  const withRedox = buildRedoxBag("balancing", { includeRedox: true });
  assert.ok(ordinaryOnly.length > 0);
  assert.ok(ordinaryOnly.every(question => question.type === "balance"));
  assert.ok(withRedox.some(question => question.type === "redox"));
  assert.ok(withRedox.some(question => question.type === "half"));
});
