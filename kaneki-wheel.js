// JELTA — Daily 12:00 MSK Rotating Event Wheel (Natsuki DDLC -> Kaneki Tokyo Ghoul -> Patrick Bateman)
// Players deposit Golden Eggs, NFTs, and Upgraded NFTs into a shared live pot.
// Every day at 12:00 MSK (09:00 UTC), a deterministic provably-fair wheel spin picks 1 winner who takes the entire pot!
(() => {
  const DB_BASE = 'https://jelta-v2-default-rtdb.firebaseio.com';
  const ROOT_PATH = `${DB_BASE}/bank/kaneki_wheel`;
  const MSK_OFFSET_MS = 3 * 60 * 60 * 1000; // UTC+3
  const FINAL_SPIN = Date.UTC(2026,11,27,9);
  const FINAL_ID = '2026-12-27_1200_MSK';
  const finalKey = 'wheel-paid-'+FINAL_ID;
  let retired=false, fetching=false, finalRetryAt=0;
  // Epoch day: 2026-12-13 12:00 MSK = index 0 (Natsuki), 14.12 = 1 (Kaneki), 15.12 = 2 (Bateman), then Gojo, Naruto, Joker, Gosling, Steve, Makima, Shelby!
  const ROTATION_EPOCH_UTC_MS = Date.UTC(2026, 11, 13, 9, 0, 0);
  const ROTATION_ORDER = [
    'natsuki', 'kaneki', 'bateman', 'gojo', 'naruto', 'heisenberg',
    'joker', 'gosling', 'steve', 'makima', 'shelby'
  ];

  // 30 curated sector colors tailored to each theme's aesthetic
  const WHEEL_THEMES = {
    natsuki: {
      key: 'natsuki',
      cssClass: 'theme-natsuki',
      art: 'natsuki-gudetama.jpg',
      btnTitle: 'DDLC 🧁',
      title: '🧁 Колесо Нацуки-Гудетамы',
      badge: 'DDLC 🧁',
      subPrefix: 'Я-я вовсе не для тебя это кручу! • Розыгрыш',
      betBtnLabel: '🧁 Закинуть яйца',
      mailSender: '🧁 Колесо Нацуки-Гудетамы',
      feedLabel: 'Колесо Нацуки-Гудетамы',
      ringBg: '#22101f',
      ringStroke: 'rgba(244, 114, 182, 0.72)',
      hubBg: '#241021',
      hubStroke: '#f472b6',
      hubMode: 'emoji',
      hubEmoji: '🧁',
      pointerFill: '#fde047',
      pointerStroke: '#831843',
      colors: [
        '#F472B6', '#EC4899', '#FB7185', '#F43F5E', '#E879F9',
        '#D946EF', '#C084FC', '#A855F7', '#F9A8D4', '#FDA4AF',
        '#FBBF24', '#F59E0B', '#FB923C', '#FDBA74', '#E11D48',
        '#BE185D', '#DB2777', '#C026D3', '#9333EA', '#F4729E',
        '#FF6B9D', '#FF85B3', '#E056A0', '#D45087', '#F06292',
        '#CE93D8', '#BA68C8', '#FF8A80', '#FFAB91', '#FFD54F'
      ]
    },
    kaneki: {
      key: 'kaneki',
      cssClass: 'theme-kaneki',
      art: 'kaneki-gudetama.jpg',
      btnTitle: '1000-7',
      title: '🩸 Колесо Канеки-Гудетамы',
      badge: '1000 − 7',
      subPrefix: 'Ежедневный джекпот • Розыгрыш',
      betBtnLabel: '🩸 Закинуть яйца',
      mailSender: '🩸 Колесо Канеки-Гудетамы',
      feedLabel: 'Колесо Канеки-Гудетамы',
      ringBg: '#181113',
      ringStroke: 'rgba(220, 38, 38, 0.65)',
      hubBg: '#0c090a',
      hubStroke: '#dc2626',
      hubMode: 'kakugan',
      hubEmoji: '👁️',
      pointerFill: '#f5c518',
      pointerStroke: '#7f1d1d',
      colors: [
        '#DC2626', '#B91C1C', '#991B1B', '#EF4444', '#7F1D1D',
        '#F5C518', '#D97706', '#B45309', '#9F1239', '#BE123C',
        '#E11D48', '#881337', '#6B21A8', '#581C87', '#4C1D95',
        '#374151', '#4B5563', '#27272A', '#3F3F46', '#52525B',
        '#C2410C', '#9A3412', '#EA580C', '#78350F', '#A16207',
        '#CA8A04', '#701A75', '#831843', '#450A0A', '#B81D3A'
      ]
    },
    bateman: {
      key: 'bateman',
      cssClass: 'theme-bateman',
      art: 'bateman-gudetama.jpg',
      btnTitle: 'SIGMA 🪓',
      title: '🪓 Колесо Патрика Бейтмана',
      badge: 'SIGMA 🪓',
      subPrefix: 'Посмотрим на ставку Пола Аллена… • Розыгрыш',
      betBtnLabel: '💳 Закинуть яйца',
      mailSender: '🪓 Колесо Патрика Бейтмана',
      feedLabel: 'Колесо Патрика Бейтмана',
      ringBg: '#0b0e14',
      ringStroke: 'rgba(148, 163, 184, 0.62)',
      hubBg: '#0f172a',
      hubStroke: '#dc2626',
      hubMode: 'emoji',
      hubEmoji: '💳',
      pointerFill: '#ef4444',
      pointerStroke: '#0f172a',
      colors: [
        '#1E293B', '#334155', '#475569', '#64748B', '#0F172A',
        '#B91C1C', '#991B1B', '#DC2626', '#7F1D1D', '#1E3A5F',
        '#1D4ED8', '#2563EB', '#0369A1', '#0284C7', '#0E7490',
        '#0F766E', '#115E59', '#065F46', '#166534', '#14532D',
        '#374151', '#4B5563', '#27303F', '#3B4859', '#526071',
        '#881337', '#78350F', '#92400E', '#1E40AF', '#155E75'
      ]
    },
    gojo: {
      key: 'gojo',
      cssClass: 'theme-gojo',
      art: 'gojo-gudetama.jpg',
      btnTitle: 'GOJO ♾️',
      title: '♾️ Колесо Годжо Сатору',
      badge: 'БЕСКОНЕЧНОСТЬ',
      subPrefix: 'Расширение территории • Розыгрыш',
      betBtnLabel: '♾️ Закинуть яйца',
      mailSender: '♾️ Колесо Годжо Сатору',
      feedLabel: 'Колесо Годжо Сатору',
      ringBg: '#0b1020',
      ringStroke: 'rgba(56, 189, 248, 0.72)',
      hubBg: '#0f172a',
      hubStroke: '#38bdf8',
      hubMode: 'emoji',
      hubEmoji: '♾️',
      pointerFill: '#38bdf8',
      pointerStroke: '#1e1b4b',
      colors: [
        '#38BDF8', '#0EA5E9', '#0284C7', '#0369A1', '#7DD3FC',
        '#818CF8', '#6366F1', '#4F46E5', '#4338CA', '#A78BFA',
        '#8B5CF6', '#7C3AED', '#6D28D9', '#C084FC', '#A855F7',
        '#22D3EE', '#06B6D4', '#0891B2', '#0E7490', '#60A5FA',
        '#3B82F6', '#2563EB', '#1D4ED8', '#1E40AF', '#312E81',
        '#1E1B4B', '#4C1D95', '#5B21B6', '#0F172A', '#1E293B'
      ]
    },
    naruto: {
      key: 'naruto',
      cssClass: 'theme-naruto',
      art: 'naruto-gudetama.jpg',
      btnTitle: 'NARUTO 🍥',
      title: '🍥 Колесо Наруто-Гудетамы',
      badge: 'РАСЕНГАН 🍥',
      subPrefix: 'Даттебайо! Стану Хокаге! • Розыгрыш',
      betBtnLabel: '🍥 Закинуть яйца',
      mailSender: '🍥 Колесо Наруто-Гудетамы',
      feedLabel: 'Колесо Наруто-Гудетамы',
      ringBg: '#1c1108',
      ringStroke: 'rgba(249, 115, 22, 0.75)',
      hubBg: '#1a1109',
      hubStroke: '#f97316',
      hubMode: 'emoji',
      hubEmoji: '🍥',
      pointerFill: '#38bdf8',
      pointerStroke: '#7c2d12',
      colors: [
        '#F97316', '#EA580C', '#C2410C', '#FB923C', '#FDBA74',
        '#F59E0B', '#D97706', '#B45309', '#FBBF24', '#FACC15',
        '#38BDF8', '#0EA5E9', '#0284C7', '#7DD3FC', '#06B6D4',
        '#EF4444', '#DC2626', '#B91C1C', '#E11D48', '#9A3412',
        '#7C2D12', '#78350F', '#854D0E', '#CA8A04', '#EAB308',
        '#2563EB', '#1D4ED8', '#334155', '#1E293B', '#475569'
      ]
    },
    joker: {
      key: 'joker',
      cssClass: 'theme-joker',
      art: 'joker-gudetama.jpg',
      btnTitle: 'JOKER 🃏',
      title: '🃏 Колесо Джокера-Гудетамы',
      badge: 'HA-HA-HA 🃏',
      subPrefix: 'Чего такой серьёзный? • Розыгрыш',
      betBtnLabel: '🃏 Закинуть яйца',
      mailSender: '🃏 Колесо Джокера-Гудетамы',
      feedLabel: 'Колесо Джокера-Гудетамы',
      ringBg: '#160b1c',
      ringStroke: 'rgba(168, 85, 247, 0.72)',
      hubBg: '#1a0b22',
      hubStroke: '#22c55e',
      hubMode: 'emoji',
      hubEmoji: '🃏',
      pointerFill: '#22c55e',
      pointerStroke: '#3b0764',
      colors: [
        '#9333EA', '#7E22CE', '#6B21A8', '#A855F7', '#C084FC',
        '#22C55E', '#16A34A', '#15803D', '#4ADE80', '#10B981',
        '#DC2626', '#B91C1C', '#EF4444', '#E11D48', '#BE123C',
        '#F5C518', '#EAB308', '#CA8A04', '#D97706', '#FBBF24',
        '#581C87', '#4C1D95', '#3B0764', '#059669', '#047857',
        '#065F46', '#7C3AED', '#6D28D9', '#86198F', '#701A75'
      ]
    },
    gosling: {
      key: 'gosling',
      cssClass: 'theme-gosling',
      art: 'gosling-gudetama.jpg',
      btnTitle: 'DRIVE 🦂',
      title: '🦂 Колесо Райана Гослинга',
      badge: 'SYNTHWAVE 🦂',
      subPrefix: 'Я просто кручу… • Розыгрыш',
      betBtnLabel: '🦂 Закинуть яйца',
      mailSender: '🦂 Колесо Райана Гослинга',
      feedLabel: 'Колесо Райана Гослинга',
      ringBg: '#120a1f',
      ringStroke: 'rgba(236, 72, 153, 0.72)',
      hubBg: '#140c24',
      hubStroke: '#06b6d4',
      hubMode: 'emoji',
      hubEmoji: '🦂',
      pointerFill: '#f5c518',
      pointerStroke: '#831843',
      colors: [
        '#EC4899', '#DB2777', '#F472B6', '#06B6D4', '#22D3EE',
        '#0891B2', '#A855F7', '#9333EA', '#C084FC', '#6366F1',
        '#4F46E5', '#818CF8', '#F59E0B', '#FBBF24', '#F43F5E',
        '#E11D48', '#D946EF', '#C026D3', '#38BDF8', '#0EA5E9',
        '#7C3AED', '#6D28D9', '#BE185D', '#9D174D', '#0E7490',
        '#155E75', '#3B0764', '#1E1B4B', '#312E81', '#831843'
      ]
    },
    steve: {
      key: 'steve',
      cssClass: 'theme-steve',
      art: 'steve-gudetama.jpg',
      btnTitle: 'CRAFT ⛏️',
      title: '⛏️ Колесо Стива-Гудетамы',
      badge: 'MINECRAFT ⛏️',
      subPrefix: 'Алмазная кирка и джекпот • Розыгрыш',
      betBtnLabel: '⛏️ Закинуть яйца',
      mailSender: '⛏️ Колесо Стива-Гудетамы',
      feedLabel: 'Колесо Стива-Гудетамы',
      ringBg: '#0b161a',
      ringStroke: 'rgba(34, 211, 238, 0.7)',
      hubBg: '#0c1a1e',
      hubStroke: '#22d3ee',
      hubMode: 'emoji',
      hubEmoji: '⛏️',
      pointerFill: '#22d3ee',
      pointerStroke: '#064e3b',
      colors: [
        '#22D3EE', '#06B6D4', '#0891B2', '#67E8F9', '#0E7490',
        '#22C55E', '#16A34A', '#15803D', '#4ADE80', '#10B981',
        '#059669', '#84CC16', '#65A30D', '#A16207', '#854D0E',
        '#78350F', '#92400E', '#B45309', '#D97706', '#F59E0B',
        '#6366F1', '#4F46E5', '#3B82F6', '#2563EB', '#475569',
        '#334155', '#1E293B', '#52525B', '#71717A', '#0F766E'
      ]
    },
    makima: {
      key: 'makima',
      cssClass: 'theme-makima',
      art: 'makima-gudetama.jpg',
      btnTitle: 'MAKIMA ⛓️',
      title: '⛓️ Колесо Макимы-Гудетамы',
      badge: 'БЭНГ ⛓️',
      subPrefix: 'Контракт на весь банк • Розыгрыш',
      betBtnLabel: '⛓️ Закинуть яйца',
      mailSender: '⛓️ Колесо Макимы-Гудетамы',
      feedLabel: 'Колесо Макимы-Гудетамы',
      ringBg: '#190a0d',
      ringStroke: 'rgba(245, 158, 11, 0.68)',
      hubBg: '#1a0a0d',
      hubStroke: '#f59e0b',
      hubMode: 'emoji',
      hubEmoji: '⛓️',
      pointerFill: '#f59e0b',
      pointerStroke: '#7f1d1d',
      colors: [
        '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D', '#EF4444',
        '#F59E0B', '#D97706', '#B45309', '#FBBF24', '#F5C518',
        '#EA580C', '#C2410C', '#9A3412', '#F97316', '#E11D48',
        '#BE123C', '#9F1239', '#881337', '#450A0A', '#78350F',
        '#92400E', '#A16207', '#CA8A04', '#27272A', '#3F3F46',
        '#52525B', '#18181B', '#7C2D12', '#B81D3A', '#692517'
      ]
    },
    shelby: {
      key: 'shelby',
      cssClass: 'theme-shelby',
      art: 'shelby-gudetama.jpg',
      btnTitle: 'SHELBY 🎩',
      title: '🎩 Колесо Томаса Шелби',
      badge: 'PEAKY 🎩',
      subPrefix: 'По приказу Острых Козырьков • Розыгрыш',
      betBtnLabel: '🎩 Закинуть яйца',
      mailSender: '🎩 Колесо Томаса Шелби',
      feedLabel: 'Колесо Томаса Шелби',
      ringBg: '#14110d',
      ringStroke: 'rgba(217, 119, 6, 0.68)',
      hubBg: '#181410',
      hubStroke: '#d97706',
      hubMode: 'emoji',
      hubEmoji: '🎩',
      pointerFill: '#f59e0b',
      pointerStroke: '#292524',
      colors: [
        '#78716C', '#57534E', '#44403C', '#292524', '#A8A29E',
        '#D97706', '#B45309', '#92400E', '#78350F', '#F59E0B',
        '#A16207', '#854D0E', '#CA8A04', '#7C533D', '#593A2E',
        '#B86B35', '#5C2C0E', '#3F3F46', '#52525B', '#27272A',
        '#334155', '#475569', '#1E293B', '#7F1D1D', '#991B1B',
        '#692517', '#4B5563', '#374151', '#6B4C2A', '#8F5910'
      ]
    },
    heisenberg: {
      key: 'heisenberg',
      cssClass: 'theme-heisenberg',
      art: 'heisenberg-gudetama.jpg',
      btnTitle: 'COOK 🧪',
      title: '🧪 Колесо Хайзенберга',
      badge: '99.1% 🧪',
      subPrefix: 'Скажи моё имя! • Розыгрыш',
      betBtnLabel: '🧪 Закинуть яйца',
      mailSender: '🧪 Колесо Хайзенберга',
      feedLabel: 'Колесо Хайзенберга',
      ringBg: '#0a1417',
      ringStroke: 'rgba(56, 189, 248, 0.72)',
      hubBg: '#0c181c',
      hubStroke: '#38bdf8',
      hubMode: 'emoji',
      hubEmoji: '🧪',
      pointerFill: '#facc15',
      pointerStroke: '#0e7490',
      colors: [
        '#38BDF8', '#0EA5E9', '#0284C7', '#22D3EE', '#06B6D4',
        '#0891B2', '#0E7490', '#155E75', '#FACC15', '#EAB308',
        '#CA8A04', '#F59E0B', '#D97706', '#22C55E', '#16A34A',
        '#15803D', '#10B981', '#059669', '#047857', '#0F766E',
        '#115E59', '#134E4A', '#1E293B', '#334155', '#475569',
        '#0369A1', '#075985', '#78350F', '#854D0E', '#14532D'
      ]
    }
  };

  function getThemeForRound(roundId) {
    const spinMs = parseRoundSpinMs(roundId);
    if (!spinMs) return WHEEL_THEMES.natsuki;
    const dayDiff = Math.round((spinMs - ROTATION_EPOCH_UTC_MS) / 86400000);
    const idx = ((dayDiff % ROTATION_ORDER.length) + ROTATION_ORDER.length) % ROTATION_ORDER.length;
    return WHEEL_THEMES[ROTATION_ORDER[idx]] || WHEEL_THEMES.natsuki;
  }

  // DOM refs — Main Modal
  const openBtn = document.getElementById('kanekiEventBtn');
  const btnArtEl = document.getElementById('kanekiBtnArt');
  const btnTitleEl = document.getElementById('kanekiBtnTitle');
  const headerTimerEl = document.getElementById('kanekiHeaderTimer');

  const modalEl = document.getElementById('kanekiWheelModal');
  const modalBoxEl = document.getElementById('kanekiModalBox');
  const closeBtn = document.getElementById('kanekiCloseBtn');
  const modalTitleEl = document.getElementById('kanekiModalTitle');
  const modalBadgeEl = document.getElementById('kanekiModalBadge');
  const timerEl = document.getElementById('kanekiCountdown');
  const potBtnEl = document.getElementById('kanekiPotBtn');
  const potValEl = document.getElementById('kanekiPotVal');
  const potIconsEl = document.getElementById('kanekiPotIcons');
  const playersCountEl = document.getElementById('kanekiPlayersCount');
  const roundLabelEl = document.getElementById('kanekiRoundLabel');

  const potModalEl = document.getElementById('kanekiPotModal');
  const potCloseBtn = document.getElementById('kanekiPotCloseBtn');
  const potModalSummaryEl = document.getElementById('kanekiPotModalSummary');
  const potModalGridEl = document.getElementById('kanekiPotModalGrid');

  const canvas = document.getElementById('kanekiWheelCanvas');
  const winnerBannerEl = document.getElementById('kanekiWinnerBanner');

  const eggsInput = document.getElementById('kanekiEggsInput');
  const betEggsBtn = document.getElementById('kanekiBetEggsBtn');
  const nftPickerEl = document.getElementById('kanekiNftPicker');
  const nftSelectAllBtn = document.getElementById('kanekiNftSelectAllBtn');
  const nftClearAllBtn = document.getElementById('kanekiNftClearAllBtn');
  const betNftsBtn = document.getElementById('kanekiBetNftsBtn');
  const nftPickerToggleBtn = document.getElementById('kanekiToggleNftPickerBtn');
  const nftPickerWrap = document.getElementById('kanekiNftPickerWrap');

  const topChancesEl = document.getElementById('kanekiTopChances');
  const historyListEl = document.getElementById('kanekiHistoryList');

  // DOM refs — Bet Confirm Modal
  const confirmModalEl = document.getElementById('kanekiConfirmModal');
  const confirmCloseBtn = document.getElementById('kanekiConfirmCloseBtn');
  const confirmCancelBtn = document.getElementById('kanekiConfirmCancelBtn');
  const confirmOkBtn = document.getElementById('kanekiConfirmOkBtn');
  const confirmSummaryEl = document.getElementById('kanekiConfirmSummary');
  const confirmNftsEl = document.getElementById('kanekiConfirmNfts');

  // DOM refs — Separate Replay Mini-Modal
  const replayModalEl = document.getElementById('kanekiReplayModal');
  const replayModalBoxEl = document.getElementById('kanekiReplayModalBox');
  const replayCloseBtn = document.getElementById('kanekiReplayCloseBtn');
  const replayTitleEl = document.getElementById('kanekiReplayTitle');
  const replayBadgeEl = document.getElementById('kanekiReplayBadge');
  const replaySubEl = document.getElementById('kanekiReplaySub');
  const replayWinnerBannerEl = document.getElementById('kanekiReplayWinnerBanner');
  const replayCanvas = document.getElementById('kanekiReplayCanvas');
  const replaySpinBtn = document.getElementById('kanekiReplaySpinBtn');
  const replayTopChancesEl = document.getElementById('kanekiReplayTopChances');

  if (!openBtn || !modalEl || !canvas) return;

  const LOGICAL_SIZE = 340;
  const DPR = Math.min(1.75, Math.max(1.25, window.devicePixelRatio || 1.25));

  function setupCanvas(cv) {
    if (!cv) return null;
    const c = cv.getContext('2d');
    cv.width = Math.round(LOGICAL_SIZE * DPR);
    cv.height = Math.round(LOGICAL_SIZE * DPR);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    return c;
  }

  const ctx = setupCanvas(canvas);
  const replayCtx = setupCanvas(replayCanvas);

  let serverTimeOffsetMs = 0;
  let serverTimeSynced = false;
  let lastClockSyncAt = 0;
  function getServerNow() {
    return Date.now() + serverTimeOffsetMs;
  }
  async function syncServerClock(force = false) {
    if (!force && serverTimeSynced && (Date.now() - lastClockSyncAt < 60000)) return true;
    try {
      const res = await fetch(`${ROOT_PATH}/_clock.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ '.sv': 'timestamp' })
      });
      if (res.ok) {
        const srv = Number(await res.json());
        if (Number.isFinite(srv) && srv > 1700000000000) {
          serverTimeOffsetMs = srv - Date.now();
          serverTimeSynced = true;
          lastClockSyncAt = Date.now();
          return true;
        }
      }
    } catch (_) {}
    return serverTimeSynced;
  }

  let currentRound = getRoundInfo(getServerNow());
  let currentTheme = getThemeForRound(currentRound.roundId);
  let currentBets = [];
  let historyMap = {};
  let selectedNftUids = new Set();
  let wheelAngle = 0;
  let isSpinning = false;
  let spinAnimId = null;
  let betInFlight = false;
  let pendingConfirmBet = null;

  let activeReplayRec = null;
  let replayAngle = 0;
  let replayAnimId = null;

  let lastAgg = null;
  let settlingRounds = new Set();
  let pollTimer = null;
  let isModalOpen = false;
  let lastPolledAt = 0;

  // ==================== MSK ROUND TIME HELPERS ====================
  function pad2(n) { return String(n).padStart(2, '0'); }

  function getRoundInfo(nowMs) {
    nowMs=Math.min(nowMs,FINAL_SPIN-1);
    const msk = new Date(nowMs + MSK_OFFSET_MS);
    let y = msk.getUTCFullYear();
    let m = msk.getUTCMonth();
    let d = msk.getUTCDate();
    if (msk.getUTCHours() >= 12) {
      const next = new Date(Date.UTC(y, m, d + 1));
      y = next.getUTCFullYear();
      m = next.getUTCMonth();
      d = next.getUTCDate();
    }
    const spinAtMs = Date.UTC(y, m, d, 9, 0, 0);
    const roundId = `${y}-${pad2(m + 1)}-${pad2(d)}_1200_MSK`;
    const dateLabel = `${pad2(d)}.${pad2(m + 1)}.${y} • 12:00 МСК`;
    return { roundId, spinAtMs, dateLabel };
  }

  function parseRoundSpinMs(roundId) {
    const m = /^(\d{4})-(\d{2})-(\d{2})_1200_MSK$/.exec(String(roundId || ''));
    if (!m) return 0;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 9, 0, 0);
  }

  function formatRoundDate(roundId) {
    const m = /^(\d{4})-(\d{2})-(\d{2})_1200_MSK$/.exec(String(roundId || ''));
    if (!m) return String(roundId || '');
    return `${m[3]}.${m[2]}.${m[1]} • 12:00 МСК`;
  }

  function formatHMS(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(sec)}`;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  const ALL_THEME_CLASSES = Object.values(WHEEL_THEMES).map(t => t.cssClass);
  function applyThemeToElement(el, theme) {
    if (!el || !theme) return;
    el.classList.remove(...ALL_THEME_CLASSES);
    el.classList.add(theme.cssClass);
  }

  function applyCurrentThemeUI() {
    currentTheme = getThemeForRound(currentRound.roundId);
    applyThemeToElement(openBtn, currentTheme);
    applyThemeToElement(modalBoxEl, currentTheme);
    if (btnArtEl) btnArtEl.src = currentTheme.art;
    if (btnTitleEl) btnTitleEl.textContent = currentTheme.btnTitle;
    if (modalTitleEl) modalTitleEl.textContent = currentTheme.title;
    if (modalBadgeEl) modalBadgeEl.textContent = currentRound.roundId===FINAL_ID?'ПОСЛЕДНИЙ РОЗЫГРЫШ':currentTheme.badge;
    if (betEggsBtn) betEggsBtn.textContent = currentTheme.betBtnLabel;
    if (roundLabelEl) roundLabelEl.textContent = currentRound.roundId===FINAL_ID?'Финал • '+currentRound.dateLabel:`${currentTheme.subPrefix}: ${currentRound.dateLabel}`;
  }

  // ==================== DETERMINISTIC PROVABLY-FAIR HASH ====================
  function computeDeterministicFraction(seedStr) {
    let h1 = 0xdeadbeef ^ seedStr.length;
    let h2 = 0x41c6ce57 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) {
      const ch = seedStr.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const u1 = (h1 >>> 0);
    const u2 = (h2 >>> 0);
    const hex = u1.toString(16).padStart(8, '0') + u2.toString(16).padStart(8, '0');
    const frac = ((u1 & 0x1fffff) * 4294967296 + u2) / 9007199254740992;
    return { frac, hex };
  }

  function getNftBetValue(item) {
    if (!item || !window.CasinoNFTs || !window.CasinoNFTs.getNftDef) return 0;
    const def = window.CasinoNFTs.getNftDef(item.id);
    if (!def || def.custom) return 0;
    const base = Math.max(100, Number(def.price) || 0);
    if (item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.getBackdropSellBonus) {
      const bonus = window.CasinoNftBackdrops.getBackdropSellBonus(item.backdropId, def);
      if (bonus && bonus.pct > 0) {
        return Math.round(base * (1 + bonus.pct / 100));
      }
    }
    return base;
  }

  function isUpgradedBronzeId(nftId) {
    const def = window.CasinoNFTs?.getNftDef?.(nftId);
    return Boolean((def && def.upgradedBronze) || /^bz_\d+$/.test(String(nftId || '')));
  }
  function isUpgradedAmethystId(nftId) {
    const def = window.CasinoNFTs?.getNftDef?.(nftId);
    return Boolean((def && def.upgradedAmethyst) || /^am_\d+$/.test(String(nftId || '')));
  }

  // Compact grouped NFT icons (no green arrow on upgraded eggs per user request!)
  function renderCompactNftChips(nftsArr, iconSize = 20) {
    if (!Array.isArray(nftsArr) || nftsArr.length === 0) return '';
    const groups = new Map();
    nftsArr.forEach(n => {
      if (!n || !n.id) return;
      const upgBronze = isUpgradedBronzeId(n.id);
      const upgAmethyst = !upgBronze && isUpgradedAmethystId(n.id);
      const obsidian = /^ob_\d+$/.test(n.id);
      const key = obsidian ? '__upg_obsidian__' : upgBronze ? '__upg_bronze__' : (upgAmethyst ? '__upg_amethyst__' : n.id);
      if (!groups.has(key)) {
        const displayId = obsidian ? 'obsidian_gold' : upgBronze ? 'bronze_stripe' : (upgAmethyst ? 'amethyst_glass' : n.id);
        const def = window.CasinoNFTs?.getNftDef?.(displayId);
        groups.set(key, {
          key,
          def,
          name: obsidian ? 'Улучш. обсидиан' : upgBronze ? 'Улучш. бронза' : (upgAmethyst ? 'Улучш. аметист' : (def?.name || n.name || n.id)),
          count: 0
        });
      }
      groups.get(key).count++;
    });

    return Array.from(groups.values()).map(g => {
      const svg = (g.def && window.CasinoNFTs?.renderNftSVG)
        ? window.CasinoNFTs.renderNftSVG(g.def, iconSize)
        : '🥚';
      const cntHtml = g.count > 1 ? `<span class="kaneki-chip-mult">×${g.count}</span>` : '';
      return `<span class="kaneki-mini-nft-chip" title="${escapeHtml(g.name)}${g.count > 1 ? ` ×${g.count}` : ''}"><span class="kaneki-mini-nft-ico">${svg}</span>${cntHtml}</span>`;
    }).join('');
  }

  function aggregateRound(betsArr, theme) {
    const palette = (theme && theme.colors) ? theme.colors : WHEEL_THEMES.natsuki.colors;
    const sortedBets = (Array.isArray(betsArr) ? betsArr : [])
      .filter(b => b && b.totalValue > 0)
      .slice()
      .sort((a, b) => String(a.betId || '').localeCompare(String(b.betId || '')));

    const byPlayer = new Map();
    const allNfts = [];
    let totalPot = 0;
    let totalEggs = 0;
    let totalNfts = 0;

    sortedBets.forEach(b => {
      const sid = Number(b.shortId) || 0;
      const val = Math.max(0, Math.floor(Number(b.totalValue) || 0));
      const eggs = Math.max(0, Math.floor(Number(b.eggs) || 0));
      const nfts = Array.isArray(b.nfts) ? b.nfts : [];
      totalPot += val;
      totalEggs += eggs;
      totalNfts += nfts.length;
      if (!byPlayer.has(sid)) {
        byPlayer.set(sid, {
          shortId: sid,
          nick: b.nick || `Игрок #${sid}`,
          nickColor: b.nickColor || '',
          totalValue: 0,
          eggs: 0,
          nftCount: 0,
          nfts: []
        });
      }
      const p = byPlayer.get(sid);
      p.totalValue += val;
      p.eggs += eggs;
      p.nftCount += nfts.length;
      nfts.forEach(n => {
        const entry = { ...n, ownerShortId: sid, ownerNick: b.nick || p.nick };
        p.nfts.push(entry);
        allNfts.push(entry);
      });
      if (b.nick) p.nick = b.nick;
    });

    const players = Array.from(byPlayer.values()).sort((a, b) => a.shortId - b.shortId);
    let cursor = 0;
    players.forEach((p, idx) => {
      p.color = palette[idx % palette.length];
      p.chance = totalPot > 0 ? (p.totalValue / totalPot) : 0;
      p.startFrac = totalPot > 0 ? (cursor / totalPot) : 0;
      cursor += p.totalValue;
      p.endFrac = totalPot > 0 ? (cursor / totalPot) : 0;
    });

    return { sortedBets, players, allNfts, totalPot, totalEggs, totalNfts };
  }

  function computeRoundResult(roundId, betsArr) {
    const theme = getThemeForRound(roundId);
    const agg = aggregateRound(betsArr, theme);
    if (agg.totalPot <= 0 || agg.players.length === 0) return null;
    const seedStr = `${roundId}|${agg.totalPot}|${agg.sortedBets.map(b => `${b.betId}:${b.totalValue}`).join(',')}`;
    const { frac, hex } = computeDeterministicFraction(seedStr);
    const winningTicket = Math.min(agg.totalPot - 1, Math.floor(frac * agg.totalPot));

    let winner = agg.players[agg.players.length - 1];
    let acc = 0;
    for (const p of agg.players) {
      if (winningTicket < acc + p.totalValue) {
        winner = p;
        break;
      }
      acc += p.totalValue;
    }

    const fullCircle = Math.PI * 2;
    const rawStop = ((-Math.PI / 2) - frac * fullCircle) % fullCircle;
    const stopAngle = (rawStop + fullCircle) % fullCircle;

    return {
      roundId,
      themeKey: theme.key,
      dateLabel: formatRoundDate(roundId),
      totalPot: agg.totalPot,
      totalEggs: agg.totalEggs,
      totalNfts: agg.totalNfts,
      allNfts: agg.allNfts,
      players: agg.players,
      bets: agg.sortedBets,
      winnerShortId: winner.shortId,
      winnerNick: winner.nick,
      winnerChance: +(winner.chance * 100).toFixed(2),
      winningTicket,
      winFrac: frac,
      stopAngle,
      seedHash: hex,
      settledAt: Date.now()
    };
  }

  // ==================== READABLE CANVAS WHEEL RENDERER ====================
  function drawWheelOn(targetCtx, players, angleRad, theme) {
    if (!targetCtx) return;
    const th = theme || currentTheme;
    const W = LOGICAL_SIZE;
    const H = LOGICAL_SIZE;
    const cx = W / 2;
    const cy = H / 2;
    const R = 148;
    const full = Math.PI * 2;

    targetCtx.clearRect(0, 0, W, H);
    targetCtx.save();

    targetCtx.beginPath();
    targetCtx.arc(cx, cy, R + 9, 0, full);
    targetCtx.fillStyle = th.ringBg;
    targetCtx.fill();
    targetCtx.lineWidth = 3;
    targetCtx.strokeStyle = th.ringStroke;
    targetCtx.stroke();

    if (!players || players.length === 0) {
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, R, 0, full);
      targetCtx.fillStyle = 'rgba(16, 11, 13, 0.9)';
      targetCtx.fill();
      targetCtx.strokeStyle = th.ringStroke;
      targetCtx.lineWidth = 1.5;
      targetCtx.stroke();

      targetCtx.fillStyle = '#a69f95';
      targetCtx.font = '700 13px Inter, system-ui, sans-serif';
      targetCtx.textAlign = 'center';
      targetCtx.fillText('Банк пока пуст', cx, cy - 38);
      targetCtx.fillStyle = '#fde047';
      targetCtx.font = '800 12.5px Inter, system-ui, sans-serif';
      targetCtx.fillText('Сделай первую ставку!', cx, cy + 50);
    } else if (players.length === 1) {
      const p = players[0];
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, R, 0, full);
      targetCtx.fillStyle = p.color;
      targetCtx.fill();
      targetCtx.strokeStyle = '#12100e';
      targetCtx.lineWidth = 2;
      targetCtx.stroke();

      const label = String(p.nick || `#${p.shortId}`).slice(0, 18);
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.font = '900 15px Inter, system-ui, sans-serif';
      targetCtx.lineWidth = 4;
      targetCtx.strokeStyle = 'rgba(0,0,0,0.85)';
      targetCtx.strokeText(label, cx, cy - 68);
      targetCtx.fillStyle = '#ffffff';
      targetCtx.fillText(label, cx, cy - 68);

      targetCtx.font = '900 14px JetBrains Mono, monospace';
      targetCtx.strokeText('100.0%', cx, cy + 68);
      targetCtx.fillStyle = '#fde047';
      targetCtx.fillText('100.0%', cx, cy + 68);
    } else {
      players.forEach(p => {
        const a0 = angleRad + p.startFrac * full;
        const a1 = angleRad + p.endFrac * full;
        const sweep = a1 - a0;

        targetCtx.beginPath();
        targetCtx.moveTo(cx, cy);
        targetCtx.arc(cx, cy, R, a0, a1);
        targetCtx.closePath();
        targetCtx.fillStyle = p.color;
        targetCtx.fill();
        targetCtx.strokeStyle = '#12100e';
        targetCtx.lineWidth = 2;
        targetCtx.stroke();

        if (sweep >= 0.16) {
          const mid = (a0 + a1) / 2;
          const normMid = ((mid % full) + full) % full;
          const isLeftHalf = normMid > Math.PI / 2 && normMid < (Math.PI * 3) / 2;

          targetCtx.save();
          targetCtx.translate(cx, cy);
          targetCtx.rotate(isLeftHalf ? mid + Math.PI : mid);
          targetCtx.textBaseline = 'middle';
          targetCtx.textAlign = isLeftHalf ? 'left' : 'right';
          const tx = isLeftHalf ? -(R - 14) : (R - 14);

          const maxChars = sweep >= 0.55 ? 14 : 10;
          const shortName = String(p.nick || `#${p.shortId}`).slice(0, maxChars);
          const pctStr = `${(p.chance * 100).toFixed(1)}%`;

          targetCtx.font = sweep >= 0.4 ? '800 12.5px Inter, system-ui, sans-serif' : '800 10.5px Inter, system-ui, sans-serif';
          targetCtx.lineWidth = 3.5;
          targetCtx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
          targetCtx.strokeText(shortName, tx, -6);
          targetCtx.fillStyle = '#ffffff';
          targetCtx.fillText(shortName, tx, -6);

          targetCtx.font = '800 10.5px JetBrains Mono, monospace';
          targetCtx.lineWidth = 3;
          targetCtx.strokeText(pctStr, tx, 8);
          targetCtx.fillStyle = '#fef08a';
          targetCtx.fillText(pctStr, tx, 8);
          targetCtx.restore();
        }
      });
    }

    // Center Hub
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, 30, 0, full);
    targetCtx.fillStyle = th.hubBg;
    targetCtx.fill();
    targetCtx.lineWidth = 2.5;
    targetCtx.strokeStyle = th.hubStroke;
    targetCtx.stroke();

    if (th.hubMode === 'kakugan') {
      const eyeG = targetCtx.createRadialGradient(cx, cy, 2, cx, cy, 16);
      eyeG.addColorStop(0, '#fecaca');
      eyeG.addColorStop(0.35, '#ef4444');
      eyeG.addColorStop(0.8, '#991b1b');
      eyeG.addColorStop(1, '#1a0505');
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, 15, 0, full);
      targetCtx.fillStyle = eyeG;
      targetCtx.fill();
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, 5, 0, full);
      targetCtx.fillStyle = '#090707';
      targetCtx.fill();
    } else {
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.font = '700 22px sans-serif';
      targetCtx.fillText(th.hubEmoji || '🎡', cx, cy + 1);
    }

    // Top Pointer Arrow
    targetCtx.beginPath();
    targetCtx.moveTo(cx, cy - R + 12);
    targetCtx.lineTo(cx - 12, cy - R - 14);
    targetCtx.lineTo(cx + 12, cy - R - 14);
    targetCtx.closePath();
    targetCtx.fillStyle = th.pointerFill;
    targetCtx.fill();
    targetCtx.lineWidth = 2;
    targetCtx.strokeStyle = th.pointerStroke;
    targetCtx.stroke();

    targetCtx.restore();
  }

  function animateSpinOn(targetCtx, record, theme, getAngle, setAngle, setAnimId, bannerEl, onComplete) {
    if (!record || !record.players || record.players.length === 0) return;
    if (bannerEl) bannerEl.classList.add('hidden');

    const full = Math.PI * 2;
    const startAngle = getAngle() % full;
    const extraSpins = 7 * full;
    const targetMod = ((record.stopAngle % full) + full) % full;
    const currentMod = ((startAngle % full) + full) % full;
    const delta = ((targetMod - currentMod) + full) % full;
    const finalAngle = startAngle + extraSpins + delta;

    const dur = 5500;
    const startT = performance.now();
    let lastSectorIdx = -1;

    function step(now) {
      const p = Math.min(1, (now - startT) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      const a = startAngle + (finalAngle - startAngle) * eased;
      setAngle(a);
      drawWheelOn(targetCtx, record.players, a, theme);

      const ptrFrac = ((((-Math.PI / 2) - a) % full) + full) % full / full;
      let curIdx = 0;
      for (let i = 0; i < record.players.length; i++) {
        if (ptrFrac >= record.players[i].startFrac && ptrFrac < record.players[i].endFrac) {
          curIdx = i;
          break;
        }
      }
      if (curIdx !== lastSectorIdx) {
        lastSectorIdx = curIdx;
        if (p < 0.98 && window.CasinoAudio && CasinoAudio.tick) CasinoAudio.tick();
      }

      if (p < 1) {
        setAnimId(requestAnimationFrame(step));
      } else {
        setAngle(targetMod);
        drawWheelOn(targetCtx, record.players, targetMod, theme);
        setAnimId(null);
        if (bannerEl) {
          bannerEl.innerHTML = `🏆 Победитель: <strong>${escapeHtml(record.winnerNick)} #${record.winnerShortId}</strong> (${record.winnerChance}%) • Забрал банк <strong class="mono-gold">${CasinoApp.formatNum(record.totalPot)} 🥚</strong>!`;
          bannerEl.classList.remove('hidden');
        }
        if (window.CasinoAudio && CasinoAudio.winTier) CasinoAudio.winTier(10);
        if (window.CasinoApp && CasinoApp.burstCrystals) CasinoApp.burstCrystals(32);
        if (onComplete) onComplete();
      }
    }
    setAnimId(requestAnimationFrame(step));
  }

  // ==================== FIREBASE SYNC & SETTLEMENT ====================
  async function settleRoundIfNeeded(roundId, betsObj) {
    if (!roundId || settlingRounds.has(roundId) || (historyMap[roundId]&&roundId!==FINAL_ID)) return null;
    const betsArr = betsObj && typeof betsObj === 'object' ? Object.values(betsObj) : [];
    if (betsArr.filter(b => b && b.totalValue > 0).length === 0) return null;

    settlingRounds.add(roundId);
    try {
      const checkRes = await fetch(`${ROOT_PATH}/history/${encodeURIComponent(roundId)}.json`, { cache: 'no-store' });
      if(!checkRes.ok)return null;
      const existing = await checkRes.json();
      const result = existing?.winnerShortId ? existing : computeRoundResult(roundId, betsArr);
      if (!result) return null;
      result.allNfts ||= [];
      const th = WHEEL_THEMES[result.themeKey] || getThemeForRound(roundId);

      if(!existing && !(await fetch(`${ROOT_PATH}/history/${encodeURIComponent(roundId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json','if-match':'null_etag' },
        body: JSON.stringify(result)
      })).ok)return null;
      historyMap[roundId] = result;

      const txId = `kaneki_win_${roundId}`;
      const mailUrl = `${DB_BASE}/mail/${result.winnerShortId}/inbox/${txId}.json`;
      const mailCheck = await fetch(mailUrl, { cache: 'no-store' });
      if(!mailCheck.ok)return null;
      const mailExists = await mailCheck.json();
      if(mailExists){
        if(Number(window.CasinoCloud?.getShortId?.())===Number(result.winnerShortId))
          setTimeout(()=>window.CasinoCloud?.fetchMail?.(false,{full:true}),1200);
        return result;
      }
      if (!mailExists) {
        const mailPayload = {
          txId,
          fromShortId: 0,
          fromNick: th.mailSender,
          toShortId: result.winnerShortId,
          toNick: result.winnerNick,
          kind: result.allNfts.length > 0 && result.totalEggs > 0 ? 'mixed' : (result.allNfts.length > 0 ? 'nft' : 'eggs'),
          amount: result.totalEggs,
          nfts: result.allNfts.map(n => ({
            id: n.id,
            name: n.name || n.id,
            serial: Number(n.serial) || 0,
            backdropId: n.backdropId || null
          })),
          note: `🏆 Победа в «${th.feedLabel}» (${result.dateLabel})! Ваш шанс: ${result.winnerChance}%, общий банк: ${CasinoApp.formatNum(result.totalPot)} 🥚`,
          t: Date.now(),
          credited: false
        };
        const delivered=await fetch(mailUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json','if-match':'null_etag' },
          body: JSON.stringify(mailPayload)
        });
        if(!delivered.ok)return null;
      }

      const feedId = `f_kaneki_${roundId}`;
      await fetch(`${DB_BASE}/live_feed/${feedId}.json?print=silent`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: feedId,
          kind: 'nft',
          shortId: result.winnerShortId,
          nick: result.winnerNick,
          text: `🎡 выиграл ${th.feedLabel} (банк ${CasinoApp.formatNum(result.totalPot)} 🥚 • шанс ${result.winnerChance}%)!`,
          t: Date.now()
        })
      }).catch(() => {});

      const mySid = window.CasinoCloud && window.CasinoCloud.getShortId ? window.CasinoCloud.getShortId() : 0;
      if (mySid && Number(mySid) === Number(result.winnerShortId) && window.CasinoCloud && window.CasinoCloud.fetchMail) {
        setTimeout(() => window.CasinoCloud.fetchMail(false,{full:true}), 1200);
      }

      return result;
    } catch (_) {
      return null;
    } finally {
      settlingRounds.delete(roundId);
    }
  }

  async function fetchWheelState(force = false) {
    if(retired||fetching)return;
    const localNow = Date.now();
    if (!force && localNow - lastPolledAt < 3500) return;
    lastPolledAt = localNow;

    const prevRoundId = currentRound.roundId;

    fetching=true;
    try {
      await syncServerClock(false);
      const res = await fetch(`${ROOT_PATH}.json`, { cache: 'no-store' });
      if(!res.ok)return;
      const data = await res.json();
      const now = getServerNow();
      const finalDue=serverTimeSynced&&now>=FINAL_SPIN;
      currentRound = getRoundInfo(now);
      applyCurrentThemeUI();
      openBtn.classList.toggle('hidden',now>=FINAL_SPIN);
      const roundsObj = (data && data.rounds && typeof data.rounds === 'object') ? data.rounds : {};
      historyMap = (data && data.history && typeof data.history === 'object') ? data.history : {};

      // Only settle rounds when real server clock confirms 12:00 MSK has passed (prevents local clock tampering!)
      let justSettled = null;
      if (serverTimeSynced) {
        for (const [rId, rObj] of Object.entries(roundsObj)) {
          const spinMs = parseRoundSpinMs(rId);
          if (spinMs > 0 && spinMs <= Math.min(FINAL_SPIN,now) && (!historyMap[rId]||rId===FINAL_ID) && rObj && rObj.bets) {
            const resRec = await settleRoundIfNeeded(rId, rObj.bets);
            if(rId===FINAL_ID&&!resRec&&Object.values(rObj.bets).some(b=>b?.totalValue>0))return;
            if (resRec && (rId === prevRoundId || (now - spinMs < 60000))) {
              justSettled = resRec;
            }
          }
        }
      }

      const curObj = roundsObj[currentRound.roundId];
      currentBets = (curObj && curObj.bets && typeof curObj.bets === 'object')
        ? Object.values(curObj.bets).filter(b => b && b.totalValue > 0)
        : [];

      if(finalDue){
        retired=true;
        clearInterval(countdown);
        clearInterval(pollTimer);
        try{localStorage.setItem(finalKey,'1')}catch(_){}
        if(pendingConfirmBet)closeConfirmModal();
        if(!potModalEl?.classList.contains('hidden'))CasinoApp.closeModal('kanekiPotModal');
        if(isModalOpen&&!justSettled)closeMainModal();
      }
      if (justSettled && isModalOpen && !isSpinning) {
        renderHistory();
        isSpinning = true;
        const th = WHEEL_THEMES[justSettled.themeKey] || getThemeForRound(justSettled.roundId);
        animateSpinOn(
          ctx, justSettled, th,
          () => wheelAngle, a => { wheelAngle = a; }, id => { spinAnimId = id; },
          winnerBannerEl,
          () => {
            isSpinning = false;
            setTimeout(() => retired?closeMainModal():renderAll(), retired?5500:2600);
          }
        );
      } else if (!isSpinning&&!retired) {
        renderAll();
      }
    } catch (_) {} finally { fetching=false; }
  }

  // ==================== POT CONTENTS MODAL ====================
  function openPotModal() {
    if (!potModalSummaryEl || !potModalGridEl) return;
    const agg = lastAgg || aggregateRound(currentBets, currentTheme);
    potModalSummaryEl.innerHTML = `
      <div class="kaneki-pot-sum-card">
        <span>Ставки золотыми яйцами</span>
        <strong class="mono-gold">${CasinoApp.formatNum(agg.totalEggs)} 🥚</strong>
      </div>
      <div class="kaneki-pot-sum-card">
        <span>Всего в банке (яйца + NFT)</span>
        <strong style="color:#4ade80;font-family:'JetBrains Mono',monospace">${CasinoApp.formatNum(agg.totalPot)} 🥚</strong>
      </div>
      <div class="kaneki-pot-sum-card">
        <span>NFT в банке</span>
        <strong>${agg.allNfts.length} шт.</strong>
      </div>
    `;

    if (agg.allNfts.length === 0) {
      potModalGridEl.innerHTML = '<div class="activity-empty" style="grid-column:1/-1;padding:18px">В банке пока нет NFT-яиц — только золотые яйца.</div>';
    } else {
      potModalGridEl.innerHTML = agg.allNfts.map(n => {
        const def = window.CasinoNFTs?.getNftDef?.(n.id);
        const bgDef = (n.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(n.backdropId) : null;
        const bgGrad = bgDef ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : '';
        const bonus = (n.backdropId && def && window.CasinoNftBackdrops?.getBackdropSellBonus)
          ? window.CasinoNftBackdrops.getBackdropSellBonus(n.backdropId, def)
          : { pct: 0, tag: '' };
        const svg = (def && window.CasinoNFTs?.renderNftSVG) ? window.CasinoNFTs.renderNftSVG(def, 64) : '🥚';
        const lightCls = bgDef && !bgDef.lightText ? ' light-backdrop' : '';
        return `
          <div class="nft-card${bgDef ? ' has-nft-backdrop' : ''}${lightCls}" style="${bgGrad ? `background:${bgGrad};border-color:${bgDef.border}` : ''}">
            <span class="nft-serial-badge">#${n.serial || 0}</span>
            ${svg}
            <div class="nft-name">${escapeHtml(def ? def.name : (n.name || n.id))}</div>
            ${bgDef ? `<div class="nft-backdrop-pill">🎨 ${escapeHtml(bgDef.name)}</div>` : ''}
            <div class="nft-price">${CasinoApp.formatNum(n.value || (def ? def.price : 0))} 🥚</div>
            <div class="subtle-hint" style="margin:2px 0 0;font-size:0.7rem">От: ${escapeHtml(n.ownerNick || `#${n.ownerShortId || 0}`)}</div>
          </div>
        `;
      }).join('');
    }
    CasinoApp.openModal('kanekiPotModal');
  }

  // ==================== REPLAY MINI-MODAL ====================
  function openReplayModal(rec) {
    if (!rec || !replayModalEl) return;
    activeReplayRec = rec;
    if (replayAnimId) {
      cancelAnimationFrame(replayAnimId);
      replayAnimId = null;
    }
    const th = WHEEL_THEMES[rec.themeKey] || getThemeForRound(rec.roundId);
    applyThemeToElement(replayModalBoxEl, th);
    if (replayTitleEl) replayTitleEl.textContent = th.title;
    if (replayBadgeEl) replayBadgeEl.textContent = th.badge;
    if (replaySubEl) replaySubEl.textContent = `Повтор прокрута от ${rec.dateLabel || formatRoundDate(rec.roundId)} • Билет #${CasinoApp.formatNum(rec.winningTicket || 0)} / ${CasinoApp.formatNum(rec.totalPot)}`;
    if (replayWinnerBannerEl) replayWinnerBannerEl.classList.add('hidden');

    const agg = aggregateRound(rec.bets || [], th);
    const players = Array.isArray(rec.players) && rec.players.length > 0 ? rec.players : agg.players;
    renderTopChancesInto(replayTopChancesEl, { ...agg, players });

    replayAngle = 0;
    drawWheelOn(replayCtx, players, replayAngle, th);
    CasinoApp.openModal('kanekiReplayModal');
  }

  function triggerReplaySpin() {
    if (!activeReplayRec) return;
    if (replayAnimId) {
      cancelAnimationFrame(replayAnimId);
      replayAnimId = null;
    }
    const th = WHEEL_THEMES[activeReplayRec.themeKey] || getThemeForRound(activeReplayRec.roundId);
    if (replaySpinBtn) replaySpinBtn.disabled = true;
    animateSpinOn(
      replayCtx, activeReplayRec, th,
      () => replayAngle, a => { replayAngle = a; }, id => { replayAnimId = id; },
      replayWinnerBannerEl,
      () => {
        if (replaySpinBtn) replaySpinBtn.disabled = false;
      }
    );
  }

  // ==================== UI RENDERING ====================
  function getEligibleNfts() {
    const st = CasinoApp.getState();
    return (st.nfts || []).filter(it => {
      const d = window.CasinoNFTs?.getNftDef?.(it.id);
      return d && !d.custom;
    });
  }

  function renderNftPicker() {
    if (!nftPickerEl) return;
    const list = getEligibleNfts();

    const validUids = new Set(list.map(x => x.uid));
    selectedNftUids.forEach(u => { if (!validUids.has(u)) selectedNftUids.delete(u); });

    if (list.length === 0) {
      nftPickerEl.innerHTML = '<div class="activity-empty" style="padding:12px">У вас нет NFT для ставки</div>';
      updateNftBetBtn();
      return;
    }

    nftPickerEl.innerHTML = list.map(it => {
      const def = window.CasinoNFTs.getNftDef(it.id);
      const val = getNftBetValue(it);
      const isSel = selectedNftUids.has(it.uid);
      const bgDef = (it.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(it.backdropId) : null;
      const bgGrad = bgDef ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : '';
      const svg = window.CasinoNFTs.renderNftSVG ? window.CasinoNFTs.renderNftSVG(def, 36) : '🥚';
      return `
        <button type="button" class="kaneki-nft-opt${isSel ? ' selected' : ''}" data-uid="${it.uid}" style="${bgGrad ? `background:${bgGrad};border-color:${bgDef.border}` : ''}">
          ${svg}
          <span class="kaneki-nft-opt-name">${escapeHtml(def.name)}</span>
          <span class="kaneki-nft-opt-sub">#${it.serial} • ${CasinoApp.formatNum(val)} 🥚</span>
        </button>
      `;
    }).join('');

    nftPickerEl.querySelectorAll('.kaneki-nft-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.uid;
        CasinoAudio.chip();
        if (selectedNftUids.has(uid)) selectedNftUids.delete(uid);
        else selectedNftUids.add(uid);
        btn.classList.toggle('selected', selectedNftUids.has(uid));
        updateNftBetBtn();
      });
    });
    updateNftBetBtn();
  }

  function updateNftBetBtn() {
    if (!betNftsBtn) return;
    const list = getEligibleNfts();
    let totalVal = 0;
    let cnt = 0;
    list.forEach(it => {
      if (selectedNftUids.has(it.uid)) {
        totalVal += getNftBetValue(it);
        cnt++;
      }
    });
    betNftsBtn.disabled = cnt === 0;
    betNftsBtn.textContent = cnt > 0
      ? `🎡 Закинуть ${cnt} NFT (${CasinoApp.formatNum(totalVal)} 🥚)`
      : 'Выберите NFT выше';
  }

  function renderTopChancesInto(containerEl, agg) {
    if (!containerEl) return;
    if (!agg || !agg.players || agg.players.length === 0) {
      containerEl.innerHTML = '<div class="activity-empty" style="padding:18px">Пока нет ставок в этом раунде</div>';
      return;
    }
    const ranked = agg.players.slice().sort((a, b) => b.totalValue - a.totalValue);
    containerEl.innerHTML = ranked.map((p, idx) => {
      const pct = (p.chance * 100).toFixed(1);
      const parts = [];
      if (p.eggs > 0) parts.push(`<span class="kaneki-stake-eggs">${CasinoApp.formatNum(p.eggs)} 🥚</span>`);
      const nftChips = renderCompactNftChips(p.nfts || [], 18);
      if (nftChips) parts.push(nftChips);
      return `
        <div class="kaneki-chance-row">
          <div class="kaneki-chance-top">
            <span class="kaneki-chance-who">
              <span class="kaneki-dot" style="background:${p.color}"></span>
              <strong>${idx + 1}. ${escapeHtml(p.nick)}</strong>
              <small>#${p.shortId}</small>
            </span>
            <span class="kaneki-chance-right">
              <span class="kaneki-chance-total">${CasinoApp.formatNum(p.totalValue)} 🥚</span>
              <span class="kaneki-chance-pct">${pct}%</span>
            </span>
          </div>
          <div class="kaneki-stake-breakdown">${parts.join('<span class="kaneki-plus">+</span>') || '0 🥚'}</div>
          <div class="kaneki-chance-bar"><span style="width:${Math.min(100, p.chance * 100)}%;background:${p.color}"></span></div>
        </div>
      `;
    }).join('');
  }

  function renderHistory() {
    if (!historyListEl) return;
    const records = Object.values(historyMap || {})
      .filter(r => r && r.roundId && r.winnerShortId)
      .sort((a, b) => (parseRoundSpinMs(b.roundId) || b.settledAt || 0) - (parseRoundSpinMs(a.roundId) || a.settledAt || 0));

    if (records.length === 0) {
      historyListEl.innerHTML = '<div class="activity-empty" style="padding:14px">Первый ежедневный розыгрыш состоится в ближайшие 12:00 по МСК — история прокрутов и всех ставок появится здесь!</div>';
      return;
    }

    historyListEl.innerHTML = records.map(r => {
      const th = WHEEL_THEMES[r.themeKey] || getThemeForRound(r.roundId);
      const bets = Array.isArray(r.bets) ? r.bets : [];
      const betsHtml = bets.map(b => {
        const items = [];
        if (b.eggs > 0) items.push(`${CasinoApp.formatNum(b.eggs)} 🥚`);
        if (Array.isArray(b.nfts) && b.nfts.length > 0) {
          items.push(b.nfts.map(n => `${escapeHtml(n.name || n.id)} #${n.serial}`).join(', '));
        }
        return `<div class="kaneki-hist-bet"><strong>${escapeHtml(b.nick)} #${b.shortId}</strong>: ${items.join(' + ')} <span class="mono-gold">(${CasinoApp.formatNum(b.totalValue)} 🥚)</span></div>`;
      }).join('');

      return `
        <div class="kaneki-hist-card">
          <div class="kaneki-hist-top">
            <div>
              <div class="kaneki-hist-date">📅 ${escapeHtml(r.dateLabel || formatRoundDate(r.roundId))} • ${escapeHtml(th.title)}</div>
              <div class="kaneki-hist-win">🏆 Победитель: <strong>${escapeHtml(r.winnerNick)} #${r.winnerShortId}</strong> • Шанс <strong>${r.winnerChance}%</strong> • Банк <strong class="mono-gold">${CasinoApp.formatNum(r.totalPot)} 🥚</strong>${r.totalNfts ? ` (${r.totalNfts} NFT)` : ''}</div>
            </div>
            <button type="button" class="btn-primary btn-sm kaneki-replay-btn" data-round="${escapeHtml(r.roundId)}">🎡 Смотреть прокрут</button>
          </div>
          <details class="kaneki-hist-details">
            <summary>Ставки до прокрута (${bets.length}) • Билет #${CasinoApp.formatNum(r.winningTicket || 0)} / ${CasinoApp.formatNum(r.totalPot)} • Hash: ${escapeHtml((r.seedHash || '').slice(0, 10))}</summary>
            <div class="kaneki-hist-bets-list">${betsHtml || '<div class="subtle-hint">Нет данных</div>'}</div>
          </details>
        </div>
      `;
    }).join('');

    historyListEl.querySelectorAll('.kaneki-replay-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const rec = historyMap[btn.dataset.round];
        if (!rec) return;
        CasinoAudio.chip();
        openReplayModal(rec);
      });
    });
  }

  function renderAll() {
    applyCurrentThemeUI();
    const agg = aggregateRound(currentBets, currentTheme);
    lastAgg = agg;
    if (potValEl) potValEl.textContent = `${CasinoApp.formatNum(agg.totalPot)} 🥚`;
    if (potIconsEl) potIconsEl.innerHTML = renderCompactNftChips(agg.allNfts, 18);
    if (playersCountEl) playersCountEl.textContent = String(agg.players.length);
    drawWheelOn(ctx, agg.players, wheelAngle, currentTheme);
    renderTopChancesInto(topChancesEl, agg);
    renderHistory();
  }

  // ==================== PLACE BETS ====================
  function getMyIdentity() {
    const st = CasinoApp.getState();
    const sid = (window.CasinoCloud && window.CasinoCloud.getShortId) ? window.CasinoCloud.getShortId() : 0;
    const nick = (st.profile && st.profile.nick) ? st.profile.nick : `Игрок #${sid}`;
    const nickColor = (st.profile && st.profile.nickColor) ? st.profile.nickColor : '';
    return { shortId: Number(sid) || 0, nick, nickColor };
  }

  function openBetConfirmModal(eggsAmount, nftItems) {
    if (betInFlight) {
      CasinoApp.toast('Дождитесь завершения предыдущей ставки…', 'info');
      return;
    }
    const eggs = Math.max(0, Math.floor(Number(eggsAmount) || 0));
    const nfts = (Array.isArray(nftItems) ? nftItems : []).filter(it => {
      const d = window.CasinoNFTs?.getNftDef?.(it.id);
      return d && !d.custom;
    });
    if (eggs <= 0 && nfts.length === 0) {
      CasinoApp.toast('Укажите сумму яиц (от 100 🥚) или выберите хотя бы одно NFT', 'error');
      return;
    }
    if (eggs > 0 && eggs < 100) {
      CasinoApp.toast('Минимальная ставка золотыми яйцами — 100 🥚', 'error');
      return;
    }
    if (eggs > 0 && (!Number.isSafeInteger(eggs) || CasinoApp.getBalance() < eggs)) {
      CasinoApp.toast('Недостаточно золотых яиц на балансе!', 'error');
      return;
    }

    let nftsVal = 0;
    const rowsHtml = nfts.map(it => {
      const def = window.CasinoNFTs.getNftDef(it.id);
      const val = getNftBetValue(it);
      nftsVal += val;
      const bgDef = (it.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(it.backdropId) : null;
      const bgGrad = bgDef ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : '';
      const bonus = (it.backdropId && window.CasinoNftBackdrops?.getBackdropSellBonus)
        ? window.CasinoNftBackdrops.getBackdropSellBonus(it.backdropId, def)
        : { pct: 0, tag: '' };
      const svg = window.CasinoNFTs?.renderNftSVG ? window.CasinoNFTs.renderNftSVG(def, 34) : '🥚';
      return `
        <div class="bulk-sell-row">
          <div class="bulk-sell-thumb" style="${bgGrad ? `background:${bgGrad};border-color:${bgDef.border}` : ''}">${svg}</div>
          <div class="bulk-sell-info">
            <div class="bulk-sell-name">${escapeHtml(def.name)} <span class="bulk-sell-serial">#${it.serial}</span></div>
            ${bgDef ? `<div class="bulk-sell-bg">🎨 ${escapeHtml(bgDef.name)}${bonus.pct > 0 ? `<span class="bg-bonus-tag">${bonus.tag}</span>` : ''}</div>` : ''}
          </div>
          <div class="bulk-sell-price">${CasinoApp.formatNum(val)} 🥚</div>
        </div>
      `;
    }).join('');

    const totalVal = eggs + nftsVal;
    pendingConfirmBet = { eggs, nftUids: nfts.map(x => x.uid) };

    if (confirmSummaryEl) {
      confirmSummaryEl.innerHTML = `
        <div>Золотых яиц: <strong class="mono-gold">${CasinoApp.formatNum(eggs)} 🥚</strong></div>
        <div>Выбрано NFT: <strong>${nfts.length} шт.</strong>${nfts.length > 0 ? ` (<span class="mono-gold">${CasinoApp.formatNum(nftsVal)} 🥚</span>)` : ''}</div>
        <div style="font-size:1rem;color:#4ade80;font-weight:900;margin-top:4px">Общая ценность ставки: ${CasinoApp.formatNum(totalVal)} 🥚</div>
      `;
    }
    if (confirmNftsEl) {
      confirmNftsEl.innerHTML = rowsHtml;
      confirmNftsEl.classList.toggle('hidden', nfts.length === 0);
    }
    if (confirmOkBtn) {
      confirmOkBtn.disabled = false;
      confirmOkBtn.textContent = `✅ Подтвердить (${CasinoApp.formatNum(totalVal)} 🥚)`;
    }
    CasinoApp.openModal('kanekiConfirmModal');
  }

  async function submitBet(eggsAmount, nftUidsList) {
    if (betInFlight||retired) return false;
    betInFlight = true;
    try {
      // 1. Sync latest cloud save first to prevent multi-tab / multi-device dupe
      if (window.CasinoCloud && window.CasinoCloud.pullFromCloud) {
        await window.CasinoCloud.pullFromCloud().catch(() => {});
      }

      // 2. Sync real Firebase server clock & verify round is still open and not yet settled!
      await syncServerClock(true);
      const now = getServerNow();
      currentRound = getRoundInfo(now);
      const checkRes = await fetch(`${ROOT_PATH}/history/${encodeURIComponent(currentRound.roundId)}.json`, { cache: 'no-store' });
      if (!serverTimeSynced || !checkRes.ok || currentRound.spinAtMs - getServerNow() <= 5000) {
        CasinoApp.toast('Приём ставок закрыт — начинается прокрут в 12:00 МСК!', 'info');
        return false;
      }
      const alreadySettled = checkRes.ok ? await checkRes.json() : null;
      if (alreadySettled && alreadySettled.winnerShortId) {
        CasinoApp.toast('Этот раунд уже завершён — обновите окно!', 'info');
        await fetchWheelState(true);
        return false;
      }

      const { shortId, nick, nickColor } = getMyIdentity();
      if (!shortId) {
        CasinoApp.toast('Дождитесь загрузки профиля…', 'error');
        return false;
      }

      const eggs = Math.max(0, Math.floor(Number(eggsAmount) || 0));
      if (!Number.isSafeInteger(eggs) || (eggs > 0 && eggs < 100)) {
        CasinoApp.toast('Некорректная сумма ставки!', 'error');
        return false;
      }
      if (eggs > 0 && CasinoApp.getBalance() < eggs) {
        CasinoApp.toast('Недостаточно золотых яиц на балансе!', 'error');
        return false;
      }

      // 3. Re-validate every selected NFT against current live inventory AND against NFTs already in this round!
      const st = CasinoApp.getState();
      const wantUids = new Set(Array.isArray(nftUidsList) ? nftUidsList : []);
      const existingPotKeys = new Set();
      currentBets.forEach(b => {
        if (Array.isArray(b.nfts)) {
          b.nfts.forEach(n => existingPotKeys.add(`${n.id}#${Number(n.serial) || 0}`));
        }
      });

      const validItems = [];
      const seenBatchKeys = new Set();
      (st.nfts || []).forEach(it => {
        if (!wantUids.has(it.uid)) return;
        const def = window.CasinoNFTs?.getNftDef?.(it.id);
        if (!def || def.custom) return;
        const k = `${it.id}#${Number(it.serial) || 0}`;
        if (existingPotKeys.has(k) || seenBatchKeys.has(k)) return;
        seenBatchKeys.add(k);
        validItems.push(it);
      });

      if (eggs <= 0 && validItems.length === 0) {
        CasinoApp.toast('Выбранные NFT уже недоступны или уже находятся в банке!', 'error');
        renderNftPicker();
        return false;
      }

      let nftsTotalVal = 0;
      const nftPayloads = [];
      const uidSet = new Set();
      for (const it of validItems) {
        const def = window.CasinoNFTs.getNftDef(it.id);
        const val = getNftBetValue(it);
        nftsTotalVal += val;
        uidSet.add(it.uid);
        nftPayloads.push({
          id: it.id,
          name: def.name,
          serial: Number(it.serial) || 0,
          backdropId: it.backdropId || null,
          value: val
        });
      }

      const totalValue = eggs + nftsTotalVal;
      if (totalValue <= 0) return false;

      // 4. Deduct locally synchronously BEFORE network PUT
      if(retired||getServerNow()>=FINAL_SPIN-5000)return false;
      if (eggs > 0 && !CasinoApp.spend(eggs)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        return false;
      }
      const removedBackup = [];
      if (uidSet.size > 0) {
        st.nfts = (st.nfts || []).filter(it => {
          if (uidSet.has(it.uid)) {
            removedBackup.push(it);
            return false;
          }
          return true;
        });
        if (st.profile && Array.isArray(st.profile.pinnedNfts)) {
          st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => !uidSet.has(u));
        }
        CasinoApp.saveState();
      }

      const betId = `kb_${now}_${shortId}_${Math.random().toString(36).slice(2, 6)}`;
      const betUrl = `${ROOT_PATH}/rounds/${encodeURIComponent(currentRound.roundId)}/bets/${betId}.json`;
      const betObj = {
        betId,
        shortId,
        nick,
        nickColor,
        eggs,
        nfts: nftPayloads,
        totalValue,
        t: now
      };

      try {
        const res = await fetch(`${betUrl}?print=silent`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(betObj)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (_) {
        // Anti-dupe rollback verification: NEVER refund locally if the bet actually reached Firebase!
        let landedOnServer = false;
        try {
          const verifyRes = await fetch(betUrl, { cache: 'no-store' });
          const verifyData = verifyRes.ok ? await verifyRes.json() : null;
          if (verifyData && verifyData.betId === betId) landedOnServer = true;
        } catch (_) {}

        if (!landedOnServer) {
          if (eggs > 0) CasinoApp.credit(eggs, false);
          if (removedBackup.length > 0) {
            st.nfts.push(...removedBackup);
            CasinoApp.saveState();
          }
          CasinoApp.toast('Ошибка сети — ставка отменена, средства возвращены', 'error');
          return false;
        }
      }

      CasinoApp.logOperation(currentTheme.feedLabel, `Ставка в банк (${CasinoApp.formatNum(totalValue)} 🥚)`, -eggs);
      CasinoApp.saveState();
      // Force immediate cloud sync so refreshing or switching devices can NEVER dupe spent eggs/NFTs!
      if (window.CasinoCloud && window.CasinoCloud.syncNow) {
        await window.CasinoCloud.syncNow({ force: true }).catch(() => {});
      }
      if (window.CasinoNFTs && window.CasinoNFTs.refresh) window.CasinoNFTs.refresh();

      selectedNftUids.clear();
      currentBets.push(betObj);
      CasinoAudio.chip();
      CasinoApp.toast(`🎡 Ставка +${CasinoApp.formatNum(totalValue)} 🥚 принята!`, 'win');
      renderNftPicker();
      renderAll();
      return true;
    } finally {
      betInFlight = false;
    }
  }

  // ==================== EVENT LISTENERS (ALL CLOSE BUTTONS GUARANTEED!) ====================
  openBtn.addEventListener('click', () => {
    if(retired||getServerNow()>=FINAL_SPIN)return;
    CasinoAudio.chip();
    isModalOpen = true;
    applyCurrentThemeUI();
    if (winnerBannerEl) winnerBannerEl.classList.add('hidden');
    CasinoApp.openModal('kanekiWheelModal');
    renderNftPicker();
    fetchWheelState(true);
    clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      if (isModalOpen && document.visibilityState === 'visible') {
        fetchWheelState(true);
      }
    }, 6000);
  });

  function closeMainModal() {
    isModalOpen = false;
    clearInterval(pollTimer);
    if (spinAnimId) {
      cancelAnimationFrame(spinAnimId);
      spinAnimId = null;
      isSpinning = false;
    }
    CasinoApp.closeModal('kanekiWheelModal');
  }

  closeBtn?.addEventListener('click', e => {
    e.stopPropagation();
    CasinoAudio.chip();
    closeMainModal();
  });
  modalEl.addEventListener('click', e => {
    if (e.target === modalEl) closeMainModal();
  });

  potBtnEl?.addEventListener('click', () => {
    CasinoAudio.chip();
    openPotModal();
  });

  potCloseBtn?.addEventListener('click', e => {
    e.stopPropagation();
    CasinoAudio.chip();
    CasinoApp.closeModal('kanekiPotModal');
  });
  potModalEl?.addEventListener('click', e => {
    if (e.target === potModalEl) CasinoApp.closeModal('kanekiPotModal');
  });

  function closeReplayModal() {
    if (replayAnimId) {
      cancelAnimationFrame(replayAnimId);
      replayAnimId = null;
    }
    activeReplayRec = null;
    if (replaySpinBtn) replaySpinBtn.disabled = false;
    CasinoApp.closeModal('kanekiReplayModal');
  }

  replayCloseBtn?.addEventListener('click', e => {
    e.stopPropagation();
    CasinoAudio.chip();
    closeReplayModal();
  });
  replayModalEl?.addEventListener('click', e => {
    if (e.target === replayModalEl) closeReplayModal();
  });
  replaySpinBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    triggerReplaySpin();
  });

  nftSelectAllBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    getEligibleNfts().forEach(it => selectedNftUids.add(it.uid));
    renderNftPicker();
  });

  nftClearAllBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    selectedNftUids.clear();
    renderNftPicker();
  });

  nftPickerToggleBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    if (nftPickerWrap) {
      nftPickerWrap.classList.toggle('hidden');
      if (!nftPickerWrap.classList.contains('hidden')) renderNftPicker();
    }
  });

  document.querySelectorAll('[data-kaneki-add]').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const val = btn.dataset.kanekiAdd;
      const bal = CasinoApp.getBalance();
      if (val === 'all') {
        if (eggsInput) eggsInput.value = String(Math.max(100, bal));
      } else {
        const cur = Math.max(0, Math.floor(Number(eggsInput?.value) || 0));
        if (eggsInput) eggsInput.value = String(Math.min(bal || (cur + Number(val)), cur + Number(val)));
      }
    });
  });

  function closeConfirmModal() {
    pendingConfirmBet = null;
    CasinoApp.closeModal('kanekiConfirmModal');
  }
  confirmCloseBtn?.addEventListener('click', e => {
    e.stopPropagation();
    CasinoAudio.chip();
    closeConfirmModal();
  });
  confirmCancelBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    closeConfirmModal();
  });
  confirmModalEl?.addEventListener('click', e => {
    if (e.target === confirmModalEl) closeConfirmModal();
  });
  confirmOkBtn?.addEventListener('click', async () => {
    if (!pendingConfirmBet || confirmOkBtn.disabled || betInFlight) return;
    const { eggs, nftUids } = pendingConfirmBet;
    confirmOkBtn.disabled = true;
    confirmOkBtn.textContent = 'Отправка…';
    try {
      const ok = await submitBet(eggs, nftUids);
      if (ok) closeConfirmModal();
    } finally {
      confirmOkBtn.disabled = false;
    }
  });

  betEggsBtn?.addEventListener('click', () => {
    const amt = Math.floor(Number(eggsInput?.value) || 0);
    const chosenNfts = getEligibleNfts().filter(it => selectedNftUids.has(it.uid));
    CasinoAudio.chip();
    openBetConfirmModal(amt, chosenNfts);
  });

  betNftsBtn?.addEventListener('click', () => {
    if (selectedNftUids.size === 0) return;
    const chosen = getEligibleNfts().filter(it => selectedNftUids.has(it.uid));
    if (chosen.length === 0) return;
    CasinoAudio.chip();
    openBetConfirmModal(0, chosen);
  });

  try{if(localStorage.getItem(finalKey)==='1'&&getServerNow()>=FINAL_SPIN)return;}catch(_){}
  applyCurrentThemeUI();
  openBtn.classList.toggle('hidden',getServerNow()>=FINAL_SPIN);
  const countdown=setInterval(() => {
    const now = getServerNow();
    if(now>=FINAL_SPIN){
      openBtn.classList.add('hidden');
      if(timerEl)timerEl.textContent='00:00:00';
      if(betEggsBtn)betEggsBtn.disabled=true;
      if(betNftsBtn)betNftsBtn.disabled=true;
      if(now>=finalRetryAt){finalRetryAt=now+12000;fetchWheelState(true);}
      return;
    }
    const info = getRoundInfo(now);
    const leftMs = Math.max(0, info.spinAtMs - now);
    const hms = formatHMS(leftMs);
    if (headerTimerEl) headerTimerEl.textContent = hms;
    if (timerEl) timerEl.textContent = hms;

    if (info.roundId !== currentRound.roundId) {
      fetchWheelState(true);
    }
  }, 1000);

  setTimeout(() => fetchWheelState(true), 2500);

  window.CasinoKanekiWheel = {
    THEMES: WHEEL_THEMES,
    refresh: () => {
      if (isModalOpen) {
        renderNftPicker();
        fetchWheelState(true);
      }
    }
  };
})();
