// Factions and sympathy (Hero's Guide, pages 73 to 115).
// join: what it takes to join; need: sympathy for that; leave: what is left afterwards
const half = (n) => Math.floor(n / 2);
const none = () => 0;
const one = (n) => Math.max(0, n - 1);
const f = (page, need, join, leave, left, friends, foes) => ({ page, need, join, leave, left, friends, foes });
const VONG = 'Yuuzhan Vong';
const DEADLY = 'Leaving is a death sentence.';
export const FACTIONS = {
  'Antarian Rangers': f(76, 0, 'No special requirements', half, 'Nothing is lost when you leave to join the Jedi.', 'Jedi', `${VONG}, Confederacy of Independent Systems`),
  'Black Sun': f(79, 2, '', none, DEADLY, 'Galactic Empire', 'Corellian Security Force, Rebel Alliance (sometimes)'),
  'Bothan Spynet': f(82, 3, '', one, 'They may still call on you.', 'Rebel Alliance', VONG),
  "Bounty Hunters' Guild": f(86, 0, 'Register with the Guild or a local guild', (n) => Math.min(n, 1), '', '', VONG),
  'Confederacy of Independent Systems': f(87, 2, '', half, 'Deserters are hunted.', 'Sith', 'Jedi, Republic'),
  'Corellian Security Force': f(88, 0, 'Usually from another police force, or after working with them', half, '', 'Galactic Empire (Rebellion era)', `Black Sun, Hutt Criminal Syndicate, Shadow Wing, ${VONG}`),
  'Corporate Sector': f(91, 0, 'A credit check and no debts. The book also asks for Hutt sympathy +1, which may be a misprint', half, '', 'Galactic Empire (Rebellion era)', VONG),
  'Galactic Empire': f(94, 1, '', none, '', 'Black Sun, Corporate Sector and Corellian Security Force (Rebellion era), Sienar Fleet Systems, Sith, sometimes Mistryl Shadow Guards and Noble Houses', `Jedi, Rebel Alliance, Hutt Criminal Syndicate (sometimes), ${VONG}`),
  'Hutt Criminal Syndicate': f(97, 1, '', half, 'You have to buy your way out.', '', `Corellian Security Force, Galactic Empire and Rebel Alliance (sometimes), ${VONG}`),
  Jedi: f(114, 0, 'Only for those who use the Force', none, '', 'Antarian Rangers, Republic, Rebel Alliance', `Confederacy of Independent Systems, Galactic Empire, Sith, Peace Brigade, ${VONG}`),
  'Mistryl Shadow Guards': f(100, 0, 'Women only, normally from Emberlene', none, 'The Eleven Elders let nobody quit.', 'Galactic Empire (sometimes)', VONG),
  'Noble Houses': f(104, 0, 'Being granted a title', half, 'Leaving on bad terms loses all of it.', 'Galactic Empire (sometimes), otherwise depends on the house', `${VONG}, otherwise depends on the house`),
  'Peace Brigade': f(106, 0, 'A short screening', none, '', VONG, 'Jedi'),
  'Rebel Alliance': f(108, 2, '', one, 'Joining the Empire loses all of it.', 'Jedi', `Galactic Empire, Sith, Black Sun and Hutt Criminal Syndicate (sometimes), ${VONG}`),
  Republic: f(114, 0, 'No special requirements', one, 'Half is left if you go over to an enemy.', 'Jedi', `Confederacy of Independent Systems, ${VONG}`),
  'Shadow Wing': f(177, 0, 'See the book', half, 'The book does not say what leaving costs; half is a guess.', '', 'Corellian Security Force'),
  'Sienar Fleet Systems': f(110, 1, '', one, '', 'Galactic Empire', VONG),
  Sith: f(114, 1, 'Only for tainted or dark Force-users', none, '', 'Galactic Empire', 'Jedi, Rebel Alliance'),
  [VONG]: f(114, 1, '', none, DEADLY, 'Peace Brigade', 'All other factions'),
};
export const MOST = 5;
const cap = (n) => Math.max(0, Math.min(MOST, Number(n) || 0));

// Joining gives 1 point there and costs 1 everywhere else. Only one faction at a time.
export function join(list, i) {
  return list.map((r, j) => ({ ...r, joined: j === i, sympathy: cap(cap(r.sympathy) + (j === i ? 1 : -1)) }));
}
export function leave(list, i) {
  return list.map((r, j) => (j === i ? { ...r, joined: false, sympathy: (FACTIONS[r.name]?.leave || half)(cap(r.sympathy)) } : r));
}
// After gaining a level: 1d20 + sympathy for each faction but the highest, or it drops by 1.
export function neglect(list) {
  const live = list.filter((r) => cap(r.sympathy) > 0).sort((a, b) => b.sympathy - a.sympathy);
  if (live.length < 2) return null;
  const top = cap(live[0].sympathy);
  return { dc: top >= 5 ? 15 : top >= 3 ? 10 : 5, top: live[0].name, roll: live.slice(1).map((r) => r.name) };
}
