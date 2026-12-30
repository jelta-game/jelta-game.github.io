window.jeltaTimeout=ms=>{
  if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);
  const controller=new AbortController();
  setTimeout(()=>controller.abort(),ms);
  return controller.signal;
};
// Only logical paths are sent. The Worker authenticates every request and derives ownership.
window.jeltaData=async (target,options={})=>{
  const u=new URL(target),initData=window.Telegram?.WebApp?.initData;
  if(!initData||u.origin!=='https://jelta.invalid'||!u.pathname.endsWith('.json'))throw Error('Invalid data request');
  const path=decodeURIComponent(u.pathname.slice(1,-5));
  const body=JSON.stringify({initData,path,method:options.method||'GET',
    withVersion:options.withVersion===true,tag:new Headers(options.headers).get('if-match'),limit:Number(u.searchParams.get('limitToLast'))||undefined,
    value:options.body?JSON.parse(options.body):undefined});
  return fetch('https://jelta.makarminkov2010.workers.dev/api/data',{
    method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'text/plain;charset=UTF-8'},body,
    signal:options.signal||window.jeltaTimeout(18000),keepalive:!!options.keepalive&&new Blob([body]).size<60000
  });
};
// Start the signed, non-creating login while the game scripts load.
(() => {
  const app=window.Telegram?.WebApp;
  if(!app?.initData||!app.initDataUnsafe?.user?.id)return;
  const actor=String(app.initDataUnsafe.user.id);
  const pending=fetch('https://jelta.makarminkov2010.workers.dev/api/session',{
    method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    signal:window.jeltaTimeout(18000),headers:{'Content-Type':'text/plain;charset=UTF-8'},
    body:JSON.stringify({create:false,initData:app.initData})
  }).then(async r=>{
    if(!r.ok)throw Object.assign(Error('Session failed'),{status:r.status});
    return r.json();
  }).then(value=>({value}),error=>({error}));
  window.takeJeltaSession=id=>{
    delete window.takeJeltaSession;
    if(id===actor)return pending.then(({value,error})=>{if(error)throw error;return value});
  };
})();

setTimeout(()=>{
  const gate=document.getElementById('sessionGate');
  if(!document.documentElement.hasAttribute('data-boot')||!gate||gate.open)return;
  document.getElementById('gateMessage').textContent='Не удалось загрузить игру.';
  const retry=document.getElementById('gateContinue');
  retry.hidden=false;retry.onclick=()=>location.reload();
},25000);
