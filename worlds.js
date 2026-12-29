// Creator worlds for every kind of creator, from 008's list. Each one searches its hashtag. Add-only, no database change.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const W=[['📚','Teach'],['🔨','Build'],['😂','Laugh'],['🛍️','Sell'],['📈','Grow'],['🤲','Care'],['🏃','Move'],['🎨','Create']];
const open=async tag=>{await search();const i=app.querySelector('input');i.value=tag;i.onkeydown({key:'Enter'})};
const add=()=>{
  const after=app.querySelector(':scope>.mg-coverbox');
  if(after&&!app.querySelector('.mg-worlds'))after.before(E('div',{className:'mg-worlds'},E('b',{},'Creator worlds'),
    E('div',{},...W.map(([i,n])=>E('button',{type:'button',onclick:()=>open('#'+n.toLowerCase()).catch(e=>say(e.message))},i+' '+n)))));
};
new MutationObserver(()=>setTimeout(add,100)).observe(app,{childList:true});add();
document.head.append(E('style',{},`
${P}>.mg-worlds{display:block!important;order:-1;margin:0 0 14px}
${P}.mg-worlds>b{display:block;margin:0 0 8px;font-size:15px;color:#fff}
${P}.mg-worlds>div{display:flex!important;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
${P}.mg-worlds button{display:block!important;flex:none;width:auto;min-height:0;margin:0;padding:10px 15px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;box-shadow:none!important;color:#fff!important;font-size:14px;font-weight:700}
`));
})();
