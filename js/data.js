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
  w('Sith sword', 6000, '2d6', '19\u201320', '', 6.5, 0, 'Slashing', 'Large', EXOTIC, M),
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

// ---------- prestige classes (chapter twelve and the revised Dark Side update) ----------

const TEN = Array.from({ length: 10 }, (_, i) => i + 1);
const BEST = TEN;
const MIDDLE = TEN.map((l) => Math.floor((l * 3) / 4));
const STRONG = TEN.map((l) => 2 + Math.floor(l / 2));
const EVEN = [1, 2, 2, 2, 3, 3, 4, 4, 4, 5];
const WEAK = TEN.map((l) => Math.floor(l / 3));
const STEADY = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6];
const LORD = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6];
const REP_FAST = [1, 2, 2, 3, 4, 4, 5, 6, 6, 7];
const REP_HALF = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5];
const REP_HALF_UP = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
const REP_THIRD = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3];
const REP_LATE = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3];
const BONUS = 'Bonus feat', TRAIN = 'Force training (Alter, Control or Sense)', EMPH = 'Skill Emphasis', KNIGHT = 'Knight feat';
const due = (kind, ...levels) => levels.map((l) => [l, kind]);
const list = (text) => text.split(', ');

// saves: [fort, ref, will]. gives: feats received at a level. due: feats to choose at a level.
// needs: bab, rep, dsp, skills, feats, any (one of), jedi (levels), darkRanks, gm (for the GM to judge).
const pc = (die, points, bab, saves, def, rep, skills, needs, more = {}) => ({
  prestige: true, die, points, bab, fort: saves[0], ref: saves[1], will: saves[2], def, rep, skills: list(skills), needs, gives: [], due: [], ...more,
});
const at1 = (...feats) => feats.map((f) => [1, f]);
const FORCE = { force: true };
const JEDI = { force: true, jedi: true };

