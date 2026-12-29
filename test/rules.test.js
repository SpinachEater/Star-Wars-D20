import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/rules.js';
import { customLimits, customWork } from '../js/armory.js';
import { startingCredits, GEAR, findGear } from '../js/gear.js';
import { CYBER, partCost } from '../js/cyber.js';
import * as A from '../js/ailments.js';
import * as Fac from '../js/factions.js';
import * as S from '../js/ships.js';
import * as D from '../js/droids.js';
import * as L from '../js/levels.js';
import * as Lay from '../js/layout.js';
import * as Dice from '../js/dice.js';
import * as P from '../js/portrait.js';
import * as H from '../js/health.js';
import * as F from '../js/fight.js';
import * as Force from '../js/force.js';
import { EXTRA_FEATS } from '../js/feats.js';
import { SPECIES_TRAITS, FEAT_BONUSES, CLASS_FEATS, WEAPONS, ARMOR, WEAPON_GROUPS, PRESTIGE, FEAT_NEEDS, CLASS_DUE, CLASS_ABILITIES, ARCHETYPES, abilityNote } from '../js/data.js';

const hero = (over = {}) => ({ ...R.newCharacter('Test'), ...over });
const withScores = (scores) => {
  const c = R.newCharacter('Test');
  for (const [k, v] of Object.entries(scores)) c.abilities[k].score = v;
  return c;
};
const skill = (c, calc, name) => calc.skills[c.skills.findIndex((s) => s.name === name)];

test('ability modifiers (table 1-1)', () => {
  assert.deepEqual([1, 3, 5, 7, 9, 10, 11, 12, 18, 30].map(R.abilityMod), [-5, -4, -3, -2, -1, 0, 0, 1, 4, 10]);
});

test('class tables have 20 levels and match rows read off the book', () => {
  const at = (name, level) => { const r = R.classRow({ name, level }); return [r.bab, r.fort, r.ref, r.will, r.def, r.rep]; };
  for (const c of Object.values(R.CLASSES)) for (const k of ['bab', 'fort', 'ref', 'will', 'def', 'rep']) assert.equal(c[k].length, 20);
  assert.deepEqual(at('Fringer', 4), [3, 4, 2, 1, 4, 0]);
  assert.deepEqual(at('Fringer', 13), [9, 8, 6, 4, 8, 3]);
  assert.deepEqual(at('Noble', 1), [0, 0, 1, 2, 2, 1]);
  assert.deepEqual(at('Noble', 20), [15, 6, 9, 12, 10, 6]);
  assert.deepEqual(at('Scoundrel', 11), [8, 3, 7, 3, 7, 3]);
  assert.deepEqual(at('Scout', 9), [6, 4, 4, 4, 6, 2]);
  assert.deepEqual(at('Soldier', 6), [6, 5, 2, 2, 5, 2]);
  assert.deepEqual(at('Soldier', 18), [18, 11, 6, 6, 11, 5]);
  assert.deepEqual(at('Tech Specialist', 13), [9, 5, 5, 6, 7, 3]);
  assert.deepEqual(at('Force Adept', 5), [3, 3, 3, 4, 5, 1]);
  assert.deepEqual(at('Jedi Consular', 8), [6, 6, 4, 6, 6, 3]);
  assert.deepEqual(at('Jedi Guardian', 9), [9, 6, 6, 4, 7, 3]);
  assert.deepEqual(at('Jedi Guardian', 20), [20, 12, 12, 9, 12, 5]);
});

test("the book's multiclass examples", () => {
  const saves = R.calculate(hero({ classes: [{ name: 'Noble', level: 7 }, { name: 'Soldier', level: 4 }] })).saves;
  assert.deepEqual([saves.ref.total, saves.fort.total, saves.will.total], [5, 6, 6]);
  assert.equal(R.calculate(hero({ classes: [{ name: 'Noble', level: 6 }, { name: 'Soldier', level: 2 }] })).babText, '+6/+1');
  assert.equal(R.calculate(hero({ classes: [{ name: 'Noble', level: 4 }, { name: 'Soldier', level: 1 }] })).classDef, 4);
  assert.equal(R.calculate(hero({ classes: [{ name: 'Noble', level: 4 }, { name: 'Soldier', level: 1 }, { name: 'Scout', level: 1 }] })).classDef, 4);
  assert.equal(R.calculate(hero({ classes: [{ name: 'Noble', level: 4 }, { name: 'Scout', level: 4 }] })).rep, 3);
});

test('a prestige class carries no multiclass Defense penalty', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 5 }, { custom: true, prestige: true, name: 'Elite Trooper', level: 1, def: 1 }] });
  assert.equal(R.calculate(c).classDef, 6);
  c.classes[1].prestige = false;
  assert.equal(R.calculate(c).classDef, 4);
});

test('attack sequences', () => {
  assert.equal(R.attackSequence(12, 12), '+12/+7/+2');
  assert.equal(R.attackSequence(20, 20), '+20/+15/+10/+5');
  // A high ability score does not grant an extra attack.
  assert.equal(R.attackSequence(7, 4), '+7');
});

test('experience and ranks (table 3-1)', () => {
  assert.deepEqual([999, 1000, 9999, 10000, 190000, 999999].map(R.levelForXp), [1, 2, 4, 5, 20, 20]);
  const out = R.calculate(hero({ classes: [{ name: 'Scout', level: 4 }] }));
  assert.deepEqual(out.maxRanks, { class: 7, cross: 3.5 });
});

test('loads (table 6-10)', () => {
  assert.deepEqual(R.loadLimits(10), [16.5, 33, 50]);
  assert.deepEqual(R.loadLimits(10, 'Small'), [12.375, 24.75, 37.5]);
  assert.deepEqual(R.loadLimits(30), [266, 532, 800]);
});

test('armor and load: the worse one applies, they do not stack', () => {
  const c = withScores({ dex: 18, str: 10 });
  c.armor = [{ name: 'Padded', worn: true, proficient: true, maxDex: 3, penalty: -4, weight: 13 }];
  c.gear = [{ name: 'Pack', qty: 2, weight: 10 }];
  const out = R.calculate(c);
  assert.equal(out.weight, 33);
  assert.equal(out.load, 'Medium');
  assert.equal(out.dexDef, 3);
  assert.equal(out.checkPenalty, -4);
  assert.equal(skill(c, out, 'Hide').total, 0);
  assert.equal(skill(c, out, 'Balance').total, 4);
  assert.equal(out.attack.ranged.total, 4);
  c.armor[0].proficient = false;
  const bad = R.calculate(c);
  assert.equal(skill(c, bad, 'Balance').total, 0);
  assert.equal(skill(c, bad, 'Hide').total, 0);
  assert.equal(bad.attack.ranged.total, 0);
});

test('class skills, half ranks and limits', () => {
  const c = withScores({ int: 14 });
  c.classes = [{ name: 'Scoundrel', level: 1 }];
  const set = (n, ranks) => { c.skills.find((s) => s.name === n).ranks = ranks; };
  set('Appraise', 4); set('Repair', 0); set('Diplomacy', 2.5);
  const out = R.calculate(c);
  assert.equal(skill(c, out, 'Appraise').total, 6);
  assert.equal(skill(c, out, 'Appraise').isClass, true);
  assert.equal(skill(c, out, 'Appraise').over, false);
  assert.equal(skill(c, out, 'Repair').usable, false);
  assert.equal(skill(c, out, 'Diplomacy').total, 2);
  assert.equal(skill(c, out, 'Diplomacy').over, true);
});

test('Force skill ranks follow Force-user levels', () => {
  const out = R.calculate(hero({ classes: [{ name: 'Fringer', level: 2 }, { name: 'Jedi Guardian', level: 1 }] }));
  assert.deepEqual(out.maxForceRanks, { class: 4, cross: 2 });
});

test('temporary scores drive the totals', () => {
  const c = withScores({ con: 12 });
  c.abilities.con.temp = 16;
  const out = R.calculate(c);
  assert.equal(out.saves.fort.total, 5);
  assert.equal(out.wounds, 16);
});

test('files: gaps are filled, junk is refused, nothing is lost', () => {
  const c = R.newCharacter('Kept');
  c.gear.push({ name: 'Rope', qty: 1, weight: 2 });
  assert.deepEqual(R.normalize(JSON.parse(JSON.stringify(c))), c);
  assert.equal(R.normalize({ name: 'Old', abilities: {} }).abilities.str.score, 10);
  assert.throws(() => R.normalize([]));
  assert.throws(() => R.normalize({ hello: 1 }));
});

// ---------- 1. species ----------

test('species: traits exist for every species and names match real skills', () => {
  assert.deepEqual(Object.keys(SPECIES_TRAITS).sort(), Object.keys(R.SPECIES).sort());
  for (const t of Object.values(SPECIES_TRAITS)) for (const [to] of t.bonuses) {
    assert.ok(['fort', 'ref', 'will', 'init', 'defense', 'melee', 'ranged'].includes(to) || R.getSkill(to.split(':')[0]), to);
  }
});

test('species: bonuses reach skills, saves, initiative and Defense', () => {
  let c = hero({ species: 'Bothan' });
  let out = R.calculate(c);
  assert.equal(skill(c, out, 'Spot').total, 2);
  assert.equal(skill(c, out, 'Gather Information').why, '+2 Bothan');
  assert.equal(skill(c, out, 'Listen').total, 0);
  c = hero({ species: 'Zabrak', classes: [{ name: 'Fringer', level: 1 }] });
  out = R.calculate(c);
  assert.deepEqual([out.saves.fort.total, out.saves.ref.total, out.saves.will.total], [4, 1, 2]);
  assert.equal(R.calculate(hero({ species: 'Cerean' })).initiative, 2);
  assert.equal(R.calculate(hero({ species: 'Trandoshan' })).defense, R.calculate(hero()).defense + 1);
});

test('species: a Knowledge bonus needs the right specialty', () => {
  const c = hero({ species: 'Ithorian' });
  c.skills.find((s) => s.name === 'Knowledge').spec = 'Wilderness lore';
  const out = R.calculate(c);
  assert.deepEqual(out.skills.filter((_, i) => c.skills[i].name === 'Knowledge').map((s) => s.bonus), [4, 0]);
});

test('species: ability adjustments are added only when asked', () => {
  const c = hero({ species: 'Wookiee' });
  assert.equal(R.calculate(c).ability.str.score, 10);
  c.speciesInScores = false;
  const out = R.calculate(c);
  assert.deepEqual([out.ability.str.score, out.ability.dex.mod, out.ability.cha.mod], [14, -1, -1]);
});

test('sheets saved before automatic bonuses keep their totals', () => {
  const old = R.newCharacter('Old');
  delete old.auto; delete old.speciesInScores; old.schema = 1;
  old.species = 'Bothan';
  old.skills.find((s) => s.name === 'Spot').misc = 2;
  const c = R.normalize(old);
  assert.equal(c.auto, false);
  assert.equal(skill(c, R.calculate(c), 'Spot').total, 2);
  assert.equal(R.normalize(R.newCharacter()).auto, true);
});

// ---------- 2. feats ----------

const feat = (name, detail = '') => ({ name, detail });
const total = (c, name) => skill(c, R.calculate(c), name).total;

