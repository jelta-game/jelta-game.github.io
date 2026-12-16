// JELTA — Telegram Mini App SDK Integration (@jelta_game_bot)
// Automatically enhances the app inside Telegram (fullscreen expand, anti-swipe-close, theme colors, haptic feedback, Telegram ID helper).
// Safe no-op when opened in a regular web browser.
(() => {
  const tg = window.Telegram && window.Telegram.WebApp;
  const isMiniApp = Boolean(tg && (tg.initData || (tg.initDataUnsafe && tg.initDataUnsafe.user)));
  const tgUser = (isMiniApp && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user : null;
  const tgId = tgUser && tgUser.id ? String(tgUser.id) : null;

  function buildDisplayName(u) {
    if (!u) return '';
    const first = String(u.first_name || '').trim();
    const uname = String(u.username || '').trim();
    const raw = first || uname || '';
    return raw.slice(0, 18);
  }

  function hapticImpact(style = 'light') {
    try {
      if (isMiniApp && tg.HapticFeedback && tg.HapticFeedback.impactOccurred) {
        tg.HapticFeedback.impactOccurred(style);
      }
    } catch (_) {}
  }

  function hapticNotify(type = 'success') {
    try {
      if (isMiniApp && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred) {
        tg.HapticFeedback.notificationOccurred(type);
      }
    } catch (_) {}
  }

  if (isMiniApp) {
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

  window.CasinoTelegram = {
    isMiniApp,
    user: tgUser,
    tgId,
    displayName: buildDisplayName(tgUser),
    hapticImpact,
    hapticNotify,
    webApp: tg || null
  };
})();
