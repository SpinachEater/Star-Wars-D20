// Weapons and armor from the Arms & Equipment Guide and the Hero's Guide, and the rules for customizing them.
import { WEAPONS, ARMOR, w, ar } from './data.js';

const PISTOL = 'blaster pistols', RIFLE = 'blaster rifles', HEAVY = 'heavy weapons', SIMPLE = 'simple weapons', SLUG = 'slugthrowers', VIBRO = 'vibro weapons', EXOTIC = 'exotic';
const AEG = 'Arms & Equipment Guide', HERO = "Hero's Guide";
const S = 'Small', T = 'Tiny', M = 'Medium', L = 'Large';

// A blaster like the one in the core rulebook: Weapon Focus in that kind counts for it too.
const gun = (like, group, critical, rows) => rows.map(([page, name, cost, damage, range, weight, stun, fire, size, special, more]) =>
  w(name, cost, damage, more?.critical || critical, `${range} m`, weight, stun, 'Energy', size, group, 'ranged', { ...(fire && { fire }), like, book: `${AEG} ${page}`, ...(special && { special: [stun && `Stun DC ${stun}`, special].filter(Boolean).join('. ') }), ...more }));

const BLASTERS = [
  ...gun('Blaster pistol', PISTOL, '20', [
    [7, 'BlasTech DH-17', 550, '3d6-1', 12, 1, 15, 'M', S],
    [7, 'BlasTech DH-23 Outback', 500, '3d6', 8, 1, 14, 'M', S],
    [8, 'BlasTech DL-22', 550, '3d6+1', 10, 1, 14, 'M', S],
    [8, 'Elmainin SBP-200', 300, '2d6', 10, 1, 14, 'M', S],
    [8, 'Greff-Timms ATA Pulse-Wave Blaster', 600, '3d6', 6, 1, 0, '', S],
    [8, 'Imperial Munitions KK-5', 600, '3d6+1', 12, 1, 15, 'M', S, '\u22121 attack', { hit: -1 }],
    [8, 'Imperial Munitions SC-4', 500, '3d6', 12, 1, 15, 'M', S, 'A tracker records every shot'],
    [9, 'Merr-Sonn Model 44', 500, '3d6', 10, 1, 15, 'M', S],
    [9, 'Merr-Sonn 434 DeathHammer', 650, '3d6+2', 8, 1.2, 14, 'M', S],
    [9, 'Merr-Sonn IR-5 Intimidator', 750, '2d6', 8, 1, 15, 'MA', S, 'Folding stock 200 more'],
    [10, 'SoroSuub ELG-3A Diplomat\u2019s Blaster', 500, '3d6', 10, 0.5, 17, 'M', S],
  ]),
  ...gun('Blaster pistol, heavy', PISTOL, '20', [
    [10, 'BlasTech DT-12', 900, '3d8+2', 6, 2, 18, 'M', M],
    [10, 'BlasTech DY-225', 900, '3d6-2', 10, 1.3, 20, 'M', M],
    [10, 'BlasTech T-6 Thunderer', 900, '3d8+3', 8, 2, 0, 'M', M, '', { critical: '19\u201320' }],
    [11, 'Caliban Model X', 975, '3d8+3', 6, 1.7, 18, 'M', M],
    [11, 'Merr-Sonn Power 5', 825, '3d8', 8, 1.1, 18, 'M', M],
    [11, 'SoroSuub Kylan-3', 825, '3d8+1', 8, 1.3, 18, '', M],
    [12, 'SoroSuub Renegade', 840, '3d8+2', 8, 1.3, 0, 'M', M],
    [12, 'SoroSuub Security S-5', 900, '3d8-3', 8, 1.3, 18, '', M, 'Built-in dart launcher (1d4, 2 m) and grappling spike'],
  ]),
  ...gun('Blaster pistol, hold-out', PISTOL, '20', [
    [12, 'BlasTech HSB-200', 360, '3d4+1', 4, 1, 9, '', S, '12 shots'],
    [12, 'Czerka 411', 300, '3d4-1', 6, 0.5, 10, '', T],
    [13, 'Gee-Tech 12 Defender', 400, '2d4', 4, 0.25, 10, '', T, '2 shots, reaches 8 m, +2 to conceal'],
    [13, 'Imperial Munitions 22T4', 360, '3d4+1', 4, 0.5, 8, '', T],
    [13, 'Merr-Sonn B22 Imperial', 300, '3d4+1', 4, 0.5, 9, '', T],
    [13, 'Merr-Sonn J1 Happy Surprise', 360, '3d4-1', 4, 0.5, 9, '', T, '+2 to conceal in the hand'],
    [13, 'Merr-Sonn Q4 Quickfire', 400, '3d4+2', 2, 0.5, 10, '', T, '10 shots, then 10 minutes to recharge'],
  ]),
  ...gun('Blaster pistol, sporting', PISTOL, '20', [
    [14, 'Luxan Penetrator MB-450', 550, '3d4+3', 6, 1, 8, '', S, '\u22122 attack', { hit: -2 }],
    [15, 'Merr-Sonn Quick-6', 360, '3d4-1', 8, 0.75, 14, '', S],
    [15, 'SoroSuub X-30 Lancer', 330, '3d4', 10, 1, 10, '', S],
  ]),
  ...gun('Blaster carbine', RIFLE, '19\u201320', [
    [18, 'N\u2019Gant-Zarvel 9118 Heavy Carbine', 990, '3d8+1', 20, 2.7, 13, 'M', M],
  ]),
  ...gun('Blaster rifle', RIFLE, '19\u201320', [
    [15, 'BlasTech 500 Espo Riot Gun', 1000, '3d8+1', 30, 4.5, 16, 'MA', M, '\u22122 attack unless on autofire'],
    [15, 'BlasTech DLT-20A', 1300, '3d8+3', 30, 6.7, 16, 'M', L, '', { critical: '20' }],
    [15, 'BlasTech A280', 1300, '3d8+3', 30, 6.7, 16, 'M', L],
    [16, 'BlasTech Firespray DL-87 Stun Rifle', 1000, '1d8', 20, 4.5, 15, 'M', M, '', { critical: '20' }],
    [17, 'Core World Arms Pulse-Blast Rifle', 2000, '3d8+2', 20, 5, 0, '', M, '\u22123 per range step in place of \u22122; loud', { fall: -3 }],
    [17, 'Greff-Timms Type A Pulse-Wave Rifle', 1200, '3d8+3', 10, 7.7, 0, '', M],
    [17, 'Imperial Munitions StarAnvil', 2000, '3d8', 30, 9, 0, '', L, '', { critical: '18\u201320' }],
    [17, 'Merr-Sonn Model G8', 1100, '3d8', 40, 4.5, 18, 'M', M],
    [18, 'SoroSuub Firelance', 1200, '3d8', 30, 2.5, 20, 'M', M, 'Stun reaches only 10 m', { critical: '20' }],
    [18, 'SoroSuub Heavy Tracker 16', 1100, '3d8+1', 30, 6, 18, 'M', M],
  ]),
  w('AR-1 Blaster Rifle', 1300, '3d8', '20', '40 m', 4.3, 15, 'Energy', M, RIFLE, 'ranged', { fire: 'M', like: 'Blaster rifle', book: `${HERO} 122`, special: 'Stun DC 15. Fires flares; removable glow rod' }),
  ...gun('Blaster rifle, sporting', RIFLE, '19\u201320', [
    [18, 'Czerka FS-1 Farshot', 880, '3d6-2', 50, 3, 15, '', M],
    [18, 'Herloss HBt-4 Hunting Blaster', 880, '3d6+2', 30, 6, 15, '', M],
    [19, 'Merr-Sonn LD-1 Target Rifle', 1100, '3d6+3', 40, 4, 15, '', M, 'Comes apart in 3 full rounds'],
    [19, 'SoroSuub X-45 Sniper Rifle', 1000, '3d6+1', 50, 4, 13, '', M, 'Critical 18\u201320 with a single shot in the round. Comes apart in 2 full rounds'],
    [19, 'Xerrol Nightstinger', 1500, '3d6', 40, 4, 15, '', M, '5 shots; invisible bolt; gas canister 1,000'],
  ]),
  ...gun('Blaster, light repeating', RIFLE, '19\u201320', [
    [17, 'Merr-Sonn Deck Sweeper', 2000, '1d10', 15, 4.5, 18, '', L, '5 shots; on stun a cone of 8 m', { critical: '20' }],
    [20, 'Merr-Sonn Rotary Blaster Carbine', 2400, '3d8+3', 30, 2.3, 0, 'MA', L],
  ]),
  ...gun('Ion gun, pistol', PISTOL, '20', [
    [20, 'Folebreck Droid Disabler', 250, '3d6+2', 4, 2.2, 17, '', S, 'Droids and cybernetics only. 5 shots'],
    [20, 'Homemade ion pistol', 300, '3d6-1', 10, 2.7, 20, '', S, 'Droids and cybernetics only'],
  ]),
  ...gun('Disruptor pistol', PISTOL, 'Special', [
    [21, 'Merr-Sonn MSD-32 Disruptor', 4000, '2d10', 2, 3.1, 0, '', S, 'One shot a round, up to 8 m. Reflex DC 10 or it is a critical hit'],
    [21, 'Tenloss DX-2 Disruptor', 2250, '2d8', 2, 2.5, 0, '', S, 'One shot a round, up to 6 m. Reflex DC 10 or it is a critical hit'],
  ]),
  ...gun('Disruptor rifle', RIFLE, 'Special', [
    [21, 'Tenloss DXR-6 Disruptor Rifle', 3500, '2d10', 2, 3.5, 0, '', M, 'One shot a round. Reflex DC 10 or it is a critical hit'],
  ]),
];

