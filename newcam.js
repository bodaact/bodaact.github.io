// The new MG camera, built to the Founder's picture. It takes over camera(); the old camera screen no longer opens.
// Effects are blend layers drawn on the canvas (iPhone has no ctx.filter), so what you see is what is saved.
(()=>{
const W=720,H=1280,MAX=60;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const VT=()=>['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported(t));
const svg=d=>{const t=document.createElement('template');t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';return t.content.firstChild};
const I={x:'<path d="M5 5l14 14M19 5 5 19"/>',note:'<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  flip:'<path d="M4 9a2 2 0 0 1 2-2h2l1-2h6l1 2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',wand:'<path d="m5 19 10-10M17 3v4M15 5h4M7 4v3M5.5 5.5h3M19 13v3M17.5 14.5h3"/>',
  gauge:'<path d="M4 17a9 9 0 1 1 16 0M12 14l4-4"/>',face:'<circle cx="12" cy="12" r="8"/><path d="M9 11h.01M15 11h.01M9 15c2 1.5 4 1.5 6 0"/>',pic:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 4 4 2-2 3 3"/>'};

// Effects. small is a shrunk copy used for the soft glow.
const small=E('canvas',{width:45,height:80});
const layer=(g,w,h,mode,fill,a=1)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=fill;g.fillRect(0,0,w,h);g.restore()};
const ramp=(g,w,h,...c)=>{const l=g.createLinearGradient(0,0,w,h);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l};
const soft=(g,cv,a,mode='screen')=>{small.getContext('2d').drawImage(cv,0,0,45,80);g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.drawImage(small,0,0,cv.width,cv.height);g.restore()};
// Film grain: one small noise tile, moved a little each frame.
const grain=E('canvas',{width:128,height:128});{const x=grain.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data.set([v,v,v,255],i)}x.putImageData(d,0,0)}
const EFFECTS={
  Original:()=>{},
  Glow:(g,cv)=>{soft(g,cv,.45);layer(g,cv.width,cv.height,'soft-light','#fff0f6',.6)},
  Neon:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'overlay',ramp(g,w,h,'#7b2fff','#ff2e9a'),.75);layer(g,w,h,'soft-light','#c100ff',.5)},
  Film:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'color','#a8743f',.55);const v=g.createRadialGradient(w/2,h/2,w*.3,w/2,h/2,h*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');layer(g,w,h,'source-over',v);
    g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.28;g.translate(-Math.random()*64,-Math.random()*64);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w+64,h+64);g.restore()},
  Mono:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'saturation','#808080');layer(g,w,h,'overlay','#777',.25)},
  'Beat Sync':(g,cv,beat)=>{const{width:w,height:h}=cv;layer(g,w,h,'overlay',ramp(g,w,h,'#2e00ff','#ff00c8'),.35+.55*beat);layer(g,w,h,'screen','#ff2fb3',.28*beat)},
};

