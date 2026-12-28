// Cybernetics from the Hero's Guide, pages 125 to 131. Those marked `house` come from the group's own document.
// [name, effect, install DC, side effect, DR/wounds, price, surgery, {gives, side, speed, slow, times}]
//   gives and side: automatic bonuses, the second only while the side effect applies
//   speed: meters added to the base speed; slow: meters lost and times: part of the speed left, with the side effect
const EQ = 'equipment';
const list = (group, rows, more = {}) => rows.map(([name, effect, dc, sideEffect, dr, price, surgery, auto = {}]) => ({ name, group, effect, dc, sideEffect, dr, price, surgery, ...auto, ...more }));
const NONE = 'As good as the original';
const STR = (n) => `+${n} on Strength checks and skills that mainly use it`;
const DEX = (n) => `+${n} on Dexterity checks and skills that mainly use it`;
const hand = (n, what = 'Dexterity with that hand') => `\u2212${n} ${what}`;
export const CYBER = [
  ...list('Arms and legs', [
    ['Baseline hand', NONE, 10, hand(2), '1/6', 1000, 3000], ['Baseline forearm', NONE, 8, hand(2), '1/9', 1500, 4500], ['Baseline arm', NONE, 8, hand(2), '1/12', 2000, 6000],
    ['Baseline foot', NONE, 5, '\u22122 m speed', '1/10', 800, 2400, { slow: 2 }], ['Baseline knee', NONE, 5, '\u22122 m speed', '1/12', 1200, 3600, { slow: 2 }], ['Baseline leg', NONE, 8, 'Three quarters of your speed', '1/15', 1500, 4500, { times: 0.75 }],
    ['Baseline legs package', '+2 m speed', 13, '2d4 damage per use', '', 4000, 12000, { speed: 2 }],
    ['Improved hand (Strength)', STR(1), 15, hand(4), '2/9', 2000, 6000], ['Improved hand (Dexterity)', DEX(1), 15, hand(4, 'Strength with that hand'), '2/8', 2000, 6000],
    ['Improved forearm', STR(1), 13, hand(4), '2/12', 3000, 9000], ['Improved arm', STR(1), 13, hand(4), '2/15', 4000, 12000],
    ['Improved knee', STR(1), 10, 'Three quarters of your speed', '2/15', 1500, 4500, { times: 0.75 }], ['Improved leg', STR(1), 13, 'Half your speed', '2/18', 3000, 9000, { times: 0.5 }],
    ['Improved legs package', '+4 m speed', 21, '3d4 damage per use', '', 9000, 27000, { speed: 4 }],
    ['Advanced hand (Strength)', STR(2), 20, hand(6), '3/12', 5000, 15000], ['Advanced hand (Dexterity)', DEX(2), 20, hand(6, 'Strength with that hand'), '3/10', 5000, 15000],
    ['Advanced forearm', STR(2), 18, hand(6), '3/15', 7500, 22500], ['Advanced arm', STR(2), 18, hand(6), '3/18', 10000, 30000],
    ['Advanced knee', STR(2), 15, 'A quarter of your speed', '3/18', 4000, 12000, { times: 0.25 }], ['Advanced leg', STR(2), 18, 'A quarter of your speed', '3/20', 6500, 19500, { times: 0.25 }],
    ['Advanced legs package', '+6 m speed', 28, '4d4 damage per use', '', 18000, 54000, { speed: 6 }],
  ]),
  ...list('Eyes', [
    ['Baseline eye', NONE, 10, '\u22121 Spot and Search', '1/6', 250, 1900, { side: [['Spot', -1], ['Search', -1]] }],
    ['Flare suppressor', 'Bright light does not blind you', 12, '\u22121 on all attacks', '0/3', 400, 3000, { side: [['melee', -1], ['ranged', -1]] }],
    ['IR sensor', 'Darkvision 30 m', 10, 'Great heat blinds you', '0/3', 300, 2250],
    ['Optical enhancer', '+3 Search', 12, '\u22124 Spot', '0/3', 450, 3400, { gives: [['Search', 3]], side: [['Spot', -4]] }],
    ['Targeting eye', '+1 on ranged attacks', 12, '\u22122 on ranged attacks', '0/3', 500, 3750, { gives: [['ranged', 1]], side: [['ranged', -2]] }],
    ['Telescopic eye', 'Spot loses 1 per 10 m in place of 1 per 4 m', 10, '\u22122 Spot and Search', '0/3', 500, 3750, { side: [['Spot', -2], ['Search', -2]], plain: true }],
  ]),
  ...list('Augmentations', [
    ['Biotech Borg Construct Aj^6', 'Computer Use as a move action, computers within 10 m; +5 Computer Use for complex searches', 30, 'Psychosis: 1d4 Charisma damage now and at each new level', '1/5', 80000, 70000],
    ['Hifold Sensory Package', '+2 Listen and Spot', 12, '\u22124 Balance, Climb and Tumble', '0/4', 400, 3000, { gives: [['Listen', 2], ['Spot', 2]], side: [['Balance', -4], ['Climb', -4], ['Tumble', -4]] }],
    ['Skeletal reinforcement', 'DR 4 against bludgeoning, piercing and slashing', 25, '1d4 Strength damage', '4/36', 10000, 50000],
    ['Subcutaneous comlink', 'A comlink under the skin', 12, '\u22124 Listen', '0/2', 400, 3000, { side: [['Listen', -4]] }],
    ['Tremor sensor', 'Feels movement through the ground', 15, 'You are fatigued', '1/5', 400, 3750],
    ['Weapon mount', 'A built-in weapon, light for fighting with two weapons. Costs 50 more plus twice the weapon', 10, 'Fails on 1 to 3 on a d6', '2/8', 50, 2500],
  ]),
  ...list('House document', [
    ['Artificial organ', 'Replaces a failed organ', 14, '1d4 Constitution damage', '0/2', 5000, 10000],
    ['Organ upgrade', '+1 Fortitude', 14, '1d6 Constitution damage', '0/2', 7500, 12000, { gives: [['fort', 1]] }],
    ['Anti-stun implant', '+2 Fortitude against stunning', 15, '1d6 Dexterity damage', '0/4', 10000, 25000],
    ['Body repair weave', 'Heals twice as fast', 30, '1d4 permanent Dexterity damage', '0/4', 20000, 60000],
    ['Data archive', '+4 on one Knowledge skill', 20, 'Stunned for 1 round when used', '0/2', 20000, 30000],
    ['Initiative implant', '+2 initiative', 25, 'Fortitude DC 20 or fatigued when used', '0/5', 15000, 20000, { gives: [['init', 2]] }],
    ['Internal micro-medpac', 'A built-in medpac, one use for each refill of 100', 25, 'Wrong dose 3 times out of 4', '2/5', 15000, 15000],
    ['Laser optics', '1d6 damage up to 6 m, 2 more for each extra eye', 15, '1 wound point per use', '0/2', 5000, 10000],
    ['Luminous skin', 'Glows at will', 10, '\u22124 Hide and 1d4 Charisma damage', '0/2', 500, 10000, { side: [['Hide', -4]] }],
    ['Rage implant', 'Lets you rage', 25, 'See the document', '0/3', 8000, 10000],
    ['Stabilizer', '1 chance in 5 more to stabilize', 25, '1d6 Constitution damage', '0/3', 15000, 20000],
  ], { house: true }),
];
const byName = new Map(CYBER.map((x) => [x.name, x]));
export const findCyber = (name) => byName.get(name) || null;

