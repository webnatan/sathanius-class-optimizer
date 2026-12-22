/* Level 1 numbers for a finished character: hit points, proficiency bonus and
   saving throws. */
import { BACKGROUNDS } from "../data_backgrounds.js";
import { findClass } from "../data_classes.js";
import { speciesSheet } from "../data_species.js";
import { STAT_KEYS } from "./ability_rules.js";
import { modifier } from "./optimizer.js";

const PROFICIENCY_BONUS = 2;

/* Origin feats that raise the hit point maximum, and by how much at level 1. */
const FEAT_HIT_POINTS = { Tough: 2 };

/* 3 -> "+3", -1 -> "−1", 0 -> "+0" */
export const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);

/* `final` holds the scores after background bonuses. */
export function levelOne(character, final) {
  const { hitDie, saves } = findClass(character.className);
  const con = modifier(final.CON);
  const species = speciesSheet(character);
  // Feats from the background and from a Human's Versatile trait. A feat
  // only counts once, even if both give it.
  const feats = [...new Set([BACKGROUNDS[character.background]?.feat, species?.feat])];
  const extras = [
    ...feats.filter((f) => FEAT_HIT_POINTS[f]).map((f) => [FEAT_HIT_POINTS[f], f]),
    ...(species?.hitPoints ? [[species.hitPoints.bonus, species.hitPoints.from]] : []),
  ];
  return {
    hitDie,
    hitPoints: Math.max(1, hitDie + con) + extras.reduce((sum, [n]) => sum + n, 0),
    // How the hit points add up, e.g. "10 from the class, +3 Constitution".
    hitPointParts: [
      `${hitDie} from the class`,
      `${signed(con)} Constitution`,
      ...extras.map(([n, from]) => `${signed(n)} ${from}`),
    ].join(", "),
    proficiency: PROFICIENCY_BONUS,
    saves: Object.fromEntries(
      STAT_KEYS.map((s) => {
        const proficient = saves.includes(s);
        return [s, { proficient, bonus: modifier(final[s]) + (proficient ? PROFICIENCY_BONUS : 0) }];
      })
    ),
  };
}
