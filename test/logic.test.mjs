import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Loads client.js the way the ModuleLoader does, then reaches the pure clock
 * math through the guarded test seam (absent in the browser).
 */
const source = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8');
let definition;
const fakeStore = new Map();
const fakeWindow = {
  __DSH_GOHOME_TEST__: true,
  __ModuleLoader__: { load(value) { definition = value; } },
  addEventListener() {},
  removeEventListener() {},
  localStorage: {
    getItem: (key) => (fakeStore.has(key) ? fakeStore.get(key) : null),
    setItem: (key, value) => { fakeStore.set(key, String(value)); },
  },
};
new Function('window', 'require', source)(fakeWindow, () => ({}));
const api = definition.factory(() => ({}));
const { computeState, normalizeSchedule, toDraft, fromDraft } = api.__test;

const t = (key) => key;
const at = (month, day, hour, minute) => new Date(2026, month - 1, day, hour, minute, 0).getTime();

const lunchSchedule = normalizeSchedule({
  windows: [{ start: '09:00', end: '12:00' }, { start: '13:30', end: '18:00' }],
  remindMinutes: 30,
});

test('inside a morning window counts only worked seconds', () => {
  const state = computeState(lunchSchedule, at(11, 27, 10, 0), t); // Friday
  assert.equal(state.stage, 'work');
  assert.equal(state.label, 'untilOffWork');
  assert.equal(state.value, '08:00:00');
  assert.equal(state.percent, 13); // 1h of 7.5h worked
});

test('lunch break shows the time until the next window', () => {
  const state = computeState(lunchSchedule, at(11, 27, 12, 30), t);
  assert.equal(state.stage, 'break');
  assert.equal(state.label, 'breakTime');
  assert.equal(state.value, '01:00:00');
  assert.equal(state.percent, 40); // 3h of 7.5h worked
});

test('last window warns inside the reminder lead time', () => {
  const state = computeState(lunchSchedule, at(11, 27, 17, 45), t);
  assert.equal(state.stage, 'work');
  assert.equal(state.label, 'lastCall');
  assert.equal(state.value, '00:15:00');
  assert.equal(state.percent, 96);
});

test('after the last window shows overtime', () => {
  const state = computeState(lunchSchedule, at(11, 27, 19, 0), t);
  assert.equal(state.stage, 'overtime');
  assert.equal(state.value, '+01:00:00');
});

test('before the first window counts down to work', () => {
  const state = computeState(lunchSchedule, at(11, 27, 8, 0), t);
  assert.equal(state.stage, 'before');
  assert.equal(state.value, '01:00:00');
});

test('plain weekend is a rest day', () => {
  const state = computeState(lunchSchedule, at(11, 28, 10, 0), t); // Saturday
  assert.equal(state.stage, 'rest');
  assert.equal(state.label, 'weekend');
});

test('a weekday override replaces the default windows', () => {
  const friday = normalizeSchedule({
    windows: [{ start: '09:00', end: '18:00' }],
    overrides: { 5: [{ start: '09:00', end: '17:00' }] },
    remindMinutes: 30,
  });
  assert.equal(computeState(friday, at(11, 27, 16, 0), t).value, '01:00:00');
  assert.equal(computeState(friday, at(11, 27, 17, 30), t).stage, 'overtime');
});

test('a weekend override turns Saturday into a workday', () => {
  const saturdayWorker = normalizeSchedule({
    windows: [{ start: '09:00', end: '18:00' }],
    overrides: { 6: [{ start: '09:00', end: '12:00' }] },
  });
  const state = computeState(saturdayWorker, at(11, 28, 10, 0), t);
  assert.equal(state.stage, 'work');
  assert.equal(state.value, '02:00:00');
});

test('an empty override marks a rest day', () => {
  const sundayRest = normalizeSchedule({
    windows: [{ start: '09:00', end: '18:00' }],
    overrides: { 0: [] },
  });
  const state = computeState(sundayRest, at(11, 29, 10, 0), t);
  assert.equal(state.stage, 'rest');
  assert.equal(state.label, 'weekend');
});

