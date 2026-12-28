// Lost limbs, poisons, diseases, radiation and drugs. Rows on the sheet: {name, str, dex, con, int, wis, cha, permanent, notes}.
import { num, ABILITIES } from './rules.js';

const KEYS = ABILITIES.map(([k]) => k);
export const newAilment = (name = '', notes = '') => ({ name, ...Object.fromEntries(KEYS.map((k) => [k, 0])), permanent: false, notes });

// Hero's Guide, tables 6-2 and 6-3: which limb, and where it is cut.
export function lostLimb(limbRoll, pointRoll, damage) {
  const a = num(limbRoll);
  const total = num(pointRoll) + Math.floor(Math.max(0, num(damage)) / 5);
  const leg = a > 14;
  const step = total >= 21 ? 2 : total >= 16 ? 1 : 0;
  return {
    limb: leg ? 'leg' : a > 8 ? 'off-hand arm' : 'primary arm',
    point: (leg ? ['ankle', 'knee', 'hip'] : ['wrist', 'elbow', 'shoulder'])[step],
    part: (leg ? ['Baseline foot', 'Baseline knee', 'Baseline leg'] : ['Baseline hand', 'Baseline forearm', 'Baseline arm'])[step],
  };
}

const core = (page) => `Core rulebook, page ${page}`;
const GCG = 'Galactic Campaign Guide';
const poison = (book, rows) => rows.map(([name, how, dc, first, second, cost]) => ({ name, how, dc, first, second, cost, book, wait: '1 minute later' }));
const disease = (book, rows) => rows.map(([name, how, dc, wait, first, second]) => ({ name, how, dc, first, second, incubation: wait, book, wait: 'each day after that, until two saves in a row succeed' }));
export const HAZARDS = {
  Poisons: [
    ...poison(core(289), [
      ['Knockout drops', 'Ingested', 12, '1d6 Dexterity', 'unconscious for 1d3 hours'], ['Sense-deadening poison', 'Inhaled', 12, '1d6 Wisdom', '2d6 Wisdom'], ['Weakening poison gas', 'Inhaled', 12, '1d6 Strength', '2d6 Strength'],
      ['Knockout gas', 'Inhaled', 18, '1d6 Dexterity', 'unconscious for 1d3 hours'], ['Paralytic poison', 'Injury', 15, '1d6 Dexterity', 'paralyzed for 1d3 hours'], ['Deadly poison', 'Ingested', 15, '1d6 Constitution', '2d6 Constitution'],
      ['Contact poison', 'Injury', 18, '1d4 Constitution', '2d4 Constitution'], ['Amphistaff poison, bite', 'Injury', 22, '1d4 Dexterity', '1d8 Dexterity'],
      ['Amphistaff poison, spit', 'Contact', 20, 'blindness', '1 Constitution each hour for 1d6+6 hours, or until it is treated'],
    ]),
    ...poison('Arms & Equipment Guide, page 24', [['Toxin dart', 'Injury', 15, '2d6 Constitution', '1d6 Constitution', 100], ['Knock-out dart', 'Injury', 18, '1d6 Dexterity', 'unconscious', 10]]),
    ...poison(`${GCG}, page 102`, [
      ['Stilch gas', 'Inhaled', 10, 'stunned', 'unconscious', 200], ['Sponge powder', 'Ingested', 12, '1d8 wound points', 'unconscious', 300], ['Aquyfin', 'Ingested', 12, '2d6 vitality points', '4d6 vitality points', 375],
      ['Arconum', 'Ingested', 15, '1d4 wound points', 'exhausted', 500], ['Snoruuk spores', 'Inhaled', 12, 'fatigued', 'exhausted', 400], ['Scale dust', 'Inhaled', 15, '1d4 Wisdom and 1d4 Dexterity', 'hallucinations', 500],
      ['Gnooroop extract', 'Ingested', 12, '1d4 Constitution', '2d6 Constitution', 1000], ['Lawah saliva', 'Injury', 15, '1 Constitution', '1d3 Constitution', 1200], ['Cripe oil', 'Injury', 15, '1d4 Strength', '2d4 Strength', 1200],
      ['Ral\u2019s bane', 'Injury', 15, '1d6 wound points', '3d6 wound points', 1200], ['Pantol spine venom', 'Injury', 18, '2d6 wound points', 'paralyzed', 1500], ['Ylesian fungus', 'Contact', 18, '1d6 wound points', '2d6 Constitution', 1800], ['Tripion venom', 'Injury', 22, '2d8 wound points', 'unconscious', 2000],
    ]),
  ],
  Diseases: [
    ...disease(core(291), [
      ['Cardooine chills', 'Ingested or inhaled', 13, '1d6 days', '1 Constitution', '1d2 Constitution and 1d2 Strength*'], ['Scurrier disease', 'Injury', 15, '1d4 days', '1 Constitution and 1 Strength', '1d3 Constitution* and 1d3 Strength*'],
      ['Coomb spore disease', 'Ingested or injury', 14, '2d4 days', '1 Constitution and 1 Dexterity', '1d2 Constitution* and 1d2 Dexterity*'], ['Death seed plague', 'Ingested or inhaled', 13, '1d4 days', '1 Strength', '1d2 Constitution* and 1d4 Strength'],
    ]),
    ...disease(`${GCG}, page 103`, [
      ['Dune mites', 'Injury', 12, '1 day', '1 Dexterity', '1d2 Wisdom'], ['Rodian dank', 'Ingested or inhaled', 13, '1d2 days', '1 Constitution', '1d3 Constitution'], ['Knytix pox', 'Inhaled', 15, '2d4 days', '1 Constitution and 1 Charisma', '1d4 Charisma'],
      ['Gamorrean rot', 'Ingested or injury', 15, '1d4 days', '1 Constitution and 1 Strength', 'exhausted'], ['Bonadan cough', 'Inhaled', 18, '1d4 days', 'fatigued', 'exhausted'], ['Cathor fever', 'Inhaled', 18, '1d6 days', '1 Constitution and 1 Wisdom', '1d2 Constitution and 1d2 Wisdom'],
      ['Container taint', 'Ingested', 20, '1 day', '1 Constitution and 1 Dexterity', '1d2 Constitution and 1d2 Dexterity'],
    ]),
  ],
  'Droid troubles': [['Rust', 12, '1d4 days', '1 Strength, 1 Dexterity and 1 Constitution'], ['Dust or grit', 12, '1d4 days', '1d3 Dexterity'], ['Droid rot', 15, '2d6 days', '1d4 Intelligence'], ['Disrepair', 12, '1d6 weeks', '1 Constitution']]
    .map(([name, dc, incubation, first]) => ({ name, how: 'Droids only', dc, incubation, first, second: 'the same again', wait: 'each day after that, until it is repaired', book: core(363) })),
  // Radiation hurts even when the save succeeds.
  Radiation: [['mild', 12, '1 Constitution', '1 Constitution and 1 Strength*'], ['strong', 15, '1 Constitution and 1 Strength', '1d2 Constitution and 1d2 Strength*'], ['powerful', 18, '1d2 Constitution* and 1d3 Strength', '1d6 Constitution*, 1d4 Strength* and 1d2 Charisma'],
    ['searing', 21, '1d6 Constitution*, 1d6 Strength and 1d4 Charisma', '2d6 Constitution*, 2d6 Strength* and 2d4 Charisma*'], ['lethal', 24, '2d6 Constitution*, 2d4 Strength* and 2d4 Charisma*', 'death within 2d6 hours unless treated with bacta']]
    .map(([name, dc, pass, first]) => ({ name: `Radiation, ${name}`, how: 'Exposure', dc, pass, first, every: true, book: core(290) })),
  Drugs: [
    ['Andris', '+1 Charisma for 1 hour', 'fatigued', 10, '1d4 hours', 400], ['Death stick', '+1 Dexterity for 1d4 hours', 'exhausted', 12, '1d8+4 hours', 500], ['Average spice', '+1 Wisdom for 1d6 hours', '\u22121 Dexterity and \u22121 Constitution', 12, '1 day', 1500],
    ['Ryll', '+2 Constitution for 1d4 hours', '\u22122 Wisdom and \u22122 Dexterity', 18, '1d8+4 hours', 3000], ['Glitterstim spice', '+2 Wisdom for 1d10 hours', '\u22122 Dexterity and \u22122 Constitution', 18, '2 days', 3000],
    ['Carsunum', '+1 Wisdom and +1 Dexterity for 1d8 hours', '\u22122 Strength and exhausted', 22, '2 days', 5000], ['Naal thorn smoke', '+2 Wisdom for 1d4 hours', '\u22122 Dexterity and \u22122 Strength', 20, '1d10+4 hours', 5000],
  ].map(([name, good, bad, dc, lasts, cost]) => ({ name, drug: true, good, bad, dc, lasts, cost, how: 'Drug', book: `${GCG}, page 102` })),
};
const byName = new Map(Object.values(HAZARDS).flat().map((x) => [x.name, x]));
export const findHazard = (name) => byName.get(name) || null;

