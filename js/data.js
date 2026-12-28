// Reference tables for the automatic parts of the sheet: names and numbers only.

// ---------- species (chapter two) ----------

// A bonus is [target, amount]. Targets: fort, ref, will, init, defense, or a skill name;
// "Knowledge:wilderness" only fits a Knowledge row whose specialty contains that word.
const species = (bonuses = [], more = {}) => ({ size: 'Medium', speed: 10, feats: [], notes: [], bonuses, ...more });
const basic = (own) => [[own, true], ['Basic', true]];

export const SPECIES_TRAITS = {
  Human: species([], { languages: [['Basic', true]], notes: ['One extra feat at 1st level; 4 extra skill points at 1st level and 1 more each level after.'] }),
  Bothan: species([['Gather Information', 2], ['Spot', 2]], { languages: basic('Bothese') }),
  Cerean: species([['init', 2]], { languages: basic('Cerean') }),
  Duros: species([], { feats: ['Spacer'], languages: basic('Durese') }),
  Ewok: species([['Hide', 4]], {
    size: 'Small', speed: 6, feats: ['Alertness', 'Weapon Group Proficiency (primitive weapons)', 'Weapon Group Proficiency (simple weapons)'],
    replacesWeaponFeats: true, languages: [['Ewokese', false]],
  }),
  Gamorrean: species([['fort', 2]], {
    feats: ['Power Attack', 'Weapon Group Proficiency (primitive weapons)', 'Weapon Group Proficiency (simple weapons)'],
    replacesWeaponFeats: true, languages: [['Gamorrean', false]],
  }),
  Gungan: species([['Swim', 4], ['Listen', 2], ['ref', 1]], { languages: basic('Gungan'), notes: ['Low-light vision.', 'Holds breath for 25 × Constitution rounds.'] }),
  Ithorian: species([['Knowledge:wilderness', 2], ['Survival', 4], ['will', 1]], { languages: basic('Ithorese') }),
  'Kel Dor': species([], { languages: basic('Kel Dor'), notes: ['Low-light vision.', 'Needs a breath mask and goggles away from home.'] }),
  'Mon Calamari': species([['Swim', 4]], {
    languages: basic('Mon Calamarian'),
    notes: ['+4 on one Craft skill of your choice: enter it in that skill\'s Misc.', 'Will saves +1 in moist places, −1 in dry ones.', 'Low-light vision. Breathes underwater.'],
  }),
  Quarren: species([['Swim', 4]], { languages: basic('Quarrenese'), notes: ['Breathes underwater.'] }),
  Rodian: species([['Listen', 2], ['Search', 2], ['Spot', 2]], { feats: ['Track'], languages: basic('Rodese') }),
  Sullustan: species([['Climb', 2], ['Listen', 2]], { languages: basic('Sullustese'), notes: ['Darkvision 20 m.'] }),
  Trandoshan: species([['defense', 1]], { languages: basic('Dosh'), notes: ['Darkvision 20 m.'] }),
  "Twi'lek": species([['fort', 1]], { languages: [...basic('Ryl'), ['Lekku', false]], notes: ['Low-light vision.'] }),
  Wookiee: species([['Climb', 2], ['Intimidate', 4]], {
    languages: [['Shyriiwook', true], ['Basic (understands and reads, cannot speak)', true]],
    notes: ['Rage: +4 Strength, +2 vitality per level, +2 Fortitude and Will, −2 Defense for 5 + Con modifier rounds, then fatigued.', 'Recovers vitality and wounds at twice the normal rate.'],
  }),
  Zabrak: species([['fort', 2], ['will', 2]], { languages: basic('Zabrak') }),
};

// ---------- feats (chapter five) ----------

