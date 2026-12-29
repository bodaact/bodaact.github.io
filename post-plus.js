// Caption helpers from 008's New Post screen: hashtags and a ready-made MG caption. Add-only, no database. Not AI.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const tagsFrom=text=>{
  const words=text.toLowerCase().replace(/https?:\/\/\S+|[@#]\S+/g,' ').replace(/[^\p{L}\p{M}\p{N} ]/gu,'').split(/\s+/).filter(w=>w.length>3);
  return[...new Set(['#MG','#OneHomeAllCreators','#ChrissyAI',...words.slice(0,5).map(w=>'#'+w)])];
};
const put=(box,add,gap)=>{
  if(box.value.includes(add))return;
  const next=box.value.trimEnd()+(box.value.trim()?gap:'')+add;
  if(next.length>box.maxLength&&box.maxLength>0)return say('The caption is too long to add that.');
  box.value=next;box.dispatchEvent(new Event('input',{bubbles:true}));
};
const add=()=>{
  const box=app.querySelector(':scope>textarea[aria-label=Caption]');
  if(!box||app.querySelector('.mg-capplus'))return;
  const chips=E('div',{className:'mg-captags'});
  const tags=E('button',{type:'button',onclick:()=>chips.replaceChildren(...tagsFrom(box.value).map(t=>E('button',{type:'button',onclick:()=>put(box,t,' ')},t)))},'# Hashtags');
  const line=E('button',{type:'button',onclick:()=>put(box,'One Home. All Creators. Built on MG 💜🩷💙','\n')},'✦ MG caption');
  box.after(E('div',{className:'mg-capplus'},E('div',{},tags,line),chips));
};
new MutationObserver(()=>setTimeout(add,60)).observe(app,{childList:true,subtree:true});add();
document.head.append(E('style',{},`
${P}>.mg-capplus{display:block;order:1;margin:4px 0}
${P}>textarea.cs-off~.mg-capplus{display:none}
${P}.mg-capplus div{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
${P}.mg-capplus button{width:auto;min-height:0;margin:0;padding:10px 15px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;box-shadow:none!important;color:#fff!important;font-size:14px;font-weight:700}
`));
})();
