// Cloud JSON Database (Firebase Realtime Database) — Leaderboard, 3-Digit IDs, Mail/Transfers (Eggs & NFTs)
(() => {
  const CLOUD_JSON_DB_URL = 'https://jelta.invalid';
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

  if(!tgId||!window.Telegram?.WebApp?.initData||window.CasinoTelegram?.isBrowserLocked)document.documentElement.removeAttribute('data-boot');
  // When opened in a regular browser outside Telegram Mini App, don't sync or mint empty accounts
  if (window.CasinoTelegram && window.CasinoTelegram.isBrowserLocked) {
    return;
  }

  // Bind the UI only after the backend has verified Telegram's signed launch data.
  if(!tgId||!window.Telegram?.WebApp?.initData)return;
  const gate=document.getElementById('sessionGate');
  const gateText=document.getElementById('gateMessage');
  const gateBtn=document.getElementById('gateContinue');
  const gateHelp=document.getElementById('gateHelp');
  gate.addEventListener('cancel',e=>e.preventDefault());
  let linked=false,connecting=false,transferring=false;
  function gateState(message,label,action){
    gate.classList.toggle('gate-operation',transferring);
    gate.classList.toggle('gate-operation-wait',transferring&&!action);
    gateText.textContent=transferring&&!action?'Подтверждаю операцию…':message;
    gateBtn.hidden=!action;
    gateBtn.disabled=!action;
    gateBtn.textContent=label||'';
    gateBtn.onclick=action||null;
    gateHelp.hidden=!action;
    if(!gate.open)gate.showModal();
  }
  async function serverCall(name,data={},timeout=18000){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),timeout);
    try{
      const response=await fetch('https://jelta.makarminkov2010.workers.dev/api/'+name,{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:c.signal,
        headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({...data,initData:window.Telegram.WebApp.initData})
      });
      if(!response.ok)throw Object.assign(Error('Service unavailable'),{status:response.status});
      return await response.json();
    }finally{clearTimeout(timer)}
  }
  let playerId=localStorage.getItem(ID_KEY)||('JLT-TG'+tgId);
  let profileChanged=false;
  async function completeSplash(){
    const track=gate.querySelector('.gate-track');
    gateText.textContent='Готово!';
    gate.style.setProperty('--step','100%');
    if(!track||document.hidden)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!reduced)await new Promise(resolve=>{
      const done=()=>{clearTimeout(timer);track.removeEventListener('transitionend',end);resolve()};
      const end=e=>{if(e.propertyName==='width'&&e.pseudoElement==='::before')done()};
      const timer=setTimeout(done,470);
      track.addEventListener('transitionend',end);
    });
    // Leave the completed bar on screen long enough for a full painted frame.
    await new Promise(resolve=>setTimeout(resolve,95));
  }

  async function startSession(create=false){
    if(connecting||linked)return;
    connecting=true;
    gate.style.setProperty('--step','48%');
    gateState('Проверяем профиль Telegram…');
    try{
      const session=await ((!create&&window.takeJeltaSession?.(tgId))||serverCall('session',{create}));
      if(String(session.actor)!==tgId||localStorage.getItem('jelta_last_tg_id_v1')!==tgId)throw Error('Different session');
      if(session.needsConfirmation){
        gateState('Создать профиль с ником «Игрок» и номером? Ник будет виден в чате и топе. Если у тебя уже был профиль, обратись в поддержку.','Создать профиль',()=>startSession(true));
        return;
      }
      if(!/^JLT-[a-zA-Z0-9_-]{4,80}$/.test(session.pid)||!Number.isInteger(session.sid)||session.sid<100||session.sid>9999)throw Error('Invalid profile');
      if(create)localStorage.setItem('jelta_pending_creation',session.pid);
      profileChanged=playerId!==session.pid;
      if(profileChanged&&localStorage.getItem(ID_KEY)){
        // Do not mix the previous profile's cached save and mailbox with the current one.
        window.CasinoTelegram={isBrowserLocked:true};
        for(const k of ['jelta_recovery_v1','jelta_sync_base','jelta_casino_v3','jelta_tg_onboarded_v1',CLAIMED_MAIL_KEY,SEEN_MAIL_KEY,LOCAL_BANK_KEY,DIRTY_SAVE_KEY,CREATED_AT_KEY])localStorage.removeItem(k);
        localStorage.setItem(ID_KEY,session.pid);
        localStorage.setItem(SHORT_ID_KEY,String(session.sid));
        window.location.reload();
        return;
      }
      playerId=session.pid;
      shortId=session.sid;
      localStorage.setItem(ID_KEY,playerId);
      localStorage.setItem(SHORT_ID_KEY,String(shortId));
      if(!localStorage.getItem('jelta_tg_onboarded_v1')&&/^Игрок\s*\d*$/i.test(CasinoApp.getState().profile.nick))CasinoApp.getState().profile.nick='Игрок';
      updateShortIdDisplays();
      linked=true;
      gate.style.setProperty('--step','80%');
      gateText.textContent='Загружаем профиль…';
      await pullFromCloud({isStartup:true});
      if(!initialPullDone)throw Error('Profile unavailable');
      localStorage.setItem('jelta_tg_onboarded_v1','1');
      localStorage.removeItem('jelta_pending_creation');
      await completeSplash();
      window.dispatchEvent(new CustomEvent('jelta:session',{detail:{founder:session.founder===true}}));
      document.documentElement.removeAttribute('data-boot');
      gate.close();
      notifyGameEvent('register',shortId);
      checkAdminActions();
      fetchMail(false,{full:true});
      refreshLeaderboard();
      fetchChat(false);
    }catch(error){
      linked=false;
      const message=error.status===409?'Привязка профиля не совпала. Напиши в поддержку.':error.status===403?'Не удалось подтвердить вход. Открой игру заново из Telegram.':'Не удалось загрузить профиль. Проверь соединение и повтори вход.';
      gateState(message,'Повторить',()=>startSession());
    }finally{connecting=false}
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
  const headerShortIdEl = document.getElementById('headerShortId');
  const profileShortIdEl = document.getElementById('profileShortId');
  const copyShortIdBtn = document.getElementById('copyShortIdBtn');
  const mailMyShortIdEl = document.getElementById('mailMyShortId');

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

  function resolveDisplayNick(nick, sid) {
    const clean = String(nick || '').trim();
    if (!clean || clean.toLowerCase() === 'игрок') return `Игрок ${sid}`;
    return clean;
  }

  function updateShortIdDisplays() {
    const tag = `#${shortId}`;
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
  const _bootSt = CasinoApp.getState();
  const bootLocalTs = Number(_bootSt && _bootSt.updatedAt) || 0;
  const bootLocalRev = Number(_bootSt && _bootSt.saveRev) || 0;
  const bootLocalGames = Number(_bootSt && _bootSt.gamesPlayed) || 0;
  const bootLocalClicks = Number(_bootSt && _bootSt.clicks) || 0;
  const bootLocalOps = Number(_bootSt && _bootSt.totalOperations) || 0;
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
      .map(uid => st.nfts.slice(6).find(x => x.uid === uid)?.id)
      .filter(Boolean)
      .slice(0, 1);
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
    const profilePins = (st.profile.pinnedNfts || [])
      .map(uid => st.nfts.slice(6).find(item => item && item.uid === uid))
      .filter(item => item && !isStudioItem(item)).slice(0,1)
      .map(item => ({id:item.id,serial:Number(item.serial)||0}));
    const ownedNfts = (st.nfts || []).filter(x => x && x.id&&!isStudioItem(x)).map(x => ({
      id: x.id, serial: Number(x.serial) || 0, ...(x.backdropId ? { backdropId: x.backdropId } : {})
    }));
    return {
      albums:(st.profile.albums||[]).map(a=>{
        const ids=new Set(a.uids||[]);
        return {name:a.name,items:st.nfts.filter(x=>ids.has(x.uid)).map(x=>x.id+'#'+(Number(x.serial)||0))};
      }),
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
      hideStats:!!st.profile.hideStats,
      ...assets,...(shortId===716?{hidden:true}:{}),
      peakBalance: st.peakBalance || st.balance,
      gamesPlayed: st.gamesPlayed || 0,
      ...(!st.profile.hideStats?{clicks: Number(st.clicks)||0,flappyBest:Number(st.flappyBest)||0,
        towerBest:Number(st.towerBest)||0,panflipBest:Number(st.panflipBest)||0}:{}),
      woodEggClicksV2: Math.max(0, Math.round(Number(st.woodEggClicksV2) || 0)),
      woodEggBanUntil: Number(st.woodEggBanUntil) || 0,
      createdAt,
      updatedAt: ts
    };
  }

  let isSyncingNow = false;
  let queuedSync = false;
  let syncWaiters = [];

  // Conditional writes prevent an open Mini App from undoing a Telegram duel.
  let playerVersion = null, cloudBase=null, saveStatus=0, saveStage="";
  let confirmedSave;
  const backgroundProfileFields=['nick','bio','hideStats'];
  function operationSnapshot(state){
    const {saveRev,updatedAt,profile,...progress}=state;
    const profileProgress={...profile};
    for(const field of backgroundProfileFields)delete profileProgress[field];
    return JSON.stringify({...progress,profile:profileProgress});
  }
  function backgroundProfileChanges(){
    if(isSyncingNow||!confirmedSave)return null;
    if(!hasPendingLocalSync&&!localStorage.getItem(DIRTY_SAVE_KEY))return {};
    const state=CasinoApp.getState();
    if(operationSnapshot(state)!==confirmedSave.snapshot)return null;
    return Object.fromEntries(backgroundProfileFields
      .filter(field=>state.profile[field]!==confirmedSave.profile[field])
      .map(field=>[field,state.profile[field]]));
  }
  function acceptOperationProfile(player,changes){
    CasinoApp.applyRemoteState(normalizeServerSave(player.fullSave),player.updatedAt);
    rememberBase(player);
    confirmedSave.snapshot=operationSnapshot(CasinoApp.getState());
    hasPendingLocalSync=false;
    if(Object.keys(changes).length){
      Object.assign(CasinoApp.getState().profile,changes);
      CasinoApp.saveState();
    }
  }
  const stamp=p=>JSON.stringify([p.id,p.saveRev||0,p.updatedAt||0,p.balance,p.fullSave?.transferSeq||0]);
  function rememberBase(p){
    cloudBase=stamp(p);
    const state=CasinoApp.getState();
    confirmedSave={
      snapshot:operationSnapshot(p.fullSave),
      profile:{...p.fullSave.profile}
    };
    try{localStorage.setItem('jelta_sync_base',cloudBase)}catch{}
  }
  function checkpoint(reason){
    const state=CasinoApp.getState();
    localStorage.setItem('jelta_recovery_v1',JSON.stringify({playerId,shortId,reason,time:Date.now(),state}));
  }
  function normalizeServerSave(save){
    return {lastNyDepositAt:0,...save,deposits:Object.values(save.deposits||{}).filter(Boolean)};
  }
  async function versionForSave(url) {
    const state = CasinoApp.getState();
    if (playerVersion?.url === url && playerVersion.net === (state.duelNet || 0)) return playerVersion.tag;
    const res = await window.jeltaData(url,{withVersion:true,cache:'no-store',signal:window.jeltaTimeout(14000)});
    if(!res.ok){saveStatus=res.status;throw Error('Profile read failed')}
    const result=await res.json();
    const wrapped=typeof result?.version==='string'&&Object.hasOwn(result,'profile');
    const player=wrapped?result.profile:result;
    const tag=wrapped?result.version:res.headers.get('etag');
    if(!tag)throw Error('Missing profile version');
    if(!player && cloudBase!==null)throw Error('Missing cloud profile');
    if(player && (!player.fullSave||player.id!==playerId||Number(player.shortId)!==shortId||
        player.banned||player.revoked||player.duelLock?.until>Date.now()||
        !Number.isSafeInteger(player.balance)||player.balance<0))throw Error('Profile unavailable');
    // Never use a fresh ETag to overwrite a save that changed on another device.
    if(player && (cloudBase!==stamp(player)||(player.fullSave.transferSeq||0)!==(state.transferSeq||0)||
        (player.fullSave.duelNet||0)!==(state.duelNet||0))){
      checkpoint('conflict');
      CasinoApp.applyRemoteState(normalizeServerSave(player.fullSave),player.updatedAt);
      rememberBase(player);
      // The local checkpoint was written before adopting the newer server state.
      hasPendingLocalSync=false;
      try{localStorage.removeItem(DIRTY_SAVE_KEY)}catch{}
      CasinoApp.toast('Загружена новая версия сервера. Предыдущая сохранена на устройстве.');
      return null;
    }
    return tag;
  }

  // A delta is valid only for the exact ETag acknowledged by the server.
  let sentBase=null,legacySave=false,saveFailures=0;
  function compactPlayer(player,tag){
    if(!sentBase||sentBase.tag!==tag||sentBase.id!==player.id)return player;
    const {fullSave,...base}=player,changes={},remove=[];
    for(const [k,v] of Object.entries(fullSave)){
      if(JSON.stringify(v)!==JSON.stringify(sentBase.fullSave[k]))changes[k]=v;
    }
    for(const k of Object.keys(sentBase.fullSave))if(!Object.hasOwn(fullSave,k))remove.push(k);
    return {base,changes,remove};
  }
  async function syncNow(opts = {}) {
    if(!linked||transferring||localStorage.getItem('jelta_last_tg_id_v1')!==tgId)return false;
    if (!initialPullDone) {
      hasPendingLocalSync = true;
      return false;
    }
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (syncRetryTimer) { clearTimeout(syncRetryTimer); syncRetryTimer = null; }
    if (isSyncingNow) {
      queuedSync = true;
      return new Promise(resolve => { syncWaiters.push(resolve); });
    }
    isSyncingNow = true;
    let ok = false;
    try {
      const url = `${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`;
      saveStage='чтение версии';
      const tag = await versionForSave(url);
      if(!tag||localStorage.getItem('jelta_last_tg_id_v1')!==tgId)return false;
      const revAtStart = Number(CasinoApp.getState().saveRev) || 0;
      const net = CasinoApp.getState().duelNet || 0;
      saveStage='подготовка профиля';
      const payload=buildPlayerPayload();
      const fullBody=JSON.stringify(sanitizeFirebaseKeys(payload));
      const frozen=JSON.parse(fullBody);
      const bundle={format:'compact-v1',player:compactPlayer(frozen,tag)};
      try{bundle.card=sanitizeFirebaseKeys(buildLeaderboardPayload())}catch{}
      let playerBody=legacySave?fullBody:JSON.stringify(bundle);
      const compact=!legacySave&&playerBody.length<2600000;
      if(!compact)playerBody=fullBody;
      // Browsers silently reject fetch({ keepalive: true }) when body > 64KB! Only enable keepalive for <60KB payloads.
      const useKeepalivePlayer=!!opts.keepalive&&new Blob([playerBody]).size<60000;
      saveStage='запись профиля';
      let pRes = await window.jeltaData(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'If-Match':tag, 'X-Firebase-ETag':'true' },
          keepalive: useKeepalivePlayer,signal:window.jeltaTimeout(18000),
          body: playerBody
        });
      if(compact&&[400,413].includes(pRes.status)){
        legacySave=true;
        pRes=await window.jeltaData(url,{method:'PUT',headers:{'If-Match':tag},body:fullBody,signal:window.jeltaTimeout(18000)});
      }
      saveStatus=pRes.status;
      const newTag = pRes.headers.get('etag');
      playerVersion = pRes.ok && newTag ? {url,tag:newTag,net} : null;
      if (pRes.ok) {
        rememberBase(payload);
        saveFailures=0;
        sentBase=newTag?{tag:newTag,id:frozen.id,fullSave:frozen.fullSave}:null;
        if(!compact||legacySave||!bundle.card)try{
        const lbBody=JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()));
        window.jeltaData(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          keepalive: false,signal:window.jeltaTimeout(8000),
          body: lbBody
        }).catch(() => null);
        }catch{}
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
    } catch (error) {
      playerVersion=null;
      if(!saveStatus)saveStage+=' · '+(error?.name||'Error');
      hasPendingLocalSync = true;
    } finally {
      isSyncingNow = false;
      if (queuedSync) {
        queuedSync = false;
        ok=await syncNow();
      } else if (!ok && hasPendingLocalSync && !opts.keepalive) {
        syncRetryTimer = setTimeout(() => { if (hasPendingLocalSync) syncNow(); }, Math.min(30000,2500*2**Math.min(saveFailures++,4))+Math.random()*400);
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
    syncTimer = setTimeout(() => syncNow(), 1100);
  }

  async function pullFromCloud(opts = {}) {
    if (!linked||transferring||isPulling||(!initialPullDone&&!opts.isStartup))return false;
    const isStartup = Boolean(opts.isStartup);
    // Don't overwrite an unsent local bet or a freshly credited incoming mail transfer!
    if (!isStartup && (hasPendingLocalSync || (Date.now() - lastMailCreditAt < 10000))) return false;

    isPulling = true;
    let appliedRemote = false;
    let pendingRuns;
    try {
      const stCheck = CasinoApp.getState();
      const localTsCheck = Number(stCheck.updatedAt) || 0;
      // Lightweight 13-byte timestamp check on background polls so we don't redownload fullSave (~50-100KB) when unchanged
      if(!isStartup&&Object.hasOwn(opts,'remoteTs')){
        if(!(Number(opts.remoteTs)>localTsCheck))return false;
      }else if (!isStartup&&!opts.afterTradeConflict) {
        const tsRes = await window.jeltaData(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}/updatedAt.json`, { cache: 'no-store' });
        if (!tsRes.ok) return false;
        const remoteTs = Number(await tsRes.json()) || 0;
        if (!remoteTs || remoteTs <= localTsCheck) {
          return false;
        }
      }

      const profileUrl=cleanBaseUrl()+'/players/'+encodeURIComponent(playerId)+'.json';
      let res;
      for(let attempt=0;;attempt++){
        try{
          res=await window.jeltaData(profileUrl,{cache:'no-store',signal:window.jeltaTimeout(9000)});
          if(res.ok||res.status<500||!isStartup||attempt>=1)break;
        }catch(error){
          if(!isStartup||attempt>=1)throw error;
        }
        await new Promise(resolve=>setTimeout(resolve,300));
      }
      if(!res.ok)return false;
      const data = await res.json();
      // Re-check after network fetch: never overwrite a local sale/bet that happened while fetch was in flight!
      if (!isStartup && (hasPendingLocalSync||isSyncingNow||transferring)) return false;
      if(localStorage.getItem('jelta_last_tg_id_v1')!==tgId)return false;
      const st = CasinoApp.getState();
      const localTs = isStartup ? bootLocalTs : (Number(st.updatedAt) || 0);

      if (!data) {
        if(!isStartup||localStorage.getItem('jelta_tg_onboarded_v1')||
           localStorage.getItem('jelta_pending_creation')!==playerId)return false;
        initialPullDone=true;
        if(!await syncNow()){initialPullDone=false;return false}
        return false;
      }

      // Adopt canonical createdAt from cloud player record if present
      if (data.createdAt && Number(data.createdAt) > 0 && Number(data.createdAt) < createdAt) {
        createdAt = Number(data.createdAt);
        localStorage.setItem(CREATED_AT_KEY, String(createdAt));
      }

      if(data.revoked||data.banned||data.id!==playerId||Number(data.shortId)!==shortId||!data.fullSave||
          !Number.isSafeInteger(data.balance)||data.balance<0||data.duelLock?.until>Date.now())return false;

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
      const paymentChanged=(data.fullSave.transferSeq||0)!==(st.transferSeq||0);
      const previousBase=isStartup&&bootHadDirtyLocal&&localStorage.getItem('jelta_sync_base');
      const conflict=previousBase&&previousBase!==stamp(data);
      const canResumeLocal=Boolean(previousBase&&previousBase===stamp(data)&&!profileChanged&&
        !localIsEmpty&&localRevNow>cloudRev&&!paymentChanged&&(data.fullSave.duelNet||0)===(st.duelNet||0));
      const shouldAdoptCloud=!canResumeLocal&&(conflict||paymentChanged||Boolean(data.fullSave)&&!localHasUnsyncedAdvance&&(
        (data.fullSave.duelNet || 0) !== (st.duelNet || 0) ||
        (isStartup&&(profileChanged||localIsEmpty||!bootHadDirtyLocal||localTs===0||cloudHasMoreProgress||cloudTs>localTs+1500))||
            (!isStartup && (opts.afterTradeConflict&&cloudBase!==stamp(data)||
              ((cloudRev > 0 && localRevNow > 0) ? (cloudRev > localRevNow) : (cloudTs > localTs + 2500))))
      ));

      if (!isStartup&&!shouldAdoptCloud)return false;
      if(shouldAdoptCloud&&isStartup&&bootHadDirtyLocal&&!profileChanged&&!localIsEmpty)checkpoint('startup');
      const tag=res.headers.get('etag');
      playerVersion=tag?{url:profileUrl,tag,net:data.fullSave.duelNet||0}:null;
      rememberBase(data);
      pendingRuns=data;
      if (shouldAdoptCloud) {
        const merged = normalizeServerSave(data.fullSave);
        // Respect manual top-level balance/peakBalance edits in Firebase Console if present
        if (typeof data.balance === 'number' && data.balance !== merged.balance) {
          merged.balance = data.balance;
        }
        if (typeof data.peakBalance === 'number' && data.peakBalance !== merged.peakBalance) {
          merged.peakBalance = data.peakBalance;
        }
        CasinoApp.applyRemoteState(merged, cloudTs || Date.now());
        confirmedSave.snapshot=operationSnapshot(CasinoApp.getState());
        appliedRemote = true;
        initialPullDone = true;
        hasPendingLocalSync = false;
        {
          // Ensure public leaderboard card is populated for existing players without exposing playerId
          window.jeltaData(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()))
          }).catch(() => {});
        }
      } else {
        initialPullDone = true;
        if(localTs>cloudTs||hasPendingLocalSync){
          scheduleCloudSync();
        } else if (isStartup) {
          window.jeltaData(`${cleanBaseUrl()}/leaderboard/${shortId}.json?print=silent`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizeFirebaseKeys(buildLeaderboardPayload()))
          }).catch(() => {});
        }
      }
    } catch (_) {
      // Only a verified startSession may restart a failed initial load.
    } finally {
      isPulling = false;
    }
    if(isStartup&&initialPullDone&&pendingRuns){
      const {crashRun,minesRun,gramRun}=pendingRuns;
      if(crashRun)window.CasinoEggCrash?.recover(crashRun);
      if(minesRun)window.resumeMines?.(minesRun);
      if(gramRun)window.resumeGram?.(gramRun);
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

  const lbFind=document.getElementById('lbFind'),lbPeriod=document.getElementById('lbPeriod');
  lbFind.oninput=lbPeriod.onchange=()=>renderLeaderboardRows(cachedPlayers,1);

  function renderLeaderboardRows(players, page = lbPage) {
    if (!lbListEl) return;
    const pagEl = document.getElementById('leaderboardPagination');
    const myRankEl = document.getElementById('myRankBadge');
    const founderBoxEl = document.getElementById('founderLeaderboardRow');

    const founderPlayer = players.find(p => Number(p.shortId) === FOUNDER_SHORT_ID) || null;
    let regularPlayers = players.filter(p => Number(p.shortId) !== FOUNDER_SHORT_ID)
      .map(p => Number(p.shortId) === Number(shortId) ? { ...p, ...localAssets(CasinoApp.getState()) } : p);
    const scores = new Map(regularPlayers.map(p => [p, playerCapital(p)]));

    const metric=p=>lbPeriod.value==='balance'?scores.get(p).bal:lbPeriod.value==='count'?
      (p.ownedNfts?Object.values(p.ownedNfts).length:Number(p.nftsCount)||0):scores.get(p).netWorth;
    regularPlayers.sort((a,b)=>metric(b)-metric(a));
    const ranks=new Map(regularPlayers.map((p,i)=>[p,i+1]));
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
    const find=lbFind.value.trim().toLowerCase();
    if(find)regularPlayers=regularPlayers.filter(p=>find.startsWith('#')?String(p.shortId)===find.slice(1):String(p.nick||'').toLowerCase().includes(find)||String(p.shortId).includes(find));
    if (regularPlayers.length === 0) {
      lbListEl.innerHTML='<div class="activity-empty">'+(find?'Игрок не найден':'Пока нет игроков')+'</div>';
      if (pagEl) pagEl.innerHTML = '';
    } else {
      const totalPages = Math.max(1, Math.ceil(regularPlayers.length / LB_PER_PAGE));
      lbPage = Math.min(Math.max(1, page), totalPages);
      const startIdx = (lbPage - 1) * LB_PER_PAGE;
      const slice = regularPlayers.slice(startIdx, startIdx + LB_PER_PAGE);

      lbListEl.innerHTML = slice.map((p, idx) => {
        const rank=ranks.get(p);

        const rankCls = rank === 1 ? 'top-1' : rank === 2 ? 'top-2' : rank === 3 ? 'top-3' : '';
        const resolvedSid = (p.shortId && p.shortId >= 100 && p.shortId <= 9999) ? Number(p.shortId) : deriveShortId(p.id);
        const isMe = resolvedSid === Number(shortId);
        const dispNick = resolveDisplayNick(p.nick, resolvedSid);
        const sid = `<span class="lb-sid">#${resolvedSid}</span>`;
        const mainVal=metric(p);

        return `
          <div class="lb-row ${isMe ? 'is-me' : ''}">
            <div class="lb-rank ${rankCls}">#${rank}</div>
            <div class="lb-avatar clickable-player-avatar" data-profile-sid="${p.shortId}" title="Открыть профиль игрока">${p.avatarHtml || '🥚'}</div>
            <div class="lb-user">
              <span class="lb-nick">${formatColoredNick(dispNick, p.shortId, p.nickColor)}${isMe ? ' (Вы)' : ''}</span>
              ${sid}

            </div>
            <div class="lb-bal">
              <strong>${CasinoApp.formatNum(mainVal)}</strong>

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
  }

  let leaderboardRead = null;
  let leaderboardReadAt = 0;
  function readLeaderboard() {
    if (leaderboardRead && Date.now() - leaderboardReadAt < 60000) return leaderboardRead;
    leaderboardReadAt = Date.now();
    const request = window.jeltaData(`${cleanBaseUrl()}/leaderboard.json`, { cache: 'no-store' }).then(response => {
      if (!response.ok) throw new Error('Leaderboard unavailable');
      return response.json();
    });
    leaderboardRead = request;
    request.catch(() => { if (leaderboardRead === request) leaderboardRead = null; });
    return request;
  }

  async function refreshLeaderboard() {
    if (!lbListEl) return;
    if (!isCloudConfigured()) return;
    if (statusBadge) statusBadge.textContent = 'Облачный JSON • Онлайн';
    if (hintText) hintText.textContent = 'Общий рейтинг игроков (по 10 на странице) с их #ID для переводов.';
    lbListEl.innerHTML = '<div class="activity-empty jl-loading">Загрузка рейтинга…</div>';

    try {
      const modal = document.getElementById('leaderboardModal');
      const [snapshot, banRes] = await Promise.all([
        readLeaderboard(),
        window.jeltaData(`${cleanBaseUrl()}/banned_sids.json`, { cache: 'no-store' }).catch(() => null),
        modal && !modal.classList.contains('hidden')
          ? window.jeltaData(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' }).then(updatePromoSnapshot).catch(() => null)
          : null
      ]);
      const data = structuredClone(snapshot);
      if (banRes && banRes.ok) {
        const banObj = await banRes.json().catch(() => null);
        if (banObj && typeof banObj === 'object' && !banObj.error) {
          remoteBannedSids = new Set(Object.keys(banObj).filter(k => banObj[k] === true).map(Number));
        }
      }
      if (data && typeof data.error === 'string') {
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
        if(!Number.isSafeInteger(sidNum)||sidNum<100||sidNum>9999||BANNED_SHORT_IDS.has(sidNum)||remoteBannedSids.has(sidNum)||isInactiveGhost(p))continue;
        p.shortId=sidNum;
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
      lbListEl.innerHTML='<div class="activity-empty">Не удалось загрузить топ. <button type="button" class="btn-secondary btn-sm">Повторить</button></div>';
      lbListEl.querySelector('button').onclick=refreshLeaderboard;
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
      return def&&!def.custom&&!item.soulbound&&!CasinoNFTs.isHolidayLimited(item.id);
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
                <strong>От ${escapeHtml(msg.fromNick||'Игрок')} (#${Number(msg.fromShortId)||0})</strong>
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
            const whoSid=Number(liveP?.redeemedBy||msg.redeemedBy)||0;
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
                  <strong>Кому #${Number(msg.toShortId)||0} (${escapeHtml(msg.toNick||'Игрок')})</strong>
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
  let lastFullInboxAt = 0;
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
    if (!linked||transferring||isFetchingMail||!initialPullDone)return;
    isFetchingMail = true;
    try {
      const mailModal = document.getElementById('mailModal');
      const isMailOpen = Boolean(mailModal && !mailModal.classList.contains('hidden'));
      const fetchFull = Boolean(markSeen || opts.full || isMailOpen);
      // Older pending transfers can sit behind the latest 20 receipts.
      const readFullInbox=fetchFull||Date.now()-lastFullInboxAt>=300000;
      const inboxUrl = readFullInbox
        ? `${cleanBaseUrl()}/mail/${shortId}/inbox.json`
        : `${cleanBaseUrl()}/mail/${shortId}/inbox.json?orderBy=%22$key%22&limitToLast=20`;
      const reqs = [!readFullInbox&&Object.hasOwn(opts,'inbox')
        ? Promise.resolve({ok:true,json:async()=>opts.inbox})
        : window.jeltaData(inboxUrl, { cache: 'no-store' })];
      if (fetchFull) {
        reqs.push(window.jeltaData(`${cleanBaseUrl()}/mail/${shortId}/outbox.json`, { cache: 'no-store' }));
        reqs.push(window.jeltaData(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' }).catch(() => null));
      }
      const [inRes, outRes, prRes] = await Promise.all(reqs);
      if(!inRes.ok)return;
      const inData = await inRes.json();
      if(readFullInbox)lastFullInboxAt=Date.now();
      if (fetchFull) {
        const outData = outRes ? await outRes.json() : null;
        await updatePromoSnapshot(prRes);
        cachedOutbox = outData ? Object.values(outData).filter(Boolean).sort((a, b) => (b.t || 0) - (a.t || 0)) : [];
      }
      cachedInbox=Object.entries(inData||{}).filter(([id,m])=>m?.txId===id&&/^[a-zA-Z0-9_-]{1,140}$/.test(id)&&(!m.toShortId||Number(m.toShortId)===shortId)).map(([,m])=>m).sort((a,b)=>b.t-a.t);

      // Only display a receipt after the Worker has committed both the mail and the save.
      for (const msg of cachedInbox) {
        if (msg.credited || msg.duelLock?.until > Date.now()) continue;
        if (!(msg.amount>0 || msg.nfts?.length || msg.nftId)) continue;
        const data=await trade({action:'receive',id:msg.txId});
        if (data?.received!==msg.txId) continue;
        msg.credited=true;
        claimedMail.add(msg.txId);
        saveMailSets();
        lastMailCreditAt=Date.now();
        const parts=[];
        if(msg.amount>0)parts.push('+'+CasinoApp.formatNum(msg.amount)+' 🥚');
        if(msg.nfts?.length||msg.nftId)parts.push('NFT ×'+(msg.nfts?.length||1));
        const source=isMarketSaleMail(msg)?'Продажа на маркете':msg.kind==='refund'?'Возврат средств':'Перевод от '+(msg.fromNick||'игры');
        CasinoApp.toast(source+': '+parts.join(' и '),'win');
        CasinoAudio.winTier(35);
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
      const targetShort = /^[1-9]\d{2,3}$/.test(rawTo)?Number(rawTo):0;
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
      const st = CasinoApp.getState();
      const rawNote = transferNoteInput ? [...transferNoteInput.value.trim()].slice(0, 100).join('') : '';
      const txId='tx_'+Date.now()+'_'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');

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
      if(!linked||!initialPullDone||transferring)return;
      if(!Number.isSafeInteger(amt)||amt>st.balance||amt<0||amt!==Number(transferAmountInput?.value||0)){
        CasinoApp.toast('Проверь сумму и доступный баланс','error');return;
      }
      if(nftItems.length!==selectedTransferNftUids.size||nftItems.length>100||nftItems.some(x=>window.CasinoNFTs?.isHolidayLimited(x.id)||x.soulbound)){
        CasinoApp.toast('Проверь выбранные NFT. Можно отправить до 100 доступных яиц.','error');return;
      }
      const recipient=await window.jeltaData(cleanBaseUrl()+'/leaderboard/'+targetShort+'.json',{cache:'no-store'});
      const profile=recipient.ok?await recipient.json():null;
      if(Number(profile?.shortId)!==targetShort||profile.deletedAt||profile.hidden&&targetShort!==716){
        CasinoApp.toast('Не удалось подтвердить получателя. Проверь ID.','error');return;
      }
      const nick=resolveDisplayNick(profile.nick,targetShort);
      const what=[amt?CasinoApp.formatNum(amt)+' 🥚':'',nftList.length?'NFT ×'+nftList.length:''].filter(Boolean).join(' и ');
      if(!confirm('Отправить '+what+' игроку '+nick+' (#'+targetShort+')?'+(rawNote?'\n'+rawNote:'')))return;
      const profileChanges=backgroundProfileChanges();
      if(!linked||!initialPullDone||connecting)return;
      if((profileChanges===null&&(!await readyForTransaction()||hasPendingLocalSync||isSyncingNow))||isPulling||transferring){
        CasinoApp.toast('Сохранение ещё не завершено. Перевод не отправлен.','error');return;
      }
      const rev=JSON.parse(cloudBase||'null')?.[1]??(CasinoApp.getState().saveRev||0);
      transferring=true;
      gateState('Отправляем перевод…');
      let sent=false,uncertain=false;
      try{
        const result=await serverCall('send',{txId,rev,amount:amt,to:targetShort,note:rawNote,items:nftItems.map(n=>n.uid)},35000);
        sent=result.txId===txId;
      }catch(e){uncertain=!e.status||e.status>=500}
      try{
        playerVersion=null;
        const latest=await window.jeltaData(cleanBaseUrl()+'/players/'+encodeURIComponent(playerId)+'.json',{cache:'no-store',signal:window.jeltaTimeout(12000)});
        const saved=latest.ok?await latest.json():null;
        if(!saved?.fullSave||saved.id!==playerId||saved.duelLock?.until>Date.now())throw Error('Not ready');
        sent=sent||saved.fullSave.gameHistory?.some(op=>op.duelId===txId);
        if(uncertain&&!sent)throw Error('Check receipt');
        if(sent||saved.fullSave.transferSeq!==(st.transferSeq||undefined)){
          acceptOperationProfile(saved,profileChanges||{});
          window.CasinoNFTs?.refreshAll();
        }
      }catch{
        gateState('Не удалось сверить перевод. Загрузи профиль заново и проверь исходящие перед повтором.','Обновить профиль',()=>location.reload());
        return;
      }
      transferring=false;
      gate.close();
      if(!sent){CasinoApp.toast('Перевод отклонён. Проверь баланс, получателя и выбранные NFT.','error');return}
      selectedTransferNftUids.clear();
      notifyGameEvent('mail',targetShort,txId);
      CasinoAudio.chip();
      CasinoApp.toast('Отправлено '+what+' игроку '+nick+' (#'+targetShort+')','win');
      if(transferNoteInput)transferNoteInput.value='';
      if(transferAmountInput)transferAmountInput.value='';
      if(transferNoteCount)transferNoteCount.textContent='0/100';
      renderTransferNftPicker();
      fetchMail(true);
      refreshLeaderboard();
      }catch{
        CasinoApp.toast('Не удалось проверить перевод. Проверь исходящие.','error');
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

  if (copyShortIdBtn) {
    copyShortIdBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(`#${shortId}`).catch(() => {});
      CasinoApp.toast(`ID для переводов скопирован: #${shortId}`, 'win');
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
    const fee = 0;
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
      return def&&!def.custom&&!item.soulbound&&!CasinoNFTs.isHolidayLimited(item.id);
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
      if (!el.dataset.loaded) el.innerHTML = '<div class="activity-empty jl-loading">Загрузка промокодов…</div>';
    });
    try {
      const res = await window.jeltaData(`${cleanBaseUrl()}/promos.json`, { cache: 'no-store' });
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
        CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(eggsToPay)})`, 'error');
        return;
      }

      promoCreateBtn.disabled = true;
      try {
        const checkRes = await window.jeltaData(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, { cache: 'no-store' });
        const existing = await checkRes.json();
        if (existing) {
          CasinoApp.toast('Такой промокод уже существует — выберите другое название', 'error');
          return;
        }
        const data=await trade({action:'promo',code,price:eggsVal,uid:nftItem?.uid||null,maxUses,require100Games:!!promoRequire100Input?.checked});
        if(!data)return;
        livePromosByCode[code]=data.promo;
        selectedPromoNftUid=null;
        fetchMail(false,{full:true});
        const copied=await navigator.clipboard?.writeText(code).then(()=>true).catch(()=>false);
        CasinoAudio.winTier(35);
        CasinoApp.toast('Промокод '+code+(copied?' создан и скопирован!':' создан!'),'win');
        renderPromoNftPicker();
        updatePromoCostUI();
        refreshLeaderboard();
      } catch (_) {
        CasinoApp.toast('Не удалось создать промокод. Проверь раздел «Мои промокоды».','error');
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
        const res = await window.jeltaData(`${cleanBaseUrl()}/promos/${encodeURIComponent(code)}.json`, { cache: 'no-store' });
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

        const data=await trade({action:'redeem',code,price:promo.eggs||0,nftId:promo.nftId||null});
        if(!data)return;
        livePromosByCode[code]=data.promo;
        const parts=[];
        if(promo.eggs)parts.push('+'+CasinoApp.formatNum(promo.eggs)+' золотых яиц');
        if(promo.nftId)parts.push('NFT «'+(promo.nftName||promo.nftId)+'»');
        markDeviceRedeemedPromo(code);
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
      const res = await window.jeltaData(`${cleanBaseUrl()}/leaderboard.json`, { cache: 'no-store' });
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
      const res = await window.jeltaData(`${cleanBaseUrl()}/chat.json?orderBy=%22$key%22&limitToLast=${chatLimit}`, { cache: 'no-store' });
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
            if(!Number.isSafeInteger(+m.shortId)||+m.shortId<=0||typeof m.text!=='string')continue;
            m.shortId=+m.shortId;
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
            const dt=chatTimeFormat.format(Number.isFinite(+m.t)&&Math.abs(+m.t)<8640000000000000?+m.t:Date.now());
            const avHtml = window.CasinoNFTs?.renderAvatarSVG ? window.CasinoNFTs.renderAvatarSVG(chatAvId, 26) : '🥚';
            const chatPinnedIds = Array.isArray(m.pinnedNftIds)
              ? m.pinnedNftIds.slice(0, 1)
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
                const result = await window.jeltaData(`${cleanBaseUrl()}/chat/${encodeURIComponent(key)}.json`, {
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
      .map(uid => st.nfts.slice(6).find(x => x.uid === uid)?.id)
      .filter(Boolean)
      .slice(0, 1);
    const pinnedNftId = pinnedNftIds[0] || null;
    const msgId = `m_${now}_${Math.random().toString(36).slice(2, 6)}`;
    chatInput.value = '';
    try {
      const response=await window.jeltaData(cleanBaseUrl()+'/chat/'+msgId+'.json', {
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
      if(!response.ok)throw Error('Message unavailable');
      CasinoAudio.chip();
      await fetchChat(true);
    } catch (_) {
      if(!chatInput.value)chatInput.value=text;
      CasinoApp.toast('Сообщение не отправлено. Проверь соединение.','error');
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
      const res = await window.jeltaData(url, { cache: 'no-store' });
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
      await window.jeltaData(url, {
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
    container.replaceChildren();
    for(const item of owned.slice(0,6)){
      const def = item && window.CasinoNFTs?.getNftDef(item.id);
      if (!def) continue;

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

  const backToTopList = document.getElementById('backToTopList');
  const topList = document.getElementById('leaderboardModal');
  backToTopList.onclick = () => {
    if (backToTopList.hidden) return;
    CasinoAudio.chip();
    ++profileRequest;
    // Restore the existing list without refreshing or resetting its active filter.
    (pubProfModalEl.classList.contains('from-nfts')?document.getElementById('nftModal'):topList).classList.remove('hidden');
    CasinoApp.closeModal('publicProfileModal');
  };

  async function openPublicPlayerProfile(targetSid, fromTop = false) {
    const sid = Number(targetSid) || 0;
    if (!sid || !pubProfModalEl) return;
    const request = ++profileRequest;
    const fromNfts=fromTop==='nfts';
    backToTopList.hidden=!fromTop;
    backToTopList.ariaLabel=fromNfts?'Вернуться к NFT':'Вернуться в лидерборд';
    pubProfModalEl.classList.toggle('from-nfts',fromNfts);
    pubProfModalEl.classList.toggle('from-top-list',fromTop===true);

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
        createdAt,hideStats:!!st.profile.hideStats,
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
              <div class="pub-prof-kpi"><div class="pub-prof-kpi-lbl">Баланс</div><div class="pub-prof-kpi-val">${CasinoApp.formatNum(bal)}</div></div>
              <div class="pub-prof-kpi"><div class="pub-prof-kpi-lbl">NFT</div><div class="pub-prof-kpi-val">${CasinoApp.formatNum(nftWorth)}</div></div>
            </div>
            <small>${Number(prof.createdAt)>0?'В игре с '+new Date(+prof.createdAt).toLocaleDateString('ru-RU'):''}${prof.hideStats&&!isMe?'':' · Игр '+CasinoApp.formatNum(prof.gamesPlayed||0)}</small>
            ${isMe?'<p class="subtle-hint">Зажми яйцо для перемещения.</p>':'<div class="jl-gifts"><button data-gift>Подарить</button><button data-pay>Перевести</button><button data-barter>Предложить обмен</button></div>'}
            ${badges?'<div class="studio-badges" aria-label="Эксклюзивные аватарки">'+badges+'</div>':''}
          </div>
        `;
        window.CasinoNFTs?.applyProfileColor(pubProfHeroEl,prof.profileColor);
        function paintPins(data,list){
          showProfilePins(pubProfHeroEl.querySelector('.profile-floats'),data,list);
          pubProfHeroEl.querySelector('.nick-egg')?.remove();
          const pin=data.profilePins?.[0];
          const egg=pin&&list.slice(6).find(x=>x.id===pin.id&&Number(x.serial)===Number(pin.serial));
          const def=egg&&window.CasinoNFTs?.getNftDef(egg.id);
          if(!def)return;
          const btn=document.createElement('button');
          btn.className='nick-egg';btn.type='button';btn.title=def.name;
          btn.innerHTML=CasinoNFTs.renderNftSVG(def,26);
          btn.onclick=()=>CasinoNFTs.openHoloInspector(def,egg.serial,egg.backdropId);
          document.getElementById('pubProfNick').append(btn);
        }
        paintPins(prof,owned);
        if(pubProfNftGridEl.jlOrder)pubProfNftGridEl.removeEventListener('orderchange',pubProfNftGridEl.jlOrder);
        pubProfNftGridEl.jlOrder=()=>{
          if(!isMe)return;
          const st=CasinoApp.getState(),data=localAssets(st);
          if(!data.profilePins.length)st.profile.pinnedNfts=[];
          paintPins(data,data.ownedNfts);
        };
        pubProfNftGridEl.addEventListener('orderchange',pubProfNftGridEl.jlOrder);
        if(!isMe){
          const transfer=gift=>{
            CasinoApp.openModal('mailModal');
            document.querySelector('[data-msub="send"]').click();
            const field=document.getElementById('transferToInput');
            field.value=sid;field.dispatchEvent(new Event('input',{bubbles:true}));
            if(gift)document.getElementById('transferNftPicker')?.scrollIntoView({block:'center'});
          };
          pubProfHeroEl.querySelector('[data-gift]').onclick=()=>transfer(true);
          pubProfHeroEl.querySelector('[data-pay]').onclick=()=>transfer(false);
          pubProfHeroEl.querySelector('[data-barter]').onclick=()=>{
            pubProfTabsEl.querySelector('[data-pubtab="nfts"]').click();
            pubProfNftGridEl.scrollIntoView({block:'center'});
            CasinoApp.toast(owned.length?'Выбери яйцо и нажми «Оффер»':'У игрока нет доступных NFT','info');
          };
        }
      }

      function drawGrid(owned){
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
                if(isMe){CasinoNFTs.inspectOwned(card.jlItem);card.querySelector('.jl-ribbon')?.remove()}
                CasinoAudio.chip();
                if (window.CasinoNFTs?.openHoloInspector) {
                  window.CasinoNFTs.openHoloInspector(def, Number(it.serial) || 0, it.backdropId || null);
                }
              });
              const tile=document.createElement('div');tile.className='jl-profile-tile';
              tile.append(card);
              if(isMe){
                const st=CasinoApp.getState();
                const original=st.nfts.find(x=>x.id===it.id&&Number(x.serial)===Number(it.serial));
                if(!original)continue;
                tile.dataset.uid=original.uid;card.jlItem=original;
                if(original.unseen)card.insertAdjacentHTML('beforeend','<small class="jl-ribbon">Новое</small>');
              }else{
                const action=document.createElement('button');action.type='button';
                action.className='jl-offer';action.disabled=CasinoNFTs.isHolidayLimited(it.id);action.textContent=action.disabled?'Лимитка':'Оффер';
                action.onclick=()=>CasinoNFTs.openOfferModal({def,serial:Number(it.serial)||0,ownerNick:dispNick,ownerSid:sid,backdropId:it.backdropId});
                tile.append(action);
              }
              frag.append(tile);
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

      }
      const bar=document.getElementById('albumBar');
      let active=-1;
      function refreshAlbums(){
        const data=isMe?localAssets(CasinoApp.getState()):prof;
        const list=isMe?data.ownedNfts:owned;
        const albums=Array.isArray(data.albums)?data.albums:[];
        bar.replaceChildren();
        const button=(label,action,on=false)=>{
          const b=document.createElement('button');
          b.type='button';b.textContent=label;b.onclick=action;b.classList.toggle('active',on);bar.append(b);
        };
        const select=i=>{active=i;refreshAlbums()};
        button('Все',()=>select(-1),active===-1);
        albums.forEach((a,i)=>button(a.name,()=>select(i),active===i));
        if(isMe){
          button('+ Создать',()=>editAlbum(-1));
          if(active>=0)button('Изменить',()=>editAlbum(active));
        }
        const keys=active<0?null:new Set(albums[active]?.items||[]);
        pubProfNftGridEl.dataset.filtered=String(!!keys);
        drawGrid(keys?list.filter(x=>keys.has(x.id+'#'+(Number(x.serial)||0))):list);
      }
      function editAlbum(index){
        const st=CasinoApp.getState(),albums=st.profile.albums||[],a=albums[index];
        const chosen=new Set(a?.uids||[]),dlg=document.createElement('dialog');
        dlg.className='album-editor';
        dlg.innerHTML='<form><input required maxlength="32" placeholder="Название коллекции" aria-label="Название коллекции"><section></section><footer><button type="button">Отмена</button><button type="submit" class="active">Сохранить</button></footer></form>';
        const input=dlg.querySelector('input'),section=dlg.querySelector('section');
        input.value=a?.name||'';
        for(const it of st.nfts){
          const def=CasinoNFTs.getNftDef(it.id);
          if(!def)continue;
          const label=document.createElement('label'),check=document.createElement('input');
          check.type='checkbox';check.checked=chosen.has(it.uid);check.value=it.uid;
          label.innerHTML=CasinoNFTs.renderNftSVG(def,36);
          label.prepend(check);label.append(def.name+' #'+it.serial);section.append(label);
        }
        function commit(selected){
          st.profile.albums=albums;active=selected;
          CasinoApp.saveState();dlg.close();refreshAlbums();window.CasinoCloud?.syncNow?.();
        }
        dlg.querySelector('button').onclick=()=>dlg.close();
        dlg.querySelector('form').onsubmit=e=>{
          e.preventDefault();
          const name=input.value.trim(),uids=Array.from(section.querySelectorAll(':checked'),x=>x.value);
          if(!name||!uids.length){CasinoApp.toast('Введи название и выбери хотя бы один NFT','info');return}
          const i=a?index:albums.length;
          albums[i]={name,uids};commit(i);
        };
        if(a){
          const del=document.createElement('button');del.type='button';del.textContent='Удалить';
          del.onclick=()=>{if(confirm('Удалить подборку? NFT останутся в инвентаре.')){albums.splice(index,1);commit(-1)}};
          dlg.querySelector('footer').prepend(del);
        }
        dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
      }
      refreshAlbums();
      // Tab 2: Farm Records only
      if (pubProfRecordsGridEl) {
        pubProfRecordsGridEl.innerHTML = `
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🐤</div><div class="pub-prof-rec-lbl">Флэппи</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.flappyBest) || 0)} труб</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🍳</div><div class="pub-prof-rec-lbl">Башня</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.towerBest) || 0)} эт.</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">🥞</div><div class="pub-prof-rec-lbl">Омлет</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.panflipBest) || 0)} бр.</div></div>
          <div class="pub-prof-rec-card"><div class="pub-prof-rec-ico">👆</div><div class="pub-prof-rec-lbl">Кликер</div><div class="pub-prof-rec-val">${CasinoApp.formatNum(Number(prof.clicks) || 0)}</div></div>
        `;
      }
      if(prof.hideStats&&!isMe)pubProfRecordsGridEl.textContent='Игрок скрыл статистику';
    };

    if (p) {
      renderProfileData(p);
      CasinoApp.openModal('publicProfileModal');
    } else {
      if (pubProfNftCountEl) pubProfNftCountEl.textContent = '0';
      if (pubProfHeroEl) pubProfHeroEl.innerHTML = '<div class="subtle-hint jl-loading">Загрузка профиля…</div>';
      document.getElementById('albumBar').replaceChildren();
      if (pubProfNftGridEl) pubProfNftGridEl.innerHTML = '';
      if (pubProfRecordsGridEl) pubProfRecordsGridEl.innerHTML = '';
      CasinoApp.openModal('publicProfileModal');
      try {
        const res = await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${encodeURIComponent(sid)}.json`, { cache: 'no-store' });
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
      openPublicPlayerProfile(sid,target.closest('#nftModal')?'nfts':!!target.closest('#leaderboardModal'));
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
  async function readyForTransaction(){
    if(hasPendingLocalSync||isSyncingNow||localStorage.getItem(DIRTY_SAVE_KEY)){
      saveStatus=0;
      if(await syncNow())return true;
      if(saveStatus===412||saveStatus>=500){
        playerVersion=null;
        await new Promise(resolve=>setTimeout(resolve,300));
        return syncNow();
      }
      return false;
    }
    // The trade endpoint checks the loaded revision and locks the profile atomically.
    return linked&&initialPullDone;
  }
  async function trade(request){
    const incoming=request.action==='receive',round=request.action==='round';
    if(transferring||!linked||!initialPullDone||isPulling||connecting){
      if(incoming)return;
      CasinoApp.toast('Идёт обновление профиля. Повтори через несколько секунд.','info');
      return;
    }
    const st=CasinoApp.getState();
    const profileChanges=backgroundProfileChanges();
    if((profileChanges===null&&(!await readyForTransaction()||hasPendingLocalSync||isSyncingNow))||transferring||isPulling){
      if(incoming)return;
      const hint=saveStatus ? ' Код сохранения: '+saveStatus+'.' : ' Этап: '+(saveStage||'синхронизация профиля')+'.';
      CasinoApp.toast('Не удалось подтвердить сохранение. Сделка не началась.'+hint,'error');
      return;
    }
    const rev=JSON.parse(cloudBase||'null')?.[1]??(st.saveRev||0);
    transferring=true;
    gateState(round?'Подтверждаем ставку…':incoming?'Зачисляем перевод…':request.action==='refill'?'Пополняем баланс…':'Проверяем сделку…');
    try{
      const data=await serverCall('trade',{...request,rev},38000);
      playerVersion=null;
      const res=round?null:await window.jeltaData(cleanBaseUrl()+'/players/'+encodeURIComponent(playerId)+'.json',{cache:'no-store',signal:window.jeltaTimeout(14000)});
      const player=round?data.player:res.ok?await res.json():null;
      if(player?.id!==playerId||!player.fullSave||player.fullSave.transferSeq<data.seq||!player.fullSave.transferSeq)throw Error('Refresh');
      acceptOperationProfile(player,profileChanges||{});
      if(round){
        if(request.stake||request.game==='crashEnd')try{window.CasinoNFTs?.refreshAll()}catch{}
        return data;
      }
      if(data.offer)notifyGameEvent('offer',data.offer.to,data.offer.id);
      if(data.mail)notifyGameEvent('mail',data.mail.to,data.mail.txId);
      window.CasinoNFTs?.refreshAll();
      refreshLeaderboard();
      return data;
    }catch(error){
      if([400,403,404,409].includes(error.status)){
        if(incoming)return;
        if(error.status===409){
          transferring=false;
          await pullFromCloud({afterTradeConflict:true});
        }
        CasinoApp.toast(error.status===403?'Проверь вход в Telegram и доступ к торговле.':'Условия сделки изменились. Обнови список и проверь баланс.','error');
        return;
      }
      gateState('Не удалось подтвердить результат сделки. Обнови профиль и проверь историю перед повтором.','Обновить профиль',()=>location.reload());
      return;
    }finally{
      if(gateBtn.hidden){transferring=false;gate.close()}
    }
  }
  window.CasinoCloud = {
    refreshJtaMail:()=>fetchMail(false,{full:true}),
    trade,
    crashWait:id=>serverCall('trade',{action:'crashWait',id},24000),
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

    postFeed,
    openMail: () => { renderMailLists(); if(document.querySelector("#mailSubtabs .active")?.dataset.msub==="send") renderTransferNftPicker(); fetchMail(true); },
    openLeaderboard: async () => {
      if (hasPendingLocalSync) await syncNow();
      else await pullFromCloud();
      refreshLeaderboard();
    },

    openPromo: () => { renderPromoNftPicker(); updatePromoCostUI(); },
    openChat: () => { fetchChat(true); }
  };

  CasinoApp.onHistoryChange((hist, isRemote) => {
    if (!isRemote) scheduleCloudSync();
  });

  // ==================== FOUNDER-ONLY ADMIN PANEL (#716 ONLY) ====================
  async function executeSelfDelete(reason) {
    try {
      await Promise.all([
        window.jeltaData(`${cleanBaseUrl()}/players/${encodeURIComponent(playerId)}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: playerId, nick: 'DELETED', balance: 0, revoked: true, banned: true, deletedAt: Date.now() })
        }),
        window.jeltaData(`${cleanBaseUrl()}/leaderboard/${shortId}.json`, {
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
    for(const key of ['jelta_sync_base','jelta_recovery_v1','jelta_pending_creation'])localStorage.removeItem(key);
    localStorage.removeItem(CLAIMED_MAIL_KEY);
    localStorage.removeItem(SEEN_MAIL_KEY);
    CasinoApp.toast(reason || 'Аккаунт удалён администратором', 'error');
    setTimeout(() => location.reload(), 900);
  }

  async function checkAdminActions(received) {
    if(!linked||transferring||!initialPullDone)return;
    // Founder #716 is 100% immune to remote admin actions
    if (shortId === 716 || (CasinoApp.isFounder && CasinoApp.isFounder())) return;
    try {
      const {sid,actions}=received||await serverCall('moderation');
      if(sid!==shortId||!linked)return;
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
        const res = await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${num}.json`, { cache: 'no-store' });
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
                await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${num}.json`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ownedNfts: remNfts, nftsCount: remNfts.length, nftWorth: nextWorth })
                });
                if (def && def.maxSupply) {
                  try {
                    const stRes = await window.jeltaData(`${cleanBaseUrl()}/limited_stock/${encodeURIComponent(n.id)}.json`, { cache: 'no-store' });
                    const stRec = await stRes.json();
                    if (stRec && Array.isArray(stRec.usedSerials)) {
                      const nextUsed = stRec.usedSerials.filter(s => Number(s) !== Number(n.serial));
                      await window.jeltaData(`${cleanBaseUrl()}/limited_stock/${encodeURIComponent(n.id)}.json`, {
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
      const id='adm_'+Date.now()+'_'+crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
      await serverCall('moderation',{id,sid:Number(targetSid),action:payload});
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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
        await queueAdminAction(currentTarget.shortId,{type:'delete_account'});
        await Promise.all([
          window.jeltaData(`${cleanBaseUrl()}/banned_sids/${currentTarget.shortId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: 'true'
          }),
          window.jeltaData(`${cleanBaseUrl()}/leaderboard/${currentTarget.shortId}.json`, {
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

  startSession();

  // One authenticated poll replaces timestamp, inbox and moderation requests.
  let pulseRunning=false;
  async function pollChanges(){
    if(pulseRunning||!linked||transferring||!initialPullDone||document.visibilityState!=='visible')return;
    pulseRunning=true;
    const current=playerId;
    try{
      const response=await window.jeltaData(cleanBaseUrl()+'/pulse.json',{cache:'no-store'});
      if(!response.ok)throw Error('Pulse unavailable');
      const data=await response.json();
      if(current!==playerId||data.sid!==shortId||!linked)return;
      const updated=await pullFromCloud({remoteTs:data.updatedAt});
      if(updated&&!document.getElementById('leaderboardModal')?.classList.contains('hidden'))refreshLeaderboard();
      if(current!==playerId||!linked)return;
      await checkAdminActions(data.moderation);
      if(current===playerId&&linked)await fetchMail(false,{inbox:data.inbox});
    }catch{
      if(current===playerId&&linked){await pullFromCloud();fetchMail(false);checkAdminActions();}
    }finally{pulseRunning=false;}
  }
  setInterval(pollChanges,30000);

  // Flush pending local changes when switching away / locking phone; pull latest when returning
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (hasPendingLocalSync) syncNow({ keepalive: true });
    } else if (document.visibilityState === 'visible') {
      if(hasPendingLocalSync){syncNow();return}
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
      if(!connecting&&!linked)startSession();
    } else if (hasPendingLocalSync) {
      syncNow();
    }
  });

  // Fast chat refresh ONLY while the chat modal is open (8s)
  setInterval(() => {
    if(!linked||!initialPullDone||document.visibilityState!=='visible')return;
    const chatModalEl = document.getElementById('chatModal');
    if (chatModalEl && !chatModalEl.classList.contains('hidden')) {
      fetchChat(false);
    }
  }, 8000);
  // Keep the unread indicator, but avoid frequent polling of closed chat.
  setInterval(()=>{
    if(linked&&initialPullDone&&document.visibilityState==='visible'&&document.getElementById('chatModal')?.classList.contains('hidden'))fetchChat(false);
  },120000);
})();
