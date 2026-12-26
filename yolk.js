(() => {
  const root = document.documentElement;
  const key = 'jelta.appearance';
  let yolk = true;
  try { yolk = localStorage.getItem(key) !== 'classic'; } catch {}
  root.classList.toggle('yolk', yolk);

  document.addEventListener('DOMContentLoaded', () => {
    const byId = id => document.getElementById(id);
    const menu = byId('appearanceMenu');
    const choice = byId('themeChoice');
    const snow = byId('snowChoice');
    const dock = byId('yolkDock');
    for (const id of ['balanceDisplay','headerBankVal']) {
      const el = byId(id);
      const fit = () => el.classList.toggle('compact', el.textContent.trim().length > 8);
      fit();
      new MutationObserver(fit).observe(el, {childList:true, characterData:true, subtree:true});
    }
    menu.hidden = false;
    function update() {
      root.classList.toggle('yolk', yolk);
      choice.textContent = yolk ? 'Вернуть классический вид' : 'Включить Yolk';
      dock.hidden = !yolk;
      document.querySelector('meta[name="theme-color"]').content = yolk ? '#251c15' : '#14100d';
    }
    function expand(open) {
      menu.setAttribute('aria-expanded', String(open));
      choice.hidden = !open;
      snow.hidden = !open;
      menu.closest('.top-bar').classList.toggle('tools-open', open);
    }
    update();
    menu.onclick = () => expand(choice.hidden);
    choice.onclick = () => {
      yolk = !yolk;
      try { localStorage.setItem(key, yolk ? 'yolk' : 'classic'); } catch {}
      update();
      expand(false);
      menu.focus({preventScroll:true});
      window.dispatchEvent(new Event('resize'));
    };
    dock.addEventListener('click', event => {
      const target = event.target.closest('button')?.dataset.open;
      if (!target) return;
      expand(false);
      if (target === 'games') window.scrollTo(0,0);
      else byId(target).click();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !choice.hidden) expand(false);
    });
  });
})();
