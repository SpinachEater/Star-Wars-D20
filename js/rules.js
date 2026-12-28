// Game data and calculations. No DOM and no storage in here, so it can be tested on its own.
// Numbers follow the 2002 Revised Core Rulebook; table numbers are noted beside each block.

import { SPECIES_TRAITS, FEAT_BONUSES, REPEATABLE, CLASS_FEATS } from './data.js';

export const ABILITIES = [
  ['str', 'Strength'], ['dex', 'Dexterity'], ['con', 'Constitution'],
  ['int', 'Intelligence'], ['wis', 'Wisdom'], ['cha', 'Charisma'],
];

// Table 8-1
export const SIZES = {
  Colossal: -8, Gargantuan: -4, Huge: -2, Large: -1, Medium: 0,
  Small: 1, Tiny: 2, Diminutive: 4, Fine: 8,
};

// Table 6-10 footnotes: carrying capacity multiplier by size
const SIZE_CARRY = {
  Colossal: 16, Gargantuan: 8, Huge: 4, Large: 2, Medium: 1,
  Small: 0.75, Tiny: 0.5, Diminutive: 0.25, Fine: 0.25,
};

// Table 2-1
export const SPECIES = {
  Human: 'none', Bothan: '+2 Dex, -2 Con', Cerean: '+2 Int, +2 Wis, -2 Dex',
  Duros: '+2 Dex, +2 Int, -2 Str, -2 Con', Ewok: '+2 Dex, -2 Str',
  Gamorrean: '+2 Str, -2 Dex, -2 Int', Gungan: '+2 Con, -2 Wis',
  Ithorian: '+2 Wis, +2 Cha, -2 Dex', 'Kel Dor': '+2 Dex, +2 Wis, -2 Con',
  'Mon Calamari': '+2 Int, -2 Con', Quarren: '+2 Con, -2 Wis, -2 Cha',
  Rodian: '+2 Dex, -2 Wis, -2 Cha', Sullustan: '+2 Dex, -2 Con',
  Trandoshan: '+2 Str, -2 Dex', "Twi'lek": '+2 Cha, -2 Wis',
  Wookiee: '+4 Str, -2 Dex, -2 Wis, -2 Cha', Zabrak: 'none',
};

// Tables 3-2 to 3-9. Index 0 is 1st level.
const FULL = Array.from({ length: 20 }, (_, i) => i + 1);
const MID = FULL.map((l) => Math.floor((l * 3) / 4));
const GOOD = FULL.map((l) => 2 + Math.floor(l / 2));
const FAIR = [1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8, 9];
const POOR = FULL.map((l) => Math.floor(l / 3));
const DEF_SLOW = [2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 7, 8, 8, 9, 9, 9, 10];
const DEF_EVEN = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11];
const DEF_HIGH = DEF_SLOW.map((n) => n + 1);
const DEF_BEST = DEF_EVEN.map((n) => n + 1);
// Reputation rises by 1 every four levels; classes differ in where they start.
const rep = (offset) => FULL.map((l) => Math.floor((l + offset) / 4));

export const CLASSES = {
  Fringer: { die: 'd8', bab: MID, fort: GOOD, ref: FAIR, will: POOR, def: DEF_HIGH, rep: rep(-1) },
  Noble: { die: 'd6', bab: MID, fort: POOR, ref: FAIR, will: GOOD, def: DEF_SLOW, rep: rep(4) },
  Scoundrel: { die: 'd6', bab: MID, fort: POOR, ref: GOOD, will: POOR, def: DEF_EVEN, rep: rep(1) },
  Scout: { die: 'd8', bab: MID, fort: FAIR, ref: FAIR, will: FAIR, def: DEF_EVEN, rep: rep(0) },
  Soldier: { die: 'd10', bab: FULL, fort: GOOD, ref: POOR, will: POOR, def: DEF_BEST, rep: rep(2) },
  'Tech Specialist': {
    die: 'd6', bab: MID,
    fort: [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9],
    ref: [1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 7, 8, 8],
    will: [1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8],
    def: DEF_SLOW, rep: rep(1),
  },
  'Force Adept': { die: 'd8', force: true, bab: MID, fort: FAIR, ref: FAIR, will: GOOD, def: DEF_HIGH, rep: rep(-1) },
  'Jedi Consular': { die: 'd8', force: true, bab: MID, fort: GOOD, ref: FAIR, will: GOOD, def: DEF_HIGH, rep: rep(4) },
  'Jedi Guardian': { die: 'd10', force: true, bab: FULL, fort: GOOD, ref: GOOD, will: FAIR, def: DEF_BEST, rep: rep(3) },
};