const shots = (n, more) => `${n} shots${more ? `. ${more}` : ''}`;
const slug = (like, rows) => rows.map(([page, name, cost, damage, range, weight, fire, size, special]) =>
  w(name, cost, damage, '20', `${range} m`, weight, 0, 'Piercing', size, SLUG, 'ranged', { ...(fire && { fire }), like, book: `${AEG} ${page}`, special }));
const SLUGS = [
  ...slug('Slugthrower, pistol', [
    [22, 'Czerka Adjudicator', 325, '2d6-3', 10, 0.5, '', T, shots(4, 'Full round to reload')],
    [22, 'Field Sports Air Pistol', 200, '2d6', 4, 0.8, '', S, shots(20, 'Silent')],
    [22, 'Kelvarek Dissuader KD-30', 350, '1d10', 10, 1.4, '', S, shots(10, 'Ranged touch attack. Acid: 1d4 more for 3 rounds, and it eats armor')],
    [22, 'Oriolanis Blaster Buster', 700, '2d6', 10, 1.4, '', S, shots(4, 'Special rounds: +4 to hit a blaster fired in the last round')],
    [23, 'Morellian Enforcer', 400, '2d6+4', 10, 2.1, 'M', S, shots(8, '\u22121 more on each shot after the first in a round')],
    [23, 'Yetor Black Powder Pistol', 200, '2d6-2', 4, 1.4, '', S, 'Full round to reload after each shot'],
  ]),
  ...slug('Slugthrower, rifle', [[23, 'Czerka Adventurer', 360, '2d8+1', 30, 4, 'M', M, shots(15)]]),
  ...slug('Dart shooter', [
    [24, 'Prax Protector PRP-502 dart shooter', 300, '1d4', 4, 0.5, '', T, shots(4, 'Takes special darts')],
    [24, 'Prax Stealth-2VX palm shooter', 360, '1d4-1', 2, 0.5, '', T, shots(3, '+4 to conceal in the hand. Takes special darts')],
  ]),
];