test('feats: every bonus names a real feat and a real target', () => {
  for (const [name, list] of Object.entries(FEAT_BONUSES)) {
    assert.ok([...R.FEATS, ...R.FORCE_FEATS].includes(name), name);
    for (const [to] of list) assert.ok(['fort', 'ref', 'will', 'init', 'defense', 'rep', 'vitality', 'wounds'].includes(to) || R.getSkill(to.split(':')[0]) || R.getForceSkill(to), to);
  }
  for (const f of [...Object.values(CLASS_FEATS), ...Object.values(SPECIES_TRAITS).map((t) => t.feats)].flat()) assert.ok([...R.FEATS, ...R.FORCE_FEATS].includes(R.readFeat(f).name), f);
});

test('feats: bonuses reach the totals', () => {
  const c = hero({ feats: [feat('Alertness'), feat('Quickness'), feat('quickness'), feat('Toughness'), feat('Improved Initiative'), feat('Great Fortitude'), feat('Fame')] });
  c.vitality.max = 20;
  const out = R.calculate(c);
  assert.equal(skill(c, out, 'Listen').total, 2);
  assert.deepEqual([out.vitality, out.wounds, out.initiative, out.saves.fort.total, out.rep], [26, 13, 4, 4, 3]);
  c.auto = false;
  const off = R.calculate(c);
  assert.deepEqual([off.vitality, off.wounds, off.initiative, off.saves.fort.total, off.rep], [20, 10, 0, 2, 0]);
});

test('feats: two aptitude bonuses do not add up, other types do', () => {
  const c = hero({ feats: [feat('Persuasive'), feat('Trick')] });
  assert.equal(total(c, 'Bluff'), 2);
  c.feats.push(feat('Skill Emphasis', 'Bluff'));
  assert.equal(total(c, 'Bluff'), 5);
  c.feats.push(feat('Headstrong'));
  assert.equal(total(c, 'Intimidate'), 4);
  // Alertness from the species and typed in again counts once, on top of the species bonus of others.
  assert.equal(total(hero({ species: 'Ewok', feats: [feat('Alertness')] }), 'Spot'), 2);
  assert.equal(total(hero({ species: 'Rodian', feats: [feat('Alertness')] }), 'Spot'), 4);
});

test('feats: Skill Emphasis follows the specialty and Force skills', () => {
  const c = hero({ feats: [feat('Skill Emphasis (Knowledge (tactics))'), feat('Skill Emphasis', 'see force')] });
  const know = c.skills.filter((s) => s.name === 'Knowledge');
  know[1].spec = 'Tactics';
  const out = R.calculate(c);
  assert.deepEqual(out.skills.filter((_, i) => c.skills[i].name === 'Knowledge').map((s) => s.bonus), [0, 3]);
  assert.equal(out.forceSkills[c.forceSkills.findIndex((s) => s.name === 'See Force')].total, 3);
});

test('feats: a species bonus feat has its effect, and free class feats are known', () => {
  assert.equal(skill(hero({ species: 'Duros' }), R.calculate(hero({ species: 'Duros' })), 'Pilot').bonus, 2);
  const names = (over) => R.grantedFeats(hero(over)).map(R.featText);
  assert.ok(names({ classes: [{ name: 'Jedi Guardian', level: 1 }] }).includes('Force-Sensitive'));
  assert.ok(!names({ classes: [{ name: 'Scout', level: 1 }, { name: 'Jedi Guardian', level: 1 }] }).includes('Force-Sensitive'));
  assert.ok(!names({ species: 'Ewok', classes: [{ name: 'Soldier', level: 1 }] }).includes('Weapon Group Proficiency (blaster rifles)'));
});

// ---------- 3. weapons and armor ----------

const armed = (name, over = {}) => { const c = hero(over); c.weapons = [{ ...R.fillWeapon(name), attack: '', bonus: 0, prof: '' }]; return c; };
const weapon = (c) => R.calculate(c).weapons[0];

test('weapons: the list is complete and consistent', () => {
  assert.equal(new Set(WEAPONS.map((x) => x.name)).size, WEAPONS.length);
  for (const x of WEAPONS) {
    assert.ok(x.group === 'exotic' || WEAPON_GROUPS.includes(x.group), x.name);
    assert.equal(R.findWeapon({ name: x.name }), x);
    assert.ok(x.size === '' || x.size in R.SIZES, x.name);
  }
  assert.equal(R.findWeapon({ name: 'double-bladed lightsaber' }).name, 'Lightsaber, double');
  assert.equal(ARMOR.length, 28);
});

test('weapons: attack comes from the sheet, feats and proficiency', () => {
  const c = armed('Blaster rifle', { classes: [{ name: 'Soldier', level: 6 }] });
  c.abilities.dex.score = 16;
  assert.equal(weapon(c).text, '+9/+4');
  assert.equal(weapon(c).damage, '3d8');
  c.feats = [feat('Weapon Focus', 'blaster rifle')];
  c.weapons[0].bonus = 1;
  assert.equal(weapon(c).attack, 11);
  c.classes = [{ name: 'Noble', level: 1 }];
  assert.equal(weapon(c).attack, 1);
  c.weapons[0].prof = 'yes';
  assert.equal(weapon(c).attack, 5);
});

test('weapons: Strength goes to melee damage, half again with two hands', () => {
  const c = armed('Vibroblade', { classes: [{ name: 'Soldier', level: 1 }] });
  c.abilities.str.score = 16;
  assert.deepEqual([weapon(c).damage, weapon(c).text], ['2d6+3', '+4']);
  c.weapons = [{ ...R.fillWeapon('Vibro-ax') }];
  assert.equal(weapon(c).damage, '2d10+4');
  c.weapons = [{ ...R.fillWeapon('Quarterstaff') }];
  assert.equal(weapon(c).damage, '1d6+4/1d6+4');
  c.weapons = [{ ...R.fillWeapon('Grenade, frag') }];
  assert.equal(weapon(c).damage, '4d6+1');
  c.abilities.str.score = 8;
  c.weapons = [{ ...R.fillWeapon('Bow') }];
  assert.equal(weapon(c).damage, '1d8\u22121');
});

test('weapons: finesse, lightsaber growth and martial arts', () => {
  const c = armed('Lightsaber', { classes: [{ name: 'Jedi Guardian', level: 10 }], feats: [feat('Weapon Finesse', 'lightsaber')] });
  c.abilities.dex.score = 18;
  assert.deepEqual([weapon(c).attack, weapon(c).damage], [14, '4d8']);
  c.weapons = [R.fillWeapon('Lightsaber, double')];
  assert.equal(weapon(c).attack, 6);
  c.weapons = [R.fillWeapon('Unarmed strike')];
  c.feats = [feat('Martial Arts'), feat('Improved Martial Arts')];
  assert.equal(weapon(c).damage, '2d4');
});

test('weapons: a row typed by hand is left alone', () => {
  const c = hero(); c.weapons = [{ name: 'Family heirloom', attack: '+9', damage: '3d6' }];
  assert.equal(weapon(c).text, '');
  assert.equal(weapon(c).damage, '3d6');
});

test('armor: filling in from the book', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 1 }] });
  assert.deepEqual([R.fillArmor('Combat jumpsuit', c).proficient, R.fillArmor('Stormtrooper armor', c).proficient], [true, false]);
  const small = hero({ size: 'Small', speed: 6 });
  assert.deepEqual([R.fillArmor('Battle armor, padded', small).speed, R.fillArmor('Battle armor, padded', small).weight], ['4', 6.5]);
  c.armor = [{ ...R.fillArmor('Battle armor, heavy', c), worn: true, proficient: true }];
  assert.ok(R.calculate(c).notes.some((n) => n.includes('Armor Proficiency (heavy)')));
  c.feats = [feat('Armor Proficiency', 'heavy')];
  assert.ok(!R.calculate(c).notes.some((n) => n.includes('Armor Proficiency')));
});

// ---------- 4. prestige classes ----------

test('prestige: tables are complete and every name is real', () => {
  assert.equal(Object.keys(PRESTIGE).length, 71);
  for (const [n, p] of Object.entries(PRESTIGE)) {
    const levels = p.bab.length;
    assert.ok(levels === 10 || levels === 5, n);
    for (const k of ['bab', 'fort', 'ref', 'will', 'def', 'rep']) {
      assert.equal(p[k].length, levels, `${n} ${k}`);
      p[k].forEach((v, i) => assert.ok(i === 0 || (v - p[k][i - 1] >= 0 && v - p[k][i - 1] <= 1), `${n} ${k} ${i}`));
    }
    for (const s of p.skills) assert.ok(R.getSkill(s), `${n}: ${s}`);
    for (const s of Object.keys(p.needs.skills || {})) assert.ok(R.getSkill(s.split(':')[0]) || R.getForceSkill(s), `${n}: ${s}`);
    for (const f of [...(p.needs.feats || []), ...(p.needs.any || []), ...p.gives.map((g) => g[1])]) assert.ok([...R.FEATS, ...R.FORCE_FEATS].includes(R.readFeat(f).name), `${n}: ${f}`);
  }
});

test('prestige: rows read off the books', () => {
  const at = (name, level) => { const r = R.classRow({ name, level }); return [r.bab, r.fort, r.ref, r.will, r.def, r.rep]; };
  assert.deepEqual(at('Jedi Master', 7), [7, 4, 4, 5, 4, 4]);
  assert.deepEqual(at('Jedi Master', 10), [10, 6, 5, 6, 6, 5]);
  assert.deepEqual(at("Emperor's Hand", 7), [5, 2, 5, 2, 4, 2]);
  assert.deepEqual(at('Force Witch', 9), [6, 5, 4, 6, 4, 3]);
  assert.deepEqual(at('Imperial Inquisitor', 6), [5, 5, 3, 5, 4, 2]);
  assert.deepEqual(at('Sith Lord', 5), [5, 4, 4, 4, 4, 2]);
  assert.deepEqual(at('Sith Warrior', 6), [6, 5, 4, 4, 3, 2]);
});

test('prestige: works with class skills, Defense, Force levels, feats and lightsabers', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 7 }, { name: 'Jedi Master', level: 2 }] });
  c.weapons = [R.fillWeapon('Lightsaber')];
  const out = R.calculate(c);
  assert.deepEqual([out.level, out.forceLevel, out.bab, out.multiclass, out.weapons[0].damage], [9, 9, 9, 0, '4d8']);
  assert.equal(skill(c, out, 'Diplomacy').isClass, true);
  assert.equal(skill(c, out, 'Forgery').isClass, false);
  const m = hero({ classes: [{ name: 'Scout', level: 5 }, { name: 'Bounty Hunter', level: 1 }] });
  assert.equal(R.calculate(m).forceLevel, 0);
  assert.ok(R.grantedFeats(hero({ classes: [{ name: 'Scout', level: 5 }, { name: 'Elite Trooper', level: 1 }] })).some((f) => f.name === 'Armor Proficiency (heavy)'));
  assert.equal(R.calculate(hero({ classes: [{ name: 'Jedi Ace', level: 9 }] })).level, 5);
});

// ---------- 5. skill points ----------