// Chance in percent to make a save: a 1 always fails and a 20 always succeeds.
export const saveChance = (bonus, dc) => Math.min(95, Math.max(5, (21 + bonus - dc) * 5));

// In plain words, what a hazard does.
export function describeHazard(x) {
  const lead = `${x.how}, Fortitude DC ${x.dc}`;
  const price = x.cost ? ` ${x.cost.toLocaleString()} credits a dose.` : '';
  const star = `${x.first || ''}${x.second || ''}`.includes('*') ? ' A star means a second failed save makes 1 point permanent.' : '';
  if (x.drug) return `${x.good}. Side effect afterwards: ${x.bad} for ${x.lasts}; Fortitude DC ${x.dc} halves that time. Too many failed saves mean addiction.${price}`;
  if (x.every) return `${lead}, after every 10 minutes. On a success: ${x.pass}. On a failure: ${x.first}. A star means the loss is permanent when a second save fails too, unless you reach a bacta tank within 24 hours. Points come back at 1 per two days of rest.`;
  return `${lead}. On a failure${x.incubation ? ` you fall ill after ${x.incubation}` : ''}: ${x.first}. Save again ${x.wait}: ${x.second}.${star}${price}`;
}

// One day of rest gives back 1 point in each ability that is not drained for good; radiation takes two days a point.
export function healAilments(list, days) {
  return list.map((row) => {
    if (row.permanent) return row;
    const back = Math.floor(days / (/^radiation/i.test(row.name) ? 2 : 1));
    return { ...row, ...Object.fromEntries(KEYS.map((k) => [k, Math.max(0, num(row[k]) - back)])) };
  });
}
