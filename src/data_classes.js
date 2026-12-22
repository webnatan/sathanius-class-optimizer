/* Per-class ability weights used by the optimizer. Higher = more important.

   Classes and subclasses come from the 2024 Player's Handbook unless they
   have a `source` (other 2024-compatible books). Subclasses are chosen at
   level 3.
   `weights` on a subclass overrides only the abilities it lists; the rest
   come from the class. Subclasses without `weights` keep the class priorities.

   `styles` (weapon focus) lets weapon users build on Strength or Dexterity.
   The first style listed is the default. A subclass's `styles` replace the
   class's. Order applied: class weights, then subclass, then style.

   `hitDie` and `saves` (saving throw proficiencies) give the level 1 numbers
   in src/utils/level_one.js.

   `source` names the book for classes and subclasses outside the 2024
   Player's Handbook. */

export const STYLE_NOTES = {
  Strength: "Heavy weapons and armor; Strength drives attacks and damage.",
  Dexterity: "Finesse or ranged weapons in lighter armor; Dexterity drives attacks and AC.",
};

/* Source for subclasses from Forgotten Realms: Heroes of Faerûn. */
const HEROES_OF_FAERUN = "Forgotten Realms: Heroes of Faerûn";

/* Source for subclasses from Ravenloft: The Horrors Within. */
const RAVENLOFT = "Ravenloft: The Horrors Within";

/* Source for subclasses from Arcana Unleashed. */
const ARCANA_UNLEASHED = "Arcana Unleashed";

/* Source for subclasses from D&D: World of Warcraft (it adds no backgrounds). */
const WORLD_OF_WARCRAFT = "D&D: World of Warcraft";

