// Feats from the extra books: what they need, what they add, and what they do in our own words.

const all = {};
const FS = 'Force-Sensitive';
const apt = (...skills) => skills.map((s) => [s, 2, 'aptitude']);
// options: force (a Force feat), droid (droids only), bonuses, detail (a bonus on the skill named in the detail box),
// pick (what the detail box holds), repeat (taking it again adds up)
const add = (book, page, list) => {
  for (const [name, needs, note, options = {}] of list) all[name] = { book: `${book} ${page}`, needs, note, ...options };
};
const F = { force: true };
const HERO = "Hero's Guide";

add(HERO, 38, [
  ['Agile Riposte', { dex: 13, feats: ['Dodge'] }, 'When your Dodge opponent misses you in melee, make an attack of opportunity, once a round.'],
]);
add(HERO, 39, [
  ["Aristocrat's Honor", { classes: { Noble: 1 } }, '+1 Reputation, +2 with other nobles. Lost if you break your word to a noble. 1st level or first noble level only.', { bonuses: [['rep', 1, '']] }],
  ['Armor Familiarity', {}, 'With one kind of armor: 1 less check penalty and 1 more maximum Dexterity bonus.', { pick: 'armor' }],
  ['Artistic', {}, '+2 on Entertain and on one artistic Craft skill, named in the detail box. 1st level only.', { bonuses: apt('Entertain'), detail: ['Craft'] }],
  ['Blasterslinger', { dex: 13, feats: ['Quick Draw', 'Weapon Group Proficiency (blaster pistols)'] }, 'With the highest initiative you get a surprise action to fire a blaster pistol.'],
  ['Card Shark', {}, '', { bonuses: apt('Gamble', 'Sleight of Hand') }],
  ['Climate Specialization', { classes: { Fringer: 5 } }, '+2 on Survival, Hide and Search in one climate.'],
  ['Combat Veteran', { wis: 13, proficiencies: 3 }, 'Take 10 on one chosen skill even under stress.', { pick: 'skills' }],
  ["Consular's Guidance", { classes: { 'Jedi Consular': 5 } }, 'Aid another gives 2 more, outside combat.'],
]);
add(HERO, 40, [
  ['Contact', { classes: { Noble: 5 } }, 'You gain a contact.'],
  ['Cosmopolitan', {}, '+2 on one skill that is not a class skill, and it becomes a class skill for good.', { pick: 'skills', detail: [''] }],
  ['Cybernetic Surgery', { skills: { 'Treat Injury': 8 }, feats: ['Surgery'] }, 'You can install cybernetics with Treat Injury.'],
  ['Dark Power', {}, '', { ...F, bonuses: apt('Drain Energy', 'Force Lightning') }],
  ['Defensive Throw', { dex: 13, feats: ['Combat Reflexes', 'Dodge', 'Improved Martial Arts', 'Improved Trip'] }, 'When your Dodge opponent misses you in melee, try to trip them at once as an attack of opportunity.'],
  ['Diplomatic Immunity', {}, 'In the territory of one government, a Diplomacy check, DC 15 or higher by severity, avoids legal punishment.'],
]);
add(HERO, 41, [
  ['Dual Strike', { bab: 3, feats: ['Combat Reflexes'] }, 'Flanking gives +4 in place of +2.'],
  ['Extended Rage', { any: ['Rage'] }, 'Your rage lasts 5 rounds longer, and so does the fatigue after it.', { repeat: true }],
  ['Extra Lucky', { ability: 'Lucky' }, 'One more use of Lucky a day.'],
  ["Guardian's Guidance", { classes: { 'Jedi Guardian': 5 } }, 'Aid another in combat gives +4 in place of +2.'],
  ['Gun Crew Chief', { ability: 'Inspire confidence' }, 'Inspired gunners roll one more damage die with starship weapons.'],
  ['Impersonator', {}, '', { bonuses: apt('Disguise', 'Forgery') }],
  ['Improved Effort', { classes: { Scout: 5 } }, 'Extreme effort no longer makes you fatigued.'],
  ['Improved Feint', { int: 13, feats: ['Combat Expertise'] }, 'Feint in combat as a move action, with +2 on the Bluff check.'],
]);
add(HERO, 42, [
  ['Improved Grapple', { dex: 13, feats: ['Improved Martial Arts'] }, 'No attack of opportunity when you start a grapple, and +4 on grapple checks.'],
  ['Improved Overrun', { str: 13, feats: ['Power Attack'] }, 'Targets cannot step aside when you overrun them, and +4 on the Strength check.'],
  ['Improvisational Fighting', { dex: 15, feats: ['Martial Arts'] }, 'No −4 penalty with improvised weapons.'],
  ['Inventor', { ability: 'Tech specialty' }, 'Mastercraft items cost you a third of the price in XP in place of half. For mastercrafters.'],
  ['Kinetic Combat', { int: 15, skills: { 'Move Object': 12 } }, 'Full-round action: fight with a melee weapon up to 10 m away. One attack at 12 ranks of Move Object, one more per 3 ranks.', F],
]);
add(HERO, 43, [
  ['Kinetic Might', {}, '', { ...F, bonuses: apt('Force Strike', 'Move Object') }],
  ['Kit-Bashing', { int: 15, skills: { Repair: 8 } }, 'Build a crude, short-lived device from scavenged parts with a Repair check.'],
  ['Lesser Blindsight', { wis: 15, bab: 4, feats: ['Blind-Fight'] }, 'Sense opponents within 2 m, whatever the light.'],
  ['Lithe', {}, '', { bonuses: apt('Balance', 'Escape Artist') }],
  ['Merchant Trader', {}, '+2 on Appraise and on one Craft skill, named in the detail box. 1st level only.', { bonuses: apt('Appraise'), detail: ['Craft'] }],
]);
add(HERO, 44, [
  ['Mounted Combat', { skills: { Ride: 1 } }, 'Once a round, a Ride check higher than the attack roll saves your mount from a hit.'],
  ['Off-Hand Parry', { dex: 13, bab: 3, feats: ['Ambidexterity', 'Two-Weapon Fighting'] }, 'With two melee weapons: +2 Defense against one melee opponent.'],
  ['Peacemaker', {}, '', { ...F, bonuses: apt('Diplomacy', 'Friendship') }],
  ['Perfect Memory', { int: 15 }, 'Intelligence check at +4 to recall facts: DC 10 common to DC 30 forgotten.'],
  ['Political Pull', { classes: { Noble: 6 } }, '+2 on favor checks, and on resource access with politicians.'],
  ['Powerful Presence', {}, '', { ...F, bonuses: apt('Intimidate', 'Telepathy') }],
]);
add(HERO, 45, [
  ['Primal Sympathy', {}, '', { ...F, bonuses: apt('Empathy', 'Handle Animal') }],
  ['Ranged Disarm', { dex: 13, bab: 10, feats: ['Point Blank Shot', 'Precise Shot'] }, 'Disarm with one ranged weapon within 10 m, at −4.', { pick: 'weapons' }],
  ['Redirect Attack', { dex: 13, feats: ['Dodge'] }, 'Once a round, a melee attack your Dodge opponent missed you with goes to someone beside you.'],
  ['Resist Poison', {}, '+4 on Fortitude saves against poison.'],
  ['Ride-By Attack', { skills: { Ride: 1 }, feats: ['Mounted Combat'] }, 'When you charge on a mount, move on after the attack.'],
  ['Rogue Heritage', {}, '+1 on Bluff, Gamble and Intimidate with people your reputation affects. 1st level only.'],
  ['Self-Sufficient', {}, '', { bonuses: apt('Survival', 'Treat Injury') }],
  ['Shadow', {}, '', { bonuses: apt('Hide', 'Spot') }],
  ['Shady Merchant', {}, 'You know a fence who pays 30% of the value of stolen goods, up to 70% with Diplomacy.'],
]);
add(HERO, 46, [
  ['Skeptical', { wis: 13 }, '', { bonuses: apt('Gather Information', 'Sense Motive') }],
  ['Spellcaster', { feats: [FS] }, 'Force skills and feats cost 1 vitality less but take a full-round action. Not for Jedi; before your first Force adept level.'],
  ['Spirited Charge', { skills: { Ride: 1 }, feats: ['Mounted Combat', 'Ride-By Attack'] }, 'Double damage on a mounted charge, triple with a spear or polearm.'],
  ['Street Smart', {}, '+2 on Bluff and Gather Information. 1st level only.', { bonuses: apt('Bluff', 'Gather Information') }],
  ['Stunning Strike', { dex: 13, wis: 13, bab: 8, feats: ['Improved Martial Arts'] }, 'An unarmed hit can stun for 1 round: Fortitude DC 10 + half your level + Wisdom modifier. Once a day per four levels.'],
  ['Superior Expertise', { int: 13, bab: 6, feats: ['Combat Expertise'] }, 'Combat Expertise may go beyond 5, up to your base attack bonus.'],
]);
add(HERO, 47, [
  ['Surefooted', { dex: 13 }, 'Bad ground slows you a quarter less.'],
  ['Technical Wizard', {}, '+2 on Repair and on Knowledge of physics, engineering or technology, named in the detail box.', { bonuses: apt('Repair'), detail: ['Knowledge'] }],
  ['Trade Route Familiarity', { skills: { Astrogate: 3 } }, '+4 on Astrogate along a known trade route.'],
  ['Unbalance Opponent', { bab: 6, feats: ['Defensive Martial Arts'] }, 'One opponent of about your size adds no Strength bonus to attacks on you.'],
  ['Up the Walls', { wis: 13, feats: [FS, 'Control', 'Burst of Speed'] }, 'Run along a wall for part of a move, starting and ending on the floor.', F],
  ['Weapon Specialization', { classes: { Soldier: 5 }, proficient: true, sameDetail: 'Weapon Focus' }, '+2 damage with one weapon you have Weapon Focus in.', { pick: 'weapons' }],
  ['Worldwise', {}, '+2 on Knowledge (world lore), and Intelligence checks to use a few phrases of an unknown language.', { bonuses: apt('Knowledge:world lore') }],
]);

