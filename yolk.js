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
      const active = current?.classList.contains('from-nfts')?'nftOpenBtn':current?.classList.contains('from-top-list') ? 'leaderboardOpenBtn' : current ? pages[current.id] : 'games';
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
      if ((target==='nftOpenBtn'&&current?.classList.contains('from-nfts'))||(target === 'leaderboardOpenBtn' && current?.classList.contains('from-top-list'))) {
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

document.addEventListener('DOMContentLoaded',()=>{
  const el=id=>document.getElementById(id);
  const local=(k,d)=>{try{return JSON.parse(localStorage.getItem('jelta.'+k))??d}catch{return d}};
  const set=(k,v)=>{try{localStorage.setItem('jelta.'+k,JSON.stringify(v))}catch{}};
  const sheet=document.createElement('dialog');
  sheet.id='jlSheet';sheet.innerHTML='<header><strong></strong><button aria-label="Закрыть">×</button></header><input type="search" placeholder="Поиск"><section></section>';
  document.body.append(sheet);
  sheet.querySelector('button').onclick=()=>sheet.close();
  sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
  for(const id of ['invCollectionFilter','invBackdropFilter','invSort','invRarity','invState','nftCollectionFilter','lbPeriod']){
    const select=el(id),btn=document.createElement('button');
    btn.type='button';btn.className='jl-select';btn.setAttribute('aria-haspopup','dialog');
    select.hidden=true;select.after(btn);
    const paint=()=>{btn.textContent=select.selectedOptions[0]?.textContent||'Все'};
    new MutationObserver(paint).observe(select,{childList:true});
    select.addEventListener('change',paint);el('invReset').addEventListener('click',paint);el('invReorderModeBtn').addEventListener('click',paint);paint();
    btn.onclick=()=>{
      sheet.querySelector('strong').textContent=select.ariaLabel||'Коллекция';
      const input=sheet.querySelector('input'),list=sheet.querySelector('section');
      input.value='';input.hidden=select.options.length<6;
      const draw=()=>{
        list.replaceChildren();
        for(const opt of select.options){
          if(!opt.textContent.toLowerCase().includes(input.value.toLowerCase().trim()))continue;
          const row=document.createElement('button');row.type='button';
          const bg=id==='invBackdropFilter'&&window.CasinoNftBackdrops?.getBackdrop(opt.value);
          if(bg){const chip=document.createElement('i');chip.style.background=CasinoNftBackdrops.getBackdropGradient?.(bg)||bg.c1;row.append(chip)}
          row.append(opt.textContent);row.setAttribute('aria-pressed',String(opt.selected));
          row.onclick=()=>{select.value=opt.value;sheet.close();select.dispatchEvent(new Event('change',{bubbles:true}))};
          list.append(row);
        }
        if(!list.childElementCount)list.textContent='Ничего не найдено';
      };
      input.oninput=draw;draw();sheet.showModal();list.scrollTop=0;
    };
  }
  // Start dragging only after a stationary long press. A quick swipe still scrolls.
  const grid=el('pubProfNftGrid'),box=grid.closest('.modal-box');
  let drag,blockUntil=0;
  function start(e){
    const tile=e.target.closest('.jl-profile-tile[data-uid]');
    if(!tile||e.target.closest('.jl-pin')||e.button>0||e.touches?.length>1||drag)return;
    const point=e.touches?.[0]||e;
    const d=drag={tile,x:point.clientX,y:point.clientY};
    d.timer=setTimeout(()=>{
      if(!tile.isConnected)return finish();
      d.active=true;tile.classList.add('jl-moving');
      const ghost=d.ghost=tile.cloneNode(true);
      ghost.className='jl-ghost';document.body.append(ghost);
      d.loop=()=>{
        if(!tile.isConnected||!tile.getClientRects().length)return finish();
        ghost.style.transform='translate3d('+(d.x-42)+'px,'+(d.y-55)+'px,0) rotate(-5deg)';
        const b=box.getBoundingClientRect();
        if(d.y<b.top+75)box.scrollTop-=8;
        if(d.y>b.bottom-70)box.scrollTop+=8;
        const over=document.elementFromPoint(d.x,d.y)?.closest('.jl-profile-tile[data-uid]');
        if(d.target!==over){d.target?.classList.remove('jl-target');d.target=over;over?.classList.add('jl-target')}
        d.frame=requestAnimationFrame(d.loop);
      };d.loop();
    },370);
  }
  function move(e){
    if(!drag)return;
    const p=e.touches?.[0]||e;
    if(!drag.active){if(Math.hypot(p.clientX-drag.x,p.clientY-drag.y)>9)finish();return}
    if(e.cancelable)e.preventDefault();
    drag.x=p.clientX;drag.y=p.clientY;
  }
  function finish(commit=false){
    if(!drag)return;
    const d=drag;drag=null;clearTimeout(d.timer);cancelAnimationFrame(d.frame);
    d.ghost?.remove();d.tile.classList.remove('jl-moving');d.target?.classList.remove('jl-target');
    if(!d.active)return;
    blockUntil=Date.now()+400;
    const target=document.elementFromPoint(d.x,d.y)?.closest('.jl-profile-tile[data-uid]');
    if(!commit||!target||target===d.tile||!grid.contains(target)||!grid.contains(d.tile))return;
    const list=CasinoApp.getState().nfts,idx=t=>list.findIndex(x=>x.uid===t.dataset.uid);
    const a=idx(d.tile),b=idx(target);if(a<0||b<0)return;
    list.splice(b,0,list.splice(a,1)[0]);
    if(a<b)target.after(d.tile);else target.before(d.tile);
    CasinoApp.saveState();window.CasinoCloud?.syncNow?.();
  }
  grid.addEventListener('touchstart',start,{passive:true});
  grid.addEventListener('touchmove',move,{passive:false});
  grid.addEventListener('touchend',()=>finish(true));
  grid.addEventListener('touchcancel',()=>finish());
  grid.addEventListener('mousedown',e=>{if(!e.sourceCapabilities?.firesTouchEvents)start(e)});
  window.addEventListener('mousemove',move);window.addEventListener('mouseup',()=>finish(true));
  window.addEventListener('blur',()=>finish());
  grid.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
  grid.addEventListener('click',e=>{if(Date.now()<blockUntil){e.stopImmediatePropagation();e.preventDefault()}},true);
  const low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4||matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const id of ['jlFast','jlLite']){
    const button=el(id);
    button.checked=local(id,low);
    const paint=()=>document.documentElement.classList.toggle(id,button.checked);
    button.onchange=()=>{set(id,button.checked);paint()};paint();
  }
  el('jlPrivate').onchange=e=>{
    CasinoApp.getState().profile.hideStats=e.target.checked;CasinoApp.saveState();window.CasinoCloud?.syncNow?.();
  };
  new MutationObserver(()=>{el('jlPrivate').checked=!!CasinoApp.getState().profile.hideStats}).observe(el('settingsModal'),{attributes:true,attributeFilter:['class']});
  const tg=window.Telegram?.WebApp;
  if(tg?.BackButton&&(!tg.isVersionAtLeast||tg.isVersionAtLeast('6.1'))){
    const opened=()=>[...document.querySelectorAll('.modal-backdrop:not(.hidden)')].sort((a,b)=>(parseInt(getComputedStyle(a).zIndex)||0)-(parseInt(getComputedStyle(b).zIndex)||0)).at(-1);
    const refresh=()=>opened()?tg.BackButton.show():tg.BackButton.hide();
    tg.BackButton.onClick(()=>{
      if(sheet.open)return sheet.close();
      const page=opened();if(!page)return;
      if(page.id==='publicProfileModal'&&!el('backToTopList').hidden)return el('backToTopList').click();
      if(page.id==='nftModal'&&document.querySelector('#nft-sub-explorer.active #nftExplorerTotalCount button'))return el('nftExplorerTotalCount').querySelector('button').click();
      const close=page.querySelector('.modal-close');
      if(close)close.click();else if(page.classList.contains('game-page'))CasinoApp.closeModal(page.id);
    });
    const watch=new MutationObserver(refresh);
    document.querySelectorAll('.modal-backdrop').forEach(m=>watch.observe(m,{attributes:true,attributeFilter:['class']}));
    refresh();
  }

  const shortcuts=el('gameShortcuts'),tabs=[...document.querySelectorAll('.tab-btn[data-tab]')];
  let recent=local('recent',[]),fav=local('pinnedGames',[]);
  function drawGames(){
    const active=tabs.find(b=>b.classList.contains('active'));if(!active)return;
    shortcuts.hidden=active.dataset.section==='bank';
    shortcuts.replaceChildren();
    const pin=document.createElement('button'),id=active.dataset.tab;
    pin.textContent=fav.includes(id)?'★':'☆';pin.ariaLabel='Закрепить текущую игру';pin.title=pin.ariaLabel;
    pin.onclick=()=>{fav=fav.includes(id)?fav.filter(x=>x!==id):[id,...fav].slice(0,4);set('pinnedGames',fav);drawGames()};
    shortcuts.append(pin);
    for(const key of new Set([...fav,...recent])){
      const tab=tabs.find(b=>b.dataset.tab===key);
      if(!tab||tab.dataset.section==='bank'||tab.hidden)continue;
      const button=document.createElement('button');
      button.textContent=(fav.includes(key)?'★ ':'↺ ')+tab.textContent.trim();
      button.onclick=()=>{
        if(tab.dataset.section!==active.dataset.section)document.querySelector('.mode-half[data-mode="'+tab.dataset.section+'"]')?.click();
        tab.click();tab.scrollIntoView({block:'nearest',inline:'center'});
      };
      shortcuts.append(button);
    }
    if(!recent.length&&!fav.length)shortcuts.append('Закрепить игру');
  }
  window.addEventListener('jelta:tabchange',drawGames);
  window.addEventListener('jelta:played',e=>{
    if(!e.detail)return;
    recent=[e.detail,...recent.filter(k=>k!==e.detail)].slice(0,3);set('recent',recent);drawGames();
  });
  drawGames();
  const hist=el('historyOpenBtn');
  document.querySelector('.balance-group').append(hist);
  hist.title='История игр';
  for(const input of document.querySelectorAll('input[id$="BetInput"]')){
    const row=input.closest('.input-currency-row'),quick=row?.querySelector('.quick-mults');
    if(!quick)continue;
    const key='stake.'+input.id;
    row.classList.add('jl-bet');
    for(const n of [25,50]){
      const b=document.createElement('button');b.type='button';b.className='btn-mini';b.textContent=n+'%';
      b.onclick=()=>{
        if(input.disabled||input.readOnly)return;
        input.value=Math.max(1,Math.floor(CasinoApp.getBalance()*n/100));input.dispatchEvent(new Event('input',{bubbles:true}));
      };
      quick.insertBefore(b,quick.lastElementChild);
    }
    const preview=document.createElement('small');preview.className='jl-estimate';
    const mult={coinBetInput:2,cupsBetInput:3,slotsBetInput:16.05}[input.id];
    if(mult)row.after(preview);
    function save(){
      const bet=Math.floor(+input.value);
      if(Number.isSafeInteger(bet)&&bet>=0)set(key,bet);
      if(mult)preview.textContent=(input.id==='slotsBetInput'?'За 777 ≈ ':'Если выиграешь · ')+CasinoApp.formatNum(Math.round(bet*mult))+' 🥚';
    }
    input.addEventListener('input',save);
    quick.addEventListener('click',()=>{if(!input.disabled)input.dispatchEvent(new Event('input',{bubbles:true}))});
    const old=local(key,null);
    if(Number.isSafeInteger(old)&&old>=Number(input.min)&&!input.disabled){
      input.value=old;input.dispatchEvent(new Event('input',{bubbles:true}));
    }else if(mult)save();
  }
});