document.head.append(E('style',{},`
.nc{position:fixed;inset:0;z-index:1000;background:#05010d;color:#fff;overflow:hidden;touch-action:manipulation;-webkit-user-select:none;user-select:none}
#msg{z-index:1100}
.nc canvas.nc-view{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;margin:0;max-height:none;border-radius:0}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-b{all:unset!important;box-sizing:border-box!important;cursor:pointer!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;color:#fff!important;background:none;border:0;box-shadow:none!important;margin:0!important;min-height:0;-webkit-tap-highlight-color:transparent!important;text-shadow:0 1px 4px rgba(0,0,0,.7)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-b:focus-visible{outline:2px solid #ff2fb3!important}
.nc svg{width:28px;height:28px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
.nc-top{position:absolute;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));height:46px;display:flex;align-items:center;gap:10px}
.nc-top img{height:28px;width:auto;margin:0;min-height:0;aspect-ratio:auto;border-radius:0}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-x{width:44px!important;height:44px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add{position:absolute!important;left:50%!important;transform:translateX(-50%)!important;flex-direction:row!important;gap:8px!important;max-width:52%!important;height:44px!important;padding:0 18px!important;border-radius:999px!important;background:rgba(10,4,24,.6)!important;border:1px solid rgba(255,255,255,.3)!important;font-weight:700!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add span{overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;min-width:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add svg{width:20px!important;height:20px!important;flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-flip{margin-left:auto!important;width:46px!important;height:46px!important;border-radius:50%!important;background:rgba(10,4,24,.55)!important}
html body .nc-rail{position:absolute!important;right:8px!important;top:calc(68px + env(safe-area-inset-top))!important;display:flex!important;flex-direction:column!important;gap:14px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rail .nc-b{width:58px!important;min-height:48px!important;font-size:12px!important;font-weight:600!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rail .on{color:#ff6ad5!important}
.nc-low{position:absolute;left:0;right:0;bottom:0;padding:24px 0 calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(5,1,13,.85) 55%)}
html body .nc-fx{display:flex!important;gap:12px!important;overflow-x:auto!important;padding:4px 12px!important;scrollbar-width:none!important}
html body .nc-fx[hidden]{display:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .nc-b{flex:none!important;width:64px!important;font-size:12px!important;color:#cfc4ee!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx canvas{width:58px!important;height:58px!important;border-radius:50%!important;border:3px solid transparent!important;margin:0!important;object-fit:cover!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .on{color:#fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .on canvas{border-color:#ff2fb3!important;box-shadow:0 0 14px #ff2fb3!important}
.nc-mid{display:flex;align-items:center;justify-content:space-between;padding:10px 28px}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-gal,html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wand{width:52px!important;height:52px!important;border-radius:14px!important;background:rgba(10,4,24,.6)!important;border:1.5px solid rgba(255,255,255,.55)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wand{border-radius:50%!important;border:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rec{width:78px!important;height:78px!important;border-radius:50%!important;background:#fff!important;border:6px solid #e54bd8!important;box-shadow:0 0 22px #7b2ff7!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rec.on{background:#ff2e6a!important;border-radius:24px!important}
html body .nc-modes{display:flex!important;justify-content:space-around!important;padding:2px 10px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-modes .nc-b{padding:6px 8px!important;color:#bdb4d6!important;font-weight:600!important;border-bottom:3px solid transparent!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-modes .on{color:#fff!important;border-bottom-color:#ff2fb3!important}
html body .nc-big{position:absolute!important;left:0!important;right:0!important;top:34%!important;text-align:center!important;font-size:90px!important;font-weight:900!important;pointer-events:none!important;text-shadow:0 0 24px #000!important}
.nc-time{position:absolute;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));background:#ff2e6a;border-radius:999px;padding:3px 12px;font-weight:800}
.nc-time:empty{display:none}
.nc-sheet{position:absolute;left:0;right:0;bottom:0;max-height:78%;overflow-y:auto;background:#120824;border-radius:24px 24px 0 0;border-top:1px solid rgba(139,92,255,.6);padding:14px 16px calc(24px + env(safe-area-inset-bottom));z-index:3}
.nc-head h2{margin:0;font-size:24px}.nc-head small{display:block;color:#c9a7ff;font-weight:400;font-size:13px}.nc-head img{height:32px;width:auto;margin:0 10px 0 0;min-height:0;aspect-ratio:auto;border-radius:0}
.nc-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-chips .nc-pill{flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-chips .nc-pill.on{border-color:transparent!important;background:linear-gradient(90deg,#ff2fb3,#7b2ff7)!important}
.nc-head{display:flex;justify-content:space-between;align-items:center;font-size:19px;font-weight:800}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-pill{min-height:44px!important;padding:0 18px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.8)!important;flex-direction:row!important;font-weight:700!important;text-align:center!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-go{border:0!important;background:linear-gradient(90deg,#7b2ff7,#ff2fb3)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wide{display:flex!important;width:100%!important;margin:10px 0!important}
.nc-sheet label.nc-own{display:flex;gap:10px;align-items:center;margin:10px 0;font-size:14px}
.nc-sheet label.nc-own input{width:22px;height:22px;flex:none;margin:0}
.nc-sheet input[type=search]{width:100%;box-sizing:border-box;margin:8px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
.nc-sheet input[type=range]{width:100%;accent-color:#ff2fb3}
.nc-sheet canvas.nc-wave{width:100%;height:56px;margin:8px 0 0}
.nc-sheet p{color:#c4a5ff;font-size:13px;margin:6px 0}
.nc-done{position:absolute;inset:0;background:#05010d;display:flex;flex-direction:column;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));z-index:4}
.nc-bin{position:absolute;left:0;right:0;top:0;height:90px;background:rgba(255,46,106,.85);display:flex;align-items:center;justify-content:center;font-weight:800;z-index:2;pointer-events:none}
.nc-bin[hidden],.nc-sheet label.nc-own[hidden]{display:none}
#ncam .nc-sheet.nc-short{top:auto;max-height:70%}
.nc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}
.nc-sheet input[type=text]{width:100%;box-sizing:border-box;margin:10px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-grid .nc-pill{padding:6px!important;font-size:14px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sticker{font-size:34px!important;min-height:56px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-swatch{height:80px!important;border-radius:14px!important;border:1px solid #fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-dot{flex:none!important;width:40px!important;height:40px!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.6)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-dot.on{border:4px solid #fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) button.nc-pill.on{background:linear-gradient(90deg,#ff2fb3,#7b2ff7)!important}
.nc-done video,.nc-done>img{flex:1;min-height:0;width:100%;object-fit:contain;margin:0;aspect-ratio:auto}
#ncam .nc-sheet{max-height:none;top:calc(8px + env(safe-area-inset-top))}
#ncam .nc-head h2{font-size:28px;line-height:1.1}#ncam .nc-head h2 span{color:#e93fd0}
html body #ncam .nc-head img{height:40px!important;width:auto!important}
#ncam .nc-sheet .mg-song{border:1px solid rgba(139,92,255,.4);border-radius:14px;padding:8px;margin:8px 0;background:#140b2e}
html body #ncam .nc-sheet .mg-song button.mg-pv{background:linear-gradient(135deg,#ff2fb3,#7b2ff7)!important;border:0!important;color:#fff!important}
#ncam .nc-card{border:1.5px solid #e54bd8;border-radius:18px;padding:12px;margin:12px 0;background:#1a0b35;box-shadow:0 0 16px rgba(229,75,216,.35)}
#ncam .nc-card:empty{display:none}
html body #ncam .nc-card input[type=range]{height:28px;margin:0}

`));