// exotic: the name of the proficiency that covers the weapon.
const odd = (page, name, cost, damage, critical, range, weight, type, size, exotic, special, more = {}) =>
  w(name, cost, damage, critical, range ? `${range} m` : '', weight, 0, type, size, EXOTIC, range ? 'ranged' : 'melee', { exotic, special, book: `${typeof page === 'number' ? AEG : HERO} ${parseInt(page, 10)}`, ...more });
const ODD = [
  odd(25, 'Golan FC1 Flechette Launcher', 2000, '3d8', '20', 20, 20, 'Slashing', L, 'flechette launchers', '6 shots. Burst 4 m, or 6d8 in 2 m with antivehicle canisters'),
  odd(26, 'Malaxan FWG-5 Flechette Pistol', 800, '3d8', '20', 10, 1.3, 'Slashing', S, 'flechette launchers', '8 shots. Burst 2 m'),
  odd(26, 'Salus DF-D1 Flechette Launcher', 1200, '5d8', '20', 12, 4.5, 'Slashing', M, 'flechette launchers', '6 shots. Burst 4 m. \u22124 per range step in place of \u22122', { fall: -4 }),
  odd(26, 'Drolan Repeating Crossbow', 400, '1d8', '20', 16, 1.2, 'Piercing', M, 'crossbows', '10 shots', { fire: 'M' }),
  odd(26, 'Frohard\u2019s Magna Caster-100', 2000, '3d8', '20', 20, 4, 'Piercing', M, 'magna casters', '10 shots', { fire: 'M' }),
  odd(27, 'Drolan QuickShot Wrist-Caster', 500, '1d4', '20', 4, 1, 'Piercing', S, 'wrist weapons', 'Reload after each shot. Takes special darts'),
  odd(27, 'Golan Vac Attack Mk-127', 700, '3d8', '20', 4, 1, 'Slashing', S, 'wrist weapons', '2 shots'),
  odd(28, 'Kelvarek MM9 Rocket System', 2500, '5d8', '', 6, 1, 'Slashing', S, 'wrist weapons', 'One rocket at a time. Shown with the antipersonnel rocket (400): burst 4 m, Reflex DC 15 for half'),
  odd(28, 'Prax LG-5 Laser Gauntlet', 1500, '2d4', '20', 10, 1, 'Energy', S, 'wrist weapons', '3 shots'),
  odd(35, 'Czerka Wrist Flame Projector', 800, '2d6', '20', 2, 1, 'Energy', S, 'flame projectors', '5 shots, up to 4 m, everyone in the line'),
  odd(35, 'Merr-Sonn C-22 Flame Carbine', 500, '4d6', '20', 2, 3, 'Energy', M, 'flame projectors', '10 shots, up to 8 m, everyone in the line'),
  odd(36, 'Flamemaster Flame Rifle', 700, '5d6', '20', 2, 5, 'Energy', M, 'flame projectors', '25 shots, up to 10 m, everyone in the line'),
  odd(36, 'Pacnorval Sd-77 Sonic Pistol', 1000, '3d6', '20', 2, 1, 'Sonic', S, 'sonic weapons', '40 shots, up to 6 m. Or daze, Fortitude DC 14'),
  odd(36, 'Pacnorval Sg-82 Sonic Rifle', 2000, '3d8', '20', 4, 4, 'Sonic', M, 'sonic weapons', 'Or daze, Fortitude DC 16'),
  odd(37, 'Pacnorval Sil-50 Sonic Pistol', 3000, '', '', 2, 1, 'Sonic', S, 'sonic weapons', '50 shots, up to 10 m. Daze, Fortitude DC 18'),
  odd(37, 'Rodian Repulsor Throwing-Razor', 3000, '2d6', '19\u201320', 10, 1, 'Slashing', S, 'repulsor throwing-razor', 'Price for a pair. Reaches 100 m', { noStrength: true }),
  odd(37, 'Squib Tensor Rifle', 10000, '3d8', '20', 20, 7.2, 'Energy', M, 'tensor rifle', '15 shots'),
  odd(38, 'Verpine Shatter Gun', 15000, '6d6', '20', 20, 1, 'Energy', S, 'magnetic accelerator weapon', '50 shots. Silent and very fragile'),
  odd(28, 'Garrote', 50, '1d6', '', 0, 0.5, 'Slashing', S, 'garrote', 'After a successful grapple: 1d6 each round, and the target suffocates'),
  odd(29, 'Ryyk blade', 500, '3d4', '20', 0, 1.5, 'Slashing', S, 'ryyk blade', ''),
  odd(29, 'Whip', 100, '1d3', '', 0, 1.5, 'Slashing', S, 'whip', 'Reach 4 m, vitality only, nothing against armor. Trip; +2 to disarm'),
  odd(31, 'Neuronic whip', 700, '1d4', '', 0, 1.8, 'Slashing', S, 'whip', 'Reach 4 m. On stun: 2d4, DC 16. Trip; +2 to disarm'),
  odd('122', 'Adumari blastsword', 600, '3d6', '19\u201320', 0, 2.1, 'Energy', M, 'Adumari blastsword', ''),
  odd('122', 'Discblade', 500, '1d8', '20', 20, 1.25, 'Slashing', S, 'discblade', 'Only sold to Zeison Sha; 2,000 on the black market', { kind: 'thrown' }),
  odd('122', 'Hand claws', 400, '1d6', '20', 0, 1.3, 'Slashing', S, 'hand claws', '+4 Climb'),
  odd('123', 'Shock whip', 1200, '2d6', '', 0, 2.3, 'Energy', S, 'shock whip', 'Reach 4 m; using it provokes. Trip; +2 to disarm'),
  odd('123', 'Wan-shen', 0, '2d4+1', '20', 0, 4.8, 'Slashing', L, 'wan-shen', 'Not for sale; shown as mastercraft +1'),
  odd('124', 'Zenji needle', 50, '1d4', '19\u201320', 4, 0.1, 'Piercing', T, 'zenji needle', '', { kind: 'thrown' }),
];

