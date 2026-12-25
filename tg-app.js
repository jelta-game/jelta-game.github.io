// JELTA — Telegram Mini App SDK Integration (@jelta_game_bot)
// Automatically enhances the app inside Telegram (fullscreen expand, anti-swipe-close, theme colors, haptic feedback, Telegram ID helper).
// Safe no-op when opened in a regular web browser.
(() => {
  const tg = window.Telegram && window.Telegram.WebApp;
  const isMiniApp = Boolean(tg && (tg.initData || (tg.initDataUnsafe && tg.initDataUnsafe.user)));
  const tgUser = (isMiniApp && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : null;
  const tgId = tgUser && tgUser.id ? String(tgUser.id) : null;
  const isLocalPreview = (
    window.location.protocol === 'file:' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === 'localhost'
  );
  const isBrowserLocked = !isMiniApp && !isLocalPreview;

  function buildDisplayName(u) {
    if (!u) return '';
    const first = String(u.first_name || '').trim();
    const uname = String(u.username || '').trim();
    const raw = first || uname || '';
    return raw.slice(0, 18);
  }

  const vibrationKey = 'jelta_vibration_v1';
  let vibrationOn = true;
  try { vibrationOn = localStorage.getItem(vibrationKey) !== 'off'; } catch (_) {}
  const vibrationBtn = document.getElementById('vibrationToggle');
  if (vibrationBtn) {
    function syncVibrationButton() {
      vibrationBtn.setAttribute('aria-pressed', String(vibrationOn));
      vibrationBtn.title = vibrationOn ? 'Выключить вибрацию' : 'Включить вибрацию';
    }
    syncVibrationButton();
    vibrationBtn.addEventListener('click', () => {
      vibrationOn = !vibrationOn;
      try { localStorage.setItem(vibrationKey, vibrationOn ? 'on' : 'off'); } catch (_) {}
      syncVibrationButton();
      if (vibrationOn) hapticImpact();
      CasinoApp.toast(vibrationOn ? 'Вибрация включена' : 'Вибрация выключена');
    });
  }

  function hapticImpact(style = 'light') {
    if (!vibrationOn) return;
    try {
      if (isMiniApp && tg.HapticFeedback && tg.HapticFeedback.impactOccurred) {
        tg.HapticFeedback.impactOccurred(style);
      }
    } catch (_) {}
  }

  function hapticNotify(type = 'success') {
    if (!vibrationOn) return;
    try {
      if (isMiniApp && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred) {
        tg.HapticFeedback.notificationOccurred(type);
      }
    } catch (_) {}
  }

  if (isMiniApp) {
    // Isolate sessions when switching between multiple Telegram accounts on the SAME phone
    // (Telegram shares one WebView localStorage across all logged-in accounts!)
    if (tgId) {
      try {
        const LAST_TG_KEY = 'jelta_last_tg_id_v1';
        const prevTgId = localStorage.getItem(LAST_TG_KEY);
        if (prevTgId && prevTgId !== tgId) {
          [
            'jelta_player_id_v1',
            'jelta_short_id_v1',
            'jelta_casino_v3',
            'jelta_created_at_v1',
            'jelta_tg_onboarded_v1',
            'jelta_dirty_save_v1',
            'jelta_claimed_mail_v1',
            'jelta_seen_mail_v1',
            'jelta_bank_local_v1'
          ].forEach(k => localStorage.removeItem(k));
          localStorage.setItem(LAST_TG_KEY, tgId);
          window.location.reload();
          return;
        }
        if (!prevTgId) {
          localStorage.setItem(LAST_TG_KEY, tgId);
        }
      } catch (_) {}
    }

    try {
      tg.ready();
      tg.expand();
      if (typeof tg.disableVerticalSwipes === 'function') tg.disableVerticalSwipes();
      if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#12100e');
      if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#12100e');
      if (typeof tg.setBottomBarColor === 'function') tg.setBottomBarColor('#12100e');
    } catch (_) {}

    document.body.classList.add('is-tg-miniapp');

    // Sync Telegram safe-area insets for notches / fullscreen header
    const applySafeArea = () => {
      try {
        const topSafe = (tg.safeAreaInset && tg.safeAreaInset.top) || 0;
        const contentTop = (tg.contentSafeAreaInset && tg.contentSafeAreaInset.top) || 0;
        document.documentElement.style.setProperty('--tg-top-inset', `${topSafe + contentTop}px`);
      } catch (_) {}
    };
    applySafeArea();
    if (typeof tg.onEvent === 'function') {
      tg.onEvent('safeAreaChanged', applySafeArea);
      tg.onEvent('contentSafeAreaChanged', applySafeArea);
    }

    // Hook subtle native Haptic Feedback into existing CasinoAudio methods
    if (window.CasinoAudio) {
      let lastTapHaptic = 0;
      const origChip = window.CasinoAudio.chip;
      if (typeof origChip === 'function') {
        window.CasinoAudio.chip = function (...args) {
          const now = performance.now();
          if (now - lastTapHaptic > 45) {
            lastTapHaptic = now;
            hapticImpact('light');
          }
          return origChip.apply(this, args);
        };
      }
      const origFlap = window.CasinoAudio.flap;
      if (typeof origFlap === 'function') {
        window.CasinoAudio.flap = function (...args) {
          hapticImpact('light');
          return origFlap.apply(this, args);
        };
      }
      const origWinTier = window.CasinoAudio.winTier;
      if (typeof origWinTier === 'function') {
        window.CasinoAudio.winTier = function (mult, ...rest) {
          if (Number(mult) >= 5) hapticNotify('success');
          else hapticImpact('medium');
          return origWinTier.call(this, mult, ...rest);
        };
      }
      const origLose = window.CasinoAudio.lose;
      if (typeof origLose === 'function') {
        window.CasinoAudio.lose = function (...args) {
          hapticNotify('error');
          return origLose.apply(this, args);
        };
      }
    }
  }

  if (isBrowserLocked) {
    let existingCode = '';
    let existingShortId = '';
    try {
      existingCode = String(localStorage.getItem('jelta_player_id_v1') || '').trim();
      existingShortId = String(localStorage.getItem('jelta_short_id_v1') || '').trim();
    } catch (_) {}

    const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const gate = document.createElement('div');
    gate.id = 'tgOnlyGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:999999',
      'display:flex', 'align-items:center', 'justify-content:center',
      'padding:20px', 'overflow-y:auto',
      'background:radial-gradient(circle at 20% 15%, rgba(245,197,24,0.18), transparent 45%), radial-gradient(circle at 80% 85%, rgba(168,85,247,0.14), transparent 45%), #0c0a08',
      'color:#fff7e6', 'font-family:"Segoe UI",system-ui,-apple-system,sans-serif'
    ].join(';');

    const codeBlockHtml = existingCode ? `
      <div style="margin:18px 0;padding:14px 16px;border-radius:14px;background:rgba(245,197,24,0.08);border:1px solid rgba(245,197,24,0.38);text-align:left">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
          <span style="font-size:13px;font-weight:800;color:#fde047">🔑 Твой код переноса</span>
          ${existingShortId ? `<span style="font-size:12px;font-weight:800;color:rgba(255,244,214,0.72)">Аккаунт #${esc(existingShortId)}</span>` : ''}
        </div>
        <div id="tgGateCodeVal" style="padding:10px 12px;border-radius:10px;background:rgba(0,0,0,0.52);border:1px solid rgba(255,255,255,0.12);font-family:'JetBrains Mono',Consolas,monospace;font-size:17px;font-weight:800;letter-spacing:0.06em;color:#fff;text-align:center;user-select:all;word-break:break-all">${esc(existingCode)}</div>
        <button type="button" id="tgGateCopyBtn" style="margin-top:10px;width:100%;padding:11px 14px;border-radius:11px;border:1px solid rgba(245,197,24,0.45);background:rgba(245,197,24,0.16);color:#fde047;font-size:14px;font-weight:800;cursor:pointer">📋 Скопировать код переноса</button>
        <div style="margin-top:10px;font-size:12.5px;line-height:1.45;color:rgba(255,244,214,0.75)">
          1. Скопируй код выше.<br>
          2. Открой бота <b>@jelta_game_bot</b> кнопкой ниже.<br>
          3. При первом входе выбери <b>«У меня уже есть аккаунт»</b> и вставь код.
        </div>
      </div>
    ` : `
      <div style="margin:16px 0;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);font-size:13.5px;line-height:1.45;color:rgba(255,244,214,0.78)">
        На этом браузере нет сохранённого аккаунта — просто открой бота в Telegram и начни играть!
      </div>
    `;

    gate.innerHTML = `
      <div style="width:100%;max-width:440px;padding:28px 24px;border-radius:22px;background:linear-gradient(165deg,#1a1510 0%,#110d09 100%);border:1.5px solid rgba(245,197,24,0.42);box-shadow:0 24px 64px rgba(0,0,0,0.78);text-align:center">
        <div style="width:68px;height:68px;margin:0 auto 14px;border-radius:20px;background:linear-gradient(135deg,#fde047 0%,#f59e0b 65%,#b45309 100%);display:flex;align-items:center;justify-content:center;font-size:38px;box-shadow:0 10px 28px rgba(245,197,24,0.38)">🥚</div>
        <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.4);color:#7dd3fc;font-size:11.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:10px">Telegram Mini App</div>
        <h1 style="margin:0 0 8px;font-size:25px;font-weight:900;color:#fff7e6">JELTA переехала в Telegram!</h1>
        <p style="margin:0;font-size:14px;line-height:1.48;color:rgba(255,244,214,0.76)">
          Теперь игра работает только в официальном боте <b>@jelta_game_bot</b> — быстрее, удобнее и с надёжной привязкой аккаунта к Telegram.
        </p>
        ${codeBlockHtml}
        <a href="https://t.me/jelta_game_bot" target="_blank" rel="noopener noreferrer" style="display:block;width:100%;padding:14px 18px;border-radius:14px;background:linear-gradient(90deg,#fde047 0%,#f59e0b 100%);color:#1a1204;font-size:16px;font-weight:900;text-decoration:none;box-shadow:0 10px 28px rgba(245,197,24,0.32)">✈️ Играть в Telegram (@jelta_game_bot)</a>
      </div>
    `;

    document.body.style.overflow = 'hidden';
    document.body.appendChild(gate);

    const copyBtn = document.getElementById('tgGateCopyBtn');
    if (copyBtn && existingCode) {
      copyBtn.addEventListener('click', () => {
        const markDone = () => {
          copyBtn.textContent = '✅ Код скопирован!';
          setTimeout(() => { copyBtn.textContent = '📋 Скопировать код переноса'; }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(existingCode).then(markDone).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = existingCode;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (_) {}
            ta.remove();
            markDone();
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = existingCode;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (_) {}
          ta.remove();
          markDone();
        }
      });
    }
  }

  window.CasinoTelegram = {
    isMiniApp,
    isBrowserLocked,
    user: tgUser,
    tgId,
    displayName: buildDisplayName(tgUser),
    hapticImpact,
    hapticNotify,
    webApp: tg || null
  };
})();
