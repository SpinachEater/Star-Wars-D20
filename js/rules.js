// Game data and calculations. No DOM and no storage in here, so it can be tested on its own.
// Numbers follow the 2002 Revised Core Rulebook; table numbers are noted beside each block.

import { isPortrait } from './portrait.js';
import { SPECIES, SPECIES_TRAITS, FEAT_BONUSES, REPEATABLE, CLASS_FEATS, SABER_LEVELS, WEAPONS, ARMOR as ARMOR_LIST, PRESTIGE, CLASS_POINTS, CLASS_DUE, FEAT_NEEDS, KNIGHT_FEAT, CLASS_ABILITIES, ARCHETYPES, abilityNote, JEDI_CLASSES, SITH_CLASSES } from './data.js';
import { EXTRA_FEATS } from './feats.js';
import { MERGED, MERGED_INTO, HOUSE_CLASSES } from './house.js';
import { SIGHTS, modOf, modRange, modCritical, modWeight } from './armory.js';
import { cyberTotals } from './cyber.js';
import { PROFESSIONS, professionFeats, professionWorth, isDroid, mayUseUntrained, droidBonuses, quirkFeat } from './droids.js';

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

export { SPECIES };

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

// Skills of the house rules. Each belongs to every class that has one of its parts.
export const HOUSE_SKILLS = Object.entries(MERGED).map(([name, parts]) => {
  const own = SKILLS.filter((s) => parts.includes(s.name));
  return sk(name, name === 'Perception' ? 'wis' : 'dex', true, own.map((s) => s.classes).join(''), { armor: name !== 'Perception', parts });
});

// Table 4-5
const fs = (name, ability, feat, untrained, dark = false, also = []) => ({ name, ability, feat, untrained, dark, also });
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
const LIGHT_SKILLS = new Set(['Heal Another', 'Battle Influence', 'Force Light', 'Inspire', 'Malacia', 'Plant Surge', 'Sever Force']);
// From the Dark Side update and Power of the Jedi. Not on every sheet; they can be added as rows.
export const EXTRA_FORCE_SKILLS = [
  fs('Alchemy', 'int', 'Force-Sensitive', false, true),
  fs('Battle Influence', 'cha', 'Alter', true, false, ['Battle Meditation']),
  fs('Control Mind', 'cha', 'Alter', false, true, ['Force Mind']),
  fs('Drain Knowledge', 'int', 'Sense', false, true),
  fs('Force Light', 'wis', 'Alter', true),
  fs('Inspire', 'cha', 'Alter', false, false, ['Battle Meditation']),
  fs('Malacia', 'int', 'Alter', false, false, ['Sense', 'Force Mind']),
  fs('Plant Surge', 'int', 'Alter', false, false, ['Control']),
  fs('Sever Force', 'cha', 'Alter', false, false, ['Battle Meditation']),
  fs('Transfer Essence', 'cha', 'Force-Sensitive', false, true, ['Sith Sorcery']),
];

const extraFeats = (force) => Object.keys(EXTRA_FEATS).filter((n) => !!EXTRA_FEATS[n].force === force);
export const FEATS = ['Acrobatic', 'Alertness', 'Ambidexterity', 'Animal Affinity', 'Armor Proficiency (light)', 'Armor Proficiency (medium)', 'Armor Proficiency (heavy)', 'Armor Proficiency (powered)', 'Athletic', 'Blind-Fight', 'Cautious', 'Combat Expertise', 'Improved Disarm', 'Improved Trip', 'Whirlwind Attack', 'Combat Reflexes', 'Dodge', 'Mobility', 'Spring Attack', 'Endurance', 'Exotic Weapon Proficiency', 'Fame', 'Force-Sensitive', 'Frightful Presence', 'Gearhead', 'Great Fortitude', 'Headstrong', 'Heroic Surge', 'Improved Critical', 'Improved Initiative', 'Infamy', 'Influence', 'Iron Will', 'Lightning Reflexes', 'Low Profile', 'Martial Arts', 'Defensive Martial Arts', 'Improved Martial Arts', 'Advanced Martial Arts', 'Mimic', 'Nimble', 'Persuasive', 'Point Blank Shot', 'Far Shot', 'Precise Shot', 'Rapid Shot', 'Multishot', 'Shot on the Run', 'Power Attack', 'Cleave', 'Great Cleave', 'Improved Bantha Rush', 'Sunder', 'Quick Draw', 'Quickness', 'Rugged', 'Run', 'Skill Emphasis', 'Sharp-Eyed', 'Spacer', 'Stamina', 'Starship Dodge', 'Starship Operation', 'Steady', 'Stealthy', 'Surgery', 'Toughness', 'Track', 'Trick', 'Trustworthy', 'Two-Weapon Fighting', 'Improved Two-Weapon Fighting', 'Weapon Finesse', 'Weapon Focus', 'Weapon Group Proficiency', 'Zero-G Training', ...extraFeats(false)].sort((a, b) => a.localeCompare(b));
export const FORCE_FEATS = ['Alter', 'Compassion', 'Focus', 'Force Flight', 'Force Whirlwind', 'Mind Trick', 'Control', 'Attuned', 'Burst of Speed', 'Force Speed', 'Knight Speed', 'Master Speed', 'Dissipate Energy', 'Lightsaber Defense', 'Knight Defense', 'Master Defense', 'Mettle', 'Rage', 'Force Mastery', 'High Force Mastery', 'Sense', 'Aware', 'Force Mind', 'Improved Force Mind', 'Knight Mind', 'Master Mind', 'Link', 'Malevolent', 'Drain Force', 'Hatred', 'Sith Sorcery', 'Sith Sword Defense', 'Sith Sword Expert Defense', 'Sith Sword Mastery', 'Summon Storm', ...extraFeats(true)].sort((a, b) => a.localeCompare(b));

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

export const findClass = (row) => (row.custom ? null : CLASSES[row.name] || PRESTIGE[row.name] || PROFESSIONS[row.name] || null);

export function classRow(row) {
  const level = Math.min(findClass(row)?.bab.length || 20, Math.max(0, Math.floor(num(row.level))));
  const def = findClass(row);
  const out = { level };
  for (const k of ['bab', 'fort', 'ref', 'will', 'def', 'rep']) {
    out[k] = def ? (level ? def[k][level - 1] : 0) : num(row[k]);
  }
  return out;
}