const melee = (page, name, cost, damage, critical, weight, stun, type, size, group, special, more = {}) =>
  w(name, cost, damage, critical, '', weight, stun, type, size, group, 'melee', { book: `${AEG} ${page}`, ...(special && { special: [stun && `Stun DC ${stun}`, special].filter(Boolean).join('. ') }), ...more });
const nade = (page, name, cost, damage, type, special) => w(name, cost, damage, '', '4 m', 0.5, 0, type, T, SIMPLE, 'thrown', { noStrength: true, grenade: true, book: `${AEG} ${page}`, special });
const launcher = (name, cost, range, weight, size, group, special) => w(name, cost, '', '', `${range} m`, weight, 0, 'By grenade', size, group, 'ranged', { book: `${AEG} 34`, special });
const OTHERS = [
  melee(29, 'Snap baton', 100, '1d6+1', '20', 1, 0, 'Bludgeoning', M, SIMPLE, '', { like: 'Club or baton' }),
  melee(30, 'Tribal longspear', 80, '1d8', '20', 4, 0, 'Piercing', L, 'primitive weapons', 'Reach 4 m, not against someone beside you'),
  melee(30, 'Molecular stiletto', 700, '1d6', '19\u201320', 0.5, 0, 'Slashing', T, SIMPLE),
  melee(30, 'Great force pike', 1000, '3d8', '20', 2.8, 18, 'Slashing', L, VIBRO, 'Reach 4 m, not against someone beside you'),
  melee(30, 'Vibroknucklers', 200, '1d6+1', '20', 0.5, 0, 'Slashing', T, VIBRO, 'Cannot be disarmed'),
  melee(30, 'LaserHone Duelist vibrorapier', 500, '2d6+2', '20', 1.4, 0, 'Slashing', M, VIBRO, 'Silent'),
  melee(31, 'Vibrobayonet', 200, '2d4', '20', 1, 0, 'Slashing', S, VIBRO, '2d4+2 on a rifle'),
  melee(31, 'Merr-Sonn Z2 stun baton', 700, '1d6', '', 1.8, 15, 'Bludgeoning', M, SIMPLE, 'High setting DC 18, with damage'),
  melee(31, 'Stun gauntlets', 500, '', '', 1.8, 12, 'Bludgeoning', M, SIMPLE, 'Cannot be disarmed'),
  melee(31, 'SoroSuub CS-12 Stun Master', 700, '', '', 1.1, 18, 'Bludgeoning', S, SIMPLE),
  nade(32, 'Czerka Spore/B stun grenade', 700, '', 'Special', 'Burst 4 m, stun DC 17. Nothing against sealed suits'),
  nade(33, 'Greff-Timms 0033X grenade', 400, '2d6', 'Slashing', 'Burst 2 m, Reflex DC 15 for half'),
  nade(33, 'Merr-Sonn C-14A stun grenade', 500, '', 'Energy', 'Burst 4 m, stun DC 12'),
  nade(33, 'Merr-Sonn C-22 frag grenade', 700, '4d6', 'Slashing', 'Burst 4 m, Reflex DC 15 for half. Timer up to 20 rounds'),
  nade(33, 'Merr-Sonn G-20 glop grenade', 600, '', 'Special', 'Burst 4 m, entangles; Reflex DC 15 or held fast'),
  nade(34, 'Merr-Sonn cryoban grenade', 800, '1d6', 'Special', 'Burst 4 m, Fortitude DC 15 or 1d6 more. Cold'),
  launcher('Merr-Sonn GL-11 grenade launcher', 2000, 30, 3, M, RIFLE, '4 grenades'),
  launcher('Merr-Sonn MobileMortar-3', 4000, 100, 20, L, HEAVY, '12 grenades'),
  launcher('SoroSuub Thumper', 4000, 50, 20, L, HEAVY, ''),
  w('Flamestrike Flame Cannon', 2500, '6d6', '19\u201320', '4 m', 25, 0, 'Energy', L, HEAVY, 'ranged', { book: `${AEG} 36`, special: '50 shots, up to 20 m, everyone in the line' }),
];
WEAPONS.push(...BLASTERS, ...SLUGS, ...ODD, ...OTHERS);