const MA = 'Martial Arts', IMA = 'Improved Martial Arts', AMA = 'Advanced Martial Arts';
const style = (page, name, extra, base, expert, master, notes, last = {}) => add(HERO, page, [
  [name, { feats: [MA], ...extra }, notes[0]],
  [`${name} Expertise`, { ...expert, ...extra, feats: [MA, ...(expert.feats || [IMA]), name] }, notes[1]],
  [`${name} Mastery`, { ...extra, feats: [MA, IMA, AMA, ...(master || []), name, `${name} Expertise`] }, notes[2], last],
]);
style(48, 'Echani', {}, {}, { bab: 9 }, [], ['Critical range 1 wider in melee against a prone target; not with Improved Critical.', 'Full-round action: a finishing blow on someone you have pinned.', '+4 to confirm an unarmed critical hit.']);
style(48, "K'tara", {}, {}, { feats: [] }, [], ['An unarmed hit on a flat-footed target silences them for 2d4 rounds; Fortitude DC 15 halves it.', 'Larger weapons do not help against your unarmed disarm.', 'An unarmed hit can daze for 3 rounds: Fortitude DC 10 + your level. Once a day per level.']);
style(49, "K'thri", {}, {}, {}, [], ['Unarmed and without armor: one extra attack in a full attack, all at −2.', '+2 damage on your next unarmed attack after a hit in the same round.', 'A second extra attack at −5.']);
style(49, 'Stava', {}, {}, {}, [], ['One more attack, at −5, when you charge unarmed.', 'Double your Strength bonus to damage on an unarmed charge.', 'Full-round action: one unarmed attack with maximum damage, +2 per 5 points of base attack.']);
style(50, 'Teras Kasi', {}, {}, { feats: [IMA, 'Defensive Martial Arts'] }, ['Defensive Martial Arts'], ["Once a day, ignore the target's damage reduction for a round of unarmed attacks.", 'Ready an action to stop a melee weapon with bare hands: Reflex DC 20.', 'One more damage die on unarmed attacks, already added.']);
style(50, 'Wrruushi', { species: ['Wookiee'] }, {}, {}, [], ['Full attack: one unarmed attack with one and a half times your Strength bonus.', 'Full attack: an unarmed hit by 10 or more that wounds can knock out for 1d6 rounds.', 'Once a day, a wounding unarmed hit can kill: Fortitude DC 10 + half your level.']);

