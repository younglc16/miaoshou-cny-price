let pending;
async function load(){
  const {quote, retry} = await chrome.storage.local.get(['quote','retry']);
  const now = Date.now();
  if(quote && now < quote.next) return quote;
  const fallback = quote && now-quote.time < 7*86400000 ? {...quote,old:true} : null;
  if(now < retry) return fallback;
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/CNY',{
      credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)
    });
    if(!response.ok) throw Error();
    const d = await response.json();
    const time = d.time_last_update_unix*1000;
    const next = d.time_next_update_unix*1000;
    if(d.base_code!=='CNY'||d.result!=='success'||!(time<=now+600000 && time>now-48*3600000 && next>now && next<now+48*3600000)) throw Error();
    const rates = {};
    for(const code of 'USD JPY VND THB PHP MYR IDR GBP SGD EUR MXN BRL SAR'.split(' ')){
      const r=d.rates[code];
      if(!Number.isFinite(r)||r<=0) throw Error();
      rates[code]=r;
    }
    const value={time,next,rates};
    await chrome.storage.local.set({quote:value,retry:0});
    return value;
  } catch {
    await chrome.storage.local.set({retry:now+600000});
    return fallback;
  }
}
chrome.runtime.onMessage.addListener((msg, sender, reply)=>{
  if(msg!=='rates')return;
  pending ??= load().finally(()=>pending=null);
  pending.then(reply,()=>reply(null));
  return true;
});