const suit = (page, name, type, cost, dr, maxDex, penalty, speed, weight, special = '', gives = []) => ({ ...ar(name, type, cost, dr, maxDex, penalty, speed, weight), special, gives: gives.map(([to, n]) => [to, n, 'equipment']), book: `${AEG} ${page}` });
const FULL = [10, 6], SLOW = [8, 4];
ARMOR.push(
  suit(40, 'Climbsuit', 'Light', 600, 0, 5, 0, FULL, 2.5, 'Climb even smooth walls, DC 30', [['Climb', 3]]),
  suit(40, 'Shadowsuit', 'Light', 600, 0, 6, -1, FULL, 3, 'Only with no other armor', [['Hide', 10], ['Move Silently', 10]]),
  suit(41, 'Tracker utility vest', 'Light', 300, 1, 6, -1, FULL, 0.5, 'Holds 24 items of up to 1 kg at half weight'),
  suit(41, 'Tuff1 combat suit', 'Light', 500, 1, 6, -1, FULL, 2, 'Fits under clothes'),
  suit(41, 'Barabel microbe armor', 'Light', 15000, 3, 4, -2, FULL, 3, 'Energy weapons only; +1 after each wounding hit, up to 5. Dies in the cold'),
  suit(42, 'Leather jerkin', 'Light', 300, 1, 6, -1, FULL, 1.5),
  suit(42, 'Thinsuit', 'Light', 900, 0, 6, -1, FULL, 1, '+4 Fortitude against heat and cold. Fits under other armor'),
  suit(43, 'Blast-dampening armor', 'Medium', 6000, 2, 2, -2, SLOW, 4, 'DR 5 against blasters'),
  suit(43, 'Camo scout armor', 'Medium', 6000, 4, 3, -3, SLOW, 6, '', [['Hide', 10]]),
  suit(43, 'Polarizing field insulator suit', 'Heavy', 3000, 2, 1, -6, [6, 2], 30, 'Generator: resistance 25 to electricity and ion within 4 m'),
  suit(43, 'GTU AV-1A Assault Armor', 'Powered', 50000, 8, 0, -7, SLOW, 60, '+6 Strength, flies 10 m, life support, low-light and darkvision 20 m, medpac, +2 with up to three built-in weapons'),
  suit(44, 'GTU AV-1C Combat Armor', 'Powered', 25000, 6, 0, -6, SLOW, 25, '+4 Strength, flies 10 m, life support, low-light and darkvision 20 m, +2 with up to two built-in weapons'),
  suit(44, 'GTU AV-1S Scout Armor', 'Powered', 15000, 4, 1, -3, SLOW, 18, '+2 Strength, flies 10 m, life support, low-light and darkvision 20 m, +2 with up to two built-in weapons'),
  suit(45, 'Regallis EVA Vacuum Pod', 'Powered', 15000, 3, 0, -6, SLOW, 35, 'Flies 10 m, life support'),
);