// Drafts stay on this phone.
const drafts=()=>new Promise((ok,no)=>{const r=indexedDB.open('mg-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=async(mode,f)=>{const d=await drafts();return new Promise((ok,no)=>{const t=d.transaction('d',mode),r=f(t.objectStore('d'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=()=>no(t.error)})};
let close=null;
async function open(){
  close?.();window.mgStopSound?.();
  let stream=null,facing='user',effect='Original',mode='VIDEO',beauty=false,wait_=0,flash='Off',raf=0,rec=null,chunks=[],timer=0,counting=0,dead=false,ac=null,playing=null,analyser=null,holding=0;
  const song={file:null,buf:null,name:'',start:0,vol:.8,voice:1};
  const items=[];let bg=null,cells=0,shots=[],drag=null,busyBoom=false;
  const video=E('video',{muted:true,playsInline:true,autoplay:true}),view=E('canvas',{width:W,height:H,className:'nc-view'}),g=view.getContext('2d');
  const btn=(cls,label,f,...kids)=>E('button',{type:'button',className:'nc-b '+cls,ariaLabel:label,onclick:f},...kids);
  const root=E('div',{className:'nc',id:'ncam'}),big=E('div',{className:'nc-big'}),time=E('div',{className:'nc-time'});
  const audioCtx=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
  const shut=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);clearInterval(timer);clearInterval(counting);clearTimeout(holding);stopSong();
    if(rec?.state==='recording'){rec.onstop=null;rec.stop()}stream?.getTracks().forEach(t=>t.stop());ac?.close().catch(()=>{});root.remove();watch.disconnect();close=null};
  close=shut;
  // If another screen is opened underneath, the camera turns itself off.
  const mark=E('div',{className:'nc-mark'}),watch=new MutationObserver(()=>{if(!mark.isConnected)shut()});

  async function start(){
    stream?.getTracks().forEach(t=>t.stop());
    const v={facingMode:facing,width:{ideal:1280},height:{ideal:720}};
    try{stream=await navigator.mediaDevices.getUserMedia({video:v,audio:{echoCancellation:true,noiseSuppression:true}})}
    catch{try{stream=await navigator.mediaDevices.getUserMedia({video:v});say('Microphone is off, so your voice will not be recorded.')}catch{return say('Allow the camera for this site, then open it again.')}}
    if(dead)return stream.getTracks().forEach(t=>t.stop());
    video.srcObject=stream;await video.play().catch(()=>{});torch();
  }
  const beat=()=>{if(analyser&&playing){const d=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(d);let s=0;for(let i=0;i<8;i++)s+=d[i];return Math.pow(s/2040,2)}
    return Math.pow(Math.max(0,Math.cos(performance.now()/1000*Math.PI*4)),4)}; // no song: 120 beats a minute
  let frame=0;
  function draw(){
    if(dead)return;raf=requestAnimationFrame(draw);
    const w=video.videoWidth,h=video.videoHeight;if(!w&&!bg)return;
    const k=Math.max(W/w,H/h),sw=W/k,sh=H/k;
    const b=beat(),z=effect==='Beat Sync'?1+.08*b:1; // Beat Sync punches in on each beat
    if(bg){g.fillStyle=ramp(g,W,H,...bg);g.fillRect(0,0,W,H)}else{g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);if(facing==='user'){g.translate(W,0);g.scale(-1,1)}g.drawImage(video,(w-sw)/2,(h-sh)/2,sw,sh,0,0,W,H);g.restore()}
    if(beauty){soft(g,view,.3,'source-over');soft(g,view,.16)}
    EFFECTS[effect](g,view,b);
    for(const t of items){g.save();g.font='900 '+t.size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=t.color;
      if(t.glow){g.shadowColor=t.color;g.shadowBlur=24}g.fillText(t.text,t.x,t.y,W-20);g.restore()}
    if(frame++%12===0&&!fx.hidden)thumbs.forEach(([name,c])=>{const t=c.getContext('2d');t.drawImage(view,0,0,W,H,0,-50,116,206);if(name!==effect&&effect==='Original')EFFECTS[name](t,c,.8)});
  }

  // Words and stickers: drag to move, two fingers to resize, drop on the top bar to delete.
  const bin=E('div',{className:'nc-bin',hidden:true},'Drop here to delete'),fingers=new Map();let pinch=0;
  const point=e=>{const r=view.getBoundingClientRect(),k=Math.max(r.width/W,r.height/H);return{x:(e.clientX-r.left-(r.width-W*k)/2)/k,y:(e.clientY-r.top-(r.height-H*k)/2)/k}};
  view.style.touchAction='none';
  view.addEventListener('pointerdown',e=>{const p=point(e);fingers.set(e.pointerId,p);
    if(!drag){drag=[...items].reverse().find(t=>Math.abs(p.x-t.x)<Math.max(70,t.size*t.text.length*.35)&&Math.abs(p.y-t.y)<t.size)||null;if(drag){bin.hidden=false;view.setPointerCapture(e.pointerId)}}});
  view.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const p=point(e);fingers.set(e.pointerId,p);if(!drag)return;
    if(fingers.size>1){const[a,b]=[...fingers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)drag.size=Math.max(24,Math.min(240,drag.size*d/pinch));pinch=d}else{drag.x=p.x;drag.y=p.y}});
  for(const n of ['pointerup','pointercancel'])view.addEventListener(n,e=>{const p=point(e);fingers.delete(e.pointerId);pinch=0;if(fingers.size||!drag)return;
    if(e.clientY<90&&n==='pointerup')items.splice(items.indexOf(drag),1);drag=null;bin.hidden=true});

  // Effects row: each circle is a live picture of you with that effect.
  const thumbs=[],fx=E('div',{className:'nc-fx'},...Object.keys(EFFECTS).map(name=>{const c=E('canvas',{width:116,height:116});thumbs.push([name,c]);
    const b=btn(name==='Original'?'on':'',name,()=>{effect=name;[...fx.children].forEach(x=>x.classList.toggle('on',x===b))},c,E('span',{},name));return b}));

  // Sound.
  function stopSong(){try{playing?.stop()}catch{}playing=null}
  const playSong=(dest,loud=true)=>{const ctx=audioCtx(),s=ctx.createBufferSource(),gain=ctx.createGain();s.buffer=song.buf;gain.gain.value=song.vol;analyser=ctx.createAnalyser();analyser.fftSize=256;
    s.connect(gain);gain.connect(analyser);if(loud)gain.connect(ctx.destination);if(dest)gain.connect(dest);s.start(0,Math.min(song.start,Math.max(0,song.buf.duration-1)));playing=s;return s};
  const addLabel=E('span',{},'Add sound');
  async function load(file){
    try{const data=await file.arrayBuffer();song.buf=await audioCtx().decodeAudioData(data);song.file=file;song.name=file.name.replace(/\.[^.]+$/,'');song.start=0;addLabel.textContent=song.name;return true}
    catch{say('That file could not be read. Try an MP3, M4A or WAV.');return false}
  }
  let sheet=null;
  const closeSheet=()=>{stopSong();window.mgStopSound?.();sheet?.remove();sheet=null};
  function soundSheet(){
    if(rec?.state==='recording')return;closeSheet();
    const own=E('input',{type:'checkbox'}),input=E('input',{type:'file',accept:'audio/*',hidden:true,ariaLabel:'My song file'}),mine=E('div',{className:'nc-card'}),list=E('div',{}),search=E('input',{type:'search',placeholder:'Search songs',ariaLabel:'Search the catalog',maxLength:80});
    own.onchange=()=>{if(own.checked)input.click()};
    const tick=E('label',{className:'nc-own',hidden:true},own,'I own this music or have permission to use it');
    const trim=()=>{
      if(!song.buf)return mine.replaceChildren();
      const c=E('canvas',{width:600,height:100,className:'nc-wave'}),data=song.buf.getChannelData(0),step=Math.floor(data.length/100)||1,peaks=Array.from({length:100},(_,i)=>{let m=0;for(let j=i*step;j<(i+1)*step&&j<data.length;j+=50)m=Math.max(m,Math.abs(data[j]));return m}),top=Math.max(...peaks)||1;
      const at=E('p',{}),paint=()=>{const x=c.getContext('2d');x.clearRect(0,0,600,100);peaks.forEach((p,i)=>{x.fillStyle=i/100>=song.start/song.buf.duration?'#ff2fb3':'#4b2c85';const h=Math.max(4,p/top*96);x.fillRect(i*6,(100-h)/2,4,h)});at.textContent='Starts at '+Math.floor(song.start/60)+':'+String(Math.floor(song.start%60)).padStart(2,'0')};
      const range=(label,max,value,step_,f)=>{const r=E('input',{type:'range',min:0,max,step:step_,ariaLabel:label});r.value=value;r.oninput=()=>f(+r.value);return[E('p',{},label),r]};
      const from=range('Start point',Math.max(0,Math.floor(song.buf.duration-1)),song.start,1,v=>{song.start=v;paint()});from[1].onchange=()=>{stopSong();playSong()};
      mine.replaceChildren(E('b',{},'♪ '+song.name),E('p',{},'Pick your part'),c,at,...from,...range('Song volume',1,song.vol,.05,v=>{song.vol=v;stopSong();playSong()}),...range('Your voice volume',2,song.voice,.05,v=>{song.voice=v}),
        btn('nc-pill nc-go nc-wide','Use this sound',closeSheet,'♪ Use this sound'),
        E('div',{},btn('nc-pill','Play from start point',()=>{stopSong();window.mgStopSound?.();playSong()},'▶ Play'),btn('nc-pill nc-wide','Remove sound',()=>{stopSong();song.buf=song.file=null;addLabel.textContent='Add sound';trim()},'Remove sound')));
      paint();
    };
    input.onchange=async()=>{const f=input.files[0];if(f&&await load(f)){window.mgStopSound?.();trim()}input.value=''};
    // Only songs that may go into a video are listed here: MG Originals and licensed songs. MG has none yet.
    let turn=0,wait,listen=false,chip='For you';
    const CHIPS=['For you','Trending','MG Originals','Hip-Hop','R&B','Saved'],chips=E('div',{className:'nc-chips'},...CHIPS.map(n=>{const b=btn('nc-pill'+(n===chip?' on':''),n,()=>{chip=n;search.value='';[...chips.children].forEach(x=>x.classList.toggle('on',x===b));find()},n);return b}));
    const find=async()=>{const q=search.value.trim(),my=++turn;
      if(!listen)return list.replaceChildren(E('p',{},q?'No usable songs match '+q+' yet.':'No MG Originals or licensed songs yet.'));
      list.replaceChildren(E('p',{},'Loading songs…'));
      try{const rows=q?await window.mgSongRows(q):chip==='Saved'?window.mgSavedRows():await window.mgTopRows({'Hip-Hop':18,'R&B':15}[chip]);if(my!==turn)return;
        list.replaceChildren(...(rows.length?[...rows,E('p',{},'Previews provided courtesy of iTunes.')]:[E('p',{},'No songs found.')]))}
      catch{if(my===turn)list.replaceChildren(E('p',{},'Songs did not load. Wait a minute and try again.'))}};
    search.oninput=()=>{clearTimeout(wait);wait=setTimeout(find,450)};
    const listenBtn=btn('nc-pill nc-wide','Listen only',()=>{listen=!listen;window.mgStopSound?.();listenBtn.textContent=listen?'Back to songs for videos':'Listen only: Apple previews';find()},'Listen only: Apple previews');
    sheet=E('div',{className:'nc-sheet',role:'dialog',ariaLabel:'Add sound'},
      E('div',{className:'nc-head'},E('div',{style:'display:flex;align-items:center'},E('img',{src:'mg-mark.png',alt:'MG'}),E('div',{},E('h2',{},'Add ',E('span',{},'sound')),E('small',{},'Music catalog'))),btn('nc-pill','Close',closeSheet,'✕')),
      search,chips,mine,
      btn('nc-pill nc-go nc-wide','Use a song from my phone',()=>{if(own.checked)return input.click();tick.hidden=false;say('Tick the box to choose your song.')},'Use a song from my phone'),tick,input,listenBtn,list);
    root.append(sheet);trim();find();
  }

  // Tools: text, stickers, create, layout, drafts.
  const panel=(name,...kids)=>{if(rec?.state==='recording')return;closeSheet();sheet=E('div',{className:'nc-sheet nc-short',role:'dialog',ariaLabel:name},E('div',{className:'nc-head'},E('span',{},name),btn('nc-pill','Close',closeSheet,'✕')),...kids);root.append(sheet)};
  const add=(text,size,color,glow)=>{items.push({text,size,color,glow,x:W/2,y:H*.4+items.length%5*70});closeSheet()};
  function textTool(){
    const box=E('input',{type:'text',placeholder:'Type something',ariaLabel:'Your text',maxLength:60});let color='#ffffff',glow=false;
    const dots=E('div',{className:'nc-chips'},...['#ffffff','#ff2fb3','#7b2ff7','#00e5ff','#ffe600','#000000'].map(c=>{const b=btn('nc-dot','Colour '+c,()=>{color=c;[...dots.children].forEach(x=>x.classList.toggle('on',x===b))});b.style.setProperty('background',c,'important');return b}));
    const neon=btn('nc-pill','Glow text',()=>{glow=!glow;neon.classList.toggle('on',glow)},'Glow text');
    panel('Text',box,dots,neon,btn('nc-pill nc-go nc-wide','Put on screen',()=>box.value.trim()?add(box.value.trim(),64,color,glow):say('Type something first.'),'Put on screen'));
  }
  const stickerTool=()=>panel('Stickers',E('div',{className:'nc-grid'},...['🔥','💜','✨','👑','🎵','📸','💯','🫶','⭐','🌙','💎','🚀','❤️','😂','👀','🎤'].map(x=>btn('nc-sticker','Sticker '+x,()=>add(x,120,'#fff',false),x))),E('p',{},'Drag to move. Two fingers to resize. Drop on the top to delete.'));
  const createTool=()=>panel('Create',E('div',{className:'nc-grid'},...[['#7b2ff7','#ff2fb3'],['#0d0221','#7b2ff7'],['#ff2fb3','#ff8a00'],['#001a33','#00e5ff'],['#000000','#000000']].map((c,i)=>{const b=btn('nc-swatch','Background '+(i+1),()=>{bg=c;closeSheet()});b.style.setProperty('background','linear-gradient(135deg,'+c[0]+','+c[1]+')','important');return b})),
    btn('nc-pill nc-wide','Use camera',()=>{bg=null;closeSheet()},'Use camera'),btn('nc-pill nc-wide','Add text',textTool,'Add text'));
  const layoutTool=()=>panel('Layout',E('div',{className:'nc-grid'},...[2,3,4,6].map(n=>btn('nc-pill',n+' photos',()=>{cells=n;shots=[];mode='NORMAL';[...modes.children].forEach(x=>x.classList.toggle('on',x.ariaLabel==='Normal'));closeSheet();say('Layout: take photo 1 of '+n+'.')},n+' photos'))),
    btn('nc-pill nc-wide','Layout off',()=>{cells=0;shots=[];closeSheet()},'Layout off'));
  async function draftTool(){
    let all;try{all=await store('readonly',o=>o.getAll())}catch{return say('Drafts are not available in this browser.')}
    panel('Drafts',...(all.length?all.reverse().map((d,i)=>E('div',{style:'display:flex;gap:8px;margin:8px 0'},btn('nc-pill nc-wide','Open draft '+(i+1),()=>{closeSheet();review(d.file,d.id)},(d.file.type.startsWith('video/')?'Video':'Photo')+' · '+new Date(d.at).toLocaleString()),btn('nc-pill','Delete draft '+(i+1),async()=>{await store('readwrite',o=>o.delete(d.id));draftTool()},'Delete'))):[E('p',{},'No drafts yet. Take a photo or video, then tap Save draft.')]));
  }
  const toolsSheet=()=>panel('Tools',E('div',{className:'nc-grid'},...[['Text',textTool],['Stickers',stickerTool],['Create',createTool],['Layout',layoutTool],['Drafts',draftTool]].map(([n,f])=>btn('nc-pill',n,f,n))));

  // Rail.
  const dark=()=>{const c=small.getContext('2d');c.drawImage(view,0,0,45,80);const d=c.getImageData(0,0,45,80).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return n/(d.length/4*3)<60};
  const torch=async(on=flash==='On')=>{const t=stream?.getVideoTracks()[0];if(t?.getCapabilities?.().torch)await t.applyConstraints({advanced:[{torch:on}]}).catch(()=>{})};
  const rail=(icon,label,f)=>{const b=btn('',label,()=>f(b),svg(I[icon]),E('span',{},label));return b};
  const side=E('div',{className:'nc-rail'},
    rail('bolt','Flash',b=>{flash={Off:'On',On:'Auto',Auto:'Off'}[flash];b.classList.toggle('on',flash!=='Off');b.lastChild.textContent=flash==='Off'?'Flash':'Flash '+flash;torch()}),
    rail('clock','Timer',b=>{wait_=wait_===0?3:wait_===3?10:0;b.classList.toggle('on',!!wait_);b.lastChild.textContent=wait_?wait_+'s':'Timer'}),
    rail('wand','Effects',()=>{fx.hidden=!fx.hidden}),
    rail('gauge','Speed',()=>say('Speed is not built yet.')),
    rail('face','Beauty',b=>{beauty=!beauty;b.classList.toggle('on',beauty)}),
    rail('pic','More',toolsSheet));

  // Photo, video and what to do with them.
  const lit=()=>flash==='On'||flash==='Auto'&&dark();
  const light=()=>{if(!lit())return()=>{};const w=E('div',{style:'position:absolute;inset:0;background:#fff;z-index:2'});root.append(w);return()=>w.remove()};
  async function photo(){
    const use=lit(),off=light();if(use){await torch(true);await wait(350)}
    if(cells){const c=E('canvas',{width:W,height:H});c.getContext('2d').drawImage(view,0,0);shots.push(c);off();torch();
      if(shots.length<cells)return say('Photo '+(shots.length+1)+' of '+cells+'.');
      const cols=cells<4?1:2,rows=Math.ceil(cells/cols),out=E('canvas',{width:W,height:H}),o=out.getContext('2d'),cw=W/cols,ch=H/rows;
      shots.forEach((p,i)=>{const k=Math.max(cw/W,ch/H),sw=cw/k,sh=ch/k;o.drawImage(p,(W-sw)/2,(H-sh)/2,sw,sh,(i%cols)*cw,(i/cols|0)*ch,cw,ch)});shots=[];
      const b=await new Promise(r=>out.toBlob(r,'image/jpeg',.92));return review(new File([b],'mg-layout.jpg',{type:'image/jpeg'}))}
    const blob=await new Promise(r=>view.toBlob(r,'image/jpeg',.92));off();torch();
    if(blob)review(new File([blob],'mg-photo.jpg',{type:'image/jpeg'}));
  }
  async function record(){
    const type=VT();if(!type||!view.captureStream)return say('This browser cannot record video. Photo still works.');
    window.mgStopSound?.();closeSheet();
    const out=view.captureStream(30),mic=stream.getAudioTracks();
    if(mic.length||song.buf){const ctx=audioCtx(),dest=ctx.createMediaStreamDestination();
      if(mic.length){const gain=ctx.createGain();gain.gain.value=song.voice;ctx.createMediaStreamSource(new MediaStream(mic)).connect(gain);gain.connect(dest)}
      if(song.buf)playSong(dest);
      dest.stream.getAudioTracks().forEach(t=>out.addTrack(t))}
    chunks=[];rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:4e6});
    rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    rec.onstop=()=>{const t=type.split(';')[0];review(new File(chunks,'mg-video.'+(t==='video/mp4'?'mp4':'webm'),{type:t}))};
    rec.start();shutter.classList.add('on');let s=0;time.textContent='0:00';
    timer=setInterval(()=>{s++;time.textContent='0:'+String(s).padStart(2,'0');if(s>=MAX)stop()},1000);
  }
  // Boomerang: about two seconds, played forward and back.
  async function boomerang(){
    const type=VT();if(!type||!view.captureStream)return say('This browser cannot make a boomerang.');
    busyBoom=true;shutter.classList.add('on');
    try{const frames=[];for(let i=0;i<24&&!dead;i++){const c=E('canvas',{width:540,height:960});c.getContext('2d').drawImage(view,0,0,540,960);frames.push(c);await wait(80)}
      time.textContent='Making boomerang…';
      const out=E('canvas',{width:540,height:960,style:'position:absolute;width:2px;height:2px;opacity:.01;left:0;bottom:0'}),o=out.getContext('2d');root.append(out);o.drawImage(frames[0],0,0);
      const r=new MediaRecorder(out.captureStream(30),{mimeType:type,videoBitsPerSecond:4e6}),parts=[];r.ondataavailable=e=>parts.push(e.data);const done=new Promise(x=>r.onstop=x);r.start();
      const order=[...frames,...frames.slice(1,-1).reverse()];for(const f of [...order,...order]){o.drawImage(f,0,0);await wait(60)}
      r.stop();await done;out.remove();const t=type.split(';')[0];review(new File(parts,'mg-boomerang.'+(t==='video/mp4'?'mp4':'webm'),{type:t}));
    }finally{busyBoom=false;shutter.classList.remove('on');time.textContent=''}
  }
  function stop(){clearInterval(timer);time.textContent='';shutter.classList.remove('on');stopSong();if(rec?.state==='recording')rec.stop()}
  function countdown(then){
    if(!wait_)return then();let n=wait_;big.textContent=n;
    counting=setInterval(()=>{if(--n)return big.textContent=n;clearInterval(counting);counting=0;big.textContent='';then()},1000);
  }
  function review(file,draftId){
    if(dead)return;const src=URL.createObjectURL(file),isVideo=file.type.startsWith('video/');
    const media=isVideo?E('video',{src,controls:true,loop:true,playsInline:true,autoplay:true}):E('img',{src,alt:'Your photo'});
    let busy=false;
    const send=async story=>{if(busy)return;busy=true;say('Posting…');
      try{const path=await uploadMedia(file);const r=await(story?db.from('stories').insert({path}):db.from('posts').insert({image:path,caption:cap.value.trim()}));
        if(r.error){await db.storage.from('photos').remove([path]);throw r.error}if(draftId)await store('readwrite',o=>o.delete(draftId)).catch(()=>{});shut();say(story?'Story shared for 24 hours.':'Posted.');await home()}
      catch(x){busy=false;say(x.message)}};
    const cap=E('input',{placeholder:'Caption for your post',maxLength:500,ariaLabel:'Caption'});
    const keep=async()=>{try{if(!draftId)draftId=await store('readwrite',o=>o.add({file,at:Date.now()}));say('Draft saved on this phone.')}catch{say('The draft could not be saved.')}};
    const panel=E('div',{className:'nc-done'},media,cap,btn('nc-pill nc-wide','Save draft',keep,'Save draft'),
      E('div',{style:'display:flex;gap:8px'},btn('nc-pill nc-go nc-wide','Add to story',()=>send(true),'Add to story'),btn('nc-pill nc-go nc-wide','Post',()=>send(false),'Post')),
      E('div',{style:'display:flex;gap:8px'},btn('nc-pill nc-wide','Retake',()=>{URL.revokeObjectURL(src);panel.remove()},'Retake'),
        btn('nc-pill nc-wide','Save to phone',()=>{const a=E('a',{href:src,download:file.name});document.body.append(a);a.click();a.remove()},'Save to phone')));
    root.append(panel);if(isVideo)media.play().catch(()=>{media.muted=true;media.play().catch(()=>{})});
  }

  const shutter=btn('nc-rec','Record',()=>{
    if(!video.videoWidth&&!bg)return say('The camera is not ready.');
    if(holding===-1){holding=0;return}
    if(counting||busyBoom)return;
    if(rec?.state==='recording')return stop();
    countdown(mode==='VIDEO'?record:mode==='BOOMERANG'?boomerang:photo);
  });
  // Story: tap for a photo, hold for video.
  shutter.addEventListener('pointerdown',()=>{if(mode==='STORY'&&rec?.state!=='recording')holding=setTimeout(()=>{holding=-1;record()},400)});
  for(const ev of ['pointerup','pointercancel'])shutter.addEventListener(ev,()=>{if(holding===-1){stop();setTimeout(()=>holding=0,50)}else clearTimeout(holding)});
  shutter.addEventListener('contextmenu',e=>e.preventDefault());
  const modes=E('div',{className:'nc-modes'},...['Story','Normal','Video','Boomerang','Live'].map(name=>{const b=btn(name==='Video'?'on':'',name,async()=>{
    if(rec?.state==='recording')return;
    if(name==='Live'){shut();await profile(me.id);await wait(400);const live=[...app.querySelectorAll('.hi button')].find(x=>x.textContent.includes('Live'));return live?live.click():say('Live is on your profile.')}
    mode=name.toUpperCase();if(mode!=='NORMAL'){cells=0;shots=[]}[...modes.children].forEach(x=>x.classList.toggle('on',x===b))},name);return b}));
  const gallery=E('input',{type:'file',accept:'image/*,video/mp4,video/webm,video/quicktime',hidden:true,ariaLabel:'Gallery file'});
  gallery.onchange=()=>{const f=gallery.files[0];if(f)review(f);gallery.value=''};

  root.append(view,bin,
    E('div',{className:'nc-top'},E('img',{src:'mg-mark.png',alt:'MG'}),btn('nc-x','Close camera',()=>{shut();home()},svg(I.x)),btn('nc-add','Add sound',soundSheet,svg(I.note),addLabel),
      btn('nc-flip','Flip camera',()=>{if(rec?.state==='recording')return;facing=facing==='user'?'environment':'user';start()},svg(I.flip))),
    side,time,big,
    E('div',{className:'nc-low'},fx,E('div',{className:'nc-mid'},btn('nc-gal','Gallery',()=>gallery.click(),svg(I.pic)),shutter,btn('nc-wand','Show effects',()=>{fx.hidden=!fx.hidden},svg(I.wand))),modes),gallery);
  show(mark);watch.observe(app,{childList:true});document.body.append(root);draw();
  if(window.mgCamSong){const f=window.mgCamSong;window.mgCamSong=null;load(f)}
  if(window.mgCamSheet){window.mgCamSheet=false;soundSheet()}
  await start();
}
camera=open;
})();