test('v1 records migrate to a single window', () => {
  const migrated = normalizeSchedule({ start: '09:00', end: '18:00', remindMinutes: 45 });
  assert.equal(migrated.version, 2);
  assert.equal(migrated.windows.length, 1);
  assert.equal(migrated.windows[0].end, '18:00');
  assert.equal(migrated.remindMinutes, 45);
});

test('overlapping windows fall back to the default schedule', () => {
  const broken = normalizeSchedule({ windows: [{ start: '09:00', end: '12:00' }, { start: '11:00', end: '18:00' }] });
  assert.equal(broken.windows.length, 2);
  assert.deepEqual(broken.windows[0], { start: '09:00', end: '11:30' });
  assert.deepEqual(broken.windows[1], { start: '13:00', end: '18:00' });
});

test('the default schedule is a morning and an afternoon window', () => {
  const { DEFAULT_SCHEDULE } = api.__test;
  assert.deepEqual(DEFAULT_SCHEDULE.windows, [
    { start: '09:00', end: '11:30' },
    { start: '13:00', end: '18:00' },
  ]);
  const fresh = normalizeSchedule({});
  assert.deepEqual(fresh.windows, DEFAULT_SCHEDULE.windows);
});

test('draft round-trips windows, overrides and the reminder', () => {
  const source = normalizeSchedule({
    windows: [{ start: '09:00', end: '12:00' }, { start: '13:30', end: '18:00' }],
    overrides: { 5: [{ start: '09:00', end: '17:00' }], 6: [] },
    remindMinutes: 15,
  });
  const restored = normalizeSchedule(fromDraft(toDraft(source)));
  assert.deepEqual(restored.windows, source.windows);
  assert.deepEqual(restored.overrides['5'], source.overrides['5']);
  assert.deepEqual(restored.overrides['6'], []);
  assert.equal(restored.remindMinutes, 15);
});

test('particle settings default, clamp and round-trip', () => {
  const { draftProblem } = api.__test;
  const bare = normalizeSchedule({ windows: [{ start: '09:00', end: '18:00' }] });
  assert.deepEqual(bare.particles, { rate: 50, seconds: 30 });

  const clamped = normalizeSchedule({
    windows: [{ start: '09:00', end: '18:00' }],
    particles: { rate: 9999, seconds: -5 },
  });
  assert.deepEqual(clamped.particles, { rate: 50, seconds: 30 });

  const custom = normalizeSchedule({
    windows: [{ start: '09:00', end: '18:00' }],
    particles: { rate: 120, seconds: 45 },
  });
  assert.deepEqual(custom.particles, { rate: 120, seconds: 45 });
  assert.deepEqual(normalizeSchedule(fromDraft(toDraft(custom))).particles, custom.particles);

  const draft = toDraft(custom);
  draft.particles = { rate: 400, seconds: 10 };
  assert.notEqual(draftProblem(draft, (key) => key), '');
});

test('apply registers the dock row, the settings page and the dock popover', () => {
  const registrations = [];
  const ctx = {
    get: () => undefined,
    effect: (fn) => { fn(); return () => {}; },
    slots: {
      inject: (name, callback) => { callback(); return () => {}; },
      register: (options, component) => {
        registrations.push({ options, component });
        return () => {};
      },
    },
  };
  api.apply(ctx);
  assert.equal(registrations.length, 3);
  assert.deepEqual(
    registrations.map((item) => item.options.name),
    ['conversation.composer.dock', 'settings.section', 'shell.overlay'],
  );
  assert.equal(registrations[0].options.order, 999);
  assert.equal(registrations[1].options.order, 25);
  assert.equal(registrations[2].options.id, 'dsh-gohome-dock-popover');
  assert.equal(registrations[2].options.order, 500);
  // Labels are re-read on every projection; they must not throw before locale mounts.
  const dockLabel = registrations[0].options.label();
  const settingsLabel = registrations[1].options.label();
  assert.ok(typeof dockLabel === 'string' && dockLabel !== 'untilOffWork');
  assert.ok(typeof settingsLabel === 'string' && settingsLabel !== 'nav');
});

