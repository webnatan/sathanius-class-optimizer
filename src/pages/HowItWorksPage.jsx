import { useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "../components/BackButton.jsx";
import FanContentNotice from "../components/FanContentNotice.jsx";
import { CLASS_DATA, effectiveWeights, resolveStyle } from "../data_classes.js";
import { BACKGROUNDS } from "../data_backgrounds.js";
import { ThemeToggle } from "../theme.jsx";
import { signed } from "../utils/level_one.js";
import {
  STAT_KEYS,
  STAT_LABELS,
  getStandardArray,
  pointBuyCostForScore,
} from "../utils/ability_rules.js";
import {
  SCORE_CAP,
  applyBonuses,
  bestAssignment,
  modifier,
  permutations,
  suggestBonuses,
  toAssignment,
  weightedTotal,
} from "../utils/optimizer.js";

/* "How it works": explains the calculator for curious visitors.
   Weights, assignments and totals are all computed here with the calculator's
   own data and code, so they stay right when either one changes. */

const STANDARD = getStandardArray();
const STANDARD_ORDERS = permutations(STANDARD);
const CLASSES = [...CLASS_DATA].sort((a, b) => a.name.localeCompare(b.name));
/* The bonus suggestion for a Wizard (Sage) with the Standard Array, next to the
   same two bonuses the other way around. */
const BONUS_EXAMPLE = (() => {
  const weights = effectiveWeights("Wizard");
  const { choices, final } = suggestBonuses(
    STANDARD_ORDERS, weights, [2, 1], BACKGROUNDS.Sage.abilities
  );
  const [two, one] = choices;
  const base = bestAssignment(STANDARD_ORDERS, weights).assign;
  const swapped = applyBonuses(base, { [one]: 2, [two]: 1 });
  const show = (scores, s) => `${scores[s]} ${STAT_LABELS[s]} (${signed(modifier(scores[s]))})`;
  return {
    suggested: `+2 ${STAT_LABELS[two]} and +1 ${STAT_LABELS[one]}`,
    suggestedScores: `${show(final, one)} and ${show(final, two)}`,
    swappedScores: `${show(swapped, one)} and ${show(swapped, two)}`,
  };
})();
const MAX_WEIGHT = Math.max(
  ...CLASSES.flatMap((c) => Object.values(effectiveWeights(c.name)))
);
const number = (n) => n.toLocaleString("en-US");

/* Best Standard Array order for a class, subclass and weapon focus. */
function standardFor(className, subclass, style) {
  const weights = effectiveWeights(className, subclass, style);
  return { weights, assign: bestAssignment(STANDARD_ORDERS, weights).assign };
}

/* Side by side examples: each row is a class, subclass or weapon focus. */
const COMPARISONS = [
  {
    text: "Eldritch Knights cast Wizard spells, so Intelligence goes up and overtakes Dexterity.",
    rows: [
      { label: "Fighter", ...standardFor("Fighter") },
      { label: "Eldritch Knight", ...standardFor("Fighter", "Eldritch Knight") },
    ],
  },
  {
    text: "Swashbucklers add Charisma to Initiative and fight up close, so Charisma and Constitution gain ground while Intelligence drops.",
    rows: [
      { label: "Rogue", ...standardFor("Rogue") },
      { label: "Swashbuckler", ...standardFor("Rogue", "Swashbuckler") },
    ],
  },
  {
    text: "A Fighter with a bow or a rapier has little use for Strength. Changing the weapon focus moves those points to Dexterity.",
    rows: [
      { label: "Strength focus", ...standardFor("Fighter", null, "Strength") },
      { label: "Dexterity focus", ...standardFor("Fighter", null, "Dexterity") },
    ],
  },
];

/* Every subclass whose weights differ from its class (default weapon focus). */
const CHANGED_SUBCLASSES = CLASSES.flatMap((cls) => {
  const base = effectiveWeights(cls.name);
  return cls.subclasses
    .map((sub) => {
      const weights = effectiveWeights(cls.name, sub.name);
      const changes = STAT_KEYS.filter((s) => weights[s] !== base[s]).map(
        (s) => `${s} ${base[s]} → ${weights[s]}`
      );
      return { name: sub.name, className: cls.name, note: sub.note, changes };
    })
    .filter((x) => x.changes.length > 0);
});
const SUBCLASS_COUNT = CLASSES.reduce((n, c) => n + c.subclasses.length, 0);

/* The case where sorting isn't enough: a 20 that can't use its bonus. */
const CAP_SCORES = [20, 18, 14, 12, 10, 8];
const CAP_BONUSES = { INT: 2, CON: 1 };
const CAP_EXAMPLE = (() => {
  const weights = effectiveWeights("Wizard");
  const orders = permutations(CAP_SCORES);
  const row = (label, assign) => {
    const final = applyBonuses(assign, CAP_BONUSES);
    return { label, assign, final, total: weightedTotal(final, weights) };
  };
  return [
    row("Sorted", bestAssignment(orders, weights).assign),
    row("Calculator", bestAssignment(orders, weights, CAP_BONUSES).assign),
  ];
})();

/* Same scores, entered from high to low and from low to high. */
const TIE_WEIGHTS = effectiveWeights("Sorcerer");
const TIE_ORDERS = [
  bestAssignment(STANDARD_ORDERS, TIE_WEIGHTS).assign,
  bestAssignment(permutations([...STANDARD].reverse()), TIE_WEIGHTS).assign,
].map((a) => [a.STR, a.INT, a.WIS].join(", "));

/* ----------------- Small components ----------------- */

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-2xl text-accent">{title}</h2>
      {children}
    </section>
  );
}

