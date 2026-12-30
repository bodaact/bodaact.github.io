// Founder corrections 2026-12-29: no crown or portal, no doubled buttons, readable bottom bar and profile. Add-only styling.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i) ';
const screen=()=>app.querySelector('.bar b,.s8logo~b,b')?.textContent||'';
const own=()=>!!app.querySelector('.plats')?.offsetParent;
const tidy=()=>{
  const profile=own();app.classList.toggle('fx-own',profile);
  for(const b of app.querySelectorAll('.two>button'))if(b.textContent.trim()==='Message')b.classList.toggle('fx-off',profile);
  // Messages and Settings are not one of the five tabs, so none is lit.
  const title=app.querySelector(':scope>.bar b, :scope>.s8top b, :scope>div>b')?.textContent.trim();
  document.body.classList.toggle('fx-notab',document.body.classList.contains('sm-on')||['Messages','Settings','Account','Email','Password','Connected platforms','Privacy and safety','Appearance','Display and playback','Creator tools','Help','Your data','Delete account','Insights','Ownership split','Revenue scenarios','Blocked accounts'].includes(title));
  // Chrissy's voice-test line is hidden, not deleted.
  for(const el of app.querySelectorAll('div,p'))if(!el.children.length&&el.textContent.startsWith('Test message, not an AI reply'))(el.closest('.bubble')||el).classList.add('fx-off');
  for(const a of app.querySelectorAll('article a.mg-short,article .bio a')){
    const site={'instagram.com':'Instagram','tiktok.com':'TikTok','youtube.com':'YouTube','youtu.be':'YouTube','facebook.com':'Facebook'}[(()=>{try{return new URL(a.href).hostname.replace(/^(www|m)\./,'')}catch{return''}})()];
    if(site&&a.textContent!=='View on '+site)a.textContent='View on '+site;
  }
  for(const chip of app.querySelectorAll('.row>.chip'))if(chip.textContent.startsWith('🔗'))chip.parentElement.classList.add('fx-off');
};
let due;new MutationObserver(()=>{clearTimeout(due);due=setTimeout(tidy,120)}).observe(app,{childList:true,subtree:true});tidy();
// While typing, the bottom bar steps aside so it cannot cover the box.
const typing=e=>e.target.matches?.('input:not([type=checkbox]):not([type=range]):not([type=file]),textarea');
document.addEventListener('focusin',e=>{if(typing(e)){document.body.classList.add('fx-typing');setTimeout(()=>e.target.scrollIntoView({block:'center'}),350)}});
document.addEventListener('focusout',()=>setTimeout(()=>{if(!typing({target:document.activeElement}))document.body.classList.remove('fx-typing')},100));
document.head.append(E('style',{},`
${P}.fx-off{display:none!important}
${P}#app [aria-label="Portal"],${P}#app [aria-label*="Portal Door"],${P}#app [aria-label*="Crown"]{display:none!important}
${P}#app .s8top [aria-label="New post"],${P}#app .s8top [aria-label="Create"],${P}#app .s8top [aria-label="Add"]{display:none!important}
${P}#app.fx-own [aria-label="Menu"],${P}#app.fx-own [aria-label="New post"]{display:none!important}
${P}#app{padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}
${P}nav button{color:#fff!important;font-size:13px!important;font-weight:700!important;opacity:1!important;text-shadow:0 1px 4px #000}
${P}nav button *{opacity:1!important}
body.fx-notab:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i) nav button{background:none!important;box-shadow:none!important}
body.fx-notab nav button::after,body.fx-notab nav button::before{opacity:0!important}
body.fx-notab:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i) nav button svg{filter:none!important}
body.fx-typing nav{display:none!important}
${P}#app .s8two>*{border-radius:20px!important;overflow:hidden;min-height:0!important;height:auto!important;aspect-ratio:auto!important;padding:14px!important;box-sizing:border-box;min-width:0;white-space:normal;overflow-wrap:anywhere}
${P}#app .plats *{color:#fff!important;opacity:1!important}
${P}#app .plats :is(b,span,small){font-size:13px!important}
${P}#app .s8act>button:first-child::after{content:" Like";font-size:14px}
`));
})();
// Founder type scale: headings, names, descriptions and Reel captions.
(()=>{const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i#_j)',F='Inter,system-ui,-apple-system,sans-serif';
document.head.append(E('style',{},`
${P}{font-family:${F};letter-spacing:-.01em}
${P} #app :is(h1,.bar>b){font:800 1.65rem/1.1 ${F}!important;letter-spacing:-.03em}
${P} #app :is(h3,.th-row b,.sm-tx b){font:750 1.15rem/1.2 ${F}!important}
${P} #app :is(.th-row small,.sm-tx small){font:500 .9rem/1.35 ${F}!important}
${P} #app .s8info p{font:500 1rem/1.45 ${F}!important;text-shadow:0 2px 12px rgba(0,0,0,.65)}
`));})();