test('skill points: earned', () => {
  const pts = (over, int = 10) => { const c = hero(over); c.abilities.int.score = int; return R.calculate(c).points.earned; };
  assert.equal(pts({ classes: [{ name: 'Scoundrel', level: 1 }] }, 14), 40);
  assert.equal(pts({ classes: [{ name: 'Scoundrel', level: 1 }], species: 'Human' }, 14), 44);
  assert.equal(pts({ classes: [{ name: 'Soldier', level: 3 }], species: 'Human' }), 16 + 4 + 2 * 5);
  // Never fewer than 1 point per level, 4 at 1st.
  assert.equal(pts({ classes: [{ name: 'Soldier', level: 2 }] }, 2), 5);
  // A second class does not multiply by four; prestige classes have their own number.
  assert.equal(pts({ classes: [{ name: 'Soldier', level: 6 }, { name: 'Scout', level: 1 }, { name: 'Bounty Hunter', level: 2 }] }), 16 + 20 + 6 + 12);
});

test('skill points: spent', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 1 }] });
  c.skills.find((s) => s.name === 'Climb').ranks = 4;
  c.skills.find((s) => s.name === 'Repair').ranks = 1.5;
  c.forceSkills.find((s) => s.name === 'Battlemind').ranks = 2;
  assert.deepEqual(R.calculate(c).points, { earned: 16, spent: 9, left: 7 });
  c.skillPointsMisc = -8;
  assert.equal(R.calculate(c).points.left, -1);
});

// ---------- 6. feat count and requirements ----------

test('feats due: levels, Human, class and Jedi knight feat', () => {
  const count = (over) => R.calculate(hero(over)).due.length;
  assert.equal(count({ classes: [{ name: 'Noble', level: 1 }] }), 1);
  assert.equal(count({ classes: [{ name: 'Noble', level: 1 }], species: 'Human' }), 2);
  assert.equal(count({ classes: [{ name: 'Soldier', level: 6 }] }), 3 + 4);
  assert.equal(count({ classes: [{ name: 'Jedi Guardian', level: 6 }] }), 3 + 4);
  assert.equal(count({ classes: [{ name: 'Jedi Guardian', level: 7 }] }), 3 + 5);
  assert.equal(count({ classes: [{ name: 'Scout', level: 5 }, { name: 'Elite Trooper', level: 2 }] }), 3 + 1 + 1);
});

test('feats chosen: the free ones do not count, however they are typed', () => {
  const c = hero({ classes: [{ name: 'Noble', level: 1 }], feats: [feat('Weapon Group Proficiency', 'simple'), feat('Weapon Group Proficiency (blaster pistols)'), feat('Alertness'), feat('')] });
  assert.equal(R.calculate(c).chosen, 1);
});

test('feat requirements: every name is real', () => {
  const real = [...R.FEATS, ...R.FORCE_FEATS];
  for (const [name, needs] of Object.entries(FEAT_NEEDS)) {
    assert.ok(real.includes(name), name);
    for (const f of needs.feats || []) assert.ok(real.includes(R.readFeat(f).name), `${name}: ${f}`);
    for (const s of Object.keys(needs.skills || {})) assert.ok(R.getSkill(s) || R.getForceSkill(s), s);
  }
});

test('feat requirements: warnings', () => {
  const problem = (c, i = 0) => R.calculate(c).featProblems.feats[i];
  const c = hero({ classes: [{ name: 'Soldier', level: 1 }], feats: [feat('Mobility')] });
  assert.equal(problem(c), 'Needs Dexterity 13, Dodge.');
  c.abilities.dex.score = 13; c.feats.push(feat('Dodge'));
  assert.equal(problem(c), '');
  assert.equal(problem(hero({ classes: [{ name: 'Noble', level: 4 }], feats: [feat('Weapon Focus', 'blaster rifle')] })), 'Needs proficiency with blaster rifle.');
  assert.equal(problem(hero({ feats: [feat('Run'), feat('run')] }), 1), 'Listed twice.');
  assert.equal(problem(hero({ feats: [feat('Toughness'), feat('Toughness')] }), 1), '');
  // Free from the class, so nothing to check.
  assert.equal(problem(hero({ classes: [{ name: 'Jedi Consular', level: 1 }], feats: [feat('Exotic Weapon Proficiency', 'lightsaber')] })), '');
  const f = hero({ classes: [{ name: 'Fringer', level: 1 }] }); f.forceFeats = [feat('Alter')];
  assert.equal(R.calculate(f).featProblems.forceFeats[0], 'Needs Force level 1, Force-Sensitive.');
});

// ---------- 7. prestige requirements ----------

test('prestige requirements: missing, met and for the GM', () => {
  const missing = (c, n) => R.checkPrestige(c, R.calculate(c), n).filter((l) => l.ok === false).map((l) => l.text);
  for (const n of Object.keys(PRESTIGE)) assert.ok(missing(hero(), n).length > 0, n);
  const c = hero({ classes: [{ name: 'Soldier', level: 6 }], feats: ['Dodge', 'Point Blank Shot'].map((n) => feat(n)) });
  assert.deepEqual(missing(c, 'Elite Trooper'), ['Precise Shot']);
  c.feats.push(feat('Precise Shot'));
  assert.deepEqual(missing(c, 'Elite Trooper'), []);
  const o = hero({ classes: [{ name: 'Noble', level: 6 }] });
  o.skills.find((s) => s.name === 'Diplomacy').ranks = 6;
  const lines = R.checkPrestige(o, R.calculate(o), 'Officer');
  assert.deepEqual(lines.map((l) => l.ok), [true, true, true, null]);
});

test('prestige requirements: Sith and dark side', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 6 }], darkSidePoints: 10 });
  c.skills.filter((s) => s.name === 'Knowledge')[1].spec = 'Sith lore';
  c.skills.filter((s) => s.name === 'Knowledge')[1].ranks = 8;
  const lines = R.checkPrestige(c, R.calculate(c), 'Sith Lord');
  const ok = (t) => lines.find((l) => l.text.startsWith(t)).ok;
  assert.equal(ok('Knowledge (sith) 8'), true);
  assert.equal(ok('one of'), true);
  assert.equal(ok('dark side points at least equal'), true);
  assert.equal(ok('Alter'), false);
});

// ---------- 8. Force skill access ----------

test('Force skills: closed without the feat', () => {
  const force = (c, n) => R.calculate(c).forceSkills[c.forceSkills.findIndex((s) => s.name === n)];
  const c = hero({ classes: [{ name: 'Fringer', level: 1 }] });
  assert.deepEqual([force(c, 'Empathy').usable, force(c, 'Empathy').locked], [false, 'Force-Sensitive']);
  c.feats = [feat('Force-Sensitive')];
  assert.equal(force(c, 'Empathy').usable, true);
  assert.equal(force(c, 'Friendship').usable, false); // trained only
  c.forceFeats = [feat('Alter')];
  assert.equal(force(c, 'Move Object').locked, 'a Force-user level');
  c.classes = [{ name: 'Jedi Guardian', level: 1 }];
  assert.equal(force(c, 'Move Object').usable, true);
  assert.equal(force(c, 'Fear').locked, 'Sense');
  c.forceSkills.find((s) => s.name === 'Fear').ranks = 1;
  assert.ok(R.calculate(c).notes.some((n) => n.includes('Sense feat')));
});

// ---------- 9. level up ----------

test('level up: vitality, Force Point, feats and points', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 2 }], xp: 3000, species: 'Human' });
  c.abilities.con.score = 14; c.abilities.int.score = 12; c.vitality = { max: 20, current: 15 }; c.forcePoints = 2;
  const plan = L.levelPlan(c, 'Soldier');
  assert.deepEqual([plan.level, plan.die, plan.points, plan.ability, plan.warnings.length], [3, 10, 6, false, 0]);
  assert.deepEqual(plan.due.map((d) => d.from).sort(), ['Soldier 3', 'level 3']);
  const climb = c.skills.findIndex((s) => s.name === 'Intimidate');
  const spot = c.skills.findIndex((s) => s.name === 'Spot');
  const next = L.levelUp(c, { className: 'Soldier', roll: 7, feats: [feat('Quickness'), feat('Dodge')], added: { [`skills.${climb}`]: 3, [`skills.${spot}`]: 3 } });
  assert.deepEqual([next.vitality.max, next.vitality.current, R.calculate(next).vitality, next.forcePoints], [29, 27, 32, 3]);
  assert.deepEqual([next.skills[climb].ranks, next.skills[spot].ranks, next.feats.length], [3, 1.5, 2]);
  assert.equal(c.classes[0].level, 2, 'the original is untouched');
  assert.equal(R.calculate(next).points.left - R.calculate(c).points.left, 0);
});

test('level up: ability first, so better Constitution counts for this roll', () => {
  const c = hero({ classes: [{ name: 'Scout', level: 3 }], xp: 6000 });
  c.abilities.con.score = 13;
  assert.equal(L.levelPlan(c, 'Scout').ability, true);
  const next = L.levelUp(c, { className: 'Scout', roll: 1, ability: 'con' });
  assert.deepEqual([next.vitality.max, next.wounds.current], [3, 11]);
  c.abilities.con.score = 4;
  assert.equal(L.levelUp(c, { className: 'Scout', roll: 1 }).vitality.max, 1);
});

test('level up: new classes, warnings and Force limits', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 3 }], xp: 0, forcePoints: 5 });
  const w = (n) => L.levelPlan(c, n).warnings.join(' ');
  assert.match(w('Jedi Consular'), /only one/);
  assert.match(w('Elite Trooper'), /still missing/);
  assert.match(w('Scout'), /needs 6,000 XP/);
  assert.equal(L.levelUp(c, { className: 'Jedi Guardian', roll: 5 }).forcePoints, 6);
  const s = hero({ classes: [{ name: 'Scout', level: 5 }], forcePoints: 5 });
  assert.equal(L.levelUp(s, { className: 'Scout', roll: 5 }).forcePoints, 5);
  assert.equal(L.levelPlan(hero({ classes: [{ name: 'Scout', level: 20 }] }), 'Scout').blocked, true);
  // Taking Alter opens Move Object in the same level.
  const j = hero({ classes: [{ name: 'Jedi Guardian', level: 2 }] });
  const i = j.forceSkills.findIndex((x) => x.name === 'Move Object');
  const up = L.levelUp(j, { className: 'Jedi Guardian', roll: 3, feats: [feat('Alter')], added: { [`forceSkills.${i}`]: 2 } });
  assert.equal(up.forceSkills[i].ranks, 2);
  assert.equal(L.levelUp(j, { className: 'Jedi Guardian', roll: 3, added: { [`forceSkills.${i}`]: 2 } }).forceSkills[i].ranks, 0);
});

// ---------- 10. new character ----------