const skillInfo = new Map([...SKILLS, ...HOUSE_SKILLS].map((s) => [s.name, s]));
const forceInfo = new Map([...FORCE_SKILLS, ...EXTRA_FORCE_SKILLS].map((s) => [s.name, s]));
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
  const text = String((typeof row === 'string' ? row : row.name) || '').trim().replace(/\u2019/g, "'");
  const detail = String(row.detail || '').trim();
  if (featInfo.has(text.toLowerCase())) return { name: featInfo.get(text.toLowerCase()), detail };
  const [, name, inner] = text.match(/^(.*?)\s*\((.*)\)$/) || [];
  if (name && featInfo.has(name.toLowerCase())) return { name: featInfo.get(name.toLowerCase()), detail: inner };
  const joined = featInfo.get(`${text} (${detail})`.toLowerCase());
  return joined ? { name: joined, detail: '' } : { name: text, detail };
}
export const featText = (f) => (f.detail ? `${f.name} (${f.detail})` : f.name);
// "simple" and "simple weapons" are the same group.
const featKey = (f) => featText(f).toLowerCase().replace(/ (weapons|bladed)\b|[,-]/g, '').replace(/\s+/g, ' ');
export const sameFeat = (a, b) => featKey(a) === featKey(b);

// ---------- archetypes and class abilities ----------

// The swaps ticked for the chosen archetype.
export const chosenVariants = (c) => (ARCHETYPES[c.archetype]?.variants || []).filter((v) => (c.variants || []).some((o) => o.name === v.name));
const dropped = (variants, cls, level, ability) => variants.find((v) => v.cls === cls && v.drops && ability.startsWith(v.drops) && (!v.levels || v.levels.includes(level)));
const levelIn = (c, cls) => c.classes.reduce((t, r) => t + (!r.custom && r.name === cls ? classRow(r).level : 0), 0);

// The class to take next, as long as the levels so far follow the archetype.
export function nextInArchetype(c) {
  const path = ARCHETYPES[c.archetype]?.path;
  if (!path) return null;
  const done = c.classes.reduce((t, r) => t + (r.custom ? NaN : classRow(r).level), 0);
  if (!(done < 20)) return null;
  const follows = c.classes.every((r) => classRow(r).level === path.slice(0, done).filter((n) => n === r.name).length);
  return follows ? path[done] : null;
}

// Every ability of the classes on the sheet: {cls, level, name, note, got, by}. `by` names the archetype swap that replaced it.
export function abilityList(c) {
  const variants = chosenVariants(c);
  return c.classes.filter((r) => !r.custom && CLASS_ABILITIES[r.name]).map((r) => {
    const { level } = classRow(r);
    const seen = new Set();
    const list = ((c.house && HOUSE_CLASSES[r.name]?.abilities) || CLASS_ABILITIES[r.name]).map(([at, name]) => {
      const swap = dropped(variants, r.name, at, name);
      if (!swap) return { level: at, name, note: abilityNote(name), got: at <= level };
      const first = !seen.has(swap.name);
      seen.add(swap.name);
      return { level: at, name: swap.name, note: first ? swap.text : '', got: at <= level, by: name };
    });
    const extra = variants.filter((v) => v.cls === r.name && !v.drops).map((v) => ({ level: 1, name: v.name, note: v.text, got: level > 0, by: '' }));
    return { cls: r.name, level, book: PRESTIGE[r.name]?.book || '', list: [...list, ...extra] };
  });
}