const SABER = 'Exotic Weapon Proficiency (lightsaber)';
const form = (page, name, needs, note, options = {}) => add(page < 100 ? HERO : `${HERO} web enhancement`, page < 100 ? page : page - 180, [[`${name} Mastery`, { ...needs, feats: [...(needs.free ? [] : [FS]), ...needs.feats] }, note, { ...F, form: true, ...options }]]);
form(53, 'Form I', { jedi: 7, feats: ['Control', 'Attuned'] }, 'With a lightsaber: +4 when disarming or being disarmed.');
form(53, 'Form II', { dex: 15, jedi: 11, feats: ['Control', 'Burst of Speed', 'Weapon Finesse (lightsaber)'] }, '+3 Defense against lightsabers.');
form(53, 'Form III', { jedi: 7, feats: ['Control', 'Lightsaber Defense', 'Dodge'] }, '+1 when deflecting blaster fire, for defense and attack.');
form(53, 'Form IV', { jedi: 7, feats: ['Combat Reflexes', 'Control', 'Weapon Focus (lightsaber)'] }, 'Lightsaber damage adds one and a half times Dexterity in place of Strength, twice with two hands.');
form(53, 'Form V', { jedi: 7, feats: ['Control', 'Lightsaber Defense', 'Weapon Focus (lightsaber)'] }, '+1 to deflect attacks, even against shots that miss you by up to 10.');
form(53, 'Form VI', { jedi: 7, feats: ['Sense', 'Link', 'Combat Expertise'] }, 'Use Diplomacy, Intimidate or Sense Motive as a move action in a lightsaber fight.');
form(53, 'Form VII', { dex: 13, jedi: 7, free: true, feats: ['Combat Reflexes', 'Dodge', 'Mobility', 'Improved Critical (lightsaber)'] }, '+2 to confirm a critical hit with a lightsaber.');
form(182, 'Sokan', { bab: 8, free: true, feats: ['Dodge', 'Mobility', 'Spring Attack', SABER] }, 'Move through a threatened area without an attack of opportunity, once a day per five Jedi levels.');
form(182, 'Shien', { bab: 8, free: true, feats: ['Power Attack', 'Cleave', 'Great Cleave', SABER] }, 'One more attack of opportunity a round with a lightsaber.');
form(183, 'Niman', { bab: 8, free: true, feats: ['Ambidexterity', 'Two-Weapon Fighting', 'Improved Two-Weapon Fighting', SABER] }, 'With two lightsabers, the off-hand one counts as a light weapon.');

