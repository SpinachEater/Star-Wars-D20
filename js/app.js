import * as R from './rules.js';
import { SPECIES_TRAITS, WEAPON_GROUPS, WEAPONS, ARMOR, PRESTIGE, ARCHETYPES } from './data.js';
import { makeGuides, prestigeGroups } from './guides.js';
import { CRAFTS } from './house.js';
import * as Health from './health.js';
import { attackRound, newFight } from './fight.js';
import * as Force from './force.js';
import { WEAPON_MODS, ARMOR_MODS, SIGHTS, customLimits, customWork, countMods, modCritical, modRange, modWeight, modOf } from './armory.js';
import { HAZARDS, describeHazard, findHazard, lostLimb, newAilment, saveChance } from './ailments.js';
import { FACTIONS, MOST, join, leave as leaveFaction, neglect } from './factions.js';
import { CRAFT, CRAFT_SIZES, RANGES, SHIP_CLASSES, SHIP_SPEEDS, VEHICLE_CLASSES, VEHICLE_SPEEDS, craftNumbers, findCraft, hitCraft, isShip, newCraft, newCraftWeapon, rangeText, shieldRate } from './ships.js';
import { MODELS, DEGREES, MOVES, QUIRKS, ACCESSORIES, APPENDAGES, PROFESSIONS, droidUnarmed, isDroid } from './droids.js';
import { startDroid } from './levels.js';
import { GEAR, findGear, startingCredits } from './gear.js';
import { CYBER, findCyber, partCost } from './cyber.js';
import { isPortrait, readPortrait } from './portrait.js';
import { DICE, describeRoll, natural, parseRoll, roll } from './dice.js';
import { SECTIONS, VIEWS, ZONES, across, choose, newLayout, place, putAway, readLayout, step } from './layout.js';
import { connect, Conflict } from './store.js';

const $ = (s) => document.querySelector(s);
const bar = $('#bar');
const main = $('#main');
const dialog = $('#dialog');

let session = null; // {trial, signIn, signOut}
let store = null;
let user = null;
let sheet = null; // {id, version, savedAt, archived, data, savedJson, viewing}
let calc = null;
let painters = []; // functions that refresh calculated numbers

// ---------- small helpers ----------

// Builds an element. Text always goes in as text, never as HTML.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}

const when = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const clone = (o) => JSON.parse(JSON.stringify(o));

let toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4000);
}

function explain(err) {
  console.error(err);
  if (err?.code === 'permission-denied') return 'This Google account is not allowed to open these sheets.';
  if (['unavailable', 'failed-precondition'].includes(err?.code) || !navigator.onLine) return 'Could not reach the server. Your changes are kept in this browser; try again when you are online.';
  return err?.message || 'Something went wrong.';
}

// Shows a dialog and resolves with the value of the button pressed (null if dismissed).
function ask(title, body, buttons, cls = '') {
  return new Promise((resolve) => {
    let answer = null;
    dialog.className = cls;
    dialog.replaceChildren(
      h('h2', {}, title), ...[body].flat(),
      h('div', { class: 'actions' }, buttons.map(([label, value, cls]) =>
        h('button', { type: 'button', class: cls || '', onclick: () => { answer = value; dialog.close(); } }, label))),
    );
    dialog.onclose = () => resolve(answer);
    dialog.showModal();
  });
}

const guides = makeGuides({ h, ask });

// ---------- unsaved work, kept in this browser until it is saved ----------

const draftKey = () => `sheet-draft:${user?.uid || 'trial'}:${sheet.id}`;
const isDirty = () => !!sheet && !sheet.viewing && JSON.stringify(sheet.data) !== sheet.savedJson;
function keepDraft() {
  if (!sheet || sheet.viewing) return;
  if (isDirty()) localStorage.setItem(draftKey(), JSON.stringify({ base: sheet.version, data: sheet.data }));
  else localStorage.removeItem(draftKey());
}
window.addEventListener('beforeunload', (e) => { if (isDirty()) e.preventDefault(); });

// ---------- top bar ----------

// The sidebar starts right under the bar, whose height depends on the screen.
new ResizeObserver(() => document.documentElement.style.setProperty('--bar', `${bar.offsetHeight}px`)).observe(bar);

function drawBar() {
  const dirty = isDirty();
  const who = user && (user.displayName || user.email);
  const title = h('div', { class: 'title' },
    h('button', { class: 'brand', type: 'button', onclick: goHome }, 'D20 Character Record'),
    who && h('span', { id: 'who', title: user.email }, `Signed in as ${who}`));
  const parts = [];
  if (sheet) {
    const status = sheet.viewing
      ? `Viewing version ${sheet.version}`
      : dirty ? (sheet.version ? `Unsaved changes since version ${sheet.version}` : 'Not saved yet')
        : `Version ${sheet.version}, saved ${when(sheet.savedAt)}`;
    title.append(h('span', { id: 'status', class: dirty ? 'dirty' : '' }, status));
    if (sheet.viewing) {
      parts.push(
        h('button', { type: 'button', onclick: restore }, 'Restore this version'),
        h('button', { type: 'button', class: 'primary', onclick: () => openSheet(sheet.id) }, 'Back to current'),
      );
    } else {
      parts.push(
        h('button', { type: 'button', onclick: showHistory, disabled: !sheet.version }, 'History'),
        h('button', { type: 'button', onclick: download }, 'Download'),
        h('button', { type: 'button', onclick: () => print() }, 'Print'),
        h('button', { type: 'button', class: 'primary', id: 'save', disabled: !dirty, onclick: () => save() }, 'Save'),
      );
    }
  }
  if (user) parts.push(h('button', { type: 'button', class: 'quiet', onclick: leave }, 'Sign out'));
  // The views stay the same elements, so typing on the sheet does not redraw them.
  if (!sheet) views.remove();
  bar.replaceChildren(title, ...(sheet ? [views] : []), h('div', { class: 'tools' }, parts));
  for (const b of views.children) b.setAttribute('aria-pressed', String(b.dataset.view === view));
}

const views = h('div', { class: 'views', role: 'group', 'aria-label': 'View' },
  Object.entries(VIEWS).map(([id, v]) => h('button', { type: 'button', 'data-view': id, onclick: () => showView(id) }, v.name)));

async function okToLeave() {
  if (!isDirty()) return true;
  const a = await ask('You have unsaved changes', h('p', {}, 'They stay in this browser as a draft, but other devices will not see them until you save.'),
    [['Leave for now', 'leave'], ['Save and leave', 'save', 'primary']]);
  if (a === 'save') return save();
  return a === 'leave';
}
async function goHome() { if (store && await okToLeave()) showList(); }
async function leave() { if (await okToLeave()) { sheet = null; await session.signOut(); } }

// ---------- sign-in and character list ----------

function showSignIn() {
  document.body.dataset.side = '';
  sheet = null; store = null; user = null;
  drawBar();
  const msg = h('p', { class: 'error', role: 'alert' });
  main.replaceChildren(h('section', { class: 'signin' },
    h('div', { class: 'crawl' }, h('h1', {}, 'Your character sheets'),
      h('p', {}, 'Every hero, scoundrel and Sith of your campaign is on record here. Sign in with your Google account to open their files.')),
    h('button', {
      type: 'button', class: 'primary',
      onclick: async () => {
        msg.textContent = '';
        try { await session.signIn(); } catch (e) {
          if (e.code === 'auth/popup-blocked') msg.textContent = 'Your browser blocked the Google window. Allow pop-ups for this page and try again.';
          else if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) msg.textContent = explain(e);
        }
      },
    }, 'Sign in with Google'), msg));
}

let showArchived = false;
async function showList() {
  sheet = null;
  document.body.dataset.side = '';
  drawBar();
  main.replaceChildren(h('p', { class: 'center' }, 'Loading…'));
  let all;
  try { all = await store.list(); } catch (e) {
    main.replaceChildren(h('p', { class: 'center error', role: 'alert' }, explain(e)));
    return;
  }
  const shown = all.filter((s) => showArchived || !s.archived);
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: () => upload(file.files[0]) });
  main.replaceChildren(h('section', { class: 'list' },
    session.trial && h('p', { class: 'notice' }, 'Trial mode: sheets are saved in this browser only. Sign-in is not connected yet.'),
    h('h1', {}, 'Your characters'),
    shown.length ? h('ul', {}, shown.map((s) => h('li', {},
      h('button', { type: 'button', class: 'card', onclick: () => openSheet(s.id) },
        isPortrait(s.data?.portrait) && h('img', { src: s.data.portrait, alt: '' }),
        h('strong', {}, s.name || 'Unnamed character'),
        h('span', {}, `${s.archived ? 'Archived. ' : ''}Version ${s.version}, saved ${when(s.savedAt)}`)),
      h('button', { type: 'button', class: 'quiet', onclick: () => setArchived(s.id, !s.archived) }, s.archived ? 'Unarchive' : 'Archive'))))
      : h('p', {}, 'No characters yet. Create one, or load a downloaded sheet.'),
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'primary', onclick: createGuided }, 'Create step by step'),
      h('button', { type: 'button', onclick: createNew }, 'Blank sheet'),
      h('button', { type: 'button', onclick: () => file.click() }, 'Load from file'), file,
      all.some((s) => s.archived) && h('button', { type: 'button', class: 'quiet', onclick: () => { showArchived = !showArchived; showList(); } }, showArchived ? 'Hide archived' : 'Show archived')),
  ));
}

function begin(rec) {
  hit.said = '';
  fight = newFight();
  Object.assign(dice, { log: [], check: '' });
  if (!rec.version) keepView('all'); // a new sheet has to be filled in first
  loadLayout();
  sheet = { ...rec, savedJson: rec.version ? JSON.stringify(rec.data) : '' };
  drawSheet();
  drawBar();
  main.classList.add('ignite'); // the blades light up when a sheet is opened
  setTimeout(() => main.classList.remove('ignite'), 700);
  scrollTo(0, 0);
}
const createNew = () => begin({ id: crypto.randomUUID(), version: 0, data: R.newCharacter() });

async function createGuided() {
  const data = await guides.create();
  if (!data) return;
  begin({ id: crypto.randomUUID(), version: 0, data });
  toast('Sheet created. Save to keep it.');
}

async function upload(f) {
  if (!f) return;
  try {
    begin({ id: crypto.randomUUID(), version: 0, data: R.normalize(JSON.parse(await f.text())) });
    toast('Loaded as a new character. Save to keep it.');
  } catch (e) { toast(e instanceof SyntaxError ? 'This file is not a character sheet.' : explain(e)); }
}

async function setArchived(id, archived) {
  try {
    const cur = await store.load(id);
    await store.save({ id, baseVersion: cur.version, data: cur.data, note: archived ? 'Archived' : 'Unarchived', archived });
    showList();
  } catch (e) { toast(explain(e)); }
}

async function openSheet(id) {
  try {
    const rec = await store.load(id);
    begin({ ...rec, data: R.normalize(rec.data) });
  } catch (e) { toast(explain(e)); return; }
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(draftKey())); } catch { /* unreadable draft: ignore it */ }
  if (!draft || JSON.stringify(draft.data) === sheet.savedJson) return;
  const stale = draft.base !== sheet.version;
  const a = await ask('Unsaved changes found', h('p', {}, stale
    ? `This browser has changes based on version ${draft.base}, but version ${sheet.version} has been saved since. The saved version is the safer choice.`
    : 'This browser has changes you made earlier and did not save.'),
  stale ? [['Use my changes', 'draft'], ['Discard them', 'drop', 'primary']] : [['Discard them', 'drop'], ['Use my changes', 'draft', 'primary']]);
  if (a === 'draft') { sheet.data = R.normalize(draft.data); drawSheet(); drawBar(); }
  if (a === 'drop') { localStorage.removeItem(draftKey()); }
}

// ---------- saving, history, restore ----------

let saving = false;
async function save(note) {
  if (saving) return false;
  if (!sheet.data.name.trim()) {
    toast('Give the character a name first.');
    setFolded('top', false);
    $('[data-path="name"]').focus();
    return false;
  }
  if (note === undefined) {
    const input = h('input', { maxLength: 200, placeholder: 'e.g. Levelled to 5' });
    const a = await ask(`Save as version ${sheet.version + 1}`, h('label', {}, 'What changed? (optional)', input), [['Cancel', null], ['Save', 'ok', 'primary']]);
    if (!a) return false;
    note = input.value.trim();
  }
  saving = true;
  const target = sheet;
  const data = clone(target.data);
  try {
    const rec = await store.save({ id: target.id, baseVersion: target.version, data, note, archived: false });
    Object.assign(target, { version: rec.version, savedAt: rec.savedAt, archived: false, savedJson: JSON.stringify(data) });
    if (sheet === target) { keepDraft(); drawBar(); }
    toast(`Saved as version ${rec.version}.`);
    return true;
  } catch (e) {
    keepDraft();
    if (!(e instanceof Conflict)) { toast(explain(e)); return false; }
    saving = false;
    return resolveConflict(e.latest, note);
  } finally { saving = false; }
}

async function resolveConflict(latest, note) {
  const a = await ask('A newer version exists', h('p', {}, `Version ${latest} was saved from another device or tab. You were editing version ${sheet.version}. Nothing has been overwritten.`),
    [['Download my changes', 'file'], [`Save mine as version ${latest + 1}`, 'mine'], [`Open version ${latest}`, 'theirs', 'primary']]);
  if (a === 'file') { download(); return false; }
  if (a === 'mine') { sheet.version = latest; return save(note || 'Saved over a newer version'); }
  if (a === 'theirs') { localStorage.removeItem(draftKey()); await openSheet(sheet.id); }
  return false;
}

async function showHistory() {
  if (!(await okToLeave())) return;
  let list;
  try { list = await store.history(sheet.id); } catch (e) { toast(explain(e)); return; }
  let picked = null;
  await ask('Saved versions', h('ol', { class: 'history' }, list.map((v) => h('li', {},
    h('button', { type: 'button', class: 'card', onclick: () => { picked = v.version; dialog.close(); } },
      h('strong', {}, `Version ${v.version}${v.version === sheet.version ? ' (current)' : ''}`),
      h('span', {}, `${when(v.savedAt)}${v.note ? `. ${v.note}` : ''}`))))), [['Close', null, 'primary']]);
  if (!picked || picked === sheet.version) return;
  try {
    const v = await store.version(sheet.id, picked);
    begin({ id: sheet.id, version: v.version, savedAt: v.savedAt, viewing: true, data: R.normalize(v.data) });
  } catch (e) { toast(explain(e)); }
}

async function restore() {
  const old = sheet;
  const a = await ask(`Restore version ${old.version}?`, h('p', {}, 'It is saved as a new version. Everything in between stays in the history.'), [['Cancel', null], ['Restore', 'ok', 'primary']]);
  if (!a) return;
  try {
    const cur = await store.load(old.id);
    const rec = await store.save({ id: old.id, baseVersion: cur.version, data: old.data, note: `Restored version ${old.version}`, archived: false });
    begin(rec);
    toast(`Version ${old.version} restored as version ${rec.version}.`);
  } catch (e) { toast(explain(e)); }
}

function download() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(sheet.data, null, 2)], { type: 'application/json' }));
  const name = (sheet.data.name || 'character').replace(/[^\p{L}\p{N}]+/gu, '-');
  h('a', { href: url, download: `${name}-v${sheet.version}${isDirty() ? '-unsaved' : ''}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function levelUp() {
  const done = await guides.levelUp(sheet.data);
  if (!done) return;
  sheet.data = done.data;
  drawSheet();
  changed();
  await save(`Level ${done.level}`);
}

// ---------- the sheet ----------

const at = (path) => path.split('.').reduce((o, k) => o[k], sheet.data);
function put(path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((o, k) => o[k], sheet.data)[last] = value;
}

function changed() {
  calc = R.calculate(sheet.data);
  document.body.dataset.side = calc.darkSide; // colours the blades, see theme.css
  for (const p of painters) p();
  keepDraft();
  drawBar();
}

// An input tied to one value in the sheet.
function field(path, opts = {}) {
  const { type = 'text', options, label, redraw, parse = (x) => x, after, ...rest } = opts;
  const v = at(path);
  const common = { 'data-path': path, 'aria-label': label, ...rest };
  const set = (value) => { put(path, value); after?.(value); if (redraw) drawSheet(); changed(); };
  if (options) {
    const all = options.map((o) => (Array.isArray(o) ? o : [o, o]));
    return h('select', { ...common, onchange: (e) => set(parse(e.target.value)) },
      all.map(([value, text]) => h('option', { value: String(value), selected: value === v }, text)));
  }
  if (type === 'area') return h('textarea', { ...common, value: v, oninput: (e) => set(e.target.value) });
  if (type === 'check') return h('input', { ...common, type: 'checkbox', checked: v, onchange: (e) => set(e.target.checked) });
  if (type === 'number') return h('input', { ...common, type: 'number', inputMode: 'decimal', step: 'any', value: v, oninput: (e) => set(e.target.value === '' ? '' : Number(e.target.value)) });
  return h('input', { ...common, type: 'text', value: v, oninput: (e) => set(e.target.value) });
}
const number = (path, label, rest = {}) => field(path, { type: 'number', label, ...rest });
const labelled = (text, control, cls = '') => h('label', { class: `f ${cls}` }, h('span', {}, text), control);

// A calculated number that repaints itself.
function out(fn, cls = '', label) {
  const el = h('output', { class: cls, 'aria-label': label });
  const paint = () => { el.textContent = fn(calc); };
  painters.push(paint);
  paint();
  return el;
}
function live(el, fn) { const p = () => fn(el, calc); painters.push(p); p(); return el; }

// The automatic part of a total; hover to see where it comes from.
const auto = (get) => live(h('output', { 'aria-label': 'Automatic bonus' }), (el, c) => {
  const b = get(c);
  el.textContent = b.total ? R.signed(b.total) : '0';
  el.title = b.why || '';
});

// A big total that shows on hover what the automatic part of it is.
const withWhy = (get, why, label) => live(h('output', { class: 'big', 'aria-label': label }), (el, c) => { el.textContent = get(c); el.title = why(c) || ''; });

const panel = (title, cls, ...kids) => h('section', { class: `panel ${cls}` }, h('h2', {}, title), ...kids);
const th = (...names) => h('thead', {}, h('tr', {}, names.map((n) => h('th', { scope: 'col' }, n))));
const part = (label, el) => h('span', { class: 'part' }, el, h('small', {}, label));

function removeButton(path, i, what) {
  return h('button', {
    type: 'button', class: 'x', title: `Remove ${what}`, 'aria-label': `Remove ${what}`,
    onclick: () => { at(path).splice(i, 1); drawSheet(); changed(); },
  }, '×');
}
function addButton(path, make, text) {
  return h('button', { type: 'button', class: 'add', onclick: () => {
    at(path).push(make());
    drawSheet(); changed();
    main.querySelectorAll(`[data-path^="${path}.${at(path).length - 1}."]`)[0]?.focus();
  } }, text);
}

function stepper(path, label) {
  const input = number(path, label);
  const step = (d) => { input.value = R.num(input.value) + d; input.dispatchEvent(new Event('input')); };
  return h('span', { class: 'stepper' },
    h('button', { type: 'button', 'aria-label': `${label} minus 1`, onclick: () => step(-1) }, '−'), input,
    h('button', { type: 'button', 'aria-label': `${label} plus 1`, onclick: () => step(1) }, '+'));
}

// Picking a known species sets its size and speed.
function applySpecies(name) {
  const t = SPECIES_TRAITS[name];
  if (!t) return;
  if (name === 'Droid') return; // the model sets these
  for (const k of ['size', 'speed']) {
    put(k, t[k]);
    main.querySelector(`[data-path="${k}"]`).value = t[k];
  }
}

const BONUS_NAMES = { fort: 'Fortitude', ref: 'Reflex', will: 'Will', init: 'Initiative', defense: 'Defense', rep: 'Reputation', vitality: 'vitality', wounds: 'wounds', melee: 'melee attacks', ranged: 'ranged attacks' };
const bonusText = (to, amount) => `${R.signed(amount)} ${BONUS_NAMES[to] || to.replace(/:(.*)/, ' ($1)')}`;
function autoSwitch() {
  const on = sheet.data.auto;
  const set = (v) => { put('auto', v); drawSheet(); changed(); };
  return h('div', { class: on ? 'hint' : 'notice' },
    on ? 'Species, feat and dark side modifiers are added to the totals for you. ' : 'Species, feat and dark side modifiers are not added to this sheet yet. ',
    h('button', { type: 'button', class: on ? 'quiet' : '', onclick: async () => {
      if (on) { set(false); return; }
      const list = R.calculate({ ...sheet.data, auto: true }).bonuses;
      const a = await ask('Turn on automatic bonuses?', [
        h('p', {}, list.length ? 'These will be added. If you already typed any of them into a Misc. box, clear that box so it does not count twice.' : 'Nothing on this sheet gives a bonus yet. New ones will be added as you pick them.'),
        h('ul', { class: 'scrolling' }, list.map((b) => h('li', {}, `${bonusText(b.to, b.amount)}, from ${b.from}`)))],
      [['Cancel', null], ['Turn on', 'ok', 'primary']]);
      if (a) set(true);
    } }, on ? 'Turn off' : 'Turn on automatic bonuses'));
}

// The picture. The chosen file is shrunk here and never sent anywhere on its own.
function portrait() {
  const has = !!sheet.data.portrait;
  const alt = `Picture of ${sheet.data.name || 'the character'}`;
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-label': 'Picture file', onchange: async () => {
    const target = sheet;
    try {
      const picture = await readPortrait(file.files[0]);
      if (sheet !== target) return; // another sheet was opened meanwhile
      put('portrait', picture);
      drawSheet(); changed();
      toast('Picture added. Save to keep it.');
    } catch (e) { toast(explain(e)); }
    file.value = '';
  } });
  const look = async () => {
    const a = await ask(sheet.data.name || 'Picture', h('img', { class: 'large', src: sheet.data.portrait, alt }),
      [...(sheet.viewing ? [] : [['Remove picture', 'remove'], ['Change picture', 'change']]), ['Close', null, 'primary']]);
    if (a === 'change') file.click();
    if (a === 'remove') { put('portrait', ''); drawSheet(); changed(); }
  };
  return h('div', { class: has ? 'portrait' : 'portrait empty' },
    has ? act(h('img', { src: sheet.data.portrait, alt }), look, { title: 'See, change or remove the picture' })
      : h('button', { type: 'button', class: 'blank', onclick: () => file.click() }, 'Add picture'),
    file);
}

// The middle of the top row: name, what they are, and the picture.
function identity() {
  return h('section', { class: 'panel identity' },
    labelled('Character name', field('name')),
    live(h('p', { class: 'hint' }), (el, c) => { el.textContent = [sheet.data.species, `level ${c.level}`].filter(Boolean).join(', '); }),
    portrait(),
    layoutLinks());
}

function details() {
  const text = (p, l, cls) => labelled(l, field(p), cls);
  return panel('Character details', 'details',
    h('div', { class: 'grid' },
      text('player', 'Player'), text('campaign', 'Campaign'),
      h('label', { class: 'f' }, h('span', {}, 'Species'), field('species', { list: 'species', after: applySpecies }),
        live(h('small', {}), (el) => {
          const s = R.SPECIES[sheet.data.species];
          el.textContent = !s ? '' : s === 'none' ? 'No ability adjustments' : s.replace(/-/g, '\u2212');
        })),
      labelled('Size', field('size', { options: Object.keys(R.SIZES) })),
      labelled('Species adjustments', field('speciesInScores', { options: [[true, 'Already in my scores'], [false, 'Add them for me']], parse: (v) => v === 'true' }), 'wide'),
      ['age', 'gender', 'height', 'weight', 'eyes', 'hair', 'skin'].map((k) => text(k, k[0].toUpperCase() + k.slice(1)))),
    live(h('button', { type: 'button', class: 'quiet', onclick: () => {
      const has = sheet.data.weapons.map((w) => w.name);
      sheet.data.weapons.push(...R.naturalWeapons(sheet.data.species).filter((w) => !has.includes(w.name)));
      drawSheet(); changed();
    } }), (el) => {
      const has = sheet.data.weapons.map((w) => w.name);
      const missing = R.naturalWeapons(sheet.data.species).map((w) => w.name).filter((n) => !has.includes(n));
      el.textContent = `Add natural weapons: ${missing.join(', ')}`;
      el.hidden = !missing.length;
    }),
    autoSwitch(),
    h('label', { class: 'inline' }, h('input', { type: 'checkbox', 'data-path': 'house', checked: sheet.data.house, onchange: (e) => { R.setHouse(sheet.data, e.target.checked); drawSheet(); changed(); } }),
      ' House rules: Acrobatics, Perception and Stealth in place of the separate skills, and the revised Tech Specialist'),
    h('datalist', { id: 'species' }, Object.keys(R.SPECIES).map((s) => h('option', { value: s }))));
}

const classOptions = (selected) => [['Classes', Object.keys(R.CLASSES)], ['Professions, mainly for droids', Object.keys(PROFESSIONS)], ...prestigeGroups().map(([label, names]) => [`Prestige: ${label}`, names])].map(([label, names]) =>
  h('optgroup', { label }, names.map((n) => h('option', { value: n, selected: n === selected }, n))));

function goal() {
  const info = (name) => { const p = PRESTIGE[name]; return p?.book ? `From ${p.book.replace(/ (\d+)$/, ', page $1')}. ` : ''; };
  const mark = { true: ['✓', 'Met'], false: ['✗', 'Missing'], null: ['?', 'Ask your GM'] };
  return h('div', { class: 'goal' },
    labelled('Check the requirements of a prestige class', h('select', { 'aria-label': 'Prestige class to check', 'data-path': 'goal', onchange: (e) => { put('goal', e.target.value); changed(); } },
      h('option', { value: '' }, 'Pick one'), prestigeGroups().map(([label, names]) => h('optgroup', { label }, names.map((n) => h('option', { value: n, selected: n === sheet.data.goal }, n)))))),
    live(h('ul', { id: 'goal' }), (el, c) => {
      const name = sheet.data.goal;
      const lines = PRESTIGE[name] ? R.checkPrestige(sheet.data, c, name) : [];
      const missing = lines.filter((l) => l.ok === false).length;
      el.replaceChildren(...(lines.length ? [h('li', {}, info(name), h('b', {}, missing ? `${missing} still missing` : 'You meet everything the sheet can check'))] : []),
        ...lines.map((l) => h('li', { class: `is-${l.ok}` }, h('span', { 'aria-label': mark[l.ok][1], title: mark[l.ok][1] }, mark[l.ok][0]), ` ${l.text[0].toUpperCase()}${l.text.slice(1)}`)));
    }));
}

// Archetype: which class to take when, and the abilities it may swap.
function archetype() {
  const a = ARCHETYPES[sheet.data.archetype];
  const steps = a && a.path.reduce((list, cls, i) => {
    const last = list.at(-1);
    if (last?.cls === cls) last.to = i + 1; else list.push({ cls, from: i + 1, to: i + 1 });
    return list;
  }, []);
  const has = (name) => sheet.data.variants.some((v) => v.name === name);
  return h('div', { class: 'archetype' },
    labelled('Archetype (optional)', h('select', { 'aria-label': 'Archetype', 'data-path': 'archetype', onchange: (e) => { put('archetype', e.target.value); put('variants', []); drawSheet(); changed(); } },
      [['', 'None'], ...Object.keys(ARCHETYPES).map((n) => [n, n])].map(([v, t]) => h('option', { value: v, selected: v === sheet.data.archetype }, t)))),
    a && h('p', { class: 'hint' }, `Class by level: ${steps.map((s) => `${s.from === s.to ? s.from : `${s.from}–${s.to}`} ${s.cls}`).join(', ')}. ${a.from}.`),
    a && live(h('p', { class: 'hint', id: 'next-class' }), (el) => {
      const next = R.nextInArchetype(sheet.data);
      el.textContent = next ? `Next level: ${next}.` : 'Your class levels do not follow this path, which is fine: the swaps below still work.';
    }),
    a && h('div', { class: 'variants' }, h('p', {}, 'Ability swaps, if your GM allows them:'), a.variants.map((v) => h('label', { class: 'inline' },
      h('input', { type: 'checkbox', checked: has(v.name), onchange: (e) => {
        put('variants', [...sheet.data.variants.filter((o) => o.name !== v.name), ...(e.target.checked ? [{ name: v.name }] : [])]);
        drawSheet(); changed();
      } }), h('span', {}, h('b', {}, v.name), v.drops ? ` in place of ${v.drops.toLowerCase()} (${v.cls}). ` : ` (${v.cls}). `, v.text)))));
}

// Abilities per class: what you have, then what is still to come.
function classAbilities() {
  const line = (a) => h('li', {}, h('span', { class: 'at' }, String(a.level)), h('span', {}, h('b', {}, a.name), a.note && `: ${a.note}`, a.by && h('small', {}, ` in place of ${a.by.toLowerCase()}`)));
  return sidebar('powers', 'Class abilities',
    live(h('div', { class: 'class-abilities' }), (el) => {
      const open = new Set([...el.querySelectorAll('details[open]')].map((d) => d.dataset.cls));
      const all = R.abilityList(sheet.data);
      el.replaceChildren(...(all.length ? all : [null]).map((g) => {
        if (!g) return h('p', { class: 'hint' }, 'Pick a class to see its abilities.');
        const got = g.list.filter((a) => a.got);
        const later = g.list.filter((a) => !a.got);
        return h('section', {}, h('h3', {}, `${g.cls} ${g.level}`, g.book && h('small', {}, ` ${g.book.replace(/ (\d+)$/, ', page $1')}`)),
          got.length ? h('ul', { class: 'ability-list' }, got.map(line)) : h('p', { class: 'hint' }, 'Nothing yet.'),
          later.length > 0 && h('details', { 'data-cls': g.cls, open: open.has(g.cls) }, h('summary', {}, `At later levels (${later.length})`), h('ul', { class: 'ability-list' }, later.map(line))));
      }));
    }));
}

// Droids: model, quirk, accessories and unarmed damage. Only shows for the species Droid.
function droid() {
  const d = sheet.data.droid;
  const models = Object.entries(DEGREES).map(([n, [text]]) => h('optgroup', { label: text }, Object.keys(MODELS).filter((m) => MODELS[m].degree === Number(n)).map((m) => h('option', { value: m }, m))));
  const start = async (e) => {
    const name = e.target.value;
    e.target.value = '';
    const m = MODELS[name];
    if (!m) return;
    const line = R.ABILITIES.map(([k], i) => `${k.toUpperCase()} ${m.scores[i]}`).join(', ');
    const yes = await ask(name, [h('p', {}, `${m.classes.map(([n, l]) => `${n} ${l}`).join(', ')}. ${line}. ${m.size}, ${m.speed} m, ${m.move.toLowerCase()}.${m.cost ? ` ${m.cost.toLocaleString()} credits.` : ''} ${m.book}.`),
      h('p', {}, 'This replaces the ability scores, classes, skills, feats, armor, vitality and wounds on this sheet. The name, notes, weapons, gear and credits stay.')], [['Cancel', null], ['Start with this model', 'yes', 'primary']]);
    if (yes !== 'yes') return;
    sheet.data = startDroid(sheet.data, name);
    drawSheet(); changed();
  };
  const free = Object.keys(ACCESSORIES).filter((n) => !d.parts.some((p) => p.name === n));
  const fist = () => droidUnarmed(sheet.data.size, d.limb, calc.feats.map((f) => f.name));
  return live(panel('Droid', 'droid',
    h('div', { class: 'grid' },
      labelled('Start from a factory model', h('select', { 'aria-label': 'Factory model', onchange: start }, h('option', { value: '' }, 'Pick a model…'), models), 'wide'),
      labelled('Model', field('droid.model'), 'wide'),
      labelled('Degree', field('droid.degree', { options: [['', 'Not set'], ...Object.entries(DEGREES).map(([n, [t]]) => [n, t])], redraw: true }), 'wide'),
      labelled('Moves by', field('droid.move', { options: Object.keys(MOVES), redraw: true })),
      labelled('Quirk', field('droid.quirk', { options: [['', 'None'], ...Object.keys(QUIRKS).map((q, i) => [q, `${i + 1}. ${q}`])], redraw: true })),
      QUIRKS[d.quirk]?.skill && labelled(QUIRKS[d.quirk].skill[0] ? `${QUIRKS[d.quirk].skill[0]}: which` : 'Skill', field('droid.quirkSkill', {}))),
    h('p', { class: 'hint' }, [MOVES[d.move], d.quirk && [QUIRKS[d.quirk].bonuses.map(([to, n]) => bonusText(to, n)).join(', '), QUIRKS[d.quirk].note.replace(/\.$/, '')].filter(Boolean).join('. ') + '.',
      d.degree && `Usual ability adjustments when building your own: ${Object.entries(DEGREES[d.degree][1]).map(([k, n]) => `${R.signed(n)} ${k.toUpperCase()}`).join(', ')}.`].filter(Boolean).join(' ')),
    d.parts.map((p, i) => { const x = ACCESSORIES[p.name]; return h('div', { class: 'row' }, x ? h('span', { class: 'grow' }, h('b', {}, p.name), h('small', {}, ` ${[x.bonuses.map(([to, n]) => bonusText(to, n)).join(', '), x.note, `${x.cost.toLocaleString()} credits${x.weight ? `, ${x.weight} kg` : ''}`].filter(Boolean).join('. ')}`)) : field(`droid.parts.${i}.name`, { label: 'Accessory' }), removeButton('droid.parts', i, 'accessory')); }),
    h('select', { class: 'add', 'aria-label': 'Add an accessory', onchange: (e) => { d.parts.push({ name: e.target.value === '*' ? '' : e.target.value }); drawSheet(); changed(); } }, h('option', { value: '' }, 'Add an accessory…'), free.map((n) => h('option', { value: n }, `${n} (${ACCESSORIES[n].cost.toLocaleString()})`)), h('option', { value: '*' }, 'Something else')),
    h('div', { class: 'grid' }, labelled('Strikes with', field('droid.limb', { options: APPENDAGES })),
      labelled('Unarmed damage', out(() => { const x = fist(); return x ? `${x.damage}, critical ${x.critical}` : 'None'; }, '', 'Droid unarmed damage')),
      h('button', { type: 'button', onclick: () => {
        const x = fist();
        if (!x) return;
        sheet.data.weapons.push({ ...BLANK_WEAPON, mods: {}, name: d.limb, damage: x.damage, critical: x.critical, kind: 'melee', prof: 'yes', type: d.limb === 'Claw' ? 'Slashing' : 'Bludgeoning', weight: 0, special: 'Part of the droid' });
        drawSheet(); changed();
      } }, 'Add to weapons')),
    h('p', { class: 'hint' }, 'A droid with one level in a profession gets its first heroic level for free. With two or three it starts as it is, as a level 1 character; four or five count as level 2, six or more as level 3.')),
  (el) => { el.hidden = !isDroid(sheet.data); });
}

// Sidebars, each opened by a tab on the edge of the screen: future class choices and dice at the left, what the
// character can do at the right. One is open at a time, so the sheet between them keeps its room.
const SIDES = ['planner', 'dice', 'traits', 'powers', 'class-features', 'my-notes'];
const sideOpen = (id) => layout.folded[id] === false;
function showSide(id, open) {
  for (const x of SIDES) {
    const on = x === id && open;
    fold(x, !on);
    $(`#${x}`).hidden = !on;
    $(`#${x}-button`).setAttribute('aria-expanded', String(on));
  }
  (open ? $(`#${id} select, #${id} .x`) : $(`#${id}-button`)).focus({ preventScroll: true });
}
const sideTab = (id, title, hint) => h('button', { type: 'button', id: `${id}-button`, class: 'side-tab', 'aria-expanded': String(sideOpen(id)), title: hint, onclick: () => showSide(id, !sideOpen(id)) }, title);
const sidebar = (id, title, ...content) => h('aside', { id, class: 'side', 'aria-label': title, hidden: !sideOpen(id) },
  h('h2', {}, title),
  act('\u00d7', () => showSide(id, false), { class: 'x', 'aria-label': `Close ${title}`, title: 'Close' }),
  content);