/* Ability column headers, short on screen and spelled out for screen readers. */
function StatHeaders() {
  return STAT_KEYS.map((s) => (
    <th key={s} scope="col" className="py-2 text-center text-[11px] font-medium last:pr-1.5 sm:px-1 sm:text-xs sm:last:pr-2">
      <abbr title={STAT_LABELS[s]} className="no-underline">
        {s}
      </abbr>
    </th>
  ));
}

const TABLE_BOX = "overflow-x-auto rounded-xl border border-line bg-panel/80";
const NUM = "font-mono tabular-nums";

function WeightTable() {
  return (
    <div className={TABLE_BOX}>
      <table className="w-full text-sm">
        <caption className="sr-only">Ability weights for each class</caption>
        <thead className="text-xs text-muted">
          <tr>
            <th scope="col" className="px-2 py-2 text-left font-medium sm:px-3">Class</th>
            <StatHeaders />
          </tr>
        </thead>
        <tbody>
          {CLASSES.map(({ name }) => {
            const weights = effectiveWeights(name);
            const style = resolveStyle(name);
            return (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="px-2 py-1.5 text-left font-medium sm:px-3">
                  {name}
                  {style && (
                    <span className="block text-xs font-normal text-muted">
                      {style} focus
                    </span>
                  )}
                </th>
                {STAT_KEYS.map((s) => (
                  <td key={s} className="px-px py-0.5 last:pr-1.5 sm:px-0.5 sm:last:pr-2">
                    <div
                      title={`${name}, ${STAT_LABELS[s]}: ${weights[s]}`}
                      className={`${NUM} min-w-[1.5rem] sm:min-w-[2rem] rounded py-1.5 text-center ${
                        weights[s] ? "text-ink-strong" : "text-muted"
                      }`}
                      style={{
                        backgroundColor: `rgb(var(--accent) / ${(0.4 * weights[s]) / MAX_WEIGHT})`,
                      }}
                    >
                      {weights[s]}
                    </div>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* Two rows of scores with their weights; cells that differ are highlighted. */
function Comparison({ text, rows }) {
  const [first, second] = rows;
  return (
    <div className="space-y-2">
      <p>{text}</p>
      <div className={TABLE_BOX}>
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="px-2 py-2 text-left font-medium sm:px-3">
                <span className="sr-only">Option</span>
              </th>
              <StatHeaders />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-line">
                <th scope="row" className="px-2 py-2 text-left text-xs font-medium sm:px-3 sm:text-sm">
                  {row.label}
                </th>
                {STAT_KEYS.map((s) => {
                  const moved = first.assign[s] !== second.assign[s];
                  return (
                    <td key={s} className="px-px py-0.5 text-center last:pr-1.5 sm:px-0.5 sm:last:pr-2">
                      <div
                        className={`min-w-[1.5rem] sm:min-w-[2rem] rounded py-1 ${
                          moved && row === second ? "bg-accent/25" : ""
                        }`}
                      >
                        <div className={`${NUM} text-base text-ink-strong`}>
                          {row.assign[s]}
                        </div>
                        <div className={`${NUM} text-xs text-muted`}>
                          ×{row.weights[s]}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* The full multiplication for one class with the Standard Array. */
function WorkedExample() {
  const [className, setClassName] = useState("Wizard");
  const { weights, assign } = standardFor(className);
  const total = weightedTotal(assign, weights);
  const unsorted = weightedTotal(toAssignment(STANDARD), weights);
  const style = resolveStyle(className);
  return (
    <div className="space-y-3">
      <label className="flex flex-wrap items-center gap-2">
        Show the math for:
        <select
          value={className}
          onChange={(e) => setClassName(e.target.value)}
          className="rounded-lg border border-line bg-field p-2 text-ink focus:outline-none focus:ring-1 focus:ring-accent"
        >
          {CLASSES.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        {style && <span className="text-sm text-muted">({style} focus)</span>}
      </label>
      <div className={TABLE_BOX}>
        <table className="w-full text-sm">
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="px-2 sm:px-3 py-2 text-left font-medium">Ability</th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-right font-medium">Score</th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-right font-medium">Weight</th>
              <th scope="col" className="px-2 sm:px-3 py-2 text-right font-medium">Points</th>
            </tr>
          </thead>
          <tbody>
            {STAT_KEYS.map((s) => (
              <tr key={s} className="border-t border-line">
                <th scope="row" className="px-2 sm:px-3 py-1.5 text-left font-normal">
                  {STAT_LABELS[s]}
                </th>
                <td className={`${NUM} px-2 sm:px-3 py-1.5 text-right`}>{assign[s]}</td>
                <td className={`${NUM} px-2 sm:px-3 py-1.5 text-right`}>×{weights[s]}</td>
                <td className={`${NUM} px-2 sm:px-3 py-1.5 text-right text-ink-strong`}>
                  {assign[s] * weights[s]}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-accent/60">
              <th scope="row" colSpan={3} className="px-2 sm:px-3 py-2 text-left font-semibold">
                Total
              </th>
              <td className={`${NUM} px-2 sm:px-3 py-2 text-right text-base font-semibold text-accent`}>
                {total}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p aria-live="polite">
        No other order beats {total}. If you wrote the same scores straight down
        the sheet, with {STANDARD[0]} in Strength, {STANDARD[1]} in Dexterity and
        so on, the {className} would get {unsorted}.
      </p>
    </div>
  );
}

/* ----------------- Page ----------------- */
export default function HowItWorksPage() {
  const orders = STANDARD_ORDERS.length;
  return (
    <div className="app-bg min-h-screen flex items-start justify-center p-3 sm:p-8 text-ink">
      <article className="w-full max-w-3xl p-4 sm:p-8 rounded-2xl border border-line bg-surface/90 space-y-12 leading-relaxed">
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <BackButton />
            <ThemeToggle />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-ink-strong">
            How the calculator works
          </h1>
          <p>
            This page is for the curious. It covers what happens between your six
            scores and the result on screen, where the numbers come from, and what
            the calculator doesn't know. The examples run on the same code as the
            calculator, so what you see here is what you'd get there.
          </p>
        </header>

        <Section title="The short version">
          <ol className="list-decimal space-y-2 pl-6 marker:text-accent">
            <li>You bring six ability scores and, if you like, a background.</li>
            <li>
              Every class rates each ability from 0 to {MAX_WEIGHT}. The higher the
              number, the more the class needs it.
            </li>
            <li>
              The calculator tries all {orders} ways to place your six scores.
            </li>
            <li>For each class, it keeps the order with the highest total.</li>
          </ol>
        </Section>

        <Section title="Your six scores">
          <p>
            The four tabs are just different ways to get six numbers. After that,
            they're all treated the same.
          </p>
          <dl className="space-y-3">
            <div>
              <dt className="font-semibold text-ink-strong">Standard Array</dt>
              <dd>Always {STANDARD.join(", ")}.</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-strong">Point Buy</dt>
              <dd>
                You have 27 points, and higher scores cost more:{" "}
                {[8, 9, 10, 11, 12, 13, 14, 15]
                  .map((n) => `${n} costs ${pointBuyCostForScore(n)}`)
                  .join(", ")}
                . The Suggest button puts 15, 14 and 13 in the class's top three
                abilities, then fills the rest with 12, 10 and 8.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-strong">Auto Roll</dt>
              <dd>
                Four six-sided dice for each score, and the lowest one is dropped.
                The average is about 12.2.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink-strong">Manual Input</dt>
              <dd>Any whole number from 1 to {SCORE_CAP}.</dd>
            </div>
          </dl>
        </Section>

        <Section title="What each class cares about">
          <p>
            Each class gives every ability a number called a weight. This is the
            heart of the calculator:
          </p>
          <WeightTable />
          <p>Here's roughly how we choose them:</p>
          <ul className="list-disc space-y-2 pl-6 marker:text-accent">
            <li>
              <strong className="text-ink-strong">5 or 6:</strong> what the class
              runs on. It's the ability behind its attacks, its spells or both.
            </li>
            <li>
              <strong className="text-ink-strong">3 or 4:</strong> important in
              almost every fight. Usually Constitution, for Hit Points and
              Concentration, or a second ability the class relies on, like Wisdom
              for a Monk.
            </li>
            <li>
              <strong className="text-ink-strong">1 or 2:</strong> nice to have,
              like some Dexterity for a Wizard's Armor Class.
            </li>
            <li>
              <strong className="text-ink-strong">0:</strong> the first place to
              put your lowest score.
            </li>
          </ul>
          <p>
            These weights are our own judgment, based on what each class's features
            use. They aren't official numbers, and another player could fairly
            choose different ones.
          </p>
        </Section>

        <Section title="How a subclass changes things">
          <p>
            Weights are built in layers: first the class, then the subclass, then
            the weapon focus. Each layer replaces only the numbers it mentions and
            leaves the rest alone. In these examples, the big number is the
            Standard Array score, the small one is the weight, and the
            highlighted scores are the ones that moved.
          </p>
          <div className="space-y-6">
            {COMPARISONS.map((c) => (
              <Comparison key={c.text} {...c} />
            ))}
          </div>
          <p>
            Most subclasses don't change anything. If a subclass relies on the same
            abilities as its class, it keeps the same weights. Right now{" "}
            {CHANGED_SUBCLASSES.length} of the {SUBCLASS_COUNT} subclasses have
            their own.
          </p>
          <details className="rounded-xl border border-line bg-panel/80">
            <summary className="cursor-pointer px-4 py-3 font-medium hover:text-accent transition-colors">
              See all {CHANGED_SUBCLASSES.length} and why
            </summary>
            <ul className="border-t border-line px-4">
              {CHANGED_SUBCLASSES.map((x) => (
                <li
                  key={x.className + x.name}
                  className="border-b border-line py-3 last:border-b-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-semibold text-ink-strong">
                      {x.name}{" "}
                      <span className="font-normal text-muted">({x.className})</span>
                    </span>
                    <span className={`${NUM} text-sm text-accent`}>
                      {x.changes.join(", ")}
                    </span>
                  </div>
                  <p className="text-sm text-muted">{x.note}</p>
                </li>
              ))}
            </ul>
          </details>
        </Section>

        <Section title="Finding the best order">
          <p>
            Six scores can go into six abilities in 6 × 5 × 4 × 3 × 2 × 1 ={" "}
            {orders} ways. For each one, the calculator multiplies every score by
            its weight and adds up the results. The highest total wins.
          </p>
          <p>
            It does this for all {CLASSES.length} classes whenever you change
            something. That's {number(orders * CLASSES.length)} totals, and your
            browser gets through them almost instantly.
          </p>
          <WorkedExample />
        </Section>

        <Section title="Couldn't it just sort them?">
          <p>
            Almost always, yes. Put the highest score on the highest weight, the
            next one on the next, and you get the best total every time. It also
            means that the order of the weights matters more than their size: a 6
            and a 3 give the same result as a 6 and a 5.
          </p>
          <p>
            The exception is the limit of {SCORE_CAP}. Say a Wizard has{" "}
            {CAP_SCORES.join(", ")} and a background that gives +2 Intelligence and
            +1 Constitution. Sorting puts the 20 in Intelligence, where the +2 is
            wasted. The calculator finds something better:
          </p>
          <div className={TABLE_BOX}>
            <table className="w-full text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th scope="col" className="px-2 sm:px-3 py-2 text-left font-medium">Order</th>
                  {["INT", "CON"].map((s) => (
                    <th key={s} scope="col" className="px-2 sm:px-3 py-2 text-right font-medium">
                      <abbr title={STAT_LABELS[s]} className="no-underline">{s}</abbr>
                    </th>
                  ))}
                  <th scope="col" className="px-2 sm:px-3 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {CAP_EXAMPLE.map((row, i) => (
                  <tr key={row.label} className="border-t border-line">
                    <th scope="row" className="px-2 sm:px-3 py-2 text-left text-xs sm:text-sm font-medium">
                      {row.label}
                    </th>
                    {["INT", "CON"].map((s) => (
                      <td key={s} className={`${NUM} px-2 sm:px-3 py-2 text-right text-xs sm:text-sm whitespace-nowrap`}>
                        {row.assign[s]} → {row.final[s]}
                      </td>
                    ))}
                    <td
                      className={`${NUM} px-2 sm:px-3 py-2 text-right ${
                        i === 1 ? "font-semibold text-accent" : ""
                      }`}
                    >
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            It takes a 19 or a 20 before bonuses for this to happen, and only
            Manual Input goes that high. It's rare, but trying every order means
            we never have to worry about it.
          </p>
        </Section>

        <Section title="Backgrounds and ties">
          <p>
            Background bonuses are added before the totals, and no score goes above{" "}
            {SCORE_CAP}. You choose where they go. Since a bonus belongs to an
            ability and not to a score, it adds the same amount to every order.
            That's why a background makes your scores higher but, apart from the
            limit above, doesn't move them around.
          </p>
          <p>
            Once you pick a class, the calculator also suggests where to put the
            bonuses. It tries every choice your background allows, and here it
            looks at modifiers first, because they're what you add to your rolls.
            For a Wizard with the Standard Array and the Sage background, it
            suggests {BONUS_EXAMPLE.suggested}. That gives{" "}
            {BONUS_EXAMPLE.suggestedScores}. The other way around, it would be{" "}
            {BONUS_EXAMPLE.swappedScores}. It's only a suggestion: nothing changes
            unless you use it.
          </p>
          <p>
            Sometimes several orders share the top total. The calculator then keeps
            the first one it found, which depends on the order you entered your
            scores. A Sorcerer has a weight of 0 for Strength, Intelligence and
            Wisdom, so with the Standard Array they get {TIE_ORDERS[0]}. Enter the
            same scores from lowest to highest and they get {TIE_ORDERS[1]}. Both
            are equally good here, so feel free to swap abilities that have the
            same weight.
          </p>
        </Section>

        <Section title="What it doesn't do">
          <ul className="list-disc space-y-2 pl-6 marker:text-accent">
            <li>
              <strong className="text-ink-strong">It doesn't rank the classes.</strong>{" "}
              Totals only make sense within one class. Some classes simply have
              bigger weights, so a higher total doesn't mean a better fit.
            </li>
            <li>
              <strong className="text-ink-strong">It doesn't order scores by modifier.</strong>{" "}
              A 14 and a 15 both give +2, but the calculator counts the extra point
              anyway. Only the suggestion for background bonuses looks at modifiers.
            </li>
            <li>
              <strong className="text-ink-strong">It doesn't use your species.</strong>{" "}
              In the 2024 rules, species don't raise ability scores. Yours only
              goes on the character sheet, where it can change things like Hit
              Points and speed.
            </li>
            <li>
              <strong className="text-ink-strong">It doesn't look past character creation.</strong>{" "}
              Feats, ability increases from level 4 on, magic items and
              multiclassing aren't counted.
            </li>
            <li>
              <strong className="text-ink-strong">It doesn't know your table.</strong>{" "}
              Your party, your campaign and the character you have in mind matter
              more than any total. Treat the result as a good starting point.
            </li>
          </ul>
          <Link
            to="/optimizer"
            className="inline-block rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 text-ink-strong hover:border-accent/70 hover:bg-accent/20 transition"
          >
            Try the calculator
          </Link>
        </Section>

        <FanContentNotice className="border-t border-line pt-6 text-center text-xs text-muted" />
      </article>
    </div>
  );
}
