(() => {
  const root = document.documentElement;
  const key = 'jelta.appearance';
  let theme = 'dark';
  try { theme = localStorage.getItem(key) || 'dark'; } catch {}
  if (!['light','classic'].includes(theme)) theme='dark';
  function paint() {
    root.classList.toggle('yolk',theme !== 'classic');
    root.classList.toggle('daylight',theme === 'light');
    document.querySelector('meta[name="theme-color"]').content =
      {dark:'#251c15',light:'#fff3da',classic:'#14100d'}[theme];
    document.querySelectorAll('[data-look]').forEach(btn =>
      btn.setAttribute('aria-pressed',String(btn.dataset.look === theme)));
  }
  paint();
  document.addEventListener('DOMContentLoaded', () => {
    const byId = id => document.getElementById(id);
    const dock = byId('yolkDock');
    for (const id of ['balanceDisplay','headerBankVal']) {
      const el = byId(id);
      const fit = () => el.classList.toggle('compact', el.textContent.trim().length > 8);
      fit();
      new MutationObserver(fit).observe(el, {childList:true, characterData:true, subtree:true});
    }
    paint();
    dock.hidden = false;
    const sound = byId('soundToggle');
    try {
      if (localStorage.getItem('jelta.sound') === 'off' && CasinoAudio.isEnabled()) CasinoAudio.toggle();
    } catch {}
    function syncSound() {
      const on = CasinoAudio.isEnabled();
      sound.setAttribute('aria-pressed',String(on));
      sound.textContent = on ? '🔊' : '🔇';
      try { localStorage.setItem('jelta.sound',on?'on':'off'); } catch {}
    }
    syncSound();
    sound.addEventListener('click',syncSound);
    byId('desktopSettings').onclick = () => CasinoApp.openModal('settingsModal');
    byId('themeChoice').onclick = e => {
      const button = e.target.closest('[data-look]');
      if (!button) return;
      theme = button.dataset.look;
      try { localStorage.setItem(key,theme); } catch {}
      paint();
      window.dispatchEvent(new Event('resize'));
    };
    dock.addEventListener('click', event => {
      const target = event.target.closest('button')?.dataset.open;
      if (!target) return;
      if (target === 'games') window.scrollTo(0,0);
      else byId(target).click();
    });
  });
})();
