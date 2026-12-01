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
const fakeWindow = {
  __DSH_GOHOME_TEST__: true,
  __ModuleLoader__: { load(value) { definition = value; } },
  addEventListener() {},
  removeEventListener() {},
  localStorage: { getItem: () => null, setItem() {} },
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
    'dsh-gohome:zh', 'dsh-gohome:zh-CN', 'dsh-gohome:en', 'dsh-gohome:en-US',
  ]);
});

test('both dictionaries carry exactly the same keys', () => {
  const { DICTS } = api.__test;
  assert.deepEqual(Object.keys(DICTS.zh).sort(), Object.keys(DICTS.en).sort());
});