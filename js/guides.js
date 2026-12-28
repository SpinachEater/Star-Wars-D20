// Step-by-step dialogs. They work on a copy and hand back a finished sheet, or null when cancelled.
import * as R from './rules.js';
import * as L from './levels.js';
import { PRESTIGE, STANDARD_SCORES, SCORE_COST, SCORE_POINTS, SPECIES_TRAITS } from './data.js';

export const roll = (sides) => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % sides);

// Prestige classes sorted by the book they come from.
export function prestigeGroups() {
  const groups = new Map();
  for (const [name, p] of Object.entries(PRESTIGE)) {
    const book = (p.book || 'Core and Dark Side').replace(/( web enhancement)?( \d+)?$/, '');
    groups.set(book, [...(groups.get(book) || []), name]);
  }
  return [...groups];
}

export function makeGuides({ h, ask }) {
  const dialog = document.querySelector('#dialog');
  const step = (title, ...kids) => h('section', { class: 'step' }, h('h3', {}, title), ...kids);

  // Rows with + and - for spending skill points. get() returns {c, className, points}; added is changed in place.
  function spender(get, added, refresh) {
    const el = h('div', { class: 'spender' });
    let filter = 'class';
    const paint = () => {
      const { c, className, points } = get();
      const out = R.calculate(c);
      const spent = L.pointsSpent(c, out, added, className);
      const row = (path, s, i) => {
        const key = `${path}.${i}`;
        const price = L.rankPrice(c, out, path, i, className);
        const have = R.num(s.ranks) + (added[key] || 0) * price.step;
        if (price.closed || (filter === 'class' && price.step < 1 && !have)) return null;
        const bump = (d) => () => { added[key] = (added[key] || 0) + d; if (!added[key]) delete added[key]; refresh(); };
        const name = s.name + (s.spec ? ` (${s.spec})` : '');
        return h('div', { class: price.step === 1 ? 'spend cls' : 'spend', 'data-skill': name },
          h('span', {}, name || 'Unnamed skill', price.step < 1 && h('small', {}, ' cross-class')),
          h('button', { type: 'button', 'aria-label': `${name} minus`, disabled: !added[key], onclick: bump(-1) }, '−'),
          h('output', {}, String(have)),
          h('button', { type: 'button', 'aria-label': `${name} plus`, disabled: spent >= points || have + price.step > price.max, onclick: bump(1) }, '+'));
      };
      const top = el.querySelector('.scrolling')?.scrollTop || 0;
      const focus = el.contains(document.activeElement) && document.activeElement.getAttribute('aria-label');
      el.replaceChildren(
        h('p', {}, h('b', { id: 'points-left' }, `${points - spent} of ${points} points left`)),
        h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: filter === 'all', onchange: (e) => { filter = e.target.checked ? 'all' : 'class'; paint(); } }), ' Show cross-class skills (half a rank per point)'),
        h('div', { class: 'scrolling two' }, ['skills', 'forceSkills'].flatMap((path) => c[path].map((s, i) => row(path, s, i))).filter(Boolean)));
      el.querySelector('.scrolling').scrollTop = top;
      if (focus) [...el.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === focus)?.focus({ preventScroll: true });
    };
    return { el, paint };
  }

  // One line per feat due. chosen is an array of {name, detail}, changed in place.
  function featPicker(refresh) {
    const el = h('div', {});
    let key = null;
    const paint = (due, chosen, problems) => {
      const now = due.map((d) => d.kind + d.from).join('|');
      if (now !== key) {
        key = now;
        chosen.length = 0;
        due.forEach(() => chosen.push({ name: '', detail: '' }));
        el.replaceChildren(...due.map((d, i) => {
          const f = L.feature(d.kind);
          if (f.name) chosen[i].name = f.name;
          const names = d.names || f.names || [...R.FEATS, ...R.FORCE_FEATS];
          return h('div', { class: 'feat' }, h('small', {}, `${d.kind}, from ${d.from}`), h('div', { class: 'row' },
            f.name ? h('b', {}, f.name) : h('select', { 'aria-label': `Feat ${i + 1}`, onchange: (e) => { chosen[i].name = e.target.value; refresh(); } },
              h('option', { value: '' }, 'Choose later'), names.map((n) => h('option', { value: n }, n))),
            h('input', { 'aria-label': `Feat ${i + 1} detail`, placeholder: 'Detail: skill, weapon or group', oninput: (e) => { chosen[i].detail = e.target.value; refresh(); } })),
          h('small', { class: 'bad' }));
        }));
        if (!due.length) el.replaceChildren(h('p', { class: 'hint' }, 'No feat at this level.'));
      }
      [...el.querySelectorAll('small.bad')].forEach((s, i) => { s.textContent = problems[i] || ''; });
    };
    return { el, paint };
  }

  // Warnings for feats about to be added, checked with everything else already in place.
  function newFeatProblems(c, chosen) {
    return chosen.map((f, i) => {
      if (!f.name) return '';
      const test = JSON.parse(JSON.stringify(c));
      chosen.forEach((o, j) => { if (j !== i) L.addFeat(test, o); });
      L.addFeat(test, f);
      const p = R.calculate(test).featProblems;
      return R.FORCE_FEATS.includes(R.readFeat(f).name) ? p.forceFeats.at(-1) : p.feats.at(-1);
    });
  }
  const finished = (chosen) => chosen.filter((f) => f.name && !(['Skill Emphasis', 'Weapon Focus', 'Exotic Weapon Proficiency'].includes(f.name) && !f.detail.trim()));

  async function levelUp(c) {
    const own = c.classes.filter((r) => !r.custom && R.findClass(r) && !R.findClass(r).profession && R.num(r.level) > 0).map((r) => r.name);
    const choice = { className: R.nextInArchetype(c) || own.at(-1) || 'Fringer', roll: '', ability: '', feats: [], added: {} };
    let plan;
    const head = h('p', {});
    const warn = h('div', { class: 'notes' });
    const rollBox = h('input', { type: 'number', min: 1, 'aria-label': 'Vitality roll', oninput: (e) => { choice.roll = e.target.value; refresh(); } });
    const dieText = h('span', {});
    const gain = h('p', { class: 'hint' });
    const abilityStep = step('Ability', h('p', {}, 'Raise one ability by 1.'), h('select', { 'aria-label': 'Ability to raise', onchange: (e) => { choice.ability = e.target.value; refresh(); } },
      h('option', { value: '' }, 'Pick one'), R.ABILITIES.filter(([k]) => c.species !== 'Droid' || ['int', 'wis', 'cha'].includes(k)).map(([k, n]) => h('option', { value: k }, `${n} (${R.num(c.abilities[k].score)})`))));
    const feats = featPicker(refresh);
    const free = h('p', { class: 'hint' });
    // Skill choices see the new level, class and feats, so new Force skills open up at once.
    const preview = () => { const d = JSON.parse(JSON.stringify(plan.draft)); finished(choice.feats).forEach((f) => L.addFeat(d, f)); return d; };
    const skills = spender(() => ({ c: preview(), className: choice.className, points: plan.points }), choice.added, refresh);
    const classPick = h('select', { 'aria-label': 'Class to level', onchange: (e) => { choice.className = e.target.value; for (const k of Object.keys(choice.added)) delete choice.added[k]; refresh(); } },
      own.length && h('optgroup', { label: 'Your classes' }, own.map((n) => h('option', { value: n, selected: n === choice.className }, n))),
      h('optgroup', { label: 'New class' }, Object.keys(R.CLASSES).filter((n) => !own.includes(n)).map((n) => h('option', { value: n, selected: n === choice.className }, n))),
      prestigeGroups().map(([label, names]) => [label, names.filter((n) => !own.includes(n))]).filter(([, names]) => names.length)
        .map(([label, names]) => h('optgroup', { label: `New prestige class: ${label}` }, names.map((n) => h('option', { value: n, selected: n === choice.className }, n)))));

    function refresh() {
      plan = L.levelPlan(c, choice.className);
      head.textContent = `Character level ${plan.level}`;
      warn.replaceChildren(...plan.warnings.map((w) => h('p', {}, w)));
      dieText.textContent = `Roll 1d${plan.die}`;
      rollBox.max = plan.die;
      abilityStep.hidden = !plan.ability;
      if (!plan.ability) choice.ability = '';
      const con = R.abilityMod(R.calculate(c).ability.con.base + (choice.ability === 'con' ? 1 : 0));
      const n = R.num(choice.roll);
      const valid = n >= 1 && n <= plan.die && Number.isInteger(n);
      gain.textContent = valid ? `${n} ${R.signed(con)} Constitution: vitality goes up by ${Math.max(1, n + con)}.` : `Type your roll, 1 to ${plan.die}, or let the page roll.`;
      const base = JSON.parse(JSON.stringify(plan.draft));
      if (choice.ability) base.abilities[choice.ability].score = R.num(base.abilities[choice.ability].score) + 1;
      feats.paint(plan.due, choice.feats, []);
      feats.paint(plan.due, choice.feats, newFeatProblems(base, choice.feats));
      free.textContent = plan.free.length ? `Comes with the class: ${plan.free.map(R.featText).join(', ')}.` : '';
      skills.paint();
      const ok = dialog.querySelector('.actions .primary');
      if (ok) ok.disabled = !valid || plan.blocked || (plan.ability && !choice.ability);
    }
    refresh();
    const answer = ask('Level up', [head, warn,
      step('Class', classPick),
      abilityStep,
      step('Vitality', h('div', { class: 'row' }, dieText, rollBox, h('button', { type: 'button', onclick: () => { rollBox.value = roll(plan.die); rollBox.dispatchEvent(new Event('input')); } }, 'Roll')), gain),
      step('Feats', free, feats.el),
      step('Skill points', skills.el),
      h('p', { class: 'hint' }, 'You also gain 1 Force Point. Anything left open can be filled in on the sheet later.')],
    [['Cancel', null], ['Level up and save', 'ok', 'primary']], 'wide');
    refresh();
    if (!(await answer)) return null;
    return { data: L.levelUp(c, { ...choice, feats: finished(choice.feats) }), level: plan.level };
  }

  async function create() {
    const keys = R.ABILITIES.map(([k]) => k);
    const choice = { name: '', species: 'Human', className: 'Fringer', scores: Object.fromEntries(keys.map((k, i) => [k, STANDARD_SCORES[i]])), feats: [], added: {}, credits: '' };
    let method = 'standard';
    const clear = () => { for (const k of Object.keys(choice.added)) delete choice.added[k]; };
    const pickFrom = (label, names, key) => h('select', { 'aria-label': label, onchange: (e) => { choice[key] = e.target.value; clear(); if (key === 'className' || key === 'species') { choice.credits = ''; money.value = ''; } refresh(); } },
      names.map((n) => h('option', { value: n, selected: n === choice[key] }, n)));
    const traits = h('p', { class: 'hint' });
    const classText = h('p', { class: 'hint' });
    const scoreBox = h('div', {});
    const scoreText = h('p', { class: 'hint', id: 'score-text' });
    const money = h('input', { type: 'number', min: 0, 'aria-label': 'Starting credits', oninput: (e) => { choice.credits = e.target.value; } });
    const moneyText = h('span', {});
    const result = h('p', { id: 'result' });
    const feats = featPicker(refresh);
    const base = () => { const c = L.startCharacter(choice); finished(choice.feats).forEach((f) => L.addFeat(c, f)); return c; };
    const skills = spender(() => {
      const c = base();
      return { c, className: choice.className, points: R.levelPoints(c, c.classes[0], R.abilityMod(R.calculate(c).ability.int.base), true) };
    }, choice.added, refresh);
    const rollScores = () => {
      const pool = keys.map(() => { const d = [roll(6), roll(6), roll(6), roll(6)].sort((a, b) => b - a); return d[0] + d[1] + d[2]; }).sort((a, b) => b - a);
      keys.forEach((k, i) => { choice.scores[k] = pool[i]; });
    };
    const useMethod = (m) => {
      method = m;
      if (m === 'standard') keys.forEach((k, i) => { choice.scores[k] = STANDARD_SCORES[i]; });
      if (m === 'roll') rollScores();
      if (m === 'points') keys.forEach((k) => { choice.scores[k] = 8; });
      drawScores();
      refresh();
    };
    // With a fixed set of numbers, picking one swaps it with the ability that had it.
    function drawScores() {
      const fixed = method === 'standard' || method === 'roll';
      const pool = keys.map((k) => choice.scores[k]).sort((a, b) => b - a);
      const values = method === 'points' ? Object.keys(SCORE_COST).map(Number) : [...new Set(pool)];
      scoreBox.replaceChildren(h('div', { class: 'grid' }, R.ABILITIES.map(([k, name]) => h('label', { class: 'f' }, h('span', {}, name),
        method === 'own'
          ? h('input', { type: 'number', min: 3, 'aria-label': `${name} score`, value: choice.scores[k], oninput: (e) => { choice.scores[k] = R.num(e.target.value); refresh(); } })
          : h('select', { 'aria-label': `${name} score`, onchange: (e) => {
            const v = Number(e.target.value);
            if (fixed) { const other = keys.find((o) => o !== k && choice.scores[o] === v); if (other) choice.scores[other] = choice.scores[k]; }
            choice.scores[k] = v;
            drawScores(); refresh();
          } }, values.map((v) => h('option', { value: String(v), selected: v === choice.scores[k] }, method === 'points' ? `${v} (${SCORE_COST[v]})` : String(v)))),
        h('small', { 'data-final': k })))), ...(method === 'roll' ? [h('button', { type: 'button', onclick: () => useMethod('roll') }, 'Roll again')] : []));
    }
    function refresh() {
      const c = base();
      const out = R.calculate(c);
      const t = SPECIES_TRAITS[choice.species];
      const adjust = R.SPECIES[choice.species];
      const names = { fort: 'Fortitude', ref: 'Reflex', will: 'Will', init: 'Initiative', defense: 'Defense', melee: 'melee attacks', ranged: 'ranged attacks' };
      traits.textContent = [adjust === 'none' ? '' : `${adjust.replace(/-/g, '\u2212')}.`, t.bonuses.length ? `${t.bonuses.map(([to, n]) => `${R.signed(n)} ${names[to] || to.replace(/:(.*)/, ' ($1)')}`).join(', ')}.` : '',
        t.feats.length ? `Bonus feats: ${t.feats.join(', ')}.` : '', ...t.notes].join(' ').trim();
      classText.textContent = `Vitality die d${L.dieSize(c.classes[0])}. Comes with: ${out.granted.filter((f) => f.from === choice.className).map(R.featText).join(', ') || 'no feats'}.`;
      for (const k of keys) scoreBox.querySelector(`[data-final="${k}"]`).textContent = `${out.ability[k].adjust ? `with species ${out.ability[k].base}, ` : ''}${R.signed(out.ability[k].baseMod)}`;
      const cost = L.scoreCost(choice.scores);
      const list = Object.values(choice.scores);
      scoreText.textContent = method === 'points' ? `${SCORE_POINTS - cost} of ${SCORE_POINTS} points left.` : method === 'roll' ? (L.mayReroll(list) ? 'These are low enough that the rules let you roll again.' : 'High enough that the rules expect you to keep them.') : '';
      scoreText.classList.toggle('bad', method === 'points' && cost > SCORE_POINTS);
      const bare = L.startCharacter(choice);
      feats.paint(out.due, choice.feats, []);
      feats.paint(out.due, choice.feats, newFeatProblems(bare, choice.feats));
      skills.paint();
      const { dice, sides, times } = L.startMoney(choice);
      moneyText.textContent = `${dice}d${sides} × ${times.toLocaleString()}`;
      const done = L.createCharacter({ ...choice, feats: finished(choice.feats) });
      const final = R.calculate(done);
      result.textContent = `Vitality ${final.vitality}, wounds ${final.wounds}, Defense ${final.defense}, Force Points ${done.forcePoints}.`;
      const ok = dialog.querySelector('.actions .primary');
      if (ok) ok.disabled = method === 'points' && cost > SCORE_POINTS;
    }
    drawScores();
    refresh();
    const answer = ask('New character', [
      step('Name', h('input', { 'aria-label': 'New character name', oninput: (e) => { choice.name = e.target.value; } }),
        h('label', { class: 'inline' }, h('input', { type: 'checkbox', 'aria-label': 'Use the house rules', onchange: (e) => { choice.house = e.target.checked; clear(); refresh(); } }), ' Use the house rules (merged skills, revised Tech Specialist)')),
      step('Species', pickFrom('New character species', Object.keys(R.SPECIES).filter((s) => s !== 'Droid'), 'species'), traits),
      step('Class', pickFrom('New character class', Object.keys(R.CLASSES), 'className'), classText),
      step('Ability scores', h('select', { 'aria-label': 'Score method', onchange: (e) => useMethod(e.target.value) },
        [['standard', 'Standard package: 15, 14, 13, 12, 10, 8'], ['roll', 'Roll 4d6, drop the lowest'], ['points', 'Planned: spend 25 points'], ['own', 'Type my own']].map(([v, t]) => h('option', { value: v }, t))), scoreBox, scoreText),
      step('Feats', feats.el),
      step('Skill points', skills.el),
      step('Starting credits', h('div', { class: 'row' }, moneyText, money, h('button', { type: 'button', 'aria-label': 'Roll credits', onclick: () => { const { dice, sides, times } = L.startMoney(choice); money.value = (roll(sides) + (dice > 1 ? roll(sides) : 0)) * times; choice.credits = money.value; } }, 'Roll'))),
      step('Result', result)],
    [['Cancel', null], ['Create the sheet', 'ok', 'primary']], 'wide');
    refresh();
    if (!(await answer)) return null;
    return L.createCharacter({ ...choice, feats: finished(choice.feats) });
  }

  return { levelUp, create };
}