const faction = (page, name, sympathy, needs, note, options) => add(HERO, page, [[name, { ...needs, ...(sympathy ? { sympathy } : {}) }, note, options]]);
faction(77, 'Field Guide', null, { wis: 13, joined: 'Antarian Rangers' }, 'Trailblazing for a large group costs only −2 per ten more people.');
faction(77, 'Jedi Petitioner', ['Antarian Rangers', 5], {}, 'Get an audience with the Jedi Council within a few days.');
faction(80, 'Underworld Connections', null, { joined: 'Black Sun' }, 'Favor checks to have crimes arranged without being involved.');
faction(84, 'False Identity', null, { skills: { Bluff: 5 }, feats: ['Low Profile'], joined: 'Bothan Spynet' }, 'A complete second identity with its own sympathy ratings.');
faction(84, 'Information Debt', ['Bothan Spynet', 1], {}, 'Ask the Spynet for information: 1d20 + sympathy + favor bonus. Success costs 1 sympathy.');
faction(87, 'Contract Hunter', ["Bounty Hunters' Guild", 1], {}, 'Gather Information DC 15 finds a contract the public does not see.');
faction(88, 'Favored Customer', ['Confederacy of Independent Systems', 2], {}, 'Pay 80% with Confederacy businesses.');
faction(90, 'Criminal Investigation', null, { cha: 13, joined: 'Corellian Security Force' }, '+1 on Bluff, Gather Information, Listen and Spot when investigating a crime.');
faction(93, 'Corporate Credit Line', ['Corporate Sector', 1], {}, 'Buy Corporate goods on credit up to sympathy × 10,000; pay back 125%.');
faction(93, 'Premier Credit Line', null, { feats: ['Corporate Credit Line'], joined: 'Corporate Sector' }, 'Pay back only 100% of your Corporate credit.');
faction(96, 'Flight Academy Training', null, { skills: { Pilot: 6 }, feats: ['Starship Operation'], joined: 'Galactic Empire' }, 'Every pilot in your starfighter wing gets +1 on stunts, up to +4.');
faction(96, 'Imperial Command Training', null, { joined: 'Galactic Empire' }, 'Take 10 on the Diplomacy check of the officer leadership ability.');
faction(98, 'Hutt Favor', ['Hutt Criminal Syndicate', 1], {}, 'Ask a Hutt for a favor: 1d20 + sympathy + favor bonus. Success costs 1 sympathy.');
faction(98, 'Piece of the Action', ['Hutt Criminal Syndicate', 4], { cha: 15 }, '250 credits × level × sympathy after each successful mission for the Hutts.');
faction(102, 'Heart of Vengeance', ['Mistryl Shadow Guards', 5], {}, 'Once a day at 0 vitality, Will DC 15: 2d8 vitality for as many rounds as your level, then fatigue.');
faction(105, 'Untouchable', ['Noble Houses', 5], {}, 'Double your Reputation bonus with police and officials.');
faction(107, 'Biotech Familiarity', ['Peace Brigade', 3], {}, '+2 on saves and +4 on checks when using Yuuzhan Vong biotechnology.');
faction(107, 'Jedi Hunter', null, { bab: 8, skills: { 'Knowledge:jedi': 4 }, feats: ['Track'] }, '+2 Survival to track Jedi and +1 on attacks against them.');
faction(109, 'Rebel Training', null, { wis: 13, joined: 'Rebel Alliance' }, 'Once a day, add half your Rebel sympathy to one check or attack, even after the roll.');
faction(112, 'Sienar Service Contract', ['Sienar Fleet Systems', 2], {}, 'Ship repairs cost 10% less, 25% on a Sienar ship.');
faction(112, 'Starship Power Override', null, { int: 15, feats: ['Starship Operation'] }, 'With 8 ranks in starship Craft skills: push speed, shields or weapons without rerouting power, at +10 DC.');
add(`${HERO} web`, 'enhancement', [['Nest Egg', { sympathy: ['Shadow Wing', 3] }, 'Instant access to 10,000 credits.']]);
add(HERO, 142, [
  ['Enhanced Danger Sense', { feats: [FS, 'Sense'] }, '+2 initiative when the Force warns you of an ambush.', F],
  ['Weather Sense', { feats: [FS, 'Sense'] }, 'Wisdom DC 15 predicts the weather for a day; +4 Survival about weather.', F],
]);
add(HERO, 145, [['Body Adjustment', { feats: [FS, 'Control'] }, '2 vitality an hour: +2 Fortitude against heat and cold. Or 2 a round: your touch burns for 1d3.', F]]);
add(HERO, 148, [
  ['Force Shield', { force: 2, feats: [FS, 'Alter'] }, 'Attack action: DR up to half your Force levels for 1 vitality a round per point.', F],
  ['Recover Weapon', { skills: { 'Move Object': 4 }, feats: [FS, 'Alter'] }, '2 vitality: a thrown weapon that missed returns to your hand.', { ...F, pick: 'weapons' }],
]);
add(`${HERO} web enhancement`, 4, [['Doppelganger', { feats: [FS, 'Alter', 'Control'] }, 'Make an illusion of yourself that acts on its own, and see through its eyes.', F]]);

