/* The calculator's math, shared by the optimizer page and the
   "How it works" page so its examples always match the real results. */
import { STAT_KEYS } from "./ability_rules.js";

/* 2024 rules: no ability score can start above 20, and a background's
   increases can't raise a score past it. */
export const SCORE_CAP = 20;

export function modifier(score) {
  return Math.floor((score - 10) / 2);
}

/* Every order of the given values: 720 for six scores. */
export function permutations(arr) {
  if (!Array.isArray(arr)) return [];
  if (arr.length <= 1) return [arr.slice()];
  const res = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of permutations(rest)) res.push([arr[i], ...p]);
  }
  return res;
}

/* Six scores in STR..CHA order as an object: { STR: 15, DEX: 14, ... }. */
export function toAssignment(scores) {
  return Object.fromEntries(STAT_KEYS.map((s, i) => [s, scores[i]]));
}

/* Adds background bonuses, e.g. { INT: 2, CON: 1 }, up to the cap. */
export function applyBonuses(assignment, bonuses = {}) {
  const out = { ...assignment };
  for (const s of STAT_KEYS) {
    if (bonuses[s]) out[s] = Math.min(SCORE_CAP, out[s] + bonuses[s]);
  }
  return out;
}

/* Sum of each score times its weight. */
export function weightedTotal(assignment, weights) {
  return STAT_KEYS.reduce((sum, s) => sum + assignment[s] * (weights[s] || 0), 0);
}

/* Tries every order in `orders` (from permutations()) and keeps the one with
   the highest weighted total after bonuses. On a tie the first one found wins.
   `assign` holds the scores before bonuses. */
export function bestAssignment(orders, weights, bonuses) {
  let best = { score: -Infinity, assign: null };
  for (const order of orders) {
    const assign = toAssignment(order);
    const score = weightedTotal(applyBonuses(assign, bonuses), weights);
    if (score > best.score) best = { score, assign };
  }
  return best;
}

/* Every way to fill the bonus slots from the allowed abilities, one ability per
   slot. `slots` is [2, 1] or [1, 1, 1]; equal slots are only tried in one order. */
function bonusPicks(slots, allowed, picked = []) {
  const i = picked.length;
  if (i === slots.length) return [picked];
  const sameAsLast = i > 0 && slots[i] === slots[i - 1];
  const from = sameAsLast ? allowed.indexOf(picked[i - 1]) + 1 : 0;
  return allowed
    .slice(from)
    .filter((s) => !picked.includes(s))
    .flatMap((s) => bonusPicks(slots, allowed, [...picked, s]));
}

/* Suggests which abilities get a background's bonuses. Modifiers come first,
   since they're what counts in play: the pick with the highest sum of
   modifier times weight wins, then the highest weighted total.
   Returns { choices, final }: the ability for each slot, and the scores after
   the bonuses. */
export function suggestBonuses(orders, weights, slots, allowed) {
  let best = null;
  for (const choices of bonusPicks(slots, allowed)) {
    const bonuses = Object.fromEntries(choices.map((s, i) => [s, slots[i]]));
    const { assign, score } = bestAssignment(orders, weights, bonuses);
    const final = applyBonuses(assign, bonuses);
    const modifiers = Object.fromEntries(STAT_KEYS.map((s) => [s, modifier(final[s])]));
    const value = weightedTotal(modifiers, weights);
    if (!best || value > best.value || (value === best.value && score > best.score)) {
      best = { choices, final, value, score };
    }
  }
  return best && { choices: best.choices, final: best.final };
}
