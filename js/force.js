// What a Force power does for a given check result, and what it costs.
import { num, signed, calculate, readFeat } from './rules.js';

// tiers: [lowest result, text, cost]. Below the first one the power fails.
// can: which techniques work (e empower, l enlarge, x extend, s split; maximize goes with empower).
const save = (kind, text, ...rows) => rows.map(([from, dc]) => [from, `${kind} save, DC ${dc}. ${text}`]);
const half = (dice) => `Failed: ${dice} damage. Made: half`;
const bonus = (from, ...n) => n.map((v, i) => [from[i], v]);
const HEAL = ['1d4+1 vitality', '1d6+2 vitality, 1d4+1 wounds or 1d2 ability points', '1d8+4 vitality, 1d6+2 wounds or 1d4+1 ability points', '2d6+6 vitality, 1d8+4 wounds or 1d6+2 ability points'];

export const POWERS = {
  'Affect Mind': { action: 'Full-round', range: 10, can: 'ls', options: [['Alter perceptions, 1 round', 2], ['Suggestion', 4]],
    tiers: save('Will', 'Failed: the target believes it', [-99, 5], [5, 10], [15, 15], [25, 20], [35, 25]), note: 'No second try on the same target in a scene.' },
  Battlemind: { action: 'Move', time: '10 rounds', can: 'x', tiers: bonus([-99, 5, 15, 25, 35], 1, 2, 3, 4, 5).map(([f, n]) => [f, `+${n} on attack rolls`, 2 + n]), note: 'You may choose a smaller bonus, which costs 1 less vitality per point.' },
  'Drain Energy': { action: 'Full-round', can: 'ls', options: [['Simple device (datapad, comlink)', 2], ['Power pack (blaster)', 4], ['Energy cell (lightsaber, vibro weapon)', 8], ['Portable generator (droid, heavy repeater)', 12]],
    tiers: save('Will', 'Failed: the device has no power. Unattended items and droids get no save', [-99, 10], [15, 15], [25, 20]) },
  Empathy: { action: 'Attack', cost: 2, time: '10 rounds, or your next check on the target', can: 's', levelDc: 'Will save, DC %. Failed: you sense the mood. ',
    tiers: bonus([-99, 5, 15, 25, 35], 1, 2, 3, 4, 5).map(([f, n]) => [f, `+${n} on your next Bluff, Diplomacy, Handle Animal, Intimidate, Entertain or Sense Motive check on the target`]) },
  'Enhance Ability': { action: 'Attack', cost: 3, time: '10 rounds', can: 'x', tiers: bonus([15, 20, 25, 30], 2, 4, 6, 8).map(([f, n]) => [f, `+${n} Strength or Dexterity`]), note: 'Taking 20 costs 60 vitality and 2 minutes.' },
  'Enhance Senses': { action: 'Attack', cost: 3, time: '10 minutes', can: 'x', tiers: bonus([10, 15, 20, 25], 2, 4, 6, 8).map(([f, n]) => [f, `+${n} on Listen, Search, Sense Motive, Spot and tracking`]), note: 'Taking 20 costs 60 vitality and 2 minutes.' },
  Farseeing: { action: 'One hour, once a week', options: [['A place now', 3, 15], ['The past', 6, 20], ['A possible future', 9, 25], ['Reroll a failed roll', 9, 25]], good: 'You see it' },
  Fear: { action: 'Attack', cost: 2, can: 'l', tiers: bonus([10, 15, 20, 25, 30], 2, 4, 6, 8, 10).map(([f, n]) => [f, `\u2212${n} on the target's attacks and skill checks, unless they accept a dark side point`]) },
  'Force Defense': { action: 'Full-round', cost: 3, can: 'x', tiers: bonus([10, 15, 20, 25, 30], 2, 4, 6, 8, 10).map(([f, n]) => [f, `+${n} on saves against Force attacks`]) },
  'Force Grip': { action: 'Attack', cost: 4, dice: '3d6', can: 'els', tiers: save('Will', half('3d6'), [-99, 10], [10, 15], [20, 20]), note: 'Any distance, as long as you see the target.' },
  'Force Lightning': { action: 'Attack', cost: 6, range: 10, dice: '3d8', can: 'el', tiers: save('Reflex', half('3d8'), [-99, 10], [10, 15], [15, 20], [20, 25]), note: 'Hits everyone in a path 6 m wide; half cover protects.' },
  'Force Stealth': { action: 'Full-round', cost: 2, time: '10 minutes, or until you use another Force skill', can: 'x', tiers: [[-99, 'Your result is the DC to notice you with See Force']] },
  'Force Strike': { action: 'Attack', cost: 2, range: 10, dice: '3d4', can: 'els', harm: true, tiers: save('Reflex', half('3d4'), [-99, 10], [10, 15], [20, 20]), note: 'Up to four targets beside each other.' },
  Friendship: { action: 'Full-round', cost: 2, time: '1 hour', can: 'lsx', options: [['Hostile target', 2], ['Unfriendly target', 2]],
    byOption: [[[15, 'The target becomes unfriendly'], [20, 'The target becomes indifferent'], [25, 'The target becomes friendly'], [35, 'The target becomes helpful']], [[10, 'The target becomes indifferent'], [15, 'The target becomes friendly'], [25, 'The target becomes helpful']]], fail: 'The attitude gets worse, and no new try for 24 hours' },
  'Heal Another': { action: 'Full-round', cost: 1, dice: 'heal', can: 'els', tiers: [[10, 'The dying target is stable', 1], ...HEAL.map((t, i) => [15 + 5 * i, `Heal ${t}`, [1, 2, 4, 6][i]])] },
  'Heal Self': { action: 'Full-round', cost: 1, dice: 'heal', can: 'e', options: [['Vitality', 'v'], ['Wounds or ability points', 'w']],
    tiers: HEAL.map((t, i) => [10 + 5 * i, t, [0, 1, 2, 4][i]]), note: 'Vitality once an hour, wounds or ability points once a day.' },
  Illusion: { action: 'Attack each round', can: 'l', options: [['Within 10 m, each round', 3], ['Within 10 km, each round', 5], ['Within 100 km, each round', 8], ['Within 1,000 km, each round', 10]], harm: true,
    tiers: save('Will', 'Failed: the target takes it for real', [-99, 10], [5, 15], [15, 20], [25, 25], [35, 30]) },
  'Move Object': { action: 'Move, or full-round as an attack', range: 10, can: 'ls', options: [['Up to 5 kg', 1, 10], ['Up to 50 kg', 2, 15], ['Up to 500 kg', 4, 20], ['Up to 5 tons', 8, 25], ['Up to 50 tons', 16, 30], ['Up to 500 tons', 32, 35], ['Up to 5,000 tons', 64, 40]],
    good: (level) => `It moves up to ${4 * level} m. A living target or holder first gets a Will save, DC ${10 + level}` },
  'See Force': { action: 'Full-round', cost: 3, tiers: [[-99, 'Beat the target\u2019s Force Stealth, or DC 25 minus their Force level']], radius: true },
  Telepathy: { action: 'Move', cost: 3, can: 'ls', options: [['Within 10 m (Force-sensitive: 10 km)', 3, 10], ['Within 100 m (Force-sensitive: 100 km)', 3, 20], ['Within 1 km (Force-sensitive: 1,000 km)', 3, 30]], good: 'You share feelings and one thought. A hostile target resists with a Will save, at least DC 15, plus 10 per step of distance' },
  // Power of the Jedi
  'Battle Influence': { action: 'Attack', cost: 8, range: 10, time: '10 rounds', can: 'lx', tiers: save('Will', 'Failed: \u22124 to attack you and your allies. By 10 or more, they attack their own side', [-99, 15], [16, 20], [26, 25]), note: 'DC 5 higher if the enemies are hostile to one another, 5 lower if friendly. Once per battle.' },
  'Force Light': { action: 'Attack', cost: 8, range: 10, dice: 'light', can: 'el', tiers: [[-99, 'Will save, DC 5, or lose a dark side point. Dark spirits take 1d8'], [16, 'Will save, DC 10, or lose a dark side point. Dark spirits take 2d8'], [26, 'Will save, DC 15, or lose a dark side point. Dark spirits take 3d8'], [41, 'Will save, DC 20, or lose a dark side point. Dark spirits take 4d8, and a dark side place weakens one step']] },
  Inspire: { action: 'Full-round, then a move action each round', options: [['1\u201310 allies, first minute', 9, 20], ['11\u2013100 allies, first minute', 12, 20], ['101\u20131,000 allies, first minute', 18, 20], ['1,001\u201310,000 allies, first minute', 24, 20]], good: (level) => `+${Math.max(1, Math.floor(level / 4))} on your allies' attacks, saves and skill checks`, note: 'Each later minute costs 6 less than the first.' },
  Malacia: { action: 'Attack within 10 m, else full-round', cost: 6, can: 's', tiers: save('Fortitude', 'Failed: stunned for 2d6 rounds', [-99, 10], [16, 15], [26, 20]) },
  'Plant Surge': { action: 'Attack', cost: 1, tiers: [[-99, 10, 2], [16, 15, 4], [26, 20, 6], [36, 25, 8]].map(([f, dc, m]) => [f, `Reflex save, DC ${dc}, or be entangled, within ${m} m`]) },
  'Sever Force': { action: 'Full-round', cost: 20, tiers: save('Will', 'Failed: a Will save, DC 20 to 40, before every use of the Force', [-99, 10], [11, 15], [21, 20], [36, 25], [51, 30]), note: 'Also costs 1 Force Point. Only on someone whose dark side points are at least half their Wisdom.' },
  // Dark Side
  'Control Mind': { action: 'Full-round, then a move action each round', options: [['Start (upkeep depends on numbers)', 5, 20]], good: (level) => `+${Math.max(1, Math.floor(level / 4))} on your minions' attacks and skill checks` },
};

