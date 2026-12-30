// Start the signed, non-creating login while the game scripts load.
(() => {
  const app=window.Telegram?.WebApp;
  if(!app?.initData||!app.initDataUnsafe?.user?.id)return;
  const actor=String(app.initDataUnsafe.user.id);
  const pending=fetch('https://jelta.makarminkov2010.workers.dev/api/session',{
    method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    signal:AbortSignal.timeout(18000),headers:{'Content-Type':'text/plain;charset=UTF-8'},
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
