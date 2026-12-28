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