// Force feats that cost vitality.
export const FEAT_POWERS = {
  'Burst of Speed': ['10 times your speed for 1 round, jumps 5 times as far', 5],
  'Force Speed': ['20 times your speed for 1 round, jumps 10 times as far', 8],
  'Knight Speed': ['20 times your speed for 1 round, jumps 10 times as far', 8],
  'Master Speed': ['30 times your speed for 1 round, jumps 15 times as far', 12],
  'Force Flight': ['Move Object check: 10 m, 15 m from 20, 20 m from 25', 4],
  'Force Whirlwind': ['Move Object, DC 20: a whirlwind with a radius of 4 m', 6],
  'Force Mind': ['+2 to one ability of each ally. Cost for 1 ally, +1 for each more', 5],
  'Improved Force Mind': ['+4 to one ability of each ally. Cost for 1 ally, +1 for each more', 9],
  'Knight Mind': ['+6 to one ability of each ally. Cost for 1 ally, +1 for each more', 13],
  'Master Mind': ['+8 to one ability of each ally. Cost for 1 ally, +1 for each more', 17],
  'Summon Storm': ['Rain, wind and lightning; the same again each round you keep it up', 5],
  'Battle Meditation': ['+1 on attacks and dark side saves for one ally within 10 m, +1 vitality for each more', 2],
  'Beast Language': ['Talk with one kind of creature for an hour', 2],
  'Body Adjustment': ['An hour of protection from heat and cold', 2],
  'Recover Weapon': ['A thrown weapon that missed comes back', 2],
  'Weather Sense': ['Wisdom check, DC 15, to predict the weather', 2],
  'Cure Disease': ['An hour, against the disease\u2019s DC + 10', 5],
  'Cure Poison': ['An hour, against the poison\u2019s DC + 10', 5],
  Morichro: ['A target within 10 m falls into a trance, or worse', 16],
};

