// MG Alive on the Create post page: the photo picked there opens in the editor, already moving. Add-only.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h) #app.mg-post';
const words=()=>app.querySelector('textarea[aria-label=Caption]'),chosen=()=>app.querySelector('input[aria-label="Photo or video"]');
const isPhoto=f=>!!f&&(f.type?f.type.startsWith('image/'):/\.(jpe?g|png|webp|gif|heic)$/i.test(f.name));
const start=file=>{
  if(!file)return;
  if(!isPhoto(file))return say('MG Alive works on photos. Pick a photo.');
  const caption=words()?.value||'';
  window.mgAlivePhoto={file,caption,back:()=>{create();setTimeout(()=>{const t=words();if(t&&!t.value)t.value=caption},120)}};
  Promise.resolve(camera()).catch(e=>say(e.message));
};
const add=()=>{
  const cam=app.classList.contains('mg-post')&&app.querySelector(':scope>.cr-cam');if(!cam||app.querySelector(':scope>.mg-alive'))return;
  const own=E('input',{type:'file',accept:'image/*',hidden:true,ariaLabel:'Photo for MG Alive'});own.style.display='none';own.onchange=()=>{const f=own.files[0];own.value='';start(f)};
  const name=E('b',{},'MG Alive'),line=E('small',{},'Make your photo move and glow'),pic=document.createElementNS('http://www.w3.org/2000/svg','svg');
  pic.setAttribute('viewBox','0 0 24 24');pic.setAttribute('aria-hidden','true');pic.innerHTML='<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/><path d="M19 3v4M17 5h4M5 17v3M3.500 18.500h3"/>';
  const b=E('button',{type:'button',className:'mg-alive',onclick:()=>{const f=chosen()?.files[0];isPhoto(f)?start(f):own.click()}},pic,E('span',{},name,line));
  const fresh=()=>{const on=isPhoto(chosen()?.files[0]);b.classList.toggle('ready',on);name.textContent=on?'Make this photo Alive':'MG Alive'};
  cam.after(b,own);chosen()?.addEventListener('change',fresh);fresh();
};
new MutationObserver(()=>setTimeout(add,60)).observe(app,{childList:true});add();
document.head.append(E('style',{},`
${P}>.mg-alive{position:relative;order:1!important;flex:0 0 100%!important;display:flex!important;align-items:center;justify-content:center;gap:14px;width:100%!important;min-height:68px;margin:2px 0 12px!important;padding:12px 16px!important;border:1.5px solid rgba(255,255,255,.35)!important;border-radius:22px!important;background:linear-gradient(100deg,#ff2fb3,#7b2ff7)!important;box-shadow:0 0 22px rgba(255,47,179,.45)!important;color:#fff!important;text-align:left}
${P}>.mg-alive svg{width:34px;height:34px;flex:none;fill:none!important;stroke:#fff!important;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
${P}>.mg-alive b{display:block;font-size:18px;font-weight:800;line-height:1.2}
${P}>.mg-alive small{display:block;font-size:13px;font-weight:500;line-height:1.3;color:rgba(255,255,255,.92)}
${P}>.mg-alive.ready::after{content:'';position:absolute;inset:-2px;border-radius:24px;box-shadow:0 0 34px 7px rgba(255,47,179,.85);pointer-events:none;animation:mgAlive 1.6s ease-in-out infinite}
@keyframes mgAlive{0%,100%{opacity:.1}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){${P}>.mg-alive.ready::after{animation:none}}
`));
})();