const POTJ = 'Power of the Jedi';
add(POTJ, 16, [
  ['Battle Meditation', { wis: 13, maxDsp: 2, feats: [FS, 'Alter'] }, 'Full-round action: allies within 10 m get +1 on attacks and on saves against the dark side. 2 vitality, +1 per extra person.', F],
  ['Beast Language', { cha: 11, skills: { 'Handle Animal': 4 }, feats: [FS, 'Sense'] }, 'Talk with one kind of creature for an hour. 2 vitality.', F],
  ['Cure Disease', { maxDsp: 1, feats: [FS, 'Alter', 'Control'] }, 'An hour and 5 vitality: Heal Another or Heal Self against the save DC + 10 ends a disease.', F],
  ['Cure Poison', { maxDsp: 1, feats: [FS, 'Alter', 'Control'] }, 'An hour and 5 vitality: Heal Another or Heal Self against the save DC + 10 ends a poison.', F],
  ['Force Dodge', { force: 7, feats: [FS, 'Control', 'Starship Operation'] }, '+2 Defense for the starship you pilot.', F],
  ['Force Pilot', { feats: [FS, 'Alter'] }, 'A Force Point on Pilot or starship combat adds 2d6 more.', F],
  ['Guiding Spirit', { maxDsp: 4, feats: [FS, 'Sense'] }, 'The spirit of a Jedi you knew advises you; call it once a day for a Force Point.', F],
]);
add(POTJ, 17, [
  ['Morichro', { wis: 15, force: 9, maxDsp: 2, skills: { 'Heal Another': 9, 'Heal Self': 9 }, feats: [FS, 'Alter', 'Control'] }, 'Forbidden: 16 vitality, a target within 10 m saves or falls into a trance, or worse. On yourself, months of suspended life.', F],
  ['Psychometry', { wis: 15, feats: [FS] }, 'Full-round action, Sense Motive DC 10 to 25: relive events through an object. Normally only for Kiffar.', F],
]);
add('The New Jedi Order', 51, [['Absorb Energy', { force: 6, feats: [FS, 'Control', 'Dissipate Energy'] }, 'After Dissipate Energy, a second save gives 1 temporary vitality per 2 points of damage.', F]]);
const CORE_W = 'Coruscant and the Core Worlds';
add(CORE_W, 46, [['Nature Affinity', { wis: 15, feats: [FS, 'Sense'] }, 'Meditate a minute, Wisdom DC 10: sense the life within 200 m.', F]]);
add(CORE_W, 93, [
  ['Bureaucratic Flair', {}, '', { bonuses: apt('Diplomacy', 'Knowledge:bureaucracy') }],
  ['High Culture', {}, '', { bonuses: apt('Entertain', 'Tumble') }],
  ['Living History', {}, '', { bonuses: apt('Knowledge') }],
]);
add(CORE_W, 117, [['Brachiation', { str: 13, skills: { Climb: 6, Jump: 6 } }, 'Swing through trees at normal speed with free hands.']]);

