// Step-by-step dialogs. They work on a copy and hand back a finished sheet, or null when cancelled.
import * as R from './rules.js';
import * as L from './levels.js';
import { PRESTIGE } from './data.js';

export const roll = (sides) => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % sides);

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
      el.replaceChildren(
        h('p', {}, h('b', { id: 'points-left' }, `${points - spent} of ${points} points left`)),
        h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: filter === 'all', onchange: (e) => { filter = e.target.checked ? 'all' : 'class'; paint(); } }), ' Show cross-class skills (half a rank per point)'),
        h('div', { class: 'scrolling two' }, ['skills', 'forceSkills'].flatMap((path) => c[path].map((s, i) => row(path, s, i))).filter(Boolean)));
    };
    return { el, paint };
  }

  // One line per feat due. chosen is an array of {name, detail}, changed in place.
  function featPicker(refresh) {
    const el = h('div', {});
    let key = '';
    const paint = (due, chosen, problems) => {
      const now = due.map((d) => d.kind + d.from).join('|');
      if (now !== key) {
        key = now;
        chosen.length = 0;
        due.forEach(() => chosen.push({ name: '', detail: '' }));
        el.replaceChildren(...due.map((d, i) => {
          const f = L.feature(d.kind);
          if (f.name) chosen[i].name = f.name;
          const names = f.names || [...R.FEATS, ...R.FORCE_FEATS];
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
    const own = c.classes.filter((r) => !r.custom && R.findClass(r) && R.num(r.level) > 0).map((r) => r.name);
    const choice = { className: own.at(-1) || 'Fringer', roll: '', ability: '', feats: [], added: {} };
    let plan;
    const head = h('p', {});
    const warn = h('div', { class: 'notes' });
    const rollBox = h('input', { type: 'number', min: 1, 'aria-label': 'Vitality roll', oninput: (e) => { choice.roll = e.target.value; refresh(); } });
    const dieText = h('span', {});
    const gain = h('p', { class: 'hint' });
    const abilityStep = step('Ability', h('p', {}, 'Raise one ability by 1.'), h('select', { 'aria-label': 'Ability to raise', onchange: (e) => { choice.ability = e.target.value; refresh(); } },
      h('option', { value: '' }, 'Pick one'), R.ABILITIES.map(([k, n]) => h('option', { value: k }, `${n} (${R.num(c.abilities[k].score)})`))));
    const feats = featPicker(refresh);
    const free = h('p', { class: 'hint' });
    // Skill choices see the new level, class and feats, so new Force skills open up at once.
    const preview = () => { const d = JSON.parse(JSON.stringify(plan.draft)); finished(choice.feats).forEach((f) => L.addFeat(d, f)); return d; };
    const skills = spender(() => ({ c: preview(), className: choice.className, points: plan.points }), choice.added, refresh);
    const classPick = h('select', { 'aria-label': 'Class to level', onchange: (e) => { choice.className = e.target.value; for (const k of Object.keys(choice.added)) delete choice.added[k]; refresh(); } },
      own.length && h('optgroup', { label: 'Your classes' }, own.map((n) => h('option', { value: n, selected: n === choice.className }, n))),
      h('optgroup', { label: 'New class' }, Object.keys(R.CLASSES).filter((n) => !own.includes(n)).map((n) => h('option', { value: n, selected: n === choice.className }, n))),
      h('optgroup', { label: 'New prestige class' }, Object.keys(PRESTIGE).filter((n) => !own.includes(n)).map((n) => h('option', { value: n }, n))));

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

  return { levelUp, spender, featPicker, newFeatProblems, finished, step };
}
