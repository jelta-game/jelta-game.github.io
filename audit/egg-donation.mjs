import assert from 'node:assert/strict';
import worker from './migration-worker.mjs';
import {player,base,api,env,hook,sent,simulated} from './migration-env.mjs';
const actor=1001, pid=player(actor,111);
const config={...env,EGG_DONATIONS:'enabled'};
global.fetch=(url,options)=>String(url).endsWith('/createInvoiceLink')
  ? (sent.push(JSON.parse(options.body)),Promise.resolve(Response.json({ok:true,result:'https://t.me/$test'})))
  : simulated(url,options);
assert.equal((await api(actor,'session')).status,200);
assert.equal((await api(actor,'egg-donation',{stars:2})).status,503);
assert.equal((await api(actor,'egg-donation',{stars:1.5},config)).status,400);
assert.equal((await api(actor,'egg-donation',{stars:2},config)).status,200);
const invoice_payload=sent.at(-1).payload;
const pay={invoice_payload,currency:'XTR',total_amount:2,telegram_payment_charge_id:'test-charge'};
const checkout=()=>worker.fetch(new Request('https://test.local/',{method:'POST',
  headers:{'X-Telegram-Bot-Api-Secret-Token':'secret'},
  body:JSON.stringify({update_id:111,pre_checkout_query:{...pay,id:'checkout1',from:{id:actor}}})}),config,{});
assert.equal((await checkout()).status,200);
assert.equal(sent.at(-1).ok,true);
const deliver=(field)=>hook(actor,'',{[field]:pay},config);
await Promise.all([deliver('successful_payment'),deliver('successful_payment')]);
assert.equal(base.players[pid].balance,43000);
assert.equal((await deliver('successful_payment')).status,200);
assert.equal(base.players[pid].balance,43000);
base.players[pid].balance=base.players[pid].fullSave.balance=5000;
await Promise.all([deliver('refunded_payment'),deliver('refunded_payment')]);
assert.equal(base.players[pid].balance,0);
assert.equal(base.players[pid].eggRefundDebt,15000);
await deliver('successful_payment');
assert.equal(base.players[pid].balance,0);
console.log('OK: Stars invoice, checkout, duplicate payment, refund and insufficient balance');
