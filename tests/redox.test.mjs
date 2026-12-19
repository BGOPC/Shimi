import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("ion charges stay inside the isolated formula span like the ion quiz", () => {
  const reaction = REACTION_BANK.redox.find(item => item.id === "chlorate-iodine");
  const question = makeRedoxQuestion({ type: "redox", item: reaction });
  assert.ok(question.prompt.includes('<span class="chem">ClO<sub>3</sub><sup>−</sup></span>'));
  assert.ok(question.prompt.includes('<span class="chem">H<sup>+</sup></span>'));
  assert.equal(question.prompt.includes('</span><sup>'), false);
});

test("oxidation questions distinguish averages from individual atoms", () => {
  const thiosulfate = OXIDATION_QUESTIONS.filter(question => question.formula.f === "S2O3");
  assert.deepEqual(thiosulfate.map(question => question.value), [2, 5, -1]);
  assert.match(thiosulfate[0].target, /میانگین/);
  assert.match(thiosulfate[1].target, /مرکزی/);
  assert.match(thiosulfate[2].target, /انتهایی/);
  assert.ok(OXIDATION_QUESTIONS.some(question => question.target.includes("اتم مرکزی N")));
  assert.ok(OXIDATION_QUESTIONS.some(question => question.target.includes("بخش آمونیوم")));
  assert.ok(OXIDATION_QUESTIONS.some(question => question.target.includes("بخش نیترات")));
});

test("oxidation-number input accepts Persian digits and signs on either side", () => {
  const question = makeRedoxQuestion({
    type: "oxidation",
    item: OXIDATION_QUESTIONS.find(item => item.target.includes("Mn در"))
  });
  assert.equal(question.check({ value: "+7" }).value.ok, true);
  assert.equal(question.check({ value: "۷+" }).value.ok, true);
  assert.equal(question.check({ value: "۷" }).value.ok, true);
  assert.equal(question.check({ value: "−7" }).value.ok, false);
});

test("balancing input validates all coefficients and accepts common multiples", () => {
  const question = makeRedoxQuestion({
    type: "balance",
    item: REACTION_BANK.ordinary.find(item => item.id === "water")
  });
  assert.equal(question.check({ coeffs: "۲ ۱ ۲" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "4, 2, 4" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "1 1 1" }).coeffs.ok, false);
  assert.equal(question.check({ coeffs: "2 1" }).coeffs.ok, false);
});

test("half-reaction balancing checks charge as well as atom counts", () => {
  const question = makeRedoxQuestion({
    type: "half",
    item: REACTION_BANK.half.find(item => item.id === "antimony-oxide")
  });
  assert.equal(question.check({ coeffs: "۲ ۳ ۱ ۶ ۶" }).coeffs.ok, true);
  assert.equal(question.check({ coeffs: "۲ ۳ ۱ ۶ ۵" }).coeffs.ok, false);
});

test("electron-transfer questions state a reaction extent and check mole counts", () => {
  const reaction = REACTION_BANK.redox.find(item => item.id === "chlorate-iodine");
  const question = makeRedoxQuestion({ type: "electrons", item: reaction });
  assert.match(question.prompt, /۱ مول/);
  assert.equal(question.check({ value: "۳۰" }).value.ok, true);
  assert.equal(question.check({ value: "15" }).value.ok, false);
});

test("oxidation quiz type checkboxes independently include each selected family", () => {
  const keys = ["oxidationNumbers", "redox", "half", "electrons"];
  const expectedTypes = ["oxidation", "redox", "half", "electrons"];
  for (let i = 0; i < keys.length; i++) {
    const bag = buildRedoxBag("oxidation", { [keys[i]]: true });
    assert.ok(bag.length > 0);
    assert.ok(bag.every(question => question.type === expectedTypes[i]));
  }
  assert.equal(buildRedoxBag("oxidation", {}).length, 0);
});

test("general balancing always includes ordinary equations and optionally redox", () => {
  const ordinaryOnly = buildRedoxBag("balancing", { includeRedox: false });
  const withRedox = buildRedoxBag("balancing", { includeRedox: true });
  assert.ok(ordinaryOnly.length > 0);
  assert.ok(ordinaryOnly.every(question => question.type === "balance"));
  assert.ok(withRedox.some(question => question.type === "redox"));
  assert.ok(withRedox.some(question => question.type === "half"));
});

test("home screen exposes Persian redox controls and omits comprehensive quizzes", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["oxidationNumbers", "oxidationRedox", "oxidationHalf", "oxidationElectrons", "startOxidation", "startBalancing"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /نوع سؤال‌های آزمون اکسایش و کاهش/);
  assert.doesNotMatch(html, /startMixed|mixedOptions|startChemMixed|chemMixedParts|آزمون جامع شیمی آلی|کوییز جامع/);
});