test('locale dictionaries register once, once the service arrives', () => {
  const { ensureDictionaries } = api.__test;
  const calls = [];
  const locale = {
    register(namespace, id) {
      calls.push(`${namespace}:${id}`);
      return () => {};
    },
  };
  ensureDictionaries(locale);
  ensureDictionaries(locale);
  assert.deepEqual(calls, [
    'dsh-gohome:en', 'dsh-gohome:en-US',
    'dsh-gohome:zh', 'dsh-gohome:zh-CN',
    'dsh-gohome:ja', 'dsh-gohome:es', 'dsh-gohome:fr',
    'dsh-gohome:de', 'dsh-gohome:ru', 'dsh-gohome:pt', 'dsh-gohome:pt-BR',
  ]);
});

test('particle bursts are deterministic and sized per state', () => {
  const { particleSpecs } = api.__test;
  const off = particleSpecs('off');
  const rest = particleSpecs('break');
  assert.equal(off.length, 36);
  assert.equal(rest.length, 12);
  assert.ok(off.every((spec) => spec.size >= 4 && spec.size <= 10));
  assert.ok(off.every((spec) => spec.left >= 0 && spec.left < 100));
  assert.ok(off.every((spec) => spec.rise >= 0.6 && spec.rise <= 1.15));
  assert.ok(off.every((spec) => spec.duration >= 1400 && spec.duration <= 2440));
  assert.ok(off.every((spec) => Math.abs(spec.drift) <= 0.4));
  assert.ok(off.every((spec) => String(spec.color).startsWith('var(')));
});

test('exactly one effect fires on every entry', () => {
  const { fireEffects, setEffectPlayer } = api.__test;
  const calls = [];
  setEffectPlayer('ribbon', () => { calls.push('ribbon'); return true; });
  setEffectPlayer('bubble', () => { calls.push('bubble'); return true; });
  setEffectPlayer('particle', () => { calls.push('particle'); return true; });
  const t = (key) => key;
  const schedule = { particles: { rate: 50, seconds: 30 }, effect: 'bubble' };

  assert.equal(fireEffects('off', { stage: 'overtime' }, schedule, t), true);
  assert.deepEqual(calls, ['bubble']);
  assert.equal(fireEffects('off', { stage: 'work' }, schedule, t), false);

  calls.length = 0;
  fireEffects('break', { stage: 'break' }, { ...schedule, effect: 'ribbon' }, t);
  assert.deepEqual(calls, ['ribbon']);

  setEffectPlayer('ribbon', null);
  setEffectPlayer('bubble', null);
  setEffectPlayer('particle', null);
});

/** Minimal stateful hook runtime: re-renders on setState so interactions can be tested. */
function makeStatefulRuntime() {
  const hooks = [];
  const effectSlots = [];
  let pendingEffects = [];
  let dirty = false;
  let index = 0;
  const ReactStub = {
    Fragment: Symbol('Fragment'),
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useRef(initial) {
      const slot = index += 1;
      if (!(slot in hooks)) hooks[slot] = { current: initial };
      return hooks[slot];
    },
    useState(initial) {
      const slot = index += 1;
      if (!(slot in hooks)) hooks[slot] = typeof initial === 'function' ? initial() : initial;
      const set = (next) => {
        const value = typeof next === 'function' ? next(hooks[slot]) : next;
        if (value !== hooks[slot]) {
          hooks[slot] = value;
          dirty = true;
        }
      };
      return [hooks[slot], set];
    },
    useEffect(effect, deps) {
      const slot = index += 1;
      pendingEffects.push({ effect, deps, slot });
    },
  };

  function render(component, props) {
    for (let round = 0; round < 40; round += 1) {
      index = 0;
      pendingEffects = [];
      dirty = false;
      const output = component(props);
      for (const entry of pendingEffects) {
        const previous = effectSlots[entry.slot];
        const changed = !previous || !entry.deps || !previous.deps
          || entry.deps.some((dep, at) => dep !== previous.deps[at]);
        if (!changed) continue;
        if (previous && previous.cleanup) previous.cleanup();
        const cleanup = entry.effect();
        effectSlots[entry.slot] = {
          deps: entry.deps,
          cleanup: typeof cleanup === 'function' ? cleanup : null,
        };
      }
      if (!dirty) return output;
    }
    throw new Error('render did not settle');
  }

  return { ReactStub, render };
}