// Table 4-4. Class letters: F fringer, N noble, S scoundrel, O scout, L soldier,
// T tech specialist, A Force adept, C Jedi consular, G Jedi guardian.
const LETTER = {
  Fringer: 'F', Noble: 'N', Scoundrel: 'S', Scout: 'O', Soldier: 'L',
  'Tech Specialist': 'T', 'Force Adept': 'A', 'Jedi Consular': 'C', 'Jedi Guardian': 'G',
};
const sk = (name, ability, untrained, classes, extra = {}) => ({ name, ability, untrained, classes, ...extra });
const ARMOR = { armor: true };
const SPEC = { spec: true };
export const SKILLS = [
  sk('Appraise', 'int', true, 'NS'),
  sk('Astrogate', 'int', false, 'SOLT'),
  sk('Balance', 'dex', true, 'SG'),
  sk('Bluff', 'cha', true, 'SC'),
  sk('Climb', 'str', true, 'FOAG', ARMOR),
  sk('Computer Use', 'int', true, 'NSOLTCG'),
  sk('Craft', 'int', true, 'FNSOLTACG', SPEC),
  sk('Demolitions', 'int', false, 'SOLT'),
  sk('Diplomacy', 'cha', true, 'NC'),
  sk('Disable Device', 'int', false, 'ST'),
  sk('Disguise', 'cha', true, 'NSO'),
  sk('Entertain', 'cha', true, 'N', SPEC),
  sk('Escape Artist', 'dex', true, 'S', ARMOR),
  sk('Forgery', 'int', true, 'S'),
  sk('Gamble', 'wis', true, 'FS'),
  sk('Gather Information', 'cha', true, 'SC'),
  sk('Handle Animal', 'cha', false, 'FA'),
  sk('Hide', 'dex', true, 'FSOA', ARMOR),
  sk('Intimidate', 'cha', true, 'LCG'),
  sk('Jump', 'str', true, 'FOAG', ARMOR),
  sk('Knowledge', 'int', false, 'FNSOLTACG', SPEC),
  sk('Listen', 'wis', true, 'FSOA'),
  sk('Move Silently', 'dex', true, 'SO', ARMOR),
  sk('Pilot', 'dex', false, 'FSOLTCG'),
  sk('Profession', 'wis', false, 'FNSOLTACG', SPEC),
  sk('Read/Write Language', null, false, 'NOTC', SPEC),
  sk('Repair', 'int', false, 'SOLT'),
  sk('Ride', 'dex', true, 'FNO'),
  sk('Search', 'int', true, 'FSOT'),
  sk('Sense Motive', 'wis', true, 'NAC'),
  sk('Sleight of Hand', 'dex', false, 'S', ARMOR),
  sk('Speak Language', null, false, 'NOC', SPEC),
  sk('Spot', 'wis', true, 'FSOA'),
  sk('Survival', 'wis', true, 'FOA'),
  sk('Swim', 'str', true, 'FOA'),
  sk('Treat Injury', 'wis', true, 'LTAC'),
  sk('Tumble', 'dex', false, 'SG', ARMOR),
];

