import { STAT_LABELS } from "../utils/ability_rules.js";
import { signed } from "../utils/level_one.js";
import { modifier } from "../utils/optimizer.js";

/* "Intelligence and Constitution", "Strength, Dexterity and Wisdom" */
const list = (items) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

/* Suggested places for the background bonuses. Nothing changes until the
   player presses the button, and every pick can still be changed after. */
export default function BonusSuggestion({ suggestion, slots, inUse, forName, onUse, actionBtn }) {
  if (!suggestion) {
    return (
      <p className="mt-3 text-xs text-muted">
        Complete the scores and pick a class to see a suggestion for the bonuses.
      </p>
    );
  }
  const { choices, final } = suggestion;
  return (
    <div className="mt-3 rounded-lg border border-line bg-field p-3 text-sm">
      <div className="text-xs text-muted">Suggestion for {forName}</div>
      <div className="mt-1 font-medium text-ink-strong">
        {choices.map((s, i) => `+${slots[i]} ${STAT_LABELS[s]}`).join(", ")}
      </div>
      <p className="mt-1 text-xs text-muted">
        Gives you {list(choices.map((s) => `${STAT_LABELS[s]} ${final[s]} (${signed(modifier(final[s]))})`))}.
        It's only a suggestion, so pick what fits your character.
      </p>
      {inUse ? (
        <p className="mt-2 text-xs text-accent">You're using this one.</p>
      ) : (
        <button onClick={onUse} className={`mt-2 ${actionBtn}`}>
          Use suggestion
        </button>
      )}
    </div>
  );
}
