// 008 "Fixed" Chrissy screen. Add-only: same real buttons and actions, new arrangement.
(()=>{
const base=chrissy,R='#app:has(.cl-head)';
document.head.append(E('style',{},`
${R}>.cl-head h1{font-size:28px}
${R} .cl-hero>img{object-position:50% 12%}
${R} .cl-tag span{padding:8px 14px;border-radius:999px;font-size:14px}
${R} .cl-build{margin:14px 0 0;text-align:left}.cl-build b{font-size:18px}.cl-build p{margin:2px 0 0;font-size:14px;color:#a99bd0}
${R}>.cl-hello{order:-24;max-width:100%}
${R}>.cl-chat{order:-23}
${R}>input{order:-22;padding-top:20px!important;padding-bottom:20px!important}
${R}>.cl-send,${R}.cl-open>.cl-send{order:-21;margin:-68px 8px 0 0!important;pointer-events:none}
${R}>.cl-send button:not(.cl-go){display:none!important}
${R}>.cl-send button.cl-go{height:52px!important;border-radius:999px!important}
${R}>.cl-talk{order:-20;margin-top:8px!important}
${R} .cl-talk button{gap:14px;text-align:left;padding:12px!important}
${R} .cl-talk .cl-sub{display:block}
.cl-mic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;flex:none;background:linear-gradient(120deg,#2e9dff,#ff2e9a);box-shadow:0 0 14px #7b2fff}
.cl-mic .cl-i{color:#fff}
${R}>.cl-more{order:-10;justify-self:center;font-size:17px}
${R}>.cl-foot{order:30}
${R} .vc-ctl,${R}>.cl-voice,${R}>p.cl-stale{display:none!important}
${R}:not(.cl-open)>.cl-skills,${R}:not(.cl-open)>.cl-clear{display:none!important}
${R}.cl-open>.cl-note{order:1}
${R}.cl-open>.cl-clear{order:2}
${R}.cl-open>.cl-acts{display:contents!important}
${R}.cl-open>.cl-image{order:4}${R}.cl-open>.cl-plan{order:5;grid-column:1/-1}
${R}.cl-open>.cl-skills{order:6}
${R}.cl-open>p.note:not(.cl-note){order:7}
${R}.cl-open>.vc-pause{order:8}
${R}.cl-open>.cl-acts button,${R}.cl-open>.cl-clear,${R}.cl-open>.cl-image,${R}.cl-open>.cl-plan,${R}.cl-open>.vc-pause{grid-column:1/-1;display:flex!important;flex-direction:row;justify-content:flex-start;align-items:center;gap:12px;min-height:0;padding:13px 14px!important;font-size:15px;text-align:left;width:100%;margin:0!important;background:rgba(18,0,42,.8)!important}
${R}.cl-open>.cl-acts button{order:3}
${R}.cl-open>.cl-image .cl-sub,${R}.cl-open>.cl-plan .cl-sub{font-size:12px}
body:has(.cl-head) .mg-nav .mg-plus,body:has(.cl-head) nav .plus{margin-top:0!important;box-shadow:none!important}
`));
const MIC='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>';
chrissy=async function(start){
  await base(start);
  const head=app.querySelector('.cl-head');if(!head||head.querySelector('.cl-build'))return;
  head.querySelector('.cl-tag p')?.remove();
  head.querySelector('.cl-tag span').textContent='✦ AI assistant';
  head.append(E('div',{className:'cl-build'},E('b',{},'Tell Chrissy what to build'),E('p',{},'Songs, captions, content ideas & more.')));
  const hello=app.querySelector('.cl-hello span');if(hello)hello.replaceChildren("Hi, I'm ",E('b',{},'Chrissy'),"! Tell me what you want to create and I'll help you build it.");
  app.querySelector(':scope>input').placeholder='Message Chrissy';
  const mic=app.querySelector('.cl-talk button');
  if(mic){const dress=()=>{if(mic.querySelector('.cl-mic'))return;const svg=mic.querySelector('svg');if(!svg)return;
      svg.innerHTML=MIC;const ring=E('span',{className:'cl-mic'});svg.replaceWith(ring);ring.append(svg);
      const sub=mic.querySelector('.cl-sub');if(sub&&sub.textContent==='Voice typing')sub.textContent='Voice with Chrissy'};
    dress();new MutationObserver(dress).observe(mic,{childList:true})}
  const more=app.querySelector('.cl-more');more.textContent='More ›';
  more.addEventListener('click',()=>{more.textContent=app.classList.contains('cl-open')?'Less':'More ›'});
  const clear=[...app.querySelectorAll('.cl-send button')].find(b=>/Clear/.test(b.textContent));
  if(clear)app.append(E('button',{type:'button',className:'cl-clear',onclick:()=>clear.click()},'Clear chat'));
  app.querySelectorAll(':scope>p.note').forEach(p=>{if(/phone voices|Voice preview/.test(p.textContent))p.classList.add('cl-stale')});
};
})();