// Table 4-5
const fs = (name, ability, feat, untrained, dark = false) => ({ name, ability, feat, untrained, dark });
export const FORCE_SKILLS = [
  fs('Affect Mind', 'cha', 'Alter', true),
  fs('Battlemind', 'con', 'Control', false),
  fs('Drain Energy', 'con', 'Alter', true, true),
  fs('Empathy', 'wis', 'Force-Sensitive', true),
  fs('Enhance Ability', 'con', 'Force-Sensitive', true),
  fs('Enhance Senses', 'wis', 'Sense', true),
  fs('Farseeing', 'wis', 'Sense', false),
  fs('Fear', 'wis', 'Sense', true, true),
  fs('Force Defense', 'cha', 'Control', true),
  fs('Force Grip', 'int', 'Alter', true, true),
  fs('Force Lightning', 'int', 'Alter', true, true),
  fs('Force Stealth', 'cha', 'Control', true),
  fs('Force Strike', 'int', 'Alter', true),
  fs('Friendship', 'cha', 'Force-Sensitive', false),
  fs('Heal Another', 'wis', 'Alter', true),
  fs('Heal Self', 'cha', 'Control', true),
  fs('Illusion', 'cha', 'Alter', false),
  fs('Move Object', 'int', 'Alter', true),
  fs('See Force', 'wis', 'Sense', true),
  fs('Telepathy', 'wis', 'Sense', true),
];

export const FEATS = ['Acrobatic', 'Alertness', 'Ambidexterity', 'Animal Affinity', 'Armor Proficiency (light)', 'Armor Proficiency (medium)', 'Armor Proficiency (heavy)', 'Armor Proficiency (powered)', 'Athletic', 'Blind-Fight', 'Cautious', 'Combat Expertise', 'Improved Disarm', 'Improved Trip', 'Whirlwind Attack', 'Combat Reflexes', 'Dodge', 'Mobility', 'Spring Attack', 'Endurance', 'Exotic Weapon Proficiency', 'Fame', 'Force-Sensitive', 'Frightful Presence', 'Gearhead', 'Great Fortitude', 'Headstrong', 'Heroic Surge', 'Improved Critical', 'Improved Initiative', 'Infamy', 'Influence', 'Iron Will', 'Lightning Reflexes', 'Low Profile', 'Martial Arts', 'Defensive Martial Arts', 'Improved Martial Arts', 'Advanced Martial Arts', 'Mimic', 'Nimble', 'Persuasive', 'Point Blank Shot', 'Far Shot', 'Precise Shot', 'Rapid Shot', 'Multishot', 'Shot on the Run', 'Power Attack', 'Cleave', 'Great Cleave', 'Improved Bantha Rush', 'Sunder', 'Quick Draw', 'Quickness', 'Rugged', 'Run', 'Skill Emphasis', 'Sharp-Eyed', 'Spacer', 'Stamina', 'Starship Dodge', 'Starship Operation', 'Steady', 'Stealthy', 'Surgery', 'Toughness', 'Track', 'Trick', 'Trustworthy', 'Two-Weapon Fighting', 'Improved Two-Weapon Fighting', 'Weapon Finesse', 'Weapon Focus', 'Weapon Group Proficiency', 'Zero-G Training'];
export const FORCE_FEATS = ['Alter', 'Compassion', 'Focus', 'Force Flight', 'Force Whirlwind', 'Mind Trick', 'Control', 'Attuned', 'Burst of Speed', 'Force Speed', 'Knight Speed', 'Master Speed', 'Dissipate Energy', 'Lightsaber Defense', 'Knight Defense', 'Master Defense', 'Mettle', 'Rage', 'Force Mastery', 'High Force Mastery', 'Sense', 'Aware', 'Force Mind', 'Improved Force Mind', 'Knight Mind', 'Master Mind', 'Link', 'Malevolent'];

// Table 6-10, in kg: [light, medium, heavy] for Strength 1 to 29
const LOADS = [
  [1.5, 3, 5], [3, 6.5, 10], [5, 10, 15], [6.5, 13, 20], [8, 16.5, 25], [10, 20, 30], [11.5, 23, 35],
  [13, 26.5, 40], [15, 30, 45], [16.5, 33, 50], [19, 38, 57.5], [21.5, 43, 65], [25, 50, 75], [29, 58, 87.5],
  [33, 66.5, 100], [38, 76.5, 115], [43, 86.5, 130], [50, 100, 150], [58, 116.5, 175], [66.5, 133, 200],
  [76.5, 153, 230], [86.5, 173, 260], [100, 200, 300], [116.5, 233, 350], [133, 266.5, 400], [153, 306.5, 460],
  [173, 346.5, 520], [200, 400, 600], [233, 456.5, 700],
];