test('new character: the sheet follows the choices', () => {
  const c = L.createCharacter({ name: 'Bo', species: 'Bothan', className: 'Jedi Guardian', scores: { str: 14, dex: 15, con: 13, int: 12, wis: 10, cha: 8 }, feats: [feat('Toughness'), feat('Control')], added: {}, credits: 500 });
  const out = R.calculate(c);
  assert.deepEqual([out.ability.dex.score, out.ability.con.score], [17, 11]);
  assert.deepEqual([out.vitality, c.vitality.current, out.wounds, c.wounds.current, c.forcePoints, c.credits], [10, 10, 14, 14, 2, 500]);
  assert.deepEqual([c.weapons[0].name, c.forceFeats[0].name, c.speed, c.size], ['Lightsaber', 'Control', 10, 'Medium']);
  assert.deepEqual(c.languages.map((l) => l.name), ['Bothese', 'Basic']);
  assert.deepEqual(R.normalize(c), c);
});

test('new character: every species and class combination opens without problems', () => {
  const scores = { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 };
  for (const species of Object.keys(R.SPECIES)) for (const className of Object.keys(R.CLASSES)) {
    const c = L.createCharacter({ name: 'x', species, className, scores });
    const out = R.calculate(c);
    if (SPECIES_TRAITS[species].forceBlind && R.CLASSES[className].force) assert.equal(out.notes.length, 1, species);
    else assert.deepEqual(out.notes, [], `${species} ${className}`);
    assert.ok(out.due.length >= 1 && out.points.left > 0 && c.vitality.current === out.vitality);
  }
});

test('new character: planned scores and the reroll rule', () => {
  assert.equal(L.scoreCost({ a: 15, b: 14, c: 13, d: 12, e: 10, f: 8 }), 25);
  assert.equal(L.mayReroll([13, 13, 13, 13, 13, 13]), true);
  assert.equal(L.mayReroll([14, 8, 8, 8, 10, 10]), true);
  assert.equal(L.mayReroll([14, 12, 10, 10, 10, 10]), false);
});

// ---------- 11. damage and conditions ----------

test('damage: vitality, then wounds behind armor, then a save', () => {
  const c = hero({ vitality: { max: 10, current: 6 }, wounds: { misc: 0, current: 10 } });
  c.armor = [{ name: 'Jumpsuit', dr: '3', worn: true }];
  let r = H.takeDamage(c, 5);
  assert.deepEqual([r.data.vitality.current, r.data.wounds.current, r.saveDC, r.data.fatigued], [1, 10, 0, false]);
  r = H.takeDamage(c, 11);
  assert.deepEqual([r.data.vitality.current, r.data.wounds.current, r.stopped, r.saveDC, r.data.fatigued], [0, 8, 3, 7, true]);
  r = H.takeDamage(c, 8, { critical: true });
  assert.deepEqual([r.data.vitality.current, r.data.wounds.current], [6, 5]);
  r = H.takeDamage(c, 8, { critical: true, ignoreArmor: true });
  assert.equal(r.data.wounds.current, 2);
  assert.equal(c.wounds.current, 10, 'the original is untouched');
});

test('conditions follow the wounds', () => {
  const at = (n, fatigued = false) => H.condition(hero({ wounds: { misc: 0, current: n }, fatigued }))[0];
  assert.deepEqual([at(10), at(9, true), at(0, true), at(-1), at(-9), at(-10)], ['Able to act', 'Fatigued', 'Disabled', 'Dying', 'Dying', 'Dead']);
});

test('fatigue lowers Strength and Dexterity everywhere, temporary scores included', () => {
  const c = withScores({ str: 14, dex: 16 });
  c.fatigued = true;
  let out = R.calculate(c);
  assert.deepEqual([out.attack.melee.total, out.initiative, out.saves.ref.total, out.ability.str.baseMod], [1, 2, 3, 2]);
  c.abilities.dex.temp = 20;
  out = R.calculate(c);
  assert.equal(out.initiative, 4);
});

test('rest heals up to the totals', () => {
  const c = hero({ classes: [{ name: 'Scout', level: 3 }], vitality: { max: 20, current: 2 }, wounds: { misc: 0, current: 9 }, fatigued: true });
  assert.equal(H.rest(c, 4).data.vitality.current, 14);
  assert.equal(H.rest(c, 4).data.fatigued, true);
  const day = H.rest(c, 24).data;
  assert.deepEqual([day.vitality.current, day.wounds.current, day.fatigued], [20, 10, false]);
  c.species = 'Wookiee';
  assert.equal(H.rest(c, 2).data.vitality.current, 14);
  c.wounds.current = -2;
  assert.equal(H.rest(c, 48).data.wounds.current, -2);
});

// ---------- 12. dark side ----------

test('dark side: tainted at half Wisdom, dark at full Wisdom', () => {
  const c = hero({ classes: [{ name: 'Jedi Consular', level: 5 }], forceFeats: [feat('Alter')] });
  c.abilities.wis.score = 13;
  const at = (dsp, over = {}) => {
    const out = R.calculate({ ...c, darkSidePoints: dsp, ...over });
    const b = (n) => out.forceSkills[c.forceSkills.findIndex((s) => s.name === n)].bonus;
    return [out.darkSide, b('Force Grip'), b('Heal Another'), b('Move Object')];
  };
  assert.deepEqual(at(0), ['', 0, 0, 0]);
  assert.deepEqual(at(5), ['', 0, 0, 0]);
  assert.deepEqual(at(6), ['tainted', 2, -4, 0]);
  assert.deepEqual(at(13), ['dark', 4, -8, 0]);
  assert.deepEqual(at(3, { turnedDark: true }), ['dark', 4, -8, 0]);
  assert.deepEqual(at(13, { auto: false }), ['dark', 0, 0, 0]);
});

test('dark side: adds to Malevolent', () => {
  const c = hero({ darkSidePoints: 10, forceFeats: [feat('Malevolent')] });
  assert.equal(R.calculate(c).forceSkills[c.forceSkills.findIndex((s) => s.name === 'Fear')].bonus, 6);
});

// ---------- 13. Force Points ----------

test('Force Points: at most 5 without Force-Sensitive', () => {
  const warned = (over) => R.calculate(hero(over)).notes.some((n) => n.includes('at most 5'));
  assert.deepEqual([warned({ forcePoints: 5 }), warned({ forcePoints: 6 })], [false, true]);
  assert.equal(warned({ forcePoints: 6, feats: [feat('Force-Sensitive')] }), false);
  assert.equal(warned({ forcePoints: 9, classes: [{ name: 'Force Adept', level: 1 }] }), false);
});

// ---------- 14. combat options ----------

const round = (c, opts) => F.attackRound(c, R.calculate(c), { ...F.newFight(), ...opts });

test('two weapons: the whole table', () => {
  const t = F.twoWeaponPenalty;
  assert.deepEqual([t(false, false, false), t(true, false, false), t(false, true, false), t(false, false, true)], [[-6, -10], [-4, -8], [-6, -6], [-4, -8]]);
  assert.deepEqual([t(true, true, false), t(true, false, true), t(false, true, true), t(true, true, true)], [[-4, -4], [-2, -6], [-4, -4], [-2, -2]]);
});

test('two weapons: off hand and damage', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 6 }] });
  c.abilities.str.score = 16;
  c.weapons = [R.fillWeapon('Vibroblade'), R.fillWeapon('Vibrodagger')];
  const r = round(c, { other: 1 });
  assert.deepEqual(r.lines.map((l) => [l.text, l.damage]), [['+5/+0', '2d6+3'], ['+1', '2d4+1']]);
  c.weapons = [R.fillWeapon('Quarterstaff')];
  c.feats = ['Ambidexterity', 'Two-Weapon Fighting', 'Improved Two-Weapon Fighting'].map((n) => feat(n));
  assert.deepEqual(round(c, { other: 'double' }).lines.map((l) => [l.text, l.damage]), [['+7/+2', '1d6+4'], ['+7/+2', '1d6+1']]);
});

test('range: the book example, a blaster pistol at 38 m takes -6', () => {
  const c = armed('Blaster pistol', { classes: [{ name: 'Soldier', level: 1 }] });
  assert.equal(round(c, { distance: 38 }).lines[0].text, '\u22125');
  assert.equal(round(c, { distance: 9 }).lines[0].text, '+1');
  assert.match(round(c, { distance: 101 }).notes[0], /Out of range/);
  c.feats = [feat('Point Blank Shot'), feat('Far Shot')];
  assert.deepEqual([round(c, { distance: 9 }).lines[0].text, round(c, { distance: 9 }).lines[0].damage, round(c, { distance: 38 }).lines[0].text], ['+2', '3d6+1', '\u22123']);
});

test('stances and rapid fire', () => {
  const c = armed('Blaster rifle', { classes: [{ name: 'Soldier', level: 6 }] });
  const d = R.calculate(c).defense;
  const r = (o) => { const x = round(c, o); return [x.lines[0]?.text, x.defense - d]; };
  assert.deepEqual(r({ stance: 'defensive' }), ['+2/\u22123', 2]);
  assert.deepEqual(r({ stance: 'total' }), [undefined, 4]);
  assert.deepEqual(r({ stance: 'charge' }), ['+8', -2]);
  assert.deepEqual(r({ shots: 'multi' }), ['+2/+2/\u22123', 0]);
  assert.match(round(c, { shots: 'auto' }).notes[0], /autofire/);
  c.feats = [feat('Multishot')];
  assert.equal(r({ shots: 'multi' })[0], '+4/+4/\u22121');
});

test('lightsaber defense feats need a lightsaber in hand', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 7 }], forceFeats: [feat('Lightsaber Defense'), feat('Knight Defense')] });
  c.weapons = [R.fillWeapon('Lightsaber'), R.fillWeapon('Blaster pistol')];
  const d = R.calculate(c).defense;
  assert.deepEqual([round(c, {}).defense - d, round(c, { weapon: 1 }).defense - d], [4, 0]);
});

// ---------- 15. movement ----------

test('speed: the slower of armor and load', () => {
  const c = hero();
  const s = () => { const o = R.calculate(c); return [o.speed, o.run, o.speedWhy]; };
  assert.deepEqual(s(), [10, 4, '']);
  c.armor = [{ ...R.fillArmor('Battle armor, padded', c), worn: true }];
  assert.deepEqual(s(), [8, 4, 'armor']);
  c.gear = [{ name: 'Crate', qty: 1, weight: 10 }];
  assert.deepEqual(s(), [6, 4, 'medium load']);
  c.armor[0].worn = false; c.gear = [];
  assert.deepEqual(s(), [10, 4, '']);
  c.armor = [{ ...R.fillArmor('Battle armor, heavy', c), weight: 1, worn: true }];
  assert.deepEqual(s(), [6, 3, 'armor']);
  c.feats = [feat('Run')];
  assert.equal(s()[1], 4);
  c.fatigued = true;
  assert.equal(s()[1], 0);
});

test('speed: small species and armor typed by hand', () => {
  const c = hero({ species: 'Ewok', size: 'Small', speed: 6 });
  c.armor = [{ name: 'Battle armor, medium', worn: true, speed: '8' }];
  assert.equal(R.calculate(c).speed, 4);
  c.armor = [{ name: 'Home-made plates', worn: true, speed: '5 m', type: 'Medium' }];
  assert.equal(R.calculate(c).speed, 5);
  c.armor = [{ name: 'Coat', worn: true, speed: '' }];
  assert.equal(R.calculate(c).speed, 6);
  c.gear = [{ name: 'Statue', qty: 1, weight: 500 }];
  assert.deepEqual([R.calculate(c).speed, R.calculate(c).run], [2, 0]);
});

