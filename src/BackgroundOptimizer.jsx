import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import AbilitySelector from "./components/AbilitySelector.jsx";
import BonusSuggestion from "./components/BonusSuggestion.jsx";
import CharacterPanel from "./components/CharacterPanel.jsx";
import FanContentNotice from "./components/FanContentNotice.jsx";
import PrintSummary from "./components/PrintSummary.jsx";
import { LANDING_PAGE_LOCKED } from "./siteConfig.js";
import { ThemeToggle } from "./theme.jsx";
import { BACKGROUNDS } from "./data_backgrounds.js";
import {
  CLASS_DATA,
  STYLE_NOTES,
  availableStyles,
  classPriority,
  effectiveWeights,
  findClass,
  resolveStyle,
} from "./data_classes.js";
import { STAT_KEYS, STAT_LABELS, getStandardArray } from "./utils/ability_rules.js";
import { CUSTOM_BACKGROUND } from "./utils/characters.js";
import {
  SCORE_CAP,
  applyBonuses,
  bestAssignment,
  modifier,
  permutations,
  suggestBonuses,
} from "./utils/optimizer.js";

/* Backgrounds grouped by book for the dropdown, Player's Handbook first. */
const CORE_BOOK = "Player's Handbook";
const BACKGROUND_GROUPS = Object.entries(BACKGROUNDS).reduce((groups, [name, bg]) => {
  const book = bg.source || CORE_BOOK;
  (groups[book] ||= []).push(name);
  return groups;
}, {});

/* Valid range for a single base ability score entered by hand. */
const MIN_SCORE = 1;
const MAX_SCORE = SCORE_CAP;

const NO_SPECIES = { species: "", speciesOption: "", size: "" };

/* Class names in alphabetical order, the order the Classes list shows them. */
const CLASS_NAMES = CLASS_DATA.map((c) => c.name).sort((a, b) => a.localeCompare(b));

/* Small padlock shown beside the message while the class list is locked. */
function LockIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

/* Helpers */
function roll4d6DropLowestDetailed() {
  const rolls = Array.from(
    { length: 4 },
    () => Math.floor(Math.random() * 6) + 1
  );
  const sorted = [...rolls].sort((a, b) => a - b);
  const dropped = sorted[0];
  const total = sorted.slice(1).reduce((s, v) => s + v, 0);
  return { total, rolls, dropped };
}

