// MG-CORE Chrissy looks (Founder's four pictures). Add-only.
(()=>{
const here=document.currentScript.src,art=n=>new URL('chrissy-'+n+'.jpg',here).href;
const pic=(n,cls,alt)=>E('img',{src:art(n),className:cls,alt});
document.head.append(E('style',{},`.c8av{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
.c8head{display:flex;gap:10px;align-items:center;background:none;border:0;color:inherit;padding:6px 0;font-weight:800;font-size:16px}.c8head img{width:48px;height:48px}
.c8big{width:100%;display:block;border-radius:24px;border:1px solid rgba(168,85,247,.34)}
.c8welcome{height:380px;object-fit:cover;object-position:50% 12%;margin:8px 0}
.c8world{height:200px;object-fit:cover;object-position:50% 12%;margin:6px 0 10px}`));
function chrissyProfile(){
  show(title('Chrissy AI',()=>run(chrissy)()),pic('portrait','c8big','Chrissy AI portrait wearing a gold crown'),
    E('p',{style:'text-align:center'},'Your AI. Your seat. Your aura. 💗'),E('p',{className:'note',style:'text-align:center'},'Chrissy is an AI, not a person.'),B('💗 Chat with Chrissy',chrissy,'p'));
}
const base=chrissy;
chrissy=async function(start){
  await base(start);
  const input=app.querySelector('input[placeholder="Message Chrissy"]'),note=app.querySelector('.note');if(!input||!note)return;
  const head=E('button',{type:'button',className:'c8head',onclick:()=>chrissyProfile()},pic('avatar','c8av','Chrissy AI'),E('span',{},'Chrissy AI'));
  note.before(head);
  if(!app.querySelector('.bubble'))note.after(pic('studio','c8big c8welcome','Chrissy AI waving in the MG-CORE studio'));
};
new MutationObserver(()=>{
  const h=[...document.querySelectorAll('b')].find(b=>b.textContent==='Worlds (008)');
  if(h&&!h.parentElement.querySelector('.c8world'))h.after(pic('poster','c8big c8world','Chrissy AI beside the Portal Door'));
}).observe(document.body,{childList:true,subtree:true});
window.mgChrissyArt=art;
})();