// Feats that come with the species or class, without spending a choice.
export function grantedFeats(c) {
  const traits = SPECIES_TRAITS[c.species];
  const res = [];
  const give = (text, from) => {
    const f = readFeat(text);
    if (!res.some((o) => sameFeat(o, f))) res.push({ ...f, from });
  };
  for (const f of traits?.feats || []) give(f, c.species);
  if (traits?.first && findClass(c.classes[0] || {})?.force) for (const f of traits.first) give(f, c.species);
  if (quirkFeat(c)) give(quirkFeat(c), c.droid.quirk);
  const variants = chosenVariants(c);
  for (const v of variants) if (v.gives && levelIn(c, v.cls) > 0) give(v.gives, v.name);
  c.classes.filter((r) => num(r.level) > 0 && !r.custom).forEach((r, i) => {
    if (variants.some((v) => v.cls === r.name && v.noFeats)) return;
    for (const f of CLASS_FEATS[r.name] || []) {
      if (traits?.replacesWeaponFeats && f.startsWith('Weapon Group')) continue;
      if (i > 0 && f === 'Force-Sensitive') continue; // not free when multiclassing
      give(f, r.name);
    }
    for (const [level, f] of PRESTIGE[r.name]?.gives || []) if (level <= num(r.level)) give(f, r.name);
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
  const known = [...SKILLS, ...HOUSE_SKILLS, ...FORCE_SKILLS, ...EXTRA_FORCE_SKILLS].find((s) => s.name.toLowerCase() === name?.toLowerCase());
  return known ? known.name + (spec ? `:${spec.toLowerCase()}` : '') : null;
}
// Taking these again adds up.
const repeats = (name) => REPEATABLE.has(name) || !!EXTRA_FEATS[name]?.repeat;
// What a feat does, for feats from the extra books.
export const featNote = (name) => EXTRA_FEATS[name] || null;
// What a feat adds, as [target, amount, type]
export function featBonuses(f) {
  if (f.name === 'Skill Emphasis') {
    const to = skillTarget(f.detail);
    return to ? [[to, 3, 'competence']] : [];
  }
  const extra = EXTRA_FEATS[f.name];
  // Some add to a skill named in the detail box: any skill, or a specialty of Craft or Knowledge.
  const named = f.detail && (extra?.detail || []).map((kind) => (kind ? `${kind}:${f.detail.toLowerCase().replace(/^\w+ \(|\)$/g, '')}` : skillTarget(f.detail))).filter(Boolean);
  return [...(FEAT_BONUSES[f.name] || extra?.bonuses || []), ...(named || []).map((to) => [to, 2, 'aptitude'])];
}

// ---------- feats to choose and requirements ----------

const levelsIn = (c, set) => c.classes.reduce((t, r) => t + (!r.custom && set.has(r.name) ? classRow(r).level : 0), 0);

// One entry per feat the character may choose: {kind, from}
export function dueFeats(c, level) {
  const res = [];
  if (level > 0) res.push({ kind: 'Feat', from: '1st level' });
  const traits = SPECIES_TRAITS[c.species];
  if (level > 0 && traits?.versatile) res.push({ kind: 'Feat', from: c.species });
  if (level > 0 && traits?.choose) res.push(Array.isArray(traits.choose) ? { kind: 'Feat', from: c.species, names: traits.choose } : { kind: traits.choose, from: c.species });
  for (let l = 3; l <= level; l += 3) res.push({ kind: 'Feat', from: `level ${l}` });
  const variants = chosenVariants(c);
  for (const r of c.classes.filter((x) => !x.custom)) {
    for (const [l, kind] of (c.house && HOUSE_CLASSES[r.name]?.due) || CLASS_DUE[r.name] || PRESTIGE[r.name]?.due || []) if (l <= num(r.level) && !dropped(variants, r.name, l, kind)) res.push({ kind, from: `${r.name} ${l}` });
  }
  for (const r of c.classes) if (!r.custom && num(r.level) > 0) res.push(...professionFeats(r.name));
  if (levelsIn(c, JEDI_CLASSES) >= 7) res.push({ kind: KNIGHT_FEAT, from: 'Jedi level 7' });
  return res;
}

// "Knowledge:sith" finds the best Knowledge row with that specialty.
function ranksIn(c, target) {
  const [asked, spec] = target.split(':');
  const name = (c.house && MERGED_INTO[asked]) || asked;
  return Math.max(0, ...[...c.skills, ...c.forceSkills]
    .filter((s) => s.name === name && (!spec || String(s.spec || '').toLowerCase().includes(spec))).map((s) => num(s.ranks)));
}

// Compares needs with the sheet. Each line is {text, ok}; ok is null where only the GM can tell.
export function checkNeeds(c, out, needs, feat = null) {
  const lines = [];
  const say = (ok, text) => lines.push({ ok, text });
  const owned = out.feats;
  const holds = (wanted) => owned.some((f) => sameFeat(f, readFeat(wanted)) || (!wanted.includes('(') && f.name === wanted));
  for (const [k, label] of ABILITIES) if (needs[k]) say(out.ability[k].base >= needs[k], `${label} ${needs[k]}`);
  if (needs.bab) say(out.bab >= needs.bab, `base attack bonus +${needs.bab}`);
  if (needs.force) say(out.forceLevel >= needs.force, `Force level ${needs.force}`);
  if (needs.jedi) say(levelsIn(c, JEDI_CLASSES) >= needs.jedi, `${needs.jedi} Jedi ${needs.jedi === 1 ? 'level' : 'levels'}`);
  if (needs.sith) say(levelsIn(c, SITH_CLASSES) >= needs.sith, `${needs.sith} Sith class levels`);
  if (needs.will) say(out.saves.will.base >= needs.will, `base Will save +${needs.will}`);
  for (const [skill, ranks] of Object.entries(needs.skills || {})) {
    if (needs.telepathic && skill === 'Telepathy' && SPECIES_TRAITS[c.species]?.notes.some((n) => /telepath/i.test(n))) continue;
    const have = ranksIn(c, skill);
    say(have >= ranks, `${skill.replace(/:(.*)/, ' ($1)')} ${ranks} ${ranks === 1 ? 'rank' : 'ranks'}${have < ranks && have ? ` (you have ${have})` : ''}`);
  }
  if (needs.eitherSkill) {
    const either = Object.entries(needs.eitherSkill);
    say(either.some(([s, n]) => ranksIn(c, s) >= n), either.map(([s, n]) => `${s} ${n} ranks`).join(' or '));
  }
  for (const f of needs.feats || []) say(holds(f), f);
  if (needs.groups) say(owned.filter((f) => f.name === 'Weapon Group Proficiency').length >= needs.groups, `Weapon Group Proficiency in ${needs.groups} groups`);
  if (needs.any) say(needs.any.some(holds), `one of ${needs.any.join(', ')}`);
  if (needs.saber) say(holds('Exotic Weapon Proficiency (lightsaber)') || holds('Exotic Weapon Proficiency (double lightsaber)'), 'Exotic Weapon Proficiency (lightsaber)');
  if (needs.proficient && feat?.detail) {
    const info = findWeapon({ name: feat.detail });
    if (info) say(isProficient(owned, info), `proficiency with ${info.name.toLowerCase()}`);
  }
  if (needs.dsp) say(num(c.darkSidePoints) >= needs.dsp, `${needs.dsp} dark side points`);
  if (needs.maxDsp) say(num(c.darkSidePoints) <= needs.maxDsp, `no more than ${needs.maxDsp} dark side point${needs.maxDsp === 1 ? '' : 's'}`);
  for (const [cls, level] of Object.entries(needs.classes || {})) say(levelIn(c, cls) >= level, `${cls} level ${level}`);
  if (needs.species) say(needs.species.some((s) => c.species.startsWith(s)), `species ${needs.species.join(' or ')}`);
  if (needs.proficiencies) say(owned.filter((f) => /^(Weapon Group|Exotic Weapon) Proficiency$/.test(f.name)).length >= needs.proficiencies, `${needs.proficiencies} weapon proficiencies`);
  if (needs.ability) say(abilityList(c).some((g) => g.list.some((a) => a.got && a.name.startsWith(needs.ability))), `the ${needs.ability.toLowerCase()} ability`);
  if (needs.sameDetail && feat?.detail) say(holds(`${needs.sameDetail} (${feat.detail})`), `${needs.sameDetail} with ${feat.detail}`);
  if (needs.joined) say(c.factions.some((f) => f.joined && f.name === needs.joined), `membership of ${needs.joined}`);
  if (needs.sympathy) say(c.factions.some((f) => f.name === needs.sympathy[0] && num(f.sympathy) >= needs.sympathy[1]), `${needs.sympathy[0]} sympathy +${needs.sympathy[1]}`);
  return lines;
}

// What is still missing for a prestige class.
export function checkPrestige(c, out, name) {
  const needs = PRESTIGE[name].needs;
  const lines = checkNeeds(c, out, needs);
  const say = (ok, text) => lines.push({ ok, text });
  const dsp = num(c.darkSidePoints);
  const wis = out.ability.wis.base;
  const total = (keep) => c.forceSkills.filter((s) => getForceSkill(s.name) && keep(getForceSkill(s.name))).reduce((t, s) => t + num(s.ranks), 0);
  if (needs.rep) say(out.rep >= needs.rep, `Reputation ${needs.rep}`);
  if (needs.noJedi) say(levelsIn(c, JEDI_CLASSES) === 0, 'no Jedi levels');
  if (needs.droid) say(isDroid(c), 'Is a droid');
  for (const l of needs.speaks || []) say(c.languages.some((x) => String(x.name).toLowerCase().startsWith(l.toLowerCase())), `speaks ${l}`);
  if (needs.maxRep) say(out.rep <= needs.maxRep, `Reputation no higher than ${needs.maxRep}`);
  if (needs.darkRanks) { const have = total((s) => s.dark); say(have >= needs.darkRanks, `${needs.darkRanks} ranks in dark side skills together (you have ${have})`); }
  if (needs.otherForceRanks) { const have = total((s) => s.name !== 'See Force'); say(have >= needs.otherForceRanks, `${needs.otherForceRanks} ranks in other Force skills together (you have ${have})`); }
  if (needs.tainted) say(dsp >= Math.floor(wis / 2), `dark side points at least half your Wisdom (${Math.floor(wis / 2)})`);
  if (needs.dark) say(dsp >= wis, `dark side points at least equal to your Wisdom (${wis})`);
  for (const t of needs.gm || []) say(null, t);
  return lines;
}

// Problems with the feats typed in, by row: {feats: [text], forceFeats: [text]}
function featProblems(c, out) {
  const seen = [];
  const free = grantedFeats(c);
  const look = (row) => {
    const f = readFeat(row);
    if (!f.name || free.some((g) => sameFeat(g, f))) return '';
    const twice = !repeats(f.name) && seen.some((o) => sameFeat(o, f));
    seen.push(f);
    if (twice) return 'Listed twice.';
    const needs = { ...(FEAT_NEEDS[f.name] || EXTRA_FEATS[f.name]?.needs) };
    if (f.name === 'Exotic Weapon Proficiency' && sameWeapon(f.detail, 'lightsaber')) needs.dex = 11;
    if (EXTRA_FEATS[f.name]?.droid && !isDroid(c)) return 'Only for droids.';
    const missing = checkNeeds(c, out, needs, f).filter((l) => l.ok === false).map((l) => l.text);
    return missing.length ? `Needs ${missing.join(', ')}.` : '';
  };
  return { feats: c.feats.map(look), forceFeats: c.forceFeats.map(look) };
}

// ---------- skill points ----------

const pointsPerLevel = (c, row) => (row.custom ? num(row.points) : (c.house && HOUSE_CLASSES[row.name]?.points) || (CLASS_POINTS[row.name] ?? PRESTIGE[row.name]?.points ?? PROFESSIONS[row.name]?.points ?? 0));
// Points for one level: at least 1, four times as many at 1st level, and the extra of Humans and Vorzydiaks on top.
export function levelPoints(c, row, intMod, first = false) {
  const human = SPECIES_TRAITS[c.species]?.versatile ? 1 : 0;
  return Math.max(1, pointsPerLevel(c, row) + intMod) * (first ? 4 : 1) + human * (first ? 4 : 1);
}
function skillBudget(c, out) {
  const intMod = abilityMod(out.ability.int.base);
  let earned = num(c.skillPointsMisc);
  c.classes.filter((r) => num(r.level) > 0).forEach((r, i) => {
    const { level } = classRow(r);
    earned += (level - (i === 0 ? 1 : 0)) * levelPoints(c, r, intMod) + (i === 0 ? levelPoints(c, r, intMod, true) : 0);
  });
  const cost = (rows, calc) => rows.reduce((t, s, i) => t + (calc[i].hidden ? 0 : num(s.ranks) * (calc[i].isClass ? 1 : 2)), 0);
  const spent = cost(c.skills, out.skills) + cost(c.forceSkills, out.forceSkills);
  return { earned, spent, left: earned - spent };
}

// ---------- weapons and armor ----------

// "double lightsaber" and "Lightsaber, double" are the same weapon.
const words = (t) => String(t || '').toLowerCase().replace(/bladed|strike|[^a-z0-9 -]/g, ' ').split(/[\s-]+/).filter(Boolean).sort().join(' ');
export const sameWeapon = (a, b) => !!words(a) && words(a) === words(b);
export const findWeapon = (row) => WEAPONS.find((x) => sameWeapon(x.name, row.base)) || WEAPONS.find((x) => sameWeapon(x.name, row.name)) || null;
export const findArmor = (row) => ARMOR_LIST.find((x) => sameWeapon(x.name, row.base)) || ARMOR_LIST.find((x) => sameWeapon(x.name, row.name)) || null;

// What picking from the book writes into a row. The row stays editable.
export function fillWeapon(name) {
  const x = WEAPONS.find((o) => o.name === name);
  return { base: x.name, name: x.name, damage: x.damage, critical: x.critical, range: x.range, type: x.type, size: x.size, weight: x.weight, special: x.special, kind: x.kind, sight: '', personal: false, mods: {} };
}
// The claws, tusks and stingers a species is born with, as weapon rows.
export const naturalWeapons = (species) => (SPECIES_TRAITS[species]?.attacks || []).map(([name, damage, type, critical, range = '']) => ({
  attack: '', bonus: 0, base: '', name, damage, critical, range, type, size: '', weight: 0, special: 'Natural weapon', sight: '', personal: false, mods: {}, kind: range ? 'ranged' : 'melee', prof: range ? 'no' : 'yes',
}));
const smallFolk = (c) => (num(c.speed) || 10) < 8;
export function fillArmor(name, c) {
  const x = ARMOR_LIST.find((o) => o.name === name);
  return {
    base: x.name, name: x.name, type: x.type, maxDex: x.maxDex, dr: String(x.dr), penalty: x.penalty,
    speed: String(x.speed[smallFolk(c) ? 1 : 0] ?? ''), special: x.special || '', weight: (SIZES[c.size] ?? 0) > 0 ? x.weight / 2 : x.weight,
    proficient: hasArmorFeat(allFeats(c), x.type), personal: false, mods: {},
  };
}
const hasArmorFeat = (owned, type) => owned.some((f) => f.name === `Armor Proficiency (${String(type).toLowerCase()})`);

export function isProficient(owned, info) {
  if (!info || info.name === 'Unarmed strike' || info.name === 'Combat gloves') return true;
  // One feat can cover a kind of exotic weapon, such as all flame projectors.
  if (info.group === 'exotic') return owned.some((f) => f.name === 'Exotic Weapon Proficiency' && [info.name, info.exotic].some((n) => sameWeapon(f.detail, n) || sameWeapon(`${f.detail}s`, n)));
  const group = info.group.split(' ');
  // "blaster pistols", "simple" and "simple weapons" all count
  return owned.some((f) => f.name === 'Weapon Group Proficiency' && (f.detail.toLowerCase().includes(info.group) || group.length === 2 && group[1] === 'weapons' && f.detail.toLowerCase().trim() === group[0]));
}

const UNARMED = [['Teras Kasi Mastery', '4d4', '18\u201320'], ['Advanced Martial Arts', '3d4', '18\u201320'], ['Improved Martial Arts', '2d4', '19\u201320'], ['Martial Arts', '1d4', '20']];
// Adds a number to each half of "1d6/1d6" and folds it into "4d6+1"
export const addDamage = (text, n) => text.split('/').map((part) => {
  const [, dice, plus] = part.replace(/\u2212/g, '-').match(/^\s*(\d+d\d+)\s*([+-]\s*\d+)?\s*$/) || [];
  if (!dice) return part;
  const sum = n + Number((plus || '0').replace(/\s/g, ''));
  return dice + (sum ? signed(sum) : '');
}).join('/');
const addDice = (text, n) => text.replace(/(\d+)d/g, (_, d) => `${Number(d) + n}d`);

// Attack and damage for one weapon, from the finished sheet `out`.
function weaponLine(c, out, row) {
  const info = findWeapon(row);
  const kind = row.kind || info?.kind || '';
  const owned = out.feats;
  const names = [row.base, row.name, info?.name, info?.like];
  const chosen = (feat) => owned.some((f) => f.name === feat && names.some((n) => sameWeapon(f.detail, n) || (sameWeapon(n, 'Combat gloves') && sameWeapon(f.detail, 'combat glove'))));
  const res = { info, kind, attack: null, text: '', why: '', damage: String(row.damage || ''), damageWhy: '', range: modRange(row), critical: modCritical(row), proficient: row.prof ? row.prof === 'yes' : isProficient(owned, info) };
  if (!kind) return res;
  const why = [];
  const plus = (n, from) => { if (n) why.push(`${signed(n)} ${from}`); return n; };
  const str = out.ability.str.mod;
  const dex = out.ability.dex.mod;
  const finesse = kind === 'melee' && dex > str && chosen('Weapon Finesse');
  const base = out.attack[kind === 'melee' ? 'melee' : 'ranged'];
  let total = plus(base.total, kind === 'melee' ? 'melee attack' : 'ranged attack');
  if (finesse) total += plus(dex - str, 'Weapon Finesse');
  if (chosen('Weapon Focus')) total += plus(1, 'Weapon Focus');
  if (!res.proficient) total += plus(-4, 'not proficient');
  total += plus(num(row.bonus), 'weapon bonus');
  total += plus(info?.hit || 0, 'this model');
  total += plus(modOf(row, 'accuracy') - modOf(row, 'damage'), 'customized');
  res.attack = total;
  res.text = attackSequence(total, out.bab);
  res.why = why.join(', ');

  const dmg = [];
  let text = res.damage;
  const unarmed = info?.name === 'Unarmed strike' || info?.name === 'Combat gloves';
  const art = c.auto && unarmed && UNARMED.find(([n]) => owned.some((f) => f.name === n));
  if (art) { text = text.replace(/\d+d\d+/, art[1]); dmg.push(art[0]); res.critical = art[2]; }
  if (c.auto && info?.saber && out.saberDice) { text = addDice(text, out.saberDice); dmg.push(`+${out.saberDice}d8 from class levels`); }
  const tuned = modOf(row, 'damage') - modOf(row, 'accuracy');
  if (text && tuned) { text = addDamage(text, tuned); dmg.push(`${signed(tuned)} customized`); }
  if (text && chosen('Weapon Specialization')) { text = addDamage(text, 2); dmg.push('+2 Weapon Specialization'); }
  for (const [feat, part, n] of [['Razorbite', /^bite/i, 2], ['Razorclaws', /^claw/i, 1]]) {
    if (text && c.auto && part.test(row.name) && owned.some((f) => f.name === feat)) { text = addDamage(text, n); dmg.push(`${signed(n)} ${feat}`); }
  }
  const usesStr = kind !== 'ranged' ? !info?.noStrength : !!info?.strength;
  if (usesStr && str && text) {
    // A weapon one size larger than you needs both hands: half again the bonus.
    const mine = SIZES[c.size] ?? 0;
    const two = kind === 'melee' && row.size in SIZES && SIZES[row.size] < mine;
    const add = two && str > 0 ? Math.floor(str * 1.5) : str;
    // The off hand adds only half of a bonus, but all of a penalty.
    res.offDamage = addDamage(text, str > 0 ? Math.floor(str / 2) : str);
    text = addDamage(text, add);
    dmg.push(`${signed(add)} Strength${two ? ', two hands' : ''}`);
  }
  res.damage = text;
  res.damageWhy = dmg.join(', ');
  return res;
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

export const isClassSkill = (className, info, custom = false) => !custom
  && (LETTER[className] ? info.classes.includes(LETTER[className]) : !!(PRESTIGE[className] || PROFESSIONS[className])?.skills.some((s) => s === info.name || info.parts?.includes(s)));
// The same for a character: archetype swaps and the species can add or remove class skills.
export function hasClassSkill(c, className, info, custom = false) {
  if (!info) return false;
  const mine = (list) => (list || []).some((s) => s === info.name || info.parts?.includes(s));
  if (mine(SPECIES_TRAITS[c.species]?.classSkills)) return true;
  if (c.feats.some((f) => f.name === 'Cosmopolitan' && skillTarget(f.detail)?.split(':')[0] === info.name)) return true;
  const swaps = chosenVariants(c).filter((v) => v.cls === className && v.skills);
  if (swaps.some((v) => mine(v.skills.add))) return true;
  return isClassSkill(className, info, custom) && !swaps.some((v) => v.skills.remove.includes(info.name));
}
// Which rows count: the merged skills with the house rules, the separate ones without.
export const isHidden = (c, name) => (c.house ? name in MERGED_INTO : name in MERGED);
// Turning the house rules on adds the merged skills with the best ranks of their parts. The separate rows stay stored, so it can be undone.
export function setHouse(c, on) {
  c.house = on;
  if (!on) return;
  for (const [name, parts] of Object.entries(MERGED)) {
    if (c.skills.some((s) => s.name === name)) continue;
    const old = c.skills.filter((s) => parts.includes(s.name));
    const before = c.skills.findIndex((s) => getSkill(s.name) && s.name > name);
    c.skills.splice(before < 0 ? c.skills.length : before, 0, { ...skillRow(name), ranks: Math.max(0, ...old.map((s) => num(s.ranks))), misc: Math.max(0, ...old.map((s) => num(s.misc))) });
  }
}

// Everything on the sheet that is worked out rather than typed in.
const ABILITY_ZERO = { str: 'Strength 0: you cannot move.', dex: 'Dexterity 0: you cannot move.', con: 'Constitution 0: the character is dead.', int: 'Intelligence 0: you are in a coma.', wis: 'Wisdom 0: you are in a deep sleep.', cha: 'Charisma 0: you are in a stupor.' };

export function calculate(c) {
  const out = { ability: {}, notes: [] };
  const traits = SPECIES_TRAITS[c.species] || null;
  const adjust = c.speciesInScores === false ? speciesAdjustments(c.species) : {};

  const book = bonusBook();
  if (c.auto && traits) for (const [to, amount, type] of traits.bonuses) book.add(to, amount, type, c.species);
  const owned = allFeats(c);
  out.feats = owned;
  out.granted = grantedFeats(c);
  if (c.auto) {
    owned.forEach((f, i) => {
      if (!repeats(f.name) && owned.findIndex((o) => sameFeat(o, f)) < i) return;
      for (const [to, amount, type] of featBonuses(f)) book.add(to, amount, type, f.name);
    });
  }
  if (c.auto) {
    for (const v of chosenVariants(c)) {
      if (!v.bonus) continue;
      const [to, steps, type = ''] = v.bonus;
      const amount = steps.reduce((t, [l, n]) => t + (levelIn(c, v.cls) >= l ? n : 0), 0);
      if (amount) book.add(to, amount, type, v.name);
    }
  }
  out.cyber = cyberTotals(c);
  if (c.auto) {
    for (const b of [...out.cyber.bonuses, ...droidBonuses(c)]) book.add(...b);
    for (const a of c.armor.filter((x) => x.worn)) for (const [to, amount, type] of findArmor(a)?.gives || []) book.add(to, amount, type, a.name || 'armor');
  }
  // Tainted at half your Wisdom in dark side points, dark at all of it (or when a check to resist failed).
  const wisdom = num(c.abilities.wis.score) + (adjust.wis || 0);
  const dsp = num(c.darkSidePoints);
  out.darkSide = c.turnedDark || (dsp > 0 && dsp >= wisdom) ? 'dark' : dsp > 0 && dsp >= Math.floor(wisdom / 2) ? 'tainted' : '';
  out.darkAt = { tainted: Math.max(1, Math.floor(wisdom / 2)), dark: Math.max(1, wisdom) };
  if (c.auto && out.darkSide) {
    const [dark, light] = out.darkSide === 'dark' ? [4, -8] : [2, -4];
    for (const s of c.forceSkills) {
      const info = getForceSkill(s.name);
      if (info?.dark) book.add(s.name, dark, '', out.darkSide === 'dark' ? 'dark side' : 'dark side taint');
      if (LIGHT_SKILLS.has(s.name)) book.add(s.name, light, '', out.darkSide === 'dark' ? 'dark side' : 'dark side taint');
    }
  }
  const has = (name) => owned.some((f) => f.name === name);
  if (num(c.forcePoints) > 5 && !has('Force-Sensitive')) out.notes.push('Without the Force-Sensitive feat you can hold at most 5 Force Points.');
  if (traits?.forceBlind && has('Force-Sensitive')) out.notes.push(`${c.species} characters cannot use the Force, so Force-Sensitive and Force classes are not for them.`);
  if (has('Fame') && has('Infamy')) out.notes.push('Fame and Infamy cannot both be taken.');
  out.bonuses = book.all;
  const bonus = Object.fromEntries(['fort', 'ref', 'will', 'init', 'defense', 'rep', 'vitality', 'wounds', 'melee', 'ranged'].map((k) => [k, book.total(k)]));
  out.bonus = bonus;

  for (const [k] of ABILITIES) {
    const a = c.abilities[k];
    const base = num(a.score) + (adjust[k] || 0);
    const tired = c.fatigued && (k === 'str' || k === 'dex') ? -2 : 0;
    const loss = c.ailments.reduce((t, x) => t + num(x[k]), 0); // poison, disease, implants
    const score = Math.max(0, (filled(a.temp) ? num(a.temp) : base) + tired - loss);
    if (loss && !score) out.notes.push(`${ABILITY_ZERO[k]}`);
    out.ability[k] = { loss, base, adjust: adjust[k] || 0, tired, score, mod: abilityMod(score), baseMod: abilityMod(base), tempMod: filled(a.temp) || tired || loss ? abilityMod(score) : null };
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
    const def = findClass(r);
    if (def?.force || (r.custom && r.force)) forceLevel += v.level;
    if (def ? !def.prestige : !r.prestige) baseClasses += 1;
    if (num(r.level) > v.level) out.notes.push(`${r.name} has only ${v.level} levels.`);
  }
  // Each ordinary class after the first costs 2 Defense; prestige classes do not.
  out.multiclass = -2 * Math.max(0, baseClasses - 1) || 0;
  out.level = sum.level;
  out.forceLevel = forceLevel;
  out.classDef = sum.def + out.multiclass;
  out.bab = sum.bab;
  out.babText = attackSequence(sum.bab, sum.bab);
  out.rep = sum.rep + bonus.rep.total + num(c.reputationMisc);

  out.xpLevel = levelForXp(c.xp);
  out.nextXp = out.xpLevel < 20 ? xpForLevel(out.xpLevel + 1) : null;
  // Professional levels weigh less than heroic ones when a droid joins the heroes.
  const trade = rows.reduce((t, r) => t + (PROFESSIONS[r.name] && !r.custom ? num(r.level) : 0), 0);
  out.heroLevel = trade ? professionWorth(trade, sum.level - trade) + sum.level - trade : sum.level;
  if (filled(c.xp) && out.heroLevel > out.xpLevel) out.notes.push(`Class levels ${trade ? 'count as' : 'add up to'} ${out.heroLevel}, but ${num(c.xp)} XP supports level ${out.xpLevel}.`);
  if (filled(c.xp) && sum.level > 0 && out.heroLevel < out.xpLevel) out.notes.push(`You have enough XP for level ${out.xpLevel}.`);

  const names = rows.map((r) => r.name).filter(Boolean);
  if (new Set(names).size < names.length) out.notes.push('The same class is listed twice. Use one row and raise its level.');

  // Load and armor: the worse of the two applies, they do not add up.
  const worn = c.armor.filter((a) => a.worn);
  out.weight = c.gear.reduce((t, i) => t + num(i.weight) * (filled(i.qty) ? num(i.qty) : 1), 0)
    + c.weapons.reduce((t, i) => t + modWeight(i) + (SIGHTS[i.sight]?.[2] || 0), 0)
    + c.armor.reduce((t, i) => t + modWeight(i, true), 0);
  out.weight = Math.round(out.weight * 100) / 100;
  out.loads = loadLimits(out.ability.str.score, c.size);
  const [light, medium, heavy] = out.loads;
  out.load = out.weight <= light ? 'Light' : out.weight <= medium ? 'Medium' : out.weight <= heavy ? 'Heavy' : 'Overloaded';
  const loadDex = { Light: Infinity, Medium: 3, Heavy: 1, Overloaded: 0 }[out.load]; // Table 6-11
  const loadPenalty = { Light: 0, Medium: 3, Heavy: 6, Overloaded: 6 }[out.load];
  const armorDex = Math.min(Infinity, ...worn.filter((a) => filled(a.maxDex)).map((a) => num(a.maxDex) + modOf(a, 'dex')));
  const penaltyOf = (a) => Math.max(0, Math.abs(num(a.penalty)) - modOf(a, 'penalty'));
  const armorPenalty = Math.max(0, ...worn.map(penaltyOf));
  const unskilledPenalty = Math.max(0, ...worn.filter((a) => a.proficient === false).map(penaltyOf));
  out.maxDex = Math.min(loadDex, armorDex);
  out.checkPenalty = -Math.max(loadPenalty, armorPenalty) || 0;
  if (unskilledPenalty) out.notes.push('Not proficient with worn armor: its penalty also applies to attacks and to every Strength and Dexterity skill.');

  // Armor and load each set a lower speed; the slower one counts. c.speed stays the unburdened speed.
  const column = smallFolk(c) ? 1 : 0;
  const own = filled(c.speed) && c.speed !== '' ? num(c.speed) : 10;
  const cyber = out.cyber;
  const base = c.auto ? Math.max(0, Math.floor(((own + cyber.speed) * cyber.times - cyber.slow) * 2) / 2) : own;
  const armorSpeeds = worn.map((a) => Math.min(base, (findArmor(a)?.speed[column] ?? (parseFloat(a.speed) || base)) + 2 * modOf(a, 'speed') + (c.auto ? cyber.speed : 0)));
  const loadSpeed = { Light: base, Medium: [6, 4][column], Heavy: [6, 4][column], Overloaded: 2 }[out.load] + (c.auto ? cyber.speed : 0);
  out.speed = Math.min(base, loadSpeed, ...armorSpeeds);
  const slowRun = ['Heavy', 'Overloaded'].includes(out.load) || worn.some((a) => /heavy/i.test(findArmor(a)?.type || a.type));
  out.run = c.fatigued || out.load === 'Overloaded' ? 0 : (slowRun ? 3 : 4) + (has('Run') ? 1 : 0);
  out.speedWhy = out.speed === base ? (base === own ? '' : 'cybernetics') : loadSpeed === out.speed && loadSpeed < Math.min(base, ...armorSpeeds) ? `${out.load.toLowerCase()} load` : 'armor';

  const dexDef = Math.min(mod('dex'), out.maxDex);
  out.dexDef = dexDef;
  out.defense = 10 + out.classDef + dexDef + size + bonus.defense.total + num(c.defenseMisc);
  out.initiative = mod('dex') + bonus.init.total + num(c.initiativeMisc);
  // Lost Constitution also takes vitality: 1 per level for each point the modifier falls.
  const con = out.ability.con;
  out.vitalityLoss = con.loss ? out.level * (abilityMod(con.score + con.loss) - con.mod) : 0;
  out.vitality = Math.max(0, num(c.vitality.max) + bonus.vitality.total - out.vitalityLoss);
  out.wounds = out.ability.con.score + bonus.wounds.total + num(c.wounds.misc);

  out.saves = {
    fort: { base: sum.fort, ability: mod('con') },
    ref: { base: sum.ref, ability: mod('dex') },
    will: { base: sum.will, ability: mod('wis') },
  };
  for (const [k, s] of Object.entries(out.saves)) s.total = s.base + s.ability + bonus[k].total + num(c.saves[k]);

  out.attack = {};
  for (const [k, a] of [['melee', 'str'], ['ranged', 'dex']]) {
    const total = sum.bab + mod(a) + size + bonus[k].total + num(c.attack[k]) - unskilledPenalty;
    out.attack[k] = { ability: mod(a), total, text: attackSequence(total, sum.bab) };
  }

  out.saberDice = rows.reduce((t, r) => t + (r.custom ? 0 : (SABER_LEVELS[r.name] || PRESTIGE[r.name]?.saber || []).filter((l) => l <= num(r.level)).length), 0);
  out.weapons = c.weapons.map((x) => weaponLine(c, out, x));
  for (const a of worn) {
    const type = findArmor(a)?.type || a.type;
    if (a.proficient !== false && ['light', 'medium', 'heavy', 'powered'].includes(String(type).toLowerCase()) && !hasArmorFeat(owned, type)) {
      out.notes.push(`${a.name || 'Worn armor'} needs Armor Proficiency (${type.toLowerCase()}), which is not among your feats. Untick Proficient if you do not have it.`);
    }
  }

  out.maxRanks = { class: sum.level + 3, cross: (sum.level + 3) / 2 };
  out.maxForceRanks = { class: forceLevel ? forceLevel + 3 : 0, cross: forceLevel ? (forceLevel + 3) / 2 : 0 };

  out.skills = c.skills.map((s) => {
    const info = getSkill(s.name);
    let ability = info ? info.ability : s.ability || null;
    // Some species frighten with muscle rather than charm.
    if (s.name === 'Intimidate' && traits?.strIntimidate && (traits.strIntimidate === 'always' || mod('str') > mod('cha'))) ability = 'str';
    const isClass = s.cls ? s.cls === 'class' : rows.some((r) => hasClassSkill(c, r.name, info, r.custom));
    const armorHit = info?.armor || s.armor ? out.checkPenalty : 0;
    const clumsy = ['str', 'dex'].includes(ability) ? -unskilledPenalty : 0;
    const penalty = Math.min(armorHit, clumsy) || 0;
    const ranks = num(s.ranks);
    const usable = ranks >= 1 || ((info ? info.untrained : true) && mayUseUntrained(c, info));
    const max = isClass ? out.maxRanks.class : out.maxRanks.cross;
    const best = (info?.parts || []).map((p) => book.total(p)).sort((a, b) => b.total - a.total)[0];
    const own = book.total(fitsSkill(s));
    const extra = best ? { total: own.total + best.total, why: [own.why, best.why].filter(Boolean).join(', ') } : own;
    return {
      hidden: isHidden(c, s.name),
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
    // Every Force skill needs its feat, even untrained; Alter, Control and Sense also need a Force-user level.
    const locked = !info ? '' : !has('Force-Sensitive') ? 'Force-Sensitive' : [info.feat, ...info.also].find((n) => !has(n)) || (info.feat !== 'Force-Sensitive' && !forceLevel ? 'a Force-user level' : '');
    if (locked && ranks > 0) out.notes.push(`${s.name} has ranks but needs ${locked === 'a Force-user level' ? locked : `the ${locked} feat`} to be used.`);
    return {
      bonus: extra.total, why: extra.why, locked, dark: !!info?.dark,
      ability, isClass, max, mod: mod(ability),
      usable: !locked && (ranks >= 1 || (info ? info.untrained : true)),
      over: sum.level > 0 && (ranks > max || (!!locked && ranks > 0)),
      total: Math.floor(ranks) + mod(ability) + extra.total + num(s.misc),
    };
  });
  // The group's own document allows only so many augmentations.
  out.cyber.limit = c.house ? Math.max(0, mod('con') + 1) : null;
  if (c.house && out.cyber.count > out.cyber.limit) out.notes.push(`The house rules allow ${out.cyber.limit} implants with your Constitution; you have ${out.cyber.count}.`);
  out.points = skillBudget(c, out);
  out.due = dueFeats(c, out.level);
  out.chosen = [...c.feats, ...c.forceFeats].map(readFeat).filter((f) => f.name && !out.granted.some((g) => sameFeat(g, f))).length;
  out.featProblems = featProblems(c, out);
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
    house: false, // use the house rules
    auto: true, // add species and feat bonuses to the totals
    speciesInScores: true, // the scores typed in already include the species adjustments
    name, player: '', campaign: '', species: '', size: 'Medium',
    portrait: '', // a small picture as text, made by readPortrait in portrait.js
    age: '', gender: '', height: '', weight: '', eyes: '', hair: '', skin: '',
    xp: 0,
    classes: [{ name: 'Fringer', level: 1 }],
    abilities,
    vitality: { max: 0, current: 0 },
    wounds: { misc: 0, current: 10 },
    goal: '', // prestige class being aimed for
    archetype: '', variants: [], // variants: [{name}]
    skillPointsMisc: 0,
    fatigued: false,
    turnedDark: false, // failed a check to resist the dark side
    defenseMisc: 0, initiativeMisc: 0, reputationMisc: 0, speed: 10,
    forcePoints: 0, darkSidePoints: 0,
    saves: { fort: 0, ref: 0, will: 0 },
    attack: { melee: 0, ranged: 0 },
    weapons: [], armor: [], skills,
    feats: [], forceFeats: [],
    forceSkills: FORCE_SKILLS.map((s) => skillRow(s.name)),
    tradition: '', // Force tradition
    factions: [], // [{name, sympathy, joined}]
    droid: { model: '', degree: '', quirk: '', quirkSkill: '', move: 'Walking', limb: 'Hand', parts: [] }, // parts: [{name}]
    ailments: [], // [{name, str, dex, con, int, wis, cha, permanent, notes}] ability points lost
    craft: [], // ships and vehicles, rows made by newCraft in ships.js
    cybernetics: [], // [{base, name, duplicate, shielded, side}]
    oldRepublic: false, // before the Empire, which changes starting credits
    gear: [], credits: 0, languages: [], features: '', traits: '', notes: '',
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
  const mods = (x) => ({ personal: false, ...x, mods: x.mods && typeof x.mods === 'object' ? x.mods : {} });
  c.weapons = c.weapons.map((x) => mods({ base: '', kind: '', bonus: 0, prof: '', sight: '', ...x }));
  c.armor = c.armor.map((x) => mods({ base: '', ...x }));
  if (!isPortrait(c.portrait)) c.portrait = '';
  c.schema = 2;
  return c;
}
