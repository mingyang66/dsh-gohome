window.__ModuleLoader__.load({
  id: 'dsh-gohome',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'dsh-gohome';
    const STORAGE_KEY = 'dsh-gohome:work-hours';
    const LEGACY_STORAGE_KEY = 'dsh-timer:work-hours';
    const SCHEMA_VERSION = 2;
    const DEFAULT_SCHEDULE = {
      version: SCHEMA_VERSION,
      windows: [{ start: '09:00', end: '11:30' }, { start: '13:00', end: '18:00' }],
      overrides: {},
      remindMinutes: 30,
    };
    const FINAL_CALL_SECONDS = 5 * 60;
    const REMIND_MAX_MINUTES = 120;
    const MAX_WINDOWS = 4;
    const FLASH_MS = 6000;
    const BRAND = 'var(--dsw-alias-brand-primary)';
    const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

    const DICTS = {
      en: {
        untilOffWork: 'Until off work',
        untilWork: 'Until work starts',
        overtime: 'Overtime',
        endNow: 'Time to go',
        lastCall: 'Wrapping up',
        breakTime: 'Break',
        rest: 'Rest day',
        weekend: 'Weekend',
        progress: 'Progress',
        remind: 'Remind me',
        minutes: 'min',
        remindError: 'Reminder must be 0-120 minutes',
        weekdays: 'Workday',
        startLabel: 'Start',
        endLabel: 'End',
        save: 'Save',
        rangeError: 'End must be later than start',
        emptyError: 'Fill in both times first',
        overlapError: 'Work windows must not overlap',
        windowError: 'Keep at least one work window',
        overrideError: 'Each day may be overridden once',
        saveFailed: 'Could not write browser storage; this session only',
        nav: 'Timer settings',
        settingsDesc: 'Set when you work. The countdown follows these windows, so a lunch break does not count as work.',
        windowsTitle: 'Work windows',
        windowsSub: 'Mon-Fri default',
        windowsHint: 'The gaps between windows are treated as breaks.',
        overridesTitle: 'Exceptions',
        overridesSub: 'per weekday',
        overridesHint: 'A day listed here ignores the windows above.',
        overridesEmpty: 'No exceptions yet — Monday to Friday use the windows above.',
        addWindow: 'Add a window',
        addOverride: 'Add an exception',
        remove: 'Remove',
        restDay: 'Day off',
        workDay: 'Working',
        day0: 'Sun', day1: 'Mon', day2: 'Tue', day3: 'Wed', day4: 'Thu', day5: 'Fri', day6: 'Sat',
        remindHint: '0 turns reminders off. A last pulse fires 5 minutes before the end.',
        windowsLabel: 'Windows',
        breakLabel: 'Break',
        hoursWord: 'h',
        totalWork: 'Workload',
        resetButton: 'Reset to defaults',
        saved: 'Saved',
        reset: 'Defaults restored',
        now: 'Now',
        today: 'Today',
        storageNote: 'Stored in this browser only; another browser starts from 09:00-11:30 + 13:00-18:00.',
      },
      zh: {
        untilOffWork: '距离下班',
        untilWork: '距离上班',
        overtime: '加班',
        endNow: '该下班了',
        lastCall: '即将下班',
        breakTime: '午休',
        rest: '休息日',
        weekend: '周末休息',
        progress: '进度',
        remind: '提前提醒',
        minutes: '分钟',
        remindError: '提醒需在 0-120 分钟之间',
        weekdays: '工作日',
        startLabel: '开始',
        endLabel: '结束',
        save: '保存',
        rangeError: '结束时间需晚于开始时间',
        emptyError: '请先填写起止时间',
        overlapError: '工作时段不能重叠',
        windowError: '至少保留一个工作时段',
        overrideError: '同一天只能设置一次',
        saveFailed: '未能写入浏览器存储，仅本次有效',
        nav: '计时配置',
        settingsDesc: '设定你的工作时间。倒计时按这些时段走，午休不计入工时。',
        windowsTitle: '工作时段',
        windowsSub: '周一至周五默认',
        windowsHint: '两个时段之间的空档按午休处理。',
        overridesTitle: '例外',
        overridesSub: '按周几',
        overridesHint: '出现在这里的日子不再使用上面的时段。',
        overridesEmpty: '暂无例外，周一到周五都按上面的时段。',
        addWindow: '添加时段',
        addOverride: '添加例外',
        remove: '删除',
        restDay: '休息',
        workDay: '上班',
        day0: '周日', day1: '周一', day2: '周二', day3: '周三', day4: '周四', day5: '周五', day6: '周六',
        remindHint: '0 表示关闭；最后 5 分钟还会再提醒一次。',
        windowsLabel: '时段',
        breakLabel: '午休',
        hoursWord: '小时',
        totalWork: '工时',
        resetButton: '恢复默认',
        saved: '已保存',
        reset: '已恢复默认',
        now: '当前',
        today: '今天',
        storageNote: '仅保存在本浏览器；换浏览器会从默认的 09:00-11:30 + 13:00-18:00 开始。',
      },
    };

    /** English is the baseline vocabulary, so a missing locale service stays readable. */
    /**
     * Until the locale service exists, follow the host page's own language
     * (the app sets <html lang>) before the browser preference, so the plugin
     * never disagrees with the surrounding UI.
     */
    const FALLBACK = (function () {
      try {
        const htmlLang = (typeof document !== 'undefined' && document.documentElement
          && document.documentElement.lang) || '';
        const navLang = (typeof navigator !== 'undefined' && navigator.language) || '';
        const language = htmlLang || navLang;
        if (/^zh/i.test(language)) return DICTS.zh;
        if (language) return DICTS.en;
        return DICTS.zh;
      } catch (error) {
        return DICTS.en;
      }
    })();

    const fallbackTranslate = function (key) {
      return FALLBACK[key] === undefined ? key : FALLBACK[key];
    };

    /** The dictionaries belong to one namespace for the whole module generation. */
    let dictionariesReady = false;

    function ensureDictionaries(locale) {
      if (dictionariesReady || !locale || typeof locale.register !== 'function') return;
      try {
        // Register the plain ids and their regional aliases: a host that reports
        // `zh-CN`/`en-US` must resolve our namespace too.
        for (const id of ['zh', 'zh-CN', 'en', 'en-US']) {
          const dict = /^zh/i.test(id) ? DICTS.zh : DICTS.en;
          try {
            locale.register(NS, id, dict);
          } catch (error) {
            // That id may already be owned by an earlier generation.
          }
        }
      } finally {
        dictionariesReady = true;
      }
    }

    const CSS = [
      '.dsh-gohome{display:flex;align-items:center;gap:8px;padding:1px 4px;min-width:0;order:9999;',
      'font-size:calc(var(--dsh-content-font-size-secondary,13px) - 1px);',
      'line-height:calc(20px + var(--dsh-content-font-delta-secondary,0px));',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));',
      'font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}',
      '.dsh-gohome__row{display:flex;align-items:center;gap:8px;min-width:0;padding:0;border:0;',
      'background:none;font:inherit;color:inherit;cursor:pointer;border-radius:6px}',
      '.dsh-gohome__row:hover .dsh-gohome__label{color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome__row:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.dsh-gohome__label{flex:0 0 auto;overflow:hidden;text-overflow:ellipsis}',
      '.dsh-gohome__value{flex:0 0 auto;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome--flash .dsh-gohome__value{animation:dsh-gohome-pulse .7s ease-in-out 5}',
      '@keyframes dsh-gohome-pulse{0%,100%{opacity:1}50%{opacity:.3}}',
      '@media (prefers-reduced-motion:reduce){.dsh-gohome--flash .dsh-gohome__value{animation:none;text-decoration:underline}}',
      '.dsh-gohome-page{display:flex;flex-direction:column;gap:14px;max-width:600px;padding:4px 0 16px;',
      'font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
      '.dsh-gohome-page__title{margin:0;font-size:16px;line-height:24px;font-weight:500;',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-page__desc{margin:0;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-card{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:12px;',
      'border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}',
      '.dsh-gohome-card__head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
      '.dsh-gohome-card__title{margin:0;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-card__hint{margin:0;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-preview__label{font-size:13px;color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-preview__value{font-size:26px;line-height:32px;font-weight:600;',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-meter{height:6px;border-radius:999px;overflow:hidden;',
      'background:var(--dsw-alias-border-l3,var(--dsw-alias-border-l1))}',
      '.dsh-gohome-meter__fill{display:block;height:100%;border-radius:999px;',
      'background:var(--dsw-alias-brand-primary);transition:width .4s linear}',
      '.dsh-gohome-meter--inline{flex:1 1 auto;min-width:56px;margin:0 2px}',
      '.dsh-gohome-row{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}',
      '.dsh-gohome-row__arrow{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-time{box-sizing:border-box;width:104px;height:32px;padding:0 8px;border-radius:8px;font:inherit;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));',
      'background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-time:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-day{box-sizing:border-box;width:92px;height:32px;padding:0 6px;border-radius:8px;font:inherit;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));',
      'background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-day:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-num{box-sizing:border-box;width:72px;height:32px;padding:0 8px;border-radius:8px;font:inherit;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));',
      'background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-num:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-iconbtn{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;cursor:pointer;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));background:transparent;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2));',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-iconbtn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-switch{height:28px;padding:0 10px;border-radius:999px;font:inherit;font-size:12px;cursor:pointer;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));background:transparent;',
      'color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-switch[aria-checked="true"]{border-color:transparent;',
      'background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-bg-base)}',
      '.dsh-gohome-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-add{width:100%;height:34px;border-radius:8px;font:inherit;cursor:pointer;',
      'border:1px dashed var(--dsw-alias-border-l2);background:transparent;',
      'color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-add:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2));',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-add:disabled{opacity:.4;cursor:default}',
      '.dsh-gohome-add:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dsh-gohome-primary{box-sizing:border-box;height:34px;padding:0 16px;border-radius:8px;font:inherit;cursor:pointer;',
      'border:0;background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary));',
      'color:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-base))}',
      '.dsh-gohome-primary:disabled{opacity:.4;cursor:default}',
      '.dsh-gohome-primary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.dsh-gohome-quiet{box-sizing:border-box;height:34px;padding:0 12px;border-radius:8px;font:inherit;cursor:pointer;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));background:transparent;',
      'color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-quiet:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2));',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-quiet:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-banner{margin:0;padding:8px 10px;border-radius:8px;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2)}',
      '.dsh-gohome-feedback{margin:0;font-size:12px;color:var(--dsw-alias-state-success-primary)}',
      '.dsh-gohome-hint{margin:0;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '@media (max-width:520px){.dsh-gohome-time{width:96px}.dsh-gohome-card{padding:12px}}',
      '.dsh-gohome-pop{position:fixed;pointer-events:auto;min-width:236px;max-width:320px;padding:12px 14px;',
      'border-radius:12px;background:var(--dsw-alias-bg-layer-1);',
      'border:0.5px solid var(--dsw-alias-border-l2);',
      'box-shadow:0 8px 24px rgba(0,0,0,.12);color:var(--dsw-alias-label-secondary);',
      'font-size:12px;line-height:18px;display:flex;flex-direction:column;gap:8px;font-variant-numeric:tabular-nums}',
      '.dsh-gohome-pop__head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}',
      '.dsh-gohome-pop__label{color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-pop__value{font-size:18px;line-height:26px;font-weight:600;',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-pop__divider{height:1px;margin:0 -14px;border:0;',
      'background:var(--dsw-alias-border-l2)}',
      '.dsh-gohome-pop__row{display:flex;align-items:baseline;justify-content:space-between;gap:12px}',
      '.dsh-gohome-pop__k{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-pop__v{color:var(--dsw-alias-label-primary)}',
    ].join('');

    function pad2(value) {
      return value < 10 ? '0' + value : String(value);
    }

    function formatClock(totalSeconds) {
      const seconds = Math.max(0, Math.floor(totalSeconds));
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds % 60);
    }

    function toSeconds(hhmm) {
      const text = String(hhmm || '');
      if (!TIME_PATTERN.test(text)) return NaN;
      const parts = text.split(':');
      return (Number(parts[0]) * 60 + Number(parts[1])) * 60;
    }

    function isValidWindow(window) {
      if (!window || typeof window !== 'object') return false;
      const start = toSeconds(window.start);
      const end = toSeconds(window.end);
      return Number.isFinite(start) && Number.isFinite(end) && start < end;
    }

    function isEmptyValue(value) {
      return !String(value || '').trim();
    }

    /** Reminder minutes arrive as strings from number inputs and as absent from older records. */
    function normalizeRemind(value) {
      const minutes = Math.round(Number(value));
      if (!Number.isFinite(minutes) || minutes < 0 || minutes > REMIND_MAX_MINUTES) {
        return DEFAULT_SCHEDULE.remindMinutes;
      }
      return minutes;
    }

    function dayKey(day) {
      return String(day);
    }

    function sortWindows(windows) {
      return windows.slice().sort(function (a, b) {
        return toSeconds(a.start) - toSeconds(b.start);
      });
    }

    function windowsOverlap(windows) {
      const sorted = sortWindows(windows);
      for (let i = 1; i < sorted.length; i += 1) {
        if (toSeconds(sorted[i].start) < toSeconds(sorted[i - 1].end)) return true;
      }
      return false;
    }

    function normalizeSchedule(input) {
      if (!input || typeof input !== 'object') {
        return { ...DEFAULT_SCHEDULE, windows: DEFAULT_SCHEDULE.windows.slice() };
      }
      let windows = Array.isArray(input.windows) && input.windows.length
        ? sortWindows(input.windows.filter(isValidWindow))
        : null;
      // v1 records carried a single window; carry it forward as one segment.
      if (!windows && isValidWindow(input)) windows = [{ start: input.start, end: input.end }];
      if (!windows || !windows.length || windowsOverlap(windows)) {
        windows = DEFAULT_SCHEDULE.windows.slice();
      }
      const overrides = {};
      const raw = input.overrides && typeof input.overrides === 'object' ? input.overrides : {};
      for (const key of Object.keys(raw)) {
        if (!/^[0-6]$/.test(key)) continue;
        const list = Array.isArray(raw[key]) ? raw[key] : [];
        const clean = sortWindows(list.filter(isValidWindow));
        // An empty override means "rest day"; keep it, drop overlapping ones.
        if (clean.length && windowsOverlap(clean)) continue;
        overrides[key] = clean;
      }
      return {
        version: SCHEMA_VERSION,
        windows,
        overrides,
        remindMinutes: normalizeRemind(input.remindMinutes),
      };
    }

    function scheduleForDay(schedule, weekday) {
      const key = dayKey(weekday);
      if (Object.prototype.hasOwnProperty.call(schedule.overrides, key)) return schedule.overrides[key];
      if (weekday >= 1 && weekday <= 5) return schedule.windows;
      return [];
    }

    function readSchedule() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
          || window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (!raw) return normalizeSchedule(DEFAULT_SCHEDULE);
        return normalizeSchedule(JSON.parse(raw));
      } catch (error) {
        // Unreadable storage keeps the defaults; the row must still render.
        return normalizeSchedule(DEFAULT_SCHEDULE);
      }
    }

    /** @returns {boolean} whether the value reached browser storage. */
    function writeSchedule(schedule) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
        return true;
      } catch (error) {
        return false;
      }
    }

    /** One shared copy so two mounted composers and the settings page agree. */
    const listeners = new Set();
    let sharedSchedule = null;

    function getSchedule() {
      if (!sharedSchedule) sharedSchedule = readSchedule();
      return sharedSchedule;
    }

    function setSchedule(next) {
      sharedSchedule = normalizeSchedule(next);
      const persisted = writeSchedule(sharedSchedule);
      listeners.forEach(function (notify) { notify(sharedSchedule); });
      return persisted;
    }

    function subscribeSchedule(notify) {
      listeners.add(notify);
      return function () { listeners.delete(notify); };
    }

    function reloadFromStorage() {
      sharedSchedule = readSchedule();
      listeners.forEach(function (notify) { notify(sharedSchedule); });
    }

    /**
     * The dock row opens a small panel rendered by the frame-wide overlay slot,
     * so the popover escapes the composer's stacking and overflow context.
     */
    const popoverListeners = new Set();
    let popoverState = { open: false, rect: null };

    function setPopover(next) {
      popoverState = next;
      popoverListeners.forEach(function (notify) { notify(popoverState); });
    }

    function togglePopover(rect) {
      setPopover(popoverState.open ? { open: false, rect: null } : { open: true, rect });
    }

    function subscribePopover(notify) {
      popoverListeners.add(notify);
      return function () { popoverListeners.delete(notify); };
    }

    function usePopover() {
      const [state, setLocal] = React.useState(popoverState);
      React.useEffect(function () {
        return subscribePopover(function (next) { setLocal(next); });
      }, []);
      return state;
    }

    function useSchedule() {
      const [schedule, setLocal] = React.useState(getSchedule);
      React.useEffect(function () {
        return subscribeSchedule(function (next) { setLocal(next); });
      }, []);
      return schedule;
    }

    function useNow(intervalMs) {
      const [now, setNow] = React.useState(function () { return Date.now(); });
      React.useEffect(function () {
        const id = window.setInterval(function () { setNow(Date.now()); }, intervalMs);
        return function () { window.clearInterval(id); };
      }, [intervalMs]);
      return now;
    }

    function dayName(t, weekday) {
      return t('day' + weekday);
    }

    function nextWorkday(schedule, weekday) {
      for (let ahead = 1; ahead <= 7; ahead += 1) {
        const day = (weekday + ahead) % 7;
        const windows = scheduleForDay(schedule, day);
        if (windows.length) return { day, start: windows[0].start };
      }
      return null;
    }

    function scheduleText(schedule, weekday, t) {
      const windows = scheduleForDay(schedule, weekday);
      if (!windows.length) return t('rest');
      return windows.map(function (window) { return window.start + '-' + window.end; }).join(' + ');
    }

    /** Shared clock math: the dock row and the settings preview must never disagree. */
    function computeState(schedule, now, t) {
      const date = new Date(now);
      const weekday = date.getDay();
      const nowSeconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
      const windows = scheduleForDay(schedule, weekday);

      if (!windows.length) {
        const next = nextWorkday(schedule, weekday);
        const weekend = weekday === 0 || weekday === 6;
        return {
          stage: 'rest',
          remaining: 0,
          label: weekend ? t('weekend') : t('rest'),
          value: next ? dayName(t, next.day) + ' ' + next.start : t('rest'),
          percent: 0, tone: BRAND, showMeter: false,
        };
      }

      const ranges = windows.map(function (window) {
        return { start: toSeconds(window.start), end: toSeconds(window.end) };
      });
      const firstStart = ranges[0].start;
      const lastEnd = ranges[ranges.length - 1].end;
      const totalWork = ranges.reduce(function (sum, range) { return sum + (range.end - range.start); }, 0);
      let elapsedWork = 0;
      for (const range of ranges) {
        elapsedWork += Math.min(Math.max(nowSeconds - range.start, 0), range.end - range.start);
      }

      if (nowSeconds < firstStart) {
        return {
          stage: 'before', remaining: firstStart - nowSeconds,
          label: t('untilWork'),
          value: formatClock(firstStart - nowSeconds),
          percent: 0, tone: BRAND, showMeter: false,
        };
      }
      if (nowSeconds >= lastEnd) {
        const elapsed = nowSeconds - lastEnd;
        return {
          stage: 'overtime', remaining: 0,
          label: elapsed < 60 ? t('endNow') : t('overtime'),
          value: '+' + formatClock(elapsed),
          percent: 100, tone: BRAND, showMeter: false,
        };
      }

      const percent = totalWork > 0
        ? Math.min(99, Math.max(0, Math.floor((elapsedWork / totalWork) * 100)))
        : 0;
      const inside = ranges.some(function (range) {
        return nowSeconds >= range.start && nowSeconds < range.end;
      });
      if (!inside) {
        const nextRange = ranges.find(function (range) { return nowSeconds < range.start; });
        return {
          stage: 'break', remaining: nextRange ? nextRange.start - nowSeconds : 0,
          label: t('breakTime'),
          value: formatClock(nextRange ? nextRange.start - nowSeconds : 0),
          percent, tone: BRAND, showMeter: true,
        };
      }
      const remaining = lastEnd - nowSeconds;
      const warning = remaining <= schedule.remindMinutes * 60;
      return {
        stage: 'work', remaining,
        label: warning ? t('lastCall') : t('untilOffWork'),
        value: formatClock(remaining),
        percent,
        tone: warning ? 'var(--dsw-alias-state-warn-primary)' : BRAND,
        showMeter: true,
      };
    }

    function Countdown(props) {
      const t = props.t;
      const schedule = useSchedule();
      const now = useNow(1000);
      const pop = usePopover();
      const rowRef = React.useRef(null);
      const [flashUntil, setFlashUntil] = React.useState(0);
      const previous = React.useRef(null);

      const state = computeState(schedule, now, t);
      const flashing = flashUntil > now;
      const weekday = new Date(now).getDay();
      const title = t('weekdays') + ' ' + scheduleText(schedule, weekday, t);

      // Pulse once when a reminder threshold is crossed, and once when the end time passes.
      React.useEffect(function () {
        const prior = previous.current;
        previous.current = { stage: state.stage, remaining: state.remaining };
        if (!prior) return;
        let fired = false;
        if (prior.stage === 'work' && state.stage === 'work') {
          const marks = [schedule.remindMinutes * 60, FINAL_CALL_SECONDS];
          for (const mark of marks) {
            if (mark > 0 && prior.remaining > mark && state.remaining <= mark) {
              fired = true;
              break;
            }
          }
        }
        if (prior.stage !== 'overtime' && state.stage === 'overtime') fired = true;
        if (fired) setFlashUntil(Date.now() + FLASH_MS);
      }, [state.stage, state.remaining, schedule.remindMinutes]);

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: 'dsh-gohome' + (flashing ? ' dsh-gohome--flash' : '') },
          h('button', {
            type: 'button',
            ref: rowRef,
            className: 'dsh-gohome__row',
            'aria-haspopup': 'dialog',
            'aria-expanded': pop.open ? 'true' : 'false',
            title,
            onClick: function () {
              const node = rowRef.current;
              togglePopover(node ? node.getBoundingClientRect() : null);
            },
          },
            h('span', { className: 'dsh-gohome__label' }, state.label),
            h('span', { className: 'dsh-gohome__value' }, state.value),
          ),
        ),
      );
    }

    /** Upward panel anchored to the dock row; rendered by the frame-wide overlay slot. */
    function DockPopover(props) {
      const t = props.t;
      const schedule = useSchedule();
      const now = useNow(1000);
      const pop = usePopover();

      React.useEffect(function () {
        if (!pop.open) return undefined;
        function close() { setPopover({ open: false, rect: null }); }
        function onPointerDown(event) {
          const target = event.target;
          if (target && target.closest
            && (target.closest('.dsh-gohome-pop') || target.closest('.dsh-gohome__row'))) return;
          close();
        }
        function onKey(event) {
          if (event.key === 'Escape') close();
        }
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', close);
        window.addEventListener('scroll', close, true);
        return function () {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKey);
          window.removeEventListener('resize', close);
          window.removeEventListener('scroll', close, true);
        };
      }, [pop.open]);

      if (!pop.open) return null;

      const state = computeState(schedule, now, t);
      const weekday = new Date(now).getDay();
      const windows = scheduleForDay(schedule, weekday);
      const totalMinutes = windows.reduce(function (sum, window) {
        return sum + (toSeconds(window.end) - toSeconds(window.start)) / 60;
      }, 0);
      const breaks = [];
      for (let i = 1; i < windows.length; i += 1) {
        breaks.push(windows[i - 1].end + '–' + windows[i].start);
      }
      const workload = (totalMinutes / 60).toFixed(1).replace(/\.0$/, '') + ' ' + t('hoursWord');
      const windowText = windows.length
        ? windows.map(function (window) { return window.start + '–' + window.end; }).join(' · ')
        : t('rest');
      const rect = pop.rect;
      const style = {
        left: rect ? Math.round(rect.left + rect.width / 2) + 'px' : '50%',
        bottom: rect ? Math.round(window.innerHeight - rect.top + 8) + 'px' : '96px',
        transform: 'translateX(-50%)',
      };

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', {
          className: 'dsh-gohome-pop',
          role: 'dialog',
          'aria-label': t('today') + ' ' + state.label,
          style,
        },
          h('div', { className: 'dsh-gohome-pop__head' },
            h('span', { className: 'dsh-gohome-pop__label' }, state.label),
            h('span', { className: 'dsh-gohome-pop__value' }, state.value),
          ),
          h('div', { className: 'dsh-gohome-pop__divider', 'aria-hidden': true }),
          state.showMeter ? h('div', { className: 'dsh-gohome-pop__row' },
            h('span', { className: 'dsh-gohome-pop__k' }, t('progress')),
            h('span', { className: 'dsh-gohome-meter dsh-gohome-meter--inline', 'aria-hidden': true },
              h('span', {
                className: 'dsh-gohome-meter__fill',
                style: { width: state.percent + '%', background: state.tone },
              })),
            h('span', { className: 'dsh-gohome-pop__v' }, state.percent + '%'),
          ) : null,
          h('div', { className: 'dsh-gohome-pop__row' },
            h('span', { className: 'dsh-gohome-pop__k' }, t('windowsLabel')),
            h('span', { className: 'dsh-gohome-pop__v' }, windowText),
          ),
          breaks.length ? h('div', { className: 'dsh-gohome-pop__row' },
            h('span', { className: 'dsh-gohome-pop__k' }, t('breakLabel')),
            h('span', { className: 'dsh-gohome-pop__v' }, breaks.join(' · ')),
          ) : null,
          h('div', { className: 'dsh-gohome-pop__row' },
            h('span', { className: 'dsh-gohome-pop__k' }, t('totalWork')),
            h('span', { className: 'dsh-gohome-pop__v' }, workload),
          ),
        ),
      );
    }

    function toDraft(schedule) {
      const overrides = Object.keys(schedule.overrides).sort().map(function (key) {
        const windows = schedule.overrides[key];
        const first = windows[0];
        return {
          day: Number(key),
          rest: windows.length === 0,
          start: first ? first.start : '09:00',
          end: first ? first.end : '18:00',
        };
      });
      return {
        windows: schedule.windows.map(function (window) { return { start: window.start, end: window.end }; }),
        overrides,
        remindMinutes: schedule.remindMinutes,
      };
    }

    function fromDraft(draft) {
      const overrides = {};
      for (const row of draft.overrides) {
        overrides[dayKey(row.day)] = row.rest ? [] : [{ start: row.start, end: row.end }];
      }
      return {
        version: SCHEMA_VERSION,
        windows: draft.windows,
        overrides,
        remindMinutes: draft.remindMinutes,
      };
    }

    function draftProblem(draft, t) {
      if (!draft.windows.length) return t('windowError');
      for (const window of draft.windows) {
        if (isEmptyValue(window.start) || isEmptyValue(window.end)) return t('emptyError');
        if (!isValidWindow(window)) return t('rangeError');
      }
      if (windowsOverlap(draft.windows)) return t('overlapError');
      const seen = new Set();
      for (const row of draft.overrides) {
        if (!row.rest) {
          if (isEmptyValue(row.start) || isEmptyValue(row.end)) return t('emptyError');
          if (!isValidWindow(row)) return t('rangeError');
        }
        const key = dayKey(row.day);
        if (seen.has(key)) return t('overrideError');
        seen.add(key);
      }
      const remind = Number(draft.remindMinutes);
      if (!Number.isInteger(remind) || remind < 0 || remind > REMIND_MAX_MINUTES) return t('remindError');
      return '';
    }

    function CloseIcon() {
      return h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', 'aria-hidden': true },
        h('path', {
          d: 'M3 3l6 6M9 3l-6 6', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.4, strokeLinecap: 'round',
        }));
    }

    function SettingsPage(props) {
      const t = props.t;
      const schedule = useSchedule();
      const now = useNow(1000);
      const [draft, setDraft] = React.useState(function () { return toDraft(getSchedule()); });
      const [error, setError] = React.useState('');
      const [feedback, setFeedback] = React.useState('');
      const errorId = 'dsh-gohome-settings-error';

      React.useEffect(function () {
        // A change from another tab or window must not discard a dirty draft.
        setDraft(function (current) {
          const dirty = JSON.stringify(current) !== JSON.stringify(toDraft(schedule));
          return dirty ? current : toDraft(schedule);
        });
      }, [schedule]);

      React.useEffect(function () {
        if (!feedback) return undefined;
        const id = window.setTimeout(function () { setFeedback(''); }, 3000);
        return function () { window.clearTimeout(id); };
      }, [feedback]);

      const state = computeState(schedule, now, t);
      const today = scheduleText(schedule, new Date(now).getDay(), t);
      const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(schedule));

      function mutate(fn) {
        setDraft(function (current) { return fn(current); });
        if (error) setError('');
        if (feedback) setFeedback('');
      }

      function changeWindow(index, field) {
        return function (event) {
          const value = event.target.value;
          mutate(function (current) {
            const windows = current.windows.map(function (window, i) {
              return i === index ? { ...window, [field]: value } : window;
            });
            return { ...current, windows };
          });
        };
      }

      function addWindow() {
        if (draft.windows.length >= MAX_WINDOWS) return;
        mutate(function (current) {
          const last = current.windows[current.windows.length - 1];
          const start = last ? last.end : '13:00';
          const startSeconds = toSeconds(start);
          const endSeconds = Math.min(startSeconds + 3600, 23 * 3600 + 59 * 60);
          const end = pad2(Math.floor(endSeconds / 3600)) + ':' + pad2(Math.floor((endSeconds % 3600) / 60));
          return { ...current, windows: current.windows.concat([{ start, end }]) };
        });
      }

      function removeWindow(index) {
        mutate(function (current) {
          return { ...current, windows: current.windows.filter(function (_, i) { return i !== index; }) };
        });
      }

      function changeOverride(index, field) {
        return function (event) {
          const value = event.target.value;
          mutate(function (current) {
            const overrides = current.overrides.map(function (row, i) {
              return i === index ? { ...row, [field]: value } : row;
            });
            return { ...current, overrides };
          });
        };
      }

      function toggleOverrideRest(index) {
        mutate(function (current) {
          const overrides = current.overrides.map(function (row, i) {
            return i === index ? { ...row, rest: !row.rest } : row;
          });
          return { ...current, overrides };
        });
      }

      function addOverride() {
        if (draft.overrides.length >= 7) return;
        mutate(function (current) {
          const taken = new Set(current.overrides.map(function (row) { return String(row.day); }));
          let day = 5;
          for (let candidate = 1; candidate <= 6; candidate += 1) {
            if (!taken.has(String(candidate))) { day = candidate; break; }
          }
          return {
            ...current,
            overrides: current.overrides.concat([{ day, rest: false, start: '09:00', end: '17:00' }]),
          };
        });
      }

      function removeOverride(index) {
        mutate(function (current) {
          return { ...current, overrides: current.overrides.filter(function (_, i) { return i !== index; }) };
        });
      }

      function save() {
        const problem = draftProblem(draft, t);
        if (problem) {
          setError(problem);
          setFeedback('');
          return;
        }
        const persisted = setSchedule(fromDraft(draft));
        setError('');
        setFeedback(persisted ? t('saved') : t('saveFailed'));
      }

      function reset() {
        setSchedule(DEFAULT_SCHEDULE);
        setDraft(toDraft(normalizeSchedule(DEFAULT_SCHEDULE)));
        setError('');
        setFeedback(t('reset'));
      }

      const preview = h('section', { className: 'dsh-gohome-card dsh-gohome-preview' },
        h('div', { className: 'dsh-gohome-card__head' },
          h('span', { className: 'dsh-gohome-preview__label' }, t('today') + ' · ' + state.label),
          h('span', { className: 'dsh-gohome-card__hint' }, today),
        ),
        h('div', { className: 'dsh-gohome-preview__value' }, state.value),
        state.showMeter
          ? h('div', { className: 'dsh-gohome-meter' },
            h('div', { className: 'dsh-gohome-meter__fill', style: { width: state.percent + '%' } }))
          : null,
        state.showMeter
          ? h('p', { className: 'dsh-gohome-card__hint' }, t('progress') + ' ' + state.percent + '%')
          : null,
      );

      const windowsCard = h('section', { className: 'dsh-gohome-card' },
        h('div', { className: 'dsh-gohome-card__head' },
          h('h3', { className: 'dsh-gohome-card__title' }, t('windowsTitle')),
          h('span', { className: 'dsh-gohome-card__hint' }, t('windowsSub')),
        ),
        draft.windows.map(function (window, index) {
          return h('div', { className: 'dsh-gohome-row', key: 'window-' + index },
            h('input', {
              className: 'dsh-gohome-time',
              type: 'time',
              value: window.start,
              'aria-label': t('startLabel') + ' ' + (index + 1),
              'aria-invalid': error ? true : undefined,
              onChange: changeWindow(index, 'start'),
            }),
            h('span', { className: 'dsh-gohome-row__arrow', 'aria-hidden': true }, '→'),
            h('input', {
              className: 'dsh-gohome-time',
              type: 'time',
              value: window.end,
              'aria-label': t('endLabel') + ' ' + (index + 1),
              'aria-invalid': error ? true : undefined,
              onChange: changeWindow(index, 'end'),
            }),
            draft.windows.length > 1
              ? h('button', {
                type: 'button',
                className: 'dsh-gohome-iconbtn',
                'aria-label': t('remove') + ' ' + (index + 1),
                title: t('remove'),
                onClick: function () { removeWindow(index); },
              }, h(CloseIcon, null))
              : null,
          );
        }),
        h('button', {
          type: 'button',
          className: 'dsh-gohome-add',
          onClick: addWindow,
          disabled: draft.windows.length >= MAX_WINDOWS,
        }, '+ ' + t('addWindow')),
        h('p', { className: 'dsh-gohome-card__hint' }, t('windowsHint')),
      );

      const overridesCard = h('section', { className: 'dsh-gohome-card' },
        h('div', { className: 'dsh-gohome-card__head' },
          h('h3', { className: 'dsh-gohome-card__title' }, t('overridesTitle')),
          h('span', { className: 'dsh-gohome-card__hint' }, t('overridesSub')),
        ),
        draft.overrides.length === 0
          ? h('p', { className: 'dsh-gohome-card__hint' }, t('overridesEmpty'))
          : draft.overrides.map(function (row, index) {
            return h('div', { className: 'dsh-gohome-row', key: 'override-' + index },
              h('select', {
                className: 'dsh-gohome-day',
                value: String(row.day),
                'aria-label': t('overridesTitle'),
                onChange: changeOverride(index, 'day'),
              }, [1, 2, 3, 4, 5, 6, 0].map(function (day) {
                return h('option', { value: String(day), key: day }, dayName(t, day));
              })),
              row.rest
                ? h('span', { className: 'dsh-gohome-card__hint' }, t('restDay'))
                : h(React.Fragment, null,
                  h('input', {
                    className: 'dsh-gohome-time',
                    type: 'time',
                    value: row.start,
                    'aria-label': t('startLabel'),
                    onChange: changeOverride(index, 'start'),
                  }),
                  h('span', { className: 'dsh-gohome-row__arrow', 'aria-hidden': true }, '→'),
                  h('input', {
                    className: 'dsh-gohome-time',
                    type: 'time',
                    value: row.end,
                    'aria-label': t('endLabel'),
                    onChange: changeOverride(index, 'end'),
                  }),
                ),
              h('button', {
                type: 'button',
                className: 'dsh-gohome-switch',
                role: 'switch',
                'aria-checked': row.rest ? 'true' : 'false',
                onClick: function () { toggleOverrideRest(index); },
              }, t('restDay')),
              h('button', {
                type: 'button',
                className: 'dsh-gohome-iconbtn',
                'aria-label': t('remove') + ' ' + dayName(t, row.day),
                title: t('remove'),
                onClick: function () { removeOverride(index); },
              }, h(CloseIcon, null)),
            );
          }),
        h('button', {
          type: 'button',
          className: 'dsh-gohome-add',
          onClick: addOverride,
          disabled: draft.overrides.length >= 7,
        }, '+ ' + t('addOverride')),
        h('p', { className: 'dsh-gohome-card__hint' }, t('overridesHint')),
      );

      const remindCard = h('section', { className: 'dsh-gohome-card' },
        h('div', { className: 'dsh-gohome-card__head' },
          h('h3', { className: 'dsh-gohome-card__title' }, t('remind')),
          h('span', { className: 'dsh-gohome-card__hint' }, t('minutes')),
        ),
        h('div', { className: 'dsh-gohome-row' },
          h('input', {
            className: 'dsh-gohome-num',
            type: 'number',
            min: 0,
            max: REMIND_MAX_MINUTES,
            step: 5,
            value: draft.remindMinutes,
            'aria-label': t('remind'),
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? errorId : undefined,
            onChange: function (event) {
              const value = event.target.value;
              mutate(function (current) { return { ...current, remindMinutes: value }; });
            },
          }),
          h('span', { className: 'dsh-gohome-card__hint' }, t('minutes')),
        ),
        h('p', { className: 'dsh-gohome-card__hint' }, t('remindHint')),
      );

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('section', { className: 'dsh-gohome-page' },
          h('div', null,
            h('h2', { className: 'dsh-gohome-page__title' }, t('nav')),
            h('p', { className: 'dsh-gohome-page__desc' }, t('settingsDesc')),
          ),
          preview,
          windowsCard,
          overridesCard,
          remindCard,
          error ? h('p', { className: 'dsh-gohome-banner', id: errorId, role: 'alert' }, error) : null,
          h('div', { className: 'dsh-gohome-actions' },
            h('button', {
              type: 'button',
              className: 'dsh-gohome-primary',
              onClick: save,
              disabled: !dirty,
            }, t('save')),
            h('button', { type: 'button', className: 'dsh-gohome-quiet', onClick: reset }, t('resetButton')),
            feedback ? h('span', { className: 'dsh-gohome-feedback', role: 'status' }, feedback) : null,
          ),
          h('p', { className: 'dsh-gohome-hint' }, t('storageNote')),
        ),
      );
    }

    const api = {
      inject: ['slots'],
      apply(ctx) {
        /** The locale service can mount after this module; never cache a miss. */
        function readLocale() {
          const locale = ctx.get('locale');
          return locale && typeof locale.bind === 'function' ? locale : null;
        }

        /** Binds once the service appears, and re-renders on later locale switches. */
        function useLateLocale() {
          const [locale, setLocale] = React.useState(readLocale);
          const [, setRevision] = React.useState(0);

          React.useEffect(function () {
            if (locale) return undefined;
            const id = window.setInterval(function () {
              const found = readLocale();
              if (found) {
                window.clearInterval(id);
                setLocale(found);
              }
            }, 500);
            return function () { window.clearInterval(id); };
          }, [locale]);

          React.useEffect(function () {
            if (!locale) return undefined;
            ensureDictionaries(locale);
            // Repaint once the dictionaries exist, so the first frame is not stuck
            // on the fallback vocabulary.
            setRevision(function (count) { return count + 1; });
            if (typeof locale.subscribe !== 'function') return undefined;
            return locale.subscribe(function () {
              setRevision(function (count) { return count + 1; });
            });
          }, [locale]);

          return locale;
        }

        // Another window or the settings modal may change the value; keep this page in step.
        ctx.effect(function () {
          function onStorage(event) {
            if (event.key === STORAGE_KEY || event.key === null) reloadFromStorage();
          }
          window.addEventListener('storage', onStorage);
          return function () { window.removeEventListener('storage', onStorage); };
        }, 'dsh-gohome storage sync');

        /** Slot labels are re-read on every projection, so resolve the locale each time. */
        function labelText(key) {
          const locale = readLocale();
          if (locale) return locale.bind(NS)(key);
          return fallbackTranslate(key);
        }

        function Entry() {
          const locale = useLateLocale();
          return h(Countdown, { t: locale ? locale.bind(NS) : fallbackTranslate });
        }

        function SettingsEntry() {
          const locale = useLateLocale();
          return h(SettingsPage, { t: locale ? locale.bind(NS) : fallbackTranslate });
        }

        ctx.slots.inject('conversation.composer.dock', function () {
          return ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'dsh-gohome',
            order: 999,
            label: function () { return labelText('untilOffWork'); },
          }, Entry);
        });

        ctx.slots.inject('settings.section', function () {
          return ctx.slots.register({
            name: 'settings.section',
            id: 'dsh-gohome',
            order: 25,
            label: function () { return labelText('nav'); },
          }, SettingsEntry);
        });

        function PopoverEntry() {
          const locale = useLateLocale();
          return h(DockPopover, { t: locale ? locale.bind(NS) : fallbackTranslate });
        }

        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'dsh-gohome-dock-popover',
            order: 500,
          }, PopoverEntry);
        });
      },
    };

    // Test seam: absent in the browser, where the flag is undefined.
    if (window.__DSH_GOHOME_TEST__) {
      api.__test = {
        computeState,
        normalizeSchedule,
        scheduleForDay,
        toDraft,
        fromDraft,
        ensureDictionaries,
        DICTS,
        DEFAULT_SCHEDULE,
        SCHEMA_VERSION,
      };
    }

    return api;
  },
});