// ---------- customizing (Arms & Equipment Guide, pages 5, 6, 39 and 40) ----------

// [most changes when customized, when personalized, skill DC]
const LIMITS = { [PISTOL]: [2, 3, 15], [RIFLE]: [1, 2, 15], [HEAVY]: [1, 0, 20], [VIBRO]: [1, 2, 10], [SLUG]: [1, 2, 10], [SIMPLE]: [0, 1, 5], 'primitive weapons': [0, 1, 5], [EXOTIC]: [0, 1, 20],
  Light: [1, 1, 5], Medium: [1, 2, 10], Heavy: [2, 3, 15], Powered: [2, 3, 20] };
export const WEAPON_MODS = { // [text, can be taken more than once]
  range: ['Range half again as long', true],
  damage: ['+1 damage, \u22121 attack', true],
  accuracy: ['+1 attack, \u22121 damage', true],
  threat: ['Critical range 1 wider', false],
  light: ['Half the weight', false],
  multifire: ['Multifire penalty 1 less', false],
  rapid: ['Rapid Shot penalty 1 less', false],
  stun: ['Stun DC +2', true],
  tough: ['Hardness and wound points +2', true],
};
export const ARMOR_MODS = {
  dex: ['Maximum Dexterity bonus +1', false],
  penalty: ['Check penalty 1 less', false],
  speed: ['Speed +2 m', false],
  light: ['Half the weight, at most 10 kg less', false],
  weapon: ['Built-in weapon', true, ['Heavy', 'Powered']],
  gear: ['Built-in equipment', true, ['Medium', 'Heavy', 'Powered']],
};
export function customLimits(info, personal) {
  const [custom, own, dc] = info?.grenade || (info?.kind === 'thrown' && info.group === SIMPLE) ? [0, 0, 0] : LIMITS[info?.group || info?.type] || [0, 0, 0];
  return { most: personal ? own : custom, dc };
}
// Price, materials and days when taking 10 each day with this skill bonus.
export function customWork(info, count, skill, dc) {
  const price = info.cost * (1 + count / 2);
  const result = 10 + skill;
  const days = result >= dc && skill > 0 ? Math.ceil(price / (result * skill)) : null;
  return { price, materials: Math.ceil(info.cost / 4), days };
}
export const countMods = (row) => Object.keys(row.mods || {}).reduce((t, k) => t + modOf(row, k), 0);
export const modOf = (row, key) => Math.max(0, Math.floor(Number(row.mods?.[key]) || 0));