export const num = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
const filled = (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
export const signed = (n) => (n < 0 ? `\u2212${-n}` : `+${n}`);

export const abilityMod = (score) => Math.floor((num(score) - 10) / 2);
export const xpForLevel = (level) => (level * (level - 1) / 2) * 1000; // Table 3-1
export function levelForXp(xp) {
  let level = 1;
  while (level < 20 && num(xp) >= xpForLevel(level + 1)) level += 1;
  return level;
}

export function loadLimits(strength, size = 'Medium') {
  let s = Math.max(1, Math.floor(num(strength)));
  let factor = SIZE_CARRY[size] ?? 1;
  while (s > 29) { s -= 10; factor *= 4; }
  return LOADS[s - 1].map((kg) => kg * factor);
}

// "+12" becomes "+12/+7/+2"
export function attackSequence(total, bab) {
  const extra = bab >= 6 ? Math.min(3, Math.floor((bab - 1) / 5)) : 0;
  return Array.from({ length: extra + 1 }, (_, i) => signed(total - 5 * i)).join('/');
}

export const findClass = (row) => (row.custom ? null : CLASSES[row.name] || null);

export function classRow(row) {
  const level = Math.min(20, Math.max(0, Math.floor(num(row.level))));
  const def = findClass(row);
  const out = { level };
  for (const k of ['bab', 'fort', 'ref', 'will', 'def', 'rep']) {
    out[k] = def ? (level ? def[k][level - 1] : 0) : num(row[k]);
  }
  return out;
}

const skillInfo = new Map(SKILLS.map((s) => [s.name, s]));
const forceInfo = new Map(FORCE_SKILLS.map((s) => [s.name, s]));
export const getSkill = (name) => skillInfo.get(name) || null;
export const getForceSkill = (name) => forceInfo.get(name) || null;

// "+2 Dex, -2 Con" becomes {dex: 2, con: -2}
export function speciesAdjustments(name) {
  const res = {};
  for (const [, n, a] of (SPECIES[name] || '').matchAll(/([+-]\d+) (\w+)/g)) res[a.toLowerCase()] = Number(n);
  return res;
}

// ---------- feats ----------

const featInfo = new Map([...FEATS, ...FORCE_FEATS].map((n) => [n.toLowerCase(), n]));
// Reads a feat as typed: "weapon focus (blaster pistol)" is Weapon Focus with a detail.
export function readFeat(row) {
  const text = String((typeof row === 'string' ? row : row.name) || '').trim();
  const detail = String(row.detail || '').trim();
  if (featInfo.has(text.toLowerCase())) return { name: featInfo.get(text.toLowerCase()), detail };
  const [, name, inner] = text.match(/^(.*?)\s*\((.*)\)$/) || [];
  if (name && featInfo.has(name.toLowerCase())) return { name: featInfo.get(name.toLowerCase()), detail: inner };
  return { name: text, detail };
}
export const featText = (f) => (f.detail ? `${f.name} (${f.detail})` : f.name);
export const sameFeat = (a, b) => featText(a).toLowerCase() === featText(b).toLowerCase();

// Feats that come with the species or class, without spending a choice.
export function grantedFeats(c) {
  const traits = SPECIES_TRAITS[c.species];
  const res = [];
  const give = (text, from) => {
    const f = readFeat(text);
    if (!res.some((o) => sameFeat(o, f))) res.push({ ...f, from });
  };
  for (const f of traits?.feats || []) give(f, c.species);
  c.classes.filter((r) => num(r.level) > 0 && !r.custom).forEach((r, i) => {
    for (const f of CLASS_FEATS[r.name] || []) {
      if (traits?.replacesWeaponFeats && f.startsWith('Weapon Group')) continue;
      if (i > 0 && f === 'Force-Sensitive') continue; // not free when multiclassing
      give(f, r.name);
    }
  });
  return res;
}
// Chosen feats first, then the ones that come for free and are not listed already.
export function allFeats(c) {
  const chosen = [...c.feats, ...c.forceFeats].map(readFeat).filter((f) => f.name);
  return [...chosen, ...grantedFeats(c).filter((g) => !chosen.some((f) => sameFeat(f, g)))];
}
// "Knowledge (tactics)" becomes the target "Knowledge:tactics"
export function skillTarget(text) {
  const [, name, spec] = String(text || '').trim().match(/^([^(]*?)\s*(?:\((.*)\))?$/) || [];
  const known = [...SKILLS, ...FORCE_SKILLS].find((s) => s.name.toLowerCase() === name?.toLowerCase());
  return known ? known.name + (spec ? `:${spec.toLowerCase()}` : '') : null;
}
// What a feat adds, as [target, amount, type]
export function featBonuses(f) {
  if (f.name === 'Skill Emphasis') {
    const to = skillTarget(f.detail);
    return to ? [[to, 3, 'competence']] : [];
  }
  return FEAT_BONUSES[f.name] || [];
}

// ---------- automatic bonuses ----------

// Bonuses of the same type do not add up, except these. Untyped ones always add up.
const STACKING = new Set(['dodge', 'circumstance', 'synergy', '']);

// Collects {to, amount, type, from} entries and adds them up per target.
function bonusBook() {
  const all = [];
  return {
    all,
    add: (to, amount, type, from) => all.push({ to, amount, type, from }),
    total(match) {
      const best = new Map();
      let total = 0;
      const why = [];
      for (const b of all.filter((x) => (typeof match === 'string' ? x.to === match : match(x.to)))) {
        const key = STACKING.has(b.type) || b.amount < 0 ? Symbol('stacks') : b.type;
        if (!best.has(key) || best.get(key).amount < b.amount) best.set(key, b);
      }
      for (const b of best.values()) { total += b.amount; why.push(`${signed(b.amount)} ${b.from}`); }
      return { total, why: why.join(', ') };
    },
  };
}
// A target such as "Knowledge:wilderness" needs that word in the specialty.
const fitsSkill = (row) => (to) => {
  const [name, spec] = to.split(':');
  return name === row.name && (!spec || String(row.spec || '').toLowerCase().includes(spec));
};

// Everything on the sheet that is worked out rather than typed in.
export function calculate(c) {
  const out = { ability: {}, notes: [] };
  const traits = SPECIES_TRAITS[c.species] || null;
  const adjust = c.speciesInScores === false ? speciesAdjustments(c.species) : {};

  const book = bonusBook();
  if (c.auto && traits) for (const [to, amount] of traits.bonuses) book.add(to, amount, to === 'defense' ? 'natural armor' : to === 'Hide' ? 'size' : 'species', c.species);
  const owned = allFeats(c);
  out.feats = owned;
  out.granted = grantedFeats(c);
  if (c.auto) {
    owned.forEach((f, i) => {
      if (!REPEATABLE.has(f.name) && owned.findIndex((o) => sameFeat(o, f)) < i) return;
      for (const [to, amount, type] of featBonuses(f)) book.add(to, amount, type, f.name);
    });
  }
  const has = (name) => owned.some((f) => f.name === name);
  if (has('Fame') && has('Infamy')) out.notes.push('Fame and Infamy cannot both be taken.');
  out.bonuses = book.all;
  const bonus = Object.fromEntries(['fort', 'ref', 'will', 'init', 'defense', 'rep', 'vitality', 'wounds'].map((k) => [k, book.total(k)]));
  out.bonus = bonus;

  for (const [k] of ABILITIES) {
    const a = c.abilities[k];
    const base = num(a.score) + (adjust[k] || 0);
    const score = filled(a.temp) ? num(a.temp) : base;
    out.ability[k] = { base, adjust: adjust[k] || 0, score, mod: abilityMod(score), baseMod: abilityMod(base), tempMod: filled(a.temp) ? abilityMod(a.temp) : null };
  }
  const mod = (k) => (k ? out.ability[k].mod : 0);
  const size = SIZES[c.size] ?? 0;
  out.size = size;

  const rows = c.classes.filter((r) => num(r.level) > 0);
  const sum = { level: 0, bab: 0, fort: 0, ref: 0, will: 0, def: 0, rep: 0 };
  let forceLevel = 0;
  let baseClasses = 0;
  for (const r of rows) {
    const v = classRow(r);
    for (const k of Object.keys(sum)) sum[k] += v[k];
    if (findClass(r)?.force || (r.custom && r.force)) forceLevel += v.level;
    if (!(r.custom && r.prestige)) baseClasses += 1;
  }
  // Each ordinary class after the first costs 2 Defense; prestige classes do not.
  out.multiclass = -2 * Math.max(0, baseClasses - 1);
  out.level = sum.level;
  out.forceLevel = forceLevel;
  out.classDef = sum.def + out.multiclass;
  out.bab = sum.bab;
  out.babText = attackSequence(sum.bab, sum.bab);
  out.rep = sum.rep + bonus.rep.total + num(c.reputationMisc);

  out.xpLevel = levelForXp(c.xp);
  out.nextXp = out.xpLevel < 20 ? xpForLevel(out.xpLevel + 1) : null;
  if (filled(c.xp) && sum.level > out.xpLevel) out.notes.push(`Class levels add up to ${sum.level}, but ${num(c.xp)} XP supports level ${out.xpLevel}.`);
  if (filled(c.xp) && sum.level > 0 && sum.level < out.xpLevel) out.notes.push(`You have enough XP for level ${out.xpLevel}.`);

  const names = rows.map((r) => r.name).filter(Boolean);
  if (new Set(names).size < names.length) out.notes.push('The same class is listed twice. Use one row and raise its level.');

  // Load and armor: the worse of the two applies, they do not add up.
  const worn = c.armor.filter((a) => a.worn);
  out.weight = [...c.gear, ...c.weapons, ...c.armor]
    .reduce((t, i) => t + num(i.weight) * (filled(i.qty) ? num(i.qty) : 1), 0);
  out.weight = Math.round(out.weight * 100) / 100;
  out.loads = loadLimits(out.ability.str.score, c.size);
  const [light, medium, heavy] = out.loads;
  out.load = out.weight <= light ? 'Light' : out.weight <= medium ? 'Medium' : out.weight <= heavy ? 'Heavy' : 'Overloaded';
  const loadDex = { Light: Infinity, Medium: 3, Heavy: 1, Overloaded: 0 }[out.load]; // Table 6-11
  const loadPenalty = { Light: 0, Medium: 3, Heavy: 6, Overloaded: 6 }[out.load];
  const armorDex = Math.min(Infinity, ...worn.filter((a) => filled(a.maxDex)).map((a) => num(a.maxDex)));
  const armorPenalty = Math.max(0, ...worn.map((a) => Math.abs(num(a.penalty))));
  const unskilledPenalty = Math.max(0, ...worn.filter((a) => a.proficient === false).map((a) => Math.abs(num(a.penalty))));
  out.maxDex = Math.min(loadDex, armorDex);
  out.checkPenalty = -Math.max(loadPenalty, armorPenalty) || 0;
  if (unskilledPenalty) out.notes.push('Not proficient with worn armor: its penalty also applies to attacks and to every Strength and Dexterity skill.');

  const dexDef = Math.min(mod('dex'), out.maxDex);
  out.dexDef = dexDef;
  out.defense = 10 + out.classDef + dexDef + size + bonus.defense.total + num(c.defenseMisc);
  out.initiative = mod('dex') + bonus.init.total + num(c.initiativeMisc);
  out.vitality = num(c.vitality.max) + bonus.vitality.total;
  out.wounds = out.ability.con.score + bonus.wounds.total + num(c.wounds.misc);

  out.saves = {
    fort: { base: sum.fort, ability: mod('con') },
    ref: { base: sum.ref, ability: mod('dex') },
    will: { base: sum.will, ability: mod('wis') },
  };
  for (const [k, s] of Object.entries(out.saves)) s.total = s.base + s.ability + bonus[k].total + num(c.saves[k]);

  out.attack = {};
  for (const [k, a] of [['melee', 'str'], ['ranged', 'dex']]) {
    const total = sum.bab + mod(a) + size + num(c.attack[k]) - unskilledPenalty;
    out.attack[k] = { ability: mod(a), total, text: attackSequence(total, sum.bab) };
  }

  out.maxRanks = { class: sum.level + 3, cross: (sum.level + 3) / 2 };
  out.maxForceRanks = { class: forceLevel ? forceLevel + 3 : 0, cross: forceLevel ? (forceLevel + 3) / 2 : 0 };

  const letters = rows.map((r) => (r.custom ? '' : LETTER[r.name] || ''));
  out.skills = c.skills.map((s) => {
    const info = getSkill(s.name);
    const ability = info ? info.ability : s.ability || null;
    const isClass = s.cls ? s.cls === 'class' : !!info && letters.some((l) => l && info.classes.includes(l));
    const armorHit = info?.armor || s.armor ? out.checkPenalty : 0;
    const clumsy = ['str', 'dex'].includes(ability) ? -unskilledPenalty : 0;
    const penalty = Math.min(armorHit, clumsy) || 0;
    const ranks = num(s.ranks);
    const usable = ranks >= 1 || (info ? info.untrained : true);
    const max = isClass ? out.maxRanks.class : out.maxRanks.cross;
    const extra = book.total(fitsSkill(s));
    return {
      bonus: extra.total, why: extra.why,
      ability, isClass, penalty, usable, max, mod: mod(ability),
      over: sum.level > 0 && ranks > max,
      total: ability || !info ? Math.floor(ranks) + mod(ability) + penalty + extra.total + num(s.misc) : null,
    };
  });

  out.forceSkills = c.forceSkills.map((s) => {
    const info = getForceSkill(s.name);
    const ability = info ? info.ability : s.ability || null;
    const ranks = num(s.ranks);
    const isClass = s.cls !== 'cross';
    // Force-Sensitive skills belong to any class, so those use character level when there are no Force-user levels.
    const top = forceLevel ? out.maxForceRanks : info?.feat === 'Force-Sensitive' || !info ? out.maxRanks : out.maxForceRanks;
    const max = isClass ? top.class : top.cross;
    const extra = book.total(fitsSkill(s));
    return {
      bonus: extra.total, why: extra.why,
      ability, isClass, max, mod: mod(ability),
      usable: ranks >= 1 || (info ? info.untrained : true),
      over: sum.level > 0 && ranks > max,
      total: Math.floor(ranks) + mod(ability) + extra.total + num(s.misc),
    };
  });
  return out;
}

const skillRow = (name) => ({ name, spec: '', ranks: 0, misc: 0, cls: '' });

export function newCharacter(name = '') {
  const abilities = {};
  for (const [k] of ABILITIES) abilities[k] = { score: 10, temp: '' };
  const skills = [];
  for (const s of SKILLS) {
    skills.push(skillRow(s.name));
    if (s.name === 'Knowledge') skills.push(skillRow(s.name));
  }
  return {
    schema: 2,
    auto: true, // add species and feat bonuses to the totals
    speciesInScores: true, // the scores typed in already include the species adjustments
    name, player: '', campaign: '', species: '', size: 'Medium',
    age: '', gender: '', height: '', weight: '', eyes: '', hair: '', skin: '',
    xp: 0,
    classes: [{ name: 'Fringer', level: 1 }],
    abilities,
    vitality: { max: 0, current: 0 },
    wounds: { misc: 0, current: 10 },
    defenseMisc: 0, initiativeMisc: 0, reputationMisc: 0, speed: 10,
    forcePoints: 0, darkSidePoints: 0,
    saves: { fort: 0, ref: 0, will: 0 },
    attack: { melee: 0, ranged: 0 },
    weapons: [], armor: [], skills,
    feats: [], forceFeats: [],
    forceSkills: FORCE_SKILLS.map((s) => skillRow(s.name)),
    gear: [], credits: 0, languages: [], features: '', notes: '',
  };
}

// Fills gaps in an older or hand-edited file so the page can always open it.
export function normalize(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || !input.abilities) throw new Error('This file is not a character sheet.');
  const merge = (base, over) => {
    if (Array.isArray(base)) return Array.isArray(over) ? over.filter((r) => r && typeof r === 'object') : base;
    if (base && typeof base === 'object') {
      const src = over && typeof over === 'object' ? over : {};
      const res = {};
      for (const k of Object.keys(base)) res[k] = merge(base[k], src[k]);
      return res;
    }
    return ['string', 'number', 'boolean'].includes(typeof over) ? over : base;
  };
  const c = merge(newCharacter(), JSON.parse(JSON.stringify(input)));
  // Sheets from before automatic bonuses may have them typed in under Misc., so they start switched off.
  if (typeof input.auto !== 'boolean') c.auto = false;
  c.schema = 2;
  return c;
}