// ---------- 16. species from the extra books ----------

test('more species: names, sizes, speeds, feats and choices are all known', () => {
  assert.ok(Object.keys(R.SPECIES).length > 200);
  for (const [n, t] of Object.entries(SPECIES_TRAITS)) {
    assert.ok(t.size in R.SIZES && t.speed > 0, n);
    assert.match(R.SPECIES[n], /^(none|[+-]\d+ (Str|Dex|Con|Int|Wis|Cha)(, [+-]\d+ (Str|Dex|Con|Int|Wis|Cha))*)$/, n);
    for (const f of t.feats) assert.ok(R.FEATS.includes(R.readFeat(f).name), `${n}: ${f}`);
    for (const f of [t.choose || []].flat()) assert.ok(f === 'Feat' || R.FEATS.includes(f), `${n}: ${f}`);
    for (const s of t.classSkills || []) assert.ok(R.getSkill(s), n);
    for (const [, amount] of t.bonuses) assert.ok(Number.isInteger(amount), n);
  }
});

test('more species: attack bonuses, natural armor, size and quick healing', () => {
  const at = (species) => R.calculate(hero({ species, size: SPECIES_TRAITS[species].size }));
  assert.equal(at('Abyssin').attack.ranged.total, -1);
  assert.equal(at('Iotran').attack.melee.total, 1);
  assert.equal(at("T'surr (male)").attack.ranged.total, 0); // +1 and Large
  assert.equal(at('Sauvax').defense, at('Human').defense + 4);
  const c = hero({ species: 'Abyssin', vitality: { max: 20, current: 0 }, classes: [{ name: 'Scout', level: 3 }] });
  assert.equal(H.rest(c, 1).vitality, 6);
});

test('more species: Intimidate with Strength, species class skills and Human-like extras', () => {
  const c = hero({ species: 'Houk' });
  c.abilities.str.score = 18;
  assert.equal(skill(c, R.calculate(c), 'Intimidate').total, 4);
  const z = hero({ species: 'Zeltron', classes: [{ name: 'Soldier', level: 1 }] });
  assert.equal(skill(z, R.calculate(z), 'Entertain').isClass, true);
  assert.equal(L.rankPrice(z, R.calculate(z), 'skills', z.skills.findIndex((s) => s.name === 'Entertain'), 'Soldier').step, 1);
  assert.equal(R.dueFeats(hero({ species: 'Vorzydiak' }), 1).length, R.dueFeats(hero({ species: 'Human' }), 1).length);
  assert.equal(R.dueFeats(hero({ species: 'Krish' }), 1).find((d) => d.from === 'Krish').names.length, 7);
});

test('more species: natural weapons, Force sight, more money, no Force', () => {
  const scores = { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };
  const c = L.createCharacter({ species: 'Barabel', className: 'Soldier', scores });
  const out = R.calculate(c);
  assert.deepEqual(out.weapons.map((x) => [x.text, x.damage]), [['+4', '1d6+3'], ['+4', '1d6+3'], ['+4', '1d6+3']]);
  assert.ok(!out.feats.some((f) => f.name === 'Weapon Group Proficiency' && /rifles/.test(f.detail)));
  const feats = (className) => R.grantedFeats(L.createCharacter({ species: 'Miraluka', className, scores })).map((f) => f.name);
  assert.ok(feats('Jedi Consular').includes('Sense') && !feats('Scout').includes('Sense'));
  assert.equal(L.startMoney({ species: 'Koorivar', className: 'Noble' }).dice, 2);
  assert.equal(L.startMoney({ species: 'Human', className: 'Noble' }).dice, 1);
});

// ---------- 17. prestige classes from the extra books ----------

test('more prestige classes: rows read off the books', () => {
  const at = (name, level) => { const r = R.classRow({ name, level }); return [r.bab, r.fort, r.ref, r.will, r.def, r.rep]; };
  assert.deepEqual(at('Martial Arts Master', 10), [10, 5, 7, 5, 7, 4]);
  assert.deepEqual(at('Spirit Master', 9), [4, 4, 3, 6, 3, 3]);
  assert.deepEqual(at('Findsman', 7), [7, 4, 3, 4, 4, 1]);
  assert.deepEqual(at('Mystic Agent', 8), [6, 3, 3, 5, 5, 1]);
  assert.deepEqual(at('Naval Officer', 6), [4, 3, 3, 5, 3, 4]);
  assert.deepEqual(at('Noghri Bodyguard', 5), [5, 3, 3, 2, 4, 3]);
  assert.deepEqual(at('First-Contact Specialist', 4), [2, 1, 2, 3, 1, 2]);
});

test('more prestige classes: species, droid, Will save, language and Force needs', () => {
  const check = (c, name) => Object.fromEntries(R.checkPrestige(c, R.calculate(c), name).map((l) => [l.text, l.ok]));
  assert.equal(check(hero({ species: 'Kel Dor' }), 'Baran Do Sage')['species Kel Dor'], true);
  assert.equal(check(hero({ species: 'Human' }), 'Baran Do Sage')['species Kel Dor'], false);
  assert.equal(check(hero(), 'Berserker Droid')['Is a droid'], false);
  assert.equal(check(hero({ species: 'Droid' }), 'Berserker Droid')['Is a droid'], true);
  assert.equal(check(hero({ classes: [{ name: 'Noble', level: 4 }] }), 'Priest')['base Will save +4'], true);
  assert.equal(check(hero({ classes: [{ name: 'Noble', level: 3 }] }), 'Priest')['base Will save +4'], false);
  assert.equal(check(hero({ languages: [{ name: 'Huttese', literate: false }] }), 'Crime Broker')['speaks Huttese'], true);
  assert.equal(check(hero({ classes: [{ name: 'Jedi Guardian', level: 1 }] }), 'Spirit Master')['no Jedi levels'], false);
  assert.ok(!('Telepathy 9 ranks' in check(hero({ species: 'Celegian' }), 'Telepath')));
  assert.equal(check(hero(), 'Telepath')['Telepathy 9 ranks'], false);
  for (const name of Object.keys(PRESTIGE)) for (const [text, ok] of Object.entries(check(hero(), name))) assert.ok(text && [true, false, null].includes(ok), `${name}: ${text}`);
});

test('more prestige classes: feats, Force levels and lightsaber damage', () => {
  const c = hero({ classes: [{ name: 'Jedi Guardian', level: 5 }, { name: 'Jedi Weapon Master', level: 5 }] });
  const out = R.calculate(c);
  assert.deepEqual([out.forceLevel, out.saberDice, out.multiclass], [10, 3, 0]);
  assert.equal(out.due.filter((d) => d.from.startsWith('Jedi Weapon Master')).length, 2);
  assert.ok(R.grantedFeats(hero({ classes: [{ name: 'Scout', level: 5 }, { name: 'Findsman', level: 1 }] })).some((f) => f.name === 'Armor Proficiency (medium)'));
});

// ---------- 18. class abilities and archetypes ----------

test('abilities: every class has a list that fits its levels, feats and lightsaber dice', () => {
  for (const [name, def] of Object.entries({ ...R.CLASSES, ...PRESTIGE })) {
    const all = CLASS_ABILITIES[name];
    assert.ok(all?.length, name);
    for (const [level, text] of all) assert.ok(level >= 1 && level <= def.bab.length && /^[A-Z]/.test(text), `${name}: ${text}`);
    for (const [, text] of all) assert.ok(abilityNote(text), `${name}: no note for ${text}`);
    const levels = (list, kind) => list.filter(([, a]) => a === kind).map(([l]) => l);
    const due = CLASS_DUE[name] || PRESTIGE[name].due;
    // Some feats hide behind a name of their own, such as High Inquisitor or Sith secrets.
    const feats = all.filter(([, a]) => a === 'Bonus feat' || (a !== 'Skill Emphasis' && /a bonus.* feat/i.test(abilityNote(a)))).map(([l]) => l);
    for (const l of levels(due, 'Bonus feat')) assert.ok(feats.includes(l), `${name} ${l}`);
    for (const l of levels(all, 'Bonus feat')) assert.ok(levels(due, 'Bonus feat').includes(l), `${name} ${l}`);
    if (!/Devotee/.test(name)) assert.deepEqual(levels(all, 'Skill Emphasis'), levels(due, 'Skill Emphasis'), name);
  }
  assert.equal(abilityNote('Jury-rig +4'), abilityNote('Jury-rig +2'));
  assert.ok(abilityNote('Lucky (2/day)') && abilityNote('Deflect (attack −3)') && abilityNote("Uncanny dodge (can't be flanked)"));
  const { list } = R.abilityList(hero({ classes: [{ name: 'Fringer', level: 3 }] }))[0];
  assert.deepEqual(list.filter((a) => a.got).map((a) => a.name), ['Bonus feat', 'Bonus class skill', 'Barter', 'Jury-rig +2']);
});

test('archetypes: paths are 20 real levels and every swap replaces something real', () => {
  assert.equal(Object.keys(ARCHETYPES).length, 12);
  for (const [name, a] of Object.entries(ARCHETYPES)) {
    assert.equal(a.path.length, 20, name);
    assert.equal(a.variants.length, 3, name);
    const levels = {};
    for (const cls of a.path) levels[cls] = (levels[cls] || 0) + 1;
    for (const [cls, n] of Object.entries(levels)) assert.ok(n <= (R.CLASSES[cls] || PRESTIGE[cls]).bab.length, `${name}: ${cls}`);
    for (const v of a.variants) assert.ok(levels[v.cls] && (!v.drops || CLASS_ABILITIES[v.cls].some(([, t]) => t.startsWith(v.drops))), `${name}: ${v.name}`);
  }
});

test('archetypes: next class, swapped abilities, bonuses, feats and free choices', () => {
  const pick = (archetype, classes, ...names) => hero({ archetype, classes, variants: names.map((name) => ({ name })) });
  assert.equal(R.nextInArchetype(pick('Demagogue', [{ name: 'Noble', level: 3 }])), 'Scout');
  assert.equal(R.nextInArchetype(pick('Demagogue', [{ name: 'Scout', level: 3 }])), null);
  assert.equal(L.levelPlan(pick('Demagogue', [{ name: 'Noble', level: 3 }]), 'Scout').level, 4);
  const adept = pick('Spirit Adept', [{ name: 'Force Adept', level: 1 }, { name: 'Fringer', level: 6 }], 'Second Sight');
  const at = adept.forceSkills.findIndex((s) => s.name === 'See Force');
  assert.equal(R.calculate(adept).forceSkills[at].bonus, 4);
  assert.deepEqual(R.abilityList(adept)[1].list.filter((a) => a.by).map((a) => [a.name, a.by])[0], ['Second Sight', 'Jury-rig +2']);
  const prowler = pick('Prowler', [{ name: 'Scoundrel', level: 9 }], 'Confidence');
  assert.equal(R.calculate(prowler).bonus.will.total, 2);
  assert.equal(R.calculate({ ...prowler, auto: false }).bonus.will.total, 0);
  const due = (...names) => R.dueFeats(pick('Scrounger', [{ name: 'Fringer', level: 7 }], ...names), 7).filter((d) => d.from.startsWith('Fringer')).map((d) => d.from);
  assert.deepEqual([due(), due('Scrounging')], [['Fringer 1', 'Fringer 7'], ['Fringer 7']]);
  const officer = pick('Imperial Officer', [{ name: 'Noble', level: 2 }, { name: 'Soldier', level: 1 }], 'War Games');
  assert.ok(!R.grantedFeats(officer).some((f) => f.name.startsWith('Armor')));
  assert.ok(R.grantedFeats(pick('Rebel Officer', [{ name: 'Soldier', level: 4 }, { name: 'Noble', level: 1 }], 'Rebel Training')).some((f) => f.name === 'Rebel Training'));
  assert.deepEqual(R.normalize(JSON.parse(JSON.stringify(officer))), officer);
});

