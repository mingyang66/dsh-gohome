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
      particles: { rate: 50, seconds: 30 },
      effect: 'ribbon',
    };
    const FINAL_CALL_SECONDS = 5 * 60;
    const REMIND_MAX_MINUTES = 120;
    const MAX_WINDOWS = 4;
    const FLASH_MS = 6000;
    const EFFECT_IDS = ['ribbon', 'bubble', 'particle'];
    const DEFAULT_EFFECT = 'ribbon';
    const PARTICLE_OFF = 36;
    const PARTICLE_BREAK = 12;
    const PARTICLE_TICK_MS = 180;
    const MAX_LIVE_NODES = 200;
    const PARTICLE_RATE_MIN = 5;
    const PARTICLE_RATE_MAX = 300;
    const PARTICLE_SECONDS_MIN = 5;
    const PARTICLE_SECONDS_MAX = 120;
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
        nav: 'Work hours',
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
        particleRate: 'Per second',
        particleSeconds: 'Seconds',
        particleError: 'Particles: 5-300 per second, 5-120 seconds',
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
        breakToast: 'Break time, take a rest',
        offToast: 'Work is over. Well done today',
        effectsLabel: 'Effects',
        effectRibbon: 'Ribbons',
        effectBubble: 'Bubble',
        effectParticle: 'Particles',
        ratePrefix: 'Per second',
        rateUnit: '',
        durationPrefix: 'Lasts',
        durationUnit: 's',
        fxTry: 'Try it',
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
        nav: '上班配置',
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
        particleRate: '每秒数量',
        particleSeconds: '持续秒数',
        particleError: '粒子数量需 5–300 个/秒，时长需 5–120 秒',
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
        breakToast: '午休时间，去休息吧',
        offToast: '下班了，今天辛苦了',
        effectsLabel: '特效',
        effectRibbon: '彩带',
        effectBubble: '气泡',
        effectParticle: '粒子',
        ratePrefix: '每秒',
        rateUnit: '个',
        durationPrefix: '持续',
        durationUnit: '秒',
        fxTry: '试放',
      },
      ja: {
        untilOffWork: '退勤まで',
        untilWork: '始業まで',
        overtime: '残業',
        endNow: '退勤時間',
        lastCall: 'まもなく退勤',
        breakTime: '休憩',
        rest: '休みの日',
        weekend: '週末',
        progress: '進捗',
        remind: '事前に通知',
        minutes: '分',
        remindError: '通知は 0〜120 分で指定してください',
        weekdays: '勤務日',
        startLabel: '開始',
        endLabel: '終了',
        save: '保存',
        rangeError: '終了は開始より後にしてください',
        emptyError: '開始と終了を入力してください',
        overlapError: '勤務時間帯は重複できません',
        windowError: '勤務時間帯を1つ以上残してください',
        overrideError: '同じ曜日は1回だけ設定できます',
        saveFailed: 'ブラウザ保存に失敗しました（今回のみ有効）',
        nav: '勤務設定',
        windowsTitle: '勤務時間帯',
        windowsSub: '月〜金の既定',
        windowsHint: '時間帯の間は休憩として扱います。',
        overridesTitle: '例外',
        overridesSub: '曜日ごと',
        overridesHint: 'ここにある曜日は上の時間帯を使いません。',
        overridesEmpty: '例外はまだありません。月〜金は上の時間帯を使います。',
        addWindow: '時間帯を追加',
        addOverride: '例外を追加',
        remove: '削除',
        restDay: '休み',
        workDay: '勤務',
        day0: '日', day1: '月', day2: '火', day3: '水', day4: '木', day5: '金', day6: '土',
        remindHint: '0 で無効。終了5分前にもう一度通知します。',
        particleRate: '1秒あたり',
        particleSeconds: '秒数',
        particleError: 'パーティクルは 1秒 5〜300 個、5〜120 秒で指定してください',
        windowsLabel: '時間帯',
        breakLabel: '休憩',
        hoursWord: '時間',
        totalWork: '勤務時間',
        resetButton: '既定に戻す',
        saved: '保存しました',
        reset: '既定に戻しました',
        now: '現在',
        today: '今日',
        storageNote: 'このブラウザにのみ保存されます。別のブラウザでは 09:00-11:30 + 13:00-18:00 から始まります。',
        breakToast: '休憩時間です、少し休みましょう',
        offToast: '退勤です、お疲れさまでした',
        effectsLabel: 'エフェクト',
        effectRibbon: 'リボン',
        effectBubble: 'バブル',
        effectParticle: 'パーティクル',
        ratePrefix: '1秒あたり',
        rateUnit: '個',
        durationPrefix: '継続',
        durationUnit: '秒',
        fxTry: '試す',
      },
      es: {
        untilOffWork: 'Para salir',
        untilWork: 'Para entrar',
        overtime: 'Horas extra',
        endNow: 'Hora de salir',
        lastCall: 'Casi listo',
        breakTime: 'Descanso',
        rest: 'Día libre',
        weekend: 'Fin de semana',
        progress: 'Progreso',
        remind: 'Avisar antes',
        minutes: 'min',
        remindError: 'El aviso debe estar entre 0 y 120 minutos',
        weekdays: 'Laborable',
        startLabel: 'Inicio',
        endLabel: 'Fin',
        save: 'Guardar',
        rangeError: 'El fin debe ser posterior al inicio',
        emptyError: 'Completa ambas horas',
        overlapError: 'Los intervalos no pueden solaparse',
        windowError: 'Mantén al menos un intervalo',
        overrideError: 'Cada día admite una excepción',
        saveFailed: 'No se pudo guardar en el navegador; solo esta sesión',
        nav: 'Horario de trabajo',
        windowsTitle: 'Intervalos de trabajo',
        windowsSub: 'Lun-Vie por defecto',
        windowsHint: 'Los huecos entre intervalos cuentan como descanso.',
        overridesTitle: 'Excepciones',
        overridesSub: 'por día',
        overridesHint: 'Un día aquí ignora los intervalos de arriba.',
        overridesEmpty: 'Sin excepciones: de lunes a viernes se usan los intervalos de arriba.',
        addWindow: 'Añadir intervalo',
        addOverride: 'Añadir excepción',
        remove: 'Quitar',
        restDay: 'Libre',
        workDay: 'Trabajo',
        day0: 'Dom', day1: 'Lun', day2: 'Mar', day3: 'Mié', day4: 'Jue', day5: 'Vie', day6: 'Sáb',
        remindHint: '0 desactiva los avisos. Un último aviso 5 minutos antes del final.',
        particleRate: 'Por segundo',
        particleSeconds: 'Segundos',
        particleError: 'Partículas: 5-300 por segundo, 5-120 segundos',
        windowsLabel: 'Intervalos',
        breakLabel: 'Descanso',
        hoursWord: 'h',
        totalWork: 'Carga',
        resetButton: 'Restablecer',
        saved: 'Guardado',
        reset: 'Valores por defecto',
        now: 'Ahora',
        today: 'Hoy',
        storageNote: 'Solo en este navegador; otro empieza en 09:00-11:30 + 13:00-18:00.',
        breakToast: 'Hora del descanso, descansa un poco',
        offToast: 'Jornada terminada. Buen trabajo hoy',
        effectsLabel: 'Efectos',
        effectRibbon: 'Cintas',
        effectBubble: 'Burbuja',
        effectParticle: 'Partículas',
        ratePrefix: 'Por segundo',
        rateUnit: '',
        durationPrefix: 'Duración',
        durationUnit: 's',
        fxTry: 'Probar',
      },
      fr: {
        untilOffWork: 'Avant la sortie',
        untilWork: "Avant l'arrivée",
        overtime: 'Heures sup.',
        endNow: "C'est l'heure",
        lastCall: 'Bientôt fini',
        breakTime: 'Pause',
        rest: 'Jour de repos',
        weekend: 'Week-end',
        progress: 'Progression',
        remind: 'Prévenir',
        minutes: 'min',
        remindError: 'Le rappel doit être entre 0 et 120 minutes',
        weekdays: 'Jour ouvré',
        startLabel: 'Début',
        endLabel: 'Fin',
        save: 'Enregistrer',
        rangeError: 'La fin doit suivre le début',
        emptyError: 'Renseignez les deux heures',
        overlapError: 'Les plages ne doivent pas se chevaucher',
        windowError: 'Gardez au moins une plage',
        overrideError: 'Une seule exception par jour',
        saveFailed: 'Écriture impossible ; valable pour cette session',
        nav: 'Horaires de travail',
        windowsTitle: 'Plages de travail',
        windowsSub: 'Lun-Ven par défaut',
        windowsHint: 'Les écarts entre plages sont des pauses.',
        overridesTitle: 'Exceptions',
        overridesSub: 'par jour',
        overridesHint: 'Un jour listé ici ignore les plages ci-dessus.',
        overridesEmpty: "Aucune exception : du lundi au vendredi, les plages ci-dessus s'appliquent.",
        addWindow: 'Ajouter une plage',
        addOverride: 'Ajouter une exception',
        remove: 'Supprimer',
        restDay: 'Repos',
        workDay: 'Travail',
        day0: 'Dim', day1: 'Lun', day2: 'Mar', day3: 'Mer', day4: 'Jeu', day5: 'Ven', day6: 'Sam',
        remindHint: '0 désactive les rappels. Un dernier rappel 5 minutes avant la fin.',
        particleRate: 'Par seconde',
        particleSeconds: 'Secondes',
        particleError: 'Particules : 5-300 par seconde, 5-120 secondes',
        windowsLabel: 'Plages',
        breakLabel: 'Pause',
        hoursWord: 'h',
        totalWork: 'Charge',
        resetButton: 'Réinitialiser',
        saved: 'Enregistré',
        reset: 'Valeurs par défaut',
        now: 'Maintenant',
        today: "Aujourd'hui",
        storageNote: 'Stocké dans ce navigateur ; un autre repart de 09:00-11:30 + 13:00-18:00.',
        breakToast: "C'est la pause, reposez-vous",
        offToast: "Journée terminée. Bravo",
        effectsLabel: 'Effets',
        effectRibbon: 'Rubans',
        effectBubble: 'Bulle',
        effectParticle: 'Particules',
        ratePrefix: 'Par seconde',
        rateUnit: '',
        durationPrefix: 'Durée',
        durationUnit: 's',
        fxTry: 'Essayer',
      },
      de: {
        untilOffWork: 'Bis Feierabend',
        untilWork: 'Bis Arbeitsbeginn',
        overtime: 'Überstunden',
        endNow: 'Feierabend',
        lastCall: 'Gleich Feierabend',
        breakTime: 'Pause',
        rest: 'Ruhetag',
        weekend: 'Wochenende',
        progress: 'Fortschritt',
        remind: 'Erinnern',
        minutes: 'Min.',
        remindError: 'Erinnerung muss 0-120 Minuten sein',
        weekdays: 'Arbeitstag',
        startLabel: 'Start',
        endLabel: 'Ende',
        save: 'Speichern',
        rangeError: 'Ende muss nach dem Start liegen',
        emptyError: 'Bitte beide Zeiten ausfüllen',
        overlapError: 'Arbeitszeiten dürfen sich nicht überschneiden',
        windowError: 'Mindestens ein Zeitfenster behalten',
        overrideError: 'Pro Tag nur eine Ausnahme',
        saveFailed: 'Speichern im Browser fehlgeschlagen; gilt nur für diese Sitzung',
        nav: 'Arbeitszeiten',
        windowsTitle: 'Arbeitszeiten',
        windowsSub: 'Mo-Fr Standard',
        windowsHint: 'Lücken zwischen den Fenstern gelten als Pause.',
        overridesTitle: 'Ausnahmen',
        overridesSub: 'pro Wochentag',
        overridesHint: 'Ein hier gelisteter Tag ignoriert die Fenster oben.',
        overridesEmpty: 'Keine Ausnahmen — Mo bis Fr gelten die Fenster oben.',
        addWindow: 'Fenster hinzufügen',
        addOverride: 'Ausnahme hinzufügen',
        remove: 'Entfernen',
        restDay: 'Frei',
        workDay: 'Arbeit',
        day0: 'So', day1: 'Mo', day2: 'Di', day3: 'Mi', day4: 'Do', day5: 'Fr', day6: 'Sa',
        remindHint: '0 schaltet Erinnerungen aus. 5 Minuten vor Ende kommt ein letzter Hinweis.',
        particleRate: 'Pro Sekunde',
        particleSeconds: 'Sekunden',
        particleError: 'Partikel: 5-300 pro Sekunde, 5-120 Sekunden',
        windowsLabel: 'Fenster',
        breakLabel: 'Pause',
        hoursWord: 'Std.',
        totalWork: 'Arbeitszeit',
        resetButton: 'Zurücksetzen',
        saved: 'Gespeichert',
        reset: 'Standard wiederhergestellt',
        now: 'Jetzt',
        today: 'Heute',
        storageNote: 'Nur in diesem Browser gespeichert; ein anderer startet mit 09:00-11:30 + 13:00-18:00.',
        breakToast: 'Pause — Zeit für eine Auszeit',
        offToast: 'Feierabend. Gut gemacht heute',
        effectsLabel: 'Effekte',
        effectRibbon: 'Bänder',
        effectBubble: 'Blase',
        effectParticle: 'Partikel',
        ratePrefix: 'Pro Sekunde',
        rateUnit: '',
        durationPrefix: 'Dauer',
        durationUnit: 's',
        fxTry: 'Testen',
      },
      ru: {
        untilOffWork: 'До конца',
        untilWork: 'До начала',
        overtime: 'Сверхурочные',
        endNow: 'Пора домой',
        lastCall: 'Скоро домой',
        breakTime: 'Перерыв',
        rest: 'Выходной',
        weekend: 'Выходные',
        progress: 'Прогресс',
        remind: 'Напомнить',
        minutes: 'мин',
        remindError: 'Напоминание от 0 до 120 минут',
        weekdays: 'Рабочий день',
        startLabel: 'Начало',
        endLabel: 'Конец',
        save: 'Сохранить',
        rangeError: 'Конец должен быть позже начала',
        emptyError: 'Укажите оба времени',
        overlapError: 'Интервалы не должны пересекаться',
        windowError: 'Оставьте хотя бы один интервал',
        overrideError: 'Для одного дня — только одно исключение',
        saveFailed: 'Не удалось сохранить в браузере; действует только сейчас',
        nav: 'Рабочее время',
        windowsTitle: 'Рабочие интервалы',
        windowsSub: 'Пн-Пт по умолчанию',
        windowsHint: 'Промежутки между интервалами считаются перерывом.',
        overridesTitle: 'Исключения',
        overridesSub: 'по дням недели',
        overridesHint: 'Указанный здесь день игнорирует интервалы выше.',
        overridesEmpty: 'Исключений нет — с понедельника по пятницу действуют интервалы выше.',
        addWindow: 'Добавить интервал',
        addOverride: 'Добавить исключение',
        remove: 'Удалить',
        restDay: 'Отдых',
        workDay: 'Работа',
        day0: 'Вс', day1: 'Пн', day2: 'Вт', day3: 'Ср', day4: 'Чт', day5: 'Пт', day6: 'Сб',
        remindHint: '0 отключает напоминания. Последнее — за 5 минут до конца.',
        particleRate: 'В секунду',
        particleSeconds: 'Секунды',
        particleError: 'Частицы: 5-300 в секунду, 5-120 секунд',
        windowsLabel: 'Интервалы',
        breakLabel: 'Перерыв',
        hoursWord: 'ч',
        totalWork: 'Нагрузка',
        resetButton: 'Сбросить',
        saved: 'Сохранено',
        reset: 'Сброшено к умолчанию',
        now: 'Сейчас',
        today: 'Сегодня',
        storageNote: 'Хранится только в этом браузере; другой начнёт с 09:00-11:30 + 13:00-18:00.',
        breakToast: 'Перерыв — можно отдохнуть',
        offToast: 'Рабочий день окончен. Хорошая работа',
        effectsLabel: 'Эффекты',
        effectRibbon: 'Ленты',
        effectBubble: 'Пузырь',
        effectParticle: 'Частицы',
        ratePrefix: 'В секунду',
        rateUnit: '',
        durationPrefix: 'Длительность',
        durationUnit: 'с',
        fxTry: 'Проверить',
      },
      pt: {
        untilOffWork: 'Para sair',
        untilWork: 'Para entrar',
        overtime: 'Hora extra',
        endNow: 'Hora de sair',
        lastCall: 'Quase lá',
        breakTime: 'Intervalo',
        rest: 'Dia livre',
        weekend: 'Fim de semana',
        progress: 'Progresso',
        remind: 'Avisar',
        minutes: 'min',
        remindError: 'O aviso deve ficar entre 0 e 120 minutos',
        weekdays: 'Dia útil',
        startLabel: 'Início',
        endLabel: 'Fim',
        save: 'Salvar',
        rangeError: 'O fim deve ser depois do início',
        emptyError: 'Preencha os dois horários',
        overlapError: 'Os intervalos não podem se sobrepor',
        windowError: 'Mantenha ao menos um intervalo',
        overrideError: 'Cada dia aceita uma exceção',
        saveFailed: 'Falha ao gravar no navegador; vale só nesta sessão',
        nav: 'Horário de trabalho',
        windowsTitle: 'Intervalos de trabalho',
        windowsSub: 'Seg-Sex padrão',
        windowsHint: 'Os vãos entre intervalos são tratados como intervalo.',
        overridesTitle: 'Exceções',
        overridesSub: 'por dia',
        overridesHint: 'Um dia aqui ignora os intervalos acima.',
        overridesEmpty: 'Sem exceções — de segunda a sexta valem os intervalos acima.',
        addWindow: 'Adicionar intervalo',
        addOverride: 'Adicionar exceção',
        remove: 'Remover',
        restDay: 'Folga',
        workDay: 'Trabalho',
        day0: 'Dom', day1: 'Seg', day2: 'Ter', day3: 'Qua', day4: 'Qui', day5: 'Sex', day6: 'Sáb',
        remindHint: '0 desliga os avisos. Um último aviso 5 minutos antes do fim.',
        particleRate: 'Por segundo',
        particleSeconds: 'Segundos',
        particleError: 'Partículas: 5-300 por segundo, 5-120 segundos',
        windowsLabel: 'Intervalos',
        breakLabel: 'Intervalo',
        hoursWord: 'h',
        totalWork: 'Carga',
        resetButton: 'Restaurar padrão',
        saved: 'Salvo',
        reset: 'Padrão restaurado',
        now: 'Agora',
        today: 'Hoje',
        storageNote: 'Salvo só neste navegador; outro começa em 09:00-11:30 + 13:00-18:00.',
        breakToast: 'Hora do intervalo, descanse um pouco',
        offToast: 'Expediente encerrado. Bom trabalho hoje',
        effectsLabel: 'Efeitos',
        effectRibbon: 'Fitas',
        effectBubble: 'Bolha',
        effectParticle: 'Partículas',
        ratePrefix: 'Por segundo',
        rateUnit: '',
        durationPrefix: 'Duração',
        durationUnit: 's',
        fxTry: 'Testar',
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
      // Regional aliases so a host reporting `zh-CN`/`en-US` still resolves us.
      const aliases = { zh: ['zh-CN'], en: ['en-US'], pt: ['pt-BR'] };
      try {
        for (const id of Object.keys(DICTS)) {
          for (const localeId of [id].concat(aliases[id] || [])) {
            try {
              locale.register(NS, localeId, DICTS[id]);
            } catch (error) {
              // That id may already be owned by an earlier generation.
            }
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
      '.dsh-gohome-page{display:flex;flex-direction:column;gap:10px;max-width:600px;padding:4px 0 16px;',
      'font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
      '.dsh-gohome-page__title{margin:0;font-size:16px;line-height:24px;font-weight:500;',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-page__desc{margin:0;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-card{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:10px;',
      'border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}',
      '.dsh-gohome-card__head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
      '.dsh-gohome-card__title{margin:0;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-card__hint{margin:0;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-preview__line{display:flex;align-items:center;gap:10px;min-width:0}',
      '.dsh-gohome-preview__label{flex:0 0 auto;font-size:13px;color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-preview__value{flex:0 0 auto;font-size:18px;line-height:24px;font-weight:600;',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-preview__pct{flex:0 0 auto;font-size:12px;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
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
      '.dsh-gohome-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding-top:2px}',
      '.dsh-gohome-chip{box-sizing:border-box;height:28px;padding:0 12px;border-radius:999px;font:inherit;font-size:12px;',
      'cursor:pointer;border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));',
      'background:transparent;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '.dsh-gohome-chip:hover{border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-chip--on{background:color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);',
      'border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.dsh-gohome-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-chip--on::before{content:"✓ "}',
      '.dsh-gohome-row--chips{gap:6px;flex-wrap:wrap;align-items:center}',
      '.dsh-gohome-row__sep{opacity:.45}',
      '.dsh-gohome-row--phrase{gap:6px}',
      '.dsh-gohome-row--phrase .dsh-gohome-num{width:56px}',
      '.dsh-gohome-row--chips .dsh-gohome-num{width:56px}',
      '.dsh-gohome-row--chips .dsh-gohome-num:disabled{opacity:.4;cursor:default}',
      '.dsh-gohome-quiet{box-sizing:border-box;height:34px;padding:0 12px;border-radius:8px;font:inherit;cursor:pointer;',
      'border:0.5px solid var(--dsw-alias-border-l4,var(--dsw-alias-border-l1));background:transparent;',
      'color:var(--dsw-alias-label-secondary)}',
      '.dsh-gohome-quiet:hover{background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2));',
      'color:var(--dsw-alias-label-primary)}',
      '.dsh-gohome-quiet:disabled{opacity:.4;cursor:default}',
      '.dsh-gohome-quiet:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.dsh-gohome-linkbtn{padding:0;border:0;background:none;font:inherit;font-size:12px;cursor:pointer;',
      'color:var(--dsw-alias-brand-primary)}',
      '.dsh-gohome-linkbtn:hover{text-decoration:underline}',
      '.dsh-gohome-linkbtn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.dsh-gohome-banner{margin:0;padding:8px 10px;border-radius:8px;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2)}',
      '.dsh-gohome-feedback{margin:0;font-size:12px;color:var(--dsw-alias-state-success-primary)}',
      '.dsh-gohome-hint{margin:0;font-size:12px;line-height:18px;',
      'color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}',
      '@media (max-width:520px){.dsh-gohome-time{width:96px}.dsh-gohome-card{padding:12px}}',
      '.dsh-gohome-fx-layer{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:2147483001}',
      '.dsh-gohome-fx-dot{position:absolute;bottom:-14px;border-radius:999px;opacity:0;will-change:transform,opacity}',
      '.dsh-gohome-fx-ribbon{position:absolute;top:-20px;border-radius:2px;opacity:0;will-change:transform,opacity}',
      '.dsh-gohome-fx-bubble{position:absolute;border-radius:50%;clip-path:circle(50%);opacity:0;will-change:transform,opacity;',
      'display:block;box-sizing:border-box;aspect-ratio:1/1;overflow:hidden;',
      'border:0.5px solid color-mix(in srgb, var(--dsw-alias-label-primary,#8a8f98) 22%, transparent);',
      'background:radial-gradient(circle at 32% 30%,',
      'color-mix(in srgb, var(--dsw-alias-label-primary,#8a8f98) 12%, transparent),',
      'color-mix(in srgb, var(--dsw-alias-label-primary,#8a8f98) 4%, transparent) 62%, transparent 70%)}',
      '.dsh-gohome-fx-pill{position:absolute;left:50%;bottom:112px;transform:translateX(-50%);',
      'padding:8px 14px;border-radius:999px;white-space:nowrap;background:var(--dsw-alias-bg-layer-1,#fff);',
      'border:0.5px solid var(--dsw-alias-border-l2,rgba(0,0,0,.12));',
      'box-shadow:0 8px 24px rgba(0,0,0,.12);color:var(--dsw-alias-label-primary,#111);',
      'font-size:13px;line-height:18px;opacity:0}',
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

    function normalizeParticles(input) {
      const rate = Math.round(Number(input && input.rate));
      const seconds = Math.round(Number(input && input.seconds));
      return {
        rate: Number.isFinite(rate) && rate >= PARTICLE_RATE_MIN && rate <= PARTICLE_RATE_MAX
          ? rate
          : DEFAULT_SCHEDULE.particles.rate,
        seconds: Number.isFinite(seconds) && seconds >= PARTICLE_SECONDS_MIN && seconds <= PARTICLE_SECONDS_MAX
          ? seconds
          : DEFAULT_SCHEDULE.particles.seconds,
      };
    }

    /** Exactly one effect is active; older `effects` arrays keep their first item. */
    function normalizeEffect(value) {
      if (typeof value === 'string' && EFFECT_IDS.indexOf(value) >= 0) return value;
      if (Array.isArray(value)) {
        for (const id of value) {
          if (EFFECT_IDS.indexOf(id) >= 0) return id;
        }
      }
      return DEFAULT_EFFECT;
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
        particles: normalizeParticles(input.particles),
        effect: normalizeEffect(input.effect !== undefined ? input.effect : input.effects),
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

    /** One shared 1-second ticker for every component that needs the clock. */
    const secondListeners = new Set();
    let secondTimer = 0;

    function subscribeSecond(notify) {
      secondListeners.add(notify);
      if (!secondTimer) {
        secondTimer = window.setInterval(function () {
          const stamp = Date.now();
          secondListeners.forEach(function (fn) { fn(stamp); });
        }, 1000);
      }
      return function () {
        secondListeners.delete(notify);
        if (!secondListeners.size && secondTimer) {
          window.clearInterval(secondTimer);
          secondTimer = 0;
        }
      };
    }

    function useNow(intervalMs) {
      const [now, setNow] = React.useState(function () { return Date.now(); });
      React.useEffect(function () {
        if (intervalMs === 1000) {
          return subscribeSecond(function (stamp) { setNow(stamp); });
        }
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
          since: 0,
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
          since: 0,
          label: t('untilWork'),
          value: formatClock(firstStart - nowSeconds),
          percent: 0, tone: BRAND, showMeter: false,
        };
      }
      if (nowSeconds >= lastEnd) {
        const elapsed = nowSeconds - lastEnd;
        return {
          stage: 'overtime', remaining: 0,
          since: elapsed,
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
        const priorRange = ranges.filter(function (range) { return range.end <= nowSeconds; }).pop();
        return {
          stage: 'break', remaining: nextRange ? nextRange.start - nowSeconds : 0,
          since: priorRange ? nowSeconds - priorRange.end : 0,
          label: t('breakTime'),
          value: formatClock(nextRange ? nextRange.start - nowSeconds : 0),
          percent, tone: BRAND, showMeter: true,
        };
      }
      const remaining = lastEnd - nowSeconds;
      const warning = remaining <= schedule.remindMinutes * 60;
      const activeRange = ranges.find(function (range) {
        return nowSeconds >= range.start && nowSeconds < range.end;
      });
      return {
        stage: 'work', remaining,
        since: activeRange ? nowSeconds - activeRange.start : 0,
        label: warning ? t('lastCall') : t('untilOffWork'),
        value: formatClock(remaining),
        percent,
        tone: warning ? 'var(--dsw-alias-state-warn-primary)' : BRAND,
        showMeter: true,
      };
    }

    /** Deterministic full-screen burst layout so the same pattern can be asserted in tests. */
    function particleSpecs(kind) {
      const count = kind === 'break' ? PARTICLE_BREAK : PARTICLE_OFF;
      const palette = [
        'var(--dsw-alias-brand-primary,#4f6ef7)',
        'var(--dsw-alias-state-warn-primary,#f59e0b)',
        'var(--dsw-alias-state-success-primary,#22c55e)',
        'var(--dsw-alias-state-business-primary,#3b82f6)',
      ];
      return Array.from({ length: count }, function (_, index) {
        return {
          left: (index * 37) % 100,
          // Fraction of the viewport height each dot travels upward.
          rise: 0.6 + ((index * 29) % 55) / 100,
          // Fraction of the viewport width of horizontal drift.
          drift: (((index * 53) % 80) - 40) / 100,
          size: 4 + (index % 4) * 2,
          color: palette[index % palette.length],
          delay: (index % 10) * 60,
          duration: 1400 + (index % 5) * 260,
        };
      });
    }

    /**
     * Particles are plain DOM on <body> animated with the Web Animations API:
     * no CSS classes, no stylesheet injection and no slot container, so there is
     * nothing that a transformed/clipped ancestor can hide.
     */
    function playParticles(kind, particles) {
      if (typeof document === 'undefined' || !document.body) return false;
      const rate = particles && Number.isFinite(Number(particles.rate))
        ? Number(particles.rate)
        : DEFAULT_SCHEDULE.particles.rate;
      const seconds = particles && Number.isFinite(Number(particles.seconds))
        ? Number(particles.seconds)
        : DEFAULT_SCHEDULE.particles.seconds;
      const total = Math.max(PARTICLE_SECONDS_MIN, seconds) * 1000;
      const perTick = Math.max(1, Math.round((rate * PARTICLE_TICK_MS) / 1000));
      const layer = document.createElement('div');
      layer.className = 'dsh-gohome-fx-layer';
      document.body.appendChild(layer);

      const specs = particleSpecs(kind);
      const viewportHeight = window.innerHeight || 900;
      const viewportWidth = window.innerWidth || 1200;
      let cursor = 0;
      let pending = 0;
      let alive = 0;
      let stopped = false;

      function spawn() {
        if (alive >= MAX_LIVE_NODES) return;
        const spec = specs[cursor % specs.length];
        cursor += 1;
        alive += 1;
        const dot = document.createElement('span');
        dot.className = 'dsh-gohome-fx-dot';
        dot.style.left = spec.left + '%';
        dot.style.width = spec.size + 'px';
        dot.style.height = spec.size + 'px';
        dot.style.background = spec.color;
        layer.appendChild(dot);
        if (typeof dot.animate === 'function') {
          pending += 1;
          const dx = Math.round(spec.drift * viewportWidth);
          const dy = -Math.round(spec.rise * viewportHeight);
          const animation = dot.animate([
            { transform: 'translate(0,0) scale(.5)', opacity: 0 },
            { transform: 'translate(' + Math.round(dx * 0.3) + 'px,' + Math.round(dy * 0.3) + 'px) scale(1)', opacity: 1, offset: 0.25 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)', opacity: 0 },
          ], {
            duration: spec.duration,
            delay: spec.delay,
            easing: 'cubic-bezier(.25,.6,.35,1)',
            fill: 'forwards',
          });
          animation.onfinish = function () {
            pending -= 1;
            alive -= 1;
            if (dot.parentNode) dot.parentNode.removeChild(dot);
            if (stopped && pending === 0 && layer.parentNode) layer.parentNode.removeChild(layer);
          };
        } else {
          dot.style.opacity = '1';
          window.setTimeout(function () {
            alive -= 1;
            if (dot.parentNode) dot.parentNode.removeChild(dot);
          }, 1800);
          window.setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 1500);
        }
      }

      // A steady stream: each dot lives about a second, batches keep coming for 30s.
      spawn();
      const timer = window.setInterval(function () {
        for (let index = 0; index < perTick; index += 1) spawn();
      }, PARTICLE_TICK_MS);

      window.setTimeout(function () {
        stopped = true;
        window.clearInterval(timer);
        if (pending === 0 && layer.parentNode) layer.parentNode.removeChild(layer);
      }, total);

      // Safety net: the layer never outlives the burst.
      window.setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, total + 4000);

      return true;
    }

    /** Ribbons fall from the top edge, twisting as they go. */
    function playRibbons(kind, particles) {
      if (typeof document === 'undefined' || !document.body) return false;
      const rate = particles && Number.isFinite(Number(particles.rate))
        ? Number(particles.rate) : DEFAULT_SCHEDULE.particles.rate;
      const seconds = particles && Number.isFinite(Number(particles.seconds))
        ? Number(particles.seconds) : DEFAULT_SCHEDULE.particles.seconds;
      const total = Math.max(PARTICLE_SECONDS_MIN, seconds) * 1000;
      const perTick = Math.max(1, Math.round((rate * PARTICLE_TICK_MS) / 1000));
      const layer = document.createElement('div');
      layer.className = 'dsh-gohome-fx-layer';
      document.body.appendChild(layer);

      const palette = [
        'var(--dsw-alias-brand-primary,#4f6ef7)',
        'var(--dsw-alias-state-warn-primary,#f59e0b)',
        'var(--dsw-alias-state-success-primary,#22c55e)',
        'var(--dsw-alias-state-business-primary,#3b82f6)',
      ];
      let cursor = 0;
      let pending = 0;
      let alive = 0;
      let stopped = false;

      function spawn() {
        if (alive >= MAX_LIVE_NODES) return;
        const index = cursor;
        cursor += 1;
        alive += 1;
        const width = 6 + (index % 3) * 2;
        const drift = ((index * 53) % 80) - 40;
        const ribbon = document.createElement('span');
        ribbon.className = 'dsh-gohome-fx-ribbon';
        ribbon.style.left = ((index * 37) % 100) + '%';
        ribbon.style.width = width + 'px';
        ribbon.style.height = width * 2 + 'px';
        ribbon.style.background = palette[index % palette.length];
        layer.appendChild(ribbon);
        if (typeof ribbon.animate === 'function') {
          pending += 1;
          const animation = ribbon.animate([
            { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
            { transform: 'translate(' + drift + 'px, 36vh) rotate(220deg)', opacity: 1, offset: 0.2 },
            { transform: 'translate(' + drift * 2 + 'px, 110vh) rotate(700deg)', opacity: 0.9 },
          ], {
            duration: 1600 + (index % 5) * 260,
            delay: (index % 8) * 40,
            easing: 'linear',
            fill: 'forwards',
          });
          animation.onfinish = function () {
            pending -= 1;
            alive -= 1;
            if (ribbon.parentNode) ribbon.parentNode.removeChild(ribbon);
            if (stopped && pending === 0 && layer.parentNode) layer.parentNode.removeChild(layer);
          };
        } else {
          ribbon.style.opacity = '1';
          window.setTimeout(function () {
            alive -= 1;
            if (ribbon.parentNode) ribbon.parentNode.removeChild(ribbon);
          }, 2200);
        }
      }

      spawn();
      const timer = window.setInterval(function () {
        for (let index = 0; index < perTick; index += 1) spawn();
      }, PARTICLE_TICK_MS);
      window.setTimeout(function () {
        stopped = true;
        window.clearInterval(timer);
        if (pending === 0 && layer.parentNode) layer.parentNode.removeChild(layer);
      }, total);
      window.setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, total + 4000);
      return true;
    }

    /** Set while the bubble effect runs, so leaving the stage (or another effect) ends it. */
    let bubbleStopper = null;

    function stopBubbles() {
      if (typeof bubbleStopper === 'function') {
        try {
          bubbleStopper();
        } catch (error) {
          // A detached layer is already gone.
        }
      }
      bubbleStopper = null;
    }

    /** Continuous soap bubbles across the whole viewport; runs until stopped. */
    function playBubble(kind, particles, text) {
      if (typeof document === 'undefined' || !document.body || !text) return false;
      const rate = particles && Number.isFinite(Number(particles.rate))
        ? Number(particles.rate) : DEFAULT_SCHEDULE.particles.rate;
      const seconds = particles && Number.isFinite(Number(particles.seconds))
        ? Number(particles.seconds) : DEFAULT_SCHEDULE.particles.seconds;
      const total = Math.max(PARTICLE_SECONDS_MIN, seconds) * 1000;
      const perTick = Math.max(1, Math.round((rate * PARTICLE_TICK_MS) / 1000));
      stopBubbles();

      const layer = document.createElement('div');
      layer.className = 'dsh-gohome-fx-layer';
      document.body.appendChild(layer);

      const pill = document.createElement('div');
      pill.className = 'dsh-gohome-fx-pill';
      pill.textContent = text;
      layer.appendChild(pill);
      if (typeof pill.animate === 'function') {
        pill.animate([
          { opacity: 0, transform: 'translate(-50%,6px)' },
          { opacity: 1, transform: 'translate(-50%,0)' },
        ], { duration: 180, fill: 'forwards' });
      } else {
        pill.style.opacity = '1';
      }
      window.setTimeout(function () {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 3000);

      let cursor = 0;
      let alive = 0;

      /** Deterministic pseudo-random so positions scatter instead of forming stripes. */
      function noise(seed) {
        const value = Math.sin(seed * 12.9898) * 43758.5453;
        return value - Math.floor(value);
      }

      function spawn() {
        if (alive >= MAX_LIVE_NODES) return;
        const index = cursor;
        cursor += 1;
        alive += 1;
        const size = 24 + Math.round(noise(index + 3) * 44);
        const left = noise(index + 1) * 100;
        // Spread over the whole height so the screen fills up, not just the bottom.
        const bottom = 4 + noise(index + 7) * 90;
        const drift = (noise(index + 11) - 0.5) * 90;
        const rise = 8 + noise(index + 13) * 22;
        const bubble = document.createElement('span');
        bubble.className = 'dsh-gohome-fx-bubble';
        bubble.style.left = left + '%';
        bubble.style.bottom = bottom + '%';
        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';
        bubble.style.borderRadius = '50%';
        bubble.style.clipPath = 'circle(50%)';
        layer.appendChild(bubble);
        if (typeof bubble.animate === 'function') {
          const animation = bubble.animate([
            { transform: 'translate(0,0) scale(.7)', opacity: 0 },
            { transform: 'translate(' + Math.round(drift / 2) + 'px,' + -rise * 0.5 + 'vh) scale(1)', opacity: 0.85, offset: 0.35 },
            { transform: 'translate(' + drift + 'px,' + -rise + 'vh) scale(1.05)', opacity: 0 },
          ], {
            duration: 2600 + (index % 5) * 300,
            delay: (index % 8) * 45,
            easing: 'cubic-bezier(.25,.6,.35,1)',
            fill: 'forwards',
          });
          animation.onfinish = function () {
            alive -= 1;
            if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
          };
        } else {
          bubble.style.opacity = '0.85';
          window.setTimeout(function () {
            alive -= 1;
            if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
          }, 2600);
        }
      }

      for (let index = 0; index < perTick * 4; index += 1) spawn();
      const timer = window.setInterval(function () {
        for (let index = 0; index < perTick; index += 1) spawn();
      }, PARTICLE_TICK_MS);

      // Continuous while it lasts, then stop after the configured seconds.
      const stopTimer = window.setTimeout(function () {
        window.clearInterval(timer);
        window.setTimeout(function () {
          if (layer.parentNode) layer.parentNode.removeChild(layer);
        }, 4200);
      }, total);

      bubbleStopper = function () {
        window.clearInterval(timer);
        window.clearTimeout(stopTimer);
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      };
      return true;
    }

    /** Swappable for tests; one broken effect must not block the others. */
    const effectPlayers = {
      ribbon: playRibbons,
      bubble: playBubble,
      particle: playParticles,
    };

    function fireEffects(kind, state, schedule, t) {
      if (!state || state.stage !== (kind === 'break' ? 'break' : 'overtime')) return false;
      const id = normalizeEffect(schedule && schedule.effect);
      const player = effectPlayers[id];
      if (typeof player !== 'function') return false;
      if (id !== 'bubble') stopBubbles();
      try {
        return id === 'bubble'
          ? player(kind, schedule.particles, t(kind === 'break' ? 'breakToast' : 'offToast'))
          : player(kind, schedule.particles);
      } catch (error) {
        return false;
      }
    }

    function Countdown(props) {
      const t = props.t;
      const schedule = useSchedule();
      const now = useNow(1000);
      const pop = usePopover();
      const rowRef = React.useRef(null);
      const [flashUntil, setFlashUntil] = React.useState(0);
      const previous = React.useRef(null);
      const particleStage = React.useRef(null);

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

      // Particles fire on a real stage change only. The first render just remembers
      // the stage: opening the app during break/off-work must stay quiet.
      React.useEffect(function () {
        const prior = particleStage.current;
        particleStage.current = state.stage;
        if (prior === null || prior === state.stage) return;
        // Read the saved schedule at fire time: a settings save in this same page
        // must win even if this component's state still holds an older copy.
        if (state.stage === 'break') fireEffects('break', state, readSchedule(), t);
        else if (state.stage === 'overtime') fireEffects('off', state, readSchedule(), t);
        else stopBubbles();
      }, [state.stage]);

      // Never leave a bubble layer behind when the row unmounts.
      React.useEffect(function () {
        return function () { stopBubbles(); };
      }, []);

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
        particles: { rate: schedule.particles.rate, seconds: schedule.particles.seconds },
        effect: normalizeEffect(schedule.effect),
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
        particles: normalizeParticles(draft.particles),
        effect: normalizeEffect(draft.effect),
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
      const rate = Number(draft.particles && draft.particles.rate);
      const seconds = Number(draft.particles && draft.particles.seconds);
      if (!Number.isInteger(rate) || rate < PARTICLE_RATE_MIN || rate > PARTICLE_RATE_MAX
        || !Number.isInteger(seconds) || seconds < PARTICLE_SECONDS_MIN || seconds > PARTICLE_SECONDS_MAX) {
        return t('particleError');
      }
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
      const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(schedule));

      function mutate(fn) {
        setDraft(function (current) { return fn(current); });
        if (error) setError('');
        if (feedback) setFeedback('');
      }

      function setEffect(id) {
        mutate(function (current) { return { ...current, effect: id }; });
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
        h('div', { className: 'dsh-gohome-preview__line' },
          h('span', { className: 'dsh-gohome-preview__label' }, state.label),
          h('span', { className: 'dsh-gohome-preview__value' }, state.value),
          state.showMeter
            ? h('span', { className: 'dsh-gohome-meter dsh-gohome-meter--inline', 'aria-hidden': true },
              h('span', {
                className: 'dsh-gohome-meter__fill',
                style: { width: state.percent + '%', background: state.tone },
              }))
            : null,
          state.showMeter
            ? h('span', { className: 'dsh-gohome-preview__pct' }, state.percent + '%')
            : null,
        ),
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

      const effectsCard = h('section', { className: 'dsh-gohome-card' },
        h('div', { className: 'dsh-gohome-card__head' },
          h('h3', { className: 'dsh-gohome-card__title' }, t('effectsLabel')),
          h('button', {
            type: 'button',
            className: 'dsh-gohome-linkbtn',
            onClick: function () {
              fireEffects('off', { stage: 'overtime' }, fromDraft(draft), t);
            },
          }, t('fxTry')),
        ),
        h('div', {
          className: 'dsh-gohome-row dsh-gohome-row--chips',
          role: 'radiogroup',
          'aria-label': t('effectsLabel'),
        },
        EFFECT_IDS.map(function (id) {
          const on = draft.effect === id;
          return h('button', {
            key: id,
            type: 'button',
            role: 'radio',
            'aria-checked': on ? 'true' : 'false',
            className: 'dsh-gohome-chip' + (on ? ' dsh-gohome-chip--on' : ''),
            onClick: function () { setEffect(id); },
          }, t('effect' + id.charAt(0).toUpperCase() + id.slice(1)));
        }),
        h('span', { className: 'dsh-gohome-row__sep', 'aria-hidden': true }, '·'),
        h('span', { className: 'dsh-gohome-card__hint' }, t('ratePrefix')),
        h('input', {
          className: 'dsh-gohome-num',
          type: 'number',
          min: PARTICLE_RATE_MIN,
          max: PARTICLE_RATE_MAX,
          step: 1,
          value: draft.particles.rate,
          'aria-label': t('particleRate'),
          onChange: function (event) {
            const value = event.target.value;
            mutate(function (current) {
              return { ...current, particles: { ...current.particles, rate: value } };
            });
          },
        }),
        h('span', { className: 'dsh-gohome-card__hint' }, t('rateUnit')),
        h('span', { className: 'dsh-gohome-card__hint' }, t('durationPrefix')),
        h('input', {
          className: 'dsh-gohome-num',
          type: 'number',
          min: PARTICLE_SECONDS_MIN,
          max: PARTICLE_SECONDS_MAX,
          step: 1,
          value: draft.particles.seconds,
          'aria-label': t('particleSeconds'),
          onChange: function (event) {
            const value = event.target.value;
            mutate(function (current) {
              return { ...current, particles: { ...current.particles, seconds: value } };
            });
          },
        }),
        h('span', { className: 'dsh-gohome-card__hint' }, t('durationUnit')),
        ),
      );

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('section', { className: 'dsh-gohome-page' },
          h('h2', { className: 'dsh-gohome-page__title' }, t('nav')),
          preview,
          windowsCard,
          overridesCard,
          remindCard,
          effectsCard,
          error ? h('p', { className: 'dsh-gohome-banner', id: errorId, role: 'alert' }, error) : null,
          h('div', { className: 'dsh-gohome-actions' },
            h('button', {
              type: 'button',
              className: 'dsh-gohome-quiet',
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

    /** Read the current stage for the settings page hint. */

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
        draftProblem,
        ensureDictionaries,
        particleSpecs,
        playParticles,
        playRibbons,
        playBubble,
        fireEffects,
        normalizeEffect,
        SettingsPage,
        setEffectPlayer: function (name, fn) {
          effectPlayers[name] = typeof fn === 'function'
            ? fn
            : { ribbon: playRibbons, bubble: playBubble, particle: playParticles }[name];
        },
        DICTS,
        DEFAULT_SCHEDULE,
        SCHEMA_VERSION,
      };
    }

    return api;
  },
});