function speciesTraits() {
  return sidebar('traits', 'Species traits', live(h('div', { class: 'known' }), (el) => {
    const { species } = sheet.data;
    const t = SPECIES_TRAITS[species];
    const list = (title, items) => (items?.length ? [h('h3', {}, title), h('ul', {}, items.map((x) => h('li', {}, x)))] : []);
    const lines = [...list('Bonus feats', t?.feats), ...list('Traits', t?.notes)];
    el.replaceChildren(h('p', {}, h('b', {}, species || 'No species yet')),
      ...(lines.length ? lines : [h('p', { class: 'hint' }, species ? 'The sheet has no bonus feats or traits for this species.' : 'Pick a species in Character details to see its bonus feats and traits.')]));
  }), h('h3', {}, 'More traits'), field('traits', { type: 'area', label: 'More traits', rows: 8, placeholder: 'Write any other traits here' }));
}
const notes = () => sidebar('my-notes', 'Notes', field('notes', { type: 'area', label: 'Notes', rows: 20, placeholder: 'Write your notes here' }));
const classFeatures = () => sidebar('class-features', 'Class features', field('features', { type: 'area', label: 'Class features', rows: 20, placeholder: 'Write your class features here' }));

// Dice. The rolls stay on this page only: they are not part of the character and are not saved.
const dice = { log: [], count: 1, extra: 0, check: '', text: '' };
// Everything on the sheet that is rolled: [group, [[key, name, rolls], ...]].
function rollable(c) {
  const all = (text, lead = '') => { const list = String(text ?? '').split('/').map((t) => parseRoll(lead + (lead && /^\s*\d/.test(t) ? '+' : '') + t)); return list.every(Boolean) && list.length ? list : null; };
  const d20 = (key, name, n) => [key, `${name} ${typeof n === 'number' ? R.signed(n) : n}`, all(typeof n === 'number' ? R.signed(n) : n, 'd20')];
  const { weapons } = sheet.data;
  const name = (w, i) => w.name || `Weapon ${i + 1}`;
  const skills = (path, list) => sheet.data[path].map((s, i) => [s, list[i], i]).filter(([s, r]) => r?.usable && r.total !== null && !(path === 'skills' && R.isHidden(sheet.data, s.name)))
    .map(([s, r, i]) => d20(`${path}.${i}`, [s.name || 'Skill', s.spec && `(${s.spec})`].filter(Boolean).join(' '), r.total));
  return [
    ['Combat', [d20('init', 'Initiative', c.initiative), ...[['fort', 'Fortitude save'], ['ref', 'Reflex save'], ['will', 'Will save']].map(([k, n]) => d20(k, n, c.saves[k].total)),
      ...[['melee', 'Melee attack'], ['ranged', 'Ranged attack']].map(([k, n]) => d20(k, n, c.attack[k].text))]],
    ['Weapons', weapons.flatMap((w, i) => (c.weapons[i] ? [d20(`hit.${i}`, `${name(w, i)}: attack`, w.attack || c.weapons[i].text), [`dmg.${i}`, `${name(w, i)}: damage ${c.weapons[i].damage}`, all(c.weapons[i].damage)]] : []))],
    ['Abilities', R.ABILITIES.map(([k, n]) => d20(k, n, c.ability[k].mod))],
    ['Skills', skills('skills', c.skills)],
    ['Force skills', skills('forceSkills', c.forceSkills)],
  ].map(([g, list]) => [g, list.filter((x) => x[2])]).filter(([, list]) => list.length);
}
function diceBox() {
  const result = h('div', { id: 'rolled', role: 'status' });
  const past = h('ol', { class: 'past', 'aria-label': 'Earlier rolls' });
  const clear = h('button', { type: 'button', class: 'quiet', onclick: () => { dice.log = []; show(); } }, 'Clear');
  const show = (fresh) => {
    const [last, ...rest] = dice.log;
    result.replaceChildren(...(last ? [h('b', {}, last.name), ...last.rolls.map((r) => h('div', { class: `throw ${fresh ? 'fresh' : ''}` }, h('output', { class: 'big' }, String(r.total).replace('-', '\u2212')),
      h('span', {}, describeRoll(r), natural(r) > 0 && h('strong', {}, ` Natural ${natural(r)}`))))] : [h('p', { class: 'hint' }, 'Press a die to roll it.')]));
    past.replaceChildren(...rest.map((x) => h('li', {}, h('span', {}, x.name), h('b', { title: x.rolls.map(describeRoll).join(' | ') }, x.rolls.map((r) => String(r.total).replace('-', '\u2212')).join(', ')))));
    clear.hidden = !dice.log.length;
  };
  const throwAll = (name, list) => {
    const extra = Math.trunc(R.num(dice.extra));
    dice.log.unshift({ name: extra ? `${name}, ${R.signed(extra)} extra` : name, rolls: list.map((t) => roll(extra ? [...t, { sign: Math.sign(extra), add: Math.abs(extra) }] : t)) });
    dice.log.length = Math.min(dice.log.length, 11);
    show(true);
  };
  const amount = (key, label, rest) => labelled(label, h('input', { type: 'number', 'aria-label': label, value: dice[key], oninput: (e) => { dice[key] = e.target.value; }, ...rest }));
  let options = '';
  const pick = live(h('select', { 'aria-label': 'What to roll for', onchange: (e) => { dice.check = e.target.value; } }), (el, c) => {
    const groups = rollable(c);
    const now = JSON.stringify(groups.map(([g, list]) => [g, list.map(([k, n]) => [k, n])]));
    if (now === options) return;
    options = now;
    el.replaceChildren(h('option', { value: '' }, 'Pick a check…'), ...groups.map(([label, list]) => h('optgroup', { label }, list.map(([k, n]) => h('option', { value: k, selected: k === dice.check }, n)))));
  });
  const typed = () => {
    const terms = parseRoll(dice.text);
    if (terms) throwAll(dice.text.trim(), [terms]); else toast('Write a roll like 2d6+3.');
  };
  show();
  return sidebar('dice', 'Dice', result,
    h('div', { class: 'dice' }, DICE.map((n) => h('button', { type: 'button', class: `die d${n}`, 'aria-label': `Roll d${n}`, onclick: () => {
      const count = Math.min(100, Math.max(1, Math.trunc(R.num(dice.count)) || 1));
      throwAll(`${count}d${n}`, [parseRoll(`${count}d${n}`)]);
    } }, h('span', {}, `d${n}`)))),
    h('div', { class: 'grid pair' }, amount('count', 'How many dice', { min: 1, max: 100 }), amount('extra', 'Extra modifier')),
    h('h3', {}, 'From the sheet'),
    h('div', { class: 'row' }, pick, h('button', { type: 'button', onclick: () => {
      const found = rollable(calc).flatMap(([, list]) => list).find(([k]) => k === pick.value);
      if (found) throwAll(found[1], found[2]); else toast('Pick what to roll for first.');
    } }, 'Roll')),
    h('h3', {}, 'Any roll'),
    h('div', { class: 'row' }, h('input', { type: 'text', 'aria-label': 'Any roll', placeholder: 'e.g. 2d6+3', value: dice.text, oninput: (e) => { dice.text = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') typed(); } }), h('button', { type: 'button', onclick: typed }, 'Roll')),
    h('h3', {}, 'Earlier rolls ', clear), past);
}

function planner() {
  return sidebar('planner', 'Class planner',
    archetype(), goal());
}
// What was picked there, in one line under the classes.
function planLine() {
  return live(act('', () => showSide('planner', true), { class: 'plan', title: 'Open the class planner' }), (el, c) => {
    const { archetype: a, goal: g } = sheet.data;
    const missing = PRESTIGE[g] ? R.checkPrestige(sheet.data, c, g).filter((l) => l.ok === false).length : 0;
    el.textContent = [a && `Archetype: ${a}.`, g && `Aiming for ${g}: ${missing ? `${missing} still missing` : 'nothing missing that the sheet can check'}.`].filter(Boolean).join(' ');
    el.hidden = !el.textContent;
  });
}

function classes() {
  const rows = sheet.data.classes.map((c, i) => {
    const p = `classes.${i}`;
    const pick = h('select', {
      'aria-label': 'Class', 'data-path': `${p}.name`,
      onchange: (e) => {
        const custom = e.target.value === '*';
        sheet.data.classes[i] = custom
          ? { name: '', level: c.level, custom: true, prestige: true, force: false, points: 4, bab: 0, fort: 0, ref: 0, will: 0, def: 0, rep: 0 }
          : { name: e.target.value, level: c.level };
        drawSheet(); changed();
      },
    }, classOptions(c.custom ? '' : c.name),
    h('option', { value: '*', selected: !!c.custom }, 'Other class'));
    const cells = c.custom
      ? ['bab', 'fort', 'ref', 'will', 'def', 'rep'].map((k) => h('td', {}, number(`${p}.${k}`, k)))
      : ['bab', 'fort', 'ref', 'will', 'def', 'rep'].map((k) => h('td', {}, out(() => R.signed(R.classRow(sheet.data.classes[i])[k]))));
    return h('tr', {},
      h('td', { class: 'name' }, pick, c.custom && h('div', { class: 'custom' },
        field(`${p}.name`, { label: 'Class name', placeholder: 'Class name' }),
        h('label', {}, field(`${p}.prestige`, { type: 'check' }), ' Prestige'),
        h('label', {}, field(`${p}.force`, { type: 'check' }), ' Force-user'),
        labelled('Skill points per level', number(`${p}.points`, 'Skill points per level')))),
      h('td', {}, number(`${p}.level`, 'Class level', { min: 0, max: 20 })), ...cells,
      h('td', {}, removeButton('classes', i, 'class')));
  });
  return panel('Class and level', 'classes',
    h('div', { class: 'scroll' }, h('table', {}, th('Class', 'Level', 'Attack', 'Fort', 'Ref', 'Will', 'Defense', 'Rep.', ''), h('tbody', {}, rows))),
    addButton('classes', () => ({ name: Object.keys(R.CLASSES).find((n) => !sheet.data.classes.some((c) => c.name === n)) || 'Fringer', level: 1 }), 'Add class'),
    h('button', { type: 'button', class: 'add', onclick: levelUp }, 'Level up…'),
    h('div', { class: 'grid three' },
      labelled('Character level', out((c) => c.level, 'big')),
      labelled('Experience points', number('xp')),
      labelled('Next level at', out((c) => (c.nextXp ? c.nextXp.toLocaleString() : 'Top level'))),
      labelled('Dark side points', stepper('darkSidePoints', 'Dark side points')),
      h('label', { class: 'f' }, h('span', {}, 'Dark side'), live(h('output', { id: 'dark' }), (el, c) => {
        el.textContent = { '': 'Untouched', tainted: 'Tainted', dark: 'Dark' }[c.darkSide];
        el.title = `Tainted from ${c.darkAt.tainted} points, dark from ${c.darkAt.dark}.`;
        el.className = c.darkSide ? 'bad' : '';
      })),
      labelled('Fell in a Wisdom check', field('turnedDark', { type: 'check' })),
      labelled('Force points', stepper('forcePoints', 'Force points')),
      h('label', { class: 'f' }, h('span', {}, 'Reputation'), withWhy((c) => R.signed(c.rep), (c) => c.bonus.rep.why, 'Reputation')),
      labelled('Extra Reputation (misc.)', number('reputationMisc', 'Extra Reputation from other sources', { title: 'Added to Reputation: anything your classes, species and feats do not already give, such as a reward from your GM.' }))),
    live(h('div', { class: 'notes', role: 'status' }), (el, c) => {
      const text = c.notes.join('\n');
      if (el.dataset.text !== text) { el.dataset.text = text; el.replaceChildren(...c.notes.map((n) => h('p', {}, n))); }
    }), planLine());
}

function abilities() {
  return panel('Abilities', 'abilities', h('table', {}, th('Ability', 'Score', 'Mod.', 'Temp.', 'Mod. now'),
    h('tbody', {}, R.ABILITIES.map(([k, name]) => h('tr', {},
      h('th', { scope: 'row' }, h('b', {}, k.toUpperCase()), h('span', { class: 'full' }, ` ${name}`)),
      h('td', {}, number(`abilities.${k}.score`, `${name} score`), live(h('small', {}), (el, c) => { const a = c.ability[k]; el.textContent = a.adjust ? `${R.signed(a.adjust)} = ${a.base}` : ''; })),
      h('td', {}, out((c) => R.signed(c.ability[k].baseMod), 'big', `${name} modifier`)),
      h('td', {}, number(`abilities.${k}.temp`, `${name} temporary score`)),
      h('td', {}, out((c) => (c.ability[k].tempMod === null ? '' : R.signed(c.ability[k].tempMod)))))))));
}

// Keeps what was typed while the sheet is redrawn; it is not part of the sheet.
const hit = { amount: '', critical: false, saber: false, hours: 8, said: '' };
function damageBox() {
  const update = (data) => { sheet.data = data; drawSheet(); changed(); };
  const box = (key, label) => h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: hit[key], onchange: (e) => { hit[key] = e.target.checked; } }), ` ${label}`);
  return h('div', { class: 'damage' },
    h('div', { class: 'row' },
      h('input', { type: 'number', min: 0, 'aria-label': 'Damage taken', placeholder: 'Damage', value: hit.amount, oninput: (e) => { hit.amount = e.target.value; } }),
      h('button', { type: 'button', onclick: () => {
        if (!(R.num(hit.amount) > 0)) return;
        const res = Health.takeDamage(sheet.data, hit.amount, { critical: hit.critical, ignoreArmor: hit.saber });
        hit.said = [`Lost ${res.vitalityLost} vitality and ${res.woundsLost} wound points.`, res.stopped ? `Armor stopped ${res.stopped}.` : '',
          res.saveDC ? `Fortitude save, DC ${res.saveDC}, or knocked out for 1d4 rounds.` : ''].join(' ').trim();
        Object.assign(hit, { amount: '', critical: false, saber: false });
        update(res.data);
      } }, 'Take damage')),
    box('critical', 'Critical hit (straight to wounds)'), box('saber', 'Lightsaber (ignores armor)'),
    h('div', { class: 'row' },
      h('input', { type: 'number', min: 0, 'aria-label': 'Hours of rest', value: hit.hours, oninput: (e) => { hit.hours = e.target.value; } }),
      h('button', { type: 'button', onclick: () => {
        const res = Health.rest(sheet.data, hit.hours);
        hit.said = R.num(sheet.data.wounds.current) < 0 ? 'Below 0 wounds, rest is not enough: this needs Treat Injury or Heal Another.' : `Recovered ${res.vitality} vitality and ${res.wounds} wound points${JSON.stringify(res.data.ailments) === JSON.stringify(sheet.data.ailments) ? '' : ', and some lost ability points'}.`;
        update(res.data);
      } }, 'Rest for these hours')),
    hit.said && h('p', { class: 'hint', id: 'said', role: 'status' }, hit.said));
}

// Lost limbs, poison, disease and radiation: what they do, and the ability points they took.
const harm = { hazard: '', limb: '', point: '', damage: '' };
function ailments() {
  const c = sheet.data;
  const put = (row) => { c.ailments.push(row); drawSheet(); changed(); };
  const said = live(h('div', { id: 'hazard', role: 'status' }), (el, x) => {
    const z = findHazard(harm.hazard);
    if (!z) { el.replaceChildren(); return; }
    const chance = saveChance(x.saves.fort.total, z.dc);
    el.replaceChildren(h('p', {}, describeHazard(z)), h('p', { class: 'hint' }, `Your Fortitude is ${R.signed(x.saves.fort.total)}: ${chance}% to make the save. ${z.book}.`));
  });
  const limb = h('p', { id: 'limb', role: 'status' });
  let found = null;
  const box = (key, label) => h('input', { type: 'number', min: 0, 'aria-label': label, placeholder: label, value: harm[key], oninput: (e) => { harm[key] = e.target.value; look(); } });
  const keep = h('button', { type: 'button', onclick: () => { if (found) put(newAilment(`Lost ${found.limb} at the ${found.point}`, `Replacement: ${found.part.toLowerCase()} or better`)); } }, 'Add this loss');
  const look = () => {
    found = harm.limb && harm.point ? lostLimb(harm.limb, harm.point, harm.damage) : null;
    keep.hidden = !found;
    limb.textContent = found ? `The ${found.limb} is cut at the ${found.point}. A ${found.part.toLowerCase()} or better replaces it.` : '';
  };
  look();
  return panel('Injuries, poison and disease', 'ailments',
    c.ailments.map((row, i) => h('div', { class: 'item' }, removeButton('ailments', i, 'ailment'),
      labelled('What', field(`ailments.${i}.name`), 'wide'), labelled('Notes', field(`ailments.${i}.notes`), 'wide'),
      R.ABILITIES.map(([k]) => labelled(`${k.toUpperCase()} lost`, number(`ailments.${i}.${k}`, `${row.name || 'Ailment'}: ${k} lost`, { min: 0 }))),
      labelled('Permanent', field(`ailments.${i}.permanent`, { type: 'check' })))),
    h('div', { class: 'row' }, h('select', { 'aria-label': 'Poison, disease or radiation', onchange: (e) => { harm.hazard = e.target.value; for (const p of painters) p(); } }, h('option', { value: '' }, 'Look up a poison, disease…'),
      Object.entries(HAZARDS).map(([g, l]) => h('optgroup', { label: g }, l.map((x) => h('option', { value: x.name, selected: x.name === harm.hazard }, x.name))))),
    h('button', { type: 'button', onclick: () => put(newAilment(harm.hazard)) }, 'Add to sheet')), said,
    h('details', { open: !!harm.limb }, h('summary', {}, 'Lost limb (optional rule)'),
      h('p', { class: 'hint' }, 'When the roll that confirms a critical hit is also in the weapon’s critical range, a limb is lost. Roll 1d20 for the limb and 1d20 for the place.'),
      h('div', { class: 'row' }, box('limb', 'Limb d20'), box('point', 'Place d20'), box('damage', 'Damage')), limb, keep),
    c.ailments.length > 0 && h('p', { class: 'hint' }, 'Lost points lower the ability at once. A full day of rest gives back 1 point each, or 1 per two days after radiation, unless the loss is permanent.'));
}

function factions() {
  const c = sheet.data;
  const set = (list) => { c.factions = list; drawSheet(); changed(); };
  const free = Object.keys(FACTIONS).filter((n) => !c.factions.some((r) => r.name === n));
  return panel('Factions', 'factions',
    c.factions.map((r, i) => {
      const info = FACTIONS[r.name];
      return h('div', { class: 'item' }, removeButton('factions', i, 'faction'),
        labelled('Faction', info ? h('output', {}, r.name) : field(`factions.${i}.name`), 'wide'),
        labelled('Sympathy, 0 to 5', number(`factions.${i}.sympathy`, `${r.name}: sympathy`, { min: 0, max: MOST })),
        labelled(r.joined ? 'Member' : 'Not a member', h('button', { type: 'button', onclick: () => set(r.joined ? leaveFaction(c.factions, i) : join(c.factions, i)), disabled: !r.joined && c.factions.some((x) => x.joined) }, r.joined ? 'Leave' : 'Join')),
        live(h('p', { class: 'hint' }), (el, x) => {
          const row = sheet.data.factions[i];
          if (!row) return;
          const total = x.rep + R.num(row.sympathy);
          const bad = x.feats.some((f) => f.name === 'Infamy');
          el.textContent = `With them: ${R.signed(total)} on Bluff, Diplomacy, Entertain and Gather Information (reputation and sympathy), ${R.signed(bad ? total : Math.floor(total / 2))} on Intimidate.`;
        }),
        info && live(h('p', { class: 'hint' }), (el) => {
          const row = sheet.data.factions[i];
          if (!row) return;
          const missing = !row.joined && R.num(row.sympathy) < info.need;
          el.textContent = [row.joined ? `Leaving would leave you with sympathy ${info.leave(R.num(row.sympathy))}. ${info.left}` : `To join: ${[info.need && `sympathy +${info.need}${missing ? ' (not yet)' : ''}`, info.join].filter(Boolean).join('. ')}.`,
            info.friends && `Allies: ${info.friends}.`, info.foes && `Against: ${info.foes}.`, `Hero’s Guide, page ${info.page}.`].filter(Boolean).join(' ');
        }));
    }),
    h('select', { 'aria-label': 'Add a faction', class: 'add', onchange: (e) => set([...c.factions, { name: e.target.value === '*' ? '' : e.target.value, sympathy: 0, joined: false }]) }, h('option', { value: '' }, 'Add a faction…'), free.map((n) => h('option', { value: n }, n)), h('option', { value: '*' }, 'Another faction')),
    c.factions.length > 0 && h('p', { class: 'hint' }, 'You gain 1 sympathy after each adventure, for a faction you worked well with, and lose 1 for working against one. Joining adds 1 there and takes 1 from all the others.'),
    live(h('p', { class: 'hint', id: 'neglect' }), (el) => {
      const n = neglect(sheet.data.factions);
      el.hidden = !n;
      if (n) el.textContent = `After gaining a level, roll 1d20 + sympathy against DC ${n.dc} for ${n.roll.join(', ')}. A failure costs 1 point there. ${n.top} is safe.`;
    }));
}

function health() {
  // The total can be typed over. Only the character's own part is stored; bonuses and Constitution keep adding to it.
  const total = (label, path, get, given, why) => {
    const input = h('input', { type: 'number', inputMode: 'decimal', step: 'any', class: 'big', 'aria-label': label,
      oninput: () => { if (input.value !== '') { put(path, Number(input.value) - given(calc)); changed(); } },
      onblur: () => { input.value = get(calc); } });
    return labelled('Total', live(input, (el, c) => { if (document.activeElement !== el) el.value = get(c); el.title = why(c) || ''; }));
  };
  return panel('Vitality and wounds', 'health',
    h('div', { class: 'grid vitals' },
      labelled('Current vitality', stepper('vitality.current', 'Current vitality')),
      total('Vitality total', 'vitality.max', (c) => c.vitality, (c) => c.bonus.vitality.total - c.vitalityLoss, (c) => c.bonus.vitality.why),
      labelled('Vitality die', out(() => [...new Set(sheet.data.classes.map((c) => R.findClass(c)?.die).filter(Boolean))].join(', ') || 'See class')),
      labelled('Current wounds', stepper('wounds.current', 'Current wounds')),
      total('Wounds total', 'wounds.misc', (c) => c.wounds, (c) => c.wounds - R.num(sheet.data.wounds.misc), (c) => c.bonus.wounds.why),
      labelled('Fatigued', field('fatigued', { type: 'check' }))),
    // Only says something when the character is hurt or tired.
    live(h('p', { id: 'condition', role: 'status' }), (el) => {
      const [name, text] = Health.condition(sheet.data);
      el.hidden = name === 'Able to act';
      el.replaceChildren(...(el.hidden ? [] : [h('b', {}, name), `. ${text}`]));
    }), damageBox());
}

function combat() {
  // A part of a total is [short name, value, reason, full name]. The box with the total shows them all on hover, focus or tap.
  const signed = ([, get]) => out((c) => R.signed(R.num(get(c))));
  const total = (name, label, get, parts, misc) => h('span', { class: 'total', tabIndex: 0 }, out(get, 'big', label),
    h('span', { class: 'tip' }, h('b', {}, name), parts.map((p) => h('span', {}, p[3] || p[0], live(h('small', {}), (el, c) => { el.textContent = p[2]?.(c) || ''; }), signed(p))),
      h('span', {}, 'Misc.', misc)));
  const bonus = (get) => ['Bonus', (c) => get(c).total, (c) => get(c).why, 'Automatic bonus'];
  const stat = (name, get, parts, path) => h('div', { class: 'stat' }, h('b', {}, name), total(name, name, get, parts, number(path, `${name} misc.`)));
  const row = (name, label, get, parts, path) => h('div', { class: 'line' }, h('b', {}, name), total(name, label, get, parts, signed(['', () => at(path)])),
    parts.map((p) => part(p[0], p[0] === 'Bonus' ? auto((c) => ({ total: p[1](c), why: p[2](c) })) : signed(p))), part('Misc.', number(path, `${name} misc.`)));
  const FULL = { Con: 'Constitution', Dex: 'Dexterity', Wis: 'Wisdom', Str: 'Strength' };
  return panel('Combat', 'combat',
    h('div', { class: 'stats' },
      stat('Initiative', (c) => R.signed(c.initiative), [['Dex', (c) => c.ability.dex.mod, null, 'Dexterity'], bonus((c) => c.bonus.init)], 'initiativeMisc'),
      stat('Defense', (c) => c.defense, [['Base', () => 10], ['Class', (c) => c.classDef], ['Dex', (c) => c.dexDef, null, 'Dexterity'], ['Size', (c) => c.size], bonus((c) => c.bonus.defense)], 'defenseMisc')),
    ...[['fort', 'Fortitude', 'Con'], ['ref', 'Reflex', 'Dex'], ['will', 'Will', 'Wis']].map(([k, n, a]) =>
      row(n, `${n} save`, (c) => R.signed(c.saves[k].total), [['Base', (c) => c.saves[k].base], [a, (c) => c.saves[k].ability, null, FULL[a]], bonus((c) => c.bonus[k])], `saves.${k}`)),
    ...[['melee', 'Melee', 'Str'], ['ranged', 'Ranged', 'Dex']].map(([k, n, a]) =>
      row(n, `${n} attack`, (c) => c.attack[k].text, [['Base', (c) => c.bab, null, 'Base attack'], [a, (c) => c.attack[k].ability, null, FULL[a]], ['Size', (c) => c.size]], `attack.${k}`)),
    h('div', { class: 'grid' },
      h('label', { class: 'f' }, h('span', {}, 'Speed now'), live(h('output', { class: 'big', 'aria-label': 'Speed now' }), (el, c) => { el.textContent = `${c.speed} m`; el.title = c.speedWhy ? `Slowed by ${c.speedWhy}` : ''; }),
        live(h('small', {}), (el, c) => { el.textContent = c.run ? `Running: ${c.speed * c.run} m a round` : 'Cannot run'; })),
      labelled('Speed without load (m)', number('speed')),
      labelled('Base attack', out((c) => c.babText)),
      labelled('Check penalty', out((c) => c.checkPenalty || 'None')),
      labelled('Max. Dex bonus', out((c) => (c.maxDex === Infinity ? 'No limit' : R.signed(c.maxDex))))));
}

// Choices for this round only; they are not saved with the sheet.
let fight = newFight();
function attackOptions() {
  const list = sheet.data.weapons;
  const known = list.map((w, i) => [i, w.name || `Weapon ${i + 1}`]).filter(([i]) => calc.weapons[i]?.kind);
  if (!known.length) return null;
  if (!known.some(([i]) => i === fight.weapon)) fight.weapon = known[0][0];
  if (typeof fight.other === 'number' && !known.some(([i]) => i === fight.other)) fight.other = '';
  const has = (n) => calc.feats.some((f) => f.name === n);
  const paint = () => { for (const p of painters) p(); };
  const pick = (key, label, options) => labelled(label, h('select', { 'aria-label': label, onchange: (e) => { fight[key] = /^\d+$/.test(e.target.value) ? Number(e.target.value) : e.target.value; paint(); } },
    options.map(([v, t]) => h('option', { value: String(v), selected: v === fight[key] }, t))));
  const box = (key, label) => h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: fight[key], onchange: (e) => { fight[key] = e.target.checked; paint(); } }), ` ${label}`);
  const amount = (key, label) => labelled(label, h('input', { type: 'number', min: 0, 'aria-label': label, value: fight[key], oninput: (e) => { fight[key] = e.target.value; paint(); } }));
  const ranged = known.some(([i]) => calc.weapons[i].kind === 'ranged');
  return h('div', { class: 'fight' }, h('h3', {}, 'This round'),
    h('div', { class: 'grid' },
      pick('weapon', 'Main weapon', known),
      pick('other', 'Second weapon', [['', 'None'], ['double', 'Other end of a double weapon'], ...known]),
      pick('stance', 'Stance', [['', 'Normal'], ['defensive', 'Fight defensively'], ['total', 'Total defense'], ['charge', 'Charge'], ['suppress', 'Suppression fire']]),
      pick('shots', 'Shooting', [['', 'Normal'], ['multi', 'Multifire'], ['auto', 'Autofire'], ['rapid', 'Rapid Shot']]),
      amount('distance', 'Distance (m)'),
      live(h('div', {}, amount('expertise', 'Combat Expertise')), (el, c) => { el.hidden = !c.feats.some((f) => f.name === 'Combat Expertise'); }),
      live(h('div', {}, amount('power', 'Power Attack')), (el, c) => { el.hidden = !c.feats.some((f) => f.name === 'Power Attack'); })),
    ranged && [box('aimed', 'Aimed first'), box('kneel', 'Kneeling'), h('div', { class: 'grid' }, pick('support', 'Weapon rests on (after aiming)', [['', 'Nothing'], ['improvised', 'A wall, crate or tree'], ['fixed', 'A bipod, tripod or mount']]))],
    live(h('span', {}, box('pull', 'Pull the blow')), (el, c) => { el.hidden = c.weapons[fight.weapon]?.kind !== 'melee'; }),
    box('flanking', 'Flanking'), box('higher', 'Higher ground'), box('prone', 'You are prone'), has('Dodge') && box('dodge', 'Facing your Dodge opponent'),
    live(h('div', { id: 'round', role: 'status' }), (el, c) => {
      const r = attackRound(sheet.data, c, fight);
      el.replaceChildren(...(r ? [
        ...r.lines.map((l) => h('p', {}, `${l.name}: `, h('b', {}, l.text), l.damage ? `, damage ${l.damage}` : '')),
        h('p', {}, 'Defense: ', h('b', {}, String(r.defense))),
        h('p', { class: 'hint' }, [r.why, r.defenseWhy && `Defense ${r.defenseWhy}`].filter(Boolean).join('. ')),
        ...r.notes.map((n) => h('p', { class: 'warn' }, n))] : []));
    }));
}