// [target, amount, bonus type]. Bonuses of the same type do not add up; synergy and dodge do.
const apt = (...skills) => skills.map((s) => [s, 2, 'aptitude']);
export const FEAT_BONUSES = {
  Acrobatic: apt('Jump', 'Tumble'),
  Alertness: apt('Listen', 'Spot'),
  'Animal Affinity': apt('Handle Animal', 'Ride'),
  Athletic: apt('Climb', 'Swim'),
  Cautious: apt('Demolitions', 'Disable Device'),
  'Defensive Martial Arts': [['defense', 2, 'dodge']],
  Fame: [['rep', 3, 'fame']],
  Infamy: [['rep', 3, 'fame']],
  Gearhead: apt('Repair', 'Computer Use'),
  'Great Fortitude': [['fort', 2, 'synergy']],
  Headstrong: [['will', 1, 'synergy'], ['Intimidate', 2, 'synergy']],
  'Improved Initiative': [['init', 4, 'circumstance']],
  'Iron Will': [['will', 2, 'synergy']],
  'Lightning Reflexes': [['ref', 2, 'synergy']],
  'Low Profile': [['rep', -2, '']],
  Mimic: apt('Disguise', 'Entertain:comedy', 'Entertain:drama', 'Entertain:impersonation', 'Entertain:storytelling'),
  Nimble: apt('Escape Artist', 'Sleight of Hand'),
  Persuasive: apt('Bluff', 'Intimidate'),
  Quickness: [['vitality', 3, '']],
  Rugged: [['fort', 1, 'synergy'], ['Survival', 2, 'synergy']],
  'Sharp-Eyed': apt('Search', 'Sense Motive'),
  Spacer: apt('Astrogate', 'Pilot'),
  Steady: [['ref', 1, 'synergy'], ['Balance', 2, 'synergy']],
  Stealthy: apt('Hide', 'Move Silently'),
  Toughness: [['wounds', 3, '']],
  Trick: apt('Bluff', 'Gamble'),
  Trustworthy: apt('Diplomacy', 'Gather Information'),
  Attuned: apt('Enhance Ability', 'Heal Self'),
  Aware: apt('Enhance Senses', 'See Force'),
  Compassion: apt('Empathy', 'Heal Another'),
  Focus: apt('Force Stealth', 'Force Strike'),
  Link: apt('Farseeing', 'Telepathy'),
  Malevolent: apt('Fear', 'Force Grip'),
  Mettle: apt('Battlemind', 'Force Defense'),
  'Mind Trick': apt('Affect Mind', 'Illusion'),
};
// Taking these more than once adds up.
export const REPEATABLE = new Set(['Quickness', 'Toughness']);

export const WEAPON_GROUPS = ['blaster pistols', 'blaster rifles', 'heavy weapons', 'primitive weapons', 'simple weapons', 'slugthrowers', 'vehicle weapons', 'vibro weapons'];
const wgp = (...groups) => groups.map((g) => `Weapon Group Proficiency (${g})`);
const JEDI_FEATS = ['Exotic Weapon Proficiency (lightsaber)', 'Force-Sensitive', ...wgp('blaster pistols', 'simple weapons')];
// Feats every member of the class starts with (tables 3-2 to 3-9)
export const CLASS_FEATS = {
  Fringer: wgp('primitive weapons', 'simple weapons'),
  Noble: wgp('blaster pistols', 'simple weapons'),
  Scoundrel: wgp('blaster pistols', 'simple weapons'),
  Scout: wgp('blaster pistols', 'blaster rifles', 'simple weapons'),
  Soldier: ['Armor Proficiency (light)', ...wgp('blaster pistols', 'blaster rifles', 'heavy weapons', 'simple weapons', 'vibro weapons')],
  'Tech Specialist': wgp('simple weapons'),
  'Force Adept': ['Force-Sensitive', ...wgp('primitive weapons', 'simple weapons')],
  'Jedi Consular': JEDI_FEATS,
  'Jedi Guardian': JEDI_FEATS,
};
// Class levels at which lightsaber damage goes up by 1d8
export const SABER_LEVELS = { 'Jedi Consular': [6, 12, 18], 'Jedi Guardian': [5, 10, 15, 20] };

// ---------- weapons and armor (tables 7-2 and 7-3) ----------

