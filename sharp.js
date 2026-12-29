// Home cards: name above the picture, words and buttons under it, long links cut short. Add-only.
(()=>{
const R='#app:has(>.s8top):has(>.stories) article.mg-card:has(>:is(img,video):first-child):not(#_a)';
document.head.append(E('style',{},`
${R}>.head{grid-row:1!important;background:none!important;padding:12px 14px!important;pointer-events:auto}
${R}>:is(img,video):first-child{grid-row:2!important;aspect-ratio:4/3!important}
${R}>.bio{grid-row:auto!important;background:none!important;padding:12px 14px 0!important;margin:0!important;font-weight:600;text-shadow:none;pointer-events:auto}
${R}>.s8act{grid-row:auto!important;align-self:auto!important;justify-self:stretch!important;flex-direction:row!important;flex-wrap:wrap!important;margin:0!important;padding:6px 8px 8px!important}
${R}>.s8act button{flex-direction:row!important;gap:6px!important;font-size:15px!important;padding:6px 7px!important;text-shadow:none!important;filter:none!important}
${R}>.s8act .hl-save{margin-left:auto!important}
#app article a.mg-short{display:block;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#b9a6ff;font-size:13px;font-weight:500;pointer-events:auto}
`));
const short=()=>{for(const bio of app.querySelectorAll('article>.bio')){
  const w=document.createTreeWalker(bio,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){if(n.parentElement.closest('a,button'))continue;const m=n.nodeValue.match(/https:\/\/[^\s<>"']+/);if(!m)continue;
    const label=m[0].replace(/^https:\/\/(www\.)?/,'').split('?')[0];
    const a=E('a',{className:'mg-short',href:m[0],target:'_blank',rel:'noopener noreferrer'},label.length>30?label.slice(0,29)+'…':label);
    const rest=n.splitText(m.index);rest.nodeValue=rest.nodeValue.slice(m[0].length);rest.before(a)}
}};
new MutationObserver(short).observe(app,{childList:true,subtree:true});short();
})();

// Sharper circles and cleaner words. Add-only.
(()=>{
const S='body:not(#_a#_b#_c#_d)';
const chat=`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linejoin='round'><path d='M4 5h16v11H11l-5 4v-4H4z'/></svg>")}")`;
document.head.append(E('style',{},`
/* circles: no box or oval behind them, one thin bright ring, words clear underneath */
${S} #app :is(.stories,.hi) button{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;border-radius:0!important;padding:4px 0!important;display:flex!important;flex-direction:column;align-items:center;gap:6px;font-size:12px!important;font-weight:600;line-height:1.2;text-shadow:none!important;filter:none!important}
${S} #app :is(.stories,.hi) .ring{box-shadow:0 0 6px rgba(150,90,255,.75)!important;filter:none!important;margin:0}
${S} #app .hi .ring{width:62px!important;height:62px!important}
${S} #app .hi{gap:6px;justify-content:space-between}
${S} #app .tabs{background:transparent!important}
${S} #app .stories button{width:76px;max-width:76px;overflow:visible!important}
${S} #app .stories button>:last-child:not(.ring){max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${S} #app .stories{background:transparent!important;border-bottom:0!important}
${S} #app article>.s8act button.mg-say{display:flex;align-items:center;gap:6px}
${S} #app article>.s8act button.mg-say::before{content:'';width:21px;height:21px;flex:none;background:currentColor;-webkit-mask:${chat} center/contain no-repeat;mask:${chat} center/contain no-repeat}
`));
const icon=()=>{for(const b of app.querySelectorAll('article>.s8act button'))for(const n of b.childNodes)if(n.nodeType===3&&n.data.includes('💬')){n.data=n.data.replace(/💬\s*/,'');b.classList.add('mg-say')}};
new MutationObserver(icon).observe(app,{childList:true,subtree:true,characterData:true});icon();
})();