const BLANK_WEAPON = { base: '', kind: '', name: '', attack: '', bonus: 0, prof: '', damage: '', critical: '', range: '', type: '', size: '', weight: '', special: '', mods: {}, personal: false, sight: '' };
const BLANK_ARMOR = { base: '', name: '', type: '', maxDex: '', dr: '', penalty: '', speed: '', weight: '', special: '', worn: true, proficient: true, mods: {}, personal: false };

function equipment() {
  const picker = (path, i, list, fill) => h('select', { 'aria-label': `Fill in from the book`, 'data-pick': `${path}.${i}`, onchange: (e) => {
    if (!e.target.value) return;
    Object.assign(at(`${path}.${i}`), fill(e.target.value, sheet.data));
    drawSheet(); changed();
  } }, h('option', { value: '' }, 'Pick from the book…'), list);
  const groups = [...new Set(WEAPONS.map((x) => x.group))];
  const weaponList = () => groups.map((g) => h('optgroup', { label: g[0].toUpperCase() + g.slice(1) },
    WEAPONS.filter((x) => x.group === g).sort((a, b) => a.name.localeCompare(b.name)).map((x) => h('option', { value: x.name }, `${x.name} (${x.damage || 'no damage'})`))));
  const armorList = () => ['Light', 'Medium', 'Heavy', 'Powered'].map((g) => h('optgroup', { label: g },
    ARMOR.filter((x) => x.type === g).map((x) => h('option', { value: x.name }, x.name))));
  const box = (path, i, what, fields) => h('div', { class: 'item' }, removeButton(path, i, what),
    fields.map((f) => (Array.isArray(f) ? labelled(f[1], field(`${path}.${i}.${f[0]}`, { type: f[2], options: f[3], redraw: f[0] === 'kind' }), ['name', 'special'].includes(f[0]) ? 'wide' : '') : f)));
  const line = (i, get, why, label) => live(h('output', { class: 'big', 'aria-label': `${label} ${i + 1}` }), (el, c) => {
    const w = c.weapons[i];
    if (!w) return;
    el.textContent = get(w, sheet.data.weapons[i]) || '–';
    el.title = why(w) || '';
  });
  const weapon = (i) => box('weapons', i, 'weapon', [
    ['name', 'Weapon'], labelled('From the book', picker('weapons', i, weaponList(), R.fillWeapon), 'wide'),
    labelled('Attack', line(i, (w, row) => row.attack || w.text, (w) => w.why, 'Weapon attack'), 'wide'),
    labelled('Damage', line(i, (w) => w.damage, (w) => w.damageWhy, 'Weapon damage'), 'wide'),
    ['kind', 'Used as', 'text', [['', 'As in the book'], ['melee', 'Melee'], ['ranged', 'Ranged'], ['thrown', 'Thrown']]],
    ['bonus', 'Weapon bonus', 'number'], ['attack', 'Replace attack'],
    ['prof', 'Proficient', 'text', [['', 'From feats'], ['yes', 'Yes'], ['no', 'No']]],
    ['damage', 'Base damage'], ['critical', 'Critical'], ['range', 'Range'], ['type', 'Type'], ['size', 'Size'], ['weight', 'Weight (kg)', 'number'], ['special', 'Special properties'],
    live(h('p', { class: 'warn' }), (el, c) => { const w = c.weapons[i]; el.textContent = w?.kind && !w.proficient ? 'Not proficient: −4 to attack.' : ''; el.hidden = !el.textContent; }),
    customize('weapons', i),
  ]);
  const armor = (i) => box('armor', i, 'armor', [
    ['name', 'Armor'], labelled('From the book', picker('armor', i, armorList(), R.fillArmor), 'wide'),
    ['type', 'Type'], ['maxDex', 'Max. Dex', 'number'], ['dr', 'Damage reduction'], ['penalty', 'Check penalty', 'number'], ['speed', 'Speed'], ['weight', 'Weight (kg)', 'number'], ['special', 'Special properties'], ['worn', 'Worn', 'check'], ['proficient', 'Proficient', 'check'], customize('armor', i)]);
  return panel('Weapons and armor', 'equipment',
    sheet.data.weapons.map((_, i) => weapon(i)),
    sheet.data.armor.map((_, i) => armor(i)),
    h('datalist', { id: 'list-weapons' }, WEAPONS.map((x) => h('option', { value: x.name }))),
    addButton('weapons', () => ({ ...BLANK_WEAPON }), 'Add weapon'),
    addButton('armor', () => ({ ...BLANK_ARMOR }), 'Add armor'),
    attackOptions());
}

