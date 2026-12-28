// Gaining a level, worked out on a copy of the sheet. No DOM in here.
import * as R from './rules.js';
import { MODELS } from './droids.js';
import { KNIGHT_FEATS, TRAINING_FEATS, JEDI_CLASSES, SPECIES_TRAITS, SCORE_COST, START_CREDITS } from './data.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
export const dieSize = (row) => Number((R.findClass(row)?.die || 'd8').slice(1));
const BASE_JEDI = ['Jedi Consular', 'Jedi Guardian'];

// The sheet with one more level in a class: only the class row changes.
export function withLevel(c, className) {
  const next = clone(c);
  const row = next.classes.find((r) => r.name === className);
  if (row) row.level = R.num(row.level) + 1;
  else next.classes.push({ name: className, level: 1 });
  return next;
}

// What the next level in this class brings.
export function levelPlan(c, className) {
  const before = R.calculate(c);
  const draft = withLevel(c, className);
  const after = R.calculate(draft);
  const row = draft.classes.find((r) => r.name === className);
  const left = before.due.map((d) => d.from + d.kind);
  const warnings = [];
  if (after.level > 20) warnings.push('20 is the highest character level.');
  if (after.level === before.level) warnings.push(`${className} has no more levels.`);
  if (R.num(c.xp) < R.xpForLevel(after.heroLevel)) warnings.push(`Level ${after.heroLevel} needs ${R.xpForLevel(after.heroLevel).toLocaleString()} XP; the sheet has ${R.num(c.xp).toLocaleString()}.`);
  const isNew = !c.classes.some((r) => r.name === className && R.num(r.level) > 0);
  if (isNew && BASE_JEDI.includes(className) && c.classes.some((r) => BASE_JEDI.includes(r.name) && R.num(r.level) > 0)) warnings.push('A character can take only one of the two Jedi classes.');
  if (isNew && JEDI_CLASSES.has(className) && !before.feats.some((f) => f.name === 'Force-Sensitive')) warnings.push('Joining a Jedi class later does not give Force-Sensitive for free; it has to be chosen as a feat.');
  if (isNew && R.findClass(row)?.prestige) {
    const missing = R.checkPrestige(c, before, className).filter((l) => l.ok === false);
    if (missing.length) warnings.push(`Requirements still missing: ${missing.map((l) => l.text).join('; ')}.`);
  }
  return {
    level: after.level, die: dieSize(row), warnings, blocked: after.level > 20 || after.level === before.level,
    points: R.levelPoints(c, row, R.abilityMod(before.ability.int.base)),
    ability: after.level % 4 === 0,
    due: after.due.filter((d) => { const i = left.indexOf(d.from + d.kind); if (i >= 0) { left.splice(i, 1); return false; } return true; }),
    free: after.granted.filter((g) => !before.feats.some((f) => R.sameFeat(f, g))),
    draft,
  };
}

// The choices each kind of feat leaves open: {names} to pick from, or a fixed {name} that needs a detail.
export function feature(kind) {
  if (kind.startsWith('Force training')) return { names: TRAINING_FEATS };
  if (kind === 'Knight feat') return { names: KNIGHT_FEATS };
  return R.FEATS.includes(kind) ? { name: kind } : {};
}

// Adds a chosen feat to the right list.
export function addFeat(c, feat) {
  const f = R.readFeat(feat);
  if (f.name) c[R.FORCE_FEATS.includes(f.name) ? 'forceFeats' : 'feats'].push({ name: f.name, detail: f.detail });
}

// What one skill point buys in this row when levelling in className.
export function rankPrice(c, out, path, i, className) {
  const row = c[path][i];
  const calc = out[path][i];
  if (calc.hidden) return { step: 1, max: 0, closed: true };
  if (path === 'forceSkills') return { step: calc.isClass ? 1 : 0.5, max: calc.max, closed: !!calc.locked };
  const info = R.getSkill(row.name);
  const inClass = row.cls ? row.cls === 'class' : R.hasClassSkill(c, className, info);
  return { step: inClass ? 1 : 0.5, max: calc.max, closed: false };
}
export const pointsSpent = (c, out, added, className) => Object.entries(added).reduce((t, [key, points]) => {
  const [path, i] = key.split('.');
  return t + (rankPrice(c, out, path, i, className).closed ? 0 : points);
}, 0);

// added is {"skills.3": points, ...}; each point buys one step.
export function spendPoints(c, added, className) {
  const out = R.calculate(c);
  for (const [key, points] of Object.entries(added)) {
    const [path, i] = key.split('.');
    const price = rankPrice(c, out, path, i, className);
    if (!price.closed) c[path][i].ranks = R.num(c[path][i].ranks) + points * price.step;
  }
  return c;
}