export const PRESTIGE = {
  'Bounty Hunter': pc('d10', 6, BEST, [EVEN, EVEN, EVEN], EVEN, REP_FAST,
    'Bluff, Climb, Computer Use, Craft, Demolitions, Disguise, Forgery, Gather Information, Hide, Intimidate, Jump, Knowledge, Listen, Move Silently, Profession, Search, Sense Motive, Spot, Survival',
    { bab: 6, skills: { 'Gather Information': 5, Intimidate: 5, 'Move Silently': 5 }, feats: ['Track'] },
    { gives: at1(...wgp('blaster pistols', 'blaster rifles')) }),
  'Crime Lord': pc('d6', 6, [0, 1, 1, 2, 2, 3, 3, 4, 4, 5], [WEAK, EVEN, STRONG], EVEN, REP_FAST,
    'Appraise, Bluff, Computer Use, Craft, Diplomacy, Forgery, Gamble, Gather Information, Intimidate, Knowledge, Profession, Read/Write Language, Sense Motive, Speak Language',
    { skills: { Bluff: 8, Diplomacy: 8, 'Gather Information': 8, 'Sense Motive': 6 }, rep: 2, feats: ['Infamy'] },
    { gives: at1(...wgp('blaster pistols')) }),
  'Elite Trooper': pc('d10', 6, BEST, [STRONG, EVEN, EVEN], EVEN, REP_HALF,
    'Climb, Computer Use, Demolitions, Hide, Intimidate, Jump, Knowledge, Listen, Move Silently, Sense Motive, Spot, Treat Injury',
    { bab: 6, feats: ['Dodge', 'Point Blank Shot', 'Precise Shot'] },
    { gives: at1('Armor Proficiency (light)', 'Armor Proficiency (medium)', 'Armor Proficiency (heavy)', ...wgp('blaster pistols', 'blaster rifles', 'heavy weapons', 'vibro weapons')), due: due('Weapon Focus', 2) }),
  Officer: pc('d8', 6, MIDDLE, [EVEN, EVEN, EVEN], EVEN, REP_HALF_UP,
    'Bluff, Computer Use, Craft, Diplomacy, Gather Information, Intimidate, Knowledge, Read/Write Language, Sense Motive, Speak Language',
    { bab: 4, skills: { Diplomacy: 6 }, rep: 2, gm: ['Belongs to an organization with a military structure'] },
    { gives: at1(...wgp('blaster pistols', 'blaster rifles')), due: due(BONUS, 4, 8) }),
  'Starship Ace': pc('d8', 4, MIDDLE, [EVEN, STRONG, EVEN], STEADY, REP_THIRD,
    'Astrogate, Computer Use, Knowledge, Pilot, Profession, Repair, Spot',
    { bab: 6, skills: { Pilot: 9 }, feats: ['Starship Dodge', 'Starship Operation'] },
    { gives: at1(...wgp('blaster pistols')) }),
  'Jedi Ace': pc('d8', 6, MIDDLE.slice(0, 5), [EVEN.slice(0, 5), STRONG.slice(0, 5), EVEN.slice(0, 5)], [1, 2, 2, 3, 3], [0, 1, 1, 2, 2],
    'Astrogate, Computer Use, Knowledge, Pilot, Profession, Repair, Spot',
    { bab: 4, skills: { Pilot: 6, 'See Force': 4 }, feats: ['Force-Sensitive'], jedi: 1 },
    { ...JEDI, gives: at1('Starship Operation (starfighter)') }),
  'Jedi Investigator': pc('d8', 6, MIDDLE.slice(0, 5), [EVEN.slice(0, 5), EVEN.slice(0, 5), EVEN.slice(0, 5)], [1, 2, 2, 2, 3], [0, 1, 1, 2, 2],
    'Bluff, Climb, Computer Use, Craft, Diplomacy, Gather Information, Intimidate, Jump, Knowledge, Profession, Read/Write Language, Sense Motive, Speak Language, Spot',
    { skills: { 'Enhance Senses': 4, 'Gather Information': 6, Search: 3, 'See Force': 4, 'Sense Motive': 6 }, feats: ['Alter', 'Control', 'Force-Sensitive', 'Sense'], jedi: 1 },
    { ...JEDI, due: due(BONUS, 1), saber: [2] }),
  'Jedi Master': pc('d8', 6, BEST, [STEADY, [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], LORD], STEADY, REP_HALF_UP,
    'Balance, Bluff, Climb, Computer Use, Craft, Diplomacy, Gather Information, Intimidate, Jump, Knowledge, Pilot, Profession, Sense Motive, Treat Injury, Tumble',
    { skills: { 'See Force': 6 }, jedi: 7, otherForceRanks: 20, gm: ['Has trained a Padawan to Jedi Knight, or has 13 or more Jedi levels'] },
    { ...JEDI, due: due(BONUS, 4, 8), saber: [2, 7, 9] }),
  'Dark Side Devotee': pc('d8', 6, MIDDLE, [EVEN, EVEN, STRONG], [2, 3, 3, 3, 4, 4, 4, 5, 5, 5], REP_THIRD,
    'Craft, Handle Animal, Hide, Knowledge, Listen, Move Silently, Profession, Sense Motive, Spot, Survival',
    { bab: 2, skills: { Intimidate: 4 }, feats: ['Force-Sensitive'], dsp: 3 },
    { ...FORCE, gives: at1(...wgp('blaster pistols')), due: [...due(TRAIN, 1, 3, 5), ...due(EMPH, 1, 4, 7, 10)] }),
  'Dark Side Marauder': pc('d10', 4, BEST, [STRONG, STRONG, WEAK], EVEN, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4],
    'Balance, Climb, Craft, Intimidate, Jump, Knowledge, Profession, Survival, Swim, Tumble',
    { bab: 1, skills: { Intimidate: 4 }, feats: ['Force-Sensitive', 'Power Attack'], dsp: 4 },
    { ...FORCE, gives: at1('Armor Proficiency (light)', 'Rage', ...wgp('blaster pistols', 'blaster rifles', 'primitive weapons', 'vibro weapons')), due: [...due(TRAIN, 1, 3, 5), ...due(BONUS, 2, 4, 6, 8, 10)] }),
  "Emperor's Hand": pc('d8', 8, MIDDLE, [WEAK, STRONG, WEAK], EVEN, [0, 0, 0, 1, 1, 1, 2, 2, 2, 2],
    'Bluff, Computer Use, Craft, Demolitions, Disable Device, Disguise, Escape Artist, Gather Information, Hide, Intimidate, Knowledge, Listen, Move Silently, Pilot, Profession, Search, Sleight of Hand, Spot, Survival, Tumble',
    { bab: 4, skills: { Bluff: 4, 'Disable Device': 4, 'Gather Information': 4, Hide: 4, 'Move Silently': 4, 'Sleight of Hand': 4, Survival: 4 }, feats: ['Alertness', 'Point Blank Shot', 'Force-Sensitive'], maxRep: 2, dsp: 2, gm: ['Chosen by the Emperor'] },
    { ...FORCE, due: due(TRAIN, 1, 3, 5) }),
  'Force Witch': pc('d8', 6, MIDDLE, [STEADY, EVEN, STRONG], EVEN, REP_LATE,
    'Climb, Craft, Handle Animal, Hide, Intimidate, Knowledge, Listen, Move Silently, Profession, Ride, Spot, Survival',
    { bab: 1, skills: { Intimidate: 2, 'Knowledge:local': 4, 'Move Object': 4, Fear: 4 }, feats: ['Force-Sensitive', 'Alter', 'Sense'], dsp: 4 },
    { ...FORCE, gives: [[3, 'Control']] }),
  'Imperial Inquisitor': pc('d10', 4, TEN.map((l) => l - 1), [STRONG, EVEN, STRONG], [2, 2, 3, 3, 3, 4, 4, 5, 5, 5], [0, 0, 1, 1, 1, 2, 2, 3, 3, 3],
    'Bluff, Computer Use, Craft, Gather Information, Intimidate, Knowledge, Profession, Sense Motive, Survival, Tumble',
    { bab: 4, skills: { Intimidate: 4, 'See Force': 4, Telepathy: 4, 'Drain Knowledge': 4, Fear: 4 }, feats: ['Force-Sensitive', 'Sense', 'Track'], rep: 2, tainted: true },
    { ...FORCE, due: [...due(TRAIN, 1, 3), ...due(BONUS, 6, 10)], saber: [4, 8] }),
  'Sith Acolyte': pc('d8', 6, [0, 1, 2, 2, 3, 4, 4, 5, 6, 6], [STRONG, EVEN, [2, 3, 4, 4, 5, 6, 6, 7, 8, 8]], EVEN, [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
    'Bluff, Computer Use, Craft, Diplomacy, Gather Information, Intimidate, Knowledge, Profession, Read/Write Language, Sense Motive, Speak Language',
    { bab: 3, skills: { 'Knowledge:sith': 6, 'Read/Write Language:sith': 1, 'See Force': 6 }, darkRanks: 6, feats: ['Force-Sensitive', 'Alter', 'Sense'], dsp: 4 },
    { ...FORCE, gives: [[1, 'Sith Sorcery'], [3, 'Control']], due: [...due('Exotic Weapon Proficiency', 2), ...due(BONUS, 6, 8, 10)], saber: [4, 8] }),
  'Sith Lord': pc('d10', 6, BEST, [STRONG, LORD, LORD], LORD, [1, 1, 1, 2, 2, 2, 3, 3, 3, 4],
    'Bluff, Computer Use, Craft, Diplomacy, Gather Information, Intimidate, Knowledge, Profession, Read/Write Language, Sense Motive, Speak Language',
    { bab: 6, skills: { Battlemind: 6, 'Knowledge:sith': 8, Intimidate: 8, 'Read/Write Language:sith': 1, 'Speak Language:sith': 1 }, darkRanks: 8, feats: ['Force-Sensitive', 'Alter', 'Control', 'Sense'], any: ['Exotic Weapon Proficiency (Sith sword)', 'Exotic Weapon Proficiency (lightsaber)', 'Exotic Weapon Proficiency (double lightsaber)'], rep: 3, dark: true },
    { ...FORCE, due: due(BONUS, 3, 4, 6, 7, 9), saber: [2, 5, 9] }),
  // The update leaves out the Sith warrior's vitality die; d10 is from the original sourcebook.
  'Sith Warrior': pc('d10', 4, BEST, [STRONG, LORD, STEADY], [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], REP_LATE,
    'Climb, Computer Use, Craft, Intimidate, Jump, Knowledge, Profession, Swim, Tumble',
    { bab: 4, skills: { Battlemind: 6, 'Knowledge:sith': 4, Intimidate: 6, 'Read/Write Language:sith': 1 }, darkRanks: 4, feats: ['Force-Sensitive', 'Alter', 'Control'], any: ['Exotic Weapon Proficiency (Sith sword)', 'Exotic Weapon Proficiency (lightsaber)'], rep: 1, dsp: 6 },
    { ...FORCE, gives: [[3, 'Sense']], due: due(BONUS, 2, 4, 6, 8, 10), saber: [3, 6, 10] }),
};

