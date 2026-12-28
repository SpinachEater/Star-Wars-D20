// Damage, rest and what state the character is in (chapter eight).
import { num, calculate } from './rules.js';
import { SPECIES_TRAITS } from './data.js';
import { healAilments } from './ailments.js';
import { isDroid } from './droids.js';

const clone = (o) => JSON.parse(JSON.stringify(o));

export function condition(c) {
  const w = num(c.wounds.current);
  if (w <= -10) return ['Dead', '\u221210 wound points or lower.'];
  if (w < 0) return ['Dying', 'Unconscious. Each round: Fortitude save, DC 10, or lose 1 more wound point.'];
  if (w === 0) return ['Disabled', 'One move or one attack action a round. Attacking costs 1 wound point.'];
  if (c.fatigued) return ['Fatigued', '\u22122 Strength and Dexterity, already in the totals. No running or charging.'];
  return ['Able to act', ''];
}

// Damage comes off vitality first and then wounds; a critical hit goes straight to wounds.
// Armor only lowers wound damage, and does nothing against a lightsaber.
export function takeDamage(c, amount, { critical = false, ignoreArmor = false } = {}) {
  const next = clone(c);
  const hit = Math.max(0, Math.floor(num(amount)));
  const vitalityLost = critical ? 0 : Math.min(hit, Math.max(0, num(c.vitality.current)));
  const reduction = ignoreArmor ? 0 : Math.max(0, ...c.armor.filter((a) => a.worn).map((a) => num(a.dr)));
  const through = hit - vitalityLost;
  const woundsLost = Math.max(0, through - reduction);
  next.vitality.current = num(c.vitality.current) - vitalityLost;
  next.wounds.current = num(c.wounds.current) - woundsLost;
  if (woundsLost) next.fatigued = true;
  return { data: next, vitalityLost, woundsLost, stopped: through - woundsLost, saveDC: woundsLost && next.wounds.current >= 0 ? 5 + woundsLost : 0 };
}

// Per hour: vitality equal to character level. Per full day: 1 wound point. Wookiees and Abyssins heal twice as fast.
export function rest(c, hours) {
  const next = clone(c);
  const out = calculate(c);
  const speed = SPECIES_TRAITS[c.species]?.fastHeal || c.cybernetics.some((x) => x.base === 'Body repair weave') ? 2 : 1;
  const time = Math.max(0, num(hours));
  if (num(c.wounds.current) < 0) return { data: next, vitality: 0, wounds: 0 }; // needs treatment first
  if (!isDroid(c)) next.ailments = healAilments(c.ailments, Math.floor(time / 24)); // droids need repairs
  const heal = (now, top, by) => Math.max(now, Math.min(top, now + by));
  next.vitality.current = heal(num(c.vitality.current), out.vitality, Math.floor(time) * out.level * speed);
  next.wounds.current = heal(num(c.wounds.current), out.wounds, isDroid(c) ? 0 : Math.floor(time / 24) * speed);
  if (next.wounds.current >= out.wounds) next.fatigued = false;
  return { data: next, vitality: next.vitality.current - num(c.vitality.current), wounds: next.wounds.current - num(c.wounds.current) };
}