export const CLASS_DATA = [
  {
    // Intelligence caster in light/medium armor; CON and INT saves.
    name: "Artificer",
    hitDie: 8,
    saves: ["CON", "INT"],
    source: "Eberron: Forge of the Artificer",
    weights: { STR: 0, DEX: 3, CON: 3, INT: 6, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Alchemist" },
      {
        name: "Armorer",
        weights: { DEX: 1, CON: 4 },
        note: "Arcane Armor is heavy armor with no Strength requirement, and its weapons use Intelligence: Dexterity matters less, Constitution more.",
      },
      { name: "Artillerist" },
      {
        name: "Battle Smith",
        note: "Magic weapon attacks use Intelligence instead of Strength or Dexterity, so the Artificer priorities still apply.",
      },
      { name: "Cartographer" },
      {
        name: "Reanimator",
        source: RAVENLOFT,
        note: "The companion's AC, attacks and damage use Intelligence, so the Artificer priorities still apply.",
      },
    ],
  },
  {
    name: "Barbarian",
    hitDie: 12,
    saves: ["STR", "CON"],
    weights: { STR: 5, DEX: 2, CON: 4, INT: 0, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Path of the Berserker" },
      { name: "Path of the Wild Heart" },
      { name: "Path of the World Tree" },
      { name: "Path of the Zealot" },
      {
        name: "Path of the Elements",
        source: WORLD_OF_WARCRAFT,
        weights: { CON: 5 },
        note: "Elemental attacks and their save DC use Constitution, so it matters as much as Strength.",
      },
      { name: "Path of the Spiritual Guardian", source: WORLD_OF_WARCRAFT },
    ],
  },
  {
    name: "Bard",
    hitDie: 8,
    saves: ["DEX", "CHA"],
    weights: { STR: 0, DEX: 2, CON: 2, INT: 1, WIS: 1, CHA: 5 },
    subclasses: [
      {
        name: "College of Dance",
        weights: { DEX: 4 },
        note: "Unarmored defense and unarmed strikes use Dexterity.",
      },
      { name: "College of Glamour" },
      { name: "College of Lore" },
      { name: "College of the Moon", source: HEROES_OF_FAERUN },
      {
        name: "College of Valor",
        weights: { DEX: 3, CON: 3 },
        styles: {
          Dexterity: { STR: 0, DEX: 3 },
          Strength: { STR: 3, DEX: 1 },
        },
        note: "Armored front-liner with weapon attacks: Dexterity and Constitution matter more.",
      },
      {
        name: "College of Spirits",
        source: RAVENLOFT,
        note: "Spirit effects and their save DC use Charisma, so the Bard priorities still apply.",
      },
    ],
  },
  {
    name: "Cleric",
    hitDie: 8,
    saves: ["WIS", "CHA"],
    weights: { STR: 1, DEX: 1, CON: 3, INT: 0, WIS: 5, CHA: 2 },
    subclasses: [
      { name: "Knowledge Domain", source: HEROES_OF_FAERUN },
      { name: "Life Domain" },
      { name: "Light Domain" },
      {
        name: "Trickery Domain",
        weights: { DEX: 2 },
        note: "Stealthy trickster: Dexterity matters a little more.",
      },
      {
        name: "War Domain",
        weights: { STR: 3, CON: 4 },
        styles: {
          Strength: { STR: 3, DEX: 1 },
          Dexterity: { STR: 0, DEX: 3 },
        },
        note: "Weapon-focused front-liner: Strength and Constitution matter more.",
      },
      {
        name: "Grave Domain",
        source: RAVENLOFT,
        note: "Its protective reaction scales with Wisdom, so the Cleric priorities still apply.",
      },
      {
        name: "Arcana Domain",
        source: ARCANA_UNLEASHED,
        note: "Adds Wizard spells to your Cleric magic, so the Cleric priorities still apply.",
      },
      {
        name: "Discipline Domain",
        source: WORLD_OF_WARCRAFT,
        note: "Attacks, healing and barriers all use Wisdom, so the Cleric priorities still apply.",
      },
      {
        name: "Shadow Domain",
        source: WORLD_OF_WARCRAFT,
        note: "Damage features scale with Wisdom, so the Cleric priorities still apply.",
      },
    ],
  },
  {
    name: "Druid",
    hitDie: 8,
    saves: ["INT", "WIS"],
    weights: { STR: 0, DEX: 2, CON: 3, INT: 1, WIS: 5, CHA: 1 },
    subclasses: [
      { name: "Circle of the Land" },
      {
        name: "Circle of the Moon",
        weights: { CON: 4 },
        note: "Fights in Wild Shape: Constitution matters more.",
      },
      { name: "Circle of the Sea" },
      { name: "Circle of the Stars" },
    ],
  },
  {
    name: "Fighter",
    hitDie: 10,
    saves: ["STR", "CON"],
    weights: { STR: 4, DEX: 3, CON: 4, INT: 1, WIS: 1, CHA: 0 },
    styles: {
      Strength: { STR: 5, DEX: 1 },
      Dexterity: { STR: 0, DEX: 5 },
    },
    subclasses: [
      {
        name: "Banneret",
        source: HEROES_OF_FAERUN,
        weights: { CHA: 2 },
        note: "Rallies allies: Charisma sets how many allies its features reach.",
      },
      { name: "Battle Master" },
      { name: "Champion" },
      {
        name: "Eldritch Knight",
        weights: { INT: 4 },
        note: "Casts wizard spells: Intelligence becomes important.",
      },
      {
        name: "Psi Warrior",
        weights: { INT: 3 },
        note: "Psionic powers use Intelligence.",
      },
      {
        name: "Arcane Archer",
        source: ARCANA_UNLEASHED,
        weights: { INT: 3 },
        styles: {
          Dexterity: { STR: 0, DEX: 5 },
        },
        note: "Arcane Shot works only with ranged weapons, and Intelligence sets its uses and save DC: Dexterity comes first and Intelligence matters more.",
      },
    ],
  },
  {
    name: "Monk",
    hitDie: 8,
    saves: ["STR", "DEX"],
    weights: { STR: 1, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 },
    subclasses: [
      { name: "Warrior of Mercy" },
      { name: "Warrior of Shadow" },
      { name: "Warrior of the Elements" },
      { name: "Warrior of the Open Hand" },
      {
        name: "Warrior of the Mystic Arts",
        source: ARCANA_UNLEASHED,
        note: "Casts Sorcerer spells with Wisdom, so the Monk priorities still apply.",
      },
      {
        name: "Warrior of Mystic Brews",
        source: WORLD_OF_WARCRAFT,
        note: "Brews use Wisdom for their save DC and healing dice, so the Monk priorities still apply.",
      },
    ],
  },
  {
    name: "Paladin",
    hitDie: 10,
    saves: ["WIS", "CHA"],
    weights: { STR: 4, DEX: 0, CON: 3, INT: 0, WIS: 1, CHA: 5 },
    styles: {
      Strength: { STR: 4, DEX: 0 },
      Dexterity: { STR: 0, DEX: 4 },
    },
    subclasses: [
      { name: "Oath of Devotion" },
      { name: "Oath of Glory" },
      { name: "Oath of the Ancients" },
      {
        name: "Oath of the Noble Genies",
        source: HEROES_OF_FAERUN,
        styles: {
          Dexterity: { STR: 0, DEX: 4 },
          Strength: { STR: 4, DEX: 2 },
        },
        note: "Without armor, AC is 10 + Dexterity + Charisma: Dexterity matters more.",
      },
      { name: "Oath of Vengeance" },
      {
        name: "Oath of the Ebon Blade",
        source: WORLD_OF_WARCRAFT,
        note: "Death Coil uses Charisma and runes go on a melee weapon, so the Paladin priorities still apply.",
      },
      {
        name: "Oath of the Holy",
        source: WORLD_OF_WARCRAFT,
        note: "Healing spells use Charisma, so the Paladin priorities still apply.",
      },
    ],
  },
  {
    name: "Ranger",
    hitDie: 10,
    saves: ["STR", "DEX"],
    weights: { STR: 2, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 },
    styles: {
      Dexterity: { STR: 0, DEX: 5 },
      Strength: { STR: 5, DEX: 2 },
    },
    subclasses: [
      {
        name: "Beast Master",
        weights: { WIS: 5 },
        note: "Your beast companion scales with Wisdom.",
      },
      {
        name: "Fey Wanderer",
        weights: { WIS: 5 },
        note: "Fey features add Wisdom to social checks and attacks.",
      },
      {
        name: "Gloom Stalker",
        weights: { WIS: 5 },
        note: "Ambush features scale with Wisdom.",
      },
      { name: "Hunter" },
      {
        name: "Winter Walker",
        source: HEROES_OF_FAERUN,
        weights: { WIS: 5 },
        note: "Healing and stunning features scale with Wisdom.",
      },
      {
        name: "Hollow Warden",
        source: RAVENLOFT,
        weights: { WIS: 5 },
        note: "Its fear aura, healing and Constitution saves scale with Wisdom.",
      },
      {
        name: "Demon Hunter",
        source: WORLD_OF_WARCRAFT,
        weights: { WIS: 5 },
        note: "Soul fragments, their damage and healing scale with Wisdom.",
      },
    ],
  },
  {
    name: "Rogue",
    hitDie: 8,
    saves: ["DEX", "INT"],
    weights: { STR: 0, DEX: 6, CON: 2, INT: 2, WIS: 1, CHA: 1 },
    subclasses: [
      {
        name: "Arcane Trickster",
        weights: { INT: 4 },
        note: "Casts wizard spells: Intelligence becomes important.",
      },
      { name: "Assassin" },
      {
        name: "Scion of the Three",
        source: HEROES_OF_FAERUN,
        weights: { INT: 3 },
        note: "Bloodthirst uses, aura damage and its cantrip use Intelligence.",
      },
      { name: "Soulknife" },
      { name: "Thief" },
      {
        name: "Phantom",
        source: RAVENLOFT,
        note: "Dexterity sets how often you can deal its extra damage, so the Rogue priorities still apply.",
      },
      {
        name: "Swashbuckler",
        source: WORLD_OF_WARCRAFT,
        weights: { CON: 3, INT: 1, CHA: 2 },
        note: "Melee duelist that adds Charisma to Initiative: Constitution and Charisma matter more than Intelligence.",
      },
    ],
  },
  {
    name: "Sorcerer",
    hitDie: 6,
    saves: ["CON", "CHA"],
    weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 },
    subclasses: [
      { name: "Aberrant Sorcery" },
      { name: "Clockwork Sorcery" },
      { name: "Draconic Sorcery" },
      { name: "Spellfire Sorcery", source: HEROES_OF_FAERUN },
      { name: "Wild Magic Sorcery" },
      {
        name: "Shadow Sorcery",
        source: RAVENLOFT,
        note: "Surviving at 0 Hit Points uses a Charisma save, so the Sorcerer priorities still apply.",
      },
    ],
  },
  {
    name: "Warlock",
    hitDie: 8,
    saves: ["WIS", "CHA"],
    weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 },
    subclasses: [
      { name: "Archfey Patron" },
      { name: "Celestial Patron" },
      { name: "Fiend Patron" },
      { name: "Great Old One Patron" },
      {
        name: "Undead Patron",
        source: RAVENLOFT,
        note: "Charisma sets how often you can use Form of Dread and how hard its fear is to resist, so the Warlock priorities still apply.",
      },
      {
        name: "Vestige Patron",
        source: ARCANA_UNLEASHED,
        note: "Your companion's Armor Class, attacks and damage scale with Charisma, so the Warlock priorities still apply.",
      },
    ],
  },
  {
    name: "Wizard",
    hitDie: 6,
    saves: ["INT", "WIS"],
    weights: { STR: 0, DEX: 2, CON: 3, INT: 6, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Abjurer" },
      {
        name: "Bladesinger",
        source: HEROES_OF_FAERUN,
        weights: { CON: 4 },
        note: "Bladesong uses Intelligence for weapon attacks and AC; melee range makes Constitution matter more.",
      },
      { name: "Diviner" },
      { name: "Evoker" },
      { name: "Illusionist" },
      {
        name: "Conjurer",
        source: ARCANA_UNLEASHED,
        note: "Intelligence sets how often you can teleport, so the Wizard priorities still apply.",
      },
      {
        name: "Enchanter",
        source: ARCANA_UNLEASHED,
        note: "Adds Intelligence to a social skill and uses it to charm others, so the Wizard priorities still apply.",
      },
      {
        name: "Necromancer",
        source: ARCANA_UNLEASHED,
        note: "Your undead gain Hit Points and damage from Intelligence, so the Wizard priorities still apply.",
      },
      {
        name: "Transmuter",
        source: ARCANA_UNLEASHED,
        note: "Intelligence sets how often you can boost Transmutation spells, so the Wizard priorities still apply.",
      },
    ],
  },
];

