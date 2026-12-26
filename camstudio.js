// Full-screen camera layout. It only rearranges: every control here drives the camera that already exists.
(()=>{
const base=camera;
camera=async function(){
  await base();
  const cv=app.querySelector('canvas.cam'),stage=cv?.closest('.stage');if(!stage)return;
  const btn=t=>[...app.querySelectorAll('button')].find(b=>b.textContent===t),sel=n=>app.querySelector('select[aria-label='+n+']');
  const main=btn('● Record'),done=btn('✓ Done'),time=stage.nextElementSibling,bar=app.querySelector('.bar');
  const sheet=E('div',{className:'cs-sheet',hidden:true}),kids=[...app.children].filter(e=>e!==bar&&e!==stage&&e!==time);
  const busy=()=>{if(sel('Length').disabled){say('Finish recording first.');return true}return false};
  const set=(s,v)=>{s.value=v;s.onchange()};
  const next=(s,list)=>{const v=list[(list.indexOf(s.value)+1)%list.length];set(s,v);return v};
  const has=(e,q)=>e.matches(q)||!!e.querySelector(q);
  const groups={
    Audio:e=>has(e,'[aria-label=Sound]')||e.matches('input[accept="audio/*"]'),
    Effects:e=>has(e,'[aria-label=Effects]')||has(e,'[aria-label=Worlds]')||e.textContent.includes('Aura'),
    'Touch Up':e=>has(e,'[aria-label=Looks]')||has(e,'select[aria-label=Filter]')||has(e,'input[type=range]'),
    Text:e=>has(e,'input[aria-label="Text on screen"]')||has(e,'input[aria-label="End credits"]'),
    Teleprompter:e=>has(e,'textarea[aria-label="Teleprompter script"]'),
    All:()=>true};
  let open='';
  const panel=name=>{open=open===name?'':name;sheet.hidden=!open;if(open){kids.forEach(k=>k.classList.toggle('cs-off',!groups[name](k)));head.firstChild.textContent=name==='All'?'Camera settings':name}};
  const head=E('div',{className:'cs-head'},E('b',{},''),B('Done',()=>panel(open)));
  sheet.append(head,...kids);
  const mk=(label,face,fn,cls)=>{const x=B(face,fn,cls||'cs-ic');x.setAttribute('aria-label',label);return x};
  const tool=(icon,label,fn)=>{const x=mk(label,'',fn,'cs-tool');const i=E('span',{},icon);x.append(i,E('small',{},label));x.icon=i;return x};
  const flash=mk('Flash','⚡',()=>btn('Flash').click());
  const zoomR=app.querySelector('input[type=range]')||sheet.querySelector('input[type=range]');
  const zoom=mk('Zoom','1×',()=>{const v=+zoomR.value>=4?1:+zoomR.value>=2?4:2;zoomR.value=v;zoomR.oninput();zoom.textContent=v+'×'});
  const timer=mk('Timer','⏱',()=>{if(busy())return;const v=next(sel('Timer'),['0','3','10']);timer.textContent=v==='0'?'⏱':v+'s';say(v==='0'?'Timer off.':'Timer: '+v+' seconds.')});
  const top=E('div',{className:'cs-top'},mk('Close camera','✕',()=>create()),E('div',{},flash,zoom,timer),mk('Camera settings','⚙',()=>panel('All')));
  const len=tool('15','Length',()=>{if(busy())return;len.icon.textContent=next(sel('Length'),['15','60','180'])});
  const tools=E('div',{className:'cs-tools'},tool('♫','Audio',()=>panel('Audio')),tool('✦','Effects',()=>panel('Effects')),len,
    tool('👤','Green Screen',()=>{const w=sheet.querySelector('button[aria-label="World effect"]');if(!w)return say('Green Screen is not available on this device.');if(!w.classList.contains('on'))w.click();if(open!=='Effects')panel('Effects')}),
    tool('☰','Teleprompter',()=>panel('Teleprompter')),tool('Aa','Text',()=>panel('Text')),tool('🪄','Touch Up',()=>panel('Touch Up')),
    tool('▦','Grid',()=>btn('Grid').click()),tool('⇋','Mirror',()=>btn('Mirror').click()));
  let mode='REEL';
  const shutter=mk('Record','',()=>{if(mode==='POST')return btn('Photo').click();if(main.hidden&&!done.hidden)return done.click();main.click()},'cs-shutter');
  const look=(face,name)=>{const x=mk(name+' look',face,()=>{if(busy())return;const f=sel('Filter');set(f,f.value===name?'None':name);looks.forEach(b=>b.classList.toggle('on',b===x&&f.value===name))},'cs-look');return x};
  const looks=[look('Glow','Chrissy Glow'),look('90s','Rewind 90s')];
  const modes=['POST','STORY','REEL'].map(m=>mk(m+' mode',m,()=>{if(busy())return;pickMode(m)},'cs-mode'));
  function pickMode(m){mode=m;modes.forEach(x=>x.classList.toggle('on',x.textContent===m));if(m!=='POST'){const v=m==='STORY'?'15':'60';set(sel('Length'),v);len.icon.textContent=v}shutter.classList.toggle('photo',m==='POST');shutter.setAttribute('aria-label',m==='POST'?'Take photo':'Record')}
  const foot=E('div',{className:'cs-foot'},mk('Upload from your phone','🖼',()=>create()),E('div',{},...modes),mk('Flip camera','⟲',()=>btn('Flip').click()));
  done.classList.add('cs-done');
  stage.append(top,tools,time,E('div',{className:'cs-row'},done,shutter,...looks));
  const studio=E('div',{className:'studio'},stage,foot,sheet);
  app.append(studio);main.classList.add('cs-hide');
  [...app.children].forEach(e=>{if(e!==studio)e.classList.add('cs-hide')});
  new MutationObserver(()=>{const t=main.textContent;shutter.classList.toggle('rec',t.includes('Pause'));shutter.classList.toggle('paused',t.includes('Resume'));time.classList.toggle('live',t!=='● Record')}).observe(main,{childList:true});
  pickMode('REEL');
};
document.head.append(E('style',{textContent:`
.cs-hide,.cs-off{display:none!important}
.studio{position:fixed;inset:0;margin:auto;max-width:430px;z-index:40;background:#07070f;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
#msg{z-index:60}
.studio .stage{flex:1;min-height:0;position:relative}
.studio .stage>canvas.cam{width:100%;height:100%;max-height:none;object-fit:contain;border-radius:18px}
.studio button{color:#fff;background:none;text-shadow:0 1px 4px #000}
.cs-top{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;align-items:center}.cs-top>div{display:flex;gap:6px}
button.cs-ic{width:44px;height:44px;border-radius:50%;background:#0006;font-size:19px;padding:0}
.cs-tools{position:absolute;left:8px;top:64px;bottom:120px;display:flex;flex-direction:column;justify-content:center;gap:2px;overflow-y:auto}
button.cs-tool{display:flex;align-items:center;gap:10px;padding:3px;text-align:left;flex:none}
.cs-tool span{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#0006;border:1.5px solid #a78bfa;font-size:16px}.cs-tool small{font-size:13px;font-weight:700}
.cs-row{position:absolute;bottom:14px;left:0;right:0;height:84px}
button.cs-shutter{position:absolute;left:calc(50% - 40px);width:80px;height:80px;border-radius:50%;border:5px solid #fff;background:linear-gradient(135deg,#2563eb,#7c3aed,#c026d3);box-shadow:0 0 18px #7c3aed;padding:0}
button.cs-shutter.photo{background:#fff}
button.cs-shutter.rec{background:#e11d48;border-radius:26px;box-shadow:0 0 22px #e11d48}button.cs-shutter.paused{background:#fbbf24}
button.cs-look{position:absolute;bottom:14px;width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#1e1b4b,#7c3aed);border:2px solid #fff;font-size:12px;padding:0}
.cs-row>.cs-look:nth-last-child(2){left:calc(50% + 56px)}.cs-row>.cs-look:last-child{left:calc(50% + 116px)}button.cs-look.on{border-color:#22d3ee;box-shadow:0 0 14px #22d3ee}
.studio button.cs-done{position:absolute;bottom:20px;left:calc(50% - 140px);background:#7c3aed;border-radius:20px}
.studio .stage>.note{position:absolute;top:60px;left:0;right:0;text-align:center;color:#fff;text-shadow:0 1px 4px #000}.studio .stage>.note.live{color:#ff4d6d;font-size:16px;font-weight:800}
.studio .tp{top:90px;left:60px}
.cs-foot{display:flex;align-items:center;justify-content:space-between;padding:8px 10px}.cs-foot>div{display:flex;gap:4px}
button.cs-mode{font-size:13px;letter-spacing:1px;opacity:.55;padding:8px 10px}button.cs-mode.on{opacity:1;border-bottom:3px solid #a78bfa;border-radius:0}
.cs-sheet{position:absolute;left:0;right:0;bottom:0;max-height:52%;overflow-y:auto;background:#fff;color:#111;border-radius:20px 20px 0 0;padding:10px 12px calc(14px + env(safe-area-inset-bottom));z-index:2}
.studio .cs-sheet button{color:#111;background:#ededf2;text-shadow:none}
.cs-head{display:flex;justify-content:space-between;align-items:center}`}));
})();
