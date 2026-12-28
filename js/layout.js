// Which section of the sheet sits where, and which ones are folded. The container at the top is fixed and not listed here.
// A layout is {zones: {zone: [section, ...]}, folded: {section: true or false}}.
// Zones in page order: a full-width part, two columns, a full-width part, two more columns.
const START = {
  over: ['droid'],
  left: ['health', 'combat', 'ailments', 'equipment'],
  right: ['abilities', 'skills'],
  across: ['force', 'craft'],
  left2: ['feats', 'factions', 'languages'],
  right2: ['gear', 'cybernetics', 'class-abilities', 'features', 'notes'],
};
export const ZONES = Object.keys(START);
export const SECTIONS = Object.values(START).flat();
const OTHER = { left: 'right', right: 'left', left2: 'right2', right2: 'left2' };
const copy = (zones) => Object.fromEntries(ZONES.map((z) => [z, [...zones[z]]]));

export const newLayout = () => ({ zones: copy(START), folded: {} });
export const zoneOf = (layout, id) => ZONES.find((z) => layout.zones[z].includes(id));

// Reads a stored layout. Unknown or repeated sections are dropped, and missing ones go to their usual place.
export function readLayout(saved) {
  const out = { zones: Object.fromEntries(ZONES.map((z) => [z, []])), folded: {} };
  const seen = new Set();
  for (const z of ZONES) {
    for (const id of Array.isArray(saved?.zones?.[z]) ? saved.zones[z] : []) {
      if (!SECTIONS.includes(id) || seen.has(id)) continue;
      seen.add(id);
      out.zones[z].push(id);
    }
  }
  for (const z of ZONES) {
    for (const id of START[z].filter((x) => !seen.has(x)).reverse()) {
      const after = START[z].slice(START[z].indexOf(id) + 1);
      const i = out.zones[z].findIndex((x) => after.includes(x));
      out.zones[z].splice(i < 0 ? out.zones[z].length : i, 0, id);
    }
  }
  for (const [id, v] of Object.entries(saved?.folded || {})) if (typeof v === 'boolean') out.folded[id] = v;
  return out;
}

// Puts a section in a zone, in front of another section or at the end.
export function place(layout, id, zone, before = null) {
  if (id === before) return layout;
  const zones = copy(layout.zones);
  const from = zoneOf(layout, id);
  zones[from] = zones[from].filter((x) => x !== id);
  const i = zones[zone].indexOf(before);
  zones[zone].splice(i < 0 ? zones[zone].length : i, 0, id);
  return { ...layout, zones };
}

// One place up (-1) or down (1). At the end of a zone it goes on into the next one.
export function step(layout, id, dir) {
  const zone = zoneOf(layout, id);
  const list = layout.zones[zone];
  const i = list.indexOf(id);
  if (list[i + dir]) return place(layout, id, zone, dir < 0 ? list[i - 1] : list[i + 2]);
  const next = ZONES[ZONES.indexOf(zone) + dir];
  if (!next) return layout;
  return place(layout, id, next, dir < 0 ? null : layout.zones[next][0]);
}

// To the top of the column beside it. Full-width sections have none.
export function across(layout, id) {
  const other = OTHER[zoneOf(layout, id)];
  return other ? place(layout, id, other, layout.zones[other][0]) : null;
}
