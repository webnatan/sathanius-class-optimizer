import { BACKGROUNDS } from "../data_backgrounds.js";
import { STAT_KEYS, STAT_LABELS } from "../utils/ability_rules.js";
import { levelOne, signed } from "../utils/level_one.js";
import { modifier } from "../utils/optimizer.js";

/* A large number in a box, with a note under it. */
function BigNumber({ label, value, note }) {
  return (
    <div className="rounded-lg border border-neutral-400 px-4 py-3">
      <dt className="text-xs uppercase tracking-wide text-neutral-600">{label}</dt>
      <dd>
        <span className="text-3xl font-semibold tabular-nums">{value}</span>
        <span className="block text-xs text-neutral-600">{note}</span>
      </dd>
    </div>
  );
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-neutral-600">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/* One-page character summary that only shows on paper (or in a PDF), always
   in dark ink on white. `base` holds the scores before background bonuses. */
export default function PrintSummary({ name, character, base, final }) {
  const bg = BACKGROUNDS[character.background];
  const level1 = levelOne(character, final);
  return (
    <article className="hidden print:block bg-white text-black text-base leading-normal">
      <header className="border-b-2 border-black pb-3">
        {/* Without a name, a line to write one on. */}
        <h1 className="font-display text-4xl font-semibold [overflow-wrap:anywhere]">
          {name || (
            <span className="block h-10 w-80 border-b border-neutral-500 font-sans text-xs font-normal text-neutral-600">
              Name
            </span>
          )}
        </h1>
        <p className="mt-2 text-lg">Level 1 {character.className}</p>
      </header>

      <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4">
        <Fact label="Subclass (level 3)">{character.subclass || "Not chosen"}</Fact>
        {character.style && <Fact label="Weapon focus">{character.style}</Fact>}
        <Fact label="Background">{character.background || "Not chosen"}</Fact>
        {bg && <Fact label="Background skills">{bg.skills.join(", ")}</Fact>}
        {bg && <Fact label="Background feat">{bg.feat}</Fact>}
      </dl>

      <dl className="mt-6 grid grid-cols-3 gap-4">
        <BigNumber label="Hit points" value={level1.hitPoints} note={level1.hitPointParts} />
        <BigNumber label="Hit point die" value={`d${level1.hitDie}`} note="One at level 1" />
        <BigNumber
          label="Proficiency bonus"
          value={signed(level1.proficiency)}
          note="Already in the saves marked ●"
        />
      </dl>

      <table className="mt-6 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-black text-sm">
            <th scope="col" className="py-2 font-semibold">Ability</th>
            <th scope="col" className="py-2 text-right font-semibold">Base</th>
            <th scope="col" className="py-2 text-right font-semibold">Background</th>
            <th scope="col" className="py-2 text-right font-semibold">Score</th>
            <th scope="col" className="py-2 text-right font-semibold">Modifier</th>
            <th scope="col" className="py-2 text-right font-semibold">Saving throw</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {STAT_KEYS.map((s) => (
            <tr key={s} className="border-b border-neutral-300">
              <th scope="row" className="py-2 font-normal">{STAT_LABELS[s]}</th>
              <td className="py-2 text-right">{base[s]}</td>
              <td className="py-2 text-right">{final[s] > base[s] ? `+${final[s] - base[s]}` : ""}</td>
              <td className="py-2 text-right text-lg font-semibold">{final[s]}</td>
              <td className="py-2 text-right text-lg font-semibold">{signed(modifier(final[s]))}</td>
              <td className="py-2 text-right text-lg">
                {level1.saves[s].proficient && <span aria-label="proficient" className="mr-2 text-sm">●</span>}
                <span className={level1.saves[s].proficient ? "font-semibold" : ""}>
                  {signed(level1.saves[s].bonus)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-3 text-xs text-neutral-600">
        ● Proficient saving throw. Species traits, armor and equipment aren't included.
      </p>

      <footer className="mt-8 text-xs text-neutral-600">
        Made with Sathanius' Class Optimizer. Unofficial fan content, not
        approved or endorsed by Wizards of the Coast.
      </footer>
    </article>
  );
}
