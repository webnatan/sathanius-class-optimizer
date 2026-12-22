/* Species for the character sheet. In the 2024 rules they give no ability
   increases, so they never change how the calculator orders the scores.

   Species come from the 2024 Player's Handbook unless they have a `source`.
   Trait texts are our own short summaries, not text from the books.

   sizes       the sizes the player can pick from, usual one first
   speed       in feet
   darkvision  range in feet (left out if none)
   hitPoints   extra hit points at level 1 and the trait they come from
   traits      [name, summary] pairs
   option      a choice made with the species (lineage, ancestry, feat...).
               A choice can override `speed` and `darkvision`, and its `note`
               is shown as a trait. */

const EBERRON = "Eberron: Forge of the Artificer";
const RAVENLOFT = "Ravenloft: The Horrors Within";
const WORLD_OF_WARCRAFT = "D&D: World of Warcraft";

const LINEAGE_SPELLS = (three, five) => `${three} at level 3 and ${five} at level 5, each free once per Long Rest.`;

export const SPECIES = [
  {
    name: "Aasimar",
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Celestial Resistance", "Resistance to Necrotic and Radiant damage."],
      ["Healing Hands", "Magic action: heal by touch, d4s equal to your proficiency bonus. Once per Long Rest."],
      ["Light Bearer", "Light cantrip (Charisma)."],
      ["Celestial Revelation", "From level 3: transform for 1 minute for extra damage and wings, light or fear. Once per Long Rest."],
    ],
  },
  {
    name: "Dragonborn",
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Draconic Ancestry",
      choices: [
        ["Black", "Acid"],
        ["Blue", "Lightning"],
        ["Brass", "Fire"],
        ["Bronze", "Lightning"],
        ["Copper", "Acid"],
        ["Gold", "Fire"],
        ["Green", "Poison"],
        ["Red", "Fire"],
        ["Silver", "Cold"],
        ["White", "Cold"],
      ].map(([name, damage]) => ({
        name,
        note: `Your breath deals ${damage} damage, and you have Resistance to it.`,
      })),
    },
    traits: [
      ["Breath Weapon", "Replaces one attack: 1d10 damage in a 15-foot cone or 30-foot line, Dexterity save for half. Uses equal to your proficiency bonus per Long Rest."],
      ["Draconic Flight", "From level 5: wings for 10 minutes. Once per Long Rest."],
    ],
  },
  {
    name: "Dwarf",
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 120,
    hitPoints: { bonus: 1, from: "Dwarven Toughness" },
    traits: [
      ["Dwarven Resilience", "Resistance to Poison damage, and Advantage on saves against being Poisoned."],
      ["Dwarven Toughness", "1 extra hit point per level."],
      ["Stonecunning", "Bonus Action: Tremorsense 60 feet on stone for 10 minutes. Uses equal to your proficiency bonus per Long Rest."],
    ],
  },
  {
    name: "Elf",
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Elven Lineage",
      choices: [
        { name: "Drow", darkvision: 120, note: `Dancing Lights cantrip. ${LINEAGE_SPELLS("Faerie Fire", "Darkness")}` },
        { name: "High Elf", note: `Prestidigitation cantrip, swappable for another Wizard cantrip after a Long Rest. ${LINEAGE_SPELLS("Detect Magic", "Misty Step")}` },
        { name: "Wood Elf", speed: 35, note: `Druidcraft cantrip. ${LINEAGE_SPELLS("Longstrider", "Pass without Trace")}` },
      ],
    },
    traits: [
      ["Fey Ancestry", "Advantage on saves against being Charmed."],
      ["Keen Senses", "Proficiency in Insight, Perception or Survival."],
      ["Trance", "No need for sleep, and magic can't force it. A Long Rest takes 4 hours."],
    ],
  },
  {
    name: "Gnome",
    type: "Humanoid",
    sizes: ["Small"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Gnomish Lineage",
      choices: [
        { name: "Forest Gnome", note: "Minor Illusion cantrip, and free castings of Speak with Animals equal to your proficiency bonus per Long Rest." },
        { name: "Rock Gnome", note: "Mending and Prestidigitation cantrips, and you can build up to three tiny clockwork devices." },
      ],
    },
    traits: [
      ["Gnomish Cunning", "Advantage on Intelligence, Wisdom and Charisma saves."],
    ],
  },
  {
    name: "Goliath",
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 35,
    option: {
      label: "Giant Ancestry",
      choices: [
        { name: "Cloud Giant", note: "Bonus Action: teleport up to 30 feet." },
        { name: "Fire Giant", note: "On a hit: 1d10 extra Fire damage." },
        { name: "Frost Giant", note: "On a hit: 1d6 extra Cold damage, and the target is 10 feet slower for a round." },
        { name: "Hill Giant", note: "On a hit: knock a Large or smaller target Prone." },
        { name: "Stone Giant", note: "Reaction when damaged: reduce it by 1d12 plus your Constitution modifier." },
        { name: "Storm Giant", note: "Reaction when damaged from within 60 feet: deal 1d8 Thunder damage back." },
      ].map((c) => ({ ...c, note: `${c.note} Uses equal to your proficiency bonus per Long Rest.` })),
    },
    traits: [
      ["Powerful Build", "Advantage on checks to end being Grappled, and you carry as if one size larger."],
      ["Large Form", "From level 5: become Large for 10 minutes, with 10 more feet of speed. Once per Long Rest."],
    ],
  },
  {
    name: "Halfling",
    type: "Humanoid",
    sizes: ["Small"],
    speed: 30,
    traits: [
      ["Brave", "Advantage on saves against being Frightened."],
      ["Halfling Nimbleness", "Move through the space of larger creatures."],
      ["Luck", "Reroll a 1 on any d20 Test."],
      ["Naturally Stealthy", "Hide behind creatures larger than you."],
    ],
  },
  {
    name: "Human",
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    option: {
      label: "Versatile feat",
      isFeat: true,
      choices: [
        "Alert",
        "Crafter",
        "Healer",
        "Lucky",
        "Magic Initiate",
        "Musician",
        "Savage Attacker",
        "Skilled",
        "Tavern Brawler",
        "Tough",
      ].map((name) => ({ name, note: "Your extra Origin feat." })),
    },
    traits: [
      ["Resourceful", "Heroic Inspiration after every Long Rest."],
      ["Skillful", "Proficiency in one skill of your choice."],
    ],
  },
  {
    name: "Orc",
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 120,
    traits: [
      ["Adrenaline Rush", "Dash as a Bonus Action and gain Temporary Hit Points equal to your proficiency bonus. That many uses per Short or Long Rest."],
      ["Relentless Endurance", "Drop to 1 Hit Point instead of 0. Once per Long Rest."],
    ],
  },
  {
    name: "Tiefling",
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Fiendish Legacy",
      choices: [
        { name: "Abyssal", note: `Resistance to Poison damage and the Poison Spray cantrip. ${LINEAGE_SPELLS("Ray of Sickness", "Hold Person")}` },
        { name: "Chthonic", note: `Resistance to Necrotic damage and the Chill Touch cantrip. ${LINEAGE_SPELLS("False Life", "Ray of Enfeeblement")}` },
        { name: "Infernal", note: `Resistance to Fire damage and the Fire Bolt cantrip. ${LINEAGE_SPELLS("Hellish Rebuke", "Darkness")}` },
      ],
    },
    traits: [["Otherworldly Presence", "Thaumaturgy cantrip."]],
  },

  /* Eberron: Forge of the Artificer */
  {
    name: "Changeling",
    source: EBERRON,
    type: "Fey",
    sizes: ["Medium", "Small"],
    speed: 30,
    traits: [
      ["Changeling Instincts", "Proficiency in two of Deception, Insight, Intimidation, Performance and Persuasion."],
      ["Shape-Shifter", "Action: change your looks, voice and size. Advantage on Charisma checks while changed."],
    ],
  },
  {
    name: "Kalashtar",
    source: EBERRON,
    type: "Aberration",
    sizes: ["Medium"],
    speed: 30,
    traits: [
      ["Dual Mind", "Advantage on Wisdom and Charisma saves."],
      ["Mental Discipline", "Resistance to Psychic damage."],
      ["Mind Link", "Telepathy out to 10 feet per level."],
      ["Severed from Dreams", "Immune to the Dream spell, and one skill proficiency of your choice each Long Rest."],
    ],
  },
  {
    name: "Khoravar",
    source: EBERRON,
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Fey Ancestry", "Advantage on saves against being Charmed."],
      ["Fey Gift", "Friends cantrip, swappable for a Cleric, Druid or Wizard cantrip after a Long Rest."],
      ["Lethargy Resilience", "Turn a failed save against being Unconscious into a success. Returns after 1d4 Long Rests."],
      ["Skill Versatility", "One skill or tool proficiency, swappable after a Long Rest."],
    ],
  },
  {
    name: "Shifter",
    source: EBERRON,
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Shifting",
      choices: [
        { name: "Beasthide", note: "While shifted: +1 AC. You also gain 1d6 more Temporary Hit Points." },
        { name: "Longtooth", note: "While shifted: bite as a Bonus Action for 1d6 plus your Strength modifier." },
        { name: "Swiftstride", note: "While shifted: 10 more feet of speed, and a 10-foot move as a Reaction." },
        { name: "Wildhunt", note: "While shifted: Advantage on Wisdom checks, and enemies within 30 feet can't have Advantage against you." },
      ],
    },
    traits: [
      ["Shift", "Bonus Action, 1 minute: Temporary Hit Points equal to twice your proficiency bonus. Uses equal to your proficiency bonus per Long Rest."],
      ["Bestial Instincts", "Proficiency in Acrobatics, Athletics, Intimidation or Survival."],
    ],
  },
  {
    name: "Warforged",
    source: EBERRON,
    type: "Construct",
    sizes: ["Medium", "Small"],
    speed: 30,
    traits: [
      ["Construct Resilience", "Resistance to Poison damage, and Advantage on saves against being Poisoned."],
      ["Integrated Protection", "+1 AC, and your armor can't be taken off against your will."],
      ["Sentry's Rest", "No need for sleep, and magic can't force it. A Long Rest takes 6 hours."],
      ["Specialized Design", "One skill and one tool proficiency."],
      ["Tireless", "No Exhaustion from thirst, hunger or suffocation."],
    ],
  },

  /* Ravenloft: The Horrors Within */
  {
    name: "Dhampir",
    source: RAVENLOFT,
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 35,
    darkvision: 60,
    traits: [
      ["Spider Climb", "Climb Speed equal to your Speed. From level 3: walls and ceilings, hands free."],
      ["Trace of Undeath", "Resistance to Necrotic damage."],
      ["Vampiric Bite", "Bite for 1d4 plus your Constitution modifier, and heal or boost your next roll by the damage. Boosts equal to your proficiency bonus per Long Rest."],
    ],
  },
  {
    name: "Hexblood",
    source: RAVENLOFT,
    type: "Fey",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Eerie Token", "Bonus Action: make a token to send messages or see through from up to 10 miles. Once per Long Rest."],
      ["Hex Magic", "Disguise Self and Hex always prepared, each free once per Long Rest."],
    ],
  },
  {
    name: "Lupin",
    source: RAVENLOFT,
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Feral Pounce", "Unarmed Strikes deal Slashing damage. Once per turn, one can both damage and shove."],
      ["Howl", "Bonus Action: foes within 15 feet make a Wisdom save or have Disadvantage on attacks and saves for a round. Uses equal to your proficiency bonus per Long Rest."],
      ["Werewolf Instincts", "Proficiency in Perception, Stealth or Survival."],
    ],
  },
  {
    name: "Reborn",
    source: RAVENLOFT,
    type: "Humanoid",
    sizes: ["Medium", "Small"],
    speed: 30,
    option: {
      label: "Strange Endurance",
      choices: ["Cold", "Necrotic", "Poison"].map((name) => ({ name, note: `Resistance to ${name} damage.` })),
    },
    traits: [
      ["Escaped Death", "Advantage on Death Saving Throws."],
      ["Everlasting", "No need for sleep, and a Long Rest takes 4 hours. No Exhaustion from thirst, hunger or suffocation."],
      ["Knowledge from a Past Life", "One skill proficiency. Add 1d6 to a failed ability check, with uses equal to your proficiency bonus per Long Rest."],
    ],
  },

  /* D&D: World of Warcraft. Its Dwarf, Human and Orc use the same traits as
     the Player's Handbook ones, so they aren't repeated here. */
  {
    name: "Dracthyr",
    source: WORLD_OF_WARCRAFT,
    type: "Dragon",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Gliding Wings", "Glide while falling, and ignore up to 100 feet of a fall's damage."],
      ["Natural Weaponry", "Bonus Action: shove a creature with your wings or tail."],
      ["Visage", "Magic action: switch between your natural form and a humanoid one."],
      ["Draconic Flight", "From level 5: fly for 10 minutes. Once per Long Rest."],
    ],
  },
  {
    name: "Draenei",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Eredar Lineage",
      choices: [
        { name: "Draenei", note: `Resistance to Necrotic damage and the Spare the Dying cantrip. ${LINEAGE_SPELLS("Healing Word", "Prayer of Healing")}` },
        { name: "Krokul", note: `Resistance to Poison damage and the Poison Spray cantrip. ${LINEAGE_SPELLS("Ray of Sickness", "Hold Person")}` },
        { name: "Lightforged", note: `Resistance to Radiant damage and the Sacred Flame cantrip. ${LINEAGE_SPELLS("Guiding Bolt", "Aid")}` },
        { name: "Man'ari", note: `Resistance to Fire damage and the Fire Bolt cantrip. ${LINEAGE_SPELLS("Hellish Rebuke", "Darkness")}` },
      ],
    },
    traits: [["Heroic Presence", "Gain Heroic Inspiration when you cast a lineage spell. Once per Short or Long Rest."]],
  },
  {
    name: "Earthen",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 120,
    traits: [
      ["Azerite Surge", "Replaces one attack: a 15-foot cone that heals allies for 1d10 and deals 1d10 Radiant damage to others, Dexterity save for half. Uses equal to your proficiency bonus per Long Rest."],
      ["Earthen Resilience", "Resistance to Poison damage, and Advantage on saves against being Poisoned."],
      ["Ingest Minerals", "No Exhaustion from hunger."],
      ["Quiet Contemplation", "1 more hit point for each Hit Point Die spent on a Short Rest."],
    ],
  },
  {
    name: "Elf (Azeroth)",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Elven Lineage",
      choices: [
        { name: "Blood Elf", note: `Prestidigitation cantrip, swappable for another Wizard cantrip after a Long Rest. ${LINEAGE_SPELLS("Detect Magic", "Arcane Vigor")}` },
        { name: "High Elf", note: `Prestidigitation cantrip, swappable for another Wizard cantrip after a Long Rest. ${LINEAGE_SPELLS("Detect Magic", "Misty Step")}` },
        { name: "Night Elf", note: `Stealth proficiency, and you can Hide as a Bonus Action in Dim Light or Darkness. ${LINEAGE_SPELLS("Longstrider", "Pass without Trace")}` },
        { name: "Nightborne", darkvision: 120, note: `Arcane Pulse cantrip. ${LINEAGE_SPELLS("Faerie Fire", "Darkness")}` },
        { name: "Void Elf", darkvision: 120, note: `Mind Sliver cantrip. ${LINEAGE_SPELLS("Entropic Embrace", "Misty Step")}` },
      ],
    },
    traits: [
      ["Fey Ancestry", "Advantage on saves against being Charmed."],
      ["Keen Senses", "Proficiency in Insight, Perception or Survival."],
      ["Trance", "No need for sleep, and magic can't force it. A Long Rest takes 4 hours."],
    ],
  },
  {
    name: "Forsaken",
    source: WORLD_OF_WARCRAFT,
    type: "Undead",
    sizes: ["Medium", "Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Deathly Endurance", "Resistance to Necrotic damage."],
      ["Everlasting", "No need for sleep, and a Long Rest takes 4 hours. No Exhaustion from thirst, hunger or suffocation."],
      ["Touch of the Grave", "When you deal damage: extra Necrotic d4s equal to your proficiency bonus, and you heal that much. Once per Long Rest."],
      ["Will of the Forsaken", "Advantage on saves against being Charmed or Frightened."],
    ],
  },
  {
    name: "Gnome (Azeroth)",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Gnomish Cunning", "Advantage on Intelligence, Wisdom and Charisma saves."],
      ["Gnomish Lineage", "Mending and Prestidigitation cantrips, and you can build up to three tiny clockwork devices."],
    ],
  },
  {
    name: "Goblin",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Fey Ancestry", "Advantage on saves against being Charmed."],
      ["Fury of the Small", "Extra damage equal to your proficiency bonus against a larger creature, once per turn. That many uses per Long Rest."],
      ["Nimble Escape", "Disengage or Hide as a Bonus Action."],
    ],
  },
  {
    name: "Haranir",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 120,
    traits: [
      ["Gift of the World Trees", "Proficiency in Nature and Survival."],
      ["Haranir Magic", `Druidcraft and Thorn Whip cantrips. ${LINEAGE_SPELLS("Entangle", "Spike Growth")}`],
    ],
  },
  {
    name: "Mechagnome",
    source: WORLD_OF_WARCRAFT,
    type: "Construct",
    sizes: ["Small"],
    speed: 30,
    traits: [
      ["Built for Success", "Add 1d4 to a d20 Test after rolling. Uses equal to your proficiency bonus per Long Rest."],
      ["Emergency Fail-Safe", "Reaction when Bloodied: spend a Hit Point Die to heal. Once per Short or Long Rest."],
      ["Mechanical Nature", "Resistance to Poison damage, and Advantage on saves against being Paralyzed or Poisoned. No Exhaustion from thirst, hunger or suffocation."],
      ["Sentry's Rest", "No need for sleep. A Long Rest takes 6 hours."],
      ["Specialized Design", "Two tool proficiencies."],
    ],
  },
  {
    name: "Pandaren",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Bouncy", "Resistance to damage from falling."],
      ["Inner Peace", "1 more hit point for each Hit Point Die spent on a Short Rest."],
      ["Quaking Palm", "After you hit with a melee attack, moving away from that creature is safe this turn."],
    ],
  },
  {
    name: "Tauren",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    option: {
      label: "Tauren Lineage",
      choices: [
        { name: "Mulgore Tauren", note: "War stomp in place of an attack: creatures within 5 feet make a Constitution save or are Stunned until your turn ends." },
        { name: "Highmountain Tauren", note: "Action: charge through other creatures without Opportunity Attacks. They make a Strength save or take damage and fall Prone." },
        { name: "Taunka", note: "+1 AC and Resistance to Cold damage." },
      ],
    },
    traits: [
      ["Horns", "Unarmed Strikes can deal 1d6 plus your Strength modifier."],
      ["Goring Rush", "After a Dash of 20 feet or more: an Unarmed Strike as a Bonus Action."],
      ["Hammering Horns", "After a melee hit: shove the target up to 10 feet as a Bonus Action."],
    ],
  },
  {
    name: "Troll",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    option: {
      label: "Troll Lineage",
      choices: [
        { name: "Amani Troll", note: "Regain a Hit Point Die whenever you spend Heroic Inspiration." },
        { name: "Darkspear Troll", note: "Ice, rubble, snow and undergrowth don't slow you on a turn you Dash." },
        { name: "Zandalari Troll", note: "Gain Heroic Inspiration when you roll a 1 on a d20 Test." },
      ],
    },
    traits: [
      ["Bloodied Frenzy", "Advantage on attack rolls while Bloodied."],
      ["Troll Healing", "Hit Point Dice heal their maximum on a Short Rest."],
    ],
  },
  {
    name: "Vulpera",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Small"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Fire Resistance", "Resistance to Fire damage."],
      ["Nose for Trouble", "The first damage you take in each fight is reduced by your level."],
      ["Vulpera Nimbleness", "Move through the space of larger creatures."],
    ],
  },
  {
    name: "Worgen",
    source: WORLD_OF_WARCRAFT,
    type: "Humanoid",
    sizes: ["Medium"],
    speed: 30,
    darkvision: 60,
    traits: [
      ["Darkflight", "Bonus Action, 1 minute: Temporary Hit Points equal to twice your proficiency bonus, 10 more feet of speed and a 10-foot move as a Reaction. Uses equal to your proficiency bonus per Long Rest."],
      ["Necrotic Resistance", "Resistance to Necrotic damage."],
      ["Instinctual Shift", "Use Darkflight without spending an action when you roll Initiative."],
    ],
  },
];

export function findSpecies(name) {
  return SPECIES.find((s) => s.name === name) || null;
}

/* The chosen option of a species (its lineage, ancestry...), or null. */
export function findSpeciesOption(species, optionName) {
  return species?.option?.choices.find((c) => c.name === optionName) || null;
}

/* The chosen size if the species allows it, otherwise its usual one. */
export function resolveSize(species, size) {
  return species ? (species.sizes.includes(size) ? size : species.sizes[0]) : null;
}

/* Everything the sheet shows about a character's species, with the chosen
   option applied, or null without a species. */
export function speciesSheet(character) {
  const species = findSpecies(character.species);
  if (!species) return null;
  const choice = findSpeciesOption(species, character.speciesOption);
  return {
    name: species.name,
    source: species.source,
    type: species.type,
    option: species.option,
    choice,
    size: resolveSize(species, character.size),
    speed: choice?.speed || species.speed,
    darkvision: choice?.darkvision || species.darkvision || 0,
    hitPoints: species.hitPoints,
    feat: species.option?.isFeat && choice ? choice.name : null,
    traits: [
      ...(choice ? [[`${species.option.label}: ${choice.name}`, choice.note]] : []),
      ...species.traits,
    ],
  };
}