// kind: melee, ranged (Dexterity, no Strength to damage) or thrown (Dexterity to hit, Strength to damage)
const w = (name, cost, damage, critical, range, weight, stun, type, size, group, kind, more = {}) => ({
  name, cost, damage, critical, range, weight, type, size, group, kind, special: stun ? `Stun DC ${stun}` : '', ...more,
});
const M = 'melee', RG = 'ranged', TH = 'thrown';
const PISTOL = 'blaster pistols', RIFLE = 'blaster rifles', HEAVY = 'heavy weapons', PRIM = 'primitive weapons', SIMPLE = 'simple weapons', SLUG = 'slugthrowers', VIBRO = 'vibro weapons', EXOTIC = 'exotic';
const fire = (modes) => ({ fire: modes }); // M multifire, A autofire
export const WEAPONS = [
  w('Unarmed strike', 0, '1d3', '20', '', 0, 0, 'Bludgeoning', '', SIMPLE, M),
  w('Atlatl', 50, '2d4', '20', '10 m', 1.5, 0, 'Bludgeoning', 'Medium', EXOTIC, M),
  w('Cesta', 100, '2d4', '20', '20 m', 1.8, 0, 'Bludgeoning', 'Large', EXOTIC, M),
  w('Energy ball', 20, '2d8', '', '', 0.035, 0, 'Energy', 'Small', EXOTIC, TH, { noStrength: true }),
  w('Club or baton', 15, '1d6', '20', '2 m', 1.5, 0, 'Bludgeoning', 'Medium', SIMPLE, M),
  w('Combat gloves', 200, '1d3+2', '20', '', 1, 0, 'Bludgeoning', '', SIMPLE, M),
  w('Force pike', 500, '2d8', '20', '', 1.8, 15, 'Slashing', 'Large', VIBRO, M),
  w('Gaderffii', 50, '1d8/1d6', '20', '', 2, 0, 'Slashing/piercing', 'Large', EXOTIC, M, { double: true }),
  w('Knife', 25, '1d4', '20', '2 m', 1, 0, 'Piercing', 'Small', SIMPLE, M),
  w('Lightsaber', 3000, '2d8', '19\u201320', '', 1, 0, 'Energy', 'Medium', EXOTIC, M, { saber: true }),
  w('Lightsaber, double', 7000, '2d8/2d8', '19\u201320', '', 2, 0, 'Energy', 'Medium', EXOTIC, M, { saber: true, double: true }),
  w('Longsword', 150, '1d8', '20', '', 2, 0, 'Slashing', 'Medium', EXOTIC, M),
  w('Mace, light', 50, '1d6', '20', '', 2.5, 0, 'Bludgeoning', 'Small', SIMPLE, M),
  w('Quarterstaff', 65, '1d6/1d6', '20', '', 1.8, 0, 'Bludgeoning', 'Large', SIMPLE, M, { double: true }),
  w('Spear', 60, '1d8', '20', '4 m', 1.5, 0, 'Piercing', 'Medium', PRIM, M),
  w('Stun baton', 500, '', '', '', 1.8, 15, 'Bludgeoning', 'Medium', SIMPLE, M),
  w('Vibro-ax', 500, '2d10', '20', '', 2, 0, 'Slashing', 'Large', VIBRO, M),
  w('Vibroblade', 250, '2d6', '20', '', 1.8, 0, 'Slashing', 'Medium', VIBRO, M),
  w('Vibrodagger', 200, '2d4', '20', '', 1, 0, 'Slashing', 'Small', VIBRO, M),
  w('Blaster pistol', 500, '3d6', '20', '10 m', 1, 15, 'Energy', 'Small', PISTOL, RG, fire('M')),
  w('Blaster pistol, heavy', 750, '3d8', '20', '8 m', 1.3, 18, 'Energy', 'Medium', PISTOL, RG, fire('M')),
  w('Blaster pistol, hold-out', 300, '3d4', '20', '4 m', 0.5, 10, 'Energy', 'Tiny', PISTOL, RG),
  w('Blaster pistol, sporting', 300, '3d4', '20', '8 m', 1, 12, 'Energy', 'Small', PISTOL, RG),
  w('Ion gun, pistol', 250, '3d6', '20', '8 m', 1, 15, 'Energy', 'Small', PISTOL, RG),
  w('Blaster carbine', 900, '3d8', '19\u201320', '20 m', 2.2, 15, 'Energy', 'Medium', RIFLE, RG, fire('M')),
  w('Blaster rifle', 1000, '3d8', '19\u201320', '30 m', 4.5, 18, 'Energy', 'Medium', RIFLE, RG, fire('M')),
  w('Blaster rifle, sporting', 800, '3d6', '19\u201320', '40 m', 4, 15, 'Energy', 'Medium', RIFLE, RG),
  w('Blaster, light repeating', 2000, '3d8', '19\u201320', '40 m', 6, 0, 'Energy', 'Large', RIFLE, RG, fire('MA')),
  w('Ion gun, rifle', 800, '3d8', '19\u201320', '30 m', 3.1, 18, 'Energy', 'Medium', RIFLE, RG),
  w('Blaster cannon', 3000, '4d8', '19\u201320', '40 m', 18, 0, 'Energy', 'Large', HEAVY, RG),
  w('Blaster, heavy repeating', 4000, '4d8', '19\u201320', '30 m', 12, 0, 'Energy', 'Large', HEAVY, RG, fire('MA')),
  w('Blaster, E-Web repeating', 8000, '6d8', '19\u201320', '80 m', 38, 0, 'Energy', 'Large', HEAVY, RG, fire('MA')),
  w('Slugthrower, pistol', 275, '2d6', '20', '10 m', 1.4, 0, 'Piercing', 'Small', SLUG, RG, fire('M')),
  w('Slugthrower, rifle', 300, '2d8', '20', '20 m', 4, 0, 'Piercing', 'Medium', SLUG, RG, fire('M')),
  w('Bowcaster', 1500, '3d10', '19\u201320', '10 m', 8, 0, 'Energy', 'Large', EXOTIC, RG),
  w('Bow', 300, '1d8', '20', '12 m', 1.4, 0, 'Piercing', 'Medium', PRIM, RG, { strength: true }),
  w('Sling', 35, '1d4', '20', '6 m', 0.3, 0, 'Bludgeoning', 'Small', PRIM, RG, { strength: true }),
  w('Grenade, frag', 500, '4d6+1', '20', '4 m', 0.5, 0, 'Slashing', 'Tiny', SIMPLE, TH, { noStrength: true, special: 'Burst 4 m' }),
  w('Grenade, stun', 600, '', '', '4 m', 0.5, 0, 'Energy', 'Tiny', SIMPLE, TH, { noStrength: true, special: 'Burst 4 m, stun DC 15 (12 farther out)' }),
  w('Thermal detonator', 2000, '8d6+6', '20', '4 m', 0.5, 0, 'Energy', 'Tiny', SIMPLE, TH, { noStrength: true, special: 'Burst 8 m' }),
  w('Net', 25, '', '', '2 m', 4.5, 0, '', 'Medium', PRIM, TH, { noStrength: true }),
  w('Electro-net', 300, '', '', '2 m', 7, 12, '', 'Medium', EXOTIC, TH, { noStrength: true }),
];