// choice: {className, roll, ability, feats: [{name, detail}], added}
export function levelUp(c, choice) {
  const before = R.calculate(c);
  const next = withLevel(c, choice.className);
  if (choice.ability) {
    const a = next.abilities[choice.ability];
    a.score = R.num(a.score) + 1;
    if (a.temp !== '' && Number.isFinite(Number(a.temp))) a.temp = Number(a.temp) + 1;
  }
  for (const f of choice.feats || []) addFeat(next, f);
  spendPoints(next, choice.added || {}, choice.className);
  const after = R.calculate(next);
  const gained = Math.max(1, R.num(choice.roll) + R.abilityMod(after.ability.con.base));
  next.vitality.max = R.num(next.vitality.max) + gained;
  next.vitality.current = R.num(next.vitality.current) + gained + after.bonus.vitality.total - before.bonus.vitality.total;
  next.wounds.current = R.num(next.wounds.current) + after.wounds - before.wounds;
  const sensitive = after.feats.some((f) => f.name === 'Force-Sensitive');
  const newly = sensitive && !before.feats.some((f) => f.name === 'Force-Sensitive');
  const points = R.num(next.forcePoints) + 1 + (newly ? 1 : 0); // the feat itself brings one
  next.forcePoints = sensitive ? points : Math.max(R.num(next.forcePoints), Math.min(5, points));
  return next;
}

// ---------- a new character ----------

// Starting money is dice d sides × times; some species roll one more die.
export const startMoney = (choice) => ({ dice: SPECIES_TRAITS[choice.species].wealthy ? 2 : 1, sides: START_CREDITS[choice.className][0], times: START_CREDITS[choice.className][1] });

export const scoreCost = (scores) => Object.values(scores).reduce((t, v) => t + (SCORE_COST[v] ?? NaN), 0);
// The book allows a complete reroll when the modifiers add up to 0 or less, or nothing is above 13.
export const mayReroll = (scores) => scores.reduce((t, v) => t + R.abilityMod(v), 0) <= 0 || Math.max(...scores) <= 13;

// choice: {name, species, className, scores, feats, added, credits}. Scores are before species adjustments.
export function startCharacter(choice) {
  const c = R.newCharacter(choice.name || '');
  const traits = SPECIES_TRAITS[choice.species];
  c.species = choice.species;
  c.speciesInScores = false;
  c.size = traits.size;
  c.speed = traits.speed;
  c.languages = traits.languages.map(([name, literate]) => ({ name, literate }));
  c.weapons = R.naturalWeapons(choice.species);
  c.classes = [{ name: choice.className, level: 1 }];
  if (choice.house) R.setHouse(c, true);
  for (const [k, v] of Object.entries(choice.scores)) c.abilities[k].score = v;
  return c;
}
export function createCharacter(choice) {
  const c = startCharacter(choice);
  for (const f of choice.feats || []) addFeat(c, f);
  spendPoints(c, choice.added || {}, choice.className);
  if (choice.className.startsWith('Jedi')) c.weapons.push({ attack: '', bonus: 0, prof: '', ...R.fillWeapon('Lightsaber') });
  c.credits = R.num(choice.credits);
  c.vitality.max = Math.max(1, dieSize(c.classes[0]) + R.abilityMod(R.calculate(c).ability.con.base));
  const out = R.calculate(c);
  c.vitality.current = out.vitality;
  c.wounds.current = out.wounds;
  c.forcePoints = 1 + (out.feats.some((f) => f.name === 'Force-Sensitive') ? 1 : 0);
  return c;
}

// Turns the sheet into a factory-fresh droid of this model. Name, notes, gear and credits stay.
export function startDroid(c, name) {
  const m = MODELS[name];
  const next = clone(c);
  const blank = R.newCharacter();
  Object.assign(next, { species: 'Droid', speciesInScores: true, size: m.size, speed: m.speed, forceFeats: [], forceSkills: blank.forceSkills, forcePoints: 0, darkSidePoints: 0, turnedDark: false, tradition: '', archetype: '', variants: [], goal: '' });
  next.droid = { ...blank.droid, model: name, degree: String(m.degree), move: m.move, parts: m.gear.map((n) => ({ name: n })) };
  R.ABILITIES.forEach(([k], i) => { next.abilities[k] = { score: m.scores[i], temp: '' }; });
  next.classes = m.classes.map(([n, level]) => ({ name: n, level }));
  next.feats = m.feats.map((f) => { const { name: n, detail } = R.readFeat(f); return { name: n, detail: detail.replace('[', '(').replace(']', ')') }; });
  if (c.house) R.setHouse(next, false);
  next.skills = blank.skills;
  for (const [n, spec, ranks] of m.skills) {
    let row = next.skills.find((s) => s.name === n && !s.ranks);
    if (!row) { row = { ...next.skills.find((s) => s.name === n) }; next.skills.splice(next.skills.findLastIndex((s) => s.name === n) + 1, 0, row); }
    Object.assign(row, { spec, ranks });
  }
  if (c.house) R.setHouse(next, true);
  next.armor = m.armor ? [{ ...R.fillArmor(m.armor, next), worn: true, proficient: true }] : [];
  next.vitality = { max: 0, current: 0 };
  next.skillPointsMisc = 0;
  // The book says how many points are left to spend.
  next.skillPointsMisc = m.unspent - R.calculate(next).points.left;
  next.wounds = { misc: 0, current: R.calculate(next).wounds };
  return next;
}