// Skill points per level before Intelligence, for the ordinary classes
export const CLASS_POINTS = {
  Fringer: 6, Noble: 6, Scoundrel: 8, Scout: 6, Soldier: 4, 'Tech Specialist': 4, 'Force Adept': 6, 'Jedi Consular': 6, 'Jedi Guardian': 4,
};

// ---------- feats to choose, and what each feat needs (tables 3-1, 5-1 and 5-2) ----------

// Class levels that let you choose an extra feat
export const CLASS_DUE = {
  Fringer: due(BONUS, 1, 7, 14, 20),
  Noble: due(BONUS, 6, 9, 14, 19),
  Scoundrel: [...due(EMPH, 4, 8, 12, 16, 20), ...due(BONUS, 5, 10, 15)],
  Scout: due(BONUS, 1, 8, 12, 16),
  Soldier: due(BONUS, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20),
  'Tech Specialist': due(EMPH, 1),
  'Force Adept': [...due(TRAIN, 1, 2, 4), ...due(BONUS, 3, 9, 14, 20), ...due(EMPH, 6, 12, 18)],
  'Jedi Consular': [...due(TRAIN, 1, 3, 4), ...due(BONUS, 2, 11, 16), ...due(EMPH, 9, 14, 19)],
  'Jedi Guardian': [...due(TRAIN, 1, 3, 4), ...due(BONUS, 2, 8, 12, 18)],
};
export const KNIGHT_FEAT = KNIGHT; // once, when all Jedi levels together reach 7
export const JEDI_CLASSES = new Set(['Jedi Consular', 'Jedi Guardian', 'Jedi Ace', 'Jedi Investigator', 'Jedi Master']);
export const SITH_CLASSES = new Set(['Sith Acolyte', 'Sith Warrior', 'Sith Lord']);