export function findClass(className) {
  return CLASS_DATA.find((c) => c.name === className) || null;
}

function findSubclass(cls, subclassName) {
  return cls?.subclasses?.find((s) => s.name === subclassName) || null;
}

/* Weapon focus options for a class/subclass, default first ([] if none). */
export function availableStyles(className, subclassName) {
  const cls = findClass(className);
  const styles = findSubclass(cls, subclassName)?.styles || cls?.styles;
  return styles ? Object.keys(styles) : [];
}

/* The chosen style if it applies, otherwise the default (or null). */
export function resolveStyle(className, subclassName, styleName) {
  const styles = availableStyles(className, subclassName);
  return styles.includes(styleName) ? styleName : styles[0] || null;
}

/* Weights for a class with subclass and weapon focus overrides applied. */
export function effectiveWeights(className, subclassName, styleName) {
  const cls = findClass(className);
  if (!cls) return null;
  const sub = findSubclass(cls, subclassName);
  const styles = sub?.styles || cls.styles || {};
  const style = resolveStyle(className, subclassName, styleName);
  return {
    ...cls.weights,
    ...(sub?.weights || {}),
    ...(style ? styles[style] : {}),
  };
}

/* Abilities ordered from most to least important (ties keep STR..CHA order). */
export function classPriority(className, subclassName, styleName) {
  const w = effectiveWeights(className, subclassName, styleName);
  if (!w) return [];
  return Object.keys(w).sort((a, b) => w[b] - w[a]);
}