// The changes made to one weapon or suit of armor, what they do and what they cost.
function customize(path, i) {
  const row = sheet.data[path][i];
  const isArmor = path === 'armor';
  const info = isArmor ? R.findArmor(row) : R.findWeapon(row);
  const kind = info || (isArmor && row.type ? { type: row.type, cost: 0 } : null);
  const list = Object.entries(isArmor ? ARMOR_MODS : WEAPON_MODS)
    .filter(([k, [, , only]]) => (!only || only.includes(kind?.type)) && (isArmor || info?.kind !== 'melee' || !['range', 'multifire', 'rapid'].includes(k)));
  const p = `${path}.${i}`;
  const name = row.name || (isArmor ? 'Armor' : 'Weapon');
  const ranged = !isArmor && (row.kind || info?.kind) === 'ranged';
  const mod = ([key, [text, many]]) => (many
    ? h('label', { class: 'mod' }, h('input', { type: 'number', min: 0, step: 1, 'data-path': `${p}.mods.${key}`, 'aria-label': `${name}: ${text}`, value: row.mods?.[key] || '', placeholder: '0', oninput: (e) => { sheet.data[path][i].mods[key] = Number(e.target.value) || 0; changed(); } }), ` ${text}`)
    : h('label', { class: 'mod' }, h('input', { type: 'checkbox', 'data-path': `${p}.mods.${key}`, checked: !!row.mods?.[key], onchange: (e) => { sheet.data[path][i].mods[key] = e.target.checked ? 1 : 0; changed(); } }), ` ${text}`));
  const said = live(h('div', { class: 'said' }), (el, c) => {
    const x = sheet.data[path][i];
    if (!x) return;
    const n = countMods(x);
    const { most, dc } = customLimits(kind, x.personal);
    const lines = [];
    if (n && isArmor) {
      lines.push(['', [modOf(x, 'dex') && `max. Dex ${R.signed(R.num(x.maxDex) + 1)}`, modOf(x, 'penalty') && `check penalty ${-Math.max(0, Math.abs(R.num(x.penalty)) - 1) || 0}`.replace('-', '\u2212'), modOf(x, 'speed') && 'speed +2 m, up to your normal speed', modOf(x, 'light') && `${modWeight(x, true)} kg`]]);
    } else if (n) lines.push(['', [modOf(x, 'range') && `range ${modRange(x)}`, modOf(x, 'threat') && `critical ${modCritical(x)}`, modOf(x, 'light') && `${modWeight(x)} kg`]]);
    const parts = lines.flatMap(([, l]) => l.filter(Boolean));
    const best = c.skills.reduce((b, s, j) => (['Repair', 'Craft'].includes(sheet.data.skills[j].name) && s.usable && s.total > b ? s.total : b), 0);
    const work = n && info?.cost ? customWork(info, n, best, dc) : null;
    el.replaceChildren(...[
      parts.length && h('p', { class: 'hint' }, `With the changes: ${parts.join(', ')}.`),
      n > most && h('p', { class: 'warn' }, kind ? most ? `The book allows ${most} change${most > 1 ? 's' : ''} here${!x.personal && customLimits(kind, true).most > most ? `, or ${customLimits(kind, true).most} when personalized` : ''}.` : x.personal || !customLimits(kind, true).most ? 'The book does not allow changes to this.' : `The book allows changes here only when it is personalized (${customLimits(kind, true).most}).` : 'Pick it from the book to see how many changes are allowed.'),
      work && h('p', { class: 'hint' }, `Worth ${work.price.toLocaleString()} credits afterwards. Doing it yourself: ${work.materials.toLocaleString()} credits of materials, Repair or Craft check DC ${dc}${work.days ? `, about ${work.days} day${work.days > 1 ? 's' : ''} when taking 10 each day (your best is ${R.signed(best)}), then one last check` : `. Your best is ${R.signed(best)}, which is too low when taking 10`}.`),
      !isArmor && x.sight && h('p', { class: 'hint' }, `${SIGHTS[x.sight][0]}, ${SIGHTS[x.sight][1].toLocaleString()} credits. ${SIGHTS[x.sight][3]}`),
    ].filter(Boolean));
  });
  return h('details', { class: 'custom-item', open: countMods(row) > 0 || !!row.sight }, h('summary', {}, 'Customize'),
    info?.book && h('p', { class: 'hint' }, `${info.book.replace(/ (\d+)$/, ', page $1')}. ${info.cost ? `${info.cost.toLocaleString()} credits.` : ''}`),
    info?.like && h('p', { class: 'hint' }, `Weapon Focus and similar feats for ${info.like.toLowerCase()} count for this one too.`),
    h('div', { class: 'two' }, list.map(mod)),
    h('label', { class: 'mod' }, field(`${p}.personal`, { type: 'check', label: `${name}: made for you alone` }), ' Personalized: allows one more change, but only you use it well'),
    (ranged || row.sight) && labelled('Sight', field(`${p}.sight`, { label: `${name}: sight`, options: [['', 'None'], ...Object.entries(SIGHTS).map(([k, [t]]) => [k, t])] })),
    said);
}

