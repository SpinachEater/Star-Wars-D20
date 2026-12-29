// Rolling dice. A roll is written the usual way: 2d6+3, d20-1, 1d8+2d4.

export const DICE = [4, 6, 8, 10, 12, 20, 100];
const MOST = 100; // dice in one roll

// Reads a roll into terms, or gives null when it is not one.
export function parseRoll(text) {
  const s = String(text ?? '').replace(/\s+/g, '').replace(/[\u2212\u2013]/g, '-').toLowerCase();
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(s)) return null;
  const terms = s.match(/[+-]?[^+-]+/g).map((t) => {
    const sign = t.startsWith('-') ? -1 : 1;
    const [a, b] = t.replace(/^[+-]/, '').split('d');
    return b === undefined ? { sign, add: Number(a) } : { sign, count: a === '' ? 1 : Number(a), sides: Number(b) };
  });
  const dice = terms.filter((t) => t.sides !== undefined);
  if (dice.some((t) => t.sides < 2 || t.sides > 1000 || t.count < 1) || dice.reduce((n, t) => n + t.count, 0) > MOST) return null;
  if (terms.some((t) => t.add > 1e6)) return null;
  return terms;
}

// A fair number from 1 to sides, from the browser's secure random source.
export function die(sides) {
  const box = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % sides); // the uneven rest at the end is rolled again
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return (box[0] % sides) + 1;
}

export function roll(terms, one = die) {
  const parts = terms.map((t) => (t.sides === undefined ? t : { ...t, rolled: Array.from({ length: t.count }, () => one(t.sides)) }));
  return { parts, total: parts.reduce((n, t) => n + t.sign * (t.rolled ? t.rolled.reduce((a, b) => a + b, 0) : t.add), 0) };
}

// How the total came about: "2d6 (3, 5) + 4".
export const describeRoll = ({ parts }) => parts.filter((t) => t.rolled || t.add).map((t, i) => {
  const sign = t.sign < 0 ? '\u2212' : '+';
  return `${i ? ` ${sign} ` : t.sign < 0 ? sign : ''}${t.rolled ? `${t.count}d${t.sides} (${t.rolled.join(', ')})` : t.add}`;
}).join('');

// 20 or 1 on a roll with a single d20.
export function natural({ parts }) {
  const dice = parts.filter((t) => t.rolled);
  const n = dice.length === 1 && dice[0].sides === 20 && dice[0].count === 1 ? dice[0].rolled[0] : 0;
  return n === 20 || n === 1 ? n : 0;
}
