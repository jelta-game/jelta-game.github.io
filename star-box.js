(() => {
  const designs = [
    ['sun','Гелиос','#ffed8a','#f57823','#52133a','M17 40 11 19 25 26 32 11 39 26 53 19 47 40Z','M32 22 37 29 32 35 27 29Z'],
    ['moon','Селена','#ebdaff','#956aff','#191044','M9 34Q18 20 24 11L31 17Q44 5 54 19L44 25 52 36Q32 29 9 34Z','M34 16A8 8 0 1 0 42 25Q32 26 34 16'],
    ['ice','Иней','#eaffff','#4dd4ff','#132e75','M12 37 10 18 21 24 22 11 28 20 32 6 36 20 42 11 43 24 54 18 52 37 32 31Z','M32 14 38 25 32 33 26 25Z'],
    ['flame','Феникс','#ffcd88','#ff443c','#480c32','M17 39Q4 28 12 13L23 24Q22 12 33 5 30 18 40 21L50 10Q58 27 47 39L32 32Z','M32 33Q24 29 32 17 42 31 32 33'],
    ['leaf','Лотос','#c1ffae','#26c697','#06334b','M16 36Q6 29 8 16 21 15 26 24 21 16 32 7 43 16 38 24 43 15 56 16 58 29 48 36Z','M32 34Q19 27 32 15 45 27 32 34'],
    ['storm','Гром','#fff18e','#b771ff','#251152','M15 37 7 21 22 24 16 14 32 19 46 12 42 24 57 19 48 38 32 32Z','M34 8 22 28 31 27 28 38 43 19 34 21Z']
  ];
  const all=designs.map(([key,name,...art])=>({id:'nova-'+key,name,art}));
  let seq=0;
  function svg(id,size){
    const d=all.find(x=>x.id===id);
    if(!d)return '';
    const [light,mid,dark,crest,gem]=d.art, uid='nova'+(++seq);
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}b" cx=".5" cy=".4" r=".61"><stop stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
        <radialGradient id="${uid}e" cx=".33" cy=".3" r=".76"><stop stop-color="#fff"/><stop offset=".61" stop-color="${light}"/><stop offset="1" stop-color="${mid}"/></radialGradient>
        <linearGradient id="${uid}c" x2=".8" y2="1"><stop stop-color="${light}"/><stop offset=".48" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#${uid}b)"/>
      <circle cx="32" cy="32" r="28" fill="none" stroke="${light}" opacity=".54" stroke-dasharray="1 3"/>
      <path d="M32 16C14 16 1 58 32 58S50 16 32 16" fill="url(#${uid}e)" stroke="${dark}" stroke-width="2"/>
      <path d="M13 53 20 49 32 56 44 49 51 53 45 61H19Z" fill="url(#${uid}c)" stroke="${light}"/>
      <path d="${crest}" fill="url(#${uid}c)" stroke="${dark}" stroke-linejoin="round" stroke-width="2"/>
      <path d="M17 36Q32 29 47 36" fill="none" stroke="${light}" stroke-width="2"/>
      <path d="${gem}" fill="${light}" stroke="${dark}" stroke-width="1.2"/>
      <g fill="${dark}"><ellipse cx="25" cy="41" rx="2.4" ry="3.3"/><ellipse cx="39" cy="41" rx="2.4" ry="3.3"/></g>
      <path d="M29 46Q32 49 35 46" stroke="${dark}" fill="none" stroke-linecap="round" stroke-width="1.7"/>
      <path fill="white" d="M14 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM52 37l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
      <circle cx="24.5" cy="40" r=".85" fill="white"/><circle cx="38.5" cy="40" r=".85" fill="white"/>
    </svg>`;
  }
  const root=document.getElementById('novaBox'),tg=window.Telegram?.WebApp;
  const get=sel=>root.querySelector(sel);
  const api=async(action,item)=>{
    const res=await fetch('https://jelta.makarminkov2010.workers.dev/api/star-box',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,item,initData:tg.initData,terms:'nova2'}),signal:AbortSignal.timeout(12000)
    });
    if(!res.ok)throw Error(String(res.status));
    return res.json();
  };
  let owned=null,busy=false,selected=all[0],message='',last=0;
  const current=()=>CasinoApp.getState().profile.avatarId;
  function draw(){
    renderOwned();
    const offers=all.filter(a=>!owned?.includes(a.id));
    if(offers.length && !offers.includes(selected)){
      selected=offers[0];
      get('input').checked=false;
    }
    const soldOut=!offers.length;
    for(const selector of ['.nova-intro','.nova-picks','.nova-buy','.nova-terms','details']){
      get(selector).hidden=soldOut;
    }
    get('.nova-picks').innerHTML=offers.map(a=>`<button type="button" data-id="${a.id}" aria-pressed="${selected===a}" ${busy?'disabled':''}>${svg(a.id,55)}<span>${a.name}</span>${owned?.includes(a.id)?'<b>✓</b>':''}</button>`).join('');
    get('.nova-art').innerHTML=svg(selected.id,84);
    get('.nova-name').textContent=selected.name;

    get('.nova-msg').textContent=soldOut?'Все аватарки «Нова» уже у вас.':message;
    get('.nova-buy').textContent=busy?'Проверяем…':!owned?'Проверить покупки':'Купить «'+selected.name+'» · 10 ⭐';
    get('.nova-buy').disabled=busy||soldOut||(!!owned&&!get('input').checked);
    get('.nova-refresh').disabled=busy;
  }
  function reconcile(){
    if(!owned)return;
    const profile=CasinoApp.getState().profile;
    if(all.some(a=>a.id===profile.avatarId)&&!owned.includes(profile.avatarId)){
      profile.avatarId='count';
      CasinoApp.saveState();
      window.CasinoNFTs?.renderProfileHeader();
    }
  }
  async function load(waitFor){
    if(busy)return;
    if(!tg?.initData){message='Для покупки открой игру в Telegram.';draw();return;}
    busy=true;message='';draw();
    try{
      for(let i=0;i<(waitFor?6:1);i++){
        if(i)await new Promise(r=>setTimeout(r,1400));
        owned=(await api('list')).owned;
        if(!waitFor||owned.includes(waitFor))break;
      }
      last=Date.now();
      reconcile();
      if(waitFor)message=owned.includes(waitFor)?'Аватарка в разделе «Профиль → Изменить → Косметика».':'Ждём подтверждения Telegram. Обнови покупки позже. Помощь — /paysupport.';
    }catch{message='Не удалось проверить покупки. Переоткрой игру в Telegram или напиши /paysupport.';}
    finally{busy=false;draw();}
  }
  root.addEventListener('click',async e=>{
    if(busy)return;
    const pick=e.target.closest('[data-id]');
    if(pick){selected=all.find(a=>a.id===pick.dataset.id);get('input').checked=false;message='';draw();return;}
    if(e.target.closest('.nova-refresh'))return load();
    if(!e.target.closest('.nova-buy'))return;
    if(!owned)return load();
    if(owned.includes(selected.id))return;
    if(!get('input').checked)return;
    if(!tg?.openInvoice){message='Обнови Telegram для оплаты.';draw();return;}
    const id=selected.id;
    busy=true;message='';draw();
    try{
      const {url}=await api('invoice',id);
      tg.openInvoice(url,status=>{
        busy=false;get('input').checked=false;
        if(status==='paid'||status==='pending'){load(id);return;}
        message=status==='cancelled'?'Оплата отменена.':'Оплата не завершена. Проверь покупки перед повтором.';draw();
      });
    }catch(err){
      busy=false;
      if(err.message==='409')return load();
      message=err.message==='425'?'Платёж уже обрабатывается. Обнови покупки или напиши /paysupport.':'Не удалось открыть счёт. Проверь привязку профиля или напиши /paysupport.';draw();
    }
  });
  get('input').onchange=draw;
  function renderOwned(){
    const status = document.getElementById('paidStatus');
    status.textContent = busy ? 'Проверяем покупки за звёзды…' : !owned ?
      'Покупки за звёзды не загружены. Откройте магазин в Telegram и обновите покупки.' : '';
    const grid=document.getElementById('starItems');
    grid.replaceChildren();
    for(const a of all.filter(a=>owned?.includes(a.id))){
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='avatar-option'+(a.id===current()?' active':'');
      btn.innerHTML=svg(a.id,54)+'<span>'+a.name+'</span>';
      btn.onclick=()=>{
        if(busy||!owned?.includes(a.id)||a.id===current())return;
        CasinoApp.getState().profile.avatarId=a.id;
        CasinoApp.saveState();
        CasinoNFTs.renderProfileHeader();
        CasinoNFTs.renderAvatarPicker();
        window.CasinoCloud?.syncNow?.();
      };
      grid.appendChild(btn);
    }
    document.getElementById('starWardrobe').hidden=!grid.childElementCount || !document.getElementById('starStore').hidden;
  }
  window.NovaBox={svg,renderOwned,open(){draw();if(!owned||Date.now()-last>15000)load();},check(){if(all.some(a=>a.id===current())){if(!owned)load();else reconcile();}}};
})();