function skillTable(path, title, force) {
  const list = sheet.data[path];
  const info = force ? R.getForceSkill : R.getSkill;
  const result = (c, i) => (force ? c.forceSkills : c.skills)[i];
  const rows = list.map((s, i) => {
    if (!force && R.isHidden(sheet.data, s.name)) return null;
    const known = info(s.name);
    const ability = known ? known.ability : s.ability;
    const extra = known && !force && list.filter((o) => o.name === s.name).length > 1;
    const p = `${path}.${i}`;
    const tr = h('tr', {},
      h('th', { scope: 'row' },
        known ? h('span', {}, s.name, known.dark && h('abbr', { title: 'Using this skill earns a dark side point' }, ' ◆')) : field(`${p}.name`, { label: 'Skill name', placeholder: 'Skill name' }),
        (known?.spec || extra) && field(`${p}.spec`, { label: `${s.name} specialty`, placeholder: 'Specialty', list: s.name === 'Craft' ? 'list-crafts' : null }),
        force && known && h('small', {}, ` ${[known.feat, ...known.also].join(', ')}`)),
      h('td', {}, known ? (ability ? ability.toUpperCase() : 'None') : field(`${p}.ability`, { label: 'Key ability', options: R.ABILITIES.map(([k]) => [k, k.toUpperCase()]) })),
      h('td', {}, field(`${p}.cls`, { label: `${s.name} class skill`, options: force ? [['', 'Class'], ['cross', 'Cross']] : [['', 'Auto'], ['class', 'Class'], ['cross', 'Cross']] })),
      h('td', {}, number(`${p}.ranks`, `${s.name} ranks`, { min: 0, step: 0.5 })),
      h('td', {}, out((c) => { const r = result(c, i); return ability || !known ? R.signed(r.mod + (r.penalty || 0)) : ''; })),
      h('td', {}, live(h('output', {}), (el, c) => { const r = result(c, i); el.textContent = r?.bonus ? R.signed(r.bonus) : ''; el.title = r?.why || ''; })),
      h('td', {}, (ability || !known) && number(`${p}.misc`, `${s.name} misc.`)),
      h('td', {}, out((c) => { const r = result(c, i); return !r || r.total === null ? '' : r.usable ? R.signed(r.total) : '–'; }, 'big', `${s.name} total`)),
      h('td', {}, (!known || R.EXTRA_FORCE_SKILLS.includes(known) || (known.spec && list.filter((o) => o.name === s.name).length > 1)) && removeButton(path, i, 'skill')));
    return live(tr, (el, c) => {
      const r = result(c, i);
      if (!r) return;
      el.className = `${r.isClass ? 'cls' : ''} ${r.over ? 'over' : ''}`;
      el.title = r.locked ? `Needs ${r.locked}` : r.over ? `More than the maximum of ${r.max} ranks` : '';
      el.classList.toggle('locked', !!r.locked);
      el.classList.toggle('unusable', !r.usable);
    });
  });
  const max = out((c) => { const m = force ? c.maxForceRanks : c.maxRanks; return `Maximum ranks: ${m.class} class, ${m.cross} cross-class`; });
  const more = force ? R.EXTRA_FORCE_SKILLS.map((s) => s.name).filter((n) => !list.some((s) => s.name === n)) : R.SKILLS.filter((s) => s.spec).map((s) => s.name);
  const pick = h('select', { 'aria-label': 'Add another skill', class: 'add', onchange: (e) => {
    const name = e.target.value;
    const row = { name: name === '*' ? '' : name, spec: '', ranks: 0, misc: 0, cls: '' };
    if (name === '*') { row.ability = 'int'; list.push(row); } else if (force) list.push(row); else list.splice(list.findLastIndex((s) => s.name === name) + 1 || list.length, 0, row);
    drawSheet(); changed();
  } }, h('option', { value: '' }, 'Add another…'), more.map((n) => h('option', { value: n }, n)), h('option', { value: '*' }, force ? 'Custom Force skill' : 'Custom skill'));
  const budget = !force && h('div', { class: 'budget' },
    live(h('p', { id: 'points' }), (el, c) => {
      const { earned, spent, left } = c.points;
      el.textContent = `Skill points: ${earned} earned, ${spent} spent, ${left < 0 ? `${-left} too many` : `${left} left`}`;
      el.className = left < 0 ? 'bad' : '';
    }),
    labelled('Adjust earned', number('skillPointsMisc', 'Adjust skill points earned')),
    h('p', { class: 'hint' }, 'Worked out from your classes in the order listed and your Intelligence now, Force skills included. Cross-class ranks cost 2.',
      sheet.data.classes.length > 1 && ' Ranks bought while levelling in a class that does not have the skill also cost 2, which is not counted here.'));
  return panel(title, `skills ${path}`, budget, h('p', { class: 'hint' }, max, force ? '. – means you cannot use it yet: it needs the feat shown beside it, or a rank first.' : '. Class skills are bold; – means it needs a rank first.'),
    h('div', { class: 'scroll' }, h('table', {}, th('Skill', 'Key', 'Class', 'Ranks', 'Mod.', 'Bonus', 'Misc.', 'Total', ''), h('tbody', {}, rows))),
    !force && h('datalist', { id: 'list-crafts' }, CRAFTS.map((n) => h('option', { value: n }))),
    pick);
}

// The power being used now; not saved with the sheet.
let power = { power: '', roll: '', option: 0, split: 0, said: '' };
function forcePower() {
  let shown = '';
  return live(h('div', {}), (el, c) => {
    const list = Force.usablePowers(sheet.data, c);
    const now = JSON.stringify([list, c.feats.some((f) => /Force Mastery$/.test(f.name))]);
    if (now === shown) return;
    shown = now;
    el.replaceChildren(...(list.length ? [powerPanel(list)] : []));
  });
}
function powerPanel(list) {
  if (!list.some((p) => p.name === power.power)) power = { power: list[0].name, roll: '', option: 0, split: 0, said: '' };
  const now = list.find((p) => p.name === power.power);
  const info = Force.POWERS[now.name];
  const redraw = () => $('#force-power').replaceWith(powerPanel(list));
  const paint = () => { power.said = ''; for (const p of painters) p(); };
  const box = (key, label) => h('label', { class: 'inline' }, h('input', { type: 'checkbox', checked: power[key], onchange: (e) => { power[key] = e.target.checked; paint(); } }), ` ${label}`);
  const amount = (key, label, props) => labelled(label, h('input', { type: 'number', 'aria-label': label, value: power[key], oninput: (e) => { power[key] = e.target.value; paint(); }, ...props }));
  const canPay = (cost) => {
    const res = Force.payForce(sheet.data, cost);
    if (!res.data) { power.said = res.reason; redraw(); return; }
    power.said = cost ? `Paid ${res.wounds ? `${res.wounds} wound points` : `${res.vitality} vitality`}.` : 'This costs nothing.';
    sheet.data = res.data; drawSheet(); changed();
  };
  return h('section', { class: 'panel fight', id: 'force-power' }, h('h2', {}, 'Use a Force power'),
    h('div', { class: 'grid' },
      labelled('Power', h('select', { 'aria-label': 'Force power', onchange: (e) => { power = { power: e.target.value, roll: power.roll, option: 0, split: 0, said: '' }; redraw(); } },
        list.map((p) => h('option', { value: p.name, selected: p.name === now.name }, p.feat ? `${p.name} (feat)` : `${p.name} ${R.signed(p.total)}`)))),
      info?.options && labelled('For', h('select', { 'aria-label': 'Use of the power', onchange: (e) => { power.option = Number(e.target.value); paint(); } }, info.options.map(([t], i) => h('option', { value: i, selected: i === power.option }, t)))),
      !now.feat && amount('roll', 'd20 roll', { min: 1, max: 20 }),
      Force.works(now.name, 's') && amount('split', 'Extra targets (Split)', { min: 0, max: 20 })),
    !now.feat && Force.TECHNIQUES.filter((t) => Force.works(now.name, t[4])).map(([key, name, times, what]) => box(key, `${name}: ${what}, cost \u00d7${times}`)),
    !now.feat && calc.feats.some((f) => /Force Mastery$/.test(f.name)) && box('fast', 'Quicker with Force Mastery, cost \u00d72'),
    live(h('div', { id: 'power-result', role: 'status' }), (el, c) => {
      const r = !now.feat && R.num(power.roll) < 1 ? null : Force.usePower(sheet.data, power, c);
      el.replaceChildren(...(!r ? [h('p', { class: 'hint' }, 'Type your d20 roll to see what happens.')] : [
        h('p', {}, r.result === null ? '' : `Result ${r.result}: `, h('b', { class: r.ok ? '' : 'bad' }, r.text), '.'),
        h('p', { class: 'hint' }, [r.why, r.action && `${r.action} action`].filter(Boolean).join('. '), r.why ? '. ' : '', r.notes.join(' ')),
        h('button', { type: 'button', onclick: () => canPay(r.cost) }, r.cost ? `Pay ${r.cost} vitality` : 'Free')]));
    }),
    now.dark && h('button', { type: 'button', onclick: () => { sheet.data.darkSidePoints = R.num(sheet.data.darkSidePoints) + 1; power.said = 'Added 1 dark side point.'; drawSheet(); changed(); } }, 'Add the dark side point'),
    h('p', { class: 'hint', id: 'power-said', role: 'status' }, power.said));
}

function tradition() {
  const [text, names] = Force.TRADITIONS[sheet.data.tradition] || ['', []];
  const have = new Set(calc.feats.map((f) => f.name));
  return h('div', { class: 'tradition' },
    labelled('Force tradition', field('tradition', { label: 'Force tradition', options: [['', 'None'], ...Object.keys(Force.TRADITIONS).map((n) => [n, n])], redraw: true })),
    text && h('p', { class: 'hint' }, `${text} Its feats: ${names.map((n) => (have.has(n) ? `${n} (yours)` : n)).join(', ') || 'the Jedi class feats'}.`));
}

