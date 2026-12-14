(()=>{
 const countries='美国 日本 越南 泰国 菲律宾 马来西亚 印度尼西亚 英国 新加坡 德国 法国 意大利 西班牙 墨西哥 巴西 沙特'.split(' ');
 const regions='US JP VN TH PH MY ID GB SG DE FR IT ES MX BR SA'.split(' ');
 const codes='USD JPY VND THB PHP MYR IDR GBP SGD EUR EUR EUR EUR MXN BRL SAR'.split(' ');
 const currency=key=>key==='UK'?'GBP':codes[regions.indexOf(key)]||codes[countries.indexOf(key)];
 const units={K:3,M:6,B:9};
 function amount(text){
   const match=text.replace(/[\s\u200e\u200f\u061c]/g,'').match(/^[^\d+%-]*?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([KMB]?)[^\d%+-]*$/i);
   if(!match)return NaN;
   return Number(match[1].replaceAll(',','')+'.'+(match[2]||'0')+'e'+(units[match[3].toUpperCase()]||0));
 }
 let quote,ready=false,scheduled=false;
 const selector='[data-ms-yuan]';
 function draw(){
   scheduled=false;
   if(!ready)return;
   const unused=new Set(document.querySelectorAll(selector));
   const selected=Array.from(document.querySelectorAll('.option-item.active'),e=>currency(e.textContent.trim())).find(Boolean);
   const header=Array.from(document.querySelectorAll('th')).find(e=>e.textContent.trim()==='价格' && e.closest('tr').textContent.includes('产品信息'));
   const column=header?.cellIndex;
   if(header && location.pathname.startsWith('/common/selecting_products_tiktok')){
    for(const row of (header.closest('.jx-table')||document).querySelectorAll('tbody tr')){
     const td=row.cells[column];
     if(!td || row.cells.length<5)continue;
     const href=row.querySelector('a[href*="tiktok.com/"]')?.href;
     const url=href && new URL(href);
     const region=url && (url.searchParams.get('region')||url.pathname.match(/\/shop\/([a-z]{2})\//i)?.[1]);
     const linked=currency(region?.toUpperCase());
     if(selected && linked && linked!==selected)continue;
     const code=linked||selected;
     if(!code)continue;
     const cell=td.querySelector('.cell')||td;
     let badge=cell.querySelector(selector);
     const raw=Array.from(cell.childNodes,n=>n===badge?'':n.textContent).join('');
     const value=amount(raw);
     if(!Number.isFinite(value))continue;
     const rate=quote?.rates[code];
     const label=rate?'约 '+(value/rate).toFixed(2)+' 元'+(quote.old?' · 缓存':''):'汇率暂不可用';
     const title=rate?'1 元 ≈ '+rate+' '+code+' · '+new Date(quote.time).toLocaleDateString('zh-CN')+' · ExchangeRate-API':'稍后自动重试';
     if(!badge){
       badge=document.createElement('span');
       badge.dataset.msYuan='';
       badge.style.cssText='display:block;font:600 13px/20px system-ui;margin-top:3px;white-space:normal;font-variant-numeric:tabular-nums';
       cell.append(badge);
     }
     unused.delete(badge);
     if(badge.textContent!==label)badge.textContent=label;
     badge.title=title;
     badge.style.color=rate&&!quote.old?'#00796f':'#99600b';
    }
   }
   unused.forEach(e=>e.remove());
 }
 function schedule(){
   if(!scheduled){scheduled=true;requestAnimationFrame(draw)}
 }
 async function update(){
   try{quote=await chrome.runtime.sendMessage('rates')}catch{return}
   ready=true;
   schedule();
 }
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','class']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 setInterval(()=>{if(!document.hidden)update()},600000);
 update();
})();