// ---------- 19. house rules ----------

test('house rules: merged skills take the best part, and switching off brings the old rows back', () => {
  const c = hero({ classes: [{ name: 'Scout', level: 5 }], feats: [{ name: 'Stealthy', detail: '' }] });
  c.skills.find((s) => s.name === 'Hide').ranks = 5;
  c.skills.find((s) => s.name === 'Move Silently').ranks = 8;
  const before = R.calculate(c).points.spent;
  R.setHouse(c, true);
  const out = R.calculate(c);
  assert.equal(skill(c, out, 'Stealth').total, 10);
  assert.equal(skill(c, out, 'Stealth').isClass, true);
  assert.equal(skill(c, out, 'Hide').hidden, true);
  assert.equal(out.points.spent, 8);
  assert.deepEqual(R.checkNeeds(c, out, { skills: { Hide: 8, 'Move Silently': 8 } }).map((l) => l.ok), [true, true]);
  R.setHouse(c, false);
  assert.equal(R.calculate(c).points.spent, before);
  assert.equal(skill(c, R.calculate(c), 'Stealth').hidden, true);
  R.setHouse(c, true);
  assert.equal(c.skills.filter((s) => s.name === 'Stealth').length, 1);
  assert.deepEqual(R.normalize(JSON.parse(JSON.stringify(c))), c);
});

test('house rules: revised Tech Specialist, classes and Jedi Sentinel', () => {
  const tech = (house) => hero({ house, classes: [{ name: 'Tech Specialist', level: 6 }] });
  assert.equal(R.calculate(tech(true)).points.earned - R.calculate(tech(false)).points.earned, 18);
  const due = (h) => R.dueFeats(tech(h), 6).filter((d) => d.from.startsWith('Tech')).length;
  assert.deepEqual([due(false), due(true)], [1, 3]);
  assert.equal(R.abilityList(tech(true))[0].list.filter((a) => a.name === 'Bonus feat').length, 4);
  const at = (name, level) => { const r = R.classRow({ name, level }); return [r.bab, r.fort, r.ref, r.will, r.def, r.rep]; };
  assert.deepEqual(at('Dark Side Assassin', 10), [7, 3, 7, 5, 5, 4]);
  assert.deepEqual(at('Jedi Watchman', 5), [3, 3, 4, 4, 3, 2]);
  assert.deepEqual(at('Jedi Artisan', 5), [3, 1, 3, 4, 3, 2]);
  const s = hero({ archetype: 'Jedi Sentinel', classes: [{ name: 'Jedi Consular', level: 1 }] });
  assert.equal(skill(s, R.calculate(s), 'Hide').isClass, false);
  s.variants = [{ name: 'Unorthodox Training' }];
  assert.deepEqual(['Hide', 'Diplomacy', 'Knowledge'].map((n) => skill(s, R.calculate(s), n).isClass), [true, false, true]);
});

// ---------- 20. feats from the extra books ----------

test('more feats: every requirement and bonus is real and has a page', () => {
  const names = Object.keys(EXTRA_FEATS);
  assert.ok(names.length >= 125);
  const known = [...R.FEATS, ...R.FORCE_FEATS];
  assert.equal(new Set(known).size, known.length);
  for (const n of names) {
    const f = EXTRA_FEATS[n];
    assert.ok(f.note || f.bonuses, n);
    assert.match(f.book, /( \d+| enhancement)$/, n);
    for (const need of [...(f.needs.feats || []), ...(f.needs.any || [])]) assert.ok(known.includes(R.readFeat(need).name), `${n}: ${need}`);
    for (const s of Object.keys(f.needs.skills || {})) assert.ok(R.getSkill(s.split(':')[0]) || R.getForceSkill(s), `${n}: ${s}`);
    for (const cls of Object.keys(f.needs.classes || {})) assert.ok(R.CLASSES[cls], n);
    for (const [to] of f.bonuses || []) assert.ok(['defense', 'rep'].includes(to) || R.getSkill(to.split(':')[0]) || R.getForceSkill(to), `${n}: ${to}`);
    const calc = R.calculate(hero({ [f.force ? 'forceFeats' : 'feats']: [{ name: n, detail: '' }] }));
    assert.equal(calc.feats[0].name, n);
  }
});

test('more feats: bonuses, detail boxes and requirements', () => {
  const c = hero({ feats: [{ name: 'Shadow', detail: '' }, { name: 'Technical Wizard', detail: 'engineering' }, { name: 'Cosmopolitan', detail: 'Forgery' }, { name: 'Contact', detail: '' }] });
  c.skills.find((s) => s.name === 'Knowledge').spec = 'Engineering';
  const out = R.calculate(c);
  assert.deepEqual(['Hide', 'Spot', 'Repair', 'Knowledge', 'Forgery'].map((n) => skill(c, out, n).bonus), [2, 2, 2, 2, 2]);
  assert.equal(skill(c, out, 'Forgery').isClass, true);
  assert.equal(out.featProblems.feats[3], 'Needs Noble level 5.');
  const m = hero({ feats: [{ name: 'Black', detail: '' }, { name: 'K\u2019tara Mastery', detail: '' }] });
  assert.match(R.calculate(m).featProblems.feats[1], /Martial Arts/);
  const f = hero({ feats: [{ name: 'Hutt Favor', detail: '' }] });
  assert.match(R.calculate(f).featProblems.feats[0], /sympathy \+1/);
  f.factions = [{ name: 'Hutt Criminal Syndicate', sympathy: 2, joined: true }];
  assert.equal(R.calculate(f).featProblems.feats[0], '');
  const l = hero({ classes: [{ name: 'Scoundrel', level: 2 }], feats: [{ name: 'Extra Lucky', detail: '' }] });
  assert.equal(R.calculate(l).featProblems.feats[0], '');
});

test('more feats: damage and combat numbers', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 8 }], feats: [{ name: 'Weapon Focus', detail: 'blaster rifle' }, { name: 'Weapon Specialization', detail: 'blaster rifle' }, { name: 'Dual Strike', detail: '' }] });
  c.weapons = [{ ...R.fillWeapon('Blaster rifle'), bonus: 0, prof: '' }, { ...R.fillWeapon('Knife'), bonus: 0, prof: '' }];
  const out = R.calculate(c);
  assert.equal(out.weapons[0].damage, '3d8+2');
  assert.equal(out.featProblems.feats[1], '');
  assert.match(F.attackRound(c, out, { ...F.newFight(), weapon: 1, flanking: true }).why, /\+4 flanking/);
  const s = hero({ species: 'Barabel', feats: [{ name: 'Razorbite', detail: '' }] });
  s.weapons = R.naturalWeapons('Barabel');
  assert.ok(R.calculate(s).weapons.some((w, i) => /bite/i.test(s.weapons[i].name) && w.damage === '1d6+2'));
});

// ---------- 21. Force powers ----------

const adept = (over = {}) => {
  const c = hero({ classes: [{ name: 'Force Adept', level: 8 }], forceFeats: ['Force-Sensitive', 'Alter', 'Sense', 'Control'].map((name) => ({ name, detail: '' })), ...over });
  c.vitality.current = 20;
  return c;
};
const ranks = (c, name, n) => { if (!c.forceSkills.some((s) => s.name === name)) c.forceSkills.push({ name, spec: '', ranks: 0, misc: 0, cls: '' }); c.forceSkills.find((s) => s.name === name).ranks = n; };

test('every Force skill has its result table, except the three slow dark side rituals', () => {
  for (const s of [...R.FORCE_SKILLS, ...R.EXTRA_FORCE_SKILLS]) {
    if (['Alchemy', 'Drain Knowledge', 'Transfer Essence'].includes(s.name)) continue;
    assert.ok(Force.POWERS[s.name], s.name);
    const c = adept(); ranks(c, s.name, 5);
    for (let option = 0; option < (Force.POWERS[s.name].options?.length || 1); option += 1) {
      for (const roll of [-8, 1, 10, 20, 45]) {
        const r = Force.usePower(c, { power: s.name, roll, option, split: 0 });
        assert.ok(r.text && Number.isFinite(r.cost), `${s.name} ${roll}`);
      }
    }
  }
  for (const n of Object.keys(Force.FEAT_POWERS)) assert.ok(R.FORCE_FEATS.includes(n), n);
  for (const [, feats] of Object.values(Force.TRADITIONS)) for (const n of feats) assert.ok([...R.FEATS, ...R.FORCE_FEATS].includes(n), n);
});

test('Force powers: results, costs and techniques', () => {
  const c = adept(); ranks(c, 'Force Strike', 5); ranks(c, 'Battlemind', 5); ranks(c, 'Move Object', 5);
  const use = (power, roll, more = {}) => Force.usePower(c, { power, roll, option: 0, split: 0, ...more });
  assert.match(use('Force Strike', 15).text, /DC 20.*3d4/);
  assert.equal(use('Force Strike', 15).cost, 2);
  assert.equal(use('Battlemind', 10).cost, 5); // +3
  assert.match(use('Move Object', 10, { option: 1 }).text, /32 m.*DC 18/);
  assert.equal(use('Move Object', 5, { option: 3 }).ok, false);
  assert.equal(use('Force Strike', 15, { maximize: true, enlarge: true }).cost, 10); // x4 and x2 make x5
  assert.match(use('Force Strike', 15, { maximize: true }).text, /12 damage/);
  assert.match(use('Force Strike', 15, { split: 2 }).notes.join(' '), /3 targets/);
  assert.equal(use('Force Strike', 15, { split: 2 }).cost, 6); // x2 twice makes x3
  assert.equal(use('Heal Self', 16).cost, 0);
  assert.equal(use('Heal Self', 16, { option: 1 }).cost, 1);
  c.feats.push({ name: 'Spellcaster', detail: '' });
  assert.equal(use('Force Strike', 15).cost, 1);
});

test('paying for the Force: vitality first, wounds at half price with Control', () => {
  const c = adept();
  assert.equal(Force.payForce(c, 6).data.vitality.current, 14);
  assert.equal(c.vitality.current, 20);
  assert.equal(Force.payForce(c, 21).data, null);
  c.vitality.current = 0;
  assert.equal(Force.payForce(c, 5).wounds, 3);
  c.forceFeats = [];
  assert.equal(Force.payForce(c, 5).data, null);
});

