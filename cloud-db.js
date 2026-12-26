// Cloud JSON Database (Firebase Realtime Database) — Leaderboard, 3-Digit IDs, Mail/Transfers (Eggs & NFTs), Bank Safe (4% RTP)
(() => {
  const CLOUD_JSON_DB_URL = 'https://jelta-v2-default-rtdb.firebaseio.com';
  const cleanBaseUrl = () => CLOUD_JSON_DB_URL.replace(/\/+$/, '');
  const isCloudConfigured = () => Boolean(CLOUD_JSON_DB_URL && CLOUD_JSON_DB_URL.startsWith('http'));

  const ID_KEY = 'jelta_player_id_v1';
  const BANNED_SHORT_IDS = new Set([546, 195, 312]);
  let remoteBannedSids = new Set();
  const FARM_BANNED_MAP = { 494: Date.UTC(2093, 11, 6, 0, 0, 0) }; // 67-year Farm ban for #494 (kw1kx)
  const SHORT_ID_KEY = 'jelta_short_id_v1';
  const CREATED_AT_KEY = 'jelta_created_at_v1';
  const CLAIMED_MAIL_KEY = 'jelta_claimed_mail_v1';
  const SEEN_MAIL_KEY = 'jelta_seen_mail_v1';
  const LOCAL_BANK_KEY = 'jelta_bank_local_v1';

  const isStudioItem=x=>/^custom_[a-z0-9_]+$/i.test(x?.id);
  function splitStudioItems(p){
    const items=x=>Array.isArray(x)?x:x?.id?[x]:Object.values(x||{});
    const all=items(p.ownedNfts).filter(x=>x?.id);
    const studio=items(p.studioAvatars).filter(isStudioItem);
    for(const item of all)if(isStudioItem(item)&&!studio.some(a=>a.id===item.id&&a.serial===item.serial))studio.push(item);
    p.studioAvatars=studio;
    p.ownedNfts=all.filter(x=>!isStudioItem(x));
    if(all.length)p.nftsCount=p.ownedNfts.length;
    if(Array.isArray(p.pinnedIds))p.pinnedIds=p.pinnedIds.filter(id=>!String(id).startsWith('custom_'));
  }
  function resolveValidAvatarId(avatarId, ownedNfts, studio=[]) {
    const raw = String(avatarId || 'count');
    if (!raw.startsWith('nft:')) return raw;
    const list = Array.isArray(ownedNfts)
      ? ownedNfts
      : (ownedNfts && typeof ownedNfts === 'object' ? Object.values(ownedNfts) : []);
    const parts = raw.split(':');
    const reqId = parts[1] || '';
    const reqBg = parts[2] || '';
    // Older cards saved only the selected studio portrait.
    if(isStudioItem({id:reqId}))return !studio.length||studio.some(a=>a.id===reqId&&(!reqBg||a.backdropId===reqBg))?raw:'count';
    const hasIt = list.some(x => x && x.id === reqId && (!reqBg || (x.backdropId || '') === reqBg));
    return hasIt ? raw : 'count';
  }

  const tgId = (window.CasinoTelegram && window.CasinoTelegram.isMiniApp && window.CasinoTelegram.tgId)
    ? String(window.CasinoTelegram.tgId)
    : null;

  // When opened in a regular browser outside Telegram Mini App, don't sync or mint empty accounts
  if (window.CasinoTelegram && window.CasinoTelegram.isBrowserLocked) {
    return;
  }

  let playerId = localStorage.getItem(ID_KEY);
  if (!playerId) {
    playerId = tgId
      ? ('JLT-TG' + tgId)
      : ('JLT-' + Math.random().toString(36).slice(2, 8).toUpperCase());
    localStorage.setItem(ID_KEY, playerId);
  }

  async function saveTelegramLink(pid, sid) {
    if (!tgId || !isCloudConfigured() || !pid) return false;
    try {
      const payload = { playerId: String(pid), tgId: String(tgId), shortId: Number(sid) || 0, updatedAt: Date.now() };
      const res = await fetch(`${cleanBaseUrl()}/tg_links/${encodeURIComponent(tgId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      // Reverse index so 1 JELTA account cannot be hijacked by a 2nd Telegram account on the same phone
      await fetch(`${cleanBaseUrl()}/tg_links_by_pid/${encodeURIComponent(pid)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgId: String(tgId), shortId: Number(sid) || 0, updatedAt: Date.now() })
      }).catch(() => {});
      if (res.ok) {
        try {
          localStorage.setItem('jelta_tg_onboarded_v1', '1');
          localStorage.setItem('jelta_last_tg_id_v1', tgId);
        } catch (_) {}
        return true;
      }
    } catch (_) {}
    return false;
  }

  function showTelegramOnboardingModal() {
    const modal = document.getElementById('tgOnboardModal');
    if (!modal) return Promise.resolve();
    const stepChoice = document.getElementById('tgOnboardStepChoice');
    const stepConfirmNew = document.getElementById('tgOnboardStepConfirmNew');
    const stepTransfer = document.getElementById('tgOnboardStepTransfer');
    const newBtn = document.getElementById('tgOnboardNewBtn');
    const hasAccBtn = document.getElementById('tgOnboardHasAccBtn');
    const confirmNewBtn = document.getElementById('tgOnboardConfirmNewBtn');
    const backFromNewBtn = document.getElementById('tgOnboardBackFromNewBtn');
    const openSiteBtn = document.getElementById('tgOnboardOpenSiteBtn');
    const codeInput = document.getElementById('tgOnboardCodeInput');
    const applyCodeBtn = document.getElementById('tgOnboardApplyCodeBtn');
    const backFromTransferBtn = document.getElementById('tgOnboardBackFromTransferBtn');

    const showStep = (which) => {
      stepChoice?.classList.toggle('hidden', which !== 'choice');
      stepConfirmNew?.classList.toggle('hidden', which !== 'confirmNew');
      stepTransfer?.classList.toggle('hidden', which !== 'transfer');
    };
    showStep('choice');
    modal.classList.remove('hidden');

    return new Promise(resolve => {
      newBtn?.addEventListener('click', () => { CasinoAudio.chip(); showStep('confirmNew'); });
      hasAccBtn?.addEventListener('click', () => { CasinoAudio.chip(); showStep('transfer'); });
      backFromNewBtn?.addEventListener('click', () => { CasinoAudio.chip(); showStep('choice'); });
      backFromTransferBtn?.addEventListener('click', () => { CasinoAudio.chip(); showStep('choice'); });

      openSiteBtn?.addEventListener('click', () => {
        CasinoAudio.chip();
        const url = 'https://jelta-game.github.io/';
        if (window.Telegram?.WebApp?.openLink) window.Telegram.WebApp.openLink(url);
        else window.open(url, '_blank');
      });

      confirmNewBtn?.addEventListener('click', async () => {
        if (confirmNewBtn.disabled) return;
        confirmNewBtn.disabled = true;
        CasinoAudio.chip();
        try {
          if (window.CasinoTelegram && window.CasinoTelegram.displayName) {
            const st = CasinoApp.getState();
            const curNick = String((st.profile && st.profile.nick) || '');
            if (!curNick || /^Игрок\s*\d*$/i.test(curNick)) {
              st.profile.nick = window.CasinoTelegram.displayName;
              CasinoApp.saveState();
            }
          }
          await ensureUniqueShortId(true);
          await saveTelegramLink(playerId, shortId);
          modal.classList.add('hidden');
          resolve('new');
        } finally {
          confirmNewBtn.disabled = false;
        }
      });

      applyCodeBtn?.addEventListener('click', async () => {
        if (applyCodeBtn.disabled) return;
        const targetId = String(codeInput?.value || '').trim().toUpperCase();
        if (!targetId) {
          CasinoApp.toast('Введите код переноса (например: JLT-AB12CD)', 'error');
          return;
        }
        applyCodeBtn.disabled = true;
        CasinoAudio.chip();
        try {
          const res = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(targetId)}.json`, { cache: 'no-store' });
          const data = res.ok ? await res.json().catch(() => null) : null;
          if (!data || data.revoked === true || !data.fullSave) {
            CasinoApp.toast('Аккаунт с таким кодом не найден или код устарел', 'error');
            return;
          }
          const resolvedSid = (data.shortId && data.shortId >= 100 && data.shortId <= 9999) ? Number(data.shortId) : deriveShortId(targetId);
          playerId = targetId;
          shortId = resolvedSid;
          localStorage.setItem(ID_KEY, targetId);
          localStorage.setItem(SHORT_ID_KEY, String(resolvedSid));
          const saveToStore = { ...data.fullSave, updatedAt: Number(data.updatedAt) || Number(data.fullSave.updatedAt) || Date.now() };
          if (typeof data.balance === 'number') saveToStore.balance = data.balance;
          localStorage.setItem('jelta_casino_v3', JSON.stringify(saveToStore));
          await saveTelegramLink(targetId, resolvedSid);
          CasinoApp.toast('Аккаунт привязан к Telegram навсегда! Загружаем…', 'win');
          modal.classList.add('hidden');
          setTimeout(() => location.reload(), 450);
          resolve('transferred');
        } catch (_) {
          CasinoApp.toast('Ошибка сети при проверке кода', 'error');
        } finally {
          applyCodeBtn.disabled = false;
        }
      });
    });
  }

  // Strictly sequential Telegram session resolution BEFORE startup cloud pull — prevents auto-logout & WebView localStorage wipes!
  async function resolveTelegramSession() {
    if (!tgId || !isCloudConfigured()) return true;
    try {
      let link = null;
      const res = await fetch(`${cleanBaseUrl()}/tg_links/${encodeURIComponent(tgId)}.json`, { cache: 'no-store' });
      if (res.ok) link = await res.json().catch(() => null);
      if (!link || !link.playerId) {
        // One-time fallback from legacy bank/tg_links during migration
        const legRes = await fetch(`${cleanBaseUrl()}/bank/tg_links/${encodeURIComponent(tgId)}.json`, { cache: 'no-store' }).catch(() => null);
        const leg = (legRes && legRes.ok) ? await legRes.json().catch(() => null) : null;
        if (leg && leg.playerId) {
          link = leg;
          saveTelegramLink(leg.playerId, leg.shortId || 0);
        }
      }

      if (link && link.playerId) {
        try { localStorage.setItem('jelta_tg_onboarded_v1', '1'); } catch (_) {}
        if (link.playerId !== playerId) {
          const accRes = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(link.playerId)}.json`, { cache: 'no-store' });
          const data = accRes.ok ? await accRes.json().catch(() => null) : null;
          if (data && data.revoked !== true && data.fullSave) {
            const resolvedSid = (data.shortId && data.shortId >= 100 && data.shortId <= 9999) ? Number(data.shortId) : deriveShortId(link.playerId);
            playerId = link.playerId;
            shortId = resolvedSid;
            localStorage.setItem(ID_KEY, link.playerId);
            localStorage.setItem(SHORT_ID_KEY, String(resolvedSid));
            const saveToStore = { ...data.fullSave, updatedAt: Number(data.updatedAt) || Number(data.fullSave.updatedAt) || Date.now() };
            if (typeof data.balance === 'number') saveToStore.balance = data.balance;
            localStorage.setItem('jelta_casino_v3', JSON.stringify(saveToStore));
            CasinoApp.applyRemoteState(saveToStore, saveToStore.updatedAt);
            updateShortIdDisplays();
          }
        }
        return true;
      }

      // No link in Firebase yet: if this device ALREADY has a real progressed account (e.g. #716),
      // bind it ONLY if it is NOT already bound to a DIFFERENT Telegram account!
      const curSt = CasinoApp.getState();
      if (!isEmptyDefaultSave(curSt) || Number(shortId) === 716) {
        let ownedByOtherTg = false;
        try {
          const revRes = await fetch(`${cleanBaseUrl()}/tg_links_by_pid/${encodeURIComponent(playerId)}.json`, { cache: 'no-store' });
          const rev = revRes.ok ? await revRes.json().catch(() => null) : null;
          if (rev && rev.tgId && String(rev.tgId) !== tgId) ownedByOtherTg = true;
        } catch (_) {}
        if (!ownedByOtherTg) {
          await saveTelegramLink(playerId, shortId);
          return true;
        }
        // Local storage belonged to another Telegram account on this phone -> reset cleanly for current tgId!
        playerId = 'JLT-TG' + tgId;
        shortId = deriveShortId(playerId);
        ['jelta_casino_v3', 'jelta_tg_onboarded_v1', 'jelta_dirty_save_v1', 'jelta_claimed_mail_v1', 'jelta_seen_mail_v1', 'jelta_bank_local_v1'].forEach(k => localStorage.removeItem(k));
        localStorage.setItem(ID_KEY, playerId);
        localStorage.setItem(SHORT_ID_KEY, String(shortId));
        localStorage.setItem('jelta_last_tg_id_v1', tgId);
      }

      // Check if deterministic JLT-TG{tgId} already exists in Firebase
      const detId = 'JLT-TG' + tgId;
      const detRes = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(detId)}.json`, { cache: 'no-store' });
      const detData = detRes.ok ? await detRes.json().catch(() => null) : null;
      if (detData && detData.revoked !== true && detData.fullSave && !isEmptyDefaultSave(detData.fullSave)) {
        const resolvedSid = (detData.shortId && detData.shortId >= 100 && detData.shortId <= 9999) ? Number(detData.shortId) : deriveShortId(detId);
        playerId = detId;
        shortId = resolvedSid;
        localStorage.setItem(ID_KEY, detId);
        localStorage.setItem(SHORT_ID_KEY, String(resolvedSid));
        await saveTelegramLink(detId, resolvedSid);
        return true;
      }

      // Brand-new unlinked Telegram user -> show one-time Onboarding modal
      if (!localStorage.getItem('jelta_tg_onboarded_v1')) {
        const choice = await showTelegramOnboardingModal();
        if (choice === 'transferred') return false; // reloading into transferred account
      } else {
        await saveTelegramLink(playerId, shortId);
      }
      return true;
    } catch (_) {
      return true;
    }
  }
  let createdAt = Number(localStorage.getItem(CREATED_AT_KEY));
  if (!createdAt) {
    createdAt = Date.now();
    localStorage.setItem(CREATED_AT_KEY, String(createdAt));
  }

  // Deterministic initial ID (100..999) derived from playerId; collisions are resolved against Firebase /leaderboard
  function deriveShortId(pid) {
    let h = 2166136261;
    const s = String(pid || 'JLT-000');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 100 + (Math.abs(h) % 900);
  }

  // Non-reversible short hash of playerId stored in /leaderboard/{shortId} to detect #ID collisions without exposing playerId
  function computeOwnerHash(pid) {
    let h1 = 2166136261, h2 = 0x9e3779b9;
    const s = 'jelta_oh_v1:' + String(pid || '');
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ (c + i), 2246822519);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).slice(0, 12);
  }

  let shortId = Number(localStorage.getItem(SHORT_ID_KEY));
  if (!shortId || shortId < 100 || shortId > 9999) {
    shortId = deriveShortId(playerId);
    localStorage.setItem(SHORT_ID_KEY, String(shortId));
  }

  const FOUNDER_OWNER_HASH = '90aebc609972';

  let uniqueIdChecked = false;
  async function ensureUniqueShortId(isNewAccount = false) {
    if (!isCloudConfigured() || uniqueIdChecked) return false;
    uniqueIdChecked = true;
    try {
      const myHash = computeOwnerHash(playerId);
      // Founder account is ALWAYS permanently locked to #716 — never reassign!
      if (myHash === FOUNDER_OWNER_HASH) {
        if (shortId !== 716) {
          shortId = 716;
          localStorage.setItem(SHORT_ID_KEY, '716');
          updateShortIdDisplays();
        }
        return false;
      }
      const isFounderAcc = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
      let needNewId = (!isFounderAcc && shortId === 716);

      if (!needNewId) {
        const res = await fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json`, { cache: 'no-store' });
        const existing = res.ok ? await res.json().catch(() => null) : null;
        if (existing && typeof existing === 'object' && !existing.error) {
          if (isNewAccount) {
            needNewId = true;
          } else if (existing.ownerHash && existing.ownerHash !== myHash) {
            needNewId = true;
          } else if (!existing.ownerHash && existing.createdAt && createdAt) {
            const exCreated = Number(existing.createdAt) || 0;
            if (exCreated > 0 && Math.abs(exCreated - createdAt) > 60000 && exCreated < createdAt) {
              needNewId = true;
            }
          }
        }
      }

      if (!needNewId) return false;

      // Pick a guaranteed-free #ID using lightweight shallow keys read
      const keysRes = await fetch(`${cleanBaseUrl()}/leaderboard.json?shallow=true`, { cache: 'no-store' });
      const keysObj = keysRes.ok ? await keysRes.json().catch(() => null) : null;
      const used = new Set([716]);
      if (keysObj && typeof keysObj === 'object') {
        Object.keys(keysObj).forEach(k => {
          const n = Number(k);
          if (Number.isFinite(n)) used.add(n);
        });
      }
      const free3 = [];
      for (let i = 100; i <= 999; i++) {
        if (!used.has(i)) free3.push(i);
      }
      let nextSid = null;
      if (free3.length > 0) {
        nextSid = free3[Math.floor(Math.random() * free3.length)];
      } else {
        for (let tries = 0; tries < 200; tries++) {
          const cand = 1000 + Math.floor(Math.random() * 9000);
          if (!used.has(cand)) { nextSid = cand; break; }
        }
      }
      if (!nextSid) return false;

      shortId = nextSid;
      localStorage.setItem(SHORT_ID_KEY, String(shortId));
      updateShortIdDisplays();
      return true;
    } catch (_) {
      return false;
    }
  }

  let claimedMail = new Set();
  let seenMail = new Set();
  try { claimedMail = new Set(JSON.parse(localStorage.getItem(CLAIMED_MAIL_KEY) || '[]')); } catch (_) {}
  try { seenMail = new Set(JSON.parse(localStorage.getItem(SEEN_MAIL_KEY) || '[]')); } catch (_) {}

  function saveMailSets() {
    try {
      localStorage.setItem(CLAIMED_MAIL_KEY, JSON.stringify([...claimedMail]));
      localStorage.setItem(SEEN_MAIL_KEY, JSON.stringify([...seenMail]));
    } catch (_) {}
  }

  // DOM refs
  const statusBadge = document.getElementById('cloudStatusBadge');
  const hintText = document.getElementById('cloudHintText');
  const lbListEl = document.getElementById('leaderboardList');
  const lbRefreshBtn = document.getElementById('lbRefreshBtn');
  const accountIdEl = document.getElementById('profileAccountId');
  const copyIdBtn = document.getElementById('copyAccountIdBtn');
  const rotateIdBtn = document.getElementById('rotateAccountIdBtn');
  const headerShortIdEl = document.getElementById('headerShortId');
  const profileShortIdEl = document.getElementById('profileShortId');
  const copyShortIdBtn = document.getElementById('copyShortIdBtn');
  const mailMyShortIdEl = document.getElementById('mailMyShortId');
  const loadIdInput = document.getElementById('loadAccountIdInput');
  const loadIdBtn = document.getElementById('loadAccountIdBtn');

  // Mail DOM
  const mailUnreadBadge = document.getElementById('mailUnreadBadge');
  const mailInboxList = document.getElementById('mailInboxList');
  const mailOutboxList = document.getElementById('mailOutboxList');
  const mailRefreshBtn = document.getElementById('mailRefreshBtn');
  const transferToInput = document.getElementById('transferToInput');
  const transferAmountInput = document.getElementById('transferAmountInput');
  const transferEggsBlock = document.getElementById('transferEggsBlock');
  const transferNftBlock = document.getElementById('transferNftBlock');
  const transferNftPicker = document.getElementById('transferNftPicker');
  const transferNoteInput = document.getElementById('transferNoteInput');
  const transferNoteCount = document.getElementById('transferNoteCount');
  const sendTransferBtn = document.getElementById('sendTransferBtn');
  const mailNoteModalTitle = document.getElementById('mailNoteModalTitle');
  const mailNoteModalMeta = document.getElementById('mailNoteModalMeta');
  const mailNoteModalBody = document.getElementById('mailNoteModalBody');

  if (transferNoteInput && transferNoteCount) {
    transferNoteInput.addEventListener('input', () => {
      transferNoteCount.textContent = `${[...transferNoteInput.value].length}/100`;
    });
  }

  function openMailNoteModal(title, meta, noteText) {
    if (mailNoteModalTitle) mailNoteModalTitle.textContent = title;
    if (mailNoteModalMeta) mailNoteModalMeta.textContent = meta;
    if (mailNoteModalBody) mailNoteModalBody.textContent = noteText;
    CasinoApp.openModal('mailNoteModal');
  }

  // Bank Vault DOM
  const headerBankVal = document.getElementById('headerBankVal');
  const vaultAmountDisplay = document.getElementById('vaultAmountDisplay');
  const vaultDialsEl = document.getElementById('vaultDials');
  const vaultStatusEl = document.getElementById('vaultStatus');
  const vaultCrackBtn = document.getElementById('vaultCrackBtn');

  function resolveDisplayNick(nick, sid) {
    const clean = String(nick || '').trim();
    if (!clean || clean.toLowerCase() === 'игрок') return `Игрок ${sid}`;
    return clean;
  }

  function updateShortIdDisplays() {
    const tag = `#${shortId}`;
    if (accountIdEl) accountIdEl.textContent = playerId;
    if (headerShortIdEl) headerShortIdEl.textContent = tag;
    if (profileShortIdEl) profileShortIdEl.textContent = tag;
    if (mailMyShortIdEl) mailMyShortIdEl.textContent = tag;
    const st = CasinoApp.getState();
    if (!st.profile.nick || st.profile.nick.trim().toLowerCase() === 'игрок') {
      st.profile.nick = `Игрок ${shortId}`;
      const headerNickEl = document.getElementById('headerNick');
      const nickInputEl = document.getElementById('nickInput');
      if (headerNickEl) headerNickEl.textContent = st.profile.nick;
      if (nickInputEl) nickInputEl.value = st.profile.nick;
    }
  }
  updateShortIdDisplays();

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // ==================== PLAYER CLOUD SYNC & LEADERBOARD ====================
  const DIRTY_SAVE_KEY = 'jelta_dirty_save_v1';
  const LB_CACHE_KEY = 'jelta_lb_stock_cache_v1';
  let initialPullDone = false;
  let hasPendingLocalSync = Boolean(localStorage.getItem(DIRTY_SAVE_KEY));
  let isPulling = false;
  let syncTimer = null;
  let syncRetryTimer = null;
  let startupRetryTimer = null;
  const _bootSt = CasinoApp.getState();
  const bootLocalTs = Number(_bootSt && _bootSt.updatedAt) || 0;
  const bootLocalRev = Number(_bootSt && _bootSt.saveRev) || 0;
  const bootLocalGames = Number(_bootSt && _bootSt.gamesPlayed) || 0;
  const bootLocalClicks = Number(_bootSt && _bootSt.clicks) || 0;
  const bootLocalOps = Number(_bootSt && _bootSt.totalOperations) || 0;
  const bootLocalNftsLen = Array.isArray(_bootSt && _bootSt.nfts) ? _bootSt.nfts.length : 0;
  const bootHadDirtyLocal = Boolean(localStorage.getItem(DIRTY_SAVE_KEY));
  const isEmptyDefaultSave = (s) => {
    if (!s || typeof s !== 'object') return true;
    const bal = Number(s.balance);
    const gp = Number(s.gamesPlayed) || 0;
    const cl = Number(s.clicks) || 0;
    const nftsLen = Array.isArray(s.nfts) ? s.nfts.length : 0;
    return (bal === 1000 || bal === 0) && gp === 0 && cl === 0 && nftsLen === 0 &&
      !s.studioAvatars?.length && !s.duelNet;
  };

  function buildPlayerPayload() {
    CasinoApp.migrateStudioAvatars?.();
    const st = CasinoApp.getState();
    const pinnedIds = (st.profile.pinnedNfts || [])
      .map(uid => st.nfts.find(x => x.uid === uid)?.id)
      .filter(Boolean)
      .slice(0, 3);
    const ts = Number(st.updatedAt) || Date.now();
    const resolvedNick = resolveDisplayNick(st.profile.nick, shortId);
    // Keep cloud payload lightweight so uploads finish fast even with 1000+ NFTs
    const slimSave = {
      ...st,
      profile: { ...st.profile, nick: resolvedNick },
      history: Array.isArray(st.history) ? st.history.slice(-120) : [],
      gameHistory: Array.isArray(st.gameHistory) ? st.gameHistory.slice(0, 100) : [],
      saveRev: Number(st.saveRev) || 0,
      updatedAt: ts
    };

    return {
      id: playerId,
      shortId,
      nick: resolvedNick,
      avatarId: st.profile.avatarId || 'count',
      pinnedIds,
      balance: st.balance,
      peakBalance: st.peakBalance || st.balance,
      gamesPlayed: st.gamesPlayed || 0,
      saveRev: Number(st.saveRev) || 0,
      achievementsCount: Object.keys(st.achievements || {}).length,
      createdAt,
      fullSave: slimSave,
      updatedAt: ts
    };
  }

  // Firebase RTDB strictly rejects any JSON object key containing . $ # [ ] / (HTTP 400).
  // Sanitize recursively right before PUT so dirty keys like "$GRAM" can NEVER freeze cloud saving!
  function sanitizeFirebaseKeys(val) {
    if (val === null || val === undefined || typeof val !== 'object') return val;
    if (Array.isArray(val)) return val.map(sanitizeFirebaseKeys);
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const safeKey = String(k).replace(/[.$#[\]/]/g, '').trim() || '_';
      out[safeKey] = sanitizeFirebaseKeys(v);
    }
    return out;
  }

  function getNftEffectivePrice(item) {
    if (!item || !item.id || !window.CasinoNFTs || !window.CasinoNFTs.getNftDef) return 0;
    const def = window.CasinoNFTs.getNftDef(item.id);
    if (!def) return 0;
    const base = Number(def.price) || 0;
    if (item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.getBackdropSellBonus) {
      const bonus = window.CasinoNftBackdrops.getBackdropSellBonus(item.backdropId, def);
      if (bonus && Number(bonus.pct) > 0) return base + Math.round(base * (Number(bonus.pct) / 100));
    }
    return base;
  }

  function localAssets(st) {
    const profilePins = (st.profile.pinnedNfts || []).slice(0,6)
      .map(uid => st.nfts.find(item => item && item.uid === uid))
      .filter(item => item && !isStudioItem(item))
      .map(item => ({id:item.id,serial:Number(item.serial)||0}));
    const ownedNfts = (st.nfts || []).filter(x => x && x.id&&!isStudioItem(x)).map(x => ({
      id: x.id, serial: Number(x.serial) || 0, ...(x.backdropId ? { backdropId: x.backdropId } : {})
    }));
    return {
      studioAvatars:(st.studioAvatars||[]).filter(isStudioItem).map(x=>({
        id:x.id,serial:Number(x.serial)||0,...(x.backdropId?{backdropId:x.backdropId}:{})
      })),
      profilePins, profileColor:st.profile.profileColor || 'default',
      balance: st.balance, ownedNfts, nftsCount: ownedNfts.length,
      nftWorth: calcPlayerNftWorth({ ownedNfts }),
      depositedWorth: calcPlayerDepositWorth({ fullSave: st }),
      promoWorth: calcLocalPromoWorth()
    };
  }

  function buildLeaderboardPayload() {
    if (window.CasinoNFTs && window.CasinoNFTs.ensureAllSerials) {
      window.CasinoNFTs.ensureAllSerials();
    }
    const st = CasinoApp.getState();
    const pinnedIds = (st.profile.pinnedNfts || [])
      .map(uid => st.nfts.find(x => x.uid === uid)?.id)
      .filter(Boolean)
      .slice(0, 3);
    const assets = localAssets(st);
    const ts = Number(st.updatedAt) || Date.now();
    const resolvedNick = resolveDisplayNick(st.profile.nick, shortId);
    return {
      shortId,
      ownerHash: computeOwnerHash(playerId),
      nick: resolvedNick,
      nickColor: st.profile.nickColor || '',
      bio: String(st.profile.bio || '').trim().slice(0, 120),
      avatarId: st.profile.avatarId || 'count',
      pinnedIds,
      ...assets,
      peakBalance: st.peakBalance || st.balance,
      gamesPlayed: st.gamesPlayed || 0,
      clicks: st.clicks || 0,
      flappyBest: Math.max(0, Math.round(Number(st.flappyBest) || 0)),
      towerBest: Math.max(0, Math.round(Number(st.towerBest) || 0)),
      panflipBest: Math.max(0, Math.round(Number(st.panflipBest) || 0)),
      gameStats: (st.gameStats && typeof st.gameStats === 'object') ? st.gameStats : {},
      woodEggClicksV2: Math.max(0, Math.round(Number(st.woodEggClicksV2) || 0)),
      woodEggBanUntil: Number(st.woodEggBanUntil) || 0,
      recentOps: Array.isArray(st.gameHistory) ? st.gameHistory.slice(0, 25) : [],
      createdAt,
      updatedAt: ts
    };
  }

  let isSyncingNow = false;
  let queuedSync = false;
  let syncWaiters = [];

  // Conditional writes prevent an open Mini App from undoing a Telegram duel.
  let playerVersion = null;
  async function versionForSave(url) {
    const state = CasinoApp.getState();
    if (playerVersion?.url === url && playerVersion.net === (state.duelNet || 0)) return playerVersion.tag;
    const res = await fetch(url,{headers:{'X-Firebase-ETag':'true'},cache:'no-store'});
    const tag = res.headers.get('etag');
    if (!res.ok || !tag) throw Error('Cannot verify cloud save');
    const player = await res.json();
    if (player?.revoked || player?.duelLock?.until > Date.now() ||
        player?.id && player.id !== playerId) throw Error('Profile unavailable');
    const cloud = player?.fullSave;
    if (cloud && (cloud.duelNet || 0) !== (state.duelNet || 0)) {
      const balance = state.balance + (cloud.duelNet || 0) - (state.duelNet || 0);
      if (!Number.isSafeInteger(balance) || balance < 0) {
        CasinoApp.applyRemoteState(cloud,player.updatedAt);
        CasinoApp.toast('Баланс изменился в Telegram. Загружено серверное сохранение.');
      } else {
        const history = state.gameHistory || [];
        const missing = (cloud.gameHistory || []).filter(op => (op.duelId || op.game === 'Дуэль') &&
          !history.some(local => op.duelId ? local.duelId===op.duelId : local.game===op.game && local.t===op.t));
        CasinoApp.applyRemoteState({...state, balance, duelNet:cloud.duelNet || 0,
          saveRev:Math.max(state.saveRev || 0,cloud.saveRev || 0)+1,
          peakBalance:Math.max(balance,state.peakBalance || 0,cloud.peakBalance || 0),
          totalOperations:(state.totalOperations || 0)+missing.length,
          gameHistory:[...missing,...history].sort((a,b)=>b.t-a.t).slice(0,1000)
        }, Math.max(Date.now(),player.updatedAt || 0));
      }
    }
    return tag;
  }

  async function syncNow(opts = {}) {
    if (!isCloudConfigured()) return false;
    if (!initialPullDone && !opts.force) {
      hasPendingLocalSync = true;
      return false;
    }
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (syncRetryTimer) { clearTimeout(syncRetryTimer); syncRetryTimer = null; }
    if (isSyncingNow && !opts.keepalive) {
      queuedSync = true;
      return new Promise(resolve => { syncWaiters.push(resolve); });
    }
    isSyncingNow = true;
    let ok = false;
    try {
      const url = `${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`;
      const tag = await versionForSave(url);
      const revAtStart = Number(CasinoApp.getState().saveRev) || 0;
      const net = CasinoApp.getState().duelNet || 0;
      const playerBody = JSON.stringify(sanitizeFirebaseKeys(buildPlayerPayload()));
      const lbBody = JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()));
      // Browsers silently reject fetch({ keepalive: true }) when body > 64KB! Only enable keepalive for <60KB payloads.
      const useKeepalivePlayer = Boolean(opts.keepalive) && playerBody.length < 60000;
      const useKeepaliveLb = Boolean(opts.keepalive) && lbBody.length < 60000;
      const pRes = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'If-Match':tag, 'X-Firebase-ETag':'true' },
          keepalive: useKeepalivePlayer,
          body: playerBody
        });
      const newTag = pRes.headers.get('etag');
      playerVersion = pRes.ok && newTag ? {url,tag:newTag,net} : null;
      if (pRes.ok) {
        await fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          keepalive: useKeepaliveLb,
          body: lbBody
        }).catch(() => null);
        ok = true;
        const curRev = Number(CasinoApp.getState().saveRev) || 0;
        if (curRev <= revAtStart) {
          hasPendingLocalSync = false;
          try { localStorage.removeItem(DIRTY_SAVE_KEY); } catch (_) {}
        } else {
          hasPendingLocalSync = true;
          queuedSync = true;
        }
      } else {
        hasPendingLocalSync = true;
      }
    } catch (_) {
      hasPendingLocalSync = true;
    } finally {
      isSyncingNow = false;
      if (queuedSync) {
        queuedSync = false;
        await syncNow();
      } else if (!ok && hasPendingLocalSync && !opts.keepalive) {
        syncRetryTimer = setTimeout(() => { if (hasPendingLocalSync) syncNow(); }, 2500);
      }
      if (syncWaiters.length > 0) {
        const ws = syncWaiters.splice(0);
        ws.forEach(fn => { try { fn(ok); } catch (_) {} });
      }
    }
    return ok;
  }

  function scheduleCloudSync() {
    if (!isCloudConfigured()) return;
    hasPendingLocalSync = true;
    if (!initialPullDone) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncNow(), 450);
  }

  async function pullFromCloud(opts = {}) {
    if (!isCloudConfigured() || isPulling) return false;
    const isStartup = Boolean(opts.isStartup);
    // Don't overwrite an unsent local bet or a freshly credited incoming mail transfer!
    if (!isStartup && (hasPendingLocalSync || (Date.now() - lastMailCreditAt < 10000))) return false;

    isPulling = true;
    let appliedRemote = false;
    try {
      const stCheck = CasinoApp.getState();
      const localTsCheck = Number(stCheck.updatedAt) || 0;
      // Lightweight 13-byte timestamp check on background polls so we don't redownload fullSave (~50-100KB) when unchanged
      if (!isStartup) {
        const tsRes = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}/updatedAt.json`, { cache: 'no-store' });
        if (!tsRes.ok) return false;
        const remoteTs = Number(await tsRes.json()) || 0;
        if (!remoteTs || remoteTs <= localTsCheck) {
          return false;
        }
      }

      const res = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`, { cache: 'no-store' });
      if (!res.ok) {
        if (isStartup && !initialPullDone) {
          clearTimeout(startupRetryTimer);
          startupRetryTimer = setTimeout(() => pullFromCloud({ isStartup: true }), 3000);
        }
        return false;
      }
      const data = await res.json();
      // Re-check after network fetch: never overwrite a local sale/bet that happened while fetch was in flight!
      if (!isStartup && hasPendingLocalSync) return false;
      const st = CasinoApp.getState();
      const localTs = isStartup ? bootLocalTs : (Number(st.updatedAt) || 0);

      if (!data) {
        await ensureUniqueShortId(true);
        initialPullDone = true;
        await syncNow({ force: true });
        return false;
      }

      // Adopt canonical createdAt from cloud player record if present
      if (data.createdAt && Number(data.createdAt) > 0 && Number(data.createdAt) < createdAt) {
        createdAt = Number(data.createdAt);
        localStorage.setItem(CREATED_AT_KEY, String(createdAt));
      }

      // If this transfer code was rotated/revoked on another device, immediately kick this session out!
      if (data.revoked === true) {
        localStorage.removeItem(ID_KEY);
        localStorage.removeItem(SHORT_ID_KEY);
        localStorage.removeItem('jelta_casino_v3');
        CasinoApp.toast('Код переноса был изменён — выход из аккаунта…', 'error');
        setTimeout(() => location.reload(), 700);
        return false;
      }

      const cloudTs = Number(data.updatedAt) || Number(data.fullSave?.updatedAt) || 0;
      const cloudRev = Number(data.saveRev) || Number(data.fullSave?.saveRev) || 0;
      const cloudGames = Number(data.fullSave?.gamesPlayed) || Number(data.gamesPlayed) || 0;
      const cloudClicks = Number(data.fullSave?.clicks) || 0;
      const cloudOps = Number(data.fullSave?.totalOperations) || 0;
      const cloudIsEmpty = isEmptyDefaultSave(data.fullSave);
      const localIsEmpty = isEmptyDefaultSave(st);
      const localRevNow = isStartup ? bootLocalRev : (Number(st.saveRev) || 0);
      const localHasUnsyncedAdvance = isStartup && bootHadDirtyLocal && !localIsEmpty && (
        (bootLocalRev > 0 && cloudRev > 0 && bootLocalRev > cloudRev) ||
        (bootLocalGames > cloudGames) ||
        (bootLocalOps > cloudOps) ||
        (bootLocalClicks > cloudClicks) ||
        (bootLocalTs > cloudTs)
      );
      const cloudHasMoreProgress = isStartup && !cloudIsEmpty && (
        (cloudRev > 0 && bootLocalRev > 0 && cloudRev > bootLocalRev) ||
        (cloudGames > bootLocalGames) ||
        (cloudClicks > bootLocalClicks) ||
        (cloudOps > bootLocalOps)
      );
      const shouldAdoptCloud = Boolean(data.fullSave) && !cloudIsEmpty && !localHasUnsyncedAdvance && (
        (data.fullSave.duelNet || 0) !== (st.duelNet || 0) ||
        (isStartup && (window.__jeltaMigrated || localIsEmpty || localTs === 0 || cloudHasMoreProgress || (cloudRev > 0 && bootLocalRev === 0) || (cloudTs > localTs + 1500))) ||
        (!isStartup && ((cloudRev > 0 && localRevNow > 0) ? (cloudRev > localRevNow) : (cloudTs > localTs + 2500)))
      );

      if (shouldAdoptCloud) {
        const merged = { ...data.fullSave };
        // Respect manual top-level balance/peakBalance edits in Firebase Console if present
        if (typeof data.balance === 'number' && data.balance !== merged.balance) {
          merged.balance = data.balance;
        }
        if (typeof data.peakBalance === 'number' && data.peakBalance !== merged.peakBalance) {
          merged.peakBalance = data.peakBalance;
        }
        if (data.shortId && data.shortId >= 100 && data.shortId <= 9999 && data.shortId !== shortId) {
          shortId = Number(data.shortId);
          localStorage.setItem(SHORT_ID_KEY, String(shortId));
          updateShortIdDisplays();
        }
        const reassignedId = isStartup ? await ensureUniqueShortId(false) : false;
        CasinoApp.applyRemoteState(merged, cloudTs || Date.now());
        appliedRemote = true;
        initialPullDone = true;
        hasPendingLocalSync = false;
        if (reassignedId) {
          await syncNow();
        } else {
          // Ensure public leaderboard card is populated for existing players without exposing playerId
          fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()))
          }).catch(() => {});
        }
      } else {
        const reassignedId = isStartup ? await ensureUniqueShortId(false) : false;
        initialPullDone = true;
        if (reassignedId || localTs > cloudTs || hasPendingLocalSync) {
          await syncNow();
        } else if (isStartup) {
          fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()))
          }).catch(() => {});
        }
      }
    } catch (_) {
      // NEVER mark initialPullDone=true on startup network error — otherwise stale localStorage could overwrite newer cloud!
      if (isStartup && !initialPullDone) {
        clearTimeout(startupRetryTimer);
        startupRetryTimer = setTimeout(() => pullFromCloud({ isStartup: true }), 3000);
      }
    } finally {
      isPulling = false;
    }
    return appliedRemote;
  }

  function renderArcadeTop3(players) {
    const configs = [
      { elId: 'flappyTop3',  field: 'flappyBest',  unit: 'труб' },
      { elId: 'towerTop3',   field: 'towerBest',   unit: 'эт.' },
      { elId: 'panflipTop3', field: 'panflipBest', unit: 'бр.' }
    ];
    const medals = ['🥇', '🥈', '🥉'];
    configs.forEach(cfg => {
      const box = document.getElementById(cfg.elId);
      if (!box) return;
      const top = (Array.isArray(players) ? players : [])
        .map(p => ({ p, val: Math.max(0, Math.round(Number(p[cfg.field]) || 0)) }))
        .filter(x => x.val > 0)
        .sort((a, b) => b.val - a.val)
        .slice(0, 3);
      if (top.length === 0) {
        box.innerHTML = '<div class="arcade-top3-empty">🏆 Топ-3 рекордов пока пуст — станьте первым!</div>';
        return;
      }
      box.innerHTML = `
        <div class="arcade-top3-title">🏆 Топ-3 рекордов</div>
        <div class="arcade-top3-list">
          ${top.map((item, idx) => {
            const nickHtml = window.CasinoNFTs?.renderColoredNickHTML
              ? window.CasinoNFTs.renderColoredNickHTML(item.p.nick, item.p.nickColor, Number(item.p.shortId) === FOUNDER_SHORT_ID)
              : item.p.nick;
            return `<div class="arcade-top3-row"><span>${medals[idx]} ${nickHtml}</span><strong class="mono-gold">${item.val} ${cfg.unit}</strong></div>`;
          }).join('')}
        </div>
      `;
    });
  }

  let cachedPlayers = [];
  let allPlayersForSerials = [];
  try {
    const rawLbCache = localStorage.getItem(LB_CACHE_KEY);
    if (rawLbCache) {
      const parsed = JSON.parse(rawLbCache);
      if (Array.isArray(parsed) && parsed.length > 0) cachedPlayers = parsed;
    }
  } catch (_) {}
  let lbPage = 1;
  let lbSortMode = 'networth'; // 'networth' | 'balance'
  const LB_PER_PAGE = 10;

  function calcPlayerNftWorth(p) {
    if (!p) return 0;
    const list = Array.isArray(p.ownedNfts)
      ? p.ownedNfts
      : (p.ownedNfts && typeof p.ownedNfts === 'object'
        ? Object.values(p.ownedNfts)
        : (Array.isArray(p.fullSave?.nfts) ? p.fullSave.nfts : null));
    if (list && list.length > 0 && window.CasinoNFTs && window.CasinoNFTs.getNftDef) {
      // Deduplicate ghost duplicate (id, serial) records, preferring the entry that retains backdropId
      const seenBySerial = new Map();
      const deduped = [];
      for (const item of list) {
        if (!item || !item.id) continue;
        const ser = Number(item.serial) || 0;
        if (ser > 0) {
          const key = `${item.id}#${ser}`;
          const prevIdx = seenBySerial.get(key);
          if (prevIdx !== undefined) {
            if (!deduped[prevIdx].backdropId && item.backdropId) deduped[prevIdx] = item;
            continue;
          }
          seenBySerial.set(key, deduped.length);
        }
        deduped.push(item);
      }
      return deduped.reduce((sum, item) => sum + getNftEffectivePrice(item), 0);
    }
    if (list && !list.length) return 0;
    if (typeof p.nftWorth === 'number') return p.nftWorth;
    return 0;
  }

  function promoReserve(m) {
    const limit = Math.max(0, Number(m.maxUses ?? 1) || 0);
    const used = Math.max(Number(m.usedCount) || 0, Object.keys(m.redeemedMap || {}).length, m.redeemedBy ? 1 : 0);
    const remaining = Math.max(0, limit - used);
    if (!remaining) return 0;
    return remaining * Math.max(0, Number(m.eggs) || 0)
      + getNftEffectivePrice({ id: m.nftId, backdropId: m.nftBackdropId });
  }

  function promoTotals() {
    const totals = new Map();
    for (const m of Object.values(livePromosByCode)) {
      const sid = Number(m?.creatorShortId);
      if (sid > 0) totals.set(sid, (totals.get(sid) || 0) + promoReserve(m));
    }
    return totals;
  }

  function calcLocalPromoWorth() {
    if (promoSnapshotReady) return promoTotals().get(Number(shortId)) || 0;
    return cachedOutbox.reduce((sum, m) => {
      if (!m || (m.kind || m.type) !== 'promo') return sum;
      return sum + promoReserve(m);
    }, 0);
  }

  function calcPlayerDepositWorth(p) {
    if (!p) return 0;
    if (typeof p.depositedWorth === 'number') return p.depositedWorth;
    const deps = Array.isArray(p.fullSave?.deposits) ? p.fullSave.deposits : [];
    return deps.reduce((sum, d) => sum + (Number(d && d.principal) || 0), 0);
  }

  function calcPlayerPromoWorth(p) {
    if (!p) return 0;
    return Math.max(0, Number(p.promoWorth) || 0);
  }

  function playerCapital(p) {
    const bal = Math.max(0, Math.round(Number(p?.balance) || 0));
    const nftWorth = calcPlayerNftWorth(p);
    const depWorth = calcPlayerDepositWorth(p);
    const promoWorth = calcPlayerPromoWorth(p);
    return { bal, nftWorth, depWorth, promoWorth, netWorth: bal + nftWorth + depWorth + promoWorth };
  }

  function calcPlayerNetWorth(p) {
    return playerCapital(p).netWorth;
  }

  document.querySelectorAll('#lbSortTabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      lbSortMode = btn.dataset.lbsort || 'networth';
      document.querySelectorAll('#lbSortTabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderLeaderboardRows(cachedPlayers, 1);
    });
  });

  function isInactiveGhost(p) {
    if (!p || Number(p.shortId) === Number(shortId)) return false;
    const ageMs = Date.now() - (Number(p.createdAt) || Number(p.updatedAt) || Date.now());
    if (ageMs < 60 * 60 * 1000) return false; // less than 1 hour old
    const bal = Number(p.balance) || 0;
    const peak = Number(p.peakBalance) || bal;
    const games = Number(p.gamesPlayed) || 0;
    const clicks = Number(p.clicks ?? p.fullSave?.clicks) || 0;
    const nftsCount = Number(p.nftsCount ?? (Array.isArray(p.fullSave?.nfts) ? p.fullSave.nfts.length : 0)) || 0;
    return bal === 1000 && peak === 1000 && games === 0 && clicks === 0 && nftsCount === 0;
  }

  const FOUNDER_SHORT_ID = 716;

  function renderLeaderboardRows(players, page = lbPage) {
    if (!lbListEl) return;
    const pagEl = document.getElementById('leaderboardPagination');
    const myRankEl = document.getElementById('myRankBadge');
    const founderBoxEl = document.getElementById('founderLeaderboardRow');

    const founderPlayer = players.find(p => Number(p.shortId) === FOUNDER_SHORT_ID) || null;
    const regularPlayers = players.filter(p => Number(p.shortId) !== FOUNDER_SHORT_ID)
      .map(p => Number(p.shortId) === Number(shortId) ? { ...p, ...localAssets(CasinoApp.getState()) } : p);
    const scores = new Map(regularPlayers.map(p => [p, playerCapital(p)]));

    regularPlayers.sort((a, b) => {
      const key = lbSortMode === 'networth' ? 'netWorth' : 'bal';
      return scores.get(b)[key] - scores.get(a)[key];
    });

    if (myRankEl) {
      if (Number(shortId) === FOUNDER_SHORT_ID) {
        myRankEl.classList.add('hidden');
      } else {
        myRankEl.classList.remove('hidden');
        const myIdx = regularPlayers.findIndex(p => Number(p.shortId) === Number(shortId));
        myRankEl.innerHTML = myIdx >= 0
          ? `Ваше место в топе: <strong class="mono-gold">#${myIdx + 1}</strong>`
          : 'Ваше место в топе: —';
      }
    }

    if (regularPlayers.length === 0) {
      lbListEl.innerHTML = '<div class="activity-empty">Пока нет игроков в рейтинге.</div>';
      if (pagEl) pagEl.innerHTML = '';
    } else {
      const totalPages = Math.max(1, Math.ceil(regularPlayers.length / LB_PER_PAGE));
      lbPage = Math.min(Math.max(1, page), totalPages);
      const startIdx = (lbPage - 1) * LB_PER_PAGE;
      const slice = regularPlayers.slice(startIdx, startIdx + LB_PER_PAGE);

      lbListEl.innerHTML = slice.map((p, idx) => {
        const rank = startIdx + idx + 1;
        const rankCls = rank === 1 ? 'top-1' : rank === 2 ? 'top-2' : rank === 3 ? 'top-3' : '';
        const resolvedSid = (p.shortId && p.shortId >= 100 && p.shortId <= 9999) ? Number(p.shortId) : deriveShortId(p.id);
        const isMe = resolvedSid === Number(shortId);
        const dispNick = resolveDisplayNick(p.nick, resolvedSid);
        const sid = `<span class="lb-sid">#${resolvedSid}</span>`;
        const nftsHtml = (p.pinnedIds || []).slice(0, 3).map(nid => {
          const def = window.CasinoNFTs?.getNftDef(nid);
          return def ? `<span class="pinned-nft-mini" title="${def.name}">${window.CasinoNFTs.renderNftSVG(def, 18)}</span>` : '';
        }).join('');
        const { bal, nftWorth, depWorth, promoWorth, netWorth } = scores.get(p);
        const mainVal = lbSortMode === 'networth' ? netWorth : bal;
        let subParts = [];
        if (nftWorth > 0 || depWorth > 0 || promoWorth > 0) {
          subParts.push(`Яйца: ${CasinoApp.formatNum(bal)}`);
          if (nftWorth > 0) subParts.push(`NFT: ${CasinoApp.formatNum(nftWorth)}`);
          if (depWorth > 0) subParts.push(`Вклады: ${CasinoApp.formatNum(depWorth)}`);
          if (promoWorth > 0) subParts.push(`Промо: ${CasinoApp.formatNum(promoWorth)}`);
        }
        const subVal = subParts.length > 0
          ? subParts.join(' • ')
          : `Пик: ${CasinoApp.formatNum(p.peakBalance || p.balance || 0)}`;

        return `
          <div class="lb-row ${isMe ? 'is-me' : ''}">
            <div class="lb-rank ${rankCls}">#${rank}</div>
            <div class="lb-avatar clickable-player-avatar" data-profile-sid="${p.shortId}" title="Открыть профиль игрока">${p.avatarHtml || '🥚'}</div>
            <div class="lb-user">
              <span class="lb-nick">${formatColoredNick(dispNick, p.shortId, p.nickColor)}${isMe ? ' (Вы)' : ''}</span>
              ${sid}
              <span class="lb-nfts">${nftsHtml}</span>
            </div>
            <div class="lb-bal">
              <strong>${CasinoApp.formatNum(mainVal)}</strong>
              <small>${subVal}</small>
            </div>
          </div>
        `;
      }).join('');

      if (pagEl) {
        if (totalPages <= 1) {
          pagEl.innerHTML = '';
        } else {
          let btns = `<button type="button" class="btn-secondary btn-sm" data-lb-page="${lbPage - 1}" ${lbPage <= 1 ? 'disabled' : ''}>←</button>`;
          for (let i = 1; i <= totalPages; i++) {
            if (totalPages > 7 && i !== 1 && i !== totalPages && Math.abs(i - lbPage) > 1) {
              if (i === 2 || i === totalPages - 1) btns += '<span class="pag-dots">…</span>';
              continue;
            }
            btns += `<button type="button" class="${i === lbPage ? 'btn-primary' : 'btn-secondary'} btn-sm" data-lb-page="${i}">${i}</button>`;
          }
          btns += `<button type="button" class="btn-secondary btn-sm" data-lb-page="${lbPage + 1}" ${lbPage >= totalPages ? 'disabled' : ''}>→</button>`;
          pagEl.innerHTML = btns;
          pagEl.querySelectorAll('[data-lb-page]').forEach(b => {
            b.addEventListener('click', () => {
              const p = Number(b.dataset.lbPage);
              if (!p || p < 1 || p > totalPages) return;
              CasinoAudio.chip();
              renderLeaderboardRows(cachedPlayers, p);
            });
          });
        }
      }
    }

    // Founder #716 is completely hidden from the leaderboard per user request
    if (founderBoxEl) {
      founderBoxEl.classList.add('hidden');
      founderBoxEl.innerHTML = '';
    }
    /* legacy founder row removed */
    if (false && founderBoxEl) {
      if (!founderPlayer) {
        founderBoxEl.classList.add('hidden');
        founderBoxEl.innerHTML = '';
      } else {
        const fNftWorth = calcPlayerNftWorth(founderPlayer);
        const fNetWorth = (founderPlayer.balance || 0) + fNftWorth;
        const fMainVal = lbSortMode === 'networth' ? fNetWorth : (founderPlayer.balance || 0);
        const fSubVal = lbSortMode === 'networth' && fNftWorth > 0
          ? `Яйца: ${CasinoApp.formatNum(founderPlayer.balance || 0)} • NFT: ${CasinoApp.formatNum(fNftWorth)}`
          : `Пик: ${CasinoApp.formatNum(founderPlayer.peakBalance || founderPlayer.balance || 0)}`;
        const fNftsHtml = (founderPlayer.pinnedIds || []).slice(0, 3).map(nid => {
          const def = window.CasinoNFTs?.getNftDef(nid);
          return def ? `<span class="pinned-nft-mini" title="${def.name}">${window.CasinoNFTs.renderNftSVG(def, 18)}</span>` : '';
        }).join('');
        founderBoxEl.classList.remove('hidden');
        founderBoxEl.innerHTML = `
          <div class="founder-lb-kicker">🥚 ЖЕЛТОК ЖИВЁТ ТУТ</div>
          <div class="lb-row founder-lb-row">
            <div class="lb-rank top-1">👑</div>
            <div class="lb-avatar">${founderPlayer.avatarHtml || '🥚'}</div>
            <div class="lb-user">
              <span class="lb-nick">${formatColoredNick(founderPlayer.nick || 'желток фаундер', FOUNDER_SHORT_ID, founderPlayer.nickColor)}${Number(shortId) === FOUNDER_SHORT_ID ? ' (Вы)' : ''}</span>
              <span class="lb-sid">#${FOUNDER_SHORT_ID}</span>
              <span class="lb-nfts">${fNftsHtml}</span>
            </div>
            <div class="lb-bal">
              <strong>${CasinoApp.formatNum(fMainVal)}</strong>
              <small>${fSubVal}</small>
            </div>
          </div>
        `;
      }
    }
  }

  async function refreshLeaderboard() {
    if (!lbListEl) return;
    if (!isCloudConfigured()) return;
    if (statusBadge) statusBadge.textContent = 'Облачный JSON • Онлайн';
    if (hintText) hintText.textContent = 'Общий рейтинг игроков (по 10 на странице) с их #ID для переводов.';
    lbListEl.innerHTML = '<div class="activity-empty">Загрузка рейтинга…</div>';

    try {
      const modal = document.getElementById('leaderboardModal');
      const [res, banRes] = await Promise.all([
        fetch(`${cleanBaseUrl()}/leaderboard.json`, { cache: 'no-store' }),
        fetch(`${cleanBaseUrl()}/banned_sids.json`, { cache: 'no-store' }).catch(() => null),
        modal && !modal.classList.contains('hidden')
          ? fetch(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' }).then(updatePromoSnapshot).catch(() => null)
          : null
      ]);
      const data = await res.json();
      if (banRes && banRes.ok) {
        const banObj = await banRes.json().catch(() => null);
        if (banObj && typeof banObj === 'object' && !banObj.error) {
          remoteBannedSids = new Set(Object.keys(banObj).filter(k => banObj[k] === true).map(Number));
        }
      }
      if (!res.ok || (data && typeof data.error === 'string')) {
        lbListEl.innerHTML = '<div class="activity-empty">Нет доступа к рейтингу (проверьте Rules для leaderboard).</div>';
        return;
      }
      const rawList = data ? Object.values(data).filter(p => p && typeof p === 'object' && typeof p.balance === 'number') : [];
      const reserves = promoSnapshotReady ? promoTotals() : null;
      const activeList = [];
      const serialList = [];
      for (const p of rawList) {
        splitStudioItems(p);
        const sidNum = Number(p.shortId);
        if (BANNED_SHORT_IDS.has(sidNum) || remoteBannedSids.has(sidNum)) continue;
        if (isInactiveGhost(p)) {
          // Cleanup 1h+ inactive 1000/1000 accounts from public leaderboard
          fetch(`${cleanBaseUrl()}/leaderboard/${encodeURIComponent(p.shortId)}.json`, { method: 'DELETE' }).catch(() => {});
          continue;
        }
        // Always include non-banned players (even hidden:true like #716!) in serial reservation pool
        serialList.push(p);
        if (p.hidden) continue;
        if (reserves) p.promoWorth = reserves.get(sidNum) || 0;
        const validAvId = resolveValidAvatarId(p.avatarId || 'count', p.ownedNfts,p.studioAvatars);
        p.avatarHtml = window.CasinoNFTs?.renderAvatarSVG
          ? window.CasinoNFTs.renderAvatarSVG(validAvId, 34)
          : '🥚';
        activeList.push(p);
      }
      cachedPlayers = activeList;
      allPlayersForSerials = serialList;
      // Persist lightweight ownedNfts snapshot so Shop remaining stock (e.g. Bronze Stripe) displays accurately in 0ms on next load
      try {
        const slimLb = activeList.map(p => ({ shortId: p.shortId, ownedNfts: p.ownedNfts || [] }));
        localStorage.setItem(LB_CACHE_KEY, JSON.stringify(slimLb));
      } catch (_) {}
      try {
        if (window.CasinoNFTs) {
          if (window.CasinoNFTs.ensureAllSerials) window.CasinoNFTs.ensureAllSerials();
          if (window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
        }
      } catch (_) {}
      renderLeaderboardRows(cachedPlayers, lbPage);
      renderArcadeTop3(cachedPlayers);
      updateTransferRecipientPreview();
    } catch (err) {
      const msg = (err && err.message) ? String(err.message).slice(0, 90) : 'нет связи с сервером';
      lbListEl.innerHTML = `<div class="activity-empty">Ошибка загрузки рейтинга (${escapeHtml(msg)}). <button type="button" class="btn-secondary btn-sm" style="margin-left:8px" onclick="window.CasinoCloud?.openLeaderboard?.()">↻ Повторить</button></div>`;
    }
  }

  // ==================== MAIL & TRANSFERS (EGGS + MULTIPLE NFTS) ====================
  const selectedTransferNftUids = new Set();
  let cachedInbox = [];
  let cachedOutbox = [];

  function formatTransferPayloadText(msg) {
    const parts = [];
    if (msg.amount || msg.paidAmount) parts.push(`${CasinoApp.formatNum(msg.amount || msg.paidAmount)} золотых яиц`);
    if (Array.isArray(msg.nfts) && msg.nfts.length > 0) {
      const names = msg.nfts.map(n => `«${n.name || n.id}»`).join(', ');
      parts.push(`NFT ${names}`);
    } else if (msg.kind === 'nft' && (msg.nftName || msg.nftId)) {
      parts.push(`NFT «${msg.nftName || msg.nftId}»`);
    }
    return parts.join(' + ') || 'Перевод';
  }

  function getCloudSeenMailT() {
    const st = CasinoApp.getState();
    return Number(st && st.lastSeenMailT) || 0;
  }

  function isMailSeen(msg) {
    if (!msg) return true;
    const st = CasinoApp.getState();
    const cloudSet = Array.isArray(st && st.seenMailIds) ? st.seenMailIds : [];
    if (seenMail.has(msg.txId) || cloudSet.includes(msg.txId)) return true;
    const seenT = getCloudSeenMailT();
    if (seenT > 0 && (Number(msg.t) || 0) <= seenT) return true;
    return false;
  }

  function isMarketSaleMail(m) {
    return Boolean(m && (m.kind === 'market_sale' || String(m.note || '').startsWith('Продажа на маркете:')));
  }

  function updateMailBadge() {
    if (!mailUnreadBadge) return;
    const unread = cachedInbox.filter(m => !isMarketSaleMail(m) && !isMailSeen(m)).length;
    mailUnreadBadge.textContent = String(unread);
    mailUnreadBadge.classList.toggle('hidden', unread <= 0);
  }

  function renderTransferNftPicker() {
    if (!transferNftPicker || !window.CasinoNFTs) return;
    const st = CasinoApp.getState();
    const ownedSet = new Set(st.nfts.map(x => x.uid));
    for (const uid of [...selectedTransferNftUids]) {
      if (!ownedSet.has(uid)) selectedTransferNftUids.delete(uid);
    }
    const available=st.nfts.filter(item=>{
      const def=CasinoNFTs.getNftDef(item.id);
      return def&&(!def.custom||(!item.soulbound&&CasinoApp.isFounder?.()));
    });
    CasinoNFTs.renderStakePicker(transferNftPicker,available,selectedTransferNftUids,()=>false,false,uid=>{
      CasinoAudio.chip();
      if(!selectedTransferNftUids.delete(uid))selectedTransferNftUids.add(uid);
      renderTransferNftPicker();
    },'У вас нет NFT яиц для отправки');
  }

  function renderMailLists() {
    if (mailInboxList) {
      const visibleInbox = cachedInbox.filter(m => !isMarketSaleMail(m));
      if (visibleInbox.length === 0) {
        mailInboxList.innerHTML = '<div class="activity-empty">Входящих переводов пока нет.</div>';
      } else {
        mailInboxList.innerHTML = '';
        visibleInbox.forEach(msg => {
          const item = document.createElement('div');
          item.className = 'mail-item';
          const payloadText = escapeHtml(formatTransferPayloadText(msg));
          const dt = new Date(msg.t || Date.now()).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          const noteBtnHtml = msg.note
            ? `<button type="button" class="btn-mini mail-note-btn">💬 Сообщение</button>`
            : '';
          item.innerHTML = `
            <div class="mail-item-info">
              <div class="mail-title-row">
                <strong>От ${escapeHtml(msg.fromNick || 'Игрок')} (#${msg.fromShortId})</strong>
                ${noteBtnHtml}
              </div>
              <span>${payloadText} • ${dt}</span>
            </div>
            <span class="meta-chip" style="border-color:rgba(74,222,128,0.45);color:#4ADE80">Зачислено ✓</span>
          `;
          if (msg.note) {
            item.querySelector('.mail-note-btn').addEventListener('click', () => {
              CasinoAudio.chip();
              openMailNoteModal(
                'Входящее сообщение',
                `От ${msg.fromNick || 'Игрок'} (#${msg.fromShortId}) • ${formatTransferPayloadText(msg)}`,
                msg.note
              );
            });
          }
          mailInboxList.appendChild(item);
        });
      }
    }

    if (mailOutboxList) {
      if (cachedOutbox.length === 0) {
        mailOutboxList.innerHTML = '<div class="activity-empty">Исходящих переводов и промокодов пока нет.</div>';
      } else {
        mailOutboxList.innerHTML = '';
        cachedOutbox.forEach(msg => {
          const dt = new Date(msg.t || Date.now()).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
          const item = document.createElement('div');
          item.className = 'mail-item';
          if (msg.kind === 'promo') {
            const liveP = livePromosByCode[msg.code] || null;
            const maxUses = (liveP && typeof liveP.maxUses === 'number')
              ? liveP.maxUses
              : ((typeof msg.maxUses === 'number' && msg.maxUses >= 0) ? msg.maxUses : 1);
            const rMap = (liveP && liveP.redeemedMap && typeof liveP.redeemedMap === 'object') ? liveP.redeemedMap : {};
            const rCnt = Object.keys(rMap).length;
            const used = Math.max(
              Number(liveP && liveP.usedCount) || 0,
              rCnt,
              (liveP && liveP.redeemedBy) ? 1 : 0,
              Number(msg.usedCount) || 0,
              msg.redeemedBy ? 1 : 0
            );
            const isUnlimited = maxUses === 0;
            const isDone = !isUnlimited && used >= maxUses;
            const countLabel = isUnlimited ? `${used} / ∞` : `${used} / ${maxUses}`;

            const parts = [];
            if (msg.eggs > 0) parts.push(`${CasinoApp.formatNum(msg.eggs)} яиц`);
            if (msg.nftName) parts.push(`NFT «${escapeHtml(msg.nftName)}»`);
            const whoName = (liveP && liveP.redeemedNick) || msg.redeemedNick || '';
            const whoSid = (liveP && liveP.redeemedBy) || msg.redeemedBy || '';
            let usedHtml;
            if (maxUses === 1 && whoSid) {
              usedHtml = `<span class="meta-chip" style="border-color:rgba(74,222,128,0.45);color:#4ADE80">Активаций: 1 / 1 • ${escapeHtml(whoName || 'Игрок')} (#${whoSid})</span>`;
            } else if (isDone) {
              usedHtml = `<span class="meta-chip" style="border-color:rgba(74,222,128,0.45);color:#4ADE80">Активаций: ${countLabel} • Исчерпан</span>`;
            } else {
              usedHtml = `<span class="meta-chip" style="border-color:rgba(245,197,24,0.45);color:#F5C518">Активаций: ${countLabel} • Активен</span>`;
            }
            item.innerHTML = `
              <div class="mail-item-info">
                <strong>Промокод <span class="mono-gold">${escapeHtml(msg.code)}</span></strong>
                <span>${parts.join(' + ')} • ${dt}</span>
              </div>
              ${usedHtml}
            `;
          } else {
            const payloadText = escapeHtml(formatTransferPayloadText(msg));
            const noteBtnHtml = msg.note
              ? `<button type="button" class="btn-mini mail-note-btn">💬 Сообщение</button>`
              : '';
            item.innerHTML = `
              <div class="mail-item-info">
                <div class="mail-title-row">
                  <strong>Кому: #${msg.toShortId} (${escapeHtml(msg.toNick || `Игрок ${msg.toShortId}`)})</strong>
                  ${noteBtnHtml}
                </div>
                <span>${payloadText} • ${dt}</span>
              </div>
              <span class="meta-chip">Отправлено</span>
            `;
            if (msg.note) {
              item.querySelector('.mail-note-btn').addEventListener('click', () => {
                CasinoAudio.chip();
                openMailNoteModal(
                  'Отправленное сообщение',
                  `Кому: ${msg.toNick || ('Игрок ' + msg.toShortId)} (#${msg.toShortId}) • ${formatTransferPayloadText(msg)}`,
                  msg.note
                );
              });
            }
          }
          mailOutboxList.appendChild(item);
        });
      }
    }
  }

  let isFetchingMail = false;
  let lastMailCreditAt = 0;
  let livePromosByCode = {};
  let promoSnapshotReady = false;

  async function updatePromoSnapshot(response) {
    if (!response?.ok) return;
    try {
      const data = await response.json();
      if (data === null || (typeof data === 'object' && !data.error)) {
        livePromosByCode = data || {};
        promoSnapshotReady = true;
      }
    } catch (_) { /* Keep the last complete snapshot. */ }
  }
  async function fetchMail(markSeen = false, opts = {}) {
    if (!isCloudConfigured() || isFetchingMail || !initialPullDone) return;
    isFetchingMail = true;
    try {
      const mailModal = document.getElementById('mailModal');
      const isMailOpen = Boolean(mailModal && !mailModal.classList.contains('hidden'));
      const fetchFull = Boolean(markSeen || opts.full || isMailOpen);
      const inboxUrl = fetchFull
        ? `${cleanBaseUrl()}/mail/${shortId}/inbox.json`
        : `${cleanBaseUrl()}/mail/${shortId}/inbox.json?orderBy=%22$key%22&limitToLast=20`;
      const reqs = [fetch(inboxUrl, { cache: 'no-store' })];
      if (fetchFull) {
        reqs.push(fetch(`${cleanBaseUrl()}/mail/${shortId}/outbox.json`, { cache: 'no-store' }));
        reqs.push(fetch(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' }).catch(() => null));
      }
      const [inRes, outRes, prRes] = await Promise.all(reqs);
      const inData = await inRes.json();
      if (fetchFull) {
        const outData = outRes ? await outRes.json() : null;
        await updatePromoSnapshot(prRes);
        cachedOutbox = outData ? Object.values(outData).filter(Boolean).sort((a, b) => (b.t || 0) - (a.t || 0)) : [];
      }
      cachedInbox = inData ? Object.values(inData).filter(Boolean).sort((a, b) => (b.t || 0) - (a.t || 0)) : [];

      // Auto-credit any uncredited incoming transfer ONCE — ONLY AFTER initialPullDone so startup cloud pull can NEVER wipe a freshly credited transfer!
      let autoCreditedAny = false;
      if (initialPullDone) {
      for (const msg of cachedInbox) {
        if (msg.credited === true || !msg.txId || msg.duelLock?.until > Date.now()) continue;
        // The group bot can claim the eggs between the inbox poll and this write.
        const url = `${cleanBaseUrl()}/mail/${shortId}/inbox/${encodeURIComponent(msg.txId)}.json`;
        const receipt = await fetch(url, {cache:'no-store', headers:{'X-Firebase-ETag':'true'}}).catch(()=>null);
        const tag = receipt?.headers.get('etag');
        if (!receipt?.ok || !tag) continue;
        const fresh = await receipt.json();
        if (fresh?.txId !== msg.txId || fresh.credited || fresh.duelLock?.until > Date.now()) continue;
        const pRes = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'if-match':tag },
          body: JSON.stringify({ ...fresh, credited: true, creditedAt: Date.now() })
        }).catch(() => null);
        if (!pRes?.ok) continue;
        Object.assign(msg, fresh, {credited:true});
        if (claimedMail.has(msg.txId)) continue;
        claimedMail.add(msg.txId);
        saveMailSets();

        const recvParts = [];
        if (msg.amount > 0) {
          CasinoApp.credit(msg.amount, false);
          recvParts.push(`+${CasinoApp.formatNum(msg.amount)} золотых яиц`);
          autoCreditedAny = true;
        }
        const incomingNfts = Array.isArray(msg.nfts) && msg.nfts.length > 0
          ? msg.nfts
          : (msg.kind === 'nft' && msg.nftId ? [{ id: msg.nftId, name: msg.nftName || msg.nftId }] : []);
        if (incomingNfts.length > 0) {
          const st = CasinoApp.getState();
          incomingNfts.forEach(n => {
            const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
              ? window.CasinoNFTs.createNftInstance(n.id, n.serial, n.backdropId || null)
              : { uid: `${n.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id: n.id, serial: n.serial || (1 + Math.floor(Math.random() * 10000)), backdropId: n.backdropId || null };
            const def = window.CasinoNFTs?.getNftDef?.(n.id);
            if (n.soulbound || (def && def.custom)) inst.soulbound = true;
            st.nfts.push(inst);
          });
          CasinoApp.saveState();
          try { window.CasinoNFTs?.refreshAll(); } catch (_) {}
          recvParts.push(`NFT ${incomingNfts.map(n => `«${n.name || n.id}»`).join(', ')}`);
          autoCreditedAny = true;
        }
        if (recvParts.length > 0) {
          if (isMarketSaleMail(msg)) {
            const cleanItem = String(msg.note || 'NFT').replace(/^Продажа на маркете:\s*/i, '');
            CasinoApp.logOperation('Продажа на маркете', `${cleanItem} (покупатель ${msg.fromNick || ('#' + msg.fromShortId)})`, msg.amount || 0);
            CasinoApp.toast(`🏷️ Продано на маркете: ${cleanItem} (+${CasinoApp.formatNum(msg.amount || 0)} 🥚)!`, 'win');
          } else if (msg.kind === 'refund') {
            const reason = String(msg.note || 'Возврат части средств с твинков');
            CasinoApp.logOperation('Возврат средств', reason, msg.amount || 0);
            CasinoApp.toast(`💰 ${reason}: +${CasinoApp.formatNum(msg.amount || 0)} 🥚!`, 'win');
          } else {
            const notePart = msg.note ? ` (${msg.note})` : '';
            CasinoApp.logOperation('Входящий перевод', `От ${msg.fromNick || ('#' + msg.fromShortId)}: ${recvParts.join(' и ')}${notePart}`, msg.amount || 0);
            CasinoApp.toast(`Вам перевели ${recvParts.join(' и ')} от ${msg.fromNick || ('#' + msg.fromShortId)}!`, 'win');
          }
        }
      }
      }

      if (autoCreditedAny) {
        lastMailCreditAt = Date.now();
        const curSt = CasinoApp.getState();
        curSt.updatedAt = Math.max(serverNow(), (Number(curSt.updatedAt) || 0) + 5000);
        CasinoApp.saveState();
        CasinoAudio.winTier(35);
        await syncNow({ force: true });
        refreshLeaderboard();
      }

      if (markSeen) {
        let maxT = getCloudSeenMailT();
        cachedInbox.forEach(m => {
          seenMail.add(m.txId);
          if ((Number(m.t) || 0) > maxT) maxT = Number(m.t) || 0;
        });
        saveMailSets();
        const st = CasinoApp.getState();
        st.seenMailIds = Array.from(seenMail).slice(-200);
        st.lastSeenMailT = Math.max(maxT, Date.now());
        CasinoApp.saveState();
      }
      if(mailModal&&!mailModal.classList.contains("hidden"))renderMailLists();
      updateMailBadge();
    } catch (_) {}
    finally {
      isFetchingMail = false;
    }
  }

  function formatColoredNick(nickText, sid, fallbackColorId = '') {
    const isF = Number(sid) === FOUNDER_SHORT_ID;
    let cid = fallbackColorId || '';
    if (Number(sid) === Number(shortId)) {
      cid = CasinoApp.getState().profile.nickColor || cid;
    } else if (!cid && sid) {
      const p = cachedPlayers.find(x => Number(x && x.shortId) === Number(sid));
      if (p && p.nickColor) cid = p.nickColor;
    }
    if (window.CasinoNFTs && window.CasinoNFTs.renderColoredNickHTML) {
      return window.CasinoNFTs.renderColoredNickHTML(nickText, cid, isF);
    }
    return escapeHtml(nickText || 'Игрок');
  }

  function findPlayerByShortId(sid) {
    return cachedPlayers.find(p => {
      const pSid = (p.shortId && p.shortId >= 100 && p.shortId <= 9999) ? Number(p.shortId) : deriveShortId(p.id);
      return pSid === Number(sid);
    }) || null;
  }

  function updateTransferRecipientPreview() {
    const previewEl = document.getElementById('transferRecipientPreview');
    if (!previewEl || !transferToInput) return;
    const raw = transferToInput.value.replace('#', '').trim();
    if (raw.length < 3) {
      previewEl.textContent = '';
      previewEl.style.color = '';
      return;
    }
    const sid = parseInt(raw, 10);
    if (!sid || sid < 100 || sid > 9999) {
      previewEl.textContent = 'Введите #ID (100–9999)';
      previewEl.style.color = '#F87171';
      return;
    }
    if (sid === shortId) {
      previewEl.textContent = 'Это ваш собственный ID';
      previewEl.style.color = '#F87171';
      return;
    }
    const found = findPlayerByShortId(sid);
    if (found) {
      const nick = resolveDisplayNick(found.nick, sid);
      previewEl.textContent = `Получатель: ${nick} (#${sid})`;
      previewEl.style.color = '#4ADE80';
    } else {
      previewEl.textContent = `Игрок #${sid} не найден в рейтинге`;
      previewEl.style.color = '#A69F95';
    }
  }

  if (transferToInput) {
    transferToInput.addEventListener('input', updateTransferRecipientPreview);
  }

  const MIN_GAMES_FOR_TRADE = 100;
  function checkTradeUnlock(actionLabel) {
    if (CasinoApp.isFounder && CasinoApp.isFounder()) return true;
    const played = Number(CasinoApp.getState().gamesPlayed) || 0;
    if (played < MIN_GAMES_FOR_TRADE) {
      CasinoApp.toast(`🔒 ${actionLabel} доступно после ${MIN_GAMES_FOR_TRADE} сыгранных игр (сейчас: ${played}/${MIN_GAMES_FOR_TRADE})`, 'error');
      return false;
    }
    return true;
  }

  if (sendTransferBtn) {
    sendTransferBtn.addEventListener('click', async () => {
      if (sendTransferBtn.disabled) return;
      if (!checkTradeUnlock('Отправка переводов по почте')) return;
      const rawTo = (transferToInput?.value || '').replace('#', '').trim();
      const targetShort = parseInt(rawTo, 10);
      if (!targetShort || targetShort < 100 || targetShort > 9999) {
        CasinoApp.toast('Введите корректный #ID получателя (100–9999)', 'error');
        return;
      }
      if (targetShort === shortId) {
        CasinoApp.toast('Нельзя перевести самому себе', 'error');
        return;
      }

      sendTransferBtn.disabled = true;
      try {
      const foundRecip = findPlayerByShortId(targetShort);
      const recipNick = foundRecip ? resolveDisplayNick(foundRecip.nick, targetShort) : `Игрок ${targetShort}`;
      const st = CasinoApp.getState();
      const myNick = resolveDisplayNick(st.profile.nick, shortId);
      const rawNote = transferNoteInput ? [...transferNoteInput.value.trim()].slice(0, 100).join('') : '';
      const txId = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      let txPayload = null;

      const amt = Math.max(0, Math.floor(Number(transferAmountInput?.value) || 0));
      const nftItems = st.nfts.filter(x => {
        if (!selectedTransferNftUids.has(x.uid)) return false;
        const d = window.CasinoNFTs?.getNftDef(x.id);
        if (!d) return false;
        if (d.custom && (x.soulbound || !(CasinoApp.isFounder && CasinoApp.isFounder()))) return false;
        return true;
      });
      const nftList = nftItems
        .map(item => {
          const d = window.CasinoNFTs?.getNftDef(item.id);
          return d ? { id: d.id, name: d.name, serial: Number(item.serial) || 0, backdropId: item.backdropId || null, soulbound: Boolean(d.custom) } : null;
        })
        .filter(Boolean);

      if (amt <= 0 && nftList.length === 0) {
        CasinoApp.toast('Укажите сумму золотых яиц и/или выберите NFT яйца', 'error');
        return;
      }
      if (nftList.length > 0 && window.CasinoNFTs && window.CasinoNFTs.checkLimitedCapAsync) {
        const getGid = window.CasinoNFTs.getLimitedGroupId || (id => id);
        const limCounts = {};
        nftList.forEach(n => {
          const gid = getGid(n.id);
          if (gid) limCounts[gid] = (limCounts[gid] || 0) + 1;
        });
        for (const [lid, cnt] of Object.entries(limCounts)) {
          const capRes = await window.CasinoNFTs.checkLimitedCapAsync(lid, cnt, 0, targetShort);
          if (!capRes.ok) return;
        }
      }
      if (amt > 0 && !CasinoApp.spend(amt)) {
        CasinoApp.toast('Недостаточно золотых яиц', 'error');
        return;
      }
      if (nftItems.length > 0) {
        const remSet = new Set(nftItems.map(x => x.uid));
        st.nfts = st.nfts.filter(x => !remSet.has(x.uid));
        st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => !remSet.has(u));
        selectedTransferNftUids.clear();
        CasinoApp.saveState();
        window.CasinoNFTs?.refreshAll();
      }

      txPayload = {
        txId,
        kind: nftList.length > 0 && amt > 0 ? 'mixed' : nftList.length > 0 ? 'nft' : 'eggs',
        amount: amt,
        nfts: nftList,
        nftId: nftList.length === 1 ? nftList[0].id : null,
        nftName: nftList.length === 1 ? nftList[0].name : null,
        fromShortId: shortId,
        fromNick: myNick,
        toShortId: targetShort,
        toNick: recipNick,
        t: Date.now()
      };

      try {
        // Recipient's client auto-credits transfers from /mail/{shortId}/inbox (locked with credited: true in Firebase)
        // so senders NEVER need access to recipient's private playerId!
        txPayload.credited = false;
        if (rawNote) txPayload.note = rawNote;

        const [delivered]=await Promise.all([
          fetch(`${cleanBaseUrl()}/mail/${targetShort}/inbox/${txId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(txPayload)
          }),
          fetch(`${cleanBaseUrl()}/mail/${shortId}/outbox/${txId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(txPayload)
          }),
          applyInstantLeaderboardDelta(targetShort, amt, nftList),
          syncNow()
        ]);
        if(!delivered.ok)throw Error('Inbox unavailable');
        notifyGameEvent('mail',targetShort,txId);
        CasinoApp.logOperation('Перевод', `Кому: ${recipNick} (#${targetShort}) — ${formatTransferPayloadText(txPayload)}`, -amt);
        CasinoAudio.chip();
        CasinoApp.toast(`Перевод отправлен игроку ${recipNick} (#${targetShort}) — зачислится автоматически!`, 'win');
        if (transferNoteInput) transferNoteInput.value = '';
        if (transferNoteCount) transferNoteCount.textContent = '0/100';
        renderTransferNftPicker();
        fetchMail(true);
        refreshLeaderboard();
      } catch (_) {
        CasinoApp.toast('Ошибка отправки в Firebase (проверьте Rules для ветки mail)', 'error');
      }
      } finally {
        sendTransferBtn.disabled = false;
      }
    });
  }

  document.querySelectorAll('#mailSubtabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const sub = btn.dataset.msub;
      document.querySelectorAll('#mailSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#mailModal .mail-subpanel').forEach(p => p.classList.toggle('active', p.id === `mail-sub-${sub}`));
      if (sub === 'send') renderTransferNftPicker();
      if (sub === 'promos') fetchAndRenderMyPromos();
    });
  });

  if (mailRefreshBtn) mailRefreshBtn.addEventListener('click', () => {
    CasinoAudio.chip();
    fetchMail(true);
    fetchAndRenderMyPromos();
  });

  // ==================== BANK VAULT (1% RTP COMMISSION + 6-DIGIT SAFE, 67,000 SEED) ====================
  async function hashVaultCode(codeStr) {
    const enc = new TextEncoder().encode(`jelta_vault_v2:${codeStr}`);
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return `fallback_${codeStr}`;
  }

  const VAULT_LOCKDOWN_MS = 5 * 60 * 1000; // 5-minute lockdown after any crack
  let bankState = { balance: 67000, codeHash: null, code: null, crackedCodeHash: null, lastCrackedAt: 0, seeded67k: false };
  try {
    const localBank = JSON.parse(localStorage.getItem(LOCAL_BANK_KEY));
    if (localBank && typeof localBank.balance === 'number') {
      bankState = { ...bankState, ...localBank };
      if (!bankState.seeded67k && bankState.balance < 67000) {
        bankState.balance = 67000;
        bankState.seeded67k = true;
      }
    }
  } catch (_) {}

  let dialValues = [0, 0, 0, 0, 0, 0];

  function renderBankUI() {
    if (headerBankVal) headerBankVal.textContent = CasinoApp.formatNum(bankState.balance);
    if (vaultAmountDisplay) vaultAmountDisplay.textContent = CasinoApp.formatNum(bankState.balance);
  }

  function buildVaultDials() {
    if (!vaultDialsEl) return;
    vaultDialsEl.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const col = document.createElement('div');
      col.className = 'vault-dial';
      col.innerHTML = `
        <button type="button" class="dial-arrow up" data-i="${i}">▲</button>
        <div class="dial-drum" id="vaultDigit_${i}">${dialValues[i]}</div>
        <button type="button" class="dial-arrow down" data-i="${i}">▼</button>
      `;
      col.querySelector('.up').addEventListener('click', () => stepDial(i, 1));
      col.querySelector('.down').addEventListener('click', () => stepDial(i, -1));
      col.querySelector('.dial-drum').addEventListener('click', () => stepDial(i, 1));
      vaultDialsEl.appendChild(col);
    }
  }

  function stepDial(idx, dir) {
    dialValues[idx] = (dialValues[idx] + dir + 10) % 10;
    const el = document.getElementById(`vaultDigit_${idx}`);
    if (el) {
      el.textContent = String(dialValues[idx]);
      el.classList.remove('dial-spin');
      void el.offsetWidth;
      el.classList.add('dial-spin');
    }
    CasinoAudio.tick();
  }

  async function syncBankFromCloud() {
    if (!isCloudConfigured()) return;
    try {
      const res = await fetch(`${cleanBaseUrl()}/bank.json`, { cache: 'no-store' });
      const data = await res.json();
      if (data && typeof data.balance === 'number') {
        bankState.balance = data.seeded67k ? data.balance : Math.max(data.balance, 67000);
        bankState.codeHash = (typeof data.codeHash === 'string' && data.codeHash.length > 10) ? data.codeHash : null;
        bankState.crackedCodeHash = (typeof data.crackedCodeHash === 'string' && data.crackedCodeHash.length > 10) ? data.crackedCodeHash : null;
        bankState.lastCrackedAt = Number(data.lastCrackedAt) || 0;
        const rawCode = (data.code !== undefined && data.code !== null) ? String(data.code).trim().padStart(6, '0') : null;
        bankState.code = (rawCode && /^\d{6}$/.test(rawCode)) ? rawCode : null;
        const needSeedPush = !data.seeded67k;
        bankState.seeded67k = true;
        localStorage.setItem(LOCAL_BANK_KEY, JSON.stringify(bankState));
        renderBankUI();
        if (needSeedPush) {
          const payload = { balance: bankState.balance, seeded67k: true };
          if (bankState.codeHash) payload.codeHash = bankState.codeHash;
          else if (bankState.code) payload.codeHash = await hashVaultCode(bankState.code);
          await fetch(`${cleanBaseUrl()}/bank.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).catch(() => {});
        }
      } else {
        // Initialize bank in Firebase with 67,000 and hashed random 6-digit code
        const rndCode = String(100000 + Math.floor(Math.random() * 900000));
        bankState = { balance: 67000, codeHash: await hashVaultCode(rndCode), code: null, crackedCodeHash: null, lastCrackedAt: 0, seeded67k: true };
        localStorage.setItem(LOCAL_BANK_KEY, JSON.stringify(bankState));
        renderBankUI();
        await fetch(`${cleanBaseUrl()}/bank.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ balance: 67000, codeHash: bankState.codeHash, seeded67k: true })
        }).catch(() => {});
      }
    } catch (_) {}
  }

  let bankSyncTimer = null;
  let pendingBankFee = 0;
  function addBankFee(fee) {
    fee = Math.max(0, Math.round(fee));
    if (fee <= 0) return;
    bankState.balance += fee;
    pendingBankFee += fee;
    localStorage.setItem(LOCAL_BANK_KEY, JSON.stringify(bankState));
    renderBankUI();
    if (!isCloudConfigured()) return;
    if (bankSyncTimer) clearTimeout(bankSyncTimer);
    bankSyncTimer = setTimeout(async () => {
      const delta = pendingBankFee;
      if (delta <= 0) return;
      pendingBankFee = 0;
      try {
        // Always read fresh cloud balance first so stale clients NEVER overwrite a cracked (0) vault
        const res = await fetch(`${cleanBaseUrl()}/bank.json`, { cache: 'no-store' });
        const cur = res.ok ? await res.json() : null;
        const cloudBal = (cur && typeof cur.balance === 'number') ? cur.balance : 0;
        const nextBal = Math.max(0, cloudBal) + delta;
        bankState.balance = nextBal;
        localStorage.setItem(LOCAL_BANK_KEY, JSON.stringify(bankState));
        renderBankUI();
        await fetch(`${cleanBaseUrl()}/bank.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ balance: nextBal, seeded67k: true })
        });
      } catch (_) {
        pendingBankFee += delta;
      }
    }, 800);
  }

  if (vaultCrackBtn) {
    vaultCrackBtn.addEventListener('click', async () => {
      if (vaultCrackBtn.disabled) return;
      vaultCrackBtn.disabled = true;
      try {
        if (bankSyncTimer) { clearTimeout(bankSyncTimer); bankSyncTimer = null; }
        pendingBankFee = 0;
        await syncBankFromCloud();
        const entered = dialValues.join('');
        const enteredHash = await hashVaultCode(entered);

        // Block immediate re-crack during security lockdown
        const sinceCrack = Date.now() - (Number(bankState.lastCrackedAt) || 0);
        if (bankState.lastCrackedAt && sinceCrack >= 0 && sinceCrack < VAULT_LOCKDOWN_MS) {
          const leftSec = Math.ceil((VAULT_LOCKDOWN_MS - sinceCrack) / 1000);
          const mins = Math.floor(leftSec / 60);
          const secs = leftSec % 60;
          CasinoAudio.lose();
          vaultStatusEl.style.color = '#F87171';
          vaultStatusEl.textContent = `Сейф недавно взломали — замок заблокирован ещё на ${mins}м ${secs}с.`;
          return;
        }

        // Block reusing a code that already cracked the vault (even if server env var hasn't been rotated yet)
        if (bankState.crackedCodeHash && enteredHash === bankState.crackedCodeHash) {
          CasinoAudio.lose();
          vaultStatusEl.style.color = '#F87171';
          vaultStatusEl.textContent = 'Этот код уже использован — сейф перекодирован!';
          vaultDialsEl.classList.remove('vault-shake');
          void vaultDialsEl.offsetWidth;
          vaultDialsEl.classList.add('vault-shake');
          return;
        }

        // Try server-side Netlify Function first (100% hidden from browser & Firebase if VAULT_SECRET_CODE is set)
        let isMatch = false;
        let checkedOnServer = false;
        try {
          const srvRes = await fetch('/.netlify/functions/vault', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: entered })
          });
          if (srvRes.ok) {
            const srvData = await srvRes.json();
            if (srvData && srvData.configured) {
              checkedOnServer = true;
              isMatch = Boolean(srvData.ok);
            }
          }
        } catch (_) {}

        if (!checkedOnServer) {
          isMatch = (bankState.codeHash && enteredHash === bankState.codeHash) ||
                    (bankState.code && entered === String(bankState.code));
        }

        if (isMatch) {
          const prize = bankState.balance;
          if (prize <= 0) {
            vaultStatusEl.style.color = '#F87171';
            vaultStatusEl.textContent = 'Код верный, но сейф пока пуст!';
            return;
          }
          // Crack success! Rotate code & lock vault in Firebase BEFORE crediting
          const nextCode = String(100000 + Math.floor(Math.random() * 900000));
          const nextHash = await hashVaultCode(nextCode);
          const crackTime = Date.now();
          if (isCloudConfigured()) {
            const putRes = await fetch(`${cleanBaseUrl()}/bank.json`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                balance: 0,
                codeHash: nextHash,
                crackedCodeHash: enteredHash,
                lastCrackedAt: crackTime,
                seeded67k: true
              })
            });
            if (!putRes.ok) {
              vaultStatusEl.style.color = '#F87171';
              vaultStatusEl.textContent = 'Ошибка связи с банком, попробуйте ещё раз.';
              return;
            }
          }
          bankState = { balance: 0, codeHash: nextHash, code: null, crackedCodeHash: enteredHash, lastCrackedAt: crackTime, seeded67k: true };
          localStorage.setItem(LOCAL_BANK_KEY, JSON.stringify(bankState));
          renderBankUI();

          CasinoApp.credit(prize, true);
          CasinoApp.celebrateWin(0.1, { skipPercent: true, kicker: 'СЕЙФ БАНКА', title: 'СЕЙФ ВЗЛОМАН!' });
          vaultStatusEl.style.color = '#4ADE80';
          vaultStatusEl.textContent = `СЕЙФ ВЗЛОМАН! Забрано +${CasinoApp.formatNum(prize)} золотых яиц!`;
          CasinoApp.recordGame('Сейф Банка', 'взлом кода 6 цифр', 0, prize);
          CasinoApp.toast(`СЕЙФ ВЗЛОМАН! Вы забрали весь банк: +${CasinoApp.formatNum(prize)}!`, 'win');
        } else {
          CasinoAudio.lose();
          vaultStatusEl.style.color = '#F87171';
          vaultStatusEl.textContent = `Код ${entered} неверный — замок сейфа заперт.`;
          vaultDialsEl.classList.remove('vault-shake');
          void vaultDialsEl.offsetWidth;
          vaultDialsEl.classList.add('vault-shake');
        }
      } finally {
        vaultCrackBtn.disabled = false;
      }
    });
  }

  // Account ID copy & cloud load
  if (copyIdBtn) {
    copyIdBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(playerId).catch(() => {});
      CasinoApp.toast(`Код переноса скопирован: ${playerId}`, 'win');
    });
  }

  if (rotateIdBtn) {
    rotateIdBtn.addEventListener('click', async () => {
      if (rotateIdBtn.disabled || !isCloudConfigured()) return;
      if (!confirm('Сменить код переноса?\n\nВсе другие устройства, где открыт этот аккаунт, будут принудительно выкинуты, а старый код перестанет работать.')) {
        return;
      }
      rotateIdBtn.disabled = true;
      try {
        const oldId = playerId;
        const newId = 'JLT-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        playerId = newId;
        localStorage.setItem(ID_KEY, newId);
        updateShortIdDisplays();

        // 1. Save full account under the brand-new secret code
        await syncNow();

        // 2. Write revocation tombstone to old code so any intruder still logged in gets kicked out within 5s!
        await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(oldId)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: oldId,
            nick: 'REVOKED',
            balance: 0,
            revoked: true,
            revokedAt: Date.now()
          })
        });

        navigator.clipboard?.writeText(newId).catch(() => {});
        CasinoAudio.winTier(35);
        CasinoApp.toast(`Новый код переноса: ${newId} (скопирован). Все чужие сессии сброшены!`, 'win');
      } catch (_) {
        CasinoApp.toast('Ошибка смены кода переноса', 'error');
      } finally {
        rotateIdBtn.disabled = false;
      }
    });
  }
  if (copyShortIdBtn) {
    copyShortIdBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(`#${shortId}`).catch(() => {});
      CasinoApp.toast(`ID для переводов скопирован: #${shortId}`, 'win');
    });
  }

  if (loadIdBtn && loadIdInput) {
    loadIdBtn.addEventListener('click', async () => {
      const targetId = loadIdInput.value.trim().toUpperCase();
      if (!targetId) return;
      try {
        const res = await fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(targetId)}.json`);
        const data = await res.json();
        if (!data || data.revoked === true || !data.fullSave) {
          CasinoApp.toast('Аккаунт с таким кодом не найден или код был сменён', 'error');
          return;
        }
        localStorage.setItem(ID_KEY, targetId);
        const resolvedSid = (data.shortId && data.shortId >= 100 && data.shortId <= 9999) ? data.shortId : deriveShortId(targetId);
        localStorage.setItem(SHORT_ID_KEY, String(resolvedSid));
        await saveTelegramLink(targetId, resolvedSid);
        const saveToStore = { ...data.fullSave, updatedAt: Number(data.updatedAt) || Number(data.fullSave.updatedAt) || Date.now() };
        if (typeof data.balance === 'number') saveToStore.balance = data.balance;
        localStorage.setItem('jelta_casino_v3', JSON.stringify(saveToStore));
        CasinoApp.toast('Аккаунт загружен! Перезагружаем…', 'win');
        setTimeout(() => location.reload(), 650);
      } catch (_) {
        CasinoApp.toast('Ошибка загрузки аккаунта', 'error');
      }
    });
  }

  if (lbRefreshBtn) lbRefreshBtn.addEventListener('click', async () => {
    CasinoAudio.chip();
    if (hasPendingLocalSync) await syncNow();
    else await pullFromCloud();
    refreshLeaderboard();
  });
  document.querySelectorAll('.tab-btn[data-tab="leaderboard"]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (hasPendingLocalSync) await syncNow();
      else await pullFromCloud();
      refreshLeaderboard();
    });
  });

  // ==================== PROMO CODES (CREATE & REDEEM: EGGS, NFT, OR BOTH) ====================
  const promoRedeemInput = document.getElementById('promoRedeemInput');
  const promoRedeemBtn = document.getElementById('promoRedeemBtn');
  const promoCodeInput = document.getElementById('promoCodeInput');
  const promoGenBtn = document.getElementById('promoGenBtn');
  const promoEggsBlock = document.getElementById('promoEggsBlock');
  const promoNftBlock = document.getElementById('promoNftBlock');
  const promoEggsInput = document.getElementById('promoEggsInput');
  const promoMaxUsesInput = document.getElementById('promoMaxUsesInput');
  const promoRequire100Input = document.getElementById('promoRequire100Input');
  const promoNftPicker = document.getElementById('promoNftPicker');
  const promoFeePreview = document.getElementById('promoFeePreview');
  const promoCostPreview = document.getElementById('promoCostPreview');
  const promoCreateBtn = document.getElementById('promoCreateBtn');

  const DEVICE_PROMOS_KEY = 'jelta_device_promos_v1';
  function getDeviceRedeemedPromos() {
    try {
      const raw = localStorage.getItem(DEVICE_PROMOS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }
  function hasDeviceRedeemedPromo(code) {
    if (CasinoApp.isFounder && CasinoApp.isFounder()) return false;
    return Boolean(getDeviceRedeemedPromos()[code]);
  }
  function markDeviceRedeemedPromo(code) {
    try {
      const map = getDeviceRedeemedPromos();
      map[code] = Date.now();
      localStorage.setItem(DEVICE_PROMOS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  let selectedPromoNftUid = null;

  function calcPromoCost() {
    const st = CasinoApp.getState();
    const isFounder = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
    const eggsVal = Math.max(0, Math.floor(Number(promoEggsInput?.value) || 0));
    const nftItem = selectedPromoNftUid ? st.nfts.find(x => x.uid === selectedPromoNftUid) : null;
    const nftDef = nftItem ? window.CasinoNFTs?.getNftDef(nftItem.id) : null;
    const rawUses = promoMaxUsesInput && promoMaxUsesInput.value !== '' ? Math.floor(Number(promoMaxUsesInput.value)) : 1;
    let maxUses = Math.max(1, Math.min(100000, isNaN(rawUses) || rawUses < 1 ? 1 : rawUses));
    if (nftItem) maxUses = 1;

    const totalEggsBudget = eggsVal * maxUses;
    const totalWorth = totalEggsBudget + (nftDef ? nftDef.price : 0);
    const fee = isFounder ? 0 : (totalWorth > 0 ? Math.max(1, Math.ceil(totalWorth * 0.01)) : 0);
    const eggsToPay = totalEggsBudget + fee;
    return { eggsVal, nftItem, nftDef, maxUses, fee, eggsToPay };
  }

  function updatePromoCostUI() {
    const { fee, eggsToPay } = calcPromoCost();
    if (promoFeePreview) promoFeePreview.textContent = CasinoApp.formatNum(fee);
    if (promoCostPreview) promoCostPreview.textContent = CasinoApp.formatNum(eggsToPay);
  }

  function renderPromoNftPicker() {
    if (!promoNftPicker || !window.CasinoNFTs) return;
    const st = CasinoApp.getState();
    const items=st.nfts.filter(item=>{
      const def=CasinoNFTs.getNftDef(item.id);
      return def&&(!def.custom||(!item.soulbound&&CasinoApp.isFounder?.()));
    });
    if(!items.some(x=>x.uid===selectedPromoNftUid))selectedPromoNftUid=null;
    CasinoNFTs.renderStakePicker(promoNftPicker,items,new Set([selectedPromoNftUid]),()=>false,false,uid=>{
      CasinoAudio.chip();
      selectedPromoNftUid=uid===selectedPromoNftUid?null:uid;
      renderPromoNftPicker();
    },'У вас нет NFT яиц');
    updatePromoCostUI();
  }

  async function fetchAndRenderMyPromos() {
    const targets = [
      document.getElementById('mailMyPromosList'),
      document.getElementById('promoMyList')
    ].filter(Boolean);
    if (!targets.length || !isCloudConfigured()) return;
    targets.forEach(el => {
      if (!el.dataset.loaded) el.innerHTML = '<div class="activity-empty">Загрузка промокодов…</div>';
    });
    try {
      const res = await fetch(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' });
      const data = await res.json();
      const mine = [];
      if (res.ok && data && typeof data === 'object' && !data.error) {
        Object.entries(data).forEach(([code, p]) => {
          if (!p || typeof p !== 'object') return;
          if (Number(p.creatorShortId) !== shortId) return;
          mine.push({ code, ...p });
        });
      }
      mine.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));

      const html = mine.length === 0
        ? '<div class="activity-empty">Вы ещё не создавали промокоды.</div>'
        : mine.map(p => {
            const maxUses = (typeof p.maxUses === 'number' && p.maxUses >= 0) ? p.maxUses : 1;
            const rMap = (p.redeemedMap && typeof p.redeemedMap === 'object') ? p.redeemedMap : {};
            const rEntries = Object.entries(rMap);
            const used = Math.max(Number(p.usedCount) || 0, rEntries.length, p.redeemedBy ? 1 : 0);
            const isUnlimited = maxUses === 0;
            const isExhausted = !isUnlimited && used >= maxUses;
            const pct = isUnlimited ? 100 : Math.min(100, Math.round((used / Math.max(1, maxUses)) * 100));
            const countText = isUnlimited ? `${used} / ∞` : `${used} / ${maxUses}`;
            const statusCol = isExhausted ? '#a69f95' : '#4ade80';
            const statusLbl = isExhausted ? 'Исчерпан' : 'Активен';

            const parts = [];
            if (Number(p.eggs) > 0) parts.push(`+${CasinoApp.formatNum(p.eggs)} 🥚`);
            if (p.nftId) {
              const def = window.CasinoNFTs?.getNftDef(p.nftId);
              const ser = p.nftSerial ? ` #${p.nftSerial}` : '';
              parts.push(`NFT «${escapeHtml(def ? def.name : (p.nftName || p.nftId))}${ser}»`);
            }
            if (p.require100Games) parts.push('🔒 от 100 игр');

            const whoList = [];
            if (rEntries.length > 0) {
              rEntries.forEach(([sid, info]) => {
                const nk = (info && info.nick) ? info.nick : `Игрок ${sid}`;
                whoList.push(`${escapeHtml(nk)} #${escapeHtml(sid)}`);
              });
            } else if (p.redeemedBy) {
              whoList.push(`${escapeHtml(p.redeemedNick || `Игрок ${p.redeemedBy}`)} #${escapeHtml(String(p.redeemedBy))}`);
            }
            const whoHtml = whoList.length > 0
              ? `<div style="font-size:0.74rem;color:var(--text-muted);margin-top:6px;line-height:1.35">Активировали: ${whoList.slice(0, 10).join(', ')}${whoList.length > 10 ? ` и ещё ${whoList.length - 10}` : ''}</div>`
              : '<div style="font-size:0.74rem;color:var(--text-muted);margin-top:6px">Пока никто не активировал</div>';

            return `
              <div class="mail-item" style="flex-direction:column;align-items:stretch;gap:6px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                  <div style="display:flex;align-items:center;gap:8px">
                    <strong class="mono-gold" style="font-size:0.98rem;letter-spacing:0.04em">${escapeHtml(p.code)}</strong>
                    <button type="button" class="btn-mini copy-promo-btn" data-code="${escapeHtml(p.code)}" title="Скопировать код">📋</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <span class="meta-chip" style="color:${statusCol};border-color:${statusCol}55">Активаций: <strong>${countText}</strong> • ${statusLbl}</span>
                  </div>
                </div>
                <div style="font-size:0.82rem;color:var(--text-secondary)">Награда: <strong>${parts.join(' • ') || '—'}</strong></div>
                <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden">
                  <div style="height:100%;width:${pct}%;background:${isExhausted ? '#71717a' : 'linear-gradient(90deg,#f5c518,#4ade80)'};border-radius:999px"></div>
                </div>
                ${whoHtml}
              </div>
            `;
          }).join('');

      targets.forEach(el => {
        el.dataset.loaded = '1';
        el.innerHTML = html;
        el.querySelectorAll('.copy-promo-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const c = btn.dataset.code || '';
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(c).catch(() => {});
            }
            CasinoAudio.chip();
            CasinoApp.toast(`Промокод ${c} скопирован!`, 'info');
          });
        });
      });
    } catch (_) {
      targets.forEach(el => {
        el.innerHTML = '<div class="activity-empty">Не удалось загрузить список промокодов.</div>';
      });
    }
  }

  document.querySelectorAll('#promoSubtabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const sub = btn.dataset.psub;
      document.querySelectorAll('#promoSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#promoModal .mail-subpanel').forEach(p => p.classList.toggle('active', p.id === `promo-sub-${sub}`));
      if (sub === 'create') { renderPromoNftPicker(); updatePromoCostUI(); }
      if (sub === 'mine') fetchAndRenderMyPromos();
    });
  });

  if (promoEggsInput) promoEggsInput.addEventListener('input', updatePromoCostUI);
  if (promoMaxUsesInput) promoMaxUsesInput.addEventListener('input', updatePromoCostUI);

  if (promoGenBtn && promoCodeInput) {
    promoGenBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      promoCodeInput.value = 'JELTA' + Math.random().toString(36).slice(2, 6).toUpperCase();
    });
  }

  if (promoCreateBtn) {
    promoCreateBtn.addEventListener('click', async () => {
      if (promoCreateBtn.disabled) return;
      if (!checkTradeUnlock('Создание промокодов')) return;
      const code = (promoCodeInput?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (code.length < 3 || code.length > 16) {
        CasinoApp.toast('Код должен быть от 3 до 16 латинских букв/цифр', 'error');
        return;
      }
      const { eggsVal, nftItem, nftDef, maxUses, fee, eggsToPay } = calcPromoCost();
      if (eggsVal <= 0 && (!nftItem || !nftDef)) {
        CasinoApp.toast('Укажите золотые яйца и/или выберите NFT яйцо', 'error');
        return;
      }
      if (eggsToPay > 0 && CasinoApp.getBalance() < eggsToPay) {
        CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(eggsToPay)} с учётом комиссии 1%)`, 'error');
        return;
      }

      promoCreateBtn.disabled = true;
      try {
        const checkRes = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, { cache: 'no-store' });
        const existing = await checkRes.json();
        if (existing) {
          CasinoApp.toast('Такой промокод уже существует — выберите другое название', 'error');
          return;
        }

        if (eggsToPay > 0 && !CasinoApp.spend(eggsToPay)) return;
        if (fee > 0) addBankFee(fee);

        if (nftItem) {
          const st = CasinoApp.getState();
          st.nfts = st.nfts.filter(x => x.uid !== nftItem.uid);
          st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => u !== nftItem.uid);
          CasinoApp.saveState();
          window.CasinoNFTs?.refreshAll();
        }

        const require100Games = Boolean(promoRequire100Input && promoRequire100Input.checked);
        const promoObj = {
          code,
          eggs: eggsVal,
          nftId: nftDef ? nftDef.id : null,
          nftName: nftDef ? nftDef.name : null,
          nftBackdropId: nftItem?.backdropId || null,
          nftSerial: nftItem ? (Number(nftItem.serial) || null) : null,
          maxUses,
          usedCount: 0,
          require100Games,
          creatorShortId: shortId,
          createdAt: Date.now(),
          redeemedBy: null,
          redeemedNick: null
        };

        const outboxPromo = {
          txId: `promo_${code}`,
          kind: 'promo',
          code,
          eggs: eggsVal,
          maxUses,
          nftName: nftDef ? nftDef.name : null,
          redeemedBy: null,
          redeemedNick: null,
          t: Date.now()
        };

        await Promise.all([
          fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(promoObj)
          }),
          fetch(`${cleanBaseUrl()}/mail/${shortId}/outbox/promo_${encodeURIComponent(code)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(outboxPromo)
          })
        ]);

        livePromosByCode[code] = promoObj;
        cachedOutbox.unshift({ ...outboxPromo, ...promoObj });
        await syncNow();
        navigator.clipboard?.writeText(code).catch(() => {});
        CasinoAudio.winTier(35);
        CasinoApp.toast(`Промокод ${code} создан и скопирован!`, 'win');
        renderPromoNftPicker();
        updatePromoCostUI();
        refreshLeaderboard();
      } catch (_) {
        CasinoApp.toast('Ошибка создания промокода (проверьте Rules для ветки promos в Firebase)', 'error');
      } finally {
        promoCreateBtn.disabled = false;
      }
    });
  }

  if (promoRedeemBtn) {
    promoRedeemBtn.addEventListener('click', async () => {
      if (promoRedeemBtn.disabled) return;
      const code = (promoRedeemInput?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!code) {
        CasinoApp.toast('Введите промокод', 'error');
        return;
      }
      if (hasDeviceRedeemedPromo(code)) {
        CasinoApp.toast('Этот промокод уже был активирован на этом устройстве!', 'error');
        return;
      }
      promoRedeemBtn.disabled = true;
      try {
        const res = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, { cache: 'no-store' });
        const promo = await res.json();
        if (!promo) {
          CasinoApp.toast('Промокод не найден', 'error');
          return;
        }
        if (promo.require100Games && !checkTradeUnlock('Активация этого промокода')) {
          return;
        }
        if (promo.nftId && window.CasinoNFTs && window.CasinoNFTs.checkLimitedCapAsync) {
          const ownPromo = Number(promo.creatorShortId) === shortId ? 1 : 0;
          const capRes = await window.CasinoNFTs.checkLimitedCapAsync(promo.nftId, 1, ownPromo);
          if (!capRes.ok) return;
        }
        const maxUses = (typeof promo.maxUses === 'number' && promo.maxUses >= 1) ? promo.maxUses : 1;
        const redeemedMap = (promo.redeemedMap && typeof promo.redeemedMap === 'object') ? promo.redeemedMap : {};
        const usedCount = Math.max(Number(promo.usedCount) || 0, Object.keys(redeemedMap).length, promo.redeemedBy ? 1 : 0);

        if (redeemedMap[shortId] || promo.redeemedBy === shortId) {
          CasinoApp.toast('Вы уже активировали этот промокод!', 'error');
          return;
        }
        if (maxUses > 0 && usedCount >= maxUses) {
          CasinoApp.toast(maxUses === 1 ? 'Этот промокод уже был активирован' : 'Лимит активаций этого промокода исчерпан', 'error');
          return;
        }

        const redeemerNick = resolveDisplayNick(CasinoApp.getState().profile.nick, shortId);
        const nowT = Date.now();
        let ok = false;

        if (maxUses === 1) {
          const myClaimToken = `${shortId}_${nowT}_${Math.random().toString(36).slice(2, 7)}`;
          const redeemPatch = { redeemedBy: shortId, redeemedNick: redeemerNick, redeemedAt: nowT, usedCount: 1, claimToken: myClaimToken };
          const patchRes = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(redeemPatch)
          });
          if (patchRes.ok) {
            await new Promise(r => setTimeout(r, 140));
            const verRes = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, { cache: 'no-store' });
            const verPromo = await verRes.json().catch(() => null);
            ok = Boolean(verPromo && verPromo.claimToken === myClaimToken);
          }
          if (ok && promo.creatorShortId) {
            fetch(`${cleanBaseUrl()}/mail/${promo.creatorShortId}/outbox/promo_${encodeURIComponent(code)}.json`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(redeemPatch)
            }).catch(() => {});
          }
        } else {
          // Multi-use or Unlimited (maxUses === 0): atomic per-player entry in redeemedMap + rank verification
          const markRes = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}/redeemedMap/${encodeURIComponent(shortId)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nick: redeemerNick, at: nowT })
          });
          ok = markRes.ok;
          if (ok && maxUses > 0) {
            await new Promise(r => setTimeout(r, 140));
            const verMapRes = await fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}/redeemedMap.json`, { cache: 'no-store' });
            const verMap = await verMapRes.json().catch(() => null);
            if (verMap && typeof verMap === 'object') {
              const entries = Object.entries(verMap)
                .map(([k, v]) => ({ k, at: Number(v && v.at) || 0 }))
                .sort((a, b) => (a.at - b.at) || a.k.localeCompare(b.k));
              const myRank = entries.findIndex(e => String(e.k) === String(shortId));
              if (myRank === -1 || myRank >= maxUses) {
                fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}/redeemedMap/${encodeURIComponent(shortId)}.json`, {
                  method: 'DELETE'
                }).catch(() => {});
                ok = false;
              } else {
                fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ usedCount: Math.min(maxUses, entries.length), lastRedeemedAt: nowT })
                }).catch(() => {});
              }
            }
          } else if (ok) {
            fetch(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ usedCount: usedCount + 1, lastRedeemedAt: nowT })
            }).catch(() => {});
          }
        }

        if (!ok) {
          CasinoApp.toast('Не удалось активировать промокод — попробуйте ещё раз', 'error');
          return;
        }

        const parts = [];
        if (promo.eggs > 0) {
          CasinoApp.credit(promo.eggs, false);
          parts.push(`+${CasinoApp.formatNum(promo.eggs)} золотых яиц`);
        }
        if (promo.nftId) {
          const st = CasinoApp.getState();
          const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
            ? window.CasinoNFTs.createNftInstance(promo.nftId, promo.nftSerial || null, promo.nftBackdropId || null)
            : { uid: `${promo.nftId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id: promo.nftId, backdropId: promo.nftBackdropId || null, serial: Number(promo.nftSerial) || (1 + Math.floor(Math.random() * 10000)) };
          st.nfts.push(inst);
          CasinoApp.saveState();
          window.CasinoNFTs?.refreshAll();
          parts.push(`NFT «${promo.nftName || promo.nftId}»`);
          const def = window.CasinoNFTs?.getNftDef(promo.nftId);
          if (def) setTimeout(() => window.CasinoNFTs.openHoloInspector(def, inst.serial, inst.backdropId || null), 350);
        }

        markDeviceRedeemedPromo(code);
        await syncNow();
        refreshLeaderboard();
        CasinoAudio.winTier(25);
        CasinoApp.burstCrystals(35);
        CasinoApp.toast(`Промокод ${code} активирован: ${parts.join(' и ')}!`, 'win');
        if (promoRedeemInput) promoRedeemInput.value = '';
      } catch (_) {
        CasinoApp.toast('Ошибка активации промокода', 'error');
      } finally {
        promoRedeemBtn.disabled = false;
      }
    });
  }

  async function isNickTaken(desiredNick) {
    const norm = String(desiredNick || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (!norm) return false;
    if (!isCloudConfigured()) return false;
    try {
      const res = await fetch(`${cleanBaseUrl()}/leaderboard.json`, { cache: 'no-store' });
      const data = await res.json();
      if (!data) return false;
      return Object.values(data).some(p => {
        if (!p || Number(p.shortId) === Number(shortId)) return false;
        const pNorm = String(p.nick || '').trim().replace(/\s+/g, ' ').toLowerCase();
        return pNorm === norm;
      });
    } catch (_) {
      return false;
    }
  }

  // ==================== GLOBAL MINI-CHAT ====================
  const chatMessagesEl = document.getElementById('chatMessagesList');
  const chatInput = document.getElementById('chatMsgInput');
  const chatSendBtn = document.getElementById('chatSendBtn');
  const chatUnreadBadge = document.getElementById('chatUnreadBadge');
  const LAST_SEEN_CHAT_KEY = 'jelta_last_seen_chat_v1';
  let lastSeenChatT = Number(localStorage.getItem(LAST_SEEN_CHAT_KEY)) || 0;
  let lastChatSendT = 0;

  // Previous game modules still call this hook. The live feed is retired.
  async function postFeed() {}

  let chatRows = new Map();
  let chatTimeFormat;
  let chatRequest = 0;
  let appliedChatRequest = 0;

  async function fetchChat(markRead = false) {
    if (!isCloudConfigured()) return;
    try {
      const chatModalCheck = document.getElementById('chatModal');
      const isChatOpenNow = Boolean(chatModalCheck && !chatModalCheck.classList.contains('hidden'));
      const chatLimit = (markRead || isChatOpenNow) ? 40 : 8;
      const request = ++chatRequest;
      const res = await fetch(`${cleanBaseUrl()}/chat.json?orderBy=%22$key%22&limitToLast=${chatLimit}`, { cache: 'no-store' });
      const data = await res.json();
      if (request < appliedChatRequest || !res.ok || (data && typeof data.error === 'string')) return;
      appliedChatRequest = request;
      const msgs = data
        ? Object.entries(data)
            .filter(([, x]) => x && typeof x === 'object' && x.text && !x.deleted)
            .map(([k, x]) => ({ ...x, _key: k }))
            .sort((a, b) => (a.t || 0) - (b.t || 0))
        : [];
      const recent = msgs.slice(-45);

      const st = CasinoApp.getState();
      const cloudChatT = Number(st && st.lastSeenChatT) || 0;
      if (cloudChatT > lastSeenChatT) {
        lastSeenChatT = cloudChatT;
        localStorage.setItem(LAST_SEEN_CHAT_KEY, String(lastSeenChatT));
      }

      const chatModal = document.getElementById('chatModal');
      const isOpen = chatModal && !chatModal.classList.contains('hidden');
      if (isOpen && chatLimit === 8) return fetchChat(true);
      if (isOpen) {
        const latestT = recent.length > 0 ? (recent[recent.length - 1].t || lastSeenChatT) : lastSeenChatT;
        if (latestT > lastSeenChatT) {
          lastSeenChatT = latestT;
          localStorage.setItem(LAST_SEEN_CHAT_KEY, String(lastSeenChatT));
        }
        if ((Number(st && st.lastSeenChatT) || 0) < lastSeenChatT) {
          st.lastSeenChatT = lastSeenChatT;
          CasinoApp.saveState();
        }
        if (chatUnreadBadge) chatUnreadBadge.classList.add('hidden');
      } else if (chatUnreadBadge) {
        const unread = recent.filter(m => (m.t || 0) > lastSeenChatT && m.senderId !== playerId).length;
        chatUnreadBadge.textContent = String(Math.min(99, unread));
        chatUnreadBadge.classList.toggle('hidden', unread <= 0);
      }

      if (isOpen && chatMessagesEl) {
        if (recent.length === 0) {
          if (chatMessagesEl.firstElementChild?.classList.contains('chat-empty')) return;
          chatRows.clear();
          chatMessagesEl.innerHTML = '<div class="activity-empty chat-empty">Чат пока пуст. Напишите первое сообщение!</div>';
        } else {
          const pending = new Set(recent.map(m => Number(m.shortId)));
          const authors = new Map();
          for (const player of cachedPlayers) {
            if (!player) continue;
            const id = Number(player.shortId);
            if (pending.delete(id)) authors.set(id, player);
            if (!pending.size) break;
          }
          const canModerate = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
          const myOwnerHash = computeOwnerHash(playerId);
          chatTimeFormat ??= new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
          const nextRows = new Map();
          for (const m of recent) {
            const isMine = (m.senderHash && m.senderHash === myOwnerHash)
              || (m.senderId && m.senderId === playerId)
              || (Number(m.shortId) > 0 && Number(m.shortId) === Number(shortId));
            const chatOwner = authors.get(Number(m.shortId));
            const chatAvId = chatOwner ? resolveValidAvatarId(m.avatarId || 'count', chatOwner.ownedNfts,chatOwner.studioAvatars) : (m.avatarId || 'count');
            const color = (Number(m.shortId) === Number(shortId)
              ? st.profile.nickColor || m.nickColor : m.nickColor || chatOwner?.nickColor) || '';
            const founder = Number(m.shortId) === FOUNDER_SHORT_ID;
            const signature = JSON.stringify([m, chatAvId, color, founder, !!isMine, canModerate]);
            const previous = chatRows.get(m._key);
            if (previous?.signature === signature && previous.renderer === window.CasinoNFTs) {
              nextRows.set(m._key, previous);
              continue;
            }
            const dt = chatTimeFormat.format(new Date(m.t || Date.now()));
            const avHtml = window.CasinoNFTs?.renderAvatarSVG ? window.CasinoNFTs.renderAvatarSVG(chatAvId, 26) : '🥚';
            const chatPinnedIds = Array.isArray(m.pinnedNftIds)
              ? m.pinnedNftIds.slice(0, 3)
              : (m.pinnedNftId ? [m.pinnedNftId] : []);
            const nftHtml = chatPinnedIds.map(nid => {
              const nftDef = window.CasinoNFTs?.getNftDef(nid);
              return nftDef ? `<span class="pinned-nft-mini" title="${nftDef.name}">${window.CasinoNFTs.renderNftSVG(nftDef, 16)}</span>` : '';
            }).join('');
            const canDeleteThis = canModerate || isMine;
            const delBtnHtml = canDeleteThis ? `<button type="button" class="chat-del-btn" data-chat-key="${escapeHtml(m._key || m.id || '')}" title="Удалить сообщение для всех">✕</button>` : '';
            const template = document.createElement('template');
            template.innerHTML = `
              <div class="chat-msg ${isMine ? 'mine' : ''}">
                <div class="chat-msg-av clickable-player-avatar" data-profile-sid="${m.shortId || 0}" title="Открыть профиль игрока">${avHtml}</div>
                <div class="chat-msg-body">
                  <div class="chat-msg-head">
                    <strong>${window.CasinoNFTs?.renderColoredNickHTML?.(m.nick || 'Игрок', color, founder) ?? escapeHtml(m.nick || 'Игрок')}</strong>
                    <span class="lb-sid">#${m.shortId || '000'}</span>
                    ${nftHtml}
                    <small>${dt}</small>
                    ${delBtnHtml}
                  </div>
                  <div class="chat-msg-text">${escapeHtml(m.text || '')}</div>
                </div>
              </div>
            `;
            const node = template.content.firstElementChild;
            nextRows.set(m._key, { node, signature, renderer: window.CasinoNFTs });
            const btn = node.querySelector('.chat-del-btn');
            btn?.addEventListener('click', async () => {
              const key = btn.dataset.chatKey;
              if (!key) return;
              btn.disabled = true;
              try {
                const result = await fetch(`${cleanBaseUrl()}/chat/${encodeURIComponent(key)}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ deleted: true, text: '—' })
                });
                if (!result.ok) throw new Error("Chat delete failed");
                CasinoAudio.chip();
                await fetchChat(true);
              } catch (_) {
                // Allow retry after a failed request.
              } finally {
                btn.disabled = false;
              }
            });
          }
          if (nextRows.size === chatRows.size &&
              recent.every(m => nextRows.get(m._key) === chatRows.get(m._key))) {
            if (markRead) chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
            return;
          }
          const wasAtBottom = markRead || chatMessagesEl.scrollHeight - chatMessagesEl.scrollTop - chatMessagesEl.clientHeight < 60;
          // Keep unchanged messages mounted so their avatars and controls survive polling.
          if (!chatRows.size) chatMessagesEl.replaceChildren();
          for (const [key, row] of chatRows) {
            if (nextRows.get(key) !== row) row.node.remove();
          }
          let cursor = chatMessagesEl.firstElementChild;
          for (const { node } of nextRows.values()) {
            if (node !== cursor) chatMessagesEl.insertBefore(node, cursor);
            else cursor = cursor.nextElementSibling;
          }
          chatRows = nextRows;
          if (wasAtBottom) {
            chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
          }
        }
      }
    } catch (_) {}
  }

  async function sendChatMessage() {
    if (!chatInput || !isCloudConfigured()) return;
    const text = [...chatInput.value.trim()].slice(0, 160).join('');
    if (!text) return;
    const now = Date.now();
    const isFounder = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
    if (!isFounder && now - lastChatSendT < 10000) {
      const leftSec = Math.ceil((10000 - (now - lastChatSendT)) / 1000);
      CasinoApp.toast(`Не так быстро! Подождите ${leftSec} сек.`, 'error');
      return;
    }
    lastChatSendT = now;
    const st = CasinoApp.getState();
    const myNick = resolveDisplayNick(st.profile.nick, shortId);
    const pinnedNftIds = (st.profile.pinnedNfts || [])
      .map(uid => st.nfts.find(x => x.uid === uid)?.id)
      .filter(Boolean)
      .slice(0, 3);
    const pinnedNftId = pinnedNftIds[0] || null;
    const msgId = `m_${now}_${Math.random().toString(36).slice(2, 6)}`;
    chatInput.value = '';
    try {
      await fetch(`${cleanBaseUrl()}/chat/${msgId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: msgId,
          senderHash: computeOwnerHash(playerId),
          shortId,
          nick: myNick,
          nickColor: st.profile.nickColor || '',
          avatarId: st.profile.avatarId || 'count',
          pinnedNftId,
          pinnedNftIds,
          text,
          t: now
        })
      });
      CasinoAudio.chip();
      await fetchChat(true);
    } catch (_) {
      CasinoApp.toast('Ошибка отправки сообщения (проверьте Rules для chat)', 'error');
    }
  }

  if (chatSendBtn) chatSendBtn.addEventListener('click', sendChatMessage);
  if (chatInput) {
    chatInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });
  }

  async function applyInstantLeaderboardDelta(toShortId, addEggs = 0, addNfts = []) {
    if (!isCloudConfigured() || !toShortId) return;
    try {
      const url = `${cleanBaseUrl()}/leaderboard/${encodeURIComponent(toShortId)}.json`;
      const res = await fetch(url, { cache: 'no-store' });
      const cur = res.ok ? await res.json() : null;
      if (!cur || typeof cur !== 'object') return;
      const nextBal = Math.max(0, (Number(cur.balance) || 0) + Math.max(0, Math.round(Number(addEggs) || 0)));
      let owned = [];
      if (Array.isArray(cur.ownedNfts)) owned = cur.ownedNfts.slice();
      else if (cur.ownedNfts && typeof cur.ownedNfts === 'object') {
        owned = cur.ownedNfts.id ? [cur.ownedNfts] : Object.values(cur.ownedNfts);
      }
      (Array.isArray(addNfts) ? addNfts : []).forEach(n => {
        if (!n || !n.id) return;
        const ser = Number(n.serial) || 0;
        const existingIdx = ser > 0 ? owned.findIndex(x => x && x.id === n.id && Number(x.serial) === ser) : -1;
        if (existingIdx >= 0) {
          if (n.backdropId && !owned[existingIdx].backdropId) owned[existingIdx].backdropId = n.backdropId;
        } else {
          const rec = { id: n.id, serial: ser };
          if (n.backdropId) rec.backdropId = n.backdropId;
          owned.push(rec);
        }
      });
      const nextNftWorth = window.CasinoNFTs?.getNftDef
        ? calcPlayerNftWorth({ ownedNfts: owned })
        : Math.max(0, Number(cur.nftWorth) || 0);
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          balance: nextBal,
          peakBalance: Math.max(Number(cur.peakBalance) || 0, nextBal),
          nftWorth: nextNftWorth,
          nftsCount: owned.length,
          ownedNfts: owned
        })
      });
    } catch (_) {}
  }

  // ==================== TAMPER-PROOF SERVER CLOCK (ANTI TIME-TRAVEL) ====================
  let serverAnchorMs = null;
  let perfAnchorMs = 0;

  async function syncServerClock() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch(`${window.location.origin}/?ts=${Date.now()}`, { method: 'HEAD', cache: 'no-store' });
      const dateHdr = res.headers.get('date');
      if (dateHdr) {
        const parsed = Date.parse(dateHdr);
        if (Number.isFinite(parsed) && parsed > 1700000000000) {
          serverAnchorMs = parsed;
          perfAnchorMs = performance.now();
        }
      }
    } catch (_) {}
  }

  function serverNow() {
    if (serverAnchorMs !== null) {
      return Math.floor(serverAnchorMs + Math.max(0, performance.now() - perfAnchorMs));
    }
    return Date.now();
  }

  syncServerClock();
  setInterval(syncServerClock, 5 * 60 * 1000);

  // ==================== PUBLIC PLAYER PROFILE MODAL (CLICK ANY AVATAR) ====================
  const pubProfModalEl = document.getElementById('publicProfileModal');
  const pubProfHeroEl = document.getElementById('pubProfHero');
  const pubProfNftCountEl = document.getElementById('pubProfNftCount');
  const pubProfNftGridEl = document.getElementById('pubProfNftGrid');
  const pubProfRecordsGridEl = document.getElementById('pubProfRecordsGrid');
  const pubProfGamesListEl = document.getElementById('pubProfGamesList');
  const pubProfPanelNfts = document.getElementById('pubProfPanelNfts');
  const pubProfPanelStats = document.getElementById('pubProfPanelStats');
  const pubProfTabsEl = document.getElementById('pubProfTabs');

  pubProfTabsEl?.querySelectorAll('[data-pubtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const tab = btn.dataset.pubtab;
      pubProfTabsEl.querySelectorAll('[data-pubtab]').forEach(b => b.classList.toggle('active', b === btn));
      pubProfPanelNfts?.classList.toggle('hidden', tab !== 'nfts');
      pubProfPanelStats?.classList.toggle('hidden', tab !== 'stats');
    });
  });

  document.querySelector('[data-close="profileModal"]').addEventListener('click', () => openPublicPlayerProfile(shortId));
  let profileRequest = 0;
  function showProfilePins(container, prof, owned) {
    const pins = Array.isArray(prof.profilePins) ? prof.profilePins :
      (Array.isArray(prof.pinnedIds) ? prof.pinnedIds.map(id=>({id})) : []);
    const used = new Set();
    for (const pin of pins.slice(0,6)) {
      const item = owned.find(x => x.id === pin?.id && !used.has(x) &&
        (pin.serial == null || Number(pin.serial) === (Number(x.serial)||0)));
      const def = item && window.CasinoNFTs?.getNftDef(item.id);
      if (!def) continue;
      used.add(item);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'profile-float';
      btn.setAttribute('aria-label',def.name+' #'+(Number(item.serial)||0));
      btn.innerHTML = CasinoNFTs.renderNftSVG(def,44);
      btn.onclick = () => CasinoNFTs.openHoloInspector(def,Number(item.serial)||0,item.backdropId||null);
      container.append(btn);
    }
  }
  const profileEdit = document.getElementById('pubProfSettingsBtn');
  profileEdit.onclick = () => {
    CasinoAudio.chip();
    CasinoApp.closeModal('publicProfileModal');
    CasinoApp.openModal('profileModal');
    window.CasinoNFTs?.refreshProfileModal();
    document.querySelector('#profileModal .modal-box').scrollTop = 0;

  };

  async function openPublicPlayerProfile(targetSid) {
    const sid = Number(targetSid) || 0;
    if (!sid || !pubProfModalEl) return;
    const request = ++profileRequest;

    // Close Leaderboard / other modals so Public Profile opens INSTEAD of behind them (and cuts GPU/DOM load)
    document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m => {
      if (m.id && m.id !== 'publicProfileModal') CasinoApp.closeModal(m.id);
    });

    // Reset to NFTs tab
    pubProfTabsEl?.querySelectorAll('[data-pubtab]').forEach(b => b.classList.toggle('active', b.dataset.pubtab === 'nfts'));
    pubProfPanelNfts?.classList.remove('hidden');
    pubProfPanelStats?.classList.add('hidden');

    const isMe = Number(shortId) === sid;
    profileEdit.hidden = !isMe;
    pubProfModalEl.querySelector('.modal-box').scrollTop = 0;
    pubProfModalEl.querySelector('h2').textContent = isMe ? 'Мой профиль' : 'Профиль';
    let p = cachedPlayers.find(x => Number(x.shortId) === sid) || null;

    if (isMe) {
      const st = CasinoApp.getState();
      p = {
        ...(p || {}),
        shortId: sid,
        nick: resolveDisplayNick(st.profile.nick, sid),
        nickColor: st.profile.nickColor || '',
        bio: String(st.profile.bio || '').trim().slice(0, 120),
        avatarId: st.profile.avatarId || 'count',
        ...localAssets(st),
        gamesPlayed: st.gamesPlayed || 0,
        clicks: st.clicks || 0,
        flappyBest: Math.max(0, Math.round(Number(st.flappyBest) || 0)),
        towerBest: Math.max(0, Math.round(Number(st.towerBest) || 0)),
        panflipBest: Math.max(0, Math.round(Number(st.panflipBest) || 0)),

      };
    }

    const renderProfileData = (prof) => {
      if (request !== profileRequest) return;
      if (!prof) {
        if (pubProfHeroEl) pubProfHeroEl.innerHTML = '<div class="subtle-hint">Профиль игрока не найден.</div>';
        return;
      }
      splitStudioItems(prof);
      const owned = Array.isArray(prof.ownedNfts)
        ? prof.ownedNfts.filter(x => x && x.id)
        : (prof.ownedNfts && typeof prof.ownedNfts === 'object' ? Object.values(prof.ownedNfts).filter(x => x && x.id) : []);
      const validAvId = resolveValidAvatarId(prof.avatarId || 'count', owned,prof.studioAvatars);
      const badges=prof.studioAvatars.map(a=>{
        const def=window.CasinoNFTs?.getNftDef(a.id);
        if(!def)return '';
        const key='nft:'+a.id+(a.backdropId?':'+a.backdropId:'');
        return `<span>${window.CasinoNFTs.renderAvatarSVG(key,28)}${escapeHtml(def.name)}${Number(a.serial)>0?' #'+Number(a.serial):''}</span>`;
      }).join('');
      const avHtml = window.CasinoNFTs?.renderAvatarSVG
        ? window.CasinoNFTs.renderAvatarSVG(validAvId, 96)
        : '🥚';
      const { bal, nftWorth, netWorth } = playerCapital(prof);
      const dispNick = resolveDisplayNick(prof.nick, sid);

      const bioText = String(prof.bio || '').trim().slice(0, 120);
      const bioHtml = bioText
        ? `<div class="pub-prof-bio">${escapeHtml(bioText)}</div>`
        : (isMe ? '<div class="pub-prof-bio empty">Добавьте пару слов о себе</div>' : '');

      if (pubProfHeroEl) {
        pubProfHeroEl.innerHTML = `
          <div class="profile-display">
            <div class="pub-prof-avatar">${avHtml}</div>
            <div class="profile-floats"></div>
          </div>
          <div class="pub-prof-identity">
            <div class="pub-prof-nick-row">
              <span class="pub-prof-nick" id="pubProfNick">${formatColoredNick(dispNick, sid, prof.nickColor)}</span>
              <span class="pub-prof-sid">#${sid}</span>
            </div>
            ${bioHtml}
            <div class="pub-prof-kpis">
              <div class="pub-prof-kpi"><div class="pub-prof-kpi-lbl">Капитал</div><div class="pub-prof-kpi-val" style="color:#fde047">${CasinoApp.formatNum(netWorth)} 🥚</div></div>
              <div class="pub-prof-kpi"><div class="pub-prof-kpi-lbl">Сыграно игр</div><div class="pub-prof-kpi-val">${CasinoApp.formatNum(Number(prof.gamesPlayed) || 0)}</div></div>
            </div>
            ${badges?'<div class="studio-badges" aria-label="Эксклюзивные аватарки">'+badges+'</div>':''}
          </div>
        `;
        window.CasinoNFTs?.applyProfileColor(pubProfHeroEl,prof.profileColor);
        showProfilePins(pubProfHeroEl.querySelector('.profile-floats'),prof,owned);
      }

      // Tab 1: Player's NFT Inventory (paginated by 24 for smooth 60fps rendering)
      if (pubProfNftCountEl) pubProfNftCountEl.textContent = String(owned.length);
      if (pubProfNftGridEl) {
        pubProfNftGridEl.innerHTML = '';
        if (owned.length === 0) {
          pubProfNftGridEl.innerHTML = '<div class="activity-empty" style="grid-column:1/-1">У игрока пока нет NFT яиц.</div>';
        } else {
          let cursor = 0;
          const PAGE = 24;
          const appendNfts = () => {
            const oldMore = pubProfNftGridEl.querySelector('.inv-load-more-wrap');
            if (oldMore) oldMore.remove();
            const frag = document.createDocumentFragment();
            const end = Math.min(cursor + PAGE, owned.length);
            for (let i = cursor; i < end; i++) {
              const it = owned[i];
              const def = window.CasinoNFTs?.getNftDef?.(it.id);
              if (!def) continue;
              const card = document.createElement('button');
              card.type = 'button';
              card.className = 'pub-prof-nft-card';
              if (!it.backdropId && /^#[0-9a-f]{6}$/i.test(def.c1)) card.style.setProperty('--egg-tint', def.c1);
              if (it.backdropId && window.CasinoNftBackdrops) {
                window.CasinoNftBackdrops.applyBackdropToElement(card, it.backdropId);
              }
              card.innerHTML = `
                <span class="pub-prof-nft-ser">#${Number(it.serial) || 0}</span>
                ${window.CasinoNFTs.renderNftSVG(def, 88)}
                <div class="pub-prof-nft-name">${escapeHtml(def.name)}</div>
              `;
              card.addEventListener('click', () => {
                CasinoAudio.chip();
                if (window.CasinoNFTs?.openHoloInspector) {
                  window.CasinoNFTs.openHoloInspector(def, Number(it.serial) || 0, it.backdropId || null);
                }
              });
              frag.appendChild(card);
            }
            cursor = end;
            if (cursor < owned.length) {
              const rem = owned.length - cursor;
              const wrap = document.createElement('div');
              wrap.className = 'inv-load-more-wrap';
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'btn-secondary btn-sm';
              btn.textContent = `Показать ещё (${Math.min(PAGE, rem)} из ${rem})`;
              btn.addEventListener('click', () => { CasinoAudio.chip(); appendNfts(); });
              wrap.appendChild(btn);
              frag.appendChild(wrap);
            }
            pubProfNftGridEl.appendChild(frag);
          };
          appendNfts();
        }
      }

      // Tab 2: Farm Records only
      if (pubProfRecordsGridEl) {
        pubProfRecordsGridEl.innerHTML = `
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🐤</div><div class="pub-prof-rec-lbl">Флэппи</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.flappyBest) || 0)} труб</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🍳</div><div class="pub-prof-rec-lbl">Башня</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.towerBest) || 0)} эт.</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🥞</div><div class="pub-prof-rec-lbl">Омлет</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.panflipBest) || 0)} бр.</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">👆</div><div class="pub-prof-rec-lbl">Кликер</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.clicks) || 0)}</div></div>
        `;
      }
    };

    if (p) {
      renderProfileData(p);
      CasinoApp.openModal('publicProfileModal');
    } else {
      if (pubProfNftCountEl) pubProfNftCountEl.textContent = '0';
      if (pubProfHeroEl) pubProfHeroEl.innerHTML = '<div class="subtle-hint">Загрузка профиля…</div>';
      if (pubProfNftGridEl) pubProfNftGridEl.innerHTML = '';
      if (pubProfRecordsGridEl) pubProfRecordsGridEl.innerHTML = '';
      CasinoApp.openModal('publicProfileModal');
      try {
        const res = await fetch(`${cleanBaseUrl()}/leaderboard/${encodeURIComponent(sid)}.json`, { cache: 'no-store' });
        const fresh = res.ok ? await res.json().catch(() => null) : null;
        renderProfileData(fresh && typeof fresh === 'object' && !fresh.error ? fresh : null);
      } catch (_) {
        renderProfileData(null);
      }
    }
  }

  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-profile-sid]');
    if (!target) return;
    const sid = Number(target.dataset.profileSid) || 0;
    if (sid > 0) {
      e.stopPropagation();
      CasinoAudio.chip();
      openPublicPlayerProfile(sid);
    }
  });

  function notifyGameEvent(kind,sid,id){
    const initData=window.Telegram?.WebApp?.initData;
    if(!tgId||!initData)return;
    fetch('https://jelta.makarminkov2010.workers.dev/api/game-event',{
      method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,
      body:JSON.stringify({kind,sid:Number(sid),id,initData})
    }).catch(()=>{});
  }
  window.CasinoCloud = {
    notifyGameEvent,
    openPlayerProfile: openPublicPlayerProfile,
    now: serverNow,
    isTimeSynced: () => serverAnchorMs !== null,
    getFarmBanUntil: () => FARM_BANNED_MAP[shortId] || 0,
    revealAdminBtn: () => {
      const btn = document.getElementById('adminOpenBtn');
      if (btn && CasinoApp.isFounder && CasinoApp.isFounder()) btn.classList.remove('hidden');
    },
    getBaseUrl: () => cleanBaseUrl(),
    getPlayerId: () => playerId,
    getShortId: () => shortId,
    getLeaderboardPlayers: () => cachedPlayers,
    refreshStudioArt:()=>{
      if(!cachedPlayers.length)return;
      for(const p of cachedPlayers){
        if(!String(p.avatarId).startsWith('nft:custom_'))continue;
        p.avatarHtml=window.CasinoNFTs.renderAvatarSVG(resolveValidAvatarId(p.avatarId,p.ownedNfts,p.studioAvatars),34);
      }
      renderLeaderboardRows(cachedPlayers,lbPage);
    },
    getAllSerialPlayers: () => (allPlayersForSerials.length ? allPlayersForSerials : cachedPlayers),
    applyInstantLeaderboardDelta,
    sync: scheduleCloudSync,
    syncNow,
    isNickTaken,
    pull: pullFromCloud,
    refresh: refreshLeaderboard,
    addBankFee,
    postFeed,
    openMail: () => { renderMailLists(); if(document.querySelector("#mailSubtabs .active")?.dataset.msub==="send") renderTransferNftPicker(); fetchMail(true); },
    openLeaderboard: async () => {
      if (hasPendingLocalSync) await syncNow();
      else await pullFromCloud();
      refreshLeaderboard();
    },
    openBank: () => { syncBankFromCloud(); renderBankUI(); },
    openPromo: () => { renderPromoNftPicker(); updatePromoCostUI(); },
    openChat: () => { fetchChat(true); }
  };

  buildVaultDials();
  renderBankUI();
  syncBankFromCloud();
  CasinoApp.onHistoryChange((hist, isRemote) => {
    if (!isRemote) scheduleCloudSync();
  });

  async function applyAccountRollbacks() {
    if (BANNED_SHORT_IDS.has(shortId)) {
      try {
        await Promise.all([
          fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: playerId, nick: 'DELETED', balance: 0, revoked: true, banned: true, deletedAt: Date.now() })
          }),
          fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hidden: true, balance: 0, peakBalance: 0, nftWorth: 0, nftsCount: 0, ownedNfts: [] })
          })
        ]);
      } catch (_) {}
      localStorage.removeItem(ID_KEY);
      localStorage.removeItem(SHORT_ID_KEY);
      localStorage.removeItem(CREATED_AT_KEY);
      localStorage.removeItem('jelta_casino_v3');
      localStorage.removeItem(CLAIMED_MAIL_KEY);
      localStorage.removeItem(SEEN_MAIL_KEY);
      CasinoApp.toast('Твинк-аккаунт удалён за нарушение правил', 'error');
      setTimeout(() => location.reload(), 900);
      return;
    }
    const st = CasinoApp.getState();
    if (!st.rollbacksDone || typeof st.rollbacksDone !== 'object') st.rollbacksDone = {};
    if (!st.rollbacksDone.wood_egg_reset_20261210) {
      st.woodEggClicks = 0;
      st.rollbacksDone.wood_egg_reset_20261210 = Date.now();
      CasinoApp.saveState();
      await syncNow();
    }
    if (shortId === 335 && !st.rollbacksDone.sanchez_alt_20261206) {
      const nyLimitedIds = new Set(['ny_blizzard', 'ny_frozen_gem', 'ny_gudetama']);
      const removedUids = new Set();
      st.nfts = (st.nfts || []).filter(item => {
        if (item && nyLimitedIds.has(item.id)) {
          if (item.uid) removedUids.add(item.uid);
          return false;
        }
        return true;
      });
      if (st.profile) {
        st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removedUids.has(u));
        if (typeof st.profile.avatarId === 'string' && /^nft:ny_(blizzard|frozen_gem|gudetama)$/.test(st.profile.avatarId)) {
          st.profile.avatarId = 'classic';
        }
      }
      st.balance = 0;
      st.peakBalance = 0;
      if (Array.isArray(st.deposits)) {
        st.deposits = st.deposits.filter(d => !d || !nyLimitedIds.has(d.nftId));
      }
      st.rollbacksDone.sanchez_alt_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('Выполнен откат активов, полученных с твинк-аккаунтов', 'info');
    }
    if (shortId === 335 && !st.rollbacksDone.sanchez_alt335_v2_20261206) {
      const removedUids = new Set();
      st.nfts = (st.nfts || []).filter(item => {
        if (item && item.id === 'ny_frozen_gem' && (Number(item.serial) === 13 || Number(item.serial) === 47)) {
          if (item.uid) removedUids.add(item.uid);
          return false;
        }
        return true;
      });
      if (st.profile) {
        st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removedUids.has(u));
      }
      st.balance = Math.max(0, (Number(st.balance) || 0) - 100);
      st.rollbacksDone.sanchez_alt335_v2_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('Изъяты NFT, перелитые с твинка #546', 'info');
    }
    if (shortId === 546 && !st.rollbacksDone.sanchez_alt546_20261206) {
      st.balance = 0;
      st.peakBalance = 0;
      st.nfts = [];
      st.deposits = [];
      st.flappyBest = 0;
      st.rollbacksDone.sanchez_alt546_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('Твинк-аккаунт #546 обнулён', 'info');
    }
    if (shortId === 494 && !st.rollbacksDone.kw1kx_bot_v3_20261206) {
      const removedUids = new Set();
      st.nfts = (st.nfts || []).filter(item => {
        if (!item) return false;
        const keepPreBot = (item.id === 'phoenix_heart' && Number(item.serial) === 4592);
        if (!keepPreBot) {
          if (item.uid) removedUids.add(item.uid);
          return false;
        }
        return true;
      });
      if (st.profile) {
        st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removedUids.has(u));
      }
      if (st.limitedBought && typeof st.limitedBought === 'object') {
        st.limitedBought.ny_frozen_gem = 0;
        st.limitedBought.ny_blizzard = 0;
      }
      st.towerBest = 0;
      st.flappyBest = 0;
      st.towerTotalEarned = 0;
      st.balance = 0;
      st.deposits = [];
      st.rollbacksDone.kw1kx_bot_20261206 = Date.now();
      st.rollbacksDone.kw1kx_bot_v2_20261206 = Date.now();
      st.rollbacksDone.kw1kx_bot_v3_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('Выполнен откат яиц, NFT и рекордов, полученных с помощью бота', 'info');
    }
    if (shortId === 718 && !st.rollbacksDone.apple_restore_20261206) {
      if (!st.profile) st.profile = { nick: 'Apple_iiii', avatarId: 'count', pinnedNfts: [] };
      st.profile.nick = 'Apple_iiii';
      st.balance = Math.max(Number(st.balance) || 0, 73289);
      st.peakBalance = Math.max(Number(st.peakBalance) || 0, 73289);
      st.gamesPlayed = Math.max(Number(st.gamesPlayed) || 0, 1721);
      st.clicks = Math.max(Number(st.clicks) || 0, 20231);
      st.flappyBest = Math.max(Number(st.flappyBest) || 0, 41);
      st.towerBest = Math.max(Number(st.towerBest) || 0, 19);
      st.panflipBest = Math.max(Number(st.panflipBest) || 0, 13);
      st.rollbacksDone.apple_restore_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('✅ Аккаунт Apple_iiii (#718) полностью восстановлен!', 'win');
    }
    if (shortId === 716 && !st.rollbacksDone.founder_rm_synth4082_20261211) {
      const remUids = new Set();
      let removedOne = false;
      st.nfts = (st.nfts || []).filter(item => {
        if (!removedOne && item && item.id === 'craft_synthwave' && Number(item.serial) === 4082) {
          removedOne = true;
          if (item.uid) remUids.add(item.uid);
          return false;
        }
        return true;
      });
      if (st.profile) st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !remUids.has(u));
      st.rollbacksDone.founder_rm_synth4082_20261211 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
    }
    if (shortId === 716 && !st.rollbacksDone.founder_restore_20261206) {
      if (!st.profile) st.profile = { nick: 'желток фаундер', avatarId: 'count', pinnedNfts: [] };
      st.profile.nick = 'желток фаундер';
      st.balance = Math.max(Number(st.balance) || 0, 5000000);
      st.peakBalance = Math.max(Number(st.peakBalance) || 0, 5200000);
      st.gamesPlayed = Math.max(Number(st.gamesPlayed) || 0, 4307);
      st.clicks = Math.max(Number(st.clicks) || 0, 307567);
      st.flappyBest = Math.max(Number(st.flappyBest) || 0, 92);
      st.towerBest = Math.max(Number(st.towerBest) || 0, 25);
      st.panflipBest = Math.max(Number(st.panflipBest) || 0, 13);
      if (!Array.isArray(st.nfts)) st.nfts = [];
      const needNfts = [
        { id: 'ny_blizzard', serial: 33 },
        { id: 'ny_blizzard', serial: 44 },
        { id: 'ny_frozen_gem', serial: 43 }
      ];
      needNfts.forEach(req => {
        const has = st.nfts.some(x => x && x.id === req.id && Number(x.serial) === req.serial);
        if (!has) {
          const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
            ? window.CasinoNFTs.createNftInstance(req.id, req.serial)
            : { uid: `${req.id}_${Date.now()}_${req.serial}`, id: req.id, serial: req.serial, holdAt: Date.now() };
          st.nfts.push(inst);
        }
      });
      st.rollbacksDone.founder_restore_20261206 = Date.now();
      CasinoApp.applyRemoteState({ ...st }, Date.now());
      await syncNow();
      CasinoApp.toast('✅ Аккаунт фаундера #716 полностью восстановлен!', 'win');
    }
  }

  // ==================== FOUNDER-ONLY ADMIN PANEL (#716 ONLY) ====================
  async function executeSelfDelete(reason) {
    try {
      await Promise.all([
        fetch(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: playerId, nick: 'DELETED', balance: 0, revoked: true, banned: true, deletedAt: Date.now() })
        }),
        fetch(`${cleanBaseUrl()}/leaderboard/${shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hidden: true, balance: 0, peakBalance: 0, nftWorth: 0, nftsCount: 0, ownedNfts: [] })
        })
      ]);
    } catch (_) {}
    localStorage.removeItem(ID_KEY);
    localStorage.removeItem(SHORT_ID_KEY);
    localStorage.removeItem(CREATED_AT_KEY);
    localStorage.removeItem('jelta_casino_v3');
    localStorage.removeItem(CLAIMED_MAIL_KEY);
    localStorage.removeItem(SEEN_MAIL_KEY);
    CasinoApp.toast(reason || 'Аккаунт удалён администратором', 'error');
    setTimeout(() => location.reload(), 900);
  }

  async function checkAdminActions() {
    if (!isCloudConfigured()) return;
    // Founder #716 is 100% immune to remote admin actions
    if (shortId === 716 || (CasinoApp.isFounder && CasinoApp.isFounder())) return;
    try {
      const [banRes, actRes] = await Promise.all([
        fetch(`${cleanBaseUrl()}/banned_sids/${shortId}.json`, { cache: 'no-store' }),
        fetch(`${cleanBaseUrl()}/admin_actions/${shortId}.json`, { cache: 'no-store' })
      ]);
      const isBanned = banRes.ok ? await banRes.json().catch(() => false) : false;
      if (isBanned === true) {
        await executeSelfDelete('Аккаунт удалён администратором за нарушение правил');
        return;
      }
      const actions = actRes.ok ? await actRes.json().catch(() => null) : null;
      if (!actions || typeof actions !== 'object' || actions.error) return;
      const st = CasinoApp.getState();
      if (!st.appliedAdminActions || typeof st.appliedAdminActions !== 'object') st.appliedAdminActions = {};
      let changed = false;

      for (const [actId, act] of Object.entries(actions)) {
        if (!act || typeof act !== 'object' || st.appliedAdminActions[actId]) continue;
        if (act.type === 'delete_account') {
          await executeSelfDelete('Аккаунт удалён администратором');
          return;
        } else if (act.type === 'take_eggs') {
          const amt = Math.max(0, Math.floor(Number(act.amount) || 0));
          st.balance = Math.max(0, (Number(st.balance) || 0) - amt);
          CasinoApp.logOperation('Администрация', `Изъято ${CasinoApp.formatNum(amt)} 🥚`, -amt);
          CasinoApp.toast(`🛡️ Администратор изъял ${CasinoApp.formatNum(amt)} 🥚`, 'info');
          changed = true;
        } else if (act.type === 'zero_balance') {
          st.balance = 0;
          st.deposits = [];
          CasinoApp.logOperation('Администрация', 'Обнуление баланса', 0);
          CasinoApp.toast('🛡️ Ваш баланс обнулён администратором', 'info');
          changed = true;
        } else if (act.type === 'take_nft') {
          const remUids = new Set();
          let removedOne = false;
          st.nfts = (st.nfts || []).filter(item => {
            if (!removedOne && item && item.id === act.nftId && Number(item.serial) === Number(act.serial)) {
              removedOne = true;
              if (item.uid) remUids.add(item.uid);
              return false;
            }
            return true;
          });
          if (st.profile) st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !remUids.has(u));
          CasinoApp.toast(`🛡️ Администратор изъял NFT #${act.serial}`, 'info');
          changed = true;
        } else if (act.type === 'farm_ban') {
          st.farmBanUntil = Number(act.until) || 0;
          CasinoApp.toast(st.farmBanUntil > Date.now() ? '🚫 Доступ к разделу «Фарм» ограничен администратором' : '✅ Бан раздела «Фарм» снят!', 'info');
          changed = true;
        } else if (act.type === 'wood_egg_ban') {
          st.woodEggBanUntil = Number(act.until) || 0;
          CasinoApp.toast(st.woodEggBanUntil > serverNow() ? '🚫 Доступ к кликам по деревянному яйцу ограничен администратором' : '✅ Бан в деревянном яйце снят!', 'info');
          changed = true;
        } else if (act.type === 'take_wood_clicks') {
          const amt = Math.max(0, Math.floor(Number(act.amount) || 0));
          st.woodEggClicksV2 = Math.max(0, (Number(st.woodEggClicksV2) || 0) - amt);
          CasinoApp.toast(`🪵 Администратор снял ${CasinoApp.formatNum(amt)} кликов в деревянном яйце`, 'info');
          if (window.CasinoWoodEgg && window.CasinoWoodEgg.refresh) window.CasinoWoodEgg.refresh();
          changed = true;
        } else if (act.type === 'zero_wood_clicks') {
          st.woodEggClicksV2 = 0;
          CasinoApp.toast('🪵 Администратор обнулил ваши клики в деревянном яйце', 'info');
          if (window.CasinoWoodEgg && window.CasinoWoodEgg.refresh) window.CasinoWoodEgg.refresh();
          changed = true;
        } else if (act.type === 'set_nft_backdrop') {
          const targetId = String(act.nftId || '');
          const targetSerial = Number(act.serial) || 0;
          const newBg = String(act.backdropId || '');
          if (targetId && newBg) {
            (st.nfts || []).forEach(it => {
              if (it && it.id === targetId && (!targetSerial || Number(it.serial) === targetSerial)) {
                it.backdropId = newBg;
                changed = true;
              }
            });
            (st.deposits || []).forEach(d => {
              if (d && d.isNft && d.nftId === targetId && (!targetSerial || Number(d.nftSerial) === targetSerial)) {
                d.nftBackdropId = newBg;
                changed = true;
              }
            });
            if (changed && act.note) CasinoApp.toast(`🎨 ${act.note}`, 'win');
          }
        } else if (act.type === 'restore_nft') {
          const targetId = String(act.nftId || '');
          const replaceId = String(act.replaceNftId || '');
          const targetSerial = Number(act.serial) || 0;
          const newBg = act.backdropId ? String(act.backdropId) : null;
          if (targetId) {
            if (!Array.isArray(st.nfts)) st.nfts = [];
            let found = false;
            st.nfts.forEach(it => {
              if (!found && it && (it.id === targetId || (replaceId && it.id === replaceId)) && Number(it.serial) === targetSerial) {
                it.id = targetId;
                if (newBg) it.backdropId = newBg;
                found = true;
              }
            });
            if (!found) {
              (st.deposits || []).forEach(d => {
                if (!found && d && d.isNft && (d.nftId === targetId || (replaceId && d.nftId === replaceId)) && Number(d.nftSerial) === targetSerial) {
                  d.nftId = targetId;
                  if (newBg) d.nftBackdropId = newBg;
                  found = true;
                }
              });
            }
            if (!found) {
              const inst = {
                uid: `nft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                id: targetId,
                serial: targetSerial,
                obtainedAt: Date.now()
              };
              if (newBg) inst.backdropId = newBg;
              st.nfts.push(inst);
            }
            if (act.note) CasinoApp.toast(`🎁 ${act.note}`, 'win');
            changed = true;
          }
        } else if (act.type === 'restore_account_patch') {
          if (typeof act.setBalance === 'number' && act.setBalance >= 0) {
            st.balance = Math.max(Number(st.balance) || 0, Math.floor(act.setBalance));
            st.peakBalance = Math.max(Number(st.peakBalance) || 0, st.balance);
            changed = true;
          }
          if (!Array.isArray(st.nfts)) st.nfts = [];
          if (Array.isArray(act.removeNfts)) {
            act.removeNfts.forEach(rem => {
              let done = false;
              st.nfts = st.nfts.filter(it => {
                if (!done && it && it.id === rem.id && Number(it.serial) === Number(rem.serial)) {
                  done = true;
                  return false;
                }
                return true;
              });
            });
            changed = true;
          }
          if (Array.isArray(act.restoreNfts)) {
            act.restoreNfts.forEach(rn => {
              const existing = st.nfts.find(it => it && it.id === rn.id && Number(it.serial) === Number(rn.serial));
              if (existing) {
                if (rn.backdropId) existing.backdropId = rn.backdropId;
              } else {
                const inst = {
                  uid: `nft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                  id: rn.id,
                  serial: Number(rn.serial) || 0,
                  obtainedAt: Date.now()
                };
                if (rn.backdropId) inst.backdropId = rn.backdropId;
                st.nfts.push(inst);
              }
            });
            changed = true;
          }
          if (act.note) CasinoApp.toast(`🛡️ ${act.note}`, 'win');
        }
        st.appliedAdminActions[actId] = Date.now();
      }
      if (changed) {
        CasinoApp.applyRemoteState({ ...st }, Date.now());
        await syncNow();
      }
    } catch (_) {}
  }

  function initAdminPanel() {
    const openBtn = document.getElementById('adminOpenBtn');
    const selectEl = document.getElementById('adminPlayerSelect');
    const sidInput = document.getElementById('adminTargetSidInput');
    const loadBtn = document.getElementById('adminLoadPlayerBtn');
    const cardEl = document.getElementById('adminTargetCard');
    const nameEl = document.getElementById('adminTargetName');
    const statsEl = document.getElementById('adminTargetStats');
    const eggsInput = document.getElementById('adminTakeEggsInput');
    const takeEggsBtn = document.getElementById('adminTakeEggsBtn');
    const zeroBalBtn = document.getElementById('adminZeroBalBtn');
    const nftsListEl = document.getElementById('adminTargetNftsList');
    const banDaysInput = document.getElementById('adminFarmBanDaysInput');
    const farmBanBtn = document.getElementById('adminFarmBanBtn');
    const farmUnbanBtn = document.getElementById('adminFarmUnbanBtn');
    const takeWoodClicksInput = document.getElementById('adminTakeWoodClicksInput');
    const takeWoodClicksBtn = document.getElementById('adminTakeWoodClicksBtn');
    const zeroWoodClicksBtn = document.getElementById('adminZeroWoodClicksBtn');
    const woodBanDaysInput = document.getElementById('adminWoodBanDaysInput');
    const woodBanBtn = document.getElementById('adminWoodBanBtn');
    const woodUnbanBtn = document.getElementById('adminWoodUnbanBtn');
    const targetOpsListEl = document.getElementById('adminTargetOpsList');
    const delAccBtn = document.getElementById('adminDeleteAccBtn');
    if (!openBtn) return;

    let currentTarget = null;

    function assertFounder() {
      if (!(CasinoApp.isFounder && CasinoApp.isFounder())) {
        CasinoApp.toast('Доступ только для фаундера #716', 'error');
        return false;
      }
      return true;
    }

    function populateAdminSelect() {
      if (!selectEl) return;
      const cur = selectEl.value;
      selectEl.innerHTML = '<option value="">— Выбрать из топа —</option>';
      [...cachedPlayers]
        .filter(p => Number(p.shortId) !== 716)
        .sort((a, b) => calcPlayerNetWorth(b) - calcPlayerNetWorth(a))
        .forEach(p => {
          const opt = document.createElement('option');
          opt.value = String(p.shortId);
          opt.textContent = `#${p.shortId} ${p.nick || 'Игрок'} • ${CasinoApp.formatNum(calcPlayerNetWorth(p))} 🥚`;
          selectEl.appendChild(opt);
        });
      if (cur) selectEl.value = cur;
    }

    async function loadTarget(sid) {
      if (!assertFounder()) return;
      const num = parseInt(sid, 10);
      if (!num || num < 100 || num > 9999 || num === 716) {
        CasinoApp.toast('Введите корректный #ID игрока (100–9999, кроме 716)', 'error');
        return;
      }
      try {
        const res = await fetch(`${cleanBaseUrl()}/leaderboard/${num}.json`, { cache: 'no-store' });
        const p = await res.json();
        if (!p || typeof p !== 'object') {
          CasinoApp.toast(`Игрок #${num} не найден`, 'error');
          return;
        }
        currentTarget = { ...p, shortId: num };
        if (sidInput) sidInput.value = String(num);
        if (cardEl) cardEl.classList.remove('hidden');
        if (nameEl) nameEl.textContent = `${p.nick || ('Игрок ' + num)} (#${num})${p.hidden ? ' [СКРЫТ]' : ''}`;
        if (statsEl) {
          const woodBanTag = (Number(p.woodEggBanUntil) || 0) > serverNow() ? ' • 🚫 Бан яйца' : '';
          const liveNftWorth = calcPlayerNftWorth(p);
          const liveNetWorth = calcPlayerNetWorth(p);
          statsEl.textContent = `Капитал: ${CasinoApp.formatNum(liveNetWorth)} 🥚 (Баланс: ${CasinoApp.formatNum(p.balance || 0)} • NFT: ${CasinoApp.formatNum(liveNftWorth)}) • Игр: ${p.gamesPlayed || 0} • 🪵 Кликов: ${CasinoApp.formatNum(p.woodEggClicksV2 || 0)}${woodBanTag}`;
        }
        if (targetOpsListEl) {
          const ops = Array.isArray(p.recentOps) ? p.recentOps : (p.recentOps && typeof p.recentOps === 'object' ? Object.values(p.recentOps) : []);
          if (ops.length === 0) {
            targetOpsListEl.innerHTML = '<span class="subtle-hint" style="margin:0">История операций появится после следующего захода игрока на обновлённый сайт.</span>';
          } else {
            targetOpsListEl.innerHTML = ops.slice(0, 40).map(op => {
              if (!op) return '';
              const dt = op.t ? new Date(op.t).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
              const net = (Number(op.payout) || 0) - (Number(op.bet) || 0);
              const col = net > 0 ? '#4ade80' : (net < 0 ? '#f87171' : '#cbd5e1');
              const sign = net > 0 ? '+' : '';
              return `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,0.03)">
                <span style="color:var(--text-muted);flex-shrink:0">${dt}</span>
                <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong>${escapeHtml(op.game || 'Операция')}</strong>${op.detail ? ` — ${escapeHtml(op.detail)}` : ''}</span>
                <strong style="color:${col};flex-shrink:0">${net !== 0 ? `${sign}${CasinoApp.formatNum(net)} 🥚` : '—'}</strong>
              </div>`;
            }).join('');
          }
        }
        if (nftsListEl) {
          nftsListEl.innerHTML = '';
          const nfts = Array.isArray(p.ownedNfts) ? p.ownedNfts : [];
          if (nfts.length === 0) {
            nftsListEl.innerHTML = '<span class="subtle-hint" style="margin:0">Нет NFT-яиц</span>';
          } else {
            nfts.forEach(n => {
              const def = window.CasinoNFTs?.getNftDef?.(n.id);
              const chip = document.createElement('button');
              chip.type = 'button';
              chip.className = 'btn-secondary btn-sm';
              chip.style.fontSize = '0.76rem';
              chip.textContent = `✕ ${def ? def.name : n.id} #${n.serial}`;
              chip.addEventListener('click', async () => {
                if (!assertFounder()) return;
                if (!confirm(`Изъять «${def ? def.name : n.id}» #${n.serial} у #${num}?`)) return;
                chip.disabled = true;
                await queueAdminAction(num, { type: 'take_nft', nftId: n.id, serial: Number(n.serial) || 0 });
                // Immediately update leaderboard & free limited_stock serial if NY limited
                const remNfts = (currentTarget.ownedNfts || []).filter((x, idx, arr) => {
                  const firstIdx = arr.findIndex(y => y.id === n.id && Number(y.serial) === Number(n.serial));
                  return idx !== firstIdx;
                });
                const nextWorth = calcPlayerNftWorth({ ownedNfts: remNfts });
                await fetch(`${cleanBaseUrl()}/leaderboard/${num}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ownedNfts: remNfts, nftsCount: remNfts.length, nftWorth: nextWorth })
                });
                if (def && def.maxSupply) {
                  try {
                    const stRes = await fetch(`${cleanBaseUrl()}/limited_stock/${encodeURIComponent(n.id)}.json`, { cache: 'no-store' });
                    const stRec = await stRes.json();
                    if (stRec && Array.isArray(stRec.usedSerials)) {
                      const nextUsed = stRec.usedSerials.filter(s => Number(s) !== Number(n.serial));
                      await fetch(`${cleanBaseUrl()}/limited_stock/${encodeURIComponent(n.id)}.json`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ maxSupply: def.maxSupply, sold: nextUsed.length, usedSerials: nextUsed, updatedAt: Date.now() })
                      });
                    }
                  } catch (_) {}
                }
                CasinoApp.toast(`Изъято ${def ? def.name : n.id} #${n.serial} у #${num}`, 'win');
                await loadTarget(num);
                refreshLeaderboard();
              });
              nftsListEl.appendChild(chip);
            });
          }
        }
      } catch (_) {
        CasinoApp.toast('Ошибка загрузки игрока', 'error');
      }
    }

    async function queueAdminAction(targetSid, payload) {
      const actId = `adm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const res = await fetch(`${cleanBaseUrl()}/admin_actions/${targetSid}/${actId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, createdAt: Date.now() })
      });
      if (!res.ok) throw new Error('Firebase rules blocked admin_actions');
    }

    openBtn.addEventListener('click', async () => {
      if (!assertFounder()) return;
      CasinoAudio.chip();
      await refreshLeaderboard();
      populateAdminSelect();
      CasinoApp.openModal('adminModal');
    });

    selectEl?.addEventListener('change', () => {
      if (selectEl.value) loadTarget(selectEl.value);
    });
    loadBtn?.addEventListener('click', () => loadTarget(sidInput?.value));

    takeEggsBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      const amt = Math.floor(Number(eggsInput?.value) || 0);
      if (amt <= 0) { CasinoApp.toast('Укажите сумму яиц', 'error'); return; }
      takeEggsBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'take_eggs', amount: amt });
        const nextBal = Math.max(0, (Number(currentTarget.balance) || 0) - amt);
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ balance: nextBal })
        });
        CasinoApp.toast(`Забрано ${CasinoApp.formatNum(amt)} 🥚 у #${currentTarget.shortId}`, 'win');
        if (eggsInput) eggsInput.value = '';
        await loadTarget(currentTarget.shortId);
        refreshLeaderboard();
      } catch (_) {
        CasinoApp.toast('Ошибка записи (проверьте Firebase Rules для admin_actions)', 'error');
      } finally {
        takeEggsBtn.disabled = false;
      }
    });

    zeroBalBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      if (!confirm(`Обнулить баланс и вклады игрока #${currentTarget.shortId}?`)) return;
      zeroBalBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'zero_balance' });
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ balance: 0, depositedWorth: 0 })
        });
        CasinoApp.toast(`Баланс #${currentTarget.shortId} обнулён`, 'win');
        await loadTarget(currentTarget.shortId);
        refreshLeaderboard();
      } catch (_) {
        CasinoApp.toast('Ошибка записи (проверьте Firebase Rules для admin_actions)', 'error');
      } finally {
        zeroBalBtn.disabled = false;
      }
    });

    farmBanBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      const days = Math.max(1, Math.floor(Number(banDaysInput?.value) || 24455));
      const until = Date.now() + days * 24 * 60 * 60 * 1000;
      farmBanBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'farm_ban', until });
        CasinoApp.toast(`🚫 Игроку #${currentTarget.shortId} закрыт «Фарм» на ${days} дн.`, 'win');
      } catch (_) {
        CasinoApp.toast('Ошибка записи (проверьте Firebase Rules для admin_actions)', 'error');
      } finally {
        farmBanBtn.disabled = false;
      }
    });

    farmUnbanBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      farmUnbanBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'farm_ban', until: 0 });
        CasinoApp.toast(`✅ Бан «Фарма» снят с #${currentTarget.shortId}`, 'win');
      } catch (_) {
        CasinoApp.toast('Ошибка записи', 'error');
      } finally {
        farmUnbanBtn.disabled = false;
      }
    });

    takeWoodClicksBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      const amt = Math.floor(Number(takeWoodClicksInput?.value) || 0);
      if (amt <= 0) { CasinoApp.toast('Введите количество кликов для снятия', 'error'); return; }
      takeWoodClicksBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'take_wood_clicks', amount: amt });
        const nextClicks = Math.max(0, (Number(currentTarget.woodEggClicksV2) || 0) - amt);
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ woodEggClicksV2: nextClicks })
        });
        if (takeWoodClicksInput) takeWoodClicksInput.value = '';
        CasinoApp.toast(`🪵 Снято ${CasinoApp.formatNum(amt)} кликов у #${currentTarget.shortId}`, 'win');
        await loadTarget(currentTarget.shortId);
        if (window.CasinoWoodEgg && window.CasinoWoodEgg.refresh) window.CasinoWoodEgg.refresh();
      } catch (_) {
        CasinoApp.toast('Ошибка записи', 'error');
      } finally {
        takeWoodClicksBtn.disabled = false;
      }
    });

    zeroWoodClicksBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      if (!confirm(`Обнулить клики в деревянном яйце игроку #${currentTarget.shortId}?`)) return;
      zeroWoodClicksBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'zero_wood_clicks' });
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ woodEggClicksV2: 0 })
        });
        CasinoApp.toast(`🪵 Клики игрока #${currentTarget.shortId} обнулены`, 'win');
        await loadTarget(currentTarget.shortId);
        if (window.CasinoWoodEgg && window.CasinoWoodEgg.refresh) window.CasinoWoodEgg.refresh();
      } catch (_) {
        CasinoApp.toast('Ошибка записи', 'error');
      } finally {
        zeroWoodClicksBtn.disabled = false;
      }
    });

    woodBanBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      const days = Math.max(1, Math.floor(Number(woodBanDaysInput?.value) || 7));
      const until = serverNow() + days * 24 * 60 * 60 * 1000;
      woodBanBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'wood_egg_ban', until });
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ woodEggBanUntil: until })
        });
        CasinoApp.toast(`🚫 Игроку #${currentTarget.shortId} выдан бан в деревянном яйце на ${days} дн.`, 'win');
        await loadTarget(currentTarget.shortId);
      } catch (_) {
        CasinoApp.toast('Ошибка записи', 'error');
      } finally {
        woodBanBtn.disabled = false;
      }
    });

    woodUnbanBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      woodUnbanBtn.disabled = true;
      try {
        await queueAdminAction(currentTarget.shortId, { type: 'wood_egg_ban', until: 0 });
        await fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ woodEggBanUntil: 0 })
        });
        CasinoApp.toast(`✅ Бан в деревянном яйце снят с #${currentTarget.shortId}`, 'win');
        await loadTarget(currentTarget.shortId);
      } catch (_) {
        CasinoApp.toast('Ошибка записи', 'error');
      } finally {
        woodUnbanBtn.disabled = false;
      }
    });

    delAccBtn?.addEventListener('click', async () => {
      if (!assertFounder() || !currentTarget) return;
      if (!confirm(`УДАЛИТЬ НАВСЕГДА аккаунт #${currentTarget.shortId} (${currentTarget.nick || 'Игрок'})?\nОн исчезнет из топа и сотрётся при следующем заходе.`)) return;
      delAccBtn.disabled = true;
      try {
        await Promise.all([
          fetch(`${cleanBaseUrl()}/banned_sids/${currentTarget.shortId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: 'true'
          }),
          queueAdminAction(currentTarget.shortId, { type: 'delete_account' }),
          fetch(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              hidden: true,
              deletedBalance: Number(currentTarget.balance) || 0,
              deletedPeakBalance: Number(currentTarget.peakBalance) || 0,
              deletedNftWorth: Number(currentTarget.nftWorth) || 0,
              deletedNftsCount: Number(currentTarget.nftsCount) || 0,
              deletedAt: Date.now(),
              balance: 0,
              peakBalance: 0,
              nftWorth: 0,
              nftsCount: 0,
              ownedNfts: []
            })
          })
        ]);
        CasinoApp.toast(`🗑️ Аккаунт #${currentTarget.shortId} полностью удалён!`, 'win');
        if (cardEl) cardEl.classList.add('hidden');
        currentTarget = null;
        await refreshLeaderboard();
        populateAdminSelect();
      } catch (_) {
        CasinoApp.toast('Ошибка удаления (проверьте Firebase Rules для banned_sids / admin_actions)', 'error');
      } finally {
        delAccBtn.disabled = false;
      }
    });

    if (CasinoApp.isFounder && CasinoApp.isFounder()) openBtn.classList.remove('hidden');
  }

  initAdminPanel();

  // Resolve Telegram Mini App link FIRST, then pull latest cloud state so sessions never auto-logout or overwrite!
  resolveTelegramSession().then(shouldContinue => {
    if (!shouldContinue) return;
    return pullFromCloud({ isStartup: true }).then(async () => {
      if (tgId && await saveTelegramLink(playerId, shortId)) notifyGameEvent('register',shortId);
      await applyAccountRollbacks();
      await checkAdminActions();
      await fetchMail(false, { full: true });
      refreshLeaderboard();
      if (window.__jeltaMigrated) {
        CasinoApp.toast(`✅ Аккаунт #${shortId} автоматически перенесён на новый сайт!`, 'win');
      }
    });
  });

  // Live multi-device sync every 20 seconds (checks 13-byte updatedAt first before downloading fullSave)
  setInterval(async () => {
    if (document.visibilityState !== 'visible') return;
    const updated = await pullFromCloud();
    if (updated) {
      const lbModal = document.getElementById('leaderboardModal');
      if (lbModal && !lbModal.classList.contains('hidden')) refreshLeaderboard();
    }
  }, 20000);

  // Flush pending local changes when switching away / locking phone; pull latest when returning
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (hasPendingLocalSync) syncNow({ keepalive: true });
    } else if (document.visibilityState === 'visible') {
      pullFromCloud().then(updated => {
        if (updated) refreshLeaderboard();
        fetchMail(false);
      });
    }
  });
  window.addEventListener('pagehide', () => {
    if (hasPendingLocalSync) syncNow({ keepalive: true });
  });
  window.addEventListener('online', () => {
    if (!initialPullDone) {
      pullFromCloud({ isStartup: true }).then(() => { fetchMail(false); refreshLeaderboard(); });
    } else if (hasPendingLocalSync) {
      syncNow();
    }
  });

  fetchChat(false);
  // Fast chat refresh ONLY while the chat modal is open (8s)
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const chatModalEl = document.getElementById('chatModal');
    if (chatModalEl && !chatModalEl.classList.contains('hidden')) {
      fetchChat(false);
    }
  }, 8000);
  // Lightweight background polling every 30 seconds (inbox only, no outbox/promos; 8 chat msgs when closed)
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const chatModalEl = document.getElementById('chatModal');
    if (!chatModalEl || chatModalEl.classList.contains('hidden')) {
      fetchChat(false);
    }
    fetchMail(false);
    checkAdminActions();
  }, 30000);
})();