function feats(path, title, names) {
  const rows = sheet.data[path].map((_, i) => {
    const p = `${path}.${i}`;
    const read = () => R.readFeat(sheet.data[path][i] || {});
    return h('div', { class: 'feat' },
      h('div', { class: 'row' },
        field(`${p}.name`, { label: 'Feat', placeholder: 'Feat', list: `list-${path}` }),
        live(field(`${p}.detail`, { label: 'Detail', placeholder: 'Detail, e.g. blaster pistols' }), (el) => el.setAttribute('list', DETAIL_LISTS[read().name] || '')),
        removeButton(path, i, 'feat')),
      live(h('small', {}), (el) => {
        const f = read();
        const gives = R.featBonuses(f);
        const extra = R.featNote(f.name);
        const from = extra ? `${extra.note} ${extra.book.replace(/ (\d+)$/, ', page $1')}.` : '';
        el.textContent = gives.length ? gives.map(([to, n]) => bonusText(to, n)).join(', ') + (from && `. ${from.trim()}`)
          : from ? from.trim()
          : DETAIL_LISTS[f.name] && !f.detail ? `Pick the ${DETAIL_LISTS[f.name] === 'list-skills' ? 'skill' : DETAIL_LISTS[f.name] === 'list-groups' ? 'group' : 'weapon'} in the detail box.` : '';
      }),
      live(h('small', { class: 'bad' }), (el, c) => { el.textContent = c.featProblems[path][i] || ''; }));
  });
  return panel(title, 'feats',
    h('datalist', { id: `list-${path}` }, names.map((n) => h('option', { value: n }))),
    path === 'feats' && [
      h('datalist', { id: 'list-skills' }, [...R.SKILLS, ...R.FORCE_SKILLS, ...R.EXTRA_FORCE_SKILLS].map((s) => h('option', { value: s.name }))),
      h('datalist', { id: 'list-groups' }, WEAPON_GROUPS.map((n) => h('option', { value: n }))),
      live(h('p', { class: 'hint', id: 'granted' }), (el, c) => {
        el.textContent = c.granted.length ? `Already yours from species and class: ${c.granted.map(R.featText).join(', ')}.` : '';
      }),
    ],
    live(h('p', { class: 'due' }), (el, c) => {
      const left = c.due.length - c.chosen;
      const kinds = new Map();
      for (const d of c.due) kinds.set(d.kind, [...(kinds.get(d.kind) || []), d.from]);
      el.textContent = `Feats to choose: ${c.due.length}. Chosen: ${c.chosen}${left > 0 ? `, ${left} left` : left < 0 ? `, ${-left} too many` : ''}. ${path === 'feats' ? [...kinds].map(([k, from]) => `${k}: ${from.join(', ')}`).join('. ') : ''}`;
      el.classList.toggle('bad', left < 0);
    }),
    rows, addButton(path, () => ({ name: '', detail: '' }), 'Add feat'));
}
const DETAIL_LISTS = { 'Skill Emphasis': 'list-skills', 'Weapon Group Proficiency': 'list-groups', ...Object.fromEntries(['Exotic Weapon Proficiency', 'Weapon Focus', 'Weapon Finesse', 'Improved Critical', 'Weapon Specialization', 'Ranged Disarm', 'Recover Weapon'].map((n) => [n, 'list-weapons'])), Cosmopolitan: 'list-skills', 'Combat Veteran': 'list-skills' };

// Parts are chosen from the list; what they do goes into the totals.
// Ships and vehicles, with this character at the controls. Speed, range and seat are choices for the moment, not saved.
const helm = { speed: '', range: '', gunner: false };
function craft() {
  const c = sheet.data;
  const groups = [...SHIP_CLASSES, ...VEHICLE_CLASSES];
  const pick = h('select', { 'aria-label': 'Ship or vehicle to add', onchange: (e) => {
    if (!e.target.value) return;
    c.craft.push(newCraft(e.target.value === '*' ? '' : e.target.value));
    drawSheet(); changed();
  } }, h('option', { value: '' }, 'Add a ship or vehicle\u2026'), h('option', { value: '*' }, 'Something else'),
  groups.map((g) => [g, CRAFT.filter((x) => x.class === g)]).filter(([, l]) => l.length)
    .map(([g, l]) => h('optgroup', { label: g }, l.map((x) => h('option', { value: x.name }, x.cost ? `${x.name} (${x.cost.toLocaleString()})` : x.name)))));
  const repaint = () => { for (const p of painters) p(); };
  const choice = (label, list, key) => labelled(label, h('select', { 'aria-label': label, onchange: (e) => { helm[key] = e.target.value; repaint(); } }, h('option', { value: '' }, 'Not counted'),
    list.map((x) => (Array.isArray(x) ? h('optgroup', { label: x[0] }, x[1].map((y) => h('option', { value: y, selected: y === helm[key] }, y))) : h('option', { value: x, selected: x === helm[key] }, x)))));
  const one = (row, i) => {
    const p = `craft.${i}`;
    const info = findCraft(row.model);
    const numbers = () => c.craft[i] && craftNumbers(c.craft[i], c, calc, helm);
    const show = (label, get) => labelled(label, out(() => { const x = numbers(); return x ? get(x) : ''; }, 'big', `${label} ${i + 1}`));
    const amount = h('input', { type: 'number', min: 0, 'aria-label': `Damage to craft ${i + 1}` });
    const crit = h('input', { type: 'checkbox', 'aria-label': `Critical hit on craft ${i + 1}` });
    const said = h('p', { class: 'hint', role: 'status', id: `craft-said-${i}` });
    const redraw = (next, text) => { c.craft[i] = next; drawSheet(); changed(); document.getElementById(`craft-said-${i}`).textContent = text; };
    const minute = () => { const now = Math.min(R.num(row.shieldsMax), R.num(row.shields) + shieldRate(row.size)); return redraw({ ...row, shields: now }, `Shields at ${now} after a minute.`); };
    return h('div', { class: 'item' }, removeButton('craft', i, 'craft'),
      h('div', { class: 'grid' }, labelled('Name', field(`${p}.name`, { placeholder: info?.name || '' }), 'wide'), labelled('Class', field(`${p}.class`, { options: groups, redraw: true })), labelled('Size', field(`${p}.size`, { options: CRAFT_SIZES })), labelled('Top speed', field(`${p}.speed`, {}))),
      h('div', { class: 'grid' }, show('Defense', (x) => x.defense), show('Pilot check', (x) => R.signed(x.pilot)), show('Initiative', (x) => R.signed(x.initiative)),
        labelled('Shields now', number(`${p}.shields`, 'Shields now')), labelled('Shields full', number(`${p}.shieldsMax`, 'Shields full')), labelled('Hull now', number(`${p}.hull`, 'Hull now')), labelled('Hull full', number(`${p}.hullMax`, 'Hull full')), labelled('DR', number(`${p}.dr`, 'DR'))),
      info && h('p', { class: 'hint' }, [`${info.name}. ${info.length ? `${info.length.toLocaleString()} m long. ` : ''}Usual crew: ${info.crew}`, info.consumables && `supplies for ${info.consumables.toLowerCase()}`, info.top && `top ${info.top}`, info.cover && `${info.cover[0].toLowerCase()}${info.cover.slice(1)}`, info.cost && `${info.cost.toLocaleString()} credits`, info.book].filter(Boolean).join('; ').concat('.')),
      live(h('p', { class: 'hint warn' }), (el) => { const x = numbers(); el.hidden = !x || x.trained; el.textContent = '\u22124 on attacks without the Starship Operation feat for this class.'; }),
      row.weapons.map((w, j) => h('div', { class: 'row' }, h('div', { class: 'grow' }, field(`${p}.weapons.${j}.name`, { label: `Craft weapon ${j + 1}` }),
        live(h('small', {}), (el) => { const x = c.craft[i]?.weapons[j]; if (x) el.textContent = [x.arc, rangeText(x)].filter(Boolean).join('; '); })),
      labelled('Attack', out(() => { const x = numbers()?.weapons[j]; return !x || x.attack === null ? '\u2013' : x.reach ? R.signed(x.attack) : 'Out of range'; }, 'big', `Craft ${i + 1} attack ${j + 1}`)),
      labelled('Damage', field(`${p}.weapons.${j}.damage`, {})), labelled('Bonus', number(`${p}.weapons.${j}.bonus`, 'Bonus')), removeButton(`${p}.weapons`, j, 'weapon'))),
      addButton(`${p}.weapons`, newCraftWeapon, 'Add craft weapon'),
      h('div', { class: 'row' }, labelled('Damage taken', amount), h('label', { class: 'mod' }, crit, ' Critical hit'),
        h('button', { type: 'button', onclick: () => { const x = hitCraft(row, amount.value, crit.checked); redraw(x.next, x.text); } }, 'Apply to craft'),
        R.num(row.shieldsMax) > 0 && h('button', { type: 'button', onclick: minute }, 'Shields: 1 minute')), said,
      h('details', {}, h('summary', {}, 'More'), h('div', { class: 'grid' }, labelled('Armor bonus', number(`${p}.armor`, 'Armor bonus')), labelled('Pilot bonus', number(`${p}.engine`, 'Pilot bonus')), isShip(row) && labelled('Hyperdrive', field(`${p}.hyperdrive`, {})), labelled('Crew', field(`${p}.crew`, {})),
        labelled('Passengers', field(`${p}.passengers`, {})), labelled('Cargo', field(`${p}.cargo`, {})), labelled('Notes', field(`${p}.notes`, {}), 'wide'))));
  };
  return panel('Ships and vehicles', 'craft', c.craft.length > 0 && h('div', { class: 'grid' },
    choice('Craft speed', [['Starships', Object.keys(SHIP_SPEEDS)], ['Vehicles, for each move', Object.keys(VEHICLE_SPEEDS)]], 'speed'), choice('Range to target', RANGES, 'range'),
    h('label', { class: 'mod' }, h('input', { type: 'checkbox', checked: helm.gunner, 'aria-label': 'Gunner', onchange: (e) => { helm.gunner = e.target.checked; repaint(); } }), ' Someone else flies')),
  c.craft.map(one), pick);
}

function cybernetics() {
  const c = sheet.data;
  const groups = [...new Set(CYBER.map((x) => x.group))];
  const shown = (row) => (x) => !x.house || c.house || row?.base === x.name;
  const options = (row) => groups.map((g) => [g, CYBER.filter((x) => x.group === g).filter(shown(row))]).filter(([, l]) => l.length)
    .map(([g, l]) => h('optgroup', { label: g }, l.map((x) => h('option', { value: x.name, selected: x.name === row?.base }, x.name))));
  const part = (row, i) => {
    const info = findCyber(row.base);
    const p = `cybernetics.${i}`;
    const tick = (key, text) => h('label', { class: 'mod' }, field(`${p}.${key}`, { type: 'check', label: `${info?.name || 'Part'}: ${text}` }), ` ${text}`);
    return h('div', { class: 'item' }, removeButton('cybernetics', i, 'part'),
      labelled('Part', h('select', { 'aria-label': `Cybernetic part ${i + 1}`, 'data-path': `${p}.base`, onchange: (e) => { row.base = e.target.value; drawSheet(); changed(); } }, h('option', { value: '' }, 'Something else'), options(row)), 'wide'),
      labelled(info ? 'Your notes' : 'What it is', field(`${p}.name`, {}), 'wide'),
      info && h('p', { class: 'hint' }, `${info.effect}. Side effect if it was fitted badly: ${info.sideEffect[0].toLowerCase()}${info.sideEffect.slice(1)}.${info.dr ? ` DR ${info.dr.split('/')[0]}, ${info.dr.split('/')[1]} wound points.` : ''}`),
      info && h('div', { class: 'ticks' }, info.group !== 'Augmentations' && info.group !== 'House document' && !info.plain && tick('duplicate', 'Looks natural'), tick('shielded', 'Ion shielding'), tick('side', 'Has its side effect')),
      info && live(h('p', { class: 'hint' }), (el) => { const x = c.cybernetics[i] && partCost(c.cybernetics[i]); if (x) el.textContent = `${x.price.toLocaleString()} credits, and ${x.surgery.toLocaleString()} for the surgery. Treat Injury DC ${x.dc}, with the Cybernetic Surgery feat.`; }));
  };
  return panel('Cybernetics', 'cybernetics', c.cybernetics.map(part),
    live(h('p', { class: 'hint', id: 'cyber' }), (el, x) => {
      const y = x.cyber;
      el.hidden = !y.count;
      el.textContent = y.count ? [`${y.count} part${y.count > 1 ? 's' : ''}${y.limit === null ? '' : ` of ${y.limit} allowed`}`, `${R.signed(y.forceDice)} on Force dice results, never below 1`,
        y.shielded ? 'DR 15 against ion weapons and +4 Fortitude against ion stun' : 'Open to ion weapons, unless every part is shielded'].join('. ').concat('. When the surgery fails, tick the side effect. When it fails by 10 or more, the body rejects the part. Ability damage goes under Injuries, poison and disease.') : '';
    }),
    addButton('cybernetics', () => ({ base: '', name: '', duplicate: false, shielded: false, side: false }), 'Add part'));
}

function gear() {
  const say = h('small', { role: 'status', id: 'gear-said' });
  const add = (buy) => {
    const item = findGear(pick.value);
    if (!item) return;
    const c = sheet.data;
    if (buy && R.num(c.credits) < item.cost) { say.textContent = `${item.name} costs ${item.cost.toLocaleString()} credits; you have ${R.num(c.credits).toLocaleString()}.`; return; }
    if (buy) c.credits = R.num(c.credits) - item.cost;
    const row = c.gear.find((g) => g.name === item.name);
    if (row) row.qty = (R.num(row.qty) || 1) + 1; else c.gear.push({ name: item.name, qty: 1, weight: item.weight });
    drawSheet(); changed();
    $('#gear-said').textContent = buy ? `Bought ${item.name} for ${item.cost.toLocaleString()} credits.` : `Added ${item.name}.`;
  };
  const pick = h('select', { 'aria-label': 'Item from the books' }, h('option', { value: '' }, 'Pick from the books…'),
    Object.entries(GEAR).map(([g, l]) => h('optgroup', { label: g }, l.map(([name, cost]) => h('option', { value: name }, `${name} (${cost.toLocaleString()})`)))));
  const start = live(h('div', { class: 'hint', id: 'start-credits' }), (el, c) => {
    const x = startingCredits(sheet.data.classes, sheet.data.oldRepublic);
    el.hidden = !x;
    if (x) el.replaceChildren(`A new level ${c.level} character starts with ${x.credits.toLocaleString()} credits. A bank lends up to ${x.bank.toLocaleString()} at 25% interest, a loan shark up to ${x.shark.toLocaleString()} at 50%.`);
  });
  const jedi = live(h('label', { class: 'mod' }, field('oldRepublic', { type: 'check', label: 'Before the Empire' }), ' The game is set before the Empire (Jedi start with a fifth)'), (el) => { el.hidden = !sheet.data.classes.some((r) => /^Jedi (Consular|Guardian)$/.test(r.name)); });
  return panel('Gear', 'gear',
    h('div', { class: 'row' }, pick, h('button', { type: 'button', onclick: () => add(false) }, 'Add'), h('button', { type: 'button', onclick: () => add(true) }, 'Buy')), say,
    sheet.data.gear.map((_, i) => h('div', { class: 'row', title: findGear(sheet.data.gear[i].name)?.note || '' },
      field(`gear.${i}.name`, { label: 'Item', placeholder: 'Item' }),
      number(`gear.${i}.qty`, 'Quantity', { placeholder: 'Qty', class: 'short' }),
      number(`gear.${i}.weight`, 'Weight each in kg', { placeholder: 'kg each', class: 'short' }), removeButton('gear', i, 'item'))),
    addButton('gear', () => ({ name: '', qty: 1, weight: '' }), 'Add item'),
    h('div', { class: 'grid' },
      labelled('Credits', number('credits')),
      labelled('Total weight', out((c) => `${c.weight} kg`, 'big')),
      labelled('Load', out((c) => c.load)),
      labelled('Light / medium / heavy', out((c) => `${c.loads.join(' / ')} kg`))),
    start, jedi);
}