export default function BackgroundOptimizer() {
  // Starts on the Standard Array. Modes: standard | pointbuy | auto | manual
  const [mode, setMode] = useState("standard");
  const [rolls, setRolls] = useState(() => getStandardArray());
  const [breakdowns, setBreakdowns] = useState([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [background, setBackground] = useState(null);
  const [bgMode, setBgMode] = useState("+2/+1"); // or "+1/+1/+1"
  const [choices, setChoices] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  // Chosen subclass per class name; kept when switching between classes.
  const [subclasses, setSubclasses] = useState({});
  // Chosen weapon focus (Strength/Dexterity) per class name.
  const [styles, setStyles] = useState({});
  const [hoverIndex, setHoverIndex] = useState(null);
  const [characterName, setCharacterName] = useState("");
  // Only for the character sheet; species don't change the calculator's results.
  const [speciesPick, setSpeciesPick] = useState(NO_SPECIES);

  // Scores (and dice) last seen on the Auto Roll tab, so leaving the tab by
  // mistake doesn't lose them. Empty until the first roll.
  const [autoMemory, setAutoMemory] = useState({
    rolls: ["", "", "", "", "", ""],
    breakdowns: [null, null, null, null, null, null],
  });

  // Switching modes resets the scores, except Auto Roll: it never rolls on its
  // own (only its "Auto Roll" button does) and comes back with its last scores.
  const selectMode = (next) => {
    if (mode === "auto" && next === "auto") return;
    if (mode === "auto") setAutoMemory({ rolls, breakdowns });
    setMode(next);
    if (next === "auto") {
      setRolls(autoMemory.rolls);
      setBreakdowns(autoMemory.breakdowns);
      return;
    }
    setBreakdowns([null, null, null, null, null, null]);
    if (next === "manual") setRolls(["", "", "", "", "", ""]);
    else if (next === "standard") setRolls(getStandardArray());
    else if (next === "pointbuy") setRolls([8, 8, 8, 8, 8, 8]);
  };

  const allowed =
    background && background !== CUSTOM_BACKGROUND
      ? BACKGROUNDS[background]?.abilities || STAT_KEYS
      : STAT_KEYS;

  // `choices` holds one slot per bonus: in +2/+1 mode slot 0 is the +2 and
  // slot 1 the +1. Removing a pick empties its slot (null) instead of
  // shifting the others, so the remaining pick keeps its bonus.
  const slots = bgMode === "+2/+1" ? [2, 1] : [1, 1, 1];
  const slotCount = slots.length;
  const slotBonus = (i) => slots[i];
  const bonusFor = (s) => {
    const i = choices.indexOf(s);
    return i < 0 ? 0 : slotBonus(i);
  };
  const openSlot = (() => {
    for (let i = 0; i < slotCount; i++) if (!choices[i]) return i;
    return -1;
  })();

  const toggleChoice = (s) => {
    setChoices((prev) => {
      const next = Array.from({ length: slotCount }, (_, i) => prev[i] || null);
      const idx = next.indexOf(s);
      if (idx >= 0) {
        next[idx] = null;
      } else if (allowed.includes(s)) {
        const free = next.indexOf(null);
        if (free >= 0) next[free] = s;
      }
      return next;
    });
  };

  const swapBonuses = () => setChoices((prev) => [prev[1] || null, prev[0] || null]);

  // Bonuses by ability, e.g. { INT: 2, CON: 1 } (none without a background).
  const bonuses = background
    ? Object.fromEntries(choices.filter(Boolean).map((s) => [s, bonusFor(s)]))
    : {};

  const compute = useMemo(() => {
    if (rolls.some((r) => String(r).trim() === "")) {
      return { error: "Enter all six scores or use Auto Roll to compute." };
    }
    const nums = rolls.map(Number);
    if (
      nums.some((n) => !Number.isInteger(n) || n < MIN_SCORE || n > MAX_SCORE)
    ) {
      return {
        error: `Each score must be a whole number from ${MIN_SCORE} to ${MAX_SCORE}.`,
      };
    }

    const orders = permutations(nums);
    const results = CLASS_DATA.map((cls) => {
      const weights = effectiveWeights(
        cls.name,
        subclasses[cls.name],
        styles[cls.name]
      );
      return { className: cls.name, ...bestAssignment(orders, weights, bonuses) };
    });

    results.sort((a, b) => a.className.localeCompare(b.className));
    return { orders, results };
  }, [rolls, background, bgMode, choices, subclasses, styles]);

  // Suggested places for the bonuses, for the selected class. Only shown;
  // the player decides whether to use it.
  const suggestion = useMemo(() => {
    if (!background || !selectedClass || !compute.orders) return null;
    const weights = effectiveWeights(
      selectedClass,
      subclasses[selectedClass],
      styles[selectedClass]
    );
    return suggestBonuses(compute.orders, weights, slots, allowed);
  }, [rolls, background, bgMode, selectedClass, subclasses, styles]);
  const suggestionInUse =
    suggestion?.choices.every((s, i) => bonusFor(s) === slotBonus(i)) ?? false;

  const updateRoll = (i, val) => {
    // Keep the raw text; compute() validates it. Typing over a rolled value
    // discards its dice breakdown.
    const copy = [...rolls];
    copy[i] = val;
    setRolls(copy);
    setBreakdowns((prev) => {
      const out = [...prev];
      out[i] = null;
      return out;
    });
  };

  const rerollIndex = (i) => {
    const d = roll4d6DropLowestDetailed();
    const r = [...rolls];
    r[i] = d.total;
    const b = [...breakdowns];
    b[i] = d;
    setRolls(r);
    setBreakdowns(b);
  };

  const rerollAll = () => {
    const totals = [];
    const b = [];
    for (let i = 0; i < 6; i++) {
      const d = roll4d6DropLowestDetailed();
      totals.push(d.total);
      b.push(d);
    }
    setRolls(totals);
    setBreakdowns(b);
    setMode("auto");
  };

  const clearBackground = () => {
    setBackground(null);
    setChoices([]);
  };

  const normalizedMode =
    typeof mode === "string" ? mode.trim().toLowerCase() : "";

  // No class can be picked until all six scores are in.
  const classesLocked = !compute.results;

  // The finished character, or null until a class is picked and the scores are in.
  const selectedResult = selectedClass
    ? compute.results?.find((x) => x.className === selectedClass)
    : null;
  const character = selectedResult
    ? {
        mode,
        rolls,
        breakdowns,
        background,
        bgMode,
        choices,
        className: selectedClass,
        subclass: subclasses[selectedClass] || "",
        style:
          availableStyles(selectedClass, subclasses[selectedClass]).length > 0
            ? resolveStyle(selectedClass, subclasses[selectedClass], styles[selectedClass])
            : null,
        ...speciesPick,
      }
    : null;

  const finalScores = character ? applyBonuses(selectedResult.assign, bonuses) : null;

  // Puts a saved character back into the calculator.
  const openCharacter = (c) => {
    if (mode === "auto") setAutoMemory({ rolls, breakdowns });
    setMode(c.mode);
    setRolls(c.rolls);
    setBreakdowns(c.breakdowns);
    setBackground(c.background);
    setBgMode(c.bgMode);
    setChoices(c.choices);
    setSelectedClass(c.className);
    setSubclasses((prev) => ({ ...prev, [c.className]: c.subclass }));
    setStyles((prev) => ({ ...prev, [c.className]: c.style }));
    setSpeciesPick({ species: c.species, speciesOption: c.speciesOption, size: c.size });
    setCharacterName(c.name);
  };

  // Shared class names (colors come from theme tokens, see src/index.css).
  const panelCls = "min-w-0 p-3 sm:p-4 rounded-xl bg-panel/80 border border-line flex flex-col";
  const headingCls = "font-display text-xl font-semibold text-accent";
  const actionBtn =
    "px-3 py-1 rounded-lg border border-line bg-field text-ink hover:border-accent/70 hover:bg-accent/10 transition";
  // Auto Roll and Clear under the mode pills: a light gold tint sets them apart from the pills.
  const rollBtn =
    "px-3 py-1 rounded-lg border border-accent/40 bg-accent/10 text-ink-strong hover:border-accent/70 hover:bg-accent/20 transition";
  const fieldCls =
    "border border-line rounded-lg bg-field text-ink focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-80";
  const chipCls = (active) =>
    `px-3 py-1 rounded-full border transition ${
      active
        ? "border-accent bg-accent/15 text-ink-strong font-semibold"
        : "border-line bg-field text-ink hover:border-accent/60"
    }`;

  // Subclass and weapon focus, shown inside the selected class's card in the list.
  const renderClassOptions = (className) => {
    const cls = findClass(className);
    if (!cls) return null;
    const chosen = subclasses[className] || "";
    const sub = cls.subclasses.find((x) => x.name === chosen);
    const options = availableStyles(className, chosen);
    const style = resolveStyle(className, chosen, styles[className]);
    // Subclasses grouped by book; a class from one book shows a plain list.
    const subGroups = cls.subclasses.reduce((groups, x) => {
      if (!cls.source) groups[CORE_BOOK] ||= []; // Player's Handbook first
      const book = x.source || cls.source || CORE_BOOK;
      (groups[book] ||= []).push(x.name);
      return groups;
    }, {});
    const subOption = (name) => (
      <option key={name} value={name}>
        {name}
      </option>
    );
    return (
      <div className="px-3 pb-3 space-y-3">
        {cls.source && (
          <p className="-mt-2 text-xs italic text-muted">From {cls.source}</p>
        )}
        <div>
          <label className="block text-xs text-muted" htmlFor="subclass">
            Subclass (level 3)
          </label>
          <select
            id="subclass"
            value={chosen}
            onChange={(e) =>
              setSubclasses((prev) => ({ ...prev, [className]: e.target.value }))
            }
            className={`mt-1 w-full p-2 text-sm ${fieldCls}`}
          >
            <option value="">— None —</option>
            {Object.keys(subGroups).length > 1
              ? Object.entries(subGroups).map(([book, names]) => (
                  <optgroup key={book} label={book}>
                    {names.map(subOption)}
                  </optgroup>
                ))
              : cls.subclasses.map((x) => subOption(x.name))}
          </select>
          {sub && (
            <p className="mt-2 text-xs text-muted">
              {sub.note || `Same ability priorities as the ${className}.`}
            </p>
          )}
          {sub?.source && (
            <p className="mt-1 text-xs italic text-muted">From {sub.source}</p>
          )}
        </div>

        {options.length > 0 && (
          <div>
            <div className="text-xs text-muted" id="weapon-focus">
              Weapon focus
            </div>
            <div
              className="mt-1 grid grid-cols-2 gap-2"
              role="group"
              aria-labelledby="weapon-focus"
            >
              {options.map((st) => (
                <button
                  key={st}
                  onClick={() =>
                    setStyles((prev) => ({ ...prev, [className]: st }))
                  }
                  aria-pressed={style === st}
                  className={`text-sm ${chipCls(style === st)}`}
                >
                  {st}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">{STYLE_NOTES[style]}</p>
          </div>
        )}
      </div>
    );
  };

  // Details panel title: class, with the chosen subclass and focus as a subtitle.
  const renderClassHeader = () => {
    const cls = findClass(selectedClass);
    if (!cls) return null;
    const chosen = subclasses[cls.name] || "";
    const style =
      availableStyles(cls.name, chosen).length > 0
        ? resolveStyle(cls.name, chosen, styles[cls.name])
        : null;
    const subtitle = [chosen, style && `${style} focus`]
      .filter(Boolean)
      .join(" · ");
    return (
      <div className="mb-3">
        <div className="font-display text-2xl font-semibold text-ink-strong">
          {cls.name}
        </div>
        {subtitle && <div className="text-xs text-muted">{subtitle}</div>}
      </div>
    );
  };

  return (
    <>
    {/* On paper, a finished character prints as its summary instead of this page. */}
    <div className={`app-bg min-h-screen flex items-start justify-center p-3 sm:p-8 text-ink ${character ? "print:hidden" : ""}`}>
      <div className="w-full max-w-6xl p-4 sm:p-6 rounded-2xl border border-line bg-surface/90 shadow-[0_0_0_1px_rgba(212,180,131,0.12)_inset] backdrop-blur-[1px]">
        {/* The theme switch has its own row, so the title can use the full width. */}
        <div className="flex items-center justify-between gap-4">
          {!LANDING_PAGE_LOCKED && (
            <Link
              to="/"
              className="text-sm text-muted hover:text-accent transition"
            >
              ← Back
            </Link>
          )}
          <ThemeToggle className="ml-auto" />
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-ink-strong">
          Sathanius' Class Optimizer
        </h1>
        <div className="mt-2 h-px w-24 bg-gradient-to-r from-accent to-transparent" />
        <p className="text-sm mt-3 mb-4 max-w-3xl text-muted">
          Use this tool to compare how your rolled stats and background bonuses
          fit every class for early-game play, using the D&amp;D 2024 rules (5.5e).{" "}
          <Link
            to="/how-it-works"
            className="underline underline-offset-2 hover:text-accent transition"
          >
            How does it work?
          </Link>
        </p>

        {/* Layout:
            - mobile: 1 col
            - tablet (640px+): 2 cols (Rules + Classes), details below spanning both
            - desktop (1024px+): 3 cols with ratios 2.2 / 1.4 / 0.9
        */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2.2fr_1.4fr_0.9fr] gap-4 items-stretch">
          {/* Left column: Rules / Rolls / PointBuy / Background */}
          <div className={panelCls}>
            <AbilitySelector
              mode={mode}
              onSelectMode={selectMode}
              rolls={rolls}
              setRolls={setRolls}
              selectedClass={subclasses[selectedClass] || selectedClass}
              classPriority={classPriority(
                selectedClass,
                subclasses[selectedClass],
                styles[selectedClass]
              )}
              chipCls={chipCls}
              actionBtn={actionBtn}
            />

            {/* Auto Roll / Clear row: only on the Auto Roll tab */}
            {normalizedMode === "auto" && (
              <div className="mt-1 mb-3 flex items-center gap-2">
                {/* Glows while there are no full results yet (also after Clear). */}
                <button
                  onClick={rerollAll}
                  className={`${rollBtn} ${classesLocked ? "faint-glow" : ""}`}
                >
                  Auto Roll
                </button>
                {/* Empties the scores but stays on the current tab. */}
                <button
                  onClick={() => {
                    setRolls(["", "", "", "", "", ""]);
                    setBreakdowns([null, null, null, null, null, null]);
                  }}
                  className={rollBtn}
                >
                  Clear
                </button>
              </div>
            )}

            {/* Results (hidden when pointbuy is active) */}
            {normalizedMode !== "pointbuy" && (
              <>
                <h2 className={headingCls}>Results</h2>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {rolls.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 relative"
                      onMouseEnter={() => setHoverIndex(i)}
                      onMouseLeave={() => setHoverIndex(null)}
                    >
                      <input
                        className={`w-full min-w-0 max-w-[5rem] p-2 text-center font-mono ${fieldCls}`}
                        value={r}
                        onChange={(e) => updateRoll(i, e.target.value)}
                        disabled={mode === "auto" || mode === "standard"}
                        aria-label={`Score ${i + 1}`}
                      />
                      {mode !== "standard" && mode !== "pointbuy" && (
                        <button
                          className="shrink-0 px-2 py-1 rounded-lg border border-line bg-field text-xs text-ink hover:border-accent/70 hover:bg-accent/10 transition"
                          onClick={() => rerollIndex(i)}
                        >
                          Roll
                        </button>
                      )}

                      {/* Dice breakdown for rolled scores */}
                      {breakdowns[i] && hoverIndex === i && (
                        <div className="absolute z-20 -top-16 left-0 w-max p-2 rounded-lg border border-accent/40 bg-surface text-ink shadow-lg">
                          <div className="text-xs font-medium text-accent">
                            Roll breakdown
                          </div>
                          <div className="mt-1 text-sm font-mono">
                            {breakdowns[i].rolls.map((v, idx) => (
                              <span
                                key={idx}
                                className={
                                  v === breakdowns[i].dropped
                                    ? "line-through opacity-60 mr-1"
                                    : "mr-1"
                                }
                              >
                                {v}
                              </span>
                            ))}
                            <div className="text-xs text-muted mt-1 font-sans">
                              Dropped: {breakdowns[i].dropped}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Background controls */}
            <div className="mt-5">
              <h2 className={headingCls}>Background</h2>
              <div className="mt-2">
                <select
                  value={background || ""}
                  onChange={(e) => {
                    setBackground(e.target.value || null);
                    setChoices([]);
                  }}
                  className={`w-full p-2 ${fieldCls}`}
                  aria-label="Background"
                >
                  <option value="">— Choose Background —</option>
                  {Object.entries(BACKGROUND_GROUPS).map(([book, names]) => (
                    <optgroup key={book} label={book}>
                      {names.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  <optgroup label="Other">
                    <option value={CUSTOM_BACKGROUND}>
                      Custom (any abilities)
                    </option>
                  </optgroup>
                </select>

                <div className="mt-2">
                  <button onClick={clearBackground} className={actionBtn}>
                    Clear Background
                  </button>
                </div>

                {background && (
                  <div className="mt-3">
                    <div className="text-sm">
                      Mode:
                      <select
                        value={bgMode}
                        onChange={(e) => {
                          setBgMode(e.target.value);
                          setChoices([]);
                        }}
                        className={`ml-2 p-1 ${fieldCls}`}
                        aria-label="Background bonus mode"
                      >
                        <option value="+2/+1">+2 / +1</option>
                        <option value="+1/+1/+1">+1 / +1 / +1</option>
                      </select>
                    </div>

                    {BACKGROUNDS[background]?.source && (
                      <p className="mt-2 text-xs italic text-muted">
                        From {BACKGROUNDS[background].source}
                      </p>
                    )}

                    <div className="mt-2 text-sm text-muted">
                      Allowed: {allowed.map((a) => STAT_LABELS[a]).join(", ")}
                    </div>

                    <div className="mt-2 flex gap-2 flex-wrap">
                      {allowed.map((s) => {
                        const bonus = bonusFor(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleChoice(s)}
                            aria-pressed={bonus > 0}
                            aria-label={
                              bonus > 0
                                ? `${STAT_LABELS[s]}, +${bonus}`
                                : STAT_LABELS[s]
                            }
                            className={`inline-flex items-center gap-1.5 ${chipCls(
                              bonus > 0
                            )}`}
                          >
                            {STAT_LABELS[s]}
                            {bonus > 0 && (
                              <span className="rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-ink">
                                +{bonus}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 text-xs text-muted" aria-live="polite">
                      {openSlot >= 0 ? (
                        <>
                          Next pick gets{" "}
                          <span className="font-semibold text-accent">
                            +{slotBonus(openSlot)}
                          </span>
                          .
                        </>
                      ) : (
                        "All bonuses assigned. Click an ability to remove it."
                      )}
                    </div>

                    {bgMode === "+2/+1" && choices.some(Boolean) && (
                      <button
                        onClick={swapBonuses}
                        className={`mt-2 text-sm ${actionBtn}`}
                      >
                        Swap +2 and +1
                      </button>
                    )}

                    <BonusSuggestion
                      suggestion={suggestion}
                      slots={slots}
                      inUse={suggestionInUse}
                      forName={subclasses[selectedClass] || selectedClass}
                      onUse={() => setChoices(suggestion.choices)}
                      actionBtn={actionBtn}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Middle column: Classes */}
          <div className={`${panelCls} h-full`}>
            <h2 className={headingCls}>Classes</h2>
            <div className="mt-3 space-y-2 overflow-auto pr-2 flex-1">
              {/* The classes are always listed, but locked until the scores are complete. */}
              {classesLocked && (
                <div className="flex items-start gap-2 text-sm text-muted">
                  <LockIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{compute.error}</span>
                </div>
              )}
              {CLASS_NAMES.map((name) => {
                const active = !classesLocked && selectedClass === name;
                return (
                  <div
                    key={name}
                    className={`rounded-lg border transition ${
                      classesLocked
                        ? "border-line bg-field opacity-50"
                        : active
                        ? "border-accent bg-accent/15"
                        : "border-line bg-field hover:border-accent/60"
                    }`}
                  >
                    <button
                      onClick={() => setSelectedClass(name)}
                      disabled={classesLocked}
                      aria-pressed={active}
                      title={classesLocked ? compute.error : undefined}
                      className={`w-full text-left p-3 font-medium disabled:cursor-not-allowed ${
                        active ? "text-ink-strong" : "text-ink"
                      }`}
                    >
                      {name}
                    </button>
                    {active && renderClassOptions(name)}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column: Selected class details
              - sm: span 2 cols (below)
              - lg+: 1 col (third column)
          */}
          <div className={`${panelCls} sm:col-span-2 lg:col-span-1`}>
            <h2 className={headingCls}>Selected class details</h2>
            <div className="mt-3">
              {!selectedClass && (
                <div className="text-sm text-muted">
                  Click a class to view its optimized assignment.
                </div>
              )}

              {selectedClass && renderClassHeader()}

              {selectedClass && !compute.results && (
                <div className="text-sm text-muted">
                  Complete the scores to see its assignment.
                </div>
              )}

              {selectedClass &&
                compute.results &&
                (() => {
                  const r = compute.results.find(
                    (x) => x.className === selectedClass
                  );
                  if (!r) return <div className="text-sm">No data</div>;
                  const applied = applyBonuses(r.assign, bonuses);
                  return (
                    <div>
                      {/* Phone: 2 across; tablet: 3, then 6; desktop: vertical */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-1 gap-3">
                        {STAT_KEYS.map((s) => (
                          <div
                            key={s}
                            className="p-2 rounded-lg border border-line bg-field text-center"
                          >
                            <div className="text-xs text-muted">
                              {STAT_LABELS[s]}
                            </div>
                            <div className="text-xl font-semibold font-mono text-ink">
                              {applied[s]}
                            </div>
                            {applied[s] > r.assign[s] && (
                              <div className="text-[11px] text-muted">
                                {r.assign[s]} + {applied[s] - r.assign[s]} background
                                {applied[s] - r.assign[s] < bonusFor(s) &&
                                  " (max 20)"}
                              </div>
                            )}
                            <div className="text-3xl font-semibold tabular-nums text-accent">
                              {modifier(applied[s]) > 0
                                ? "+" + modifier(applied[s])
                                : modifier(applied[s])}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>
        </div>

        <CharacterPanel
          character={character}
          final={finalScores}
          name={characterName}
          onNameChange={setCharacterName}
          onOpen={openCharacter}
          speciesPick={speciesPick}
          onSpeciesChange={setSpeciesPick}
          missingBonuses={Boolean(background) && openSlot >= 0}
          panelCls={panelCls}
          headingCls={headingCls}
          actionBtn={actionBtn}
          fieldCls={fieldCls}
          chipCls={chipCls}
        />

        <FanContentNotice className="mt-8 border-t border-line pt-6 text-center text-xs text-muted" />
      </div>
    </div>
    {character && (
      <PrintSummary
        name={characterName.trim()}
        character={character}
        base={selectedResult.assign}
        final={finalScores}
      />
    )}
    </>
  );
}