test('Force skills from Power of the Jedi need all of their feats', () => {
  const c = adept(); ranks(c, 'Malacia', 3);
  const at = () => { const i = c.forceSkills.findIndex((s) => s.name === 'Malacia'); return R.calculate(c).forceSkills[i]; };
  assert.equal(at().locked, 'Force Mind');
  c.forceFeats.push({ name: 'Force Mind', detail: '' });
  assert.equal(at().usable, true);
});

// ---------- extra weapons and armor, customizing ----------

test('extra weapons: models count as the kind they belong to', () => {
  const c = armed('BlasTech DL-22', { classes: [{ name: 'Soldier', level: 1 }] });
  assert.deepEqual([weapon(c).attack, weapon(c).damage], [1, '3d6+1']);
  c.feats = [feat('Weapon Focus', 'blaster pistol')];
  assert.equal(weapon(c).attack, 2);
  assert.equal(weapon(armed('Luxan Penetrator MB-450', { classes: [{ name: 'Soldier', level: 1 }] })).attack, -1);
  const flame = armed('Flamemaster Flame Rifle', { classes: [{ name: 'Soldier', level: 1 }] });
  assert.equal(weapon(flame).proficient, false);
  flame.feats = [feat('Exotic Weapon Proficiency', 'flame projector')];
  assert.equal(weapon(flame).proficient, true);
  for (const x of WEAPONS.filter((o) => o.like && !/^(Disruptor|Dart)/.test(o.like))) assert.ok(WEAPONS.some((o) => o.name === x.like), x.like);
});

test('customizing: changes show up in the numbers, the load and the round', () => {
  const c = armed('Blaster pistol', { classes: [{ name: 'Soldier', level: 1 }] });
  Object.assign(c.weapons[0], { mods: { range: 1, threat: 1, damage: 1, light: 1, multifire: 1, rapid: 1 }, sight: '' });
  const w = weapon(c);
  assert.deepEqual([w.range, w.critical, w.damage, w.attack], ['14 m', '19\u201320', '3d6+1', 0]);
  assert.equal(R.calculate(c).weight, 0.5);
  const round = (f) => F.attackRound(c, R.calculate(c), { ...F.newFight(), ...f });
  assert.equal(round({ shots: 'multi' }).lines[0].text, '\u22123/\u22123');
  assert.equal(round({ shots: 'rapid' }).lines[0].text, '\u22121/\u22121');
  assert.equal(round({ distance: 45 }).lines[0].text, '\u22126');
  c.weapons[0].sight = 'ranging';
  assert.equal(round({ distance: 45 }).lines[0].text, '\u22122');
  c.weapons[0].sight = '4';
  assert.equal(round({ distance: 45 }).lines[0].text, '+0');
});

test('customizing: limits, price and days', () => {
  const pistol = WEAPONS.find((x) => x.name === 'Blaster pistol');
  assert.deepEqual(customLimits(pistol, false), { most: 2, dc: 15 });
  assert.deepEqual(customLimits(pistol, true), { most: 3, dc: 15 });
  assert.deepEqual(customWork(pistol, 1, 10, 15), { price: 750, materials: 125, days: 4 });
  assert.equal(customWork(pistol, 1, 3, 15).days, null);
  assert.equal(customLimits(WEAPONS.find((x) => x.name === 'Grenade, frag'), true).most, 0);
});

test('extra armor: worn bonuses and changes to armor', () => {
  const c = hero();
  c.armor = [{ ...R.fillArmor('Shadowsuit', c), worn: true, proficient: true }];
  assert.equal(skill(c, R.calculate(c), 'Hide').bonus, 10);
  c.armor[0].worn = false;
  assert.equal(skill(c, R.calculate(c), 'Hide').bonus, 0);
  c.armor = [{ ...R.fillArmor('Battle armor, padded', c), worn: true, proficient: true }];
  const before = R.calculate(c);
  c.armor[0].mods = { dex: 1, penalty: 1, speed: 1, light: 1 };
  const after = R.calculate(c);
  assert.deepEqual([after.maxDex - before.maxDex, after.checkPenalty - before.checkPenalty, after.speed - before.speed], [1, 1, 2]);
  assert.ok(after.weight < before.weight);
});

// ---------- gear, credits, cybernetics ----------

test('gear: names are unique and every item has a price and a weight', () => {
  const all = Object.values(GEAR).flat();
  assert.equal(new Set(all.map(([n]) => n)).size, all.length);
  for (const [n, cost, weight] of all) assert.ok(cost > 0 && weight >= 0, n);
  assert.equal(findGear('Medpac').cost, 100);
});

test('starting credits: by level, more for nobles, less for early Jedi', () => {
  assert.equal(startingCredits([{ name: 'Scout', level: 1 }]), null);
  assert.deepEqual(startingCredits([{ name: 'Scout', level: 5 }]), { credits: 6500, bank: 13000, shark: 19500 });
  assert.equal(startingCredits([{ name: 'Noble', level: 5 }]).credits, 9750);
  assert.equal(startingCredits([{ name: 'Noble', level: 2 }, { name: 'Scout', level: 2 }]).credits, 5625);
  assert.equal(startingCredits([{ name: 'Noble', level: 1 }, { name: 'Scout', level: 3 }]).credits, 4950);
  assert.equal(startingCredits([{ name: 'Jedi Guardian', level: 10 }], true).credits, 7800);
  assert.equal(startingCredits([{ name: 'Jedi Guardian', level: 20 }]).credits, 387000);
});

test('cybernetics: bonuses, side effects, speed and price', () => {
  const c = hero();
  const part = (base, over = {}) => ({ base, name: '', duplicate: false, shielded: false, side: false, ...over });
  c.cybernetics = [part('Targeting eye'), part('Baseline legs package')];
  let out = R.calculate(c);
  assert.deepEqual([out.bonus.ranged.total, out.speed, out.cyber.forceDice, out.cyber.shielded], [1, 12, -4, false]);
  c.cybernetics = [part('Targeting eye', { side: true, shielded: true }), part('Baseline leg', { side: true, shielded: true })];
  out = R.calculate(c);
  assert.deepEqual([out.bonus.ranged.total, out.speed, out.cyber.shielded], [-1, 7.5, true]);
  assert.deepEqual(partCost(part('Baseline hand', { duplicate: true, shielded: true })), { dc: 25, price: 1750, surgery: 3000 });
  assert.equal(partCost(part('Targeting eye', { duplicate: true })).price, 1000);
  c.house = true;
  assert.ok(R.calculate(c).notes.some((n) => /house rules allow 1/.test(n)));
  assert.equal(new Set(CYBER.map((x) => x.name)).size, CYBER.length);
});

// ---------- combat options, ailments, factions ----------

test('round: aiming steadies the shot, suppression fire and pulled blows', () => {
  const c = armed('Blaster rifle', { classes: [{ name: 'Soldier', level: 6 }] });
  const go = (f) => F.attackRound(c, R.calculate(c), { ...F.newFight(), ...f });
  assert.equal(go({ distance: 65 }).lines[0].text, '+2/\u22123');
  assert.equal(go({ distance: 65, aimed: true }).lines[0].text, '+2');
  assert.equal(go({ distance: 65, aimed: true, prone: true, support: 'improvised' }).lines[0].text, '+5');
  assert.equal(go({ distance: 65, aimed: true, prone: true, support: 'fixed' }).lines[0].text, '+6');
  assert.equal(go({ distance: 65, prone: true }).lines[0].text, '+2/\u22123');
  assert.match(go({ stance: 'suppress' }).notes.join(), /Defense 10/);
  c.weapons = [{ ...R.fillWeapon('Knife'), attack: '', bonus: 0, prof: '' }];
  assert.equal(go({ pull: true }).lines[0].text, '+2/\u22123');
  assert.match(go({ aimed: true }).notes.join(), /only aim a ranged/);
});

test('ailments: lost ability points lower the totals and come back with rest', () => {
  const c = hero({ classes: [{ name: 'Scout', level: 7 }] });
  c.abilities.con.score = 16;
  c.vitality.max = 60;
  c.ailments = [{ ...A.newAilment('Deadly poison'), con: 3 }];
  const out = R.calculate(c);
  assert.deepEqual([out.ability.con.score, out.wounds, out.vitality], [13, 13, 46]);
  let next = H.rest(c, 48).data;
  assert.equal(next.ailments[0].con, 1);
  c.ailments[0].permanent = true;
  assert.equal(H.rest(c, 48).data.ailments[0].con, 3);
  c.ailments = [{ ...A.newAilment('Radiation, mild'), str: 2 }];
  assert.equal(H.rest(c, 48).data.ailments[0].str, 1);
  c.ailments[0].con = 20;
  assert.ok(R.calculate(c).notes.some((n) => /dead/.test(n)));
});

test('ailments: lost limbs follow the two tables', () => {
  assert.deepEqual(A.lostLimb(8, 15, 4), { limb: 'primary arm', point: 'wrist', part: 'Baseline hand' });
  assert.deepEqual(A.lostLimb(9, 15, 5), { limb: 'off-hand arm', point: 'elbow', part: 'Baseline forearm' });
  assert.deepEqual(A.lostLimb(15, 18, 15), { limb: 'leg', point: 'hip', part: 'Baseline leg' });
  assert.deepEqual([A.saveChance(5, 15), A.saveChance(30, 10), A.saveChance(0, 30)], [55, 95, 5]);
  for (const x of Object.values(A.HAZARDS).flat()) assert.doesNotMatch(A.describeHazard(x), /undefined|NaN/, x.name);
});

test('factions: joining, leaving, neglect and the feats that need them', () => {
  const list = [{ name: 'Hutt Criminal Syndicate', sympathy: 5, joined: false }, { name: 'Rebel Alliance', sympathy: 4, joined: false }, { name: 'Galactic Empire', sympathy: 0, joined: false }];
  assert.deepEqual(Fac.neglect(list), { dc: 15, top: 'Hutt Criminal Syndicate', roll: ['Rebel Alliance'] });
  const inside = Fac.join(list, 1);
  assert.deepEqual(inside.map((r) => [r.sympathy, r.joined]), [[4, false], [5, true], [0, false]]);
  assert.deepEqual(Fac.leave(inside, 1)[1], { name: 'Rebel Alliance', sympathy: 4, joined: false });
  assert.equal(Fac.leave([{ name: 'Hutt Criminal Syndicate', sympathy: 5, joined: true }], 0)[0].sympathy, 2);
  for (const [name, x] of Object.entries(EXTRA_FEATS)) {
    for (const n of [x.needs?.joined, x.needs?.sympathy?.[0]]) if (n) assert.ok(Fac.FACTIONS[n], `${name}: ${n}`);
  }
});

// ---------- droids ----------

test('droids: every model gives a clean sheet with the points the book says', () => {
  for (const [name, m] of Object.entries(D.MODELS)) {
    const c = L.startDroid(R.normalize(R.newCharacter()), name);
    const out = R.calculate(c);
    assert.equal(out.points.left, m.unspent, name);
    assert.ok(Object.values(out.saves).every((s) => Number.isFinite(s.total)), name);
    for (const p of c.droid.parts) assert.ok(D.ACCESSORIES[p.name], `${name}: ${p.name}`);
    for (const f of c.feats) assert.ok(R.FEATS.includes(f.name) || R.FEATS.includes(R.featText(f)), `${name}: ${f.name} ${f.detail}`);
    for (const s of m.skills) assert.ok(c.skills.some((x) => x.name === s[0] && x.ranks === s[2]), `${name}: ${s[0]}`);
    assert.equal(m.scores.length, 6);
    assert.deepEqual(R.normalize(c), c);
  }
});