function languages() {
  return panel('Languages', 'languages',
    sheet.data.languages.map((_, i) => h('div', { class: 'row' },
      field(`languages.${i}.name`, { label: 'Language', placeholder: 'Language' }),
      h('label', {}, field(`languages.${i}.literate`, { type: 'check' }), ' Reads and writes'), removeButton('languages', i, 'language'))),
    addButton('languages', () => ({ name: '', literate: false }), 'Add language'));
}

// ---------- sections that fold and move ----------
// The arrangement belongs to the person, not the character: it is kept in this browser and used for every sheet.
// Each view has its own.

let view = 'all';
const viewKey = () => `sheet-view:${user?.uid || 'trial'}`;
const layoutKey = () => `sheet-layout:${user?.uid || 'trial'}${view === 'all' ? '' : `:${view}`}`;
let layout = newLayout();
let modules = {};
let dragging = null;

function keepView(id) {
  view = id;
  try { localStorage.setItem(viewKey(), id); } catch { /* storage full: it lasts until the page closes */ }
}
function loadLayout() {
  try { view = localStorage.getItem(viewKey()) || view; } catch { /* no storage */ }
  if (!Object.hasOwn(VIEWS, view)) view = 'all';
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(layoutKey())); } catch { /* unreadable: use the usual one */ }
  layout = view === 'all' ? readLayout(saved) : saved?.zones ? readLayout(saved, []) : newLayout(view);
}
function showView(id) {
  const sides = SIDES.map((x) => [x, layout.folded[x]]); // the sidebars stay as they are
  keepView(id);
  loadLayout();
  for (const [k, v] of sides) if (v !== undefined) layout.folded[k] = v; else delete layout.folded[k];
  drawSheet();
  drawBar();
  scrollTo(0, 0);
}
function setLayout(next) {
  layout = next;
  try { localStorage.setItem(layoutKey(), JSON.stringify(layout)); } catch { /* storage full: it lasts until the page closes */ }
}
const fold = (id, folded) => setLayout({ ...layout, folded: { ...layout.folded, [id]: folded } });

// Something to press that also works while an old version is shown, when real buttons are switched off.
function act(content, fn, props = {}) {
  return h('span', { role: 'button', tabIndex: 0, ...props, onclick: fn, onkeydown: (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    fn(e);
  } }, content);
}

function setFolded(id, folded) {
  fold(id, folded);
  const box = modules[id];
  const el = box.firstElementChild;
  if (el.tagName === 'DETAILS') { el.open = !folded; return; }
  box.classList.toggle('folded', folded);
  box.querySelector('h2 > [role=button]').setAttribute('aria-expanded', String(!folded));
}

// Wraps a section so that its title folds it. The sections below the top container can also be moved.
function module(id, el, title) {
  const box = h('div', { class: 'module', 'data-module': id }, el);
  modules[id] = box;
  if (el.tagName === 'DETAILS') {
    el.querySelector('summary').addEventListener('click', () => fold(id, el.open));
    if (id in layout.folded) el.open = !layout.folded[id];
  } else {
    const h2 = el.querySelector('h2');
    title ||= h2.textContent;
    h2.replaceChildren(act(h2.textContent, () => setFolded(id, !box.classList.contains('folded')), { class: 'fold', 'aria-expanded': String(!layout.folded[id]) }));
    box.classList.toggle('folded', !!layout.folded[id]);
  }
  if (SECTIONS.includes(id)) {
    // The whole title bar can be dragged. The dots do the same, and pressing them gives choices for touch and keyboard.
    const grip = act('\u2807', () => moveMenu(id, title), { class: 'grip', title: 'Drag to move, or press for choices', 'aria-label': `Move ${title}` });
    box.append(grip);
    for (const handle of [grip, el.querySelector('.fold, summary')]) {
      handle.draggable = true;
      handle.addEventListener('dragstart', (e) => {
        dragging = id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', title);
        const at = box.getBoundingClientRect();
        e.dataTransfer.setDragImage(box, e.clientX - at.left, e.clientY - at.top);
        setTimeout(() => { main.classList.add('dragging'); box.classList.add('lifted'); }); // changing the page during dragstart cancels the drag
      });
      handle.addEventListener('dragend', () => { dragging = null; main.classList.remove('dragging'); box.classList.remove('lifted'); dropLine.remove(); });
    }
  }
  return box;
}

const dropLine = h('div', { class: 'drop-line' });
// Where a dragged section would land: the zone nearest the pointer and the section it goes in front of.
function dropSpot(e) {
  const away = (z) => {
    const r = z.getBoundingClientRect();
    return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
  };
  const zone = [...main.querySelectorAll('[data-zone]')].reduce((a, b) => (away(b) < away(a) ? b : a));
  const before = [...zone.children].find((m) => {
    if (!m.dataset.module || m.dataset.module === dragging) return false;
    const r = m.getBoundingClientRect();
    return r.height > 0 && e.clientY < r.top + Math.min(r.height / 2, 120);
  });
  return { zone, before };
}
document.addEventListener('dragover', (e) => {
  if (!dragging) return;
  e.preventDefault();
  // Near the top or bottom of the window, the page scrolls along.
  const top = bar.offsetHeight + 70;
  const bottom = innerHeight - 70;
  if (e.clientY < top) scrollBy(0, (e.clientY - top) / 3);
  else if (e.clientY > bottom) scrollBy(0, (e.clientY - bottom) / 3);
  const spot = dropSpot(e);
  // The line lies over the gap instead of making room, so nothing slides away under the pointer.
  const last = [...spot.zone.children].filter((m) => m.dataset.module && m.offsetHeight).at(-1);
  dropLine.style.top = `${spot.before ? spot.before.offsetTop - 9 : last ? last.offsetTop + last.offsetHeight + 4 : 0}px`;
  if (dropLine.parentElement !== spot.zone) spot.zone.append(dropLine);
});
document.addEventListener('drop', (e) => {
  if (!dragging) return;
  e.preventDefault();
  const spot = dropSpot(e);
  setLayout(place(layout, dragging, spot.zone.dataset.zone, spot.before?.dataset.module));
  arrange();
});

// Puts the sections where the layout says, without redrawing them. The ones that are put away stay up to date.
function arrange(by = layout) {
  dropLine.remove();
  const rest = putAway(by);
  $('#away').append(...rest.map((id) => modules[id]));
  for (const z of ZONES) main.querySelector(`[data-zone="${z}"]`).append(...by.zones[z].map((id) => modules[id]));
  const line = $('#put-away');
  line.hidden = view === 'all';
  line.replaceChildren(...(line.hidden ? [] : [rest.length ? `Not in the ${VIEWS[view].name} view: ${rest.filter((id) => !modules[id].querySelector(':scope > [hidden]')).map(titleOf).join(', ')}. ` : 'This view shows every section. ',
    act('Choose sections', chooseSections, { class: 'key' })]));
}
const titleOf = (id) => modules[id].querySelector('.fold, summary').textContent;

async function chooseSections() {
  const boxes = SECTIONS.map((id) => [id, h('input', { type: 'checkbox', checked: !putAway(layout).includes(id) })]);
  const a = await ask(`Sections in the ${VIEWS[view].name} view`, h('div', { class: 'choose' }, boxes.map(([id, box]) => h('label', { class: 'inline' }, box, ` ${titleOf(id)}`))),
    [['Cancel', null], ['Use these', 'ok', 'primary']]);
  if (!a) return;
  setLayout(choose(layout, boxes.filter(([, box]) => box.checked).map(([id]) => id)));
  arrange();
}

async function moveMenu(id, title) {
  for (;;) {
    const other = across(layout, id);
    const a = await ask(`Move ${title}`, h('p', {}, 'On a computer you can also drag the section by its title bar.'),
      [['Up', 'up'], ['Down', 'down'], ...(other ? [['Other column', 'other']] : []), ['Done', null, 'primary']]);
    if (!a) return;
    setLayout(a === 'other' ? other : step(layout, id, a === 'up' ? -1 : 1));
    arrange();
    modules[id].scrollIntoView({ block: 'center' });
  }
}

function layoutLinks() {
  const all = (folded) => () => { for (const id of SECTIONS) setFolded(id, folded); };
  return h('div', { class: 'layout-links' }, act('Fold all', all(true), { class: 'key fold-all' }), act('Unfold all', all(false), { class: 'key unfold-all' }),
    act('Reset layout', async () => {
      if (!(await ask('Put every section back?', h('p', {}, view === 'all' ? 'All sections return to their usual place and unfold. Nothing on the character changes.' : `The ${VIEWS[view].name} view goes back to its usual sections, in their usual places. The other views and the character stay as they are.`), [['Cancel', null], ['Reset layout', 'ok', 'primary']]))) return;
      setLayout(newLayout(view));
      drawSheet();
    }, { class: 'key reset' }));
}

function drawSheet() {
  painters = [];
  modules = {};
  calc = R.calculate(sheet.data);
  document.body.dataset.side = calc.darkSide;
  const y = scrollY;
  const sideY = SIDES.map((x) => $(`#${x}`)?.scrollTop || 0);
  const usesForce = calc.forceLevel > 0 || sheet.data.forceFeats.length || sheet.data.feats.some((f) => f.name === 'Force-Sensitive')
    || sheet.data.forceSkills.some((s) => R.num(s.ranks) || R.num(s.misc));
  const force = live(h('details', { class: 'force', open: usesForce, 'data-print': usesForce ? '' : null }, h('summary', {}, 'Force skills and feats'), tradition(), forcePower(),
    h('div', { class: 'columns' }, skillTable('forceSkills', 'Force skills', true), feats('forceFeats', 'Force feats', R.FORCE_FEATS))),
  (el) => { el.hidden = isDroid(sheet.data) && !usesForce; });
  module('droid', droid()); module('abilities', abilities()); module('health', health()); module('combat', combat());
  module('ailments', ailments()); module('equipment', equipment()); module('skills', skillTable('skills', 'Skills', false));
  module('force', force, 'Force skills and feats'); module('craft', craft());
  module('feats', feats('feats', 'Feats', R.FEATS)); module('factions', factions()); module('languages', languages());
  module('gear', gear()); module('cybernetics', cybernetics());
  // The container at the top always holds these three. It folds as a whole, and they stay open inside it.
  const fixed = (id, el) => h('div', { class: 'module', 'data-module': id }, el);
  const top = module('top', panel('Character', 'top-box', h('div', { class: 'columns top' }, fixed('classes', classes()), identity(), fixed('details', details()))));
  live(top.querySelector('.fold'), (el, c) => { el.dataset.who = [sheet.data.name || 'Unnamed character', sheet.data.species, `level ${c.level}`].filter(Boolean).join(', '); });
  // Force points are spent in play, so they stay within reach while the container is folded.
  const points = (d) => { const input = main.querySelector('[data-path=forcePoints]'); input.value = R.num(input.value) + d; input.dispatchEvent(new Event('input')); };
  top.firstElementChild.append(h('div', { class: 'quick' }, 'Force points',
    h('span', { class: 'stepper' }, h('button', { type: 'button', 'aria-label': 'Spend a Force point', onclick: () => points(-1) }, '−'),
      live(h('output', { class: 'big' }), (el) => { el.textContent = R.num(sheet.data.forcePoints); }),
      h('button', { type: 'button', 'aria-label': 'Gain a Force point', onclick: () => points(1) }, '+'))));
  main.dataset.view = view;
  const zone = (name, cls = '') => h('div', { class: `col ${cls}`, 'data-zone': name });
  main.replaceChildren(h('div', { class: 'side-tabs' },
    h('div', { class: 'left-tabs' },
      sideTab('planner', 'Class planner', 'Archetype and prestige class requirements'),
      sideTab('dice', 'Dice', 'Roll dice, or a check from the sheet')),
    h('div', { class: 'right-tabs' },
      sideTab('traits', 'Species traits', 'Bonus feats and traits of the species'),
      sideTab('powers', 'Class abilities', 'What your classes give you, level by level'),
      sideTab('class-features', 'Class features', 'Your own notes about class features'),
      sideTab('my-notes', 'Notes', 'Anything else to remember about this character'))),
    diceBox(), // outside the sheet itself, so it also rolls while an old version is shown
    h('fieldset', { class: 'sheet', disabled: !!sheet.viewing },
    planner(),
    top,
    zone('over', 'across'),
    h('div', { class: 'columns' }, zone('left'), zone('right')),
    zone('across', 'across'),
    h('div', { class: 'columns' }, zone('left2'), zone('right2')),
    h('div', { class: 'right-sides' }, classAbilities(), speciesTraits(), classFeatures(), notes()),
    h('div', { id: 'away', hidden: true })),
    h('p', { id: 'put-away' }));
  arrange();
  SIDES.forEach((x, i) => { $(`#${x}`).scrollTop = sideY[i]; });
  scrollTo(0, y);
}

// Folded sections are printed in full.
let openedToPrint = [];
window.addEventListener('beforeprint', () => {
  openedToPrint = [...main.querySelectorAll('details[data-print]:not([open])')];
  for (const d of openedToPrint) d.open = true;
  if (sheet && view !== 'all') arrange(newLayout()); // paper always gets the whole sheet
});
window.addEventListener('afterprint', () => { for (const d of openedToPrint) d.open = false; openedToPrint = []; if (sheet && view !== 'all') arrange(); });

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && sheet) {
    e.preventDefault();
    if (isDirty() && !dialog.open) save();
  }
});

// ---------- start ----------

try {
  let ready;
  const waiting = new Promise((r) => { ready = r; });
  session = { trial: true };
  const s = connect(async (who) => {
    await waiting;
    if (!who) { showSignIn(); return; }
    if (user && who.user?.uid === user.uid) return;
    ({ user, store } = who);
    showList();
  });
  session = await s;
  ready();
} catch (e) {
  main.replaceChildren(h('p', { class: 'center error', role: 'alert' }, explain(e)));
}