// 008 "2030" look on top. Add-only.
(()=>{
const base=chrissy,R='#app:has(.cl-head)';
document.head.append(E('style',{},`
body:has(.cl-head){background:radial-gradient(600px 260px at 0 40%,rgba(123,47,255,.28),transparent 65%),radial-gradient(600px 260px at 100% 46%,rgba(46,157,255,.18),transparent 65%),#05010f!important}
${R} .cl-top{justify-content:space-between;margin-bottom:12px}${R} .cl-top h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
${R} .cl-top>img{width:42px;height:42px;border-radius:12px;margin:0;border:1px solid rgba(255,255,255,.2)}
${R} .cl-head .cl-back{width:42px;height:42px;border-radius:50%!important;border:1px solid rgba(255,255,255,.25)!important}
.cl-pill{border:1px solid rgba(150,110,255,.7);border-radius:12px;padding:5px 18px;font-size:11px;letter-spacing:.35em;line-height:1.5;background:rgba(30,10,61,.6)}.cl-pill small{display:block;font-size:10px;color:#ff6fc4}
${R} .cl-hero{border:0;border-radius:28px;box-shadow:0 0 30px rgba(123,47,255,.4)}
${R} .cl-hero>img{aspect-ratio:911/820;object-fit:cover;object-position:50% 50%}
${R} .cl-plate,${R} .cl-build{display:none}
${R} .cl-tag{left:4%;bottom:auto;top:75.5%;width:37%;height:20%;display:flex;flex-direction:column;justify-content:center;padding:0 0 0 12px;box-sizing:border-box;border-radius:16px;background:#1c0b45;border:1px solid rgba(200,170,255,.45);text-shadow:none}
${R} .cl-tag span{background:none;border:0;padding:0;font-size:13px;font-weight:800;letter-spacing:.04em}${R} .cl-tag p{display:block;margin:3px 0 0;font-size:11px;color:#b8a9e0;max-width:none}
.cl-h2{margin:14px 0 0;text-align:center;font-size:clamp(24px,7.4vw,32px);font-weight:800;line-height:1.15;white-space:nowrap}.cl-h2 span{background:linear-gradient(90deg,#ff4fc0,#7b5bff);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.cl-h3{margin:4px 0 0;text-align:center;font-size:15px;color:#a99bd0}
${R}>.cl-hello{display:none!important}
${R}>input{padding:27px 118px 27px 62px!important;border-radius:24px!important;font-size:15px;border:1.5px solid rgba(255,110,220,.55)!important;box-shadow:0 0 18px rgba(196,75,255,.35)!important}
${R}>.cl-send,${R}.cl-open>.cl-send{order:-23;margin:0!important}
${R}>.cl-send{order:-21;position:relative;z-index:2;margin:-69px 10px 0 0!important}
${R} .cl-send button.cl-go{flex-direction:row-reverse;border-radius:18px!important;background:linear-gradient(100deg,#ff2e9a,#7b2fff)!important;height:48px!important}
${R} .cl-send button.cl-go .cl-i{color:#fff}
${R} .cl-talk button{background:linear-gradient(100deg,#2e5bff,#8b2fff 55%,#ff3fae)!important;border:1px solid rgba(255,255,255,.25)!important;border-radius:22px!important;position:relative;justify-content:center;text-align:center;min-height:74px}
${R} .cl-talk button>span:not(.cl-mic){text-align:center}
${R} .cl-mic{position:absolute;left:16px;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.18);box-shadow:none}
${R}>.cl-more{text-decoration:underline}
${R}>.cl-foot{display:flex;align-items:center;gap:12px;text-align:left;border-top:1px solid rgba(255,255,255,.12);padding-top:12px;font-size:12px;color:#a99bd0}
.cl-foot b{display:block;color:#fff;font-weight:600;font-size:13px}.cl-foot i{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(160,130,255,.5);font-style:normal;color:#ff8ad0;font-weight:800}

${R}>input{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36'%3E%3Ccircle cx='18' cy='18' r='17' fill='%23220c52' stroke='%238b6cff'/%3E%3Cpath d='M17 9l2.4 6.6L26 18l-6.6 2.4L17 27l-2.4-6.6L8 18l6.6-2.4z' fill='%23ffc4f0'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:14px center!important;padding:23px 116px 23px 58px!important;font-size:14px}
${R} .cl-hero>img{aspect-ratio:911/760}${R}{gap:8px!important;padding-top:max(10px,env(safe-area-inset-top))!important}${R} .cl-top{margin-bottom:8px}.cl-h2{margin-top:8px}
${R} .cl-talk button{min-height:66px;padding:10px!important}${R}>.cl-more{padding:2px!important;min-height:0!important}${R}>.cl-foot{padding-top:8px}
${R} .cl-tag{padding-left:10px;width:39%}${R} .cl-tag p{font-size:10px}
body:has(.cl-head) #nav>button:nth-child(3) svg{margin-top:-6px!important;box-shadow:0 0 14px rgba(196,75,255,.7)!important}
`));
chrissy=async function(start){
  await base(start);
  const head=app.querySelector('.cl-head');if(!head||head.querySelector('.cl-pill'))return;
  head.querySelector('.cl-top>img').before(E('span',{className:'cl-pill'},'MG-CORE',E('small',{},'2030')));
  head.querySelector('.cl-hero>img').src='chrissy-2030.jpg';
  head.querySelector('.cl-hero>img').alt='Chrissy, an AI character, inside a glowing ring';
  head.querySelector('.cl-tag').replaceChildren(E('span',{},'AI ASSISTANT'),E('p',{},'Here to help you create'));
  head.append(E('h2',{className:'cl-h2'},'Tell Chrissy ',E('span',{},'what to build')),E('p',{className:'cl-h3'},'Your AI. Your Seat. Your Aura.'));
  const input=app.querySelector(':scope>input');input.placeholder='Tell Chrissy what to build';
  // voice.js and chrissy-voice.js find the box by its first name, so they have already run.
  const mic=app.querySelector('.cl-talk button');
  if(mic){const sub=()=>{const s=mic.querySelector('.cl-sub');if(s&&/Voice with Chrissy|Voice typing/.test(s.textContent))s.textContent='Voice • Ideas • Instant';
      const svg=mic.querySelector('.cl-mic svg');if(svg&&!svg.dataset.w){svg.dataset.w=1;svg.innerHTML='<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>'}};
    sub();new MutationObserver(sub).observe(mic,{childList:true,subtree:true})}
  app.querySelector('.cl-foot').replaceChildren(E('i',{},'!'),E('span',{},E('b',{},'Chrissy is an AI, not a person, and can be wrong.'),'She can help you create, plan and build.'));
};
})();