const stateful = makeStatefulRuntime();
let definition2;
const fakeWindow2 = {
  __DSH_GOHOME_TEST__: true,
  __ModuleLoader__: { load(value) { definition2 = value; } },
  addEventListener() {},
  removeEventListener() {},
  localStorage: { getItem: () => null, setItem() {} },
  setInterval: () => 0,
  clearInterval() {},
  setTimeout: () => 0,
  clearTimeout() {},
};
new Function('window', 'require', source)(fakeWindow2, () => stateful.ReactStub);
const api2 = definition2.factory(() => stateful.ReactStub);

test('clicking an effect chip switches the single selection and marks the form dirty', () => {
  const { SettingsPage, normalizeSchedule, DEFAULT_SCHEDULE } = api2.__test;
  const t = (key) => key;
  const schedule = normalizeSchedule(DEFAULT_SCHEDULE);
  assert.equal(schedule.effect, 'ribbon');

  const tree = stateful.render(SettingsPage, { t });
  const collect = (node, match, out) => {
    if (!node) return out;
    if (Array.isArray(node)) { node.forEach((child) => collect(child, match, out)); return out; }
    if (typeof node !== 'object') return out;
    if (match(node)) out.push(node);
    (node.children || []).forEach((child) => collect(child, match, out));
    return out;
  };
  const saveButton = (rendered) => collect(rendered,
    (node) => node.props && node.props.type === 'button'
      && (node.children || []).join('') === 'save', [])[0];

  assert.equal(saveButton(tree).props.disabled, true, 'save starts disabled');

  const radios = collect(tree, (node) => node.props && node.props.role === 'radio', []);
  assert.equal(radios.length, 3);
  const bubble = radios.find((node) => node.children.join('').includes('effectBubble'));
  assert.ok(bubble, 'expected a bubble radio');
  bubble.props.onClick();

  const after = stateful.render(SettingsPage, { t });
  const checked = collect(after,
    (node) => node.props && node.props.role === 'radio' && node.props['aria-checked'] === 'true', []);
  assert.deepEqual(checked.map((node) => node.children.join('')), ['effectBubble']);
  assert.equal(saveButton(after).props.disabled, false, 'save enables after a change');
});

test('bubble playback is a no-op without a document', () => {
  const { playBubble } = api.__test;
  assert.equal(playBubble('break', 'hello'), false);
});

test('effect selection normalizes to exactly one id', () => {
  const { normalizeEffect } = api.__test;
  assert.equal(normalizeEffect(undefined), 'ribbon');
  assert.equal(normalizeEffect('particle'), 'particle');
  assert.equal(normalizeEffect('bogus'), 'ribbon');
  assert.equal(normalizeEffect(['bubble', 'particle']), 'bubble');
  assert.equal(normalizeEffect([]), 'ribbon');
});

test('stage transitions report how long the stage has lasted', () => {
  const breakState = computeState(lunchSchedule, at(11, 27, 12, 30), t);
  assert.equal(breakState.stage, 'break');
  assert.equal(breakState.since, 1800);
  const offState = computeState(lunchSchedule, at(11, 27, 19, 0), t);
  assert.equal(offState.stage, 'overtime');
  assert.equal(offState.since, 3600);
  const workState = computeState(lunchSchedule, at(11, 27, 10, 0), t);
  assert.equal(workState.stage, 'work');
  assert.equal(workState.since, 3600);
});

test('every dictionary carries exactly the same keys', () => {
  const { DICTS } = api.__test;
  const baseline = Object.keys(DICTS.en).sort();
  for (const id of Object.keys(DICTS)) {
    assert.deepEqual(Object.keys(DICTS[id]).sort(), baseline, `dictionary ${id} differs`);
  }
  assert.deepEqual(Object.keys(DICTS).sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
});