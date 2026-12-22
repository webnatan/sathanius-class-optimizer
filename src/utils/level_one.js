/* Level 1 numbers for a finished character: hit points, proficiency bonus and
   saving throws. Species traits aren't part of the calculator, so they aren't
   counted (a Dwarf has 1 more hit point, for example). */
import { BACKGROUNDS } from "../data_backgrounds.js";
import { findClass } from "../data_classes.js";
import { STAT_KEYS } from "./ability_rules.js";
import { modifier } from "./optimizer.js";

const PROFICIENCY_BONUS = 2;

/* Background feats that raise the hit point maximum, and by how much at level 1. */
const FEAT_HIT_POINTS = { Tough: 2 };

/* 3 -> "+3", -1 -> "−1", 0 -> "+0" */
export const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);

/* `final` holds the scores after background bonuses. */
export function levelOne(character, final) {
  const { hitDie, saves } = findClass(character.className);
  const con = modifier(final.CON);
  const feat = BACKGROUNDS[character.background]?.feat;
  const featHp = FEAT_HIT_POINTS[feat] || 0;
  return {
    hitDie,
    hitPoints: Math.max(1, hitDie + con) + featHp,
    // How the hit points add up, e.g. "10 from the class, +3 Constitution".
    hitPointParts: [
      `${hitDie} from the class`,
      `${signed(con)} Constitution`,
      featHp && `${signed(featHp)} ${feat}`,
    ].filter(Boolean).join(", "),
    proficiency: PROFICIENCY_BONUS,
    saves: Object.fromEntries(
      STAT_KEYS.map((s) => {
        const proficient = saves.includes(s);
        return [s, { proficient, bonus: modifier(final[s]) + (proficient ? PROFICIENCY_BONUS : 0) }];
      })
    ),
  };
}
