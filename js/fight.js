// One round of attacks with the options of chapter eight added in.
import { SIGHTS, modOf } from './armory.js';
import { num, signed, attackSequence, addDamage, SIZES } from './rules.js';

// Table 8-3: [main hand, off hand]
export function twoWeaponPenalty(light, ambidexterity, twoWeapon) {
  return [-6 + (light ? 2 : 0) + (twoWeapon ? 2 : 0), -10 + (light ? 2 : 0) + (ambidexterity ? 4 : 0) + (twoWeapon ? 2 : 0)];
}

export const newFight = () => ({ weapon: 0, other: '', stance: '', shots: '', distance: '', expertise: '', power: '', flanking: false, higher: false, prone: false, dodge: false, aimed: false, kneel: false, support: '', pull: false });

// f is what newFight() returns with the choices filled in. Returns {lines: [{name, text, damage}], defense, why, defenseWhy, notes}.
export function attackRound(c, out, f) {
  const row = c.weapons[f.weapon];
  const w = out.weapons[f.weapon];
  if (!row || !w?.kind) return null;
  const has = (name) => out.feats.some((x) => x.name === name);
  const why = [];
  const defenseWhy = [];
  const notes = [];
  const plus = (list, n, from) => { if (n) list.push(`${signed(n)} ${from}`); return n; };
  const mine = SIZES[c.size] ?? 0;
  const melee = w.kind === 'melee';
  const typed = String(row.attack || '').replace(/\u2212/g, '-').match(/^\s*([+-]?\d+)/);
  let all = 0; // applies to every attack
  let defense = 0;
  let extra = 0; // attacks added at the best bonus
  let damage = 0;
  let single = false;
  let first = 0; // applies to the first attack only

  if (f.stance === 'defensive') { all += plus(why, -4, 'fighting defensively'); defense += plus(defenseWhy, 2, 'fighting defensively'); }
  if (f.stance === 'total') { defense += plus(defenseWhy, 4, 'total defense'); notes.push('Total defense takes the place of your attack.'); }
  if (f.stance === 'charge') {
    all += plus(why, 2, 'charge'); defense += plus(defenseWhy, -2, 'charge'); single = true;
    notes.push('A charge allows only one attack, after at least 4 m in a straight line.');
    if (c.fatigued) notes.push('You cannot charge while fatigued.');
    if (!melee) notes.push('A charge is meant for a melee attack.');
  }

  // Hero's Guide, pages 133 to 134.
  const suppress = f.stance === 'suppress';
  if (suppress) {
    if (melee) notes.push('Suppression fire needs a ranged weapon.');
    else if (!w.info?.fire) notes.push('Suppression fire needs a weapon with multifire or autofire.');
    single = true;
    notes.push('A full-round action that provokes. Roll against Defense 10 for an area of 4 m by 4 m. On a hit you threaten that area: you get attacks of opportunity there, also against anyone who attacks from it, and they take \u22121 on attacks.');
  }
  if (f.aimed) {
    if (w.kind !== 'ranged') notes.push('You can only aim a ranged weapon that is not thrown.');
    else { single = true; notes.push('After a full round of aiming and a ranged touch attack that hits, the target loses its Dexterity bonus against this one attack, unless it moved more than 2 m or has uncanny dodge. While aiming you lose your own Dexterity and dodge bonuses.'); }
  }
  if (melee && f.pull) { all += plus(why, -4, 'pulling the blow'); notes.push('Choose: damage to vitality only, or half damage.'); }

  if (f.shots === 'rapid') {
    all += plus(why, -2 + modOf(row, 'rapid'), 'Rapid Shot'); extra += 1;
    if (!has('Rapid Shot')) notes.push('Rapid Shot is not among your feats.');
    if (melee) notes.push('Rapid Shot needs a ranged weapon.');
  }
  if (f.shots === 'multi' || f.shots === 'auto') {
    const auto = f.shots === 'auto';
    const eased = has('Multishot') ? 2 : 0;
    all += plus(why, (auto ? -6 : -4) + eased + modOf(row, 'multifire'), `${auto ? 'autofire' : 'multifire'}${eased ? ' with Multishot' : ''}`);
    extra += auto ? 2 : 1;
    if (!(w.info?.fire || '').includes(auto ? 'A' : 'M')) notes.push(`The book does not list ${auto ? 'autofire' : 'multifire'} for this weapon.`);
  }

  if (melee) {
    if (f.flanking) all += plus(why, has('Dual Strike') ? 4 : 2, has('Dual Strike') ? 'flanking with Dual Strike' : 'flanking');
    if (f.higher) all += plus(why, 1, 'higher ground');
    if (f.prone) all += plus(why, -4, 'you are prone');
    if (has('Power Attack')) {
      const n = Math.min(Math.max(0, num(f.power)), out.bab);
      if (n) { all += plus(why, -n, 'Power Attack'); damage += n; }
    }
  } else if (f.distance !== '') {
    const metres = Math.max(0, num(f.distance));
    const step = parseFloat(String(w.range).replace(',', '.')) * (has('Far Shot') ? (w.kind === 'thrown' ? 2 : 1.5) : 1);
    if (step > 0) {
      const zoom = Number(row.sight) || 1;
      const steps = Math.max(0, Math.floor(metres / zoom / step) - (row.sight === 'ranging' ? 2 : 0));
      const max = w.kind === 'thrown' ? 5 : 10;
      if (metres > step * max) notes.push(`Out of range: this weapon reaches ${step * max} m.`);
      // Lying down, kneeling and a support take away part of the range penalty after aiming.
      const lost = -(w.info?.fall || -2) * steps;
      const steady = f.aimed && w.kind === 'ranged' && w.info?.group !== 'primitive weapons' ? (f.prone ? 2 : f.kneel ? 1 : 0) + ({ improvised: 1, fixed: 2 }[f.support] || 0) : 0;
      all += plus(why, -Math.max(0, lost - steady), `range (${metres} m)${steady && lost ? ', steadied' : ''}`);
      if (zoom > 1) { notes.push(`${SIGHTS[row.sight][0]}: ${SIGHTS[row.sight][3]}`); }
    }
    if (row.sight === 'imager' && w.info?.group === 'blaster rifles' && metres <= 50) { first += 1; notes.push('Target imager: +1 on the first shot, counted in the first number.'); }
    if (metres <= 10 && has('Point Blank Shot')) { all += plus(why, 1, 'Point Blank Shot'); damage += 1; }
  }
  if (has('Combat Expertise') && num(f.expertise) > 0) {
    const n = Math.min(num(f.expertise), has('Superior Expertise') ? Infinity : 5, out.bab);
    all += plus(why, -n, 'Combat Expertise'); defense += plus(defenseWhy, n, 'Combat Expertise');
  }

  const two = f.other !== '' && !single;
  const otherIndex = f.other === 'double' ? f.weapon : Number(f.other);
  const second = two ? out.weapons[otherIndex] : null;
  let hands = [0, 0];
  if (second) {
    const size = c.weapons[otherIndex].size;
    const light = f.other === 'double' || second.info?.name === 'Unarmed strike' || (size in SIZES && SIZES[size] > mine);
    hands = twoWeaponPenalty(light, has('Ambidexterity'), has('Two-Weapon Fighting'));
    plus(why, hands[0], 'two weapons');
  }

  const sabers = [w, second].some((x) => x?.info?.saber);
  if (sabers) for (const n of ['Lightsaber Defense', 'Knight Defense', 'Master Defense']) if (has(n)) defense += plus(defenseWhy, 2, n);
  if ([w, second].some((x) => x?.info?.name === 'Sith sword')) for (const n of ['Sith Sword Defense', 'Sith Sword Expert Defense', 'Sith Sword Mastery']) if (has(n)) defense += plus(defenseWhy, 2, n);
  if (f.dodge && has('Dodge')) defense += plus(defenseWhy, 1, 'Dodge, against one opponent');

  if (second && melee && second.kind === 'melee' && has('Off-Hand Parry')) defense += plus(defenseWhy, 2, 'Off-Hand Parry, against one opponent');
  const half = (text, i) => (f.other === 'double' ? text.split('/')[i] || text : text);
  const withDamage = (text) => (damage && text ? addDamage(text, damage) : text);
  const lines = [];
  if (f.stance !== 'total') {
    const best = (typed ? Number(typed[1]) : w.attack) + all + hands[0];
    const normal = single ? signed(best) : attackSequence(best, out.bab);
    const shots = [...Array(single ? 0 : extra).fill(signed(best)), ...normal.split('/')];
    if (first) shots[0] = signed(best + first);
    lines.push({ name: row.name || 'Weapon', text: shots.join('/'), damage: withDamage(half(w.damage, 0)) });
    if (second) {
      const base = f.other === 'double' ? (typed ? Number(typed[1]) : w.attack) : second.attack;
      if (base === null) notes.push('Set "Used as" on the second weapon first.');
      else {
        const total = base + all + hands[1];
        const own = f.other === 'double' ? w : second;
        lines.push({ name: `${c.weapons[otherIndex].name || 'Weapon'}, off hand`, text: [signed(total), ...(has('Improved Two-Weapon Fighting') ? [signed(total - 5)] : [])].join('/'), damage: withDamage(half(own.offDamage || own.damage, 1)) });
      }
    }
  }
  return { lines, defense: out.defense + defense, why: why.join(', '), defenseWhy: defenseWhy.join(', '), notes };
}