const ar = (name, type, cost, dr, maxDex, penalty, speed, weight) => ({ name, type, cost, dr, maxDex, penalty, speed, weight });
export const ARMOR = [ // speed: [for base 10 m, for base 6 m]
  ar('Blast helmet and vest', 'Light', 500, 2, 5, -1, [10, 6], 3),
  ar('Combat jumpsuit', 'Light', 1500, 3, 4, -3, [10, 6], 8),
  ar('Padded flight suit', 'Light', 800, 2, 4, -2, [10, 6], 5),
  ar('Armored flight suit', 'Medium', 4000, 4, 3, -4, [8, 4], 20),
  ar('Battle armor, padded', 'Medium', 2000, 4, 3, -4, [8, 4], 13),
  ar('Battle armor, medium', 'Medium', 6000, 5, 2, -5, [8, 4], 16),
  ar('Armored spacesuit', 'Heavy', 10000, 6, 1, -6, [6, 2], 45),
  ar('Battle armor, heavy', 'Heavy', 12000, 7, 0, -7, [6, 2], 35),
  ar('Corellian powersuit', 'Powered', 10000, 4, 0, -4, [8, 4], 18),
  ar('Stormtrooper armor', 'Powered', 8000, 5, 2, -2, [8, 4], 16),
  ar('Battleframe', 'Powered', 12000, 3, 0, -8, [6, 2], 20),
];
