// The house rules: merged skills, the revised Tech Specialist and the craft list.
// They only count on sheets where the switch is on.

// One skill in place of several. A merged skill takes the best bonus among its parts.
export const MERGED = {
  Acrobatics: ['Balance', 'Jump', 'Tumble'],
  Perception: ['Listen', 'Search', 'Spot'],
  Stealth: ['Hide', 'Move Silently'],
};
export const MERGED_INTO = Object.fromEntries(Object.entries(MERGED).flatMap(([name, parts]) => parts.map((p) => [p, name])));

const abilities = '1 Bonus feat, Skill Emphasis; 2 Research; 3 Instant mastery; 4 Tech specialty; 5 Expert; 6 Bonus feat; 8 Tech specialty; 10 Expert; 11 Tech specialty; 12 Bonus feat; 14 Tech specialty; 15 Expert; 16 Instant mastery; 17 Tech specialty; 18 Bonus feat; 19 Tech specialty; 20 Expert';
export const HOUSE_CLASSES = {
  'Tech Specialist': {
    points: 6,
    due: [[1, 'Bonus feat'], [6, 'Bonus feat'], [12, 'Bonus feat'], [18, 'Bonus feat'], [1, 'Skill Emphasis']],
    abilities: abilities.split('; ').flatMap((part) => {
      const [, level, names] = part.match(/^(\d+) (.+)$/);
      return names.split(', ').map((n) => [Number(level), n]);
    }),
  },
};

export const CRAFTS = ['armor', 'droid armor plating', 'art: costumes', 'art: sculptures', 'blaster pistols', 'blaster rifles', 'heavy weapons', 'computers', 'electronic devices', 'holo art', 'droid electronics',
  'cybernetics: implants', 'cybernetics: prosthetics', 'cybernetics: synthetic skin', 'droid structure', 'droid coupling devices', 'droid shields', 'hyperdrives', 'sublight drives', 'repulsorlift engines',
  'lightsabers', 'disruptors', 'flamethrowers', 'slugthrowers', 'exotic weapons', 'explosives', 'medpacs', 'medical devices', 'drugs', 'vibro weapons', 'simple and primitive weapons', 'tools',
  'capital starships', 'space transports', 'starfighters', 'starship shields', 'torpedoes', 'concussion missiles', 'starship blasters', 'turbolasers', 'ion cannons',
  'airspeeders', 'walkers', 'wheeled and tracked vehicles', 'landspeeders', 'vehicle shields'];
