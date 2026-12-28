// Droid characters: core rulebook, pages 359 to 375, and the Arms & Equipment Guide, pages 46 to 65.
import { ar, ARMOR } from './data.js';

// ---------- professional classes (core rulebook, pages 282 to 283) ----------

const L20 = Array.from({ length: 20 }, (_, i) => i + 1);
const third = L20.map((l) => Math.floor(l / 3));
const good = L20.map((l) => 2 + Math.floor(l / 2));
const quarter = L20.map((l) => Math.floor(l / 4));
export const PROFESSIONS = {
  Diplomat: { bab: L20.map((l) => Math.floor(l / 2)), fort: third, ref: third, will: good, def: third, rep: L20.map((l) => Math.floor((l + 2) / 4)), points: 4, profession: true,
    skills: ['Appraise', 'Bluff', 'Computer Use', 'Diplomacy', 'Gather Information', 'Knowledge', 'Profession', 'Sense Motive', 'Speak Language'], starting: ['Persuasive', 'Trustworthy', 'Weapon Group Proficiency'] },
  Expert: { bab: L20.map((l) => Math.floor((l * 3) / 4)), fort: third, ref: third, will: good, def: third, rep: quarter, points: 6, profession: true,
    skills: ['Appraise', 'Astrogate', 'Computer Use', 'Craft', 'Demolitions', 'Disable Device', 'Disguise', 'Entertain', 'Forgery', 'Gamble', 'Gather Information', 'Handle Animal', 'Knowledge', 'Pilot', 'Profession', 'Repair', 'Survival', 'Treat Injury'], starting: ['Gearhead', 'Skill Emphasis', 'Weapon Group Proficiency'] },
  Thug: { bab: L20, fort: good, ref: third, will: third, def: L20.map((l) => 1 + Math.floor((l - 1) / 3)), rep: quarter, points: 2, profession: true,
    skills: ['Climb', 'Intimidate', 'Jump', 'Knowledge', 'Profession', 'Ride', 'Swim'], starting: ['Armor Proficiency (light)', 'Athletic', 'Toughness', 'Weapon Group Proficiency'] },
};
export const professionFeats = (name) => (PROFESSIONS[name] ? Array.from({ length: name === 'Thug' ? 3 : 2 }, () => ({ kind: 'Starting feat', from: name, names: PROFESSIONS[name].starting })) : []);
// What professional levels are worth when a droid joins the others: 1 is free next to a heroic level.
export const professionWorth = (levels, heroic) => (levels <= 1 ? (heroic ? 0 : levels) : levels <= 3 ? 1 : levels <= 5 ? 2 : 3);

// ---------- models ----------

