// JELTA Casino Core — Wallet, Profile, Achievements, Mini-Progress, Modals, <10% Golden Win FX
const CasinoApp = (() => {
  const STORAGE_KEY = 'jelta_casino_v3';

  const BALANCE_ACHS = [
    { id: 'bal_2500',    title: 'Начинающий',       desc: 'Накопить 2 500 золотых яиц',    target: 2500 },
    { id: 'bal_10000',   title: 'Состоятельный',    desc: 'Накопить 10 000 золотых яиц',   target: 10000 },
    { id: 'bal_50000',   title: 'Аристократ',       desc: 'Накопить 50 000 золотых яиц',   target: 50000 },
    { id: 'bal_250000',  title: 'Магнат',           desc: 'Накопить 250 000 золотых яиц',  target: 250000 },
    { id: 'bal_1000000', title: 'Император JELTA',  desc: 'Накопить 1 000 000 золотых яиц',target: 1000000 }
  ];

  const GAME_ACHS = [
    { id: 'win_sub10',    title: 'Снайпер (<10%)',       desc: 'Выиграть в любой игре с шансом ниже 10%' },
    { id: 'win_sub1',     title: 'Ювелир (≤1%)',         desc: 'Выиграть в Апгрейдере с шансом 1% или ниже' },
    { id: 'win_001',      title: 'Избранный (≤0.1%)',    desc: 'Выиграть с шансом 0.1% или 0.01%' },
    { id: 'roulette_36',  title: 'Точно в цель (×37)',   desc: 'Угадать точное число в Рулетке' },
    { id: 'mines_8',      title: 'Мастер скорлупы',      desc: 'Очистить 8+ яиц за один раунд в Минах' },
    { id: 'plinko_10',    title: 'Край пирамиды',        desc: 'Попасть в слот ×10 или выше в Плинко' },
    { id: 'gram_100',     title: 'Волк с $GRAM',         desc: 'Закрыть сделку в $GRAM с прибылью от +100%' },
    { id: 'coinflip_win', title: 'Орёл или Желток',      desc: 'Выиграть раунд в «Желток и Белок»' },
    { id: 'cups_win',     title: 'Зоркий глаз',          desc: 'Угадать золотое яйцо в «Напёрстках»' },
    { id: 'flappy_15',    title: 'Пилот Гудетама',       desc: 'Пройти 15+ труб за один забег во Флэппи' },
    { id: 'tower_20',     title: 'Шеф-архитектор',       desc: 'Построить 20+ этажей в Башне Гудетамы' },
    { id: 'panflip_10',   title: 'Король сковородки',    desc: 'Сделать 10+ бросков подряд в Омлете' }
  ];

  const DAILY_QUEST_POOL = [
    { id: 'q_flappy8',  cat: 'flappy',  title: 'Крылья удачи',      desc: 'Пройти 8 труб во Флэппи за 1 забег',              target: 8,    reward: 1500 },
    { id: 'q_flappy12', cat: 'flappy',  title: 'Ас полётов',        desc: 'Пройти 12 труб во Флэппи за 1 забег',             target: 12,   reward: 2000 },
    { id: 'q_tower10',  cat: 'tower',   title: 'Строитель',         desc: 'Построить 10 этажей в Башне за 1 забег',          target: 10,   reward: 1500 },
    { id: 'q_tower15',  cat: 'tower',   title: 'Небоскрёб',         desc: 'Построить 15 этажей в Башне за 1 забег',          target: 15,   reward: 2000 },
    { id: 'q_panflip6', cat: 'panflip', title: 'Мастер омлета',     desc: 'Сделать 6 бросков в Омлете за 1 забег',           target: 6,    reward: 1500 },
    { id: 'q_panflip9', cat: 'panflip', title: 'Шеф-повар',         desc: 'Сделать 9 бросков в Омлете за 1 забег',           target: 9,    reward: 2000 },
    { id: 'q_wires5',   cat: 'wires',   title: 'Электрик',          desc: 'Пройти 5 раундов в «Яйце-проводах»',              target: 5,    reward: 1200 },
    { id: 'q_simon4',   cat: 'simon',   title: 'Память NFT',        desc: 'Пройти 4-й раунд в «Саймоне»',                    target: 4,    reward: 1500 },
    { id: 'q_gudetama', cat: 'gude',    title: 'До блеска',         desc: 'Отполировать Гудетаму до радужного блеска',       target: 1,    reward: 1200 },
    { id: 'q_farm2k',   cat: 'farm',    title: 'Трудяга Фарма',     desc: 'Заработать 2 000 🥚 в играх Фарма',               target: 2000, reward: 1500 },
    { id: 'q_bigmult2', cat: 'mult',    title: 'Риск на ×2',        desc: 'Выиграть в казино от ×2 (ставка от 100 🥚)',      target: 1,    reward: 1500 },
    { id: 'q_bigmult3', cat: 'mult',    title: 'Охотник за ×3',     desc: 'Выиграть в казино от ×3 (ставка от 100 🥚)',      target: 1,    reward: 2000 },
    { id: 'q_coinflip', cat: 'coin',    title: 'Желток или Белок',  desc: 'Выиграть 2 раза в Монетке (ставка от 100 🥚)',    target: 2,    reward: 1500 },
    { id: 'q_cups',     cat: 'cups',    title: 'Напёрсточник',      desc: 'Угадать яйцо в «Напёрстках» (ставка от 100 🥚)',  target: 1,    reward: 1500 },
    { id: 'q_mines4',   cat: 'mines',   title: 'Сапёр',             desc: 'Очистить 4+ яйца в «Минах» (ставка от 100 🥚)',   target: 1,    reward: 1500 },
    { id: 'q_deposit',  cat: 'bank',    title: 'Инвестор',          desc: 'Открыть любой вклад в разделе «Банк»',            target: 1,    reward: 1200 }
  ];

  function getTodayKey() {
    const ms = (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now();
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTodayQuestIds(dayKey) {
    let hash = 0;
    for (let i = 0; i < dayKey.length; i++) hash = (hash * 37 + dayKey.charCodeAt(i) * 13) % 10007;
    const pool = [...DAILY_QUEST_POOL];
    const picked = [];
    const usedCats = new Set();
    let salt = 0;
    while (picked.length < 3 && pool.length > 0) {
      const idx = (hash + salt * 11) % pool.length;
      salt++;
      const q = pool.splice(idx, 1)[0];
      if (usedCats.has(q.cat)) continue;
      usedCats.add(q.cat);
      picked.push(q.id);
    }
    return picked;
  }

  function ensureDailyQuests() {
    const today = getTodayKey();
    if (!state.dailyQuests || state.dailyQuests.day !== today) {
      state.dailyQuests = { day: today, ids: getTodayQuestIds(today), progress: {}, claimed: {} };
    }
    const validIds = new Set(DAILY_QUEST_POOL.map(q => q.id));
    if (!Array.isArray(state.dailyQuests.ids) || state.dailyQuests.ids.length !== 3 || state.dailyQuests.ids.some(id => !validIds.has(id))) {
      state.dailyQuests.ids = getTodayQuestIds(today);
    }
    if (!state.dailyQuests.progress) state.dailyQuests.progress = {};
    if (!state.dailyQuests.claimed) state.dailyQuests.claimed = {};
    return state.dailyQuests;
  }

  function countClaimableQuests() {
    const dq = ensureDailyQuests();
    let n = 0;
    for (const qid of dq.ids) {
      const def = DAILY_QUEST_POOL.find(q => q.id === qid);
      if (!def || dq.claimed[qid]) continue;
      if ((Number(dq.progress[qid]) || 0) >= def.target) n++;
    }
    return n;
  }

  function updateQuestProgress(qid, val, mode = 'add') {
    const dq = ensureDailyQuests();
    if (!dq.ids.includes(qid) || dq.claimed[qid]) return;
    const def = DAILY_QUEST_POOL.find(q => q.id === qid);
    if (!def) return;
    const prev = Number(dq.progress[qid]) || 0;
    const next = mode === 'max' ? Math.max(prev, val) : (prev + val);
    dq.progress[qid] = Math.min(def.target, next);
    if (prev < def.target && dq.progress[qid] >= def.target) {
      toast(`📋 Задание выполнено: «${def.title}»! Заберите +${formatNum(def.reward)} 🥚 в Достижениях`, 'win');
    }
  }

  let state = {
    balance: 1000,
    peakBalance: 1000,
    gamesPlayed: 0,
    totalWon: 0,
    clicks: 0,
    clickerLevel: 1,
    totalOperations: 1,
    updatedAt: 0,
    history: [{ t: Date.now(), bal: 1000 }],
    gameHistory: [], // persistent { t, game, detail, bet, payout }
    profile: { nick: 'Игрок', avatarId: 'count', pinnedNfts: [] },
    nfts: [], // array of { uid, id }
    achievements: {}, // id -> timestamp
    seenAchievements: [] // ids already viewed in Achievements modal
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved.balance === 'number') {
      state = {
        ...state,
        ...saved,
        profile: { ...state.profile, ...(saved.profile || {}) },
        nfts: Array.isArray(saved.nfts) ? saved.nfts : [],
        gameHistory: Array.isArray(saved.gameHistory) ? saved.gameHistory : [],
        achievements: saved.achievements || {},
        seenAchievements: Array.isArray(saved.seenAchievements) ? saved.seenAchievements : []
      };
      if (!Array.isArray(state.history) || state.history.length === 0) {
        state.history = [{ t: Date.now(), bal: state.balance }];
      }
      state.totalOperations = Math.max(Number(state.totalOperations) || 0, state.history.length);
      state.clickerLevel = Math.max(1, Number(state.clickerLevel) || 1);
      state.peakBalance = Math.max(state.peakBalance || state.balance, state.balance);
    }
  } catch (_) {}

  // Keep the original serial, background, artwork reference and last claim time.
  function normalizeProfilePin() {
    const pins=state.profile.pinnedNfts;
    if(!Array.isArray(pins)){state.profile.pinnedNfts=[];return;}
    if(pins.length>1)state.profile.pinnedNfts=pins.filter(uid=>uid&&state.nfts.some(item=>item?.uid===uid)).slice(0,1);
  }
  function migrateStudioAvatars() {
    if (!Array.isArray(state.studioAvatars)) state.studioAvatars = [];
    if (!state.nfts.some(n => n?.id?.startsWith('custom_'))) return;
    const seen = new Set(state.studioAvatars.map(a => a.uid || a.id));
    const moved = new Set();
    state.nfts = state.nfts.filter(n => {
      if (!n?.id?.startsWith('custom_')) return true;
      moved.add(n.uid);
      if (!seen.has(n.uid || n.id)) state.studioAvatars.push(n);
      seen.add(n.uid || n.id);
      return false;
    });
    state.profile.pinnedNfts = (state.profile.pinnedNfts || []).filter(uid => !moved.has(uid));
  }
  migrateStudioAvatars();
  normalizeProfilePin();

  // UI visibility follows the verified session. The Worker checks each privileged action.
  let isSpecialAccount = false;
  window.addEventListener('jelta:session',event=>{
    isSpecialAccount=event.detail?.founder===true;
    updateRefillBtnState();
    if(isSpecialAccount){
      window.CasinoNFTs?.refreshAll();
      window.CasinoCloud?.revealAdminBtn();
    }
  });

  // Cross-tab localStorage sync (prevents double-spending without infinite ping-pong loop!)
  window.addEventListener('storage', e => {
    if(e.key==='jelta_last_tg_id_v1'&&window.CasinoTelegram?.tgId&&e.newValue!==window.CasinoTelegram.tgId){
      document.body.inert=true;
      window.location.reload();
      return;
    }
    if(window.CasinoTelegram?.tgId&&localStorage.getItem('jelta_last_tg_id_v1')!==window.CasinoTelegram.tgId)return;
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        const parsedTs = Number(parsed?.updatedAt) || 0;
        const localTs = Number(state.updatedAt) || 0;
        if (parsed && typeof parsed.balance === 'number' && parsedTs > localTs) {
          applyRemoteState(parsed, parsedTs, { skipSave: true });
        }
      } catch (_) {}
    }
  });

  // Active game/bet lock
  const activeGames = new Set();
  const refillBtnEl = document.getElementById('refillBtn');
  const donateButton=document.getElementById('donateBtn');
  const donateDialog=document.getElementById('donateDialog');
  const donateStars=document.getElementById('donateStars');
  const donateEggs=document.getElementById('donateEggs');
  if(donateButton&&donateDialog&&donateStars&&donateEggs){
    donateButton.hidden=false;
    const payButton=document.getElementById('donatePay');
    const donationStatus=document.getElementById('donateStatus');
    const validStars=()=>donateStars.validity.valid&&Number.isInteger(donateStars.valueAsNumber);
    const updateDonationQuote=()=>{
      const stars=donateStars.valueAsNumber;
      const eggs=stars*10000;
      payButton.disabled=!validStars();
      donateEggs.textContent=Number.isSafeInteger(stars)&&stars>0&&Number.isSafeInteger(eggs)
        ? new Intl.NumberFormat('ru-RU').format(eggs) : '—';
    };
    donateStars.addEventListener('input',updateDonationQuote);
    payButton.addEventListener('click',async ()=>{
      const tg=window.Telegram?.WebApp;
      if(payButton.disabled||!validStars())return;
      if(!tg?.initData||typeof tg.openInvoice!=='function'){
        donationStatus.textContent='Открой игру из Telegram, чтобы оплатить.';
        return;
      }
      payButton.disabled=donateStars.disabled=true;
      donationStatus.textContent='Готовим счёт…';
      try{
        const response=await fetch('https://jelta.makarminkov2010.workers.dev/api/egg-donation',{
          method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'text/plain;charset=UTF-8'},
          body:JSON.stringify({initData:tg.initData,stars:donateStars.valueAsNumber})
        });
        if(!response.ok)throw Error('Invoice unavailable');
        const {url}=await response.json();
        if(new URL(url).origin!=='https://t.me')throw Error('Invalid invoice link');
        await new Promise(resolve=>tg.openInvoice(url,resolve)).then(status=>{
          donationStatus.textContent=status==='paid'?'Telegram подтвердил оплату. Баланс обновится после обработки платежа.'
            :status==='pending'?'Telegram обрабатывает платёж. Помощь — /paysupport.':'Оплата не завершена.';
          if(status==='paid')window.CasinoCloud?.pull?.().catch(()=>{});
        });
      }catch{donationStatus.textContent='Счёт сейчас недоступен. Помощь — /paysupport.'}
      finally{donateStars.disabled=false;updateDonationQuote()}
    });
    donateButton.addEventListener('click',()=>{updateDonationQuote();donateDialog.showModal()});
  }

  function updateRefillBtnState() {
    if (!refillBtnEl) return;
    refillBtnEl.hidden = !isSpecialAccount;
    refillBtnEl.disabled = !isSpecialAccount;
  }

  function setGameActive(gameKey, isActive) {
    if (isActive) activeGames.add(gameKey);
    else activeGames.delete(gameKey);
    updateRefillBtnState();
  }

  function isAnyGameActive() {
    return activeGames.size > 0;
  }

  // Fish Luck Boost (+10% for 1 next game)
  let luckCharges = 0;
  const onLuckEndCallbacks = [];
  const onHistoryChangeCallbacks = [];

  const luckBadgeEl = document.getElementById('luckBadge');
  const luckTimerEl = document.getElementById('luckTimer');
  const aqLuckTagEl = document.getElementById('aqLuckTag');

  function isLuckBoost() { return luckCharges > 0; }

  function updateLuckUI() {
    if (luckCharges > 0) {
      if (luckTimerEl) luckTimerEl.textContent = '1 игра';
      if (luckBadgeEl) luckBadgeEl.classList.remove('hidden');
      if (aqLuckTagEl) {
        aqLuckTagEl.textContent = '+10% на 1 игру';
        aqLuckTagEl.classList.remove('hidden');
      }
    } else {
      if (luckBadgeEl) luckBadgeEl.classList.add('hidden');
      if (aqLuckTagEl) aqLuckTagEl.classList.add('hidden');
    }
  }

  function activateLuck2x() {
    luckCharges = 1;
    updateLuckUI();
  }

  function consumeLuck() {
    if (luckCharges <= 0) return false;
    luckCharges = 0;
    updateLuckUI();
    onLuckEndCallbacks.forEach(cb => cb());
    return true;
  }

  function onLuckEnd(cb) { onLuckEndCallbacks.push(cb); }
  function onHistoryChange(cb) { onHistoryChangeCallbacks.push(cb); }

  const balanceEl = document.getElementById('balanceDisplay');
  const balanceDeltaEl = document.getElementById('balanceDelta');
  const statGamesEl = document.getElementById('statGames');
  const statWonEl = document.getElementById('statWon');
  const activityListEl = document.getElementById('activityList');
  const toastContainer = document.getElementById('toastContainer');
  const jackpotBannerEl = document.getElementById('jackpotBanner');
  const goldenWinFxEl = document.getElementById('goldenWinFx');
  const gwKickerEl = document.getElementById('gwKicker');
  const gwTitleEl = document.getElementById('gwTitle');
  const achCounterBadge = document.getElementById('achCounterBadge');
  let bannerTimeout = null;
  let goldenFxTimeout = null;
  let deltaAnimTimeout = null;

  function animateBalanceDelta(diff) {
    if (!diff || !balanceEl) return;
    const isUp = diff > 0;
    balanceEl.classList.toggle('bump-up',isUp);
    balanceEl.classList.toggle('bump-down',!isUp);
    if (balanceDeltaEl) {
      balanceDeltaEl.textContent = `${isUp ? '+' : ''}${formatNum(diff)}`;
      balanceDeltaEl.className = 'balance-delta '+(isUp?'show-up':'show-down');
      balanceDeltaEl.getAnimations?.().forEach(a=>{a.currentTime=0;a.play()});
    }
    if (deltaAnimTimeout) clearTimeout(deltaAnimTimeout);
    deltaAnimTimeout = setTimeout(() => {
      balanceEl.classList.remove('bump-up', 'bump-down');
    }, 320);
  }

  let localSaveTimer = null;
  let localSavePending = false;
  function flushLocalSave() {
    if(window.CasinoTelegram?.isBrowserLocked)return;
    if(window.CasinoTelegram?.tgId&&localStorage.getItem('jelta_last_tg_id_v1')!==window.CasinoTelegram.tgId)return;
    if (localSaveTimer) { clearTimeout(localSaveTimer); localSaveTimer = null; }
    if (!localSavePending) return;
    localSavePending = false;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }
  window.addEventListener('pagehide', flushLocalSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushLocalSave();
  });

  function save(skipCloud = false) {
    if(window.CasinoTelegram?.tgId&&localStorage.getItem('jelta_last_tg_id_v1')!==window.CasinoTelegram.tgId)return;
    if (!skipCloud) {
      state.updatedAt = Math.max(Date.now(), (Number(state.updatedAt) || 0) + 1);
      state.saveRev = (Number(state.saveRev) || 0) + 1;
      try { localStorage.setItem('jelta_dirty_save_v1', String(state.saveRev)); } catch (_) {}
    }
    // Debounce heavy JSON.stringify(state) (100-250KB for 1000+ NFTs) during rapid clicks/pipes to prevent frame drops!
    localSavePending = true;
    if (!localSaveTimer) {
      localSaveTimer = setTimeout(flushLocalSave, 220);
    }
    if (!skipCloud && window.CasinoCloud && window.CasinoCloud.sync) window.CasinoCloud.sync();
  }

  function applyRemoteState(remoteSave, remoteUpdatedAt, opts = {}) {
    if (!remoteSave || typeof remoteSave !== 'object') return;
    if (typeof remoteSave.saveRev === 'number') {
      state.saveRev = Math.max(Number(remoteSave.saveRev) || 0, Number(state.saveRev) || 0);
    }
    try { localStorage.removeItem('jelta_dirty_save_v1'); } catch (_) {}
    const prevBal = state.balance;
    const nextBal = typeof remoteSave.balance === 'number' ? Math.max(0, Math.round(remoteSave.balance)) : state.balance;
    state.balance = nextBal;
    state.peakBalance = typeof remoteSave.peakBalance === 'number'
      ? Math.max(Math.round(remoteSave.peakBalance), nextBal)
      : Math.max(state.peakBalance || nextBal, nextBal);
    if (typeof remoteSave.gamesPlayed === 'number') state.gamesPlayed = remoteSave.gamesPlayed;
    if (typeof remoteSave.totalWon === 'number') state.totalWon = remoteSave.totalWon;
    if (typeof remoteSave.clicks === 'number') state.clicks = remoteSave.clicks;
    if (typeof remoteSave.clickerLevel === 'number') state.clickerLevel = Math.max(1, remoteSave.clickerLevel);
    if (typeof remoteSave.totalOperations === 'number') {
      state.totalOperations = Math.max(remoteSave.totalOperations, Array.isArray(remoteSave.history) ? remoteSave.history.length : 1);
    }
    if (Array.isArray(remoteSave.history) && remoteSave.history.length > 0) {
      state.history = remoteSave.history;
    } else {
      state.history = [{ t: Date.now(), bal: nextBal }];
    }
    if (Array.isArray(remoteSave.gameHistory)) {
      state.gameHistory = remoteSave.gameHistory;
    }
    if (remoteSave.daily && typeof remoteSave.daily === 'object') {
      state.daily = { ...remoteSave.daily };
    }
    if (remoteSave.clickerClicksHourly) state.clickerClicksHourly = { ...remoteSave.clickerClicksHourly };
    if (remoteSave.clickerHourly && typeof remoteSave.clickerHourly === 'object') {
      state.clickerHourly = { ...remoteSave.clickerHourly };
    }
    if (Array.isArray(remoteSave.deposits)) {
      state.deposits = remoteSave.deposits;
    }
    if (typeof remoteSave.lastNyDepositAt === 'number') {
      state.lastNyDepositAt = remoteSave.lastNyDepositAt;
    }
    if (remoteSave.gudetama && typeof remoteSave.gudetama === 'object') {
      state.gudetama = { ...remoteSave.gudetama };
    }
    if (typeof remoteSave.match3TotalEarned === 'number') state.match3TotalEarned = remoteSave.match3TotalEarned;
    if (typeof remoteSave.wiresTotalEarned === 'number') state.wiresTotalEarned = remoteSave.wiresTotalEarned;
    if (typeof remoteSave.quizTotalEarned === 'number') state.quizTotalEarned = remoteSave.quizTotalEarned;
    if (typeof remoteSave.simonTotalEarned === 'number') state.simonTotalEarned = remoteSave.simonTotalEarned;
    if (typeof remoteSave.simonBest === 'number') state.simonBest = remoteSave.simonBest;
    if (typeof remoteSave.flappyBest === 'number') state.flappyBest = remoteSave.flappyBest;
    if (typeof remoteSave.flappyTotalEarned === 'number') state.flappyTotalEarned = remoteSave.flappyTotalEarned;
    if (typeof remoteSave.towerBest === 'number') state.towerBest = remoteSave.towerBest;
    if (typeof remoteSave.towerTotalEarned === 'number') state.towerTotalEarned = remoteSave.towerTotalEarned;
    if (typeof remoteSave.panflipBest === 'number') state.panflipBest = remoteSave.panflipBest;
    if (typeof remoteSave.panflipTotalEarned === 'number') state.panflipTotalEarned = remoteSave.panflipTotalEarned;
    if (Array.isArray(remoteSave.seenMailIds)) state.seenMailIds = remoteSave.seenMailIds;
    if (typeof remoteSave.lastSeenMailT === 'number') state.lastSeenMailT = remoteSave.lastSeenMailT;
    if (typeof remoteSave.lastSeenChatT === 'number') state.lastSeenChatT = remoteSave.lastSeenChatT;
    if (remoteSave.profile && typeof remoteSave.profile === 'object') {
      state.profile = {
        ...state.profile,
        ...remoteSave.profile,
        pinnedNfts: Array.isArray(remoteSave.profile.pinnedNfts) ? remoteSave.profile.pinnedNfts : []
      };
    }
    state.nfts = Array.isArray(remoteSave.nfts) ? remoteSave.nfts : [];
    state.studioAvatars = Array.isArray(remoteSave.studioAvatars) ? remoteSave.studioAvatars : [];
    state.duelNet = Number(remoteSave.duelNet) || 0;
    migrateStudioAvatars();
    state.transferSeq=Number(remoteSave.transferSeq)||0;
    normalizeProfilePin();
    state.achievements = (remoteSave.achievements && typeof remoteSave.achievements === 'object') ? remoteSave.achievements : {};
    state.seenAchievements = Array.isArray(remoteSave.seenAchievements) ? remoteSave.seenAchievements : [];
    if (remoteSave.dailyQuests && typeof remoteSave.dailyQuests === 'object') {
      state.dailyQuests = remoteSave.dailyQuests;
    }
    if (remoteSave.limitedBought && typeof remoteSave.limitedBought === 'object') {
      state.limitedBought = { ...remoteSave.limitedBought };
    }
    if (remoteSave.rollbacksDone && typeof remoteSave.rollbacksDone === 'object') {
      state.rollbacksDone = { ...remoteSave.rollbacksDone };
    }
    if (typeof remoteSave.farmBanUntil === 'number') {
      state.farmBanUntil = remoteSave.farmBanUntil;
    }
    if (remoteSave.appliedAdminActions && typeof remoteSave.appliedAdminActions === 'object') {
      state.appliedAdminActions = { ...remoteSave.appliedAdminActions };
    }
    if (remoteSave.gameStats && typeof remoteSave.gameStats === 'object') {
      state.gameStats = { ...remoteSave.gameStats };
    }
    ensureGameStats();
    state.updatedAt = Number(remoteUpdatedAt) || Number(remoteSave.updatedAt) || Date.now();

    if (!opts.skipSave) save(true);
    renderWallet();
    if (nextBal !== prevBal) animateBalanceDelta(nextBal - prevBal);
    onHistoryChangeCallbacks.forEach(cb => cb(state.history, true));

    const clickCountEl = document.getElementById('clickerCountDisplay');
    if (clickCountEl) clickCountEl.textContent = formatNum(state.clicks || 0);
    if (window.CasinoClicker && window.CasinoClicker.refresh) window.CasinoClicker.refresh();
    if (window.CasinoMatch3 && window.CasinoMatch3.refresh) window.CasinoMatch3.refresh();
    if (window.CasinoGudetama && window.CasinoGudetama.refresh) window.CasinoGudetama.refresh();
    if (window.CasinoWires && window.CasinoWires.refresh) window.CasinoWires.refresh();
    if (window.CasinoQuiz && window.CasinoQuiz.refresh) window.CasinoQuiz.refresh();
    if (window.CasinoSimon && window.CasinoSimon.refresh) window.CasinoSimon.refresh();
    if (window.CasinoFlappy && window.CasinoFlappy.refresh) window.CasinoFlappy.refresh();
    if (window.CasinoTower && window.CasinoTower.refresh) window.CasinoTower.refresh();
    if (window.CasinoPanFlip && window.CasinoPanFlip.refresh) window.CasinoPanFlip.refresh();
    if (window.CasinoDeposits && window.CasinoDeposits.refresh) window.CasinoDeposits.refresh();
    if (window.CasinoCups && window.CasinoCups.refresh) window.CasinoCups.refresh();
    if (window.CasinoCoinFlip && window.CasinoCoinFlip.refresh) window.CasinoCoinFlip.refresh();
    if (window.CasinoEggCrash && window.CasinoEggCrash.refresh) window.CasinoEggCrash.refresh();
    if (window.CasinoDaily && window.CasinoDaily.refresh) window.CasinoDaily.refresh();
    if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
    const achModal = document.getElementById('achievementsModal');
    if (achModal && !achModal.classList.contains('hidden')) renderAchievementsModal();
  }

  const numberFormat = new Intl.NumberFormat('ru-RU');
  function formatNum(n) { return numberFormat.format(Math.round(n)); }

  function pushHistoryPoint() {
    state.peakBalance = Math.max(state.peakBalance, state.balance);
    state.totalOperations = (Number(state.totalOperations) || state.history.length) + 1;
    state.history.push({ t: Date.now(), bal: state.balance });
    // Keep chart smooth without ever resetting totalOperations
    if (state.history.length > 2000) {
      // Compress oldest half by keeping every 2nd point so full trajectory is preserved
      const kept = [];
      for (let i = 0; i < 1000; i += 2) kept.push(state.history[i]);
      state.history = kept.concat(state.history.slice(1000));
    }
    checkBalanceAchievements();
    onHistoryChangeCallbacks.forEach(cb => cb(state.history));
  }

  function renderWallet() {
    setLabel(balanceEl,formatNum(state.balance));
    setLabel(statGamesEl,formatNum(state.gamesPlayed));
    setLabel(statWonEl,formatNum(state.totalWon));
    if (achCounterBadge) {
      const seenSet = new Set(state.seenAchievements || []);
      const unseenCount = Object.keys(state.achievements).filter(id => !seenSet.has(id)).length + countClaimableQuests();
      setLabel(achCounterBadge,String(unseenCount));
      achCounterBadge.classList.toggle('hidden', unseenCount <= 0);
    }
    updateRefillBtnState();
  }

  function markAchievementsSeen() {
    state.seenAchievements = Object.keys(state.achievements);
    save();
    renderWallet();
  }

  // Randomized rounding preserves expected returns in integer currency.
  function fairRound(value) {
    const low = Math.floor(value);
    return low + (Math.random() < value - low ? 1 : 0);
  }

  function getBalance() { return state.balance; }

  function spend(amount) {
    amount = Math.round(amount);
    if (!Number.isSafeInteger(amount)||!Number.isSafeInteger(state.balance)||amount<=0||amount>state.balance) return false;
    state.balance -= amount;
    pushHistoryPoint();
    save();
    renderWallet();
    animateBalanceDelta(-amount);
    return true;
  }

  function penalizePercent(pct) {
    const loss = Math.round(state.balance * (pct / 100));
    if (loss > 0) {
      state.balance = Math.max(0, state.balance - loss);
      pushHistoryPoint();
      save();
      renderWallet();
      animateBalanceDelta(-loss);
    }
    return loss;
  }

  function getFarmBanUntil() {
    if (isSpecialAccount) return 0;
    const stateBan = Number(state.farmBanUntil) || 0;
    const cloudBan = (window.CasinoCloud && window.CasinoCloud.getFarmBanUntil)
      ? (Number(window.CasinoCloud.getFarmBanUntil()) || 0)
      : (Number(localStorage.getItem('jelta_short_id_v1')) === 494 ? Date.UTC(2093, 11, 6, 0, 0, 0) : 0);
    return Math.max(stateBan, cloudBan);
  }

  function getServerNowMs() {
    return (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now();
  }

  function showFarmBanToast() {
    if (window.CasinoAudio && window.CasinoAudio.lose) CasinoAudio.lose();
    const until = getFarmBanUntil();
    const dt = until > getServerNowMs() ? new Date(until).toLocaleDateString('ru-RU') : '06.12.2093';
    toast(`🚫 Доступ к разделу «Фарм» заблокирован до ${dt} за нарушение правил!`, 'error');
  }

  function credit(amount, countAsWin = true, skipHistory = false) {
    amount = Math.round(amount);
    if (!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(state.balance+amount)) return;
    if (skipHistory && !countAsWin && getFarmBanUntil() > getServerNowMs()) return;
    state.balance += amount;
    if (countAsWin) state.totalWon += amount;
    state.peakBalance = Math.max(state.peakBalance, state.balance);
    if (!skipHistory) {
      pushHistoryPoint();
    } else {
      checkBalanceAchievements();
      if (state.history.length > 0) {
        state.history[state.history.length - 1].bal = state.balance;
      }
      onHistoryChangeCallbacks.forEach(cb => cb(state.history));
    }
    save();
    renderWallet();
    animateBalanceDelta(amount);
  }

  // ==================== ACHIEVEMENTS ====================
  function unlockAchievement(id) {
    if (state.achievements[id]) return;
    const all = [...BALANCE_ACHS, ...GAME_ACHS];
    const def = all.find(a => a.id === id);
    if (!def) return;
    state.achievements[id] = Date.now();
    save();
    renderWallet();
    toast(`Достижение получено: «${def.title}»`, 'win');
  }

  function checkBalanceAchievements() {
    const best = Math.max(state.balance, state.peakBalance);
    for (const a of BALANCE_ACHS) {
      if (best >= a.target) unlockAchievement(a.id);
    }
  }

  function renderAchChickSVG(id, unlocked) {
    const body = unlocked ? '#F5C518' : '#57534E';
    const belly = unlocked ? '#FEF08A' : '#78716C';
    const beak = unlocked ? '#F97316' : '#A8A29E';
    let accessory = '';
    if (id === 'bal_2500') accessory = '<path d="M11 26 C11 21 29 21 29 26 L27 32 L13 32 Z" fill="#F5F3EF" stroke="#12100E" stroke-width="1.4"/>';
    else if (id === 'bal_10000') accessory = '<rect x="13" y="6" width="14" height="5" rx="2" fill="#3B82F6"/><rect x="10" y="10" width="20" height="2.5" rx="1" fill="#1D4ED8"/>';
    else if (id === 'bal_50000') accessory = '<circle cx="24" cy="17" r="4" fill="none" stroke="#38BDF8" stroke-width="1.6"/><line x1="28" y1="17" x2="31" y2="23" stroke="#38BDF8" stroke-width="1.2"/>';
    else if (id === 'bal_250000') accessory = '<rect x="13" y="3" width="14" height="8" rx="1.5" fill="#18181B" stroke="#F5C518" stroke-width="1.2"/><rect x="10" y="10" width="20" height="2.5" rx="1" fill="#F5C518"/>';
    else if (id === 'bal_1000000') accessory = '<polygon points="12,12 14,5 18,9 20,4 22,9 26,5 28,12" fill="#F5C518" stroke="#12100E" stroke-width="1.2"/>';
    else if (id === 'win_sub10') accessory = '<circle cx="20" cy="18" r="7" fill="none" stroke="#EF4444" stroke-width="1.5"/><line x1="20" y1="9" x2="20" y2="27" stroke="#EF4444" stroke-width="1.2"/><line x1="11" y1="18" x2="29" y2="18" stroke="#EF4444" stroke-width="1.2"/>';
    else if (id === 'win_sub1') accessory = '<polygon points="20,4 25,9 20,14 15,9" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1"/>';
    else if (id === 'win_001') accessory = '<ellipse cx="20" cy="7" rx="8" ry="2.5" fill="none" stroke="#FDE047" stroke-width="2"/>';
    else if (id === 'roulette_36') accessory = '<circle cx="20" cy="8" r="4.5" fill="#DC2626" stroke="#F5C518" stroke-width="1.4"/>';
    else if (id === 'mines_8') accessory = '<path d="M12 12 L16 8 L20 12 L24 8 L28 12" fill="none" stroke="#F5F3EF" stroke-width="2.2" stroke-linecap="round"/>';
    else if (id === 'plinko_10') accessory = '<polygon points="20,4 27,13 13,13" fill="#A855F7" stroke="#F5F3EF" stroke-width="1.2"/>';
    else if (id === 'gram_100') accessory = '<polyline points="9,26 15,20 20,23 30,11" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round"/>';
    return `
      <svg class="ach-chick-icon" viewBox="0 0 40 40" width="38" height="38" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="22" r="12" fill="${body}" stroke="#12100E" stroke-width="1.8"/>
        <ellipse cx="20" cy="25" rx="7.5" ry="6.5" fill="${belly}" opacity="0.65"/>
        <path d="M8 21 Q4 24 9 27" fill="${body}" stroke="#12100E" stroke-width="1.4"/>
        <path d="M32 21 Q36 24 31 27" fill="${body}" stroke="#12100E" stroke-width="1.4"/>
        <circle cx="16" cy="19" r="1.9" fill="#12100E"/>
        <circle cx="24" cy="19" r="1.9" fill="#12100E"/>
        <polygon points="17.5,21.5 22.5,21.5 20,25" fill="${beak}" stroke="#12100E" stroke-width="1"/>
        ${accessory}
      </svg>
    `;
  }

  function renderDailyQuests() {
    const qGrid = document.getElementById('dailyQuestsGrid');
    if (!qGrid) return;
    const dq = ensureDailyQuests();
    qGrid.innerHTML = '';
    dq.ids.forEach(qid => {
      const def = DAILY_QUEST_POOL.find(q => q.id === qid);
      if (!def) return;
      const cur = Math.min(def.target, Math.max(0, Math.round(Number(dq.progress[qid]) || 0)));
      const claimed = Boolean(dq.claimed[qid]);
      const ready = !claimed && cur >= def.target;
      const pct = Math.min(100, Math.round((cur / def.target) * 100));
      const card = document.createElement('div');
      card.className = `quest-card${claimed ? ' claimed' : (ready ? ' ready' : '')}`;
      card.innerHTML = `
        <div class="quest-top">
          <strong>${def.title}</strong>
          <span class="mono-gold">+${formatNum(def.reward)} 🥚</span>
        </div>
        <div class="quest-desc">${def.desc}</div>
        <div class="ach-progress-track"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        <div class="quest-foot">
          <span class="ach-progress-lbl">${formatNum(cur)} / ${formatNum(def.target)}</span>
          ${claimed
            ? '<span class="ach-badge">Получено ✓</span>'
            : (ready
              ? '<button type="button" class="btn-success btn-sm quest-claim-btn">Забрать</button>'
              : '<span class="ach-badge">В процессе</span>')}
        </div>
      `;
      card.querySelector('.quest-claim-btn')?.addEventListener('click', () => {
        if (dq.claimed[qid]) return;
        dq.claimed[qid] = Date.now();
        credit(def.reward, true);
        logOperation('Ежедневное задание', `«${def.title}»`, def.reward);
        save();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
        CasinoAudio.winTier(25);
        burstCrystals(22);
        toast(`Задание «${def.title}» выполнено! +${formatNum(def.reward)} 🥚`, 'win');
        renderWallet();
        renderDailyQuests();
      });
      qGrid.appendChild(card);
    });
  }

  function renderAchievementsModal() {
    renderDailyQuests();
    const balGrid = document.getElementById('achBalanceGrid');
    const gameGrid = document.getElementById('achGameGrid');
    const summaryEl = document.getElementById('achModalSummary');
    if (!balGrid || !gameGrid) return;

    const total = BALANCE_ACHS.length + GAME_ACHS.length;
    const unlockedCount = Object.keys(state.achievements).length;
    if (summaryEl) summaryEl.textContent = `Получено ${unlockedCount} из ${total}`;

    const best = Math.max(state.balance, state.peakBalance);
    balGrid.innerHTML = BALANCE_ACHS.map(a => {
      const done = Boolean(state.achievements[a.id]);
      const pct = Math.min(100, Math.round((best / a.target) * 100));
      const curShow = Math.min(best, a.target);
      return `
        <div class="ach-card ${done ? 'unlocked' : 'locked'}">
          <div class="ach-top">
            <div class="ach-title-row">${renderAchChickSVG(a.id, done)}<span class="ach-title">${a.title}</span></div>
            <span class="ach-badge">${done ? '✓ Получено' : `${pct}%`}</span>
          </div>
          <div class="ach-desc">${a.desc}</div>
          <div class="ach-prog-track"><div class="ach-prog-fill" style="width:${pct}%"></div></div>
          <div class="ach-prog-text">${formatNum(curShow)} / ${formatNum(a.target)}</div>
        </div>
      `;
    }).join('');

    gameGrid.innerHTML = GAME_ACHS.map(a => {
      const done = Boolean(state.achievements[a.id]);
      return `
        <div class="ach-card ${done ? 'unlocked' : 'locked'}">
          <div class="ach-top">
            <div class="ach-title-row">${renderAchChickSVG(a.id, done)}<span class="ach-title">${a.title}</span></div>
            <span class="ach-badge">${done ? '✓ Получено' : 'Закрыто'}</span>
          </div>
          <div class="ach-desc">${a.desc}</div>
        </div>
      `;
    }).join('');
  }

  let historyPage = 1;
  const HISTORY_PER_PAGE = 10;

  function setLabel(el,value){if(el&&el.textContent!==value)el.textContent=value}
  const operationDate=new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  function renderGameHistory(page = historyPage) {
    if (!activityListEl || document.getElementById('historyModal')?.classList.contains('hidden')) return;
    const list = Array.isArray(state.gameHistory) ? state.gameHistory : [];
    const pagEl = document.getElementById('historyPagination');
    if (list.length === 0) {
      activityListEl.innerHTML = '<div class="activity-empty">История пока пуста. Сделайте первую ставку.</div>';
      if (pagEl) pagEl.innerHTML = '';
      return;
    }
    const totalPages = Math.max(1, Math.ceil(list.length / HISTORY_PER_PAGE));
    historyPage = Math.min(Math.max(1, page), totalPages);
    const start = (historyPage - 1) * HISTORY_PER_PAGE;
    const slice = list.slice(start, start + HISTORY_PER_PAGE);

    const safeText=v=>String(v??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
    activityListEl.innerHTML = slice.map(entry => {
      const isWin = entry.payout > 0;
      const dt = operationDate.format(Math.abs(Number(entry.t))<=8640000000000000?Number(entry.t):Date.now());
      return `
        <div class="activity-item ${isWin ? 'win' : 'lose'}">
          <span><strong>${safeText(entry.game)}</strong> — ${safeText(entry.detail)} <small style="color:var(--text-muted)">(${dt})</small></span>
          <span class="currency-inline" style="color:${isWin ? '#4ade80' : '#f87171'}">
            ${isWin ? '+' + formatNum(entry.payout) : '-' + formatNum(entry.bet)}
            <svg width="14" height="14"><use href="#icon-crystal"/></svg>
          </span>
        </div>
      `;
    }).join('');

    if (pagEl) {
      if (totalPages <= 1) {
        pagEl.innerHTML = '';
      } else {
        pagEl.innerHTML = `
          <button type="button" class="btn-secondary btn-sm" id="histPrevBtn" ${historyPage <= 1 ? 'disabled' : ''}>← Назад</button>
          <span class="pag-info">Стр. ${historyPage} из ${totalPages} (${list.length})</span>
          <button type="button" class="btn-secondary btn-sm" id="histNextBtn" ${historyPage >= totalPages ? 'disabled' : ''}>Вперёд →</button>
        `;
        pagEl.querySelector('#histPrevBtn')?.addEventListener('click', () => { CasinoAudio.chip(); renderGameHistory(historyPage - 1); });
        pagEl.querySelector('#histNextBtn')?.addEventListener('click', () => { CasinoAudio.chip(); renderGameHistory(historyPage + 1); });
      }
    }
  }

  function sanitizeStatKey(name) {
    // Firebase RTDB rejects object keys containing . $ # [ ] / with HTTP 400 (e.g. "$GRAM")!
    const cleaned = String(name || '').replace(/[.$#[\]/]/g, '').trim();
    return cleaned || 'Игра';
  }

  function ensureGameStats() {
    if (!state.gameStats || typeof state.gameStats !== 'object') {
      state.gameStats = {};
      if (Array.isArray(state.gameHistory) && state.gameHistory.length > 0) {
        const skipOps = new Set(['Входящий перевод', 'Исходящий перевод', 'Покупка NFT', 'Продажа NFT', 'Продажа на маркете', 'Маркет NFT', 'Оффер NFT', 'Оффер принят', 'Оффер отменён', 'Вклад открыт', 'Вклад закрыт', 'Возврат средств', 'Студия NFT', 'Промокод']);
        state.gameHistory.forEach(h => {
          if (!h || !h.game || skipOps.has(h.game)) return;
          const g = sanitizeStatKey(h.game);
          const b = Math.max(0, Math.round(Number(h.bet) || 0));
          const p = Math.max(0, Math.round(Number(h.payout) || 0));
          if (!state.gameStats[g]) state.gameStats[g] = { plays: 0, wagered: 0, won: 0, net: 0 };
          state.gameStats[g].plays += 1;
          state.gameStats[g].wagered += b;
          state.gameStats[g].won += p;
          state.gameStats[g].net += (p - b);
        });
      }
    } else {
      // Migrate any legacy dirty keys (like "$GRAM") that break Firebase RTDB sync (HTTP 400)
      let fixedDirty = false;
      Object.keys(state.gameStats).forEach(rawKey => {
        if (!/[.$#[\]/]/.test(rawKey)) return;
        const safeKey = sanitizeStatKey(rawKey);
        const src = state.gameStats[rawKey];
        if (src && typeof src === 'object') {
          if (!state.gameStats[safeKey]) {
            state.gameStats[safeKey] = {
              plays: Number(src.plays) || 0,
              wagered: Number(src.wagered) || 0,
              won: Number(src.won) || 0,
              net: Number(src.net) || 0
            };
          } else {
            state.gameStats[safeKey].plays += Number(src.plays) || 0;
            state.gameStats[safeKey].wagered += Number(src.wagered) || 0;
            state.gameStats[safeKey].won += Number(src.won) || 0;
            state.gameStats[safeKey].net += Number(src.net) || 0;
          }
        }
        delete state.gameStats[rawKey];
        fixedDirty = true;
      });
      if (fixedDirty) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
      }
    }
    return state.gameStats;
  }
  function addGameStat(gameName, bet, payout) {
    if (!gameName) return;
    const gs = ensureGameStats();
    const g = sanitizeStatKey(gameName);
    const b = Math.max(0, Math.round(Number(bet) || 0));
    const p = Math.max(0, Math.round(Number(payout) || 0));
    if (!gs[g]) gs[g] = { plays: 0, wagered: 0, won: 0, net: 0 };
    gs[g].plays += 1;
    gs[g].wagered += b;
    gs[g].won += p;
    gs[g].net += (p - b);
  }
  ensureGameStats();

  function logOperation(title, detail, deltaEggs = 0) {
    if (!Array.isArray(state.gameHistory)) state.gameHistory = [];
    const d = Math.round(Number(deltaEggs) || 0);
    state.gameHistory.unshift({
      t: Date.now(),
      game: title,
      detail,
      bet: d < 0 ? Math.abs(d) : 0,
      payout: d > 0 ? d : 0
    });
    if (state.gameHistory.length > 1000) state.gameHistory.length = 1000;

    // Auto-update Farm achievements, daily quests & per-game profit stats
    const farmGames = ['Флэппи Гудетама', 'Башня Гудетамы', 'Переверни Омлет', 'Саймон (5 NFT)', 'Яйце-провода', 'Гудетама', 'Три в ряд', 'Угадай NFT'];
    if (d > 0 && farmGames.includes(title)) {
      addGameStat(title, 0, d);
      updateQuestProgress('q_farm2k', d, 'add');
    }
    if (title === 'Вклад открыт') {
      updateQuestProgress('q_deposit', 1, 'add');
    } else if (title === 'Гудетама' && d > 0) {
      updateQuestProgress('q_gudetama', 1, 'add');
    } else if (title === 'Яйце-провода' && d > 0) {
      updateQuestProgress('q_wires5', 1, 'add');
    } else if (title === 'Саймон (5 NFT)') {
      const m = String(detail).match(/раунд\s+(\d+)/i);
      const n = m ? Number(m[1]) : 0;
      if (n > 0) updateQuestProgress('q_simon4', n, 'max');
    } else if (title === 'Флэппи Гудетама') {
      const m = String(detail).match(/(\d+)/);
      const n = m ? Number(m[1]) : 0;
      if (n > 0) {
        updateQuestProgress('q_flappy8', n, 'max');
        updateQuestProgress('q_flappy12', n, 'max');
      }
      if (n >= 15) unlockAchievement('flappy_15');
    } else if (title === 'Башня Гудетамы') {
      const m = String(detail).match(/(\d+)/);
      const n = m ? Number(m[1]) : 0;
      if (n > 0) {
        updateQuestProgress('q_tower10', n, 'max');
        updateQuestProgress('q_tower15', n, 'max');
      }
      if (n >= 20) unlockAchievement('tower_20');
    } else if (title === 'Переверни Омлет') {
      const m = String(detail).match(/(\d+)/);
      const n = m ? Number(m[1]) : 0;
      if (n > 0) {
        updateQuestProgress('q_panflip6', n, 'max');
        updateQuestProgress('q_panflip9', n, 'max');
      }
      if (n >= 10) unlockAchievement('panflip_10');
    }

    save();
    renderWallet();
    renderGameHistory(historyPage);
  }

  function recordGame(gameName, detail, bet, payout, settled = false) {
    window.dispatchEvent(new CustomEvent('jelta:played',{detail:activeTab?.dataset.tab}));
    addGameStat(gameName, bet, payout);
    if (!settled) {
    state.gamesPlayed += 1;
    if (!Array.isArray(state.gameHistory)) state.gameHistory = [];
    state.gameHistory.unshift({ t: Date.now(), game: gameName, detail, bet, payout });
    if (state.gameHistory.length > 1000) state.gameHistory.length = 1000;
    }
    save();
    renderWallet();

    // Auto-detect game-specific achievements & daily quest progress
    if (payout > 0) {
      if (bet >= 100 && payout >= bet * 2) updateQuestProgress('q_bigmult2', 1, 'add');
      if (bet >= 100 && payout >= bet * 3) updateQuestProgress('q_bigmult3', 1, 'add');
      if (gameName === 'Рулетка' && bet > 0 && payout >= bet * 36) unlockAchievement('roulette_36');
      if (gameName === 'Желток и Белок' || gameName === 'Желток и Белок (NFT)') {
        unlockAchievement('coinflip_win');
        if (bet >= 100) updateQuestProgress('q_coinflip', 1, 'add');
      }
      if (gameName === 'Напёрстки' || gameName === 'Напёрстки (NFT)') {
        unlockAchievement('cups_win');
        if (bet >= 100) updateQuestProgress('q_cups', 1, 'add');
      }
      if (gameName === 'Мины') {
        const m = detail.match(/(\d+)\s+яиц/);
        const cnt = m ? Number(m[1]) : 0;
        if (cnt >= 4 && bet >= 100) updateQuestProgress('q_mines4', 1, 'add');
        if (cnt >= 8) unlockAchievement('mines_8');
      }
      if (gameName === 'Плинко') {
        const m = detail.match(/×([\d.]+)/);
        if (m && Number(m[1]) >= 10) unlockAchievement('plinko_10');
      }
      if (gameName === '$GRAM' || gameName === 'GRAM') {
        const m = detail.match(/\+([\d.]+)%/);
        if (m && Number(m[1]) >= 100) unlockAchievement('gram_100');
      }
    }

    renderGameHistory(1);
  }

  function toast(msg, type = 'info') {
    const maxToasts = window.innerWidth <= 768 ? 3 : 10;
    while (toastContainer.children.length >= maxToasts) {
      toastContainer.firstElementChild.remove();
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function showJackpotBanner(text, duration = 2600) {
    if (bannerTimeout) clearTimeout(bannerTimeout);
    jackpotBannerEl.className = 'jackpot-banner';
    jackpotBannerEl.textContent = text;
    bannerTimeout = setTimeout(() => jackpotBannerEl.classList.add('hidden'), duration);
  }

  function triggerGoldenWinOverlay(chancePercent, customKicker = null, customTitle = null) {
    if (!goldenWinFxEl) return;
    if (customKicker) {
      gwKickerEl.textContent = customKicker;
    } else {
      const chStr = chancePercent < 1 ? parseFloat(chancePercent.toFixed(2)) : chancePercent.toFixed(1);
      gwKickerEl.textContent = `ШАНС ${chStr}%`;
    }
    gwTitleEl.textContent = customTitle || (chancePercent <= 0.15 ? 'МИФИЧЕСКИЙ ЗОЛОТОЙ ДЖЕКПОТ' : 'ЗОЛОТОЙ ВЫИГРЫШ');
    goldenWinFxEl.classList.remove('hidden');
    // restart animation
    goldenWinFxEl.style.animation = 'none';
    void goldenWinFxEl.offsetWidth;
    goldenWinFxEl.style.animation = '';
    if (goldenFxTimeout) clearTimeout(goldenFxTimeout);
    goldenFxTimeout = setTimeout(() => goldenWinFxEl.classList.add('hidden'), 2650);
  }

  // ==================== GOLDEN PARTICLES & EGG MOUNTAINS ====================
  const pCanvas = document.getElementById('particleCanvas');
  const pCtx = pCanvas.getContext('2d');
  let particles = [];
  let pAnimId = null;
  let eggMountain = null;

  function resizeParticles() {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeParticles);
  resizeParticles();

  function spawnEggMountain(durationMs = 7200) {
    if(document.documentElement.classList.contains('jlLite'))return;
    const w = pCanvas.width;
    const gems = [];
    for (let i = 0; i < 85; i++) {
      const normX = Math.random();
      const ridge1 = Math.exp(-Math.pow((normX - 0.22) * 5.2, 2)) * 190;
      const ridge2 = Math.exp(-Math.pow((normX - 0.50) * 4.5, 2)) * 260;
      const ridge3 = Math.exp(-Math.pow((normX - 0.78) * 5.2, 2)) * 200;
      gems.push({
        x: normX * w,
        yFromBottom: Math.random() * (45 + Math.max(ridge1, ridge2, ridge3)),
        size: 15 + Math.random() * 24,
        rot: (Math.random() - 0.5) * 0.55,
        delay: Math.random() * 550
      });
    }
    gems.sort((a, b) => b.yFromBottom - a.yFromBottom);
    eggMountain = { startTime: performance.now(), duration: durationMs, gems };
    if (!pAnimId) animateParticles();
  }

  function drawGoldenEgg(ctx, size) {
    const rx = size * 0.5, ry = size * 0.66;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(-rx * 0.3, -ry * 0.3, rx * 0.1, 0, 0, ry);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, '#f7dc94');
    grad.addColorStop(0.62, '#c99a3b');
    grad.addColorStop(1, '#6b4d10');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawStar(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      const b = a + Math.PI / 4;
      ctx.lineTo(Math.cos(b) * r * 0.32, Math.sin(b) * r * 0.32);
    }
    ctx.closePath();
    ctx.fill();
  }

  function spawnEggRain(count = 60) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * pCanvas.width,
        y: -20 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 2,
        vy: 3.2 + Math.random() * 4.5,
        size: 10 + Math.random() * 12,
        alpha: 1,
        decay: 0.005,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.09,
        color: '#f0cf7d',
        shape: 'egg'
      });
    }
    if (!pAnimId) animateParticles();
  }

  function burstCrystals(count = 26, opts = {}) {
    const cx = opts.x ?? window.innerWidth / 2;
    const cy = opts.y ?? window.innerHeight * 0.44;
    const speedMult = opts.speed ?? 1;
    const palette = opts.palette ?? ['#fae8b6', '#e5be67', '#c99a3b', '#ffffff'];
    const shapes = opts.shapes ?? ['star', 'egg'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = (2.5 + Math.random() * 7) * speedMult;
      particles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2 * speedMult,
        size: 4 + Math.random() * 7,
        alpha: 1,
        decay: opts.decay ?? 0.015,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.18,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      });
    }
    if (!pAnimId) animateParticles();
  }

  function animateParticles() {
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    const now = performance.now();

    if (eggMountain) {
      const elapsed = now - eggMountain.startTime;
      const dur = eggMountain.duration;
      if (elapsed >= dur) eggMountain = null;
      else {
        const fadeOut = elapsed > dur - 1200 ? Math.max(0, (dur - elapsed) / 1200) : 1;
        for (const g of eggMountain.gems) {
          const ge = Math.max(0, elapsed - g.delay);
          const rise = Math.min(1, ge / 520);
          const eased = 1 - Math.pow(1 - rise, 3);
          const y = pCanvas.height + 60 - (g.yFromBottom + 60) * eased;
          pCtx.save();
          pCtx.globalAlpha = fadeOut * Math.min(1, rise * 1.4);
          pCtx.translate(g.x, y);
          pCtx.rotate(g.rot);
          drawGoldenEgg(pCtx, g.size);
          pCtx.restore();
        }
      }
    }

    particles = particles.filter(p => p.alpha > 0.02);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.vy += p.shape === 'egg' ? 0.09 : 0.14;
      p.rot += p.vrot;
      p.alpha -= p.decay;

      pCtx.save();
      pCtx.globalAlpha = Math.max(0, p.alpha);
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.fillStyle = p.color;
      if (p.shape === 'egg') drawGoldenEgg(pCtx, p.size);
      else drawStar(pCtx, p.size);
      pCtx.restore();
    }

    if (particles.length > 0 || eggMountain) pAnimId = requestAnimationFrame(animateParticles);
    else pAnimId = null;
  }

  let lastCelebratedChance = 100;
  let lastCelebratedAt = 0;

  function celebrateWin(chancePercent = 50, opts = null) {
    const skipPercent = Boolean(opts && opts.skipPercent);
    if (!skipPercent) {
      lastCelebratedChance = Number(chancePercent) || 50;
      lastCelebratedAt = Date.now();
    }
    CasinoAudio.winTier(chancePercent);
    if (!skipPercent) {
      if (chancePercent < 10) unlockAchievement('win_sub10');
      if (chancePercent <= 1) unlockAchievement('win_sub1');
      if (chancePercent <= 0.15) unlockAchievement('win_001');
    }

    if (chancePercent <= 0.15) {
      triggerGoldenWinOverlay(chancePercent, opts && opts.kicker, opts && opts.title);
      document.body.classList.remove('screen-shake');
      void document.body.offsetWidth;
      document.body.classList.add('screen-shake');
      spawnEggMountain(7200);
      spawnEggRain(75);
      setTimeout(() => spawnEggRain(55), 950);
      burstCrystals(85, { speed: 1.4, decay: 0.01 });
      if (window.CasinoAquarium && window.CasinoAquarium.startParty) {
        window.CasinoAquarium.startParty(8500);
      }
    } else if (chancePercent < 10) {
      // Elegant Golden Effects for any win with < 10% chance!
      triggerGoldenWinOverlay(chancePercent);
      burstCrystals(65, { speed: 1.25, decay: 0.011 });
      setTimeout(() => burstCrystals(40, { x: window.innerWidth * 0.3, y: window.innerHeight * 0.36, speed: 1.1 }), 240);
      setTimeout(() => burstCrystals(40, { x: window.innerWidth * 0.7, y: window.innerHeight * 0.36, speed: 1.1 }), 400);
    } else if (chancePercent <= 25) {
      burstCrystals(32);
    } else {
      burstCrystals(18);
    }
  }

  // ==================== TABS, MODE SWITCHER (CASINO / FARM) & MODALS ====================
  let currentMode = 'casino';
  const tabButtons = [...document.querySelectorAll('.tab-btn')];
  const tabsByName = new Map(tabButtons.map(btn => [btn.dataset.tab, btn]));
  let activeTab = tabButtons.find(btn => btn.classList.contains('active'));
  let activePanel = document.querySelector('.game-panel.active');
  let wireFrame = 0;

  function activateTab(target) {
    const targetBtn = tabsByName.get(target);
    if (!targetBtn || targetBtn === activeTab) return;
    const panel = document.getElementById('panel-' + target);
    if (!panel) return;
    if (targetBtn && targetBtn.dataset.section === 'farm' && getFarmBanUntil() > getServerNowMs()) {
      showFarmBanToast();
      return;
    }
    activeTab?.classList.remove('active');
    activeTab?.setAttribute('aria-selected', 'false');
    activePanel?.classList.remove('active');
    activeTab = targetBtn;
    activePanel = panel;
    activeTab.classList.add('active');
    activeTab.setAttribute('aria-selected', 'true');
    activePanel.classList.add('active');
    window.dispatchEvent(new CustomEvent('jelta:tabchange', { detail: { tab: target } }));
    if (wireFrame) cancelAnimationFrame(wireFrame);
    wireFrame = target === 'wires' ? requestAnimationFrame(() => {
      wireFrame = 0;
      window.CasinoWires?.refresh();
    }) : 0;
    if ((target === 'deposits' || target === 'nfthold') && window.CasinoDeposits && window.CasinoDeposits.refresh) {
      window.CasinoDeposits.refresh();
    }
  }

  function setMode(mode) {
    if (mode === 'farm' && getFarmBanUntil() > getServerNowMs()) {
      showFarmBanToast();
      return;
    }
    currentMode = (mode === 'farm' || mode === 'bank') ? mode : 'casino';
    const splitEl = document.getElementById('modeSplitBtn');
    if (splitEl) {
      splitEl.classList.toggle('farm-mode', currentMode === 'farm');
      splitEl.classList.toggle('bank-mode', currentMode === 'bank');
      splitEl.querySelectorAll('.mode-half').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === currentMode);
      });
    }

    let activeStillVisible = false;
    let firstModeTab = null;
    tabButtons.forEach(btn => {
      const sec = btn.dataset.section || 'casino';
      const show = sec === currentMode || sec === 'both';
      btn.classList.toggle('hidden', !show);
      if (show && sec === currentMode && !firstModeTab) firstModeTab = btn.dataset.tab;
      if (show && btn.classList.contains('active')) activeStillVisible = true;
    });

    if (!activeStillVisible && firstModeTab) {
      activateTab(firstModeTab);
    }
  }

  const modeSplitBtn = document.getElementById('modeSplitBtn');
  if (modeSplitBtn) {
    modeSplitBtn.addEventListener('click', e => {
      const half = e.target.closest('.mode-half');
      if (!half || !half.dataset.mode) return;
      if (half.dataset.mode === currentMode) return; // Stay on current section when clicking active icon
      CasinoAudio.chip();
      setMode(half.dataset.mode);
    });
  }

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn === activeTab) return;
      CasinoAudio.chip();
      activateTab(btn.dataset.tab);
    });
  });

  function syncModalBodyLock() {
    const anyOpen = !!document.querySelector('.modal-backdrop:not(.hidden)');
    document.body.classList.toggle('modal-open', anyOpen);
  }

  const modalOrigins=new WeakMap();
  const focusable='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]';
  for(const dialog of document.querySelectorAll('.modal-backdrop')){
    const title=dialog.querySelector('h2,h3,.modal-title');
    if(title&&!dialog.hasAttribute('aria-label')&&!dialog.hasAttribute('aria-labelledby')){
      title.id ||= dialog.id+'Title';
      dialog.setAttribute('aria-labelledby',title.id);
    }
    for(const button of dialog.querySelectorAll('.modal-close')){
      if(!button.hasAttribute('aria-label')&&/^[×✕x]$/i.test(button.textContent.trim()))button.setAttribute('aria-label','Закрыть');
    }
    dialog.addEventListener('keydown',e=>{
      if(e.key!=='Tab'||dialog.classList.contains('game-page'))return;
      const controls=[...dialog.querySelectorAll(focusable)].filter(x=>x.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(!first)return;
      if(e.shiftKey&&(e.target===first||e.target===dialog)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
    });
  }
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if(el.classList.contains('hidden'))modalOrigins.set(el,document.activeElement);
    el.classList.remove('hidden');
    syncModalBodyLock();
    // Defer heavy modal rendering to next frame so the modal opens INSTANTLY with zero tap lag!
    requestAnimationFrame(() => {
      if (el.classList.contains('hidden')) return;
      if(!el.contains(document.activeElement)&&!document.querySelector('dialog[open]')){
        el.tabIndex=-1;
        el.focus({preventScroll:true});
      }
      if (id === 'progressModal' && window.CasinoProgress) window.CasinoProgress.render();
      if (id === 'historyModal') renderGameHistory(1);
      if (id === 'achievementsModal') {
        markAchievementsSeen();
        renderAchievementsModal();
      }
      if (id === 'leaderboardModal' && window.CasinoCloud && window.CasinoCloud.openLeaderboard) {
        window.CasinoCloud.openLeaderboard();
      }
      if (id === 'nftModal' && window.CasinoNFTs) {
        if (window.CasinoNFTs.openNftModalFast) window.CasinoNFTs.openNftModalFast();
        else if (window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
      }
    });
    if (id === 'mailModal' && window.CasinoCloud && window.CasinoCloud.openMail) {
      window.CasinoCloud.openMail();
    }

    if (id === 'promoModal' && window.CasinoCloud && window.CasinoCloud.openPromo) {
      window.CasinoCloud.openPromo();
    }
    if (id === 'dailyModal' && window.CasinoDaily && window.CasinoDaily.open) {
      window.CasinoDaily.open();
    }
    if (id === 'chatModal' && window.CasinoCloud && window.CasinoCloud.openChat) {
      window.CasinoCloud.openChat();
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if(el){
      el.classList.add('hidden');
      const origin=modalOrigins.get(el);
      if(origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});
      modalOrigins.delete(el);
    }
    syncModalBodyLock();
  }

  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach(bg => {
    bg.addEventListener('click', e => {
      if (e.target === bg) {
        closeModal(bg.id);
      }
    });
  });

  document.getElementById('profileOpenBtn').addEventListener('click', () => {
    CasinoAudio.chip();
    if (window.CasinoCloud && window.CasinoCloud.openPlayerProfile && window.CasinoCloud.getShortId) {
      window.CasinoCloud.openPlayerProfile(window.CasinoCloud.getShortId());
    } else {
      openModal('profileModal');
      window.CasinoNFTs?.refreshProfileModal();
    }
  });
  document.getElementById('miniProgressBtn').addEventListener('click', () => { CasinoAudio.chip(); openModal('progressModal'); });
  document.getElementById('leaderboardOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('leaderboardModal'); });
  document.getElementById('nftOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('nftModal'); });
  document.getElementById('historyOpenBtn').addEventListener('click', () => { CasinoAudio.chip(); openModal('historyModal'); });
  document.getElementById('achievementsOpenBtn').addEventListener('click', () => { CasinoAudio.chip(); openModal('achievementsModal'); });
  document.getElementById('mailOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('mailModal'); });

  document.getElementById('promoOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('promoModal'); });
  document.getElementById('dailyOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('dailyModal'); });
  document.getElementById('chatOpenBtn')?.addEventListener('click', () => { CasinoAudio.chip(); openModal('chatModal'); });

  refillBtnEl.addEventListener('click', async () => {
    if (!isSpecialAccount) return;
    const raw = prompt('Додеп: введите сумму золотых яиц для начисления:', '10000');
    if (raw === null) return;
    const amt = Math.floor(Number(String(raw).replace(/\s+/g, '')) || 0);
    if (!Number.isSafeInteger(amt) || amt <= 0) {
      toast('Введите корректную положительную сумму', 'error');
      return;
    }
    if(!window.CasinoCloud?.trade)return toast('Дождись подключения к серверу','error');
    refillBtnEl.disabled=true;
    try{
      const result=await window.CasinoCloud.trade({action:'refill',amount:amt});
      if(!result?.seq)return;
    }finally{updateRefillBtnState()}
    CasinoAudio.refill();
    toast(`Начислено +${formatNum(amt)} золотых яиц!`, 'win');
  });

  const soundBtn = document.getElementById('soundToggle');
  soundBtn.addEventListener('click', () => {
    const on = CasinoAudio.toggle();
    soundBtn.setAttribute('aria-pressed',String(on));
    toast(on ? 'Звук включён' : 'Звук выключен');
  });

  // ==================== INTERACTIVE RULES BOOK MODAL ====================
  const RULES_BOOK_PAGES = [
    {
      tab: '1. Общие',
      kicker: 'Глава I • Основы',
      title: '1. Общие положения',
      clauses: [
        {
          num: '1.1',
          title: 'Статус проекта и валюты',
          text: 'JELTA — развлекательная игра на виртуальные золотые яйца (🥚) и коллекционные NFT-яйца. Внутриигровая валюта и предметы не имеют реальной денежной стоимости и не подлежат обмену на реальные деньги.'
        },
        {
          num: '1.2',
          title: 'Согласие с правилами',
          text: 'Начиная игру на сайте, каждый игрок автоматически соглашается со всеми пунктами данной Книги Правил. Незнание правил не освобождает от ответственности.'
        },
        {
          num: '1.3',
          title: 'Обновление правил и баланса',
          text: 'Администрация вправе обновлять правила, награды, лимиты и механики для поддержания честной и интересной экономики с уведомлением игроков.'
        },
        {
          num: '1.4',
          title: 'Выдача себя за администрацию',
          text: 'Запрещено выдавать себя за основателя, модератора или «официальную поддержку» в никах, почте, комментариях к переводам и чате, а также вымогать у игроков яйца или NFT.',
          punish: '⚖️ Наказание: конфискация полученных активов + штраф до 50% баланса; при повторе — блокировка аккаунта на 7 дней.'
        }
      ]
    },
    {
      tab: '2. Твинки',
      kicker: 'Глава II • Честная игра',
      title: '2. Твинки и мультиаккаунтинг',
      clauses: [
        {
          num: '2.1',
          title: 'Один игрок — один аккаунт',
          text: 'Создание дополнительных аккаунтов (твинков) для фарма, получения стартовых бонусов, додепов, прокрутки кейсов/колеса или активации промокодов строго запрещено.',
          punish: '⚖️ Наказание: удаление всех твинков + конфискация 100% перелитых яиц и NFT с основы + блокировка аккаунта на 7 дней.'
        },
        {
          num: '2.2',
          title: 'Перелив активов с твинков',
          text: 'Запрещено переводить яйца или NFT с твинков на основной аккаунт любым способом: через почту, промокоды, заниженные офферы или фиктивные лоты на Маркете.',
          punish: '⚖️ Наказание: полная конфискация перелитого + штраф до 50% баланса основы; при повторном нарушении — блокировка аккаунта на 7 дней.'
        },
        {
          num: '2.3',
          title: 'Обход лимита лимитированных NFT',
          text: 'На один аккаунт действует лимит 10% тиража на каждое лимитное NFT (для мандаринов — общий лимит 10 шт. вместе с крафтовыми). Запрещено хранить лишние NFT на вторых аккаунтах или «мулах».',
          punish: '⚖️ Наказание: изъятие всех сверхлимитных NFT без компенсации + бан твинков.'
        }
      ]
    },
    {
      tab: '3. Боты и ПО',
      kicker: 'Глава III • Античит',
      title: '3. Автокликеры, скрипты и взлом',
      clauses: [
        {
          num: '3.1',
          title: 'Автокликеры и макросы',
          text: 'Запрещено использование автокликеров, макросов, ботов и любого ПО для автоматического фарма в Кликер-ферме и мини-играх (Флаппи, Башня, Омлет, Саймон, Провода, Три в ряд).',
          punish: '⚖️ Наказание: блокировка раздела «Фарм» (от 7 дней до бессрочной) + списание нечестно нафармленных яиц.'
        },
        {
          num: '3.2',
          title: 'Вмешательство в код и время',
          text: 'Запрещено редактировать код сайта через консоль разработчика (DevTools), подменять локальное хранилище (localStorage) или переводить системные часы ради обхода таймеров вкладов, холда и колеса.',
          punish: '⚖️ Наказание: полное обнуление аккаунта и блокировка аккаунта на 7 дней.'
        },
        {
          num: '3.3',
          title: 'Атаки и спам запросами',
          text: 'Любые попытки спамить базу данных, ломать рейтинг, создавать десятки пустых аккаунтов или нарушать стабильность работы сайта.',
          punish: '⚖️ Наказание: немедленная блокировка аккаунта на 7 дней (для всех связанных аккаунтов).'
        }
      ]
    },
    {
      tab: '4. Баги',
      kicker: 'Глава IV • Уязвимости',
      title: '4. Баги, дюпы и лазейки',
      clauses: [
        {
          num: '4.1',
          title: 'Запрет багоюза и дюпа',
          text: 'Использование любых ошибок сайта, гонок запросов, дюпов яиц или NFT в корыстных целях строго запрещено.',
          punish: '⚖️ Наказание: полное изъятие всего полученного багоюзом + штраф до 100% баланса или блокировка аккаунта на 7 дней.'
        },
        {
          num: '4.2',
          title: 'Распространение эксплойтов',
          text: 'Запрещено скрывать критические баги или передавать способы их использования другим игрокам.',
          punish: '⚖️ Наказание: блокировка аккаунта на 7 дней.'
        },
        {
          num: '4.3',
          title: 'Награда за честный баг-репорт',
          text: 'Если вы нашли баг или лазейку, НЕ воспользовались ей для наживы и сразу сообщили основателю (#716) — вы получите честную благодарность!',
          punish: '🎁 Награда: премия в золотых яйцах или эксклюзивный бонус от основателя.',
          isBonus: true
        }
      ]
    },
    {
      tab: '5. Рынок',
      kicker: 'Глава V • Экономика',
      title: '5. Маркет, Офферы, Почта и Промокоды',
      clauses: [
        {
          num: '5.1',
          title: 'Ответственность за сделки',
          text: 'Все покупки на Маркете и принятые Офферы являются окончательными. Всегда проверяйте цену, предмет и номер #serial перед нажатием кнопки. Мошенничество и скам в чате запрещены.',
          punish: '⚖️ Наказание за скам: возврат активов пострадавшему + штраф или бан мошенника.'
        },
        {
          num: '5.2',
          title: 'Ограничения лимитных и крафтовых NFT',
          text: 'Новогодние лимитки и крафтовые NFT нельзя продавать авто-продажей (только Маркет/Офферы) и нельзя использовать как ставку в азартных режимах.',
          punish: '⚖️ Наказание за обход: конфискация полученных предметов.'
        },
        {
          num: '5.3',
          title: 'Честные промокоды',
          text: 'Один человек имеет право активировать каждый промокод только один раз. Активация промокода с разных браузеров, устройств или твинков запрещена.',
          punish: '⚖️ Наказание: списание полученной награды в двойном размере + бан твинков.'
        },
        {
          num: '5.4',
          title: 'Культура общения и ники',
          text: 'Запрещены оскорбительные ники, нецензурные названия промокодов, спам переводами по 1 яйцу и оскорбления в комментариях почты.',
          punish: '⚖️ Наказание: предупреждение и сброс ника/промокода; при повторе — штраф 10 000 🥚 или бан.'
        }
      ]
    },
    {
      tab: '6. Споры',
      kicker: 'Глава VI • Справедливость',
      title: '6. Разбор нарушений и обжалование',
      clauses: [
        {
          num: '6.1',
          title: 'Доказательства по логам',
          text: 'Все решения администрации принимаются строго на основе облачных логов: истории переводов, почты, Маркета, Офферов, промокодов и статистики аккаунтов.'
        },
        {
          num: '6.2',
          title: 'Порядок обжалования',
          text: 'Если вы считаете, что наказание выдано ошибочно, спокойно напишите основателю (#716) с фактами. Давление, угрозы, оскорбления или флуд в чате закрывают возможность смягчения наказания.'
        },
        {
          num: '6.3',
          title: 'Донат и игровая валюта',
          text: 'Донат предназначен для развлечения. Золотые яйца нельзя конвертировать в реальные деньги, Telegram Stars или криптовалюту. P2P-торговля яйцами за внешнюю оплату запрещена. Обычные игровые переводы без внешней оплаты разрешены. При возврате Stars спишем начисленные яйца. Если их не хватит, баланс станет нулевым, а долг вычтем из следующих пополнений за Stars. Например, если нужно списать 10 000 яиц, а осталось 6 000, долг составит 4 000 яиц. По вопросам оплаты и возврата — /paysupport.'
        },
        {
          num: '6.4',
          title: 'Равенство всех игроков',
          text: 'Правила действуют одинаково для всех — независимо от места в топе, суммы баланса или коллекции NFT. Играйте честно и получайте удовольствие от JELTA!'
        }
      ]
    }
  ];

  let rulesPageIdx = 0;
  const openRulesBookBtn = document.getElementById('openRulesBookBtn');
  const rulesTopOpenBtn = document.getElementById('rulesTopOpenBtn');
  const rulesCloseBtn = document.getElementById('rulesCloseBtn');
  const rulesBookChaptersEl = document.getElementById('rulesBookChapters');
  const rulesBookPageEl = document.getElementById('rulesBookPage');
  const rulesPageIndicatorEl = document.getElementById('rulesPageIndicator');
  const rulesPrevBtn = document.getElementById('rulesPrevBtn');
  const rulesNextBtn = document.getElementById('rulesNextBtn');

  function renderRulesBook() {
    if (!rulesBookPageEl || !rulesBookChaptersEl) return;
    const total = RULES_BOOK_PAGES.length;
    rulesPageIdx = Math.max(0, Math.min(total - 1, rulesPageIdx));
    const page = RULES_BOOK_PAGES[rulesPageIdx];

    rulesBookChaptersEl.innerHTML = RULES_BOOK_PAGES.map((p, idx) => `
      <button type="button" class="rules-chap-pill${idx === rulesPageIdx ? ' active' : ''}" data-rpage="${idx}">${p.tab}</button>
    `).join('');
    rulesBookChaptersEl.querySelectorAll('.rules-chap-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.rpage);
        if (next === rulesPageIdx) return;
        rulesPageIdx = next;
        if (window.CasinoAudio) CasinoAudio.chip();
        renderRulesBook();
      });
    });

    rulesBookPageEl.style.animation = 'none';
    void rulesBookPageEl.offsetWidth;
    rulesBookPageEl.style.animation = '';
    rulesBookPageEl.scrollTop = 0;
    rulesBookPageEl.innerHTML = `
      <div class="rules-page-kicker">${page.kicker}</div>
      <h4 class="rules-page-heading">${page.title}</h4>
      <div class="rules-clause-list">
        ${page.clauses.map(c => `
          <div class="rules-clause">
            <div class="rules-clause-top">
              <span class="rules-clause-num">${c.num}</span>
              <span class="rules-clause-title">${c.title}</span>
            </div>
            <p class="rules-clause-text">${c.text}</p>
            ${c.punish ? `<div class="rules-punish${c.isBonus ? ' bonus' : ''}">${c.punish}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    if (rulesPageIndicatorEl) rulesPageIndicatorEl.textContent = `Страница ${rulesPageIdx + 1} из ${total}`;
    if (rulesPrevBtn) rulesPrevBtn.disabled = rulesPageIdx <= 0;
    if (rulesNextBtn) rulesNextBtn.disabled = rulesPageIdx >= total - 1;
  }

  function openRulesBookModal() {
    if (window.CasinoAudio) CasinoAudio.chip();
    renderRulesBook();
    openModal('rulesBookModal');
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#rulesTopOpenBtn, #openRulesBookBtn')) {
      openRulesBookModal();
    } else if (e.target.closest('#rulesCloseBtn')) {
      if (window.CasinoAudio) CasinoAudio.chip();
      closeModal('rulesBookModal');
    }
  });
  rulesPrevBtn?.addEventListener('click', () => {
    if (rulesPageIdx <= 0) return;
    rulesPageIdx--;
    if (window.CasinoAudio) CasinoAudio.chip();
    renderRulesBook();
  });
  rulesNextBtn?.addEventListener('click', () => {
    if (rulesPageIdx >= RULES_BOOK_PAGES.length - 1) return;
    rulesPageIdx++;
    if (window.CasinoAudio) CasinoAudio.chip();
    renderRulesBook();
  });
  document.addEventListener('keydown', e => {
    const m = document.getElementById('rulesBookModal');
    if (!m || m.classList.contains('hidden')) return;
    if (e.key === 'ArrowLeft' && rulesPageIdx > 0) {
      rulesPageIdx--;
      if (window.CasinoAudio) CasinoAudio.chip();
      renderRulesBook();
    } else if (e.key === 'ArrowRight' && rulesPageIdx < RULES_BOOK_PAGES.length - 1) {
      rulesPageIdx++;
      if (window.CasinoAudio) CasinoAudio.chip();
      renderRulesBook();
    }
  });

  // ==================== 10 ANIMATED GAME BACKDROPS (FLAPPY, CRASH, TOWER, PANFLIP) ====================
  const GAME_BACKDROPS = [
    { name: 'Звёздная ночь',     c0: '#090d1e', c1: '#151b32', c2: '#261b18', fx: 'moon',      pCol: '#fef08a' },
    { name: 'Неоновый Синтвейв', c0: '#0d0221', c1: '#3b0764', c2: '#9d174d', fx: 'synthwave', pCol: '#f472b6' },
    { name: 'Северное сияние',   c0: '#020617', c1: '#0c4a6e', c2: '#064e3b', fx: 'aurora',    pCol: '#67e8f9' },
    { name: 'Золотой закат',     c0: '#1e1b4b', c1: '#9a3412', c2: '#f59e0b', fx: 'sunset',    pCol: '#fde68a' },
    { name: 'Лавовая бездна',    c0: '#090507', c1: '#450a0a', c2: '#7f1d1d', fx: 'lava',      pCol: '#fb923c' },
    { name: 'Изумрудный лес',    c0: '#022c22', c1: '#065f46', c2: '#115e59', fx: 'fireflies', pCol: '#bef264' },
    { name: 'Сакура на рассвете',c0: '#1e1328', c1: '#581c57', c2: '#be185d', fx: 'sakura',    pCol: '#fbcfe8' },
    { name: 'Глубокий космос',   c0: '#030308', c1: '#1e1b4b', c2: '#0f172a', fx: 'nebula',    pCol: '#c4b5fd' },
    { name: 'Тропический океан', c0: '#041c2c', c1: '#0369a1', c2: '#0e7490', fx: 'ocean',     pCol: '#bae6fd' },
    { name: 'Королевский бархат',c0: '#1a0b12', c1: '#3b0a24', c2: '#1c140d', fx: 'velvet',    pCol: '#fde047' }
  ];

  function pickRandomBackdrop(prevIdx = -1) {
    let idx = Math.floor(Math.random() * GAME_BACKDROPS.length);
    if (idx === prevIdx) idx = (idx + 1 + Math.floor(Math.random() * (GAME_BACKDROPS.length - 1))) % GAME_BACKDROPS.length;
    return idx;
  }

  function drawGameBackdrop(ctx, W, H, idx, nowTs) {
    const theme = GAME_BACKDROPS[((idx % GAME_BACKDROPS.length) + GAME_BACKDROPS.length) % GAME_BACKDROPS.length];
    const t = (nowTs || 0) * 0.001;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, theme.c0);
    bg.addColorStop(0.58, theme.c1);
    bg.addColorStop(1, theme.c2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (theme.fx === 'moon') {
      // Soft crescent moon
      ctx.fillStyle = 'rgba(254, 240, 138, 0.16)';
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(254, 249, 195, 0.72)';
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.c0;
      ctx.beginPath(); ctx.arc(W * 0.78 + 5, H * 0.2 - 2, 11.5, 0, Math.PI * 2); ctx.fill();
    } else if (theme.fx === 'synthwave') {
      // Glowing synthwave horizon sun + neon grid
      const sunR = Math.min(W, H) * 0.16;
      const sunGrad = ctx.createLinearGradient(0, H * 0.42 - sunR, 0, H * 0.42 + sunR);
      sunGrad.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
      sunGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.58)');
      sunGrad.addColorStop(1, 'rgba(236, 72, 153, 0.45)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, sunR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const y = H * 0.62 + i * (H * 0.065);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    } else if (theme.fx === 'aurora') {
      // Animated waving northern lights ribbons
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 18) {
          const y = H * (0.2 + b * 0.11) + Math.sin(x * 0.015 + t * (0.9 + b * 0.3) + b) * 18;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = b === 1 ? 'rgba(52, 211, 153, 0.22)' : 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    } else if (theme.fx === 'sunset') {
      const sg = ctx.createRadialGradient(W * 0.5, H * 0.72, 8, W * 0.5, H * 0.72, W * 0.48);
      sg.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      sg.addColorStop(0.5, 'rgba(251, 146, 60, 0.18)');
      sg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
    } else if (theme.fx === 'lava') {
      const lg = ctx.createRadialGradient(W * 0.5, H * 0.95, 10, W * 0.5, H * 0.95, W * 0.6);
      lg.addColorStop(0, 'rgba(239, 68, 68, 0.38)');
      lg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
    } else if (theme.fx === 'nebula') {
      const ng = ctx.createRadialGradient(W * 0.32, H * 0.3, 6, W * 0.32, H * 0.3, W * 0.42);
      ng.addColorStop(0, 'rgba(192, 132, 252, 0.28)');
      ng.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
      ng.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, W, H);
      // Distant ringed planet
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(W * 0.78, H * 0.24, 22, 6, -0.35, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(129, 140, 248, 0.42)';
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.24, 10, 0, Math.PI * 2); ctx.fill();
    } else if (theme.fx === 'ocean') {
      // Underwater sunbeams
      for (let r = 0; r < 3; r++) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.06)';
        ctx.beginPath();
        const bx = W * (0.2 + r * 0.3) + Math.sin(t * 0.6 + r) * 14;
        ctx.moveTo(bx, 0); ctx.lineTo(bx + 26, 0); ctx.lineTo(bx + 68, H); ctx.lineTo(bx + 12, H); ctx.closePath(); ctx.fill();
      }
    } else if (theme.fx === 'velvet') {
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.35, 10, W * 0.5, H * 0.35, W * 0.55);
      vg.addColorStop(0, 'rgba(245, 197, 24, 0.16)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    // Subtle deterministic ambient particles (embers / snow / petals / bubbles / fireflies / stars)
    const count = 18;
    for (let i = 0; i < count; i++) {
      const seed = (i + 1) * 97.31;
      let px = ((Math.sin(seed) * 0.5 + 0.5) * W);
      let py = ((Math.cos(seed * 1.7) * 0.5 + 0.5) * H);
      if (theme.fx === 'lava' || theme.fx === 'ocean') {
        py = ((py - t * (16 + (i % 5) * 5)) % H + H) % H;
        px += Math.sin(t * 1.4 + i) * 6;
      } else if (theme.fx === 'sakura' || theme.fx === 'aurora') {
        py = (py + t * (12 + (i % 4) * 4)) % H;
        px = (px + Math.sin(t * 1.1 + i) * 14 + W) % W;
      } else if (theme.fx === 'fireflies') {
        px += Math.sin(t * 0.9 + seed) * 12;
        py += Math.cos(t * 0.8 + seed) * 10;
      }
      const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.4 + seed));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme.pCol;
      if (theme.fx === 'sakura') {
        ctx.beginPath(); ctx.ellipse(px, py, 3.2, 1.7, t + i, 0, Math.PI * 2); ctx.fill();
      } else if (theme.fx === 'ocean') {
        ctx.strokeStyle = theme.pCol; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, 1.8 + (i % 3), 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(px, py, 1.2 + (i % 3) * 0.65, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Per-game subtle Fullscreen button on Farm mini-games (except Gudetama polish; placed cleanly inline in header so it never overlaps text!)
  (() => {
    const FARM_PANEL_IDS = [
      'panel-flappy', 'panel-tower', 'panel-panflip', 'panel-simon',
      'panel-quiz', 'panel-wires', 'panel-clicker', 'panel-match3'
    ];
    const EXPAND_ICO = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
    const COMPRESS_ICO = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;

    let activeFsCard = null;
    let activeFsBtn = null;
    let activeFsHomeParent = null;

    function exitFarmFullscreen() {
      if (!activeFsCard) return;
      activeFsCard.classList.remove('farm-game-fullscreen');
      document.body.classList.remove('has-farm-fs');
      if (activeFsBtn) {
        activeFsBtn.classList.remove('active');
        activeFsBtn.innerHTML = EXPAND_ICO;
        activeFsBtn.title = 'Развернуть игру на весь экран';
        if (activeFsHomeParent) activeFsHomeParent.appendChild(activeFsBtn);
      }
      activeFsCard = null;
      activeFsBtn = null;
      activeFsHomeParent = null;
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    }

    FARM_PANEL_IDS.forEach(pid => {
      const panel = document.getElementById(pid);
      const card = panel ? panel.querySelector('.surface-card') : null;
      if (!card || card.querySelector('.farm-fs-btn')) return;
      card.classList.add('has-farm-fs-btn');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'farm-fs-btn';
      btn.title = 'Развернуть игру на весь экран';
      btn.setAttribute('aria-label', 'Развернуть игру на весь экран');
      btn.innerHTML = EXPAND_ICO;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        CasinoAudio.chip();
        if (activeFsCard === card) {
          exitFarmFullscreen();
        } else {
          exitFarmFullscreen();
          activeFsCard = card;
          activeFsBtn = btn;
          activeFsHomeParent = card;
          card.classList.add('farm-game-fullscreen');
          document.body.classList.add('has-farm-fs');
          card.appendChild(btn);
          btn.classList.add('active');
          btn.innerHTML = COMPRESS_ICO;
          btn.title = 'Свернуть игру';
          setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
        }
      });
      card.appendChild(btn);
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeFsCard) exitFarmFullscreen();
    });
  })();

  checkBalanceAchievements();
  renderWallet();
  renderGameHistory(1);

  return {
    getState: () => state,
    migrateStudioAvatars,
    saveState: save,
    applyRemoteState,
    getBalance,
    getHistory: () => state.history,
    getTotalOperations: () => Math.max(Number(state.totalOperations) || 0, state.history.length),
    onHistoryChange,
    spend,
    penalizePercent,
    credit,
    fairRound,
    recordGame,
    logOperation,
    unlockAchievement,
    toast,
    burstCrystals,
    celebrateWin,
    formatNum,
    openModal,
    closeModal,
    isForceWin: () => false,
    isFounder: () => isSpecialAccount,
    isNickLocked: () => isSpecialAccount,
    addFarmQuestProgress: (amt) => { if (amt > 0) updateQuestProgress('q_farm2k', amt, 'add'); },
    isForceLose: () => false,
    isLuck2x: isLuckBoost,
    activateLuck2x,
    consumeLuck,
    onLuckEnd,
    setGameActive,
    isAnyGameActive,
    pickRandomBackdrop,
    drawGameBackdrop
  };
})();