// Techniques from the Hero's Guide, pages 139 and 140: [key, name, multiplier, what it does, code in "can"]
export const TECHNIQUES = [
  ['empower', 'Empower', 3, 'dice results \u00d7 1.5', 'e'],
  ['maximize', 'Maximize', 4, 'dice at their highest', 'e'],
  ['enlarge', 'Enlarge', 2, 'double range', 'l'],
  ['extend', 'Extend', 2, 'lasts twice as long', 'x'],
];
export const works = (power, code) => (POWERS[power]?.can || '').includes(code);

export const TRADITIONS = {
  Jedi: ['Lightsaber, the Jedi Code and the Council.', []],
  'Baran Do Sage': ['Kel Dor seers who listen to the Force to foresee danger.', ['Enhanced Danger Sense', 'Weather Sense', 'Aware', 'Peacemaker']],
  Matukai: ['The body is the focus of the Force. Signature weapon: the wan-shen.', ['Body Adjustment', 'Martial Arts', 'Defensive Martial Arts', 'Spellcaster']],
  'Zeison Sha': ['Self-reliant masters of moving things. Signature weapon: the discblade.', ['Force Shield', 'Recover Weapon', 'Force Whirlwind', 'Kinetic Might', 'Kinetic Combat']],
  Fallanassi: ['Followers of the White Current who hide and deceive.', ['Doppelganger']],
  Sith: ['Power through the dark side.', ['Malevolent', 'Hatred', 'Rage', 'Sith Sorcery']],
};

// The powers this character can use now.
export function usablePowers(c, out = calculate(c)) {
  const skills = c.forceSkills.map((s, i) => ({ name: s.name, total: out.forceSkills[i]?.total, ok: out.forceSkills[i]?.usable, dark: out.forceSkills[i]?.dark })).filter((s) => s.ok && POWERS[s.name]);
  const feats = [...new Set([...c.feats, ...c.forceFeats].map((f) => readFeat(f).name))].filter((n) => FEAT_POWERS[n]).map((name) => ({ name, feat: true }));
  return [...skills, ...feats];
}