const UAA = 'Ultimate Alien Anthology';
add(UAA, 219, [
  ['Chitinous', { con: 13 }, 'For species with natural damage reduction: 1 more DR.', { repeat: true }],
  ['Improved Darkvision', {}, 'For species with darkvision: twice as far, and +2 Search and Spot in total darkness.'],
  ['Improved Flight', {}, 'For flyers: one better class of maneuverability.'],
  ['Flyby Attack', {}, 'For flyers: attack at any point of a move.'],
  ['Improved Flyby Attack', { dex: 13, feats: ['Flyby Attack'] }, 'No attack of opportunity on a flyby attack.'],
  ['Improved Low-Light Vision', {}, 'For species with low-light vision: three times as far as a Human, and +2 Search and Spot in low light.'],
  ['Know Enemy', { skills: { 'Knowledge:alien': 6 } }, 'Against one species: +2 Bluff and Sense Motive, +1 on attacks and damage.'],
  ['Multidexterity', { dex: 15 }, 'With more than two arms: no −4 penalty with off hands.'],
  ['Multiattack', {}, 'With three natural weapons: the secondary ones attack at −2 in place of −5.'],
]);
add(UAA, 220, [
  ['Multiweapon Fighting', {}, 'With more than two arms: 2 less penalty with several weapons.'],
  ['Razorbite', { bab: 3 }, '+2 damage with your bite.'],
  ['Razorclaws', { bab: 3 }, '+1 damage with your claws.'],
  ['Thick Hide', { con: 13 }, 'For species with natural armor: +1 Defense.', { bonuses: [['defense', 1, '']], repeat: true }],
  ['Trample', { skills: { Ride: 4 } }, 'Targets cannot avoid your mounted overrun, and your mount attacks those knocked down.'],
]);
const SHIPS = 'Starships of the Galaxy';
add(SHIPS, 33, [
  ['Gunner', {}, 'No −4 penalty with starship weapons, or when firing past an ally.'],
  ['Expert Gunner', { bab: 9, feats: ['Gunner'] }, 'No range penalty at short and medium range with starship weapons.'],
  ['Maneuver Expertise', { skills: { Pilot: 6 }, feats: ['Starship Operation'] }, '+5 Pilot for one starship maneuver.'],
  ['Pinpoint Accuracy', { bab: 6 }, 'Trade attack bonus for the same amount of starship weapon damage at point blank range.'],
  ['Rapid Gunner', {}, 'One maneuver before a full attack with a ship you are familiar with.'],
  ['Starship Point Blank Shot', {}, '+1 on attacks and damage at point blank range with one class of ship.'],
]);
const D = { droid: true };
add(HERO, 155, [
  ['Martial Programming', {}, 'Unarmed damage as one size larger, critical 19–20.', D],
  ['Improved Martial Programming', { bab: 4, feats: ['Martial Programming'] }, 'Unarmed damage as two sizes larger, critical 18–20.', D],
  ['Advanced Martial Programming', { bab: 8, feats: ['Martial Programming', 'Improved Martial Programming'] }, 'Unarmed damage as three sizes larger, critical 17–20.', D],
  ['Defensive Martial Programming', { feats: ['Martial Programming'] }, '+2 Defense against melee attacks.', D],
  ['Chassis Compatibility', { int: 15 }, 'Moving your programming to another body is 10 easier.', D],
  ['Finely Tuned', {}, '+1 on as many class skills as your Intelligence modifier, while you have no cross-class ranks.', D],
  ['Persistent Personality', { feats: ['Iron Will'] }, 'After a memory wipe, a daily Charisma check wins back a lost level.', D],
]);

export const EXTRA_FEATS = all;