// The range of a weapon after changes. Half of the base, rounded down to an even number, each time.
export function modRange(row) {
  const base = parseFloat(String(row.range).replace(',', '.'));
  const n = modOf(row, 'range');
  return n && base ? `${base + n * Math.max(1, Math.floor(base / 4) * 2)} m` : row.range;
}
export function modCritical(row) {
  const low = parseInt(row.critical, 10);
  return modOf(row, 'threat') && low ? `${low - 1}\u201320` : row.critical;
}
export const modWeight = (row, armor) => {
  const kg = Number(row.weight) || 0;
  return !modOf(row, 'light') ? kg : armor ? Math.max(kg / 2, kg - 10) : kg / 2;
};

// Sights: [name, price, kg, distance divided by, note]
export const SIGHTS = {
  ranging: ['Ranging scope', 750, 0.5, 'No range penalty in the first two steps.'],
  imager: ['Target imager', 3000, 0.5, '+1 on the first shot of a blaster rifle each round within 50 m, and ignores concealment.'],
  2: ['Targeting scope \u00d72', 200, 0.4, 'Full-round action; you lose Dexterity and dodge bonuses to Defense.'],
  3: ['Targeting scope \u00d73', 450, 0.9, 'Full-round action; you lose Dexterity and dodge bonuses to Defense.'],
  4: ['Targeting scope \u00d74', 800, 1.6, 'Full-round action; you lose Dexterity and dodge bonuses to Defense.'],
  6: ['Targeting scope \u00d76', 1800, 3.6, 'Full-round action; you lose Dexterity and dodge bonuses to Defense.'],
  10: ['Targeting scope \u00d710', 5000, 10, 'Full-round action; you lose Dexterity and dodge bonuses to Defense.'],
};
