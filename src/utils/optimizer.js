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