const CORE = 'Core rulebook';
const AEG = 'Arms & Equipment Guide';
const W = { P: 'blaster pistols', S: 'simple weapons', R: 'blaster rifles', V: 'vibro weapons', G: 'slugthrowers' };
// [book, page, degree, classes, size, speed, movement, "str dex con int wis cha", cost, unspent points, skills, feats, weapon groups, equipment, armor]
const model = (book, page, degree, classes, size, speed, move, scores, cost, unspent, skills, feats, groups, gear, armor = '') => ({
  book: `${book}, page ${page}`, degree, classes, size, speed, move, scores: scores.split(' ').map(Number), cost, unspent, armor,
  skills: skills ? skills.split(', ').map((s) => { const [, name, spec, ranks] = s.match(/^([^(]+?)(?: \((.+)\))? (\d+)$/); return [name, spec || '', Number(ranks)]; }) : [],
  feats: [...(feats ? feats.split(', ') : []), ...[...groups].map((g) => `Weapon Group Proficiency (${W[g]})`)],
  gear: gear ? gear.split(', ') : [],
});
const BASIC = 'Speak Language (Basic) 1';
const TALK = `${BASIC}, Speak Language (Binary) 1`;
const ASTRO = `Read/Write Language (Basic) 1, ${TALK}`;
const ASTROGEAR = 'Comlink, Heuristic processor, Improved sensor package, Infrared vision, 360-degree vision, Diagnostics package, Holorecorder, Tool mount, Telescopic appendage, Magnetic feet, Internal storage, Fire extinguisher';
const TRANSPORT = 'Starship Operation (space transports)';
const expert = (n) => [['Expert', n]];
const diplomat = (n) => [['Diplomat', n]];
const thug = (n) => [['Thug', n]];
export const MODELS = {
  '2-1B Series medical droid': model(CORE, 370, 1, expert(2), 'Medium', 8, 'Walking', '10 18 10 14 18 8', 4300, 10, `Computer Use 5, Knowledge (medicine) 5, Knowledge (chemistry) 5, Profession (doctor) 5, Treat Injury 5, ${TALK}`, 'Surgery', 'PS', 'Heuristic processor, Improved sensor package'),
  'MD Series medical droid': model(AEG, 55, 1, expert(1), 'Medium', 6, 'Walking', '6 12 10 10 12 10', 2000, 8, `Knowledge (biology) 4, Knowledge (chemistry) 4, Profession (doctor) 4, Treat Injury 4, ${TALK}`, '', 'PS', 'Improved sensor package, Tool mount, Vocabulator'),
  'R2 Series astromech droid': model(CORE, 371, 2, expert(4), 'Small', 8, 'Tracked', '14 14 14 18 12 11', 4500, 20, `Astrogate 7, Computer Use 7, Disable Device 7, Knowledge (astronomy) 7, Pilot 7, Repair 7, Spot 5, ${ASTRO}`, 'Skill Emphasis (Astrogate), Skill Emphasis (Repair)', 'PS', 'Heuristic processor, Improved sensor package, Infrared vision, Diagnostics package, Holorecorder, Tool mount, Telescopic appendage, Magnetic feet, Internal storage, Fire extinguisher'),
  'P2 Series astromech droid': model(AEG, 46, 2, expert(1), 'Large', 10, 'Tracked', '16 12 14 14 8 10', 3000, 8, `Computer Use 4, Disable Device 4, Knowledge (astronomy) 4, Pilot 4, Repair 4, Spot 4, Read/Write Language (Basic) 1`, 'Skill Emphasis (Repair)', 'PS', 'Comlink, Heuristic processor, Infrared vision, Diagnostics package, Tool mount, Magnetic feet, Internal storage, Fire extinguisher'),
  'R1 Series astromech droid': model(AEG, 47, 2, expert(3), 'Large', 6, 'Tracked', '16 10 16 14 8 6', 3500, 6, `Astrogate 6, Computer Use 6, Disable Device 6, Knowledge (astronomy) 6, Pilot 6, Repair 6, Spot 6, ${ASTRO}`, 'Skill Emphasis (Repair), Skill Emphasis (Spot)', 'PS', 'Comlink, Heuristic processor, Improved sensor package, Infrared vision, Diagnostics package, Tool mount, Magnetic feet, Internal storage, Fire extinguisher'),
  'R3 Series astromech droid': model(AEG, 48, 2, expert(6), 'Small', 10, 'Tracked', '14 16 14 18 12 10', 10000, 27, `Astrogate 9, Computer Use 9, Disable Device 9, Knowledge (astronomy) 9, Pilot 9, Repair 9, Spot 9, ${ASTRO}`, `Starship Operation (capital ships), ${TRANSPORT}`, 'PS', ASTROGEAR),
  'R4 Series astromech droid': model(AEG, 49, 2, expert(3), 'Small', 8, 'Tracked', '14 14 16 16 10 11', 2500, 12, `Computer Use 6, Craft (mechanics) 6, Disable Device 6, Knowledge (world lore) 6, Pilot 6, Repair 6, Spot 6, ${ASTRO}`, 'Gearhead, Skill Emphasis (Repair)', 'PS', 'Comlink, Heuristic processor, Infrared vision, Diagnostics package, Tool mount, Internal storage'),
  'R5 Series astromech droid': model(AEG, 49, 2, expert(3), 'Small', 8, 'Tracked', '14 10 12 12 10 8', 1500, 19, `Astrogate 1, Computer Use 6, Disable Device 1, Knowledge (astronomy) 6, Pilot 3, Repair 6, ${ASTRO}`, 'Cautious, Run', 'PS', ASTROGEAR),
  'R6 Series astromech droid': model(AEG, 50, 2, expert(6), 'Small', 10, 'Tracked', '14 16 14 20 12 12', 6000, 27, `Astrogate 9, Computer Use 9, Disable Device 9, Knowledge (astronomy) 9, Pilot 9, Repair 9, Search 9, Spot 9, ${ASTRO}`, `Gearhead, ${TRANSPORT}, Starship Operation (starfighters)`, 'PS', ASTROGEAR),
  'LE Series repair droid': model(AEG, 51, 2, [['Expert', 1], ['Tech Specialist', 2]], 'Medium', 10, 'Walking', '12 8 12 18 13 14', 12000, 8, `Astrogate 6, Computer Use 4, Diplomacy 4, Disable Device 6, Knowledge (engineering) 6, Knowledge (technology) 6, Profession (administrator) 6, Repair 6, Search 4, ${ASTRO}`, `Skill Emphasis (Repair), ${TRANSPORT}`, 'PS', 'Comlink, Heuristic processor, Telescopic vision, Holorecorder, Translator unit (DC 15)', 'Droid armor, light'),
  'LIN Demolitionmech droid': model(AEG, 51, 2, [['Expert', 1], ['Tech Specialist', 2]], 'Medium', 4, 'Tracked', '16 10 20 18 16 10', 7000, 26, `Computer Use 6, Demolitions 6, Disable Device 6, Knowledge (chemistry) 4, Repair 4, Search 4, ${TALK}`, 'Cautious, Skill Emphasis (Demolitions)', 'PS', 'Comlink, Heuristic processor, Infrared vision, 360-degree vision, Environmental compensator, Internal storage, Telescopic appendage', 'Droid armor, heavy'),
  'M38 Explorer droid': model(AEG, 65, 2, expert(3), 'Medium', 8, 'Tracked', '16 10 20 10 14 10', 10000, 0, `Climb 6, Computer Use 6, Knowledge (geography) 6, Search 6, Spot 6, Survival 6, ${TALK}`, 'Alertness, Skill Emphasis (Search)', 'PS', 'Comlink, Improved sensor package, Infrared vision, Environmental compensator, Internal storage, Audiorecorder, Holorecorder', 'Droid armor, light'),
  '3PO Series protocol droid': model(CORE, 371, 3, diplomat(1), 'Medium', 8, 'Walking', '10 10 13 18 10 10', 3000, 10, `Computer Use 4, Diplomacy 4, Knowledge (bureaucracy) 4, Knowledge (alien species) 4, Knowledge (world lore) 4, ${TALK}`, 'Skill Emphasis (Diplomacy), Trustworthy', 'S', 'Translator unit (DC 5), Audiorecorder, Vocabulator'),
  'M-TD Series translator droid': model(CORE, 372, 3, diplomat(1), 'Tiny', 10, 'Hovering', '4 10 6 16 10 6', 2350, 14, `Computer Use 4, Knowledge (world lore) 4, ${TALK}`, 'Skill Emphasis (Knowledge [world lore])', 'PS', 'Vocabulator, Repulsorlift unit'),
  'RA-7 Series protocol droid': model(AEG, 52, 3, diplomat(4), 'Medium', 8, 'Walking', '10 10 10 10 10 10', 3000, 4, `Computer Use 4, Diplomacy 1, Gather Information 7, Knowledge (bureaucracy) 1, Listen 3, Profession (administrator) 1, Spot 3, Read/Write Language (Basic) 1, ${BASIC}`, 'Alertness, Skill Emphasis (Gather Information)', 'PS', 'Comlink, Holorecorder, Improved sensor package, Low-light vision, Translator unit (DC 10), Vocabulator'),
  'PD Series protocol droid': model(AEG, 52, 3, diplomat(1), 'Medium', 10, 'Walking', '10 12 12 16 10 10', 4000, 8, `Climb 2, Computer Use 4, Diplomacy 4, Knowledge (genetics) 4, Knowledge (biology) 4, ${ASTRO}`, 'Great Fortitude', 'PS', 'Environmental compensator, Audiorecorder, Translator unit (DC 10), Vocabulator'),
  '3D-4X administrative droid': model(AEG, 53, 3, diplomat(1), 'Medium', 10, 'Walking', '8 10 13 16 13 16', 5500, 4, `Bluff 4, Computer Use 4, Diplomacy 4, Knowledge (business) 4, Knowledge (bureaucracy) 4, Profession (administrator) 4, ${ASTRO}`, 'Skill Emphasis (Profession [administrator])', 'PS', 'Heuristic processor, Comlink, Translator unit (DC 10), Audiorecorder, Internal storage, Vocabulator'),
  'LOM Series protocol droid': model(AEG, 54, 3, diplomat(2), 'Medium', 8, 'Walking', '10 12 11 15 10 12', 2500, 20, `Computer Use 4, Diplomacy 4, Knowledge (world lore) 2, ${TALK}`, 'Infamy', 'PS', 'Audiorecorder, Holorecorder, Translator unit (DC 5), Vocabulator'),
  'SE4 Series protocol droid': model(AEG, 54, 3, diplomat(2), 'Medium', 8, 'Walking', '12 10 10 16 12 12', 2600, 15, `Computer Use 3, Diplomacy 5, Knowledge (politics) 4, Profession (cook) 6, ${TALK}`, 'Skill Emphasis (Profession [cook])', 'PS', 'Translator unit (DC 20), Vocabulator'),
  'TTS-15 tutorial droid': model(AEG, 54, 3, expert(3), 'Medium', 6, 'Walking', '8 10 10 18 10 6', 3000, 18, `Computer Use 6, Knowledge (alien species) 6, Knowledge (forensics) 6, Knowledge (physics) 6, Knowledge (world lore) 6, Profession (tutor) 6, Spot 6, ${TALK}`, 'Dodge, Skill Emphasis (Profession [tutor])', 'PS', 'Translator unit (DC 20), Vocabulator'),
  'CZ Series communications droid': model(AEG, 55, 3, diplomat(4), 'Medium', 10, 'Walking', '8 11 9 12 10 12', 2750, 2, `Bluff 5, Computer Use 6, Diplomacy 5, Knowledge (business) 6, Profession (secretary) 6, Sense Motive 5, ${ASTRO}`, 'Skill Emphasis (Computer Use), Skill Emphasis (Knowledge [business])', 'PS', 'Locked access, Comlink, Translator unit (DC 15)'),
  'M-3PO Series protocol droid': model(AEG, 56, 3, [['Diplomat', 1], ['Thug', 1]], 'Medium', 8, 'Walking', '10 14 12 16 10 9', 0, 13, `Computer Use 4, Demolitions 4, Diplomacy 4, Knowledge (tactics) 4, Profession (administrator) 4, ${TALK}`, 'Toughness', 'PSGV', 'Audiorecorder, Holorecorder, Translator unit (DC 5), Vocabulator', 'Droid armor, light'),
  'M4 Series messenger droid': model(AEG, 62, 3, thug(4), 'Diminutive', 16, 'Hovering', '10 18 14 14 12 8', 4000, 3, `Computer Use 3, Knowledge (world lore) 7, Spot 3, Survival 3, ${ASTRO}`, 'Skill Emphasis (Survival), Toughness, Track', 'PS', 'Internal storage, Spring-loaded mechanism, Locked access, Audiorecorder, Holorecorder, Repulsorlift unit, Low-light vision, Improved sensor package, Vocabulator'),
  'U2-C1 housekeeping droid': model(AEG, 64, 3, expert(1), 'Small', 6, 'Walking', '10 8 12 8 8 8', 750, 8, `Profession (housekeeper) 4, Search 4, Spot 4, ${TALK}`, 'Skill Emphasis (Profession [housekeeper])', 'PS', 'Environmental compensator, Internal storage, Rust inhibitor, Telescopic appendage'),
  'B2 Series battle droid': model(CORE, 373, 4, [['Soldier', 1]], 'Medium', 10, 'Walking', '12 10 10 8 8 6', 0, 0, 'Intimidate 4, Jump 2, Spot 2', 'Weapon Focus (blaster rifle)', '', 'Vocabulator', 'Droid armor, light'),
  'G-2RD Series guard droid': model(AEG, 56, 4, thug(3), 'Small', 10, 'Hovering', '12 14 16 10 12 6', 7000, 0, `Listen 2, Search 2, Spot 2, Read/Write Language (Basic) 1, ${BASIC}`, 'Armor Proficiency (light), Point Blank Shot, Toughness', 'PS', 'Comlink, Locked access, Repulsorlift unit, Improved sensor package, Infrared vision, Low-light vision, Telescopic vision, 360-degree vision, Vocabulator, Weapon mount', 'Droid armor, medium'),
  'GV/3 Series guardian droid': model(AEG, 58, 4, thug(4), 'Large', 12, 'Walking', '14 11 14 10 10 10', 4000, 0, `Intimidate 6, Listen 2, Spot 2, ${BASIC}`, 'Alertness, Point Blank Shot, Toughness', 'PV', 'Locked access, Vocabulator'),
  'DRK-1 probe droid': model(AEG, 60, 4, thug(4), 'Diminutive', 16, 'Hovering', '8 20 14 16 14 8', 16000, 5, `Computer Use 3, Hide 3, Listen 3, Move Silently 3, Spot 3, ${TALK}`, 'Alertness, Skill Emphasis (Spot), Toughness', 'PS', 'Comlink, Locked access, Audiorecorder, Holorecorder, Videorecorder, Repulsorlift unit, 360-degree vision, Low-light vision, Improved sensor package, Infrared vision, Motion sensors, Sonic sensors, Telescopic vision, Weapon mount'),
  'EV Series supervisor droid': model(AEG, 63, 4, [['Expert', 1], ['Thug', 1]], 'Medium', 8, 'Walking', '12 10 12 18 8 12', 2000, 25, `Diplomacy 4, Intimidate 5, Knowledge (bureaucracy) 4, Profession (administrator) 4, Treat Injury 4, Read/Write Language (Basic) 1, ${BASIC}`, 'Skill Emphasis (Intimidate), Skill Emphasis (Knowledge [bureaucracy]), Toughness', 'PS', 'Motion sensors, Sonic sensors, Translator unit (DC 10), Vocabulator'),
  'ASP Series labor droid': model(CORE, 375, 5, expert(1), 'Medium', 6, 'Walking', '18 10 12 6 8 10', 1000, 15, BASIC, 'Great Fortitude', 'PS', ''),
  'J9 worker drone': model(CORE, 375, 5, expert(1), 'Medium', 8, 'Walking', '10 12 12 16 10 9', 1200, 20, `Computer Use 4, Diplomacy 2, Knowledge (alien species) 4, Knowledge (world lore) 4, ${TALK}`, 'Skill Emphasis (Diplomacy)', 'PS', 'Translator unit (DC 5), Audiorecorder, Vocabulator'),
  'EG-6 power droid': model(CORE, 375, 5, expert(1), 'Small', 2, 'Walking', '14 8 12 4 8 4', 6250, 9, `Repair 2, ${BASIC}`, 'Armor Proficiency (light), Armor Proficiency (medium)', 'S', 'Diagnostics package, Tool mount, Infrared vision', 'Droid armor, medium'),
  'NR-5 maintenance droid': model(AEG, 51, 5, expert(4), 'Small', 4, 'Tracked', '12 10 10 18 14 6', 2200, 7, `Computer Use 7, Craft (droids) 7, Craft (tools) 7, Craft (starships) 7, Disable Device 7, Knowledge (engineering) 7, Repair 7, Search 7, Spot 7, ${ASTRO}`, 'Cautious, Skill Emphasis (Repair)', 'PS', 'Comlink, Infrared vision, Low-light vision, Diagnostics package, Secondary battery, Telescopic appendage, Tool mount, Vocabulator'),
  'MSE-6 mouse droid': model(AEG, 51, 5, expert(1), 'Diminutive', 6, 'Wheeled', '4 16 10 10 10 6', 0, 4, `Computer Use 4, Listen 4, Repair 4, Search 4, Spot 4, ${TALK}`, 'Skill Emphasis (Repair)', 'PS', 'Internal storage, Locked access, Holorecorder'),
  'RMD-20 monitoring droid': model(AEG, 61, 5, expert(1), 'Diminutive', 10, 'Hovering', '4 14 6 8 10 8', 2000, 0, `Hide 4, Listen 4, Move Silently 4, Search 4, Spot 4, ${TALK}`, 'Alertness', 'PS', 'Comlink, Audiorecorder, Videorecorder, Repulsorlift unit, 360-degree vision'),
  'Scrubber droid': model(AEG, 63, 5, expert(1), 'Small', 10, 'Tracked', '8 14 20 8 8 6', 1000, 4, `Demolitions 4, Knowledge (chemistry) 4, Search 4, Spot 4, ${TALK}`, 'Skill Emphasis (Search)', 'PS', 'Comlink, Environmental compensator, Fire extinguisher, Internal storage, Rust inhibitor, Telescopic appendage, Tool mount'),
  '11-17 mining droid': model(AEG, 64, 5, expert(3), 'Small', 10, 'Tracked', '18 16 18 12 8 12', 3500, 11, `Climb 6, Computer Use 1, Knowledge (geography) 6, Profession (miner) 6, Search 6, Spot 6, ${TALK}`, 'Skill Emphasis (Profession [miner])', 'PS', 'Improved sensor package, Infrared vision, Tool mount, Environmental compensator, Magnetic feet, Telescopic appendage', 'Droid armor, light'),
};

export const DEGREES = {
  1: ['First degree: science and medicine', { int: 2, str: -2, cha: -2 }], 2: ['Second degree: engineering', { dex: 2, int: 2, str: -4 }], 3: ['Third degree: social services', { cha: 2, str: -2, wis: -2 }],
  4: ['Fourth degree: security and war', { dex: 2, con: 2, int: -4 }], 5: ['Fifth degree: labor', { str: 2, wis: -2, cha: -2 }],
};
export const MOVES = {
  Walking: 'Speed \u00d7\u00be past moderate obstructions, \u00d7\u00bd past heavy ones and on bad ground, \u00d7\u00bc on very bad ground.',
  Wheeled: 'No stairs. Speed \u00d7\u00bd past moderate obstructions, \u00d7\u00bc past heavy ones and on bad ground; no very bad ground.',
  Tracked: 'Speed \u00d7\u00be past moderate obstructions, \u00d7\u00bd past heavy ones and on bad ground, \u00d7\u00bc on very bad ground.',
  Hovering: 'Floats up to 10 m high. Only heavy obstructions slow it, to \u00d7\u00be.', Flying: 'No terrain slows it.', Stationary: 'Does not move.',
};

// ---------- quirks (table 15-4) ----------

const CHA = ['Bluff', 'Diplomacy', 'Disguise', 'Entertain', 'Gather Information', 'Handle Animal', 'Intimidate'];
const EQ = 'equipment';
// [name, what it does beyond the automatic bonuses, bonuses, {skill: bonus on a chosen skill, feat}]
export const QUIRKS = Object.fromEntries([
  ['Alien design', '', [['Intimidate', 4], ['Diplomacy', -4]]],
  ['Amenable', '', [['Diplomacy', 4], ['Intimidate', -4]]],
  ['Faithful', '+3 in place of +2 when helping someone with a skill.', []],
  ['Honest', 'Will DC 15 to answer a direct question with anything but the truth.', [], { skill: ['Knowledge', 4, 'computer'] }],
  ['Reliable', '', [], { feat: 'Trustworthy' }],
  ['Pompous', '', [['Diplomacy', -2]], { skill: ['Knowledge', 2] }],
  ['Self-improvement', '+4 on Computer Use to reprogram itself.', CHA.map((s) => [s, -1])],
  ['Previous job', '', [], { skill: ['Profession', 4] }],
  ['Focused', 'Can always take 10 with one skill.', [['Listen', -2], ['Spot', -2]]],
  ['Talkative', '', [['Bluff', 2], ['Diplomacy', 2], ['Gather Information', -2], ['Sense Motive', -2]]],
  ['Aggressive', '', [['melee', 1], ['ranged', 1], ['defense', -1]]],
  ['Paranoid', '', [['Listen', 2], ['Spot', 2], ['Diplomacy', -2], ['Gather Information', -2], ['Intimidate', -2]]],
  ['Inquisitive', '', [['Gather Information', 2], ['Diplomacy', -2]]],
  ['Obsessive', '\u22121 on three other skills: type those under Misc.', [], { skill: ['', 3] }],
  ['Argumentative', '', [['Bluff', 2], ['Intimidate', 2], ['Diplomacy', -2], ['Gather Information', -2]]],
  ['Resilient but slow', '', [['init', -1]], { feat: 'Toughness' }],
  ['Mechanically inclined', '', [['Computer Use', 2], ['Repair', 2], ...CHA.map((s) => [s, -2])]],
  ['Untrustworthy', '', [['Bluff', 4], ['Diplomacy', -4]]],
  ['Bad wiring', '+2 to one ability: add it to that score. Shuts down for 1d4 rounds on every natural 1.', []],
  ['Hidden persona', 'A second personality with one heroic level takes over on a cue. Keep it on a sheet of its own.', []],
].map(([name, note, bonuses, more = {}]) => [name, { note, bonuses: bonuses.map(([to, n]) => [to, n, EQ]), ...more }]));

// ---------- accessories (table 15-6): [credits, kg, note, bonuses] ----------

export const ACCESSORIES = Object.fromEntries([
  ['Comlink', 250, 0.1], ['Diagnostics package', 250, 4, '+4 Repair to find out what is wrong'], ['Electroshock probe', 400, 1, 'Touch attack, 2d6 against machines, stuns the living'], ['Environmental compensator', 100, 4, 'Unaffected by one environment'],
  ['Fire extinguisher', 50, 3, 'A cloud that hides everything, growing 2 m a round'], ['Flamethrower', 400, 7, '3d6 in a cone of 8 m, Reflex DC 15 for half, 5 uses'], ['Heuristic processor', 2000, 5, 'Can use skills untrained'], ['Internal storage', 50, 0, 'Price for each kilogram. Small 5 kg, Medium 10 kg, Large 30 kg at most'],
  ['Spring-loaded mechanism', 150, 3, 'Launches a stored item 10 m'], ['Locked access', 50, 0.5, 'Disable Device DC 25 to reach the off switch'], ['Magnetic feet', 80, 5], ['Audiorecorder', 100, 2], ['Videorecorder', 250, 5], ['Holorecorder', 400, 5],
  ['Remote receiver', 50, 1], ['Repulsorlift unit', 4000, 0, 'Price for Small to Large'], ['Restraining bolt', 5, 0.1, 'Will DC 20 to resist a droid caller or to remove it'], ['Rust inhibitor', 40, 0, '+2 Fortitude against rust'], ['Secondary battery', 400, 4, 'Runs 200 hours'], ['Self-destruct system', 500, 5],
  ['Improved sensor package', 200, 2.5, '', [['Listen', 2], ['Search', 2], ['Spot', 2]]], ['Infrared vision', 150, 1.5, 'Darkvision 30 m'], ['Low-light vision', 200, 2], ['Motion sensors', 100, 1, '', [['Spot', 2]]], ['Sonic sensors', 100, 1, '', [['Listen', 2]]],
  ['Telescopic vision', 100, 1.5, 'Spot loses 1 per 40 m'], ['360-degree vision', 200, 1, '+2 Spot against surprise'], ['Shield generator, DR 3', 5000, 10, 'Against all damage; Small or larger'], ['Shield generator, DR 6', 10000, 20, 'Against all damage; Medium or larger'], ['Shield generator, DR 9', 15000, 30, 'Against all damage; Medium or larger'],
  ['Telescopic appendage', 25, 2, 'Reaches 2 m farther'], ['Tool mount', 10, 0.2, 'Plus the tool'], ['Translator unit (DC 30)', 50, 0], ['Translator unit (DC 25)', 150, 0.5], ['Translator unit (DC 20)', 300, 1], ['Translator unit (DC 15)', 500, 2], ['Translator unit (DC 10)', 750, 4], ['Translator unit (DC 5)', 1000, 8],
  ['Vocabulator', 50, 0.5], ['Weapon mount', 30, 1, 'Plus the weapon'], ['Welding laser', 300, 1.5, '+2 Repair where it helps; 1d8 as a melee weapon'],
].map(([name, cost, weight, note = '', bonuses = []]) => [name, { cost, weight, note, bonuses: bonuses.map(([to, n]) => [to, n, EQ]) }]));
const plate = (name, type, cost, dr, dex, penalty, weight) => ({ ...ar(name, type, cost, dr, dex, penalty, [null, null], weight), book: 'Core rulebook 367' });
ARMOR.push(plate('Droid armor, light', 'Light', 1500, 3, 4, -3, 8), plate('Droid armor, medium', 'Medium', 6000, 5, 2, -5, 16), plate('Droid armor, heavy', 'Heavy', 12000, 7, 0, -7, 35));

// ---------- unarmed damage (table 15-2, extended in the Hero's Guide, page 157) ----------

export const APPENDAGES = ['Probe', 'Instrument', 'Tool', 'Claw', 'Hand'];
const REACH = ['Fine', 'Diminutive', 'Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan', 'Colossal', '+1', '+2', '+3'];
const UNARMED = ['- - - - -', '- - - 1 -', '- - 1 1d2 1', '1 1 1d2 1d4 1d2', '1 1d2 1d3 1d6 1d3', '1d2 1d4 1d6 1d8 1d6', '1d4 1d6 1d8 2d6 1d8', '1d6 1d8 2d6 2d8 2d6', '1d8 2d6 2d8 3d6 2d8', '2d6 2d8 3d6 3d8 3d6', '2d8 3d6 3d8 3d10 3d8', '3d6 3d8 3d10 4d8 3d10'].map((r) => r.split(' '));
const PROGRAMS = ['Martial Programming', 'Improved Martial Programming', 'Advanced Martial Programming'];
export function droidUnarmed(size, appendage, featNames) {
  const steps = PROGRAMS.filter((n) => featNames.includes(n)).length;
  const damage = UNARMED[REACH.indexOf(size) + steps]?.[APPENDAGES.indexOf(appendage)];
  return !damage || damage === '-' ? null : { damage, critical: ['20', '19\u201320', '18\u201320', '17\u201320'][steps] };
}

export const isDroid = (c) => c.species === 'Droid';
// Skills every droid can use without ranks.
export const CORE_SKILLS = ['Balance', 'Climb', 'Jump', 'Listen', 'Search', 'Spot'];
const hasPart = (c, name) => (c.droid?.parts || []).some((p) => p.name === name);
export const mayUseUntrained = (c, info) => !isDroid(c) || hasPart(c, 'Heuristic processor') || CORE_SKILLS.some((s) => s === info?.name || info?.parts?.includes(s));

// Bonuses from the quirk and the accessories, as [to, amount, type, from].
export function droidBonuses(c) {
  if (!isDroid(c)) return [];
  const res = [];
  const q = QUIRKS[c.droid.quirk];
  if (q) {
    for (const b of q.bonuses) res.push([...b, c.droid.quirk]);
    const skill = String(c.droid.quirkSkill || '').trim();
    if (q.skill && skill) {
      const [name, n, type = EQ] = q.skill;
      res.push([name ? `${name}:${skill.toLowerCase()}` : skill, n, type, c.droid.quirk]);
    }
  }
  for (const p of new Set(c.droid.parts.map((x) => x.name))) for (const b of ACCESSORIES[p]?.bonuses || []) res.push([...b, p]);
  return res;
}
export const quirkFeat = (c) => (isDroid(c) ? QUIRKS[c.droid.quirk]?.feat : null);