const feats = (...names) => ({ feats: names });
const FS = 'Force-Sensitive';
export const FEAT_NEEDS = {
  Ambidexterity: { dex: 15 },
  'Armor Proficiency (medium)': feats('Armor Proficiency (light)'),
  'Armor Proficiency (heavy)': feats('Armor Proficiency (light)', 'Armor Proficiency (medium)'),
  'Armor Proficiency (powered)': feats('Armor Proficiency (light)', 'Armor Proficiency (medium)'),
  'Combat Expertise': { int: 13 },
  'Improved Disarm': { int: 13, ...feats('Combat Expertise') },
  'Improved Trip': { int: 13, ...feats('Combat Expertise') },
  'Whirlwind Attack': { dex: 13, int: 13, bab: 4, ...feats('Dodge', 'Mobility', 'Spring Attack', 'Combat Expertise') },
  Dodge: { dex: 13 },
  Mobility: { dex: 13, ...feats('Dodge') },
  'Spring Attack': { dex: 13, bab: 4, ...feats('Dodge', 'Mobility') },
  'Exotic Weapon Proficiency': { bab: 1 },
  'Frightful Presence': { cha: 15, skills: { Intimidate: 9 } },
  'Improved Critical': { bab: 8, proficient: true },
  'Defensive Martial Arts': feats('Martial Arts'),
  'Improved Martial Arts': { bab: 4, ...feats('Martial Arts') },
  'Advanced Martial Arts': { bab: 8, ...feats('Martial Arts', 'Improved Martial Arts') },
  'Far Shot': feats('Point Blank Shot'),
  'Precise Shot': feats('Point Blank Shot'),
  'Rapid Shot': { dex: 13, ...feats('Point Blank Shot') },
  Multishot: { dex: 13, ...feats('Point Blank Shot', 'Rapid Shot') },
  'Shot on the Run': { dex: 13, ...feats('Point Blank Shot', 'Dodge', 'Mobility') },
  'Power Attack': { str: 13 },
  Cleave: { str: 13, ...feats('Power Attack') },
  'Great Cleave': { str: 13, bab: 4, ...feats('Power Attack', 'Cleave') },
  'Improved Bantha Rush': { str: 13, ...feats('Power Attack') },
  Sunder: { str: 13, ...feats('Power Attack') },
  'Quick Draw': { bab: 1 },
  Stamina: { con: 13 },
  'Starship Dodge': { dex: 13, skills: { Pilot: 6 }, ...feats('Starship Operation') },
  'Starship Operation': { skills: { Pilot: 2 } },
  Surgery: { skills: { 'Treat Injury': 4 } },
  'Improved Two-Weapon Fighting': { bab: 9, ...feats('Two-Weapon Fighting', 'Ambidexterity') },
  'Weapon Finesse': { bab: 1, proficient: true },
  'Weapon Focus': { bab: 1, proficient: true },
  'Zero-G Training': { dex: 13, skills: { Tumble: 4 } },
  Alter: { force: 1, ...feats(FS) },
  Control: { force: 1, ...feats(FS) },
  Sense: { force: 1, ...feats(FS) },
  Compassion: feats(FS, 'Alter'),
  Focus: feats(FS, 'Alter', 'Control'),
  'Force Flight': { force: 7, skills: { 'Move Object': 6 }, ...feats(FS, 'Alter') },
  'Force Whirlwind': { int: 13, force: 6, skills: { 'Move Object': 5 }, ...feats(FS, 'Alter') },
  'Mind Trick': feats(FS, 'Alter'),
  Attuned: feats(FS, 'Control'),
  'Burst of Speed': { force: 3, ...feats(FS, 'Control') },
  'Force Speed': { force: 7, ...feats(FS, 'Control', 'Burst of Speed') },
  'Knight Speed': { jedi: 7, ...feats(FS, 'Control', 'Burst of Speed') },
  'Master Speed': { dex: 13, jedi: 11, ...feats(FS, 'Control', 'Burst of Speed') },
  'Dissipate Energy': { force: 4, ...feats(FS, 'Control') },
  'Lightsaber Defense': { dex: 13, force: 3, saber: true, ...feats(FS, 'Control') },
  'Knight Defense': { dex: 13, jedi: 7, saber: true, ...feats(FS, 'Control', 'Lightsaber Defense') },
  'Master Defense': { dex: 13, jedi: 11, saber: true, ...feats(FS, 'Control', 'Lightsaber Defense') },
  Mettle: feats(FS, 'Control'),
  Rage: { dsp: 2, ...feats(FS, 'Control') },
  'Force Mastery': { wis: 15, force: 7, ...feats(FS) },
  'High Force Mastery': { wis: 17, force: 11, ...feats(FS, 'Force Mastery') },
  Aware: feats(FS, 'Sense'),
  'Force Mind': { wis: 15, force: 3, ...feats(FS, 'Sense') },
  'Improved Force Mind': { wis: 15, force: 5, ...feats(FS, 'Sense') },
  'Knight Mind': { wis: 15, jedi: 7, ...feats(FS, 'Sense', 'Force Mind') },
  'Master Mind': { wis: 15, jedi: 11, ...feats(FS, 'Sense', 'Force Mind') },
  Link: feats(FS, 'Sense'),
  Malevolent: feats(FS, 'Sense', 'Alter'),
  Hatred: { dsp: 2, ...feats(FS, 'Alter') },
  'Drain Force': { force: 6, dsp: 6, ...feats(FS, 'Alter', 'Control', 'Sith Sorcery') },
  'Sith Sword Defense': { dex: 13, sith: 3, ...feats(FS, 'Control', 'Exotic Weapon Proficiency (Sith sword)') },
  'Sith Sword Expert Defense': { dex: 13, sith: 5, bab: 5, ...feats(FS, 'Control', 'Exotic Weapon Proficiency (Sith sword)', 'Sith Sword Defense') },
  'Sith Sword Mastery': { dex: 13, sith: 8, bab: 8, ...feats(FS, 'Control', 'Exotic Weapon Proficiency (Sith sword)', 'Sith Sword Defense') },
};
export const KNIGHT_FEATS = ['Burst of Speed', 'Knight Speed', 'Dissipate Energy', 'Lightsaber Defense', 'Knight Defense', 'Force Mastery', 'Force Mind', 'Knight Mind', 'Weapon Focus (lightsaber)'];
export const TRAINING_FEATS = ['Alter', 'Control', 'Sense'];

// ---------- creating a character (chapters one and three) ----------

export const STANDARD_SCORES = [15, 14, 13, 12, 10, 8];
export const SCORE_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 6, 15: 8, 16: 10, 17: 13, 18: 16 };
export const SCORE_POINTS = 25;
// Starting credits: [sides of the die, multiplier]
export const START_CREDITS = {
  Fringer: [4, 500], Noble: [4, 1000], Scoundrel: [6, 500], Scout: [6, 500], Soldier: [6, 500], 'Tech Specialist': [6, 500],
  'Force Adept': [4, 500], 'Jedi Consular': [4, 250], 'Jedi Guardian': [4, 250],
};