test('droids: the numbers of the printed models come out', () => {
  const at = (name) => R.calculate(L.startDroid(R.newCharacter(), name));
  const r2 = at('R2 Series astromech droid');
  assert.deepEqual([r2.wounds, r2.saves.fort.total, r2.saves.ref.total, r2.saves.will.total, r2.rep, r2.speed], [14, 3, 3, 5, 1, 8]);
  assert.equal(r2.attack.melee.total, 6); // the book prints +5, without the size bonus
  assert.equal(r2.defense, 14);
  const c3 = at('3PO Series protocol droid');
  assert.deepEqual([c3.wounds, c3.saves.fort.total, c3.saves.will.total, c3.defense], [13, 1, 2, 10]);
  const b2 = at('B2 Series battle droid');
  assert.deepEqual([b2.attack.melee.total, b2.saves.fort.total, b2.defense], [2, 2, 13]);
});

test('droids: skills, quirks, feats, repairs and levels', () => {
  const c = L.startDroid(R.newCharacter(), '3PO Series protocol droid');
  const s = (name) => R.calculate(c).skills[c.skills.findIndex((x) => x.name === name)];
  assert.deepEqual([s('Hide').usable, s('Spot').usable], [false, true]);
  c.droid.parts.push({ name: 'Heuristic processor' }, { name: 'Improved sensor package' });
  assert.deepEqual([s('Hide').usable, s('Spot').bonus], [true, 2]);
  c.droid.quirk = 'Paranoid';
  assert.equal(s('Diplomacy').bonus, 3 + 2 - 2);
  c.droid.quirk = 'Resilient but slow';
  assert.ok(R.grantedFeats(c).some((f) => f.name === 'Toughness'));
  assert.equal(R.calculate(c).heroLevel, 1);
  c.classes.push({ name: 'Scout', level: 1 });
  assert.equal(R.calculate(c).heroLevel, 1);
  assert.equal(D.professionWorth(4, 0), 2);
  c.wounds.current = 5;
  c.ailments = [{ ...A.newAilment('Rust'), str: 1 }];
  const rested = H.rest(c, 48).data;
  assert.deepEqual([rested.wounds.current, rested.ailments[0].str], [5, 1]);
  assert.deepEqual(D.droidUnarmed('Medium', 'Claw', []), { damage: '1d6', critical: '20' });
  assert.deepEqual(D.droidUnarmed('Medium', 'Claw', ['Martial Programming', 'Improved Martial Programming', 'Advanced Martial Programming']), { damage: '2d8', critical: '17\u201320' });
  const human = hero();
  human.feats = [{ name: 'Martial Programming', detail: '' }];
  assert.equal(R.calculate(human).featProblems.feats[0], 'Only for droids.');
});

// ---------- ships and vehicles ----------

test('craft: the book numbers come back with the usual crew', () => {
  assert.equal(S.CRAFT.length, new Set(S.CRAFT.map((x) => x.name)).size);
  for (const x of S.CRAFT) {
    assert.ok(S.CRAFT_SIZES.includes(x.size) && x.hull > 0 && x.dr > 0 && x.armor >= 0 && x.shields >= 0 && x.length > 0, x.name);
    assert.ok(!S.isShip(x) || !x.speed || /^(Docking|Cruising|Attack|Ramming)( \d+)?$/.test(x.speed), x.name);
    for (const w of x.weapons) {
      assert.ok(w.name && w.arc && w.damage && Number.isFinite(w.bonus + w.battery), `${x.name}: ${w.name}`);
      assert.ok(!S.isShip(x) || /^(missile|note|(-?\d+|x)( (-?\d+|x)){3})$/.test(w.range), `${x.name}: ${w.range}`);
    }
  }
  const c = hero({ classes: [{ name: 'Fringer', level: 1 }] });
  const at = (name, now) => S.craftNumbers(S.newCraft(name), c, R.calculate(c), now);
  assert.equal(at('X-wing T-65B').defense, 22);
  assert.equal(at('TIE fighter').defense, 24);
  assert.equal(at('Imperial II-class Star Destroyer').defense, 12);
  assert.equal(at('T-16 skyhopper').defense, 12);
  assert.equal(at('AT-AT').defense, 12);
});

test('craft: the pilot, speed, range, training and damage count', () => {
  const c = hero({ classes: [{ name: 'Soldier', level: 4 }] });
  c.abilities.dex.score = 14;
  c.skills.find((s) => s.name === 'Pilot').ranks = 5;
  const x = S.newCraft('X-wing T-65B');
  const at = (now) => S.craftNumbers(x, c, R.calculate(c), now);
  assert.equal(at().weapons[0].attack, 4 + 2 + 2 + 6 + 2 - 4);
  c.feats.push({ name: 'Starship Operation', detail: 'starfighter' });
  assert.equal(at().weapons[0].attack, 16);
  assert.equal(at({ gunner: true, range: 'Long', speed: 'Ramming' }).weapons[0].attack, 14 - 6 - 4);
  assert.equal(at().weapons[1].attack, 10);
  assert.equal(at({ speed: 'Ramming' }).defense, 26);
  assert.equal(at().pilot, 5 + 2 + 2);
  const b = S.craftNumbers(S.newCraft('B-wing'), c, R.calculate(c), { range: 'Long' });
  assert.equal(b.weapons[0].reach, false);
  const hit = S.hitCraft(x, 50, false);
  assert.deepEqual([hit.next.shields, hit.next.hull], [0, 110]);
  assert.equal(S.hitCraft(x, 20, true).next.hull, 100);
  assert.match(S.hitCraft(x, 9, false).text, /stops it all/);
  assert.match(S.hitCraft({ ...x, shields: 0, hull: 5 }, 30, false).text, /Disabled/);
  c.craft = [x];
  assert.deepEqual(R.normalize(c).craft, [x]);
});

test('the picture stays with the sheet, and anything else in its place is dropped', () => {
  const c = R.newCharacter('A');
  assert.equal(c.portrait, '');
  const ok = 'data:image/jpeg;base64,/9j/4AAQ==';
  assert.equal(R.normalize({ ...c, portrait: ok }).portrait, ok);
  for (const bad of ['https://example.com/a.jpg', 'data:image/svg+xml;base64,AAAA', `${ok}"x`, `data:image/jpeg;base64,${'A'.repeat(P.MOST)}`, 5]) {
    assert.equal(R.normalize({ ...c, portrait: bad }).portrait, '');
  }
  const { portrait, ...older } = c;
  assert.equal(R.normalize(older).portrait, '');
  assert.equal(D.MODELS && L.startDroid({ ...c, portrait: ok }, Object.keys(D.MODELS)[0]).portrait, ok);
  assert.deepEqual(P.fit(4000, 2000), [480, 240]);
  assert.deepEqual(P.fit(100, 50), [100, 50]);
});

test('sections can be moved, and a stored layout always holds every section once', () => {
  const a = Lay.newLayout();
  const all = (l) => Object.values(l.zones).flat().sort();
  assert.deepEqual(Lay.readLayout(null), a);
  assert.deepEqual(Lay.readLayout({ zones: 'x', folded: 3 }), a);
  const b = Lay.readLayout({ zones: { left: ['cybernetics', 'bogus', 'cybernetics', 'skills'], right: ['skills'] }, folded: { cybernetics: true, x: 'no' } });
  assert.deepEqual(all(b), all(a));
  assert.deepEqual(b.zones.left.slice(0, 2), ['cybernetics', 'skills']);
  // Notes became a tab, so an arrangement stored before that lets go of it.
  assert.deepEqual(Lay.readLayout({ zones: { right2: ['notes', 'gear'] } }).zones.right2, ['gear', 'cybernetics']);
  assert.deepEqual(b.folded, { cybernetics: true });
  assert.deepEqual(Lay.step(a, 'ailments', -1).zones.left.slice(1, 3), ['ailments', 'combat']);
  assert.deepEqual(Lay.step(a, 'combat', 1).zones.left.slice(1, 3), ['ailments', 'combat']);
  assert.equal(Lay.step(a, 'droid', -1), a);
  assert.deepEqual(Lay.step(a, 'health', -1).zones.over, ['droid', 'health']);
  assert.equal(Lay.step(a, 'cybernetics', 1), a);
  assert.deepEqual(Lay.step(a, 'skills', 1).zones.across, ['skills', 'force', 'craft']);
  assert.deepEqual(Lay.across(a, 'combat').zones.right, ['combat', 'abilities', 'skills']);
  // A layout stored before a section existed there gets it in its usual place.
  assert.deepEqual(Lay.readLayout({ zones: { top1: ['classes', 'health'], left: ['equipment', 'combat', 'ailments'], right: ['skills'] } }).zones.left, ['health', 'equipment', 'combat', 'ailments']);
  assert.deepEqual(Lay.readLayout({ zones: { right: ['skills'] } }).zones.right, ['abilities', 'skills']);
  assert.equal(Lay.across(a, 'force'), null);
  let l = a;
  for (const id of Lay.SECTIONS) for (const z of Lay.ZONES) { l = Lay.place(l, id, z, 'gear'); assert.deepEqual(all(l), all(a)); }
  assert.deepEqual(a, Lay.newLayout());
});

test('dice: reading rolls', () => {
  assert.deepEqual(Dice.parseRoll('2d6+2d8 + 3'), [{ sign: 1, count: 2, sides: 6 }, { sign: 1, count: 2, sides: 8 }, { sign: 1, add: 3 }]);
  assert.deepEqual(Dice.parseRoll('D20\u22121'), [{ sign: 1, count: 1, sides: 20 }, { sign: -1, add: 1 }]);
  for (const bad of ['', 'vs Will save', '2d', 'd1', '0d6', '101d6', '60d6+60d6', '2d6 stun', '+', '2d6++1', null]) assert.equal(Dice.parseRoll(bad), null, String(bad));
});

test('dice: totals, descriptions and fairness', () => {
  let n = 0;
  const r = Dice.roll(Dice.parseRoll('2d6-d4+3'), () => [3, 5, 2][n++]);
  assert.equal(r.total, 9);
  assert.equal(Dice.describeRoll(r), '2d6 (3, 5) \u2212 1d4 (2) + 3');
  assert.equal(Dice.natural(Dice.roll(Dice.parseRoll('d20+5'), () => 20)), 20);
  assert.equal(Dice.natural(Dice.roll(Dice.parseRoll('2d20'), () => 20)), 0);
  for (const sides of Dice.DICE) {
    const seen = new Map();
    for (let i = 0; i < sides * 400; i++) { const v = Dice.die(sides); seen.set(v, (seen.get(v) || 0) + 1); }
    assert.equal(seen.size, sides);
    assert.ok(Math.min(...seen.keys()) === 1 && Math.max(...seen.keys()) === sides);
    // six standard deviations: a fair die practically never fails this
    for (const c of seen.values()) assert.ok(Math.abs(c - 400) < 120, `d${sides}: ${c}`);
  }
});
