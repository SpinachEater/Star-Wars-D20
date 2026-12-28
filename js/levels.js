// Gaining a level, worked out on a copy of the sheet. No DOM in here.
import * as R from './rules.js';
import { KNIGHT_FEATS, TRAINING_FEATS, JEDI_CLASSES } from './data.js';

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
  if (R.num(c.xp) < R.xpForLevel(after.level)) warnings.push(`Level ${after.level} needs ${R.xpForLevel(after.level).toLocaleString()} XP; the sheet has ${R.num(c.xp).toLocaleString()}.`);
  const isNew = !c.classes.some((r) => r.name === className && R.num(r.level) > 0);
  if (isNew && BASE_JEDI.includes(className) && c.classes.some((r) => BASE_JEDI.includes(r.name) && R.num(r.level) > 0)) warnings.push('A character can take only one of the two Jedi classes.');
  if (isNew && JEDI_CLASSES.has(className) && !before.feats.some((f) => f.name === 'Force-Sensitive')) warnings.push('Joining a Jedi class later does not give Force-Sensitive for free; it has to be chosen as a feat.');
  if (isNew && R.findClass(row)?.prestige) {
    const missing = R.checkPrestige(c, before, className).filter((l) => l.ok === false);
    if (missing.length) warnings.push(`Requirements still missing: ${missing.map((l) => l.text).join('; ')}.`);
  }
  return {
    level: after.level, die: dieSize(row), warnings, blocked: after.level > 20 || after.level === before.level,
    points: R.levelPoints(row, R.abilityMod(before.ability.int.base), c.species),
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
  if (['Skill Emphasis', 'Weapon Focus', 'Exotic Weapon Proficiency'].includes(kind)) return { name: kind };
  return {};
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
  if (path === 'forceSkills') return { step: calc.isClass ? 1 : 0.5, max: calc.max, closed: !!calc.locked };
  const info = R.getSkill(row.name);
  const inClass = row.cls ? row.cls === 'class' : !!info && R.isClassSkill(className, info);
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
  const points = R.num(next.forcePoints) + 1;
  next.forcePoints = sensitive ? points : Math.max(R.num(next.forcePoints), Math.min(5, points));
  return next;
}
