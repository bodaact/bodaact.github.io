// Chrissy screen look (Founder's picture + 008 glass style). Add-only: same buttons, same actions.
(()=>{
const base=chrissy;
const P={back:'<path d="M15 5l-7 7 7 7"/>',shield:'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M12 8v5M12 16v.5"/>',
Producer:'<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.500"/><circle cx="15" cy="16" r="2.500"/>',Songwriter:'<path d="M9 18V5l10-2v7"/><circle cx="6.500" cy="18" r="2.500"/><path d="M14 20l6-6 2 2-6 6h-2z"/>',
Director:'<path d="M4 9h16v11H4zM4 9l-.5-4 15-2 .5 4M9 4l3 4M14 3.500l3 4"/>',Captions:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 10.500a2 2 0 100 3M17 10.500a2 2 0 100 3"/>',
Profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',Release:'<path d="M5 15c-1 1-2 5-2 6 1 0 5-1 6-2M9 15l-2-2c2-6 7-10 14-10 0 7-4 12-10 14zM15 9v.5"/>',
plan:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',talk:'<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>',image:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 17l5-5 4 4 3-3 6 6"/><circle cx="15.500" cy="9" r="1.500"/>',
'Clear chat':'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',Send:'<path d="M21 3L3 11l7 3 3 7zM10 14l5-5"/>','Report last reply':'<path d="M5 21V4h13l-3 4 3 4H5"/>','Ask for review':'<path d="M12 3l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L3 10l6-1z"/>',
'Daily feedback':'<path d="M4 4h16v12h-9l-5 4v-4H4z"/><path d="M9 10h6"/>','Founder panel':'<path d="M4 18h16M4 18L3 7l5 4 4-7 4 7 5-4-1 11"/>',Helpful:'<path d="M7 11v9H4v-9zM7 11l4-8c2 0 3 1 2.500 3L13 9h6c1 0 2 1 1.700 2.500l-1.700 7c-.3 1-1 1.500-2 1.500H7"/>',
'Not helpful':'<path d="M7 13V4H4v9zM7 13l4 8c2 0 3-1 2.500-3L13 15h6c1 0 2-1 1.700-2.500l-1.700-7C18.700 4.500 18 4 17 4H7"/>','Download my data':'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>','Turn Chrissy off':'<path d="M12 3v9M7 6a8 8 0 1010 0"/>','Turn Chrissy on':'<path d="M12 3v9M7 6a8 8 0 1010 0"/>'};
const icon=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','cl-i');s.setAttribute('aria-hidden','true');s.innerHTML=P[n]||'';return s};
const clean=t=>t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D✦⏹▶]/gu,'').trim();
const R='#app:has(.cl-head)';
document.head.append(E('style',{},`
${R}{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-content:start;padding-top:max(16px,env(safe-area-inset-top))!important;padding-bottom:130px}
body:has(.cl-head){background:radial-gradient(700px 380px at 0 0,rgba(123,47,255,.38),transparent 62%),radial-gradient(700px 420px at 100% 25%,rgba(255,46,154,.24),transparent 62%),radial-gradient(520px 380px at 50% 100%,rgba(0,229,255,.14),transparent 62%),#05010f!important}
${R}>*{grid-column:1/-1;margin:0!important;min-width:0}
${R}>.bar,${R}>.c8head,${R}>.c8welcome{display:none!important}
${R} button,${R}>input,${R} .cl-card{border:1px solid rgba(255,255,255,.14)!important;background:rgba(30,10,61,.66)!important;color:#fff;border-radius:18px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 22px rgba(0,0,0,.35)!important}
.cl-i{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:#c4a5ff}
.cl-head{order:-30;display:flex;align-items:center;gap:12px}
${R} .cl-back{width:36px;height:44px;padding:0!important;display:grid;place-items:center;background:none!important;border:0!important;box-shadow:none!important}
.cl-av{width:80px;height:80px;border-radius:50%;padding:3px;flex:none;background:conic-gradient(#00e5ff,#2e9dff,#7b2fff,#ff2e9a,#00e5ff);box-shadow:0 0 18px #7b2fff,0 0 30px rgba(255,46,154,.6)}
.cl-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;border:3px solid #05010f;box-sizing:border-box;display:block}
.cl-head small{display:block;color:#c4a5ff;letter-spacing:.2em;font-size:12px}#app .cl-head h1{margin:0;font-size:30px;line-height:1.15;color:#efd9ff!important;-webkit-text-fill-color:#efd9ff!important;background:none!important;text-shadow:0 0 16px rgba(180,90,255,.8);display:block!important}
.cl-ready{display:inline-block;margin-top:5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.16);font-size:12px;color:#d6cdf0}
${R}>.cl-note{order:-29;display:flex;gap:14px;align-items:center;padding:14px;font-size:13px;line-height:1.5;color:#c9bfe6;border:1px solid rgba(255,46,154,.45);border-radius:20px;background:rgba(30,10,61,.66)}
${R}>.cl-note .cl-i{width:40px;height:40px;color:#ff8ad0}
${R}>.cl-skills{order:-28;display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px}
${R} .cl-skills button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 2px!important;margin:0!important;font-size:13px;min-width:0;width:auto}
${R}>.cl-plan{order:-27;grid-column:1;display:flex;align-items:center;gap:10px;padding:14px 10px!important;text-align:left;background:linear-gradient(110deg,#4d16e0,#c41bd0,#ff2e9a)!important;font-size:15px}
${R}>.cl-talk{order:-26;grid-column:2}${R}>.cl-talk button{width:100%;height:auto;display:flex;align-items:center;justify-content:center;gap:8px;margin:0!important;background:linear-gradient(110deg,#17c9ee,#5a4bff,#c41bd0)!important}
${R}>.cl-talk p{font-size:12px;margin:4px 0 0}${R}>.cl-talk p:empty{display:none}
${R}>.cl-image{order:-25;display:flex;gap:14px;align-items:center;text-align:left;padding:16px!important;font-size:17px}
${R}>.cl-hello{order:-24;display:flex;gap:10px;padding:14px;max-width:92%;line-height:1.5;border-radius:20px}
.cl-hello img{width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #ff2e9a;flex:none}.cl-hello b{color:#ff6fc4;font-weight:600}
${R}>.cl-chat{order:-23}${R} .bubble{border-radius:20px;backdrop-filter:blur(14px)}
${R}>input{order:-22;padding:17px 18px!important;font-size:16px;border:1.5px solid #7b2fff!important;box-shadow:0 0 16px rgba(123,47,255,.4)!important}
${R}>.cl-send{order:-21;display:flex!important;flex-direction:row-reverse;justify-content:flex-start;gap:10px;border:0}
${R} .cl-send button{display:flex;align-items:center;justify-content:center;gap:8px;width:auto;flex:0 0 auto;padding:12px 24px!important;border-radius:999px!important;margin:0!important}
${R} .cl-send button.cl-go{background:linear-gradient(90deg,#2e9dff,#7b2fff,#ff2e9a)!important;box-shadow:0 0 18px rgba(255,46,154,.55)!important}
${R}>.cl-acts{grid-column:auto;order:-20;display:grid!important;grid-template-columns:1fr 1fr;gap:8px;align-items:stretch}
${R} .cl-acts button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:100%;margin:0!important;padding:10px 2px!important;font-size:11px;line-height:1.25;min-height:78px}
${R} .cl-voice{order:-19;display:flex;align-items:center;gap:14px;padding:16px!important;text-align:left;font-size:17px;background:linear-gradient(110deg,#2a0a5e,#4b1180)!important}
${R} .cl-sub{display:block;font-size:12px;font-weight:400;color:#d6cdf0}

/* Simple screen: picture, six options, talk. Everything else waits under More. */
${R} .cl-head{flex-direction:column;text-align:center;gap:8px;position:relative}
${R} .cl-head .cl-back{position:absolute;left:0;top:0}
${R} .cl-head .cl-av{width:190px;height:190px;padding:4px}
${R}:not(.cl-open)>.cl-note,${R}:not(.cl-open)>.cl-plan,${R}:not(.cl-open)>.cl-image,${R}:not(.cl-open)>.cl-acts,${R}:not(.cl-open)>.cl-voice,${R}:not(.cl-open)>p.note,${R}:not(.cl-open)>.vc-pause,${R}:not(.cl-open) .cl-send button:not(.cl-go){display:none!important}
${R}>.cl-talk{grid-column:1/-1;order:-20}${R}>.cl-talk button{padding:18px!important;font-size:19px}
${R} .cl-talk .cl-sub{display:none}
${R}>.cl-more{order:5;background:none!important;border:0!important;box-shadow:none!important;color:#c4a5ff;font-size:14px;text-decoration:underline}

/* 008's picture: title row, studio picture, talk bar, message pill */
${R} .cl-head{display:block;text-align:left}
.cl-top{display:flex;align-items:center;gap:12px;margin-bottom:12px}.cl-top>img{width:54px;height:54px;border-radius:14px;margin-left:auto}
${R} .cl-head .cl-back{position:static}
${R} .cl-head h1{font-size:28px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;margin:0!important}
.cl-hero{position:relative;border-radius:22px;overflow:hidden;border:1.5px solid rgba(190,120,255,.6);box-shadow:0 0 22px rgba(123,47,255,.45)}
.cl-hero>img{display:block;width:100%;aspect-ratio:10/9.4;object-fit:cover;object-position:50% 17%}
.cl-tag{position:absolute;left:12px;bottom:10px;text-align:left;text-shadow:0 1px 6px #000}.cl-tag span{display:inline-block;padding:5px 12px;border-radius:12px;background:rgba(10,0,30,.75);border:1px solid rgba(255,255,255,.25);font-size:13px}.cl-tag p{margin:6px 0 0;font-size:12px;color:#ffc4f0;max-width:110px}
.cl-plate{position:absolute;right:12px;bottom:12px;padding:6px 12px;border-radius:12px;background:rgba(30,0,60,.75);border:1px solid rgba(255,255,255,.25);font-weight:800;font-size:14px;text-align:center}.cl-plate small{display:block;font-size:10px;color:#d9a8ff;letter-spacing:.1em}
${R} .cl-skills button{padding:10px 2px!important}
${R}>.cl-chat{order:-23}${R}>.cl-talk{order:-22}${R}>input{order:-21;border-radius:999px!important;padding-right:128px!important;text-overflow:ellipsis}
${R} .cl-talk button{background:rgba(30,10,61,.75)!important;border:2px solid #9b4dff!important;border-radius:999px!important;box-shadow:0 0 20px rgba(255,46,154,.4)!important;padding:14px!important}
${R}>.cl-send{order:-20}${R}:not(.cl-open)>.cl-send{margin:-63px 7px 0 0!important;pointer-events:none}${R} .cl-send button{pointer-events:auto}
${R} .cl-send button.cl-go{padding:0 18px!important;height:46px!important;min-height:0!important}
${R}:not(.cl-open) .vc-ctl{display:none!important}
${R} .bubble~button{justify-self:start;width:auto;padding:8px 16px!important;font-size:13px}
${R}>.cl-more{justify-self:end;text-decoration:none;width:auto}
${R}>.cl-foot{order:6;text-align:center;font-size:12px;color:#9d92c4}
${R} .bubble:not(.me){background:rgba(30,10,61,.75)!important;border:1px solid rgba(190,120,255,.5)}
`));
const tile=(b,title,sub,ic)=>{b.replaceChildren(icon(ic),E('span',{},title,E('span',{className:'cl-sub'},sub)))};
chrissy=async function(start){
  await base(start);
  const input=app.querySelector('input[placeholder^="Message Chrissy"]');if(!input||app.querySelector('.cl-head'))return;
  input.placeholder='Message Chrissy';
  const bar=app.querySelector(':scope>.bar'),back=bar?.querySelector('button');
  app.append(E('div',{className:'cl-head'},
    E('div',{className:'cl-top'},E('button',{type:'button',className:'cl-back',ariaLabel:'Back',onclick:()=>back?back.click():home()},icon('back')),E('h1',{},'Chrissy AI'),E('img',{src:'icon-192.png',alt:'MG'})),
    E('div',{className:'cl-hero'},E('img',{src:'chrissy-studio.jpg',alt:'Chrissy, an AI character, waving in the MG-CORE studio'}),
      E('div',{className:'cl-tag'},E('span',{},'AI assistant'),E('p',{},'Your AI. Your Seat. Your Aura.')),E('div',{className:'cl-plate'},E('small',{},'MG-CORE'),'CHRISSY AI'))));
  const note=app.querySelector(':scope>.note');if(note){note.classList.add('cl-note');const t=note.textContent;note.replaceChildren(icon('shield'),E('span',{},t))}
  for(const row of app.querySelectorAll(':scope>.row'))if(/Producer/.test(row.textContent)){row.classList.add('cl-skills');for(const b of row.querySelectorAll('button')){const n=clean(b.textContent);b.replaceChildren(icon(n),n)}}
  for(const b of app.querySelectorAll(':scope>button')){const n=clean(b.textContent);
    if(/Today's plan/.test(n)){b.classList.add('cl-plan');tile(b,'Plus',"Today's plan",'plan')}
    if(n==='Create image'){b.classList.add('cl-image');tile(b,'Create image','Art, covers, thumbnails','image')}}
  const vc=app.querySelector(':scope>.vc');let mic;
  if(vc){vc.classList.add('cl-talk');mic=vc.querySelector('button');
    const draw=()=>{if(mic.querySelector('svg'))return;const on=/Stop/.test(mic.textContent);tile(mic,on?'Stop':'Tap to talk',on?'Listening':'Voice typing','talk')};
    draw();new MutationObserver(draw).observe(mic,{childList:true})}
  for(const d of app.querySelectorAll(':scope>div.two')){
    const send=/Send/.test(d.textContent);d.classList.add(send?'cl-send':'cl-acts');
    for(const b of d.querySelectorAll('button')){const n=clean(b.textContent);b.replaceChildren(icon(n),n);if(n==='Send')b.classList.add('cl-go')}}
  app.querySelector(':scope>div:not([class])')?.classList.add('cl-chat');
  if(!app.querySelector('.bubble'))app.append(E('div',{className:'cl-hello cl-card'},E('img',{src:'chrissy-avatar.jpg',alt:''}),E('span',{},"Hey, I'm Chrissy. Ready when you are. Pick a tool above or just tell me what we're creating today.")));
  const more=E('button',{type:'button',className:'cl-more',onclick:()=>{const open=app.classList.toggle('cl-open');more.textContent=open?'Less':'More'}},'More');app.append(more);
  app.classList.remove('cl-open');
  app.append(E('p',{className:'cl-foot'},'Chrissy is an AI, not a person, and can be wrong.'));
  if(mic){const v=E('button',{type:'button',className:'cl-voice',onclick:()=>mic.click()});tile(v,'Voice with Chrissy','Tap to speak','talk');app.append(v);
    v.style.order=-19}
};
})();
