// MG-CORE: readable Chrissy note, Chrissy button on Home, clearer upload button. Add-only.
(()=>{
document.head.append(E('style',{},`.note.r8ai{font-size:15px;line-height:1.45;opacity:1;color:#fff;border:1px solid rgba(168,85,247,.6);background:rgba(88,28,135,.35);border-radius:14px;padding:10px 12px}
.s8ic.r8chr{width:auto;white-space:nowrap;padding:0 10px;font-size:15px;font-weight:800;color:#e879f9}
.s8logo b{font-size:19px;letter-spacing:-.04em;white-space:nowrap}
.r8view{display:block;max-width:100%;max-height:300px;margin:8px auto;border-radius:14px}
.r8pick{position:relative;display:block;text-align:center;font-weight:800;padding:14px;border-radius:14px;margin:10px 0;border:1px dashed rgba(232,121,249,.8);background:rgba(88,28,135,.25);overflow:hidden}
.r8pick input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer}`));
const apply=()=>{
  for(const n of app.querySelectorAll('.note:not(.r8ai)'))if(n.textContent.startsWith('Chrissy is an AI'))n.classList.add('r8ai');
  const search=app.querySelector('.s8top [aria-label="Search"]');
  if(search&&!search.parentElement.querySelector('.r8chr'))search.before(E('button',{type:'button',className:'s8ic r8chr',ariaLabel:'Chrissy AI',onclick:()=>run(chrissy)()},'✦ Chrissy AI'));
  // Tapping a platform logo goes to that account: the saved link, or on your own profile the app where you are signed in.
  const MINE={TikTok:'https://www.tiktok.com/',Instagram:'https://www.instagram.com/',Facebook:'https://www.facebook.com/me',YouTube:'https://www.youtube.com/feed/you'};
  for(const cell of app.querySelectorAll('.plats>*:not([data-r8])')){
    const state=[...cell.children].filter(c=>c.tagName!=='A').pop(),name=Object.keys(MINE).find(n=>cell.textContent.includes(n));
    const href=state?.querySelector('a')?.href||(state?.textContent==='Add link'?MINE[name]:null);
    if(!name||!href)continue;
    cell.dataset.r8='1';cell.style.position='relative';
    cell.append(E('a',{href,target:'_blank',rel:'noopener noreferrer nofollow',ariaLabel:'Open '+name,style:'position:absolute;left:0;right:0;top:0;bottom:24px',onclick:e=>e.stopPropagation()}));
  }
  const f=app.querySelector('input[type=file][aria-label="Photo or video"]');
  if(f&&!f.closest('.r8pick')){
    const label=E('span',{},'📷 Choose photo or video'),box=E('label',{className:'r8pick'},label);
    f.before(box);box.append(f);
    let view,src;
    f.addEventListener('change',()=>{const x=f.files[0];label.textContent=x?'✓ '+x.name:'📷 Choose photo or video';
      view?.remove();if(src)URL.revokeObjectURL(src);view=src=null;if(!x)return;
      src=URL.createObjectURL(x);view=x.type.startsWith('video/')?E('video',{className:'r8view',src,controls:true,muted:true,playsInline:true}):E('img',{className:'r8view',src,alt:'Your selected photo'});box.after(view)});
  }
};
new MutationObserver(apply).observe(document.body,{childList:true,subtree:true});apply();
})();
