/* Characters saved from the optimizer, kept in this browser (localStorage).
   Each one stores the choices made on the page, not the results, so opening
   it puts the calculator back the way it was:
   { id, name, savedAt, mode, rolls, breakdowns, background, bgMode, choices,
     className, subclass, style, species, speciesOption, size } */
import { BACKGROUNDS } from "../data_backgrounds.js";
import { findClass } from "../data_classes.js";
import { findSpecies, findSpeciesOption, resolveSize } from "../data_species.js";
import { STAT_KEYS } from "./ability_rules.js";

const STORAGE_KEY = "dnd_characters";
const MODES = ["standard", "pointbuy", "auto", "manual"];
const NO_BREAKDOWNS = [null, null, null, null, null, null];

/* Option in the Background list that allows any ability for the bonuses. */
export const CUSTOM_BACKGROUND = "Custom";

/* Checks a stored entry against the current data: a class that no longer
   exists drops the entry, other unknown values fall back to empty. */
function clean(entry) {
  const cls = entry && findClass(entry.className);
  if (!cls || !entry.id || !Array.isArray(entry.rolls) || entry.rolls.length !== 6) return null;
  const known = entry.background === CUSTOM_BACKGROUND || Object.hasOwn(BACKGROUNDS, entry.background);
  const background = known ? entry.background : null;
  const allowed = BACKGROUNDS[background]?.abilities || STAT_KEYS;
  const choices = Array.isArray(entry.choices) ? entry.choices : [];
  const species = findSpecies(entry.species); // Null in characters saved before species.
  const breakdowns = Array.isArray(entry.breakdowns) ? entry.breakdowns : NO_BREAKDOWNS;
  return {
    id: String(entry.id),
    name: String(entry.name || cls.name),
    savedAt: Number(entry.savedAt) || 0,
    mode: MODES.includes(entry.mode) ? entry.mode : "manual",
    rolls: entry.rolls,
    breakdowns: NO_BREAKDOWNS.map((_, i) => (Array.isArray(breakdowns[i]?.rolls) ? breakdowns[i] : null)),
    background,
    bgMode: entry.bgMode === "+1/+1/+1" ? "+1/+1/+1" : "+2/+1",
    choices: background ? choices.map((s) => (allowed.includes(s) ? s : null)) : [],
    className: cls.name,
    subclass: cls.subclasses.some((s) => s.name === entry.subclass) ? entry.subclass : "",
    style: entry.style || null,
    species: species?.name || "",
    speciesOption: findSpeciesOption(species, entry.speciesOption)?.name || "",
    size: resolveSize(species, entry.size) || "",
  };
}

/* Saved characters, newest first. */
export function loadCharacters() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(stored)) return [];
    return stored.map(clean).filter(Boolean).sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return []; // Nothing readable, or storage is unavailable.
  }
}

/* Returns false when the browser refuses to store (full or blocked). */
function store(characters) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
    return true;
  } catch {
    return false;
  }
}

export function findByName(characters, name) {
  const wanted = name.trim().toLowerCase();
  return characters.find((c) => c.name.toLowerCase() === wanted);
}

/* "Wizard", then "Wizard 2", "Wizard 3"... for a character saved without a name. */
function defaultName(characters, className) {
  let name = className;
  for (let n = 2; findByName(characters, name); n++) name = `${className} ${n}`;
  return name;
}

/* Saves a character. The same name updates the saved one; a new name adds one.
   Returns { ok, name, characters }. */
export function saveCharacter(character, typedName) {
  const saved = loadCharacters(); // Read again: another tab may have saved too.
  const name = typedName.trim() || defaultName(saved, character.className);
  const existing = findByName(saved, name);
  const entry = {
    ...character,
    name,
    id: existing?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: Date.now(),
  };
  const ok = store([entry, ...saved.filter((c) => c !== existing)]);
  return { ok, name, characters: loadCharacters() };
}

export function deleteCharacter(id) {
  store(loadCharacters().filter((c) => c.id !== id));
  return loadCharacters();
}