const top = (dice) => dice.replace(/(\d+)d(\d+)/g, (_, n, d) => n * d).replace(/(\d+)\+(\d+)/g, (_, a, b) => Number(a) + Number(b));
// use: { power, roll, option, empower, maximize, enlarge, extend, split, fast }
export function usePower(c, use, out = calculate(c)) {
  const spell = [...c.feats, ...c.forceFeats].some((f) => readFeat(f).name === 'Spellcaster');
  if (FEAT_POWERS[use.power]) {
    const [text, cost] = FEAT_POWERS[use.power];
    return { ok: true, result: null, text, cost: Math.max(1, cost - (spell ? 1 : 0)), notes: [] };
  }
  const p = POWERS[use.power];
  const i = c.forceSkills.findIndex((s) => s.name === use.power);
  if (!p || i < 0) return null;
  const level = out.forceLevel;
  const result = num(use.roll) + num(out.forceSkills[i].total);
  const option = p.options?.[Math.min(num(use.option), p.options.length - 1)];
  let cost = p.cost ?? 0;
  let text, ok;
  if (p.good) {
    ok = result >= option[2];
    text = ok ? (typeof p.good === 'function' ? p.good(level) : p.good) : `Not enough: DC ${option[2]}`;
    cost = option[1];
  } else {
    const tier = (p.byOption ? p.byOption[num(use.option)] : p.tiers).findLast(([from]) => result >= from);
    ok = !!tier;
    text = ok ? tier[1] : p.fail || 'Not enough';
    if (typeof option?.[1] === 'number') cost = option[1];
    else if (tier?.[2] !== undefined) cost = tier[2];
    if (use.power === 'Heal Self' && ok) {
      if (option[1] === 'v') { cost = 0; text = `Heal ${text.split(',')[0]}`; } else if (result < 15) { ok = false; text = 'Not enough for wounds: 15 or more'; cost = 1; } else text = `Heal ${text.slice(text.indexOf(',') + 2)}`;
    }
    if (p.levelDc) text = p.levelDc.replace('%', 10 + level) + text;
  }
  const notes = [];
  if (p.dice && use.maximize) { text = text.replace(/\d+d\d+(\+\d+)?/g, (d) => top(d) + (use.empower ? ` + half of ${d}` : '')); } else if (p.dice && use.empower) text = text.replace(/\d+d\d+(\+\d+)?/g, (d) => `${d} \u00d7 1.5`);
  const factors = TECHNIQUES.filter(([key, , , , code]) => use[key] && works(use.power, code)).map((t) => t[2]);
  const splits = works(use.power, 's') ? Math.max(0, Math.floor(num(use.split))) : 0;
  for (let n = 0; n < splits; n += 1) factors.push(2);
  if (use.fast) factors.push(2);
  if (spell) cost = Math.max(1, cost - 1);
  if (factors.length) cost = (cost || (use.fast ? 1 : 0)) * (factors.reduce((a, b) => a + b, 0) - (factors.length - 1));
  if (p.range) notes.push(`Range ${p.range * (use.enlarge && works(use.power, 'l') ? 2 : 1)} m.`);
  if (p.time) notes.push(`Lasts ${p.time}${use.extend && works(use.power, 'x') ? ', twice as long with Extend' : ''}.`);
  if (splits) notes.push(`${splits + 1} targets.`);
  if (p.radius) notes.push(`Within ${100 * level} m.`);
  if (p.note) notes.push(p.note);
  if (p.harm) notes.push('Harming a living being with it earns a dark side point.');
  return { ok, result, text, cost, action: p.action, notes, why: `${num(use.roll)} rolled ${signed(num(out.forceSkills[i].total))}` };
}

// Force powers come off vitality. At 0 vitality, someone with Control may pay half in wounds.
export function payForce(c, cost) {
  const next = JSON.parse(JSON.stringify(c));
  const have = Math.max(0, num(c.vitality.current));
  if (cost <= have) { next.vitality.current = have - cost; return { data: next, vitality: cost, wounds: 0 }; }
  const control = [...c.feats, ...c.forceFeats].some((f) => readFeat(f).name === 'Control');
  const wounds = Math.max(1, Math.ceil(cost / 2));
  if (have === 0 && control && num(c.wounds.current) > 0) {
    next.wounds.current = num(c.wounds.current) - wounds;
    next.fatigued = true;
    return { data: next, vitality: 0, wounds };
  }
  return { data: null, reason: have === 0 && !control ? 'No vitality left. With the Control feat you could pay with wounds.' : `This costs ${cost} vitality and you have ${have}.` };
}