// Same 2030 look for Home and the bottom bar. Add-only.
(()=>{
const R='#app:has(>.s8top):has(>.stories)';
document.head.append(E('style',{},`
body:has(#app>.s8top){background:radial-gradient(600px 260px at 0 20%,rgba(123,47,255,.34),transparent 65%),radial-gradient(600px 300px at 100% 55%,rgba(46,157,255,.2),transparent 65%),radial-gradient(500px 260px at 100% 0,rgba(255,46,154,.2),transparent 65%),#05010f!important}
${R}>.s8top .cl-pill{margin-left:8px;border:1px solid rgba(150,110,255,.7);border-radius:12px;padding:4px 8px;white-space:nowrap;font-size:9px;letter-spacing:.2em;line-height:1.5;text-align:center;color:#fff;background:rgba(30,10,61,.6)}
${R}>.s8top .cl-pill small{display:block;font-size:10px;color:#ff6fc4}
${R}>.hl-ai{background:linear-gradient(100deg,#2e5bff,#8b2fff 55%,#ff3fae)!important;border:1px solid rgba(255,255,255,.25)!important;border-radius:22px;padding:19px;font-size:18px;box-shadow:0 0 24px rgba(255,46,154,.45)!important}
#nav{background:rgba(18,4,42,.82)!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(160,110,255,.55)!important;box-shadow:0 0 22px rgba(123,47,255,.5)!important}
#nav>button:nth-child(3) svg{margin-top:-6px!important;box-shadow:0 0 14px rgba(196,75,255,.7)!important}
`));
const pill=()=>{const t=app.querySelector(':scope>.s8top');if(t&&app.querySelector(':scope>.stories')&&!t.querySelector('.cl-pill'))t.querySelector('.s8grow')?.before(E('span',{className:'cl-pill'},'MG-CORE',E('small',{},'2030')))};
new MutationObserver(pill).observe(app,{childList:true,subtree:true});pill();
})();
