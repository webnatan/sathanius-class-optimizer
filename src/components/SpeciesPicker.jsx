import { SPECIES, findSpecies, resolveSize } from "../data_species.js";

/* Species grouped by book for the dropdown, Player's Handbook first. */
const SPECIES_GROUPS = SPECIES.reduce((groups, s) => {
  (groups[s.source || "Player's Handbook"] ||= []).push(s.name);
  return groups;
}, {});

/* Species, its lineage (or other choice) and size, for the character sheet. */
export default function SpeciesPicker({ value, onChange, fieldCls, chipCls }) {
  const species = findSpecies(value.species);
  const size = resolveSize(species, value.size);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div className="min-w-0">
        <label htmlFor="species" className="block text-xs text-muted">Species</label>
        <select
          id="species"
          value={value.species}
          onChange={(e) => onChange({ species: e.target.value, speciesOption: "", size: "" })}
          className={`mt-1 w-full p-2 text-sm ${fieldCls}`}
        >
          <option value="">— Choose Species —</option>
          {Object.entries(SPECIES_GROUPS).map(([book, names]) => (
            <optgroup key={book} label={book}>
              {names.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {species?.source && (
          <p className="mt-1 text-xs italic text-muted">From {species.source}</p>
        )}
      </div>

      {species?.option && (
        <div className="min-w-0">
          <label htmlFor="species-option" className="block text-xs text-muted">
            {species.option.label}
          </label>
          <select
            id="species-option"
            value={value.speciesOption}
            onChange={(e) => onChange({ ...value, speciesOption: e.target.value })}
            className={`mt-1 w-full p-2 text-sm ${fieldCls}`}
          >
            <option value="">— Choose —</option>
            {species.option.choices.map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      )}

      {species && species.sizes.length > 1 && (
        <div>
          <div className="text-xs text-muted" id="species-size">Size</div>
          <div className="mt-1 flex gap-2" role="group" aria-labelledby="species-size">
            {species.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ ...value, size: s })}
                aria-pressed={size === s}
                className={`text-sm ${chipCls(size === s)}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
