(() => {
  const root = document.documentElement;
  const key = 'jelta.appearance';
  let theme = 'dark';
  try { theme = localStorage.getItem(key) || 'dark'; } catch {}
  if (theme !== 'light') theme='dark';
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
    for (const id of ['balanceDisplay']) {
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
    const pages = {
      nftModal:'nftOpenBtn', closetModal:'store', leaderboardModal:'leaderboardOpenBtn',
      chatModal:'chatOpenBtn', publicProfileModal:'profileOpenBtn',
      profileModal:'profileOpenBtn', settingsModal:'desktopSettings'
    };
    const home = dock.parentElement;
    const screens = Object.keys(pages).map(byId);
    function syncDock() {
      const current = screens.find(el => !el.classList.contains('hidden'));
      const parent = current || home;
      // Keep navigation inside the active dialog, accessible to touch and keyboard.
      if (dock.parentElement !== parent) parent.append(dock);
      const active = current?.classList.contains('from-top-list') ? 'leaderboardOpenBtn' : current ? pages[current.id] : 'games';
      for (const button of dock.children) {
        if (button.dataset.open === active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      }
    }
    const observer = new MutationObserver(syncDock);
    screens.forEach(el => observer.observe(el,{attributes:true,attributeFilter:['class']}));
    syncDock();
    dock.addEventListener('click', event => {
      const target = event.target.closest('button')?.dataset.open;
      if (!target) return;
      const current = screens.find(el => !el.classList.contains('hidden'));
      if (target === 'leaderboardOpenBtn' && current?.classList.contains('from-top-list')) {
        byId('backToTopList').click();
        return;
      }
      if (current && pages[current.id] === target && target !== 'profileOpenBtn') {
        current.querySelector('.modal-box').scrollTop = 0;
        return;
      }
      if (current) CasinoApp.closeModal(current.id);
      if (target === 'games') window.scrollTo(0,0);
      else if (target === 'store') window.CasinoNFTs.openCosmetics('shop');
      else byId(target).click();
    });
  });
})();
