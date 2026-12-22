import { useState } from "react";
import SpeciesPicker from "./SpeciesPicker.jsx";
import { BACKGROUNDS } from "../data_backgrounds.js";
import { speciesSheet } from "../data_species.js";
import {
  deleteCharacter,
  findByName,
  loadCharacters,
  saveCharacter,
} from "../utils/characters.js";
import { STAT_KEYS, STAT_LABELS } from "../utils/ability_rules.js";
import { levelOne, signed } from "../utils/level_one.js";

const SITE_NAME = "Sathanius' Class Optimizer";

/* Opens the browser's print window. The page title becomes the suggested file
   name for "Save as PDF", so it carries the character's name meanwhile. */
function printCharacter(name) {
  const title = document.title;
  document.title = name ? `${name} - ${SITE_NAME}` : SITE_NAME;
  window.addEventListener("afterprint", () => { document.title = title; }, { once: true });
  window.print();
}

/* Feats that can be taken more than once. */
const REPEATABLE_FEATS = ["Magic Initiate", "Skilled"];

/* The level 1 numbers and species traits that also go on the printed page. */
function SheetPreview({ character, final, species }) {
  const { hitPoints, hitPointParts, proficiency, saves } = levelOne(character, final);
  const proficient = STAT_KEYS.filter((s) => saves[s].proficient);
  const items = [
    ["Hit points", hitPoints, `(${hitPointParts})`],
    ["Proficiency bonus", signed(proficiency)],
    ["Proficient saves", proficient.map((s) => `${STAT_LABELS[s]} ${signed(saves[s].bonus)}`).join(", ")],
    ...(species
      ? [
          ["Speed", `${species.speed} feet`],
          ["Size", species.size],
          ["Darkvision", species.darkvision ? `${species.darkvision} feet` : "None"],
          ["Creature type", species.type],
        ]
      : []),
  ];
  return (
    <>
    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
      {items.map(([label, value, note]) => (
        <div key={label}>
          <dt className="inline text-muted">{label}: </dt>
          <dd className="inline">
            <span className="font-semibold text-ink-strong">{value}</span>
            {note && <span className="text-xs text-muted"> {note}</span>}
          </dd>
        </div>
      ))}
    </dl>
    {species && (
      <dl className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {species.traits.map(([trait, summary]) => (
          <div key={trait}>
            <dt className="inline font-medium text-ink-strong">{trait}. </dt>
            <dd className="inline text-muted">{summary}</dd>
          </div>
        ))}
      </dl>
    )}
    </>
  );
}

/* Name, save and print the finished character, and open the saved ones.
   `character` is null until a class is picked and the scores are complete;
   `final` holds its scores after background bonuses. */
export default function CharacterPanel({
  character,
  final,
  name,
  onNameChange,
  onOpen,
  missingBonuses,
  panelCls,
  headingCls,
  actionBtn,
  fieldCls,
  chipCls,
  speciesPick,
  onSpeciesChange,
}) {
  const [saved, setSaved] = useState(loadCharacters);
  const [message, setMessage] = useState("");
  // Id of the character whose Delete button was clicked once.
  const [confirming, setConfirming] = useState(null);

  const species = character && speciesSheet(character);
  const backgroundFeat = character && BACKGROUNDS[character.background]?.feat;
  const repeatedFeat =
    species?.feat && species.feat === backgroundFeat && !REPEATABLE_FEATS.includes(species.feat);

  const isUpdate = name.trim() !== "" && Boolean(findByName(saved, name));

  const save = (e) => {
    e.preventDefault();
    if (!character) return;
    const result = saveCharacter(character, name);
    setSaved(result.characters);
    if (result.ok) onNameChange(result.name);
    setMessage(
      result.ok
        ? `${result.name} is saved in this browser.`
        : "This browser didn't allow saving. You can still print the character."
    );
  };

  const open = (c) => {
    onOpen(c);
    setMessage(`${c.name} is open.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = (c) => {
    if (confirming !== c.id) {
      setConfirming(c.id);
      return;
    }
    setConfirming(null);
    setSaved(deleteCharacter(c.id));
    setMessage(`${c.name} was deleted.`);
  };

  return (
    <section className={`${panelCls} mt-4`}>
      <h2 className={headingCls}>Your character</h2>

      {character && (
        <div className="mt-3">
          <SpeciesPicker
            value={speciesPick}
            onChange={onSpeciesChange}
            fieldCls={fieldCls}
            chipCls={chipCls}
          />
          {species?.option && !species.choice && (
            <p className="mt-2 text-xs text-muted">
              You still have a choice to make for this species.
            </p>
          )}
          {repeatedFeat && (
            <p className="mt-2 text-xs text-muted">
              Your background already gives you {species.feat}. Pick a different feat.
            </p>
          )}
          <SheetPreview character={character} final={final} species={species} />
        </div>
      )}

      {character ? (
        <form onSubmit={save} className="mt-4 flex flex-wrap items-center gap-2">
          <input
            value={name}
            onChange={(e) => {
              onNameChange(e.target.value);
              setMessage("");
            }}
            maxLength={60}
            placeholder="Character name"
            aria-label="Character name"
            className={`w-full sm:w-72 px-3 py-1.5 ${fieldCls}`}
          />
          <button type="submit" className={actionBtn}>
            {isUpdate ? "Update saved" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => printCharacter(name.trim())}
            className={actionBtn}
          >
            Print or save as PDF
          </button>
        </form>
      ) : (
        <p className="mt-3 text-sm text-muted">
          Complete the scores and pick a class to save or print your character.
        </p>
      )}

      {character && missingBonuses && (
        <p className="mt-2 text-xs text-muted">
          You still have background bonuses to assign.
        </p>
      )}
      <p className="mt-2 text-xs text-accent empty:hidden" aria-live="polite">{message}</p>

      {saved.length > 0 && (
        <>
          <h3 className="mt-4 text-sm font-medium text-ink-strong">Saved characters</h3>
          <ul className="mt-2 space-y-2">
            {saved.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-line bg-field p-3"
              >
                <div className="min-w-0 flex-1 basis-48">
                  <div className="font-medium text-ink-strong [overflow-wrap:anywhere]">{c.name}</div>
                  <div className="text-xs text-muted">
                    {[c.species, c.className, c.subclass, c.background].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="flex gap-2 text-sm">
                  <button
                    onClick={() => open(c)}
                    aria-label={`Open ${c.name}`}
                    className={actionBtn}
                  >
                    Open
                  </button>
                  {/* The first click asks, the second deletes. */}
                  <button
                    onClick={() => remove(c)}
                    onBlur={() => setConfirming(null)}
                    aria-label={`${confirming === c.id ? "Confirm: delete" : "Delete"} ${c.name}`}
                    className={actionBtn}
                  >
                    {confirming === c.id ? "Confirm delete" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">
            Saved only in this browser, on this device. Clearing the site data removes them.
          </p>
        </>
      )}
    </section>
  );
}