// Install DC and price of one part with its options.
export function partCost(row) {
  const info = findCyber(row.base);
  if (!info) return null;
  const factor = (row.duplicate ? (info.group === 'Eyes' ? 2 : 1.5) : 1) + (row.shielded ? 0.25 : 0);
  return { dc: info.dc + (row.duplicate ? 10 : 0) + (row.shielded ? 5 : 0), price: Math.round(info.price * factor), surgery: info.surgery };
}

// Everything the installed parts do together.
export function cyberTotals(c) {
  const parts = (c.cybernetics || []).map((row) => ({ row, info: findCyber(row.base) }));
  const bonuses = [];
  let speed = 0;
  let slow = 0;
  let times = 1;
  for (const { row, info } of parts) {
    if (!info) continue;
    for (const [to, n] of info.gives || []) bonuses.push([to, n, EQ, info.name]);
    speed = Math.max(speed, info.speed || 0);
    if (!row.side) continue;
    for (const [to, n] of info.side || []) bonuses.push([to, n, '', `${info.name}, side effect`]);
    slow += info.slow || 0;
    times = Math.min(times, info.times || 1);
  }
  return {
    count: parts.length, bonuses, speed, slow, times,
    forceDice: -2 * parts.length || 0,
    shielded: parts.length > 0 && parts.every(({ row }) => row.shielded),
  };
}
