// 008's story camera. Add-only: POST and REEL cameras stay as they are; every button here does something real.
(()=>{
// Remember the live camera stream so Flash can tell whether this phone has a torch.
let live=null;
const md=navigator.mediaDevices;
if(md?.getUserMedia){const real=md.getUserMedia.bind(md);md.getUserMedia=async c=>(live=await real(c))}
const svg=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=d;return s};
const I={text:"<path d='M3 18L8 6l5 12M5 14h6M21 18v-7M21 14a3 3 0 1 0-6 1 3 3 0 0 0 6-1z'/>",music:"<path d='M9 18V5l11-2v13'/><circle cx='6' cy='18' r='3'/><circle cx='17' cy='16' r='3'/>",make:"<path d='M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4'/>",smile:"<circle cx='12' cy='12' r='9'/><path d='M8 14c2 3 6 3 8 0M9 9v1M15 9v1'/>",loop:"<path d='M12 12c-2-3-3.500-4-5.500-4a4 4 0 0 0 0 8c2 0 3.500-1 5.500-4zm0 0c2 3 3.500 4 5.500 4a4 4 0 0 0 0-8c-2 0-3.500 1-5.500 4z'/>",grid:"<path d='M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'/>",pic:"<rect x='3' y='4' width='18' height='16' rx='3'/><circle cx='15.500' cy='9' r='1.600'/><path d='M4 18l5-6 4 4 2-2 5 5'/>",flip:"<path d='M4 8h4l2-3h4l2 3h4v11H4zM9 13a3 3 0 0 1 5-2M15 13a3 3 0 0 1-5 2'/>",bolt:"<path d='M13 2L5 14h6l-1 8 9-13h-6z'/>",star:"<path d='M12 3l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L3 10l6-1z'/>",moon:"<path d='M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z'/>",dots:"<path d='M6 7v2M5 8h2M16 5v4M14 7h4M10 14v4M8 16h4M18 16v2M17 17h2'/>"};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const VT=()=>['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported(t));

const paint=(g,mode,style,a=1)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=style;g.fillRect(0,0,720,1280);g.restore()};
const grad=(g,...c)=>{const l=g.createLinearGradient(0,0,720,1280);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l};
const LOOKS={
  'Nebula Glow':g=>paint(g,'soft-light',grad(g,'#2e9dff','#7b2fff','#ff2e9a')),
  'Aura Pink':g=>{const r=g.createRadialGradient(360,640,120,360,640,760);r.addColorStop(0,'rgba(255,46,154,0)');r.addColorStop(1,'#ff2e9a');paint(g,'screen',r,.6)},
  'Cyber Violet':g=>paint(g,'overlay',grad(g,'#2e9dff','#7b2fff'),.6),
  'Golden Pink':g=>paint(g,'soft-light',grad(g,'#ffffff','#ff2e9a')),
  'Moon Night':g=>{paint(g,'saturation','#888');paint(g,'soft-light','#2e9dff')},
  Galaxy:g=>{paint(g,'soft-light',grad(g,'#0b061a','#7b2fff','#0b061a'));g.save();g.fillStyle='#fff';for(let i=0;i<90;i++){g.globalAlpha=.35+(i%5)*.13;g.beginPath();g.arc(i*397%720,i*761%1280,1+i%3,0,7);g.fill()}g.restore()}
};
// Story text with a colour and a style, painted into the picture; drag it to move it.
let words=null;
const TEXT={Bold:['900 64px system-ui',0],Classic:['500 64px Georgia,serif',0],Neon:['italic 700 68px "Snell Roundhand",cursive',26]};
const drawWords=g=>{if(!words)return;const[font,glow]=TEXT[words.style];g.save();g.font=font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  if(glow){g.shadowColor=words.color==='#ffffff'?'#ff2e9a':words.color;g.shadowBlur=glow}else{g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(words.text,words.x,words.y,660)}
  g.fillStyle=words.color;g.fillText(words.text,words.x,words.y,660);g.restore()};
const fx=window.mgFx;
window.mgFx=(g,cv,look)=>{fx?.(g,cv,look);LOOKS[look]?.(g);drawWords(g)};

// Preview for what Boomerang, Layout and the camera roll make here.
function preview(file){
  const src=URL.createObjectURL(file),video=file.type.startsWith('video/');
  const share=B('Add to story',async()=>{share.disabled=true;try{const path=await uploadMedia(file);const r=await db.from('stories').insert({path});if(r.error){await db.storage.from('photos').remove([path]);throw r.error}URL.revokeObjectURL(src);say('Story shared for 24 hours.');await home()}finally{share.disabled=false}},'p');
  share.dataset.cs=1; // tells the older preview helper to leave this screen alone
  show(title('Preview: your story',camera),video?E('video',{src,controls:true,autoplay:true,loop:true,muted:true,playsInline:true,className:'cam'}):E('img',{src,alt:'Your story',className:'cam'}),
    E('div',{className:'two'},share,B('Retake',camera)),B('Save to phone',()=>{const a=E('a',{href:src,download:'mg-core-'+file.name});document.body.append(a);a.click();a.remove()}));
}
// Boomerang: about 1.5 seconds of frames, played forward and back twice.
async function boomerang(cv,note){
  const type=VT();if(!type||!cv.captureStream)throw Error('Boomerang is not supported in this browser.');
  const frames=[];
  for(let i=0;i<26;i++){if(!cv.isConnected)return;const c=E('canvas',{width:540,height:960});c.getContext('2d').drawImage(cv,0,0,540,960);frames.push(c);note('Recording… '+((26-i)/13).toFixed(0)+'s');await wait(77)}
  note('Making your boomerang…');
  const out=E('canvas',{width:540,height:960}),g=out.getContext('2d');g.drawImage(frames[0],0,0);
  const rec=new MediaRecorder(out.captureStream(30),{mimeType:type,videoBitsPerSecond:4e6}),chunks=[];
  rec.ondataavailable=e=>chunks.push(e.data);
  const ended=new Promise(r=>rec.onstop=r);rec.start();
  const order=[...frames,...frames.slice(1,-1).reverse()];
  for(const f of[...order,...order]){g.drawImage(f,0,0);await wait(65)}
  rec.stop();await ended;
  if(!cv.isConnected)return;
  const t=type.split(';')[0];preview(new File(chunks,'boomerang.'+(t==='video/mp4'?'mp4':'webm'),{type:t}));
}

const base=camera;
camera=async function(){
  await base();
  const studio=app.querySelector('.studio'),cv=studio?.querySelector('canvas.cam');if(!cv)return;
  const stage=cv.parentElement,shutter=studio.querySelector('.cs-shutter'),done=studio.querySelector('.cs-done'),row=shutter.parentElement,top=studio.querySelector('.cs-top');
  const tool=n=>studio.querySelector('.cs-tools [aria-label="'+n+'"]')||studio.querySelector('.cs-top [aria-label="'+n+'"]');
  const main=[...app.querySelectorAll('button')].find(b=>['● Record','❚❚ Pause','● Resume'].includes(b.textContent)&&!b.classList.contains('cs-video'));
  const note=t=>{msgLine.textContent=t};
  const msgLine=E('div',{className:'m8-note'});
  let sub='NORMAL',cells=4,shots=[],busy=false,told=false;
  const intro=E('div',{className:'m8-intro m8',hidden:true},E('i',{},'∞'),E('b',{},'Boomerang'),E('p',{},'Tap the button. It records 2 seconds and loops it forward and back.'),B('OK',()=>{told=true;intro.hidden=true}));

  // Flash: the torch if the phone has one, otherwise the screen lights up.
  const flashBtn=top.querySelector('[aria-label=Flash]');let screen=false,torch=false,passed=false;
  const hasTorch=()=>!!live?.getVideoTracks()[0]?.getCapabilities?.().torch;
  const flashDraw=()=>{const on=screen||torch;flashBtn.replaceChildren(svg(I.bolt),E('b',{},'Flash '),E('em',{},on?'ON':'OFF'));flashBtn.classList.toggle('on',on);studio.classList.toggle('m8-light',screen)};
  flashBtn.addEventListener('click',async e=>{e.stopImmediatePropagation();e.preventDefault();
    if(hasTorch()){try{torch=!torch;await live.getVideoTracks()[0].applyConstraints({advanced:[{torch}]});screen=false}catch{torch=false;screen=!screen}}else{torch=false;screen=!screen}flashDraw()},true);
  flashDraw();
  const burst=async()=>{const f=E('div',{className:'m8-flash'});document.body.append(f);await wait(400);return()=>setTimeout(()=>f.remove(),250)};

  const circle=(icon,label,fn)=>E('button',{type:'button',className:'m8-tool',ariaLabel:'Story '+label,onclick:()=>Promise.resolve(fn()).catch(x=>say(x.message))},E('i',{},svg(I[icon])),E('span',{},label));
  const fileIn=E('input',{type:'file',accept:'image/*,video/mp4,video/webm,video/quicktime',hidden:true,ariaLabel:'Camera roll'});
  fileIn.onchange=()=>{if(fileIn.files[0])preview(fileIn.files[0])};
  const roll=()=>fileIn.click();
  const left=E('div',{className:'m8-left m8'},circle('text','Text',()=>openText()),circle('music','Music',()=>tool('Audio').click()),circle('make','Create',()=>top.querySelector('[aria-label="Camera settings"]').click()),
    circle('smile','Stickers',()=>tool('Text').click()),circle('loop','Boomerang',()=>setSub('BOOMERANG')),circle('grid','Layout',()=>setSub('LAYOUT')),circle('pic','Camera roll',roll));

  const sel=()=>app.querySelector('select[aria-label=Filter]');
  for(const n of Object.keys(LOOKS))sel()?.append(E('option',{value:n},'Filter: '+n));
  const choose=name=>{const s=sel();s.value=s.value===name?'None':name;s.onchange();studio.querySelectorAll('[data-look]').forEach(b=>b.classList.toggle('on',b.dataset.look===s.value))};
  const ICON={'Nebula Glow':['make','#2e9dff,#7b2fff'],'Aura Pink':['star','#7b2fff,#ff2e9a'],'Cyber Violet':['moon','#2e9dff,#7b2fff'],'Golden Pink':['dots','#7b2fff,#ff2e9a'],'Moon Night':['moon','#2e9dff,#7b2fff'],Galaxy:['loop','#2e9dff,#7b2fff,#ff2e9a']};
  const bubbles=Object.keys(ICON).slice(0,4).map(name=>{const b=E('button',{type:'button',className:'m8-eff',ariaLabel:name+' effect',style:'background:linear-gradient(135deg,'+ICON[name][1]+')!important',onclick:()=>choose(name)},svg(I[ICON[name][0]]));b.dataset.look=name;return b});
  const right=E('div',{className:'m8-right m8'},...bubbles);
  const more=E('button',{type:'button',className:'m8-more m8',onclick:()=>{txt.hidden=true;fxSheet.hidden=!fxSheet.hidden;more.classList.toggle('on',!fxSheet.hidden)}},E('i',{}),E('i',{}),E('i',{}),'More effects ›');
  const fxRow=E('div',{},...Object.entries(ICON).map(([name,[icon,c]])=>{const b=E('button',{type:'button',className:'m8-look',ariaLabel:name+' look',onclick:()=>choose(name)},E('i',{style:'background:linear-gradient(135deg,'+c+')'},svg(I[icon])),E('span',{},name));b.dataset.look=name;return b}));
  const fxSheet=E('div',{className:'m8-fx m8',hidden:true},E('div',{},E('b',{},'More effects'),E('button',{type:'button',className:'m8-x',ariaLabel:'Close effects',onclick:()=>more.click()},'✕')),fxRow);
  // Text: type, pick a colour and a style, then Add Text.
  words=null;let color='#ffffff',style='Bold';
  const typed=E('input',{placeholder:'Type something…',maxLength:40,ariaLabel:'Story text'});
  const pickOne=(box,b)=>[...box.children].forEach(x=>x.classList.toggle('on',x===b));
  const dots=E('div',{className:'m8-dots'},...[['White','#ffffff'],['Blue','#2e9dff'],['Violet','#7b2fff'],['Pink','#ff2e9a']].map(([n,c],i)=>E('button',{type:'button',className:i?'':'on',ariaLabel:n+' text',style:'background:'+c+'!important',onclick:e=>{color=c;pickOne(dots,e.currentTarget);if(words)words.color=c}})));
  const styles=E('div',{className:'m8-styles'},...Object.keys(TEXT).map((n,i)=>E('button',{type:'button',className:i?'':'on',style:'font:'+TEXT[n][0].replace(/\d+px/,'18px'),onclick:e=>{style=n;pickOne(styles,e.currentTarget);if(words)words.style=n}},n)));
  const closeText=()=>{txt.hidden=true;glow(null)};
  const txt=E('div',{className:'m8-txt m8',hidden:true},E('div',{},E('b',{},'Text'),E('button',{type:'button',className:'m8-x',ariaLabel:'Close text',onclick:closeText},'✕')),typed,dots,styles,
    E('button',{type:'button',className:'m8-add',onclick:()=>{const t=typed.value.trim();if(!t)return say('Type something first.');words={text:t,color,style,x:words?.x??360,y:words?.y??560};closeText();say('Drag the text to move it.')}},'Add Text'),
    E('button',{type:'button',className:'m8-del',onclick:()=>{words=null;typed.value='';closeText()}},'Remove text'));
  const openText=()=>{fxSheet.hidden=true;more.classList.remove('on');txt.hidden=!txt.hidden};
  let held=false;const at=e=>{const r=cv.getBoundingClientRect(),k=Math.max(r.width/720,r.height/1280);return{x:(e.clientX-r.left-(r.width-720*k)/2)/k,y:(e.clientY-r.top-(r.height-1280*k)/2)/k}};
  cv.addEventListener('pointerdown',e=>{const p=at(e);if(words&&Math.abs(p.y-words.y)<70&&Math.abs(p.x-words.x)<Math.max(90,words.text.length*20)){held=true;cv.setPointerCapture(e.pointerId)}});
  cv.addEventListener('pointermove',e=>{if(held&&words)Object.assign(words,at(e))});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>held=false);

  // The tapped button glows while its sheet is open.
  const sheet=studio.querySelector('.cs-sheet');let tapped=null;
  const glow=b=>{tapped?.classList.remove('tap');tapped=b;b?.classList.add('tap')};
  new MutationObserver(()=>{if(sheet.hidden)glow(null)}).observe(sheet,{attributes:true,attributeFilter:['hidden']});
  left.addEventListener('click',e=>{const b=e.target.closest('.m8-tool');if(b&&!['Story Boomerang','Story Layout'].includes(b.ariaLabel))setTimeout(()=>{if(!sheet.hidden||b.ariaLabel==='Story Camera roll'||(b.ariaLabel==='Story Text'&&!txt.hidden))glow(b);else if(b.ariaLabel==='Story Text')glow(null)})});
  addEventListener('focus',()=>{if(tapped?.ariaLabel==='Story Camera roll')glow(null)});
  // Flip: say which camera you are on.
  let front=true;const toast=E('div',{className:'m8-toast m8',hidden:true});let gone;
  studio.querySelector('button[aria-label="Flip camera"]').addEventListener('click',()=>{if(main.textContent!=='● Record')return;front=!front;toast.textContent=front?'Front Camera':'Back Camera';toast.hidden=false;studio.classList.add('m8-flipped');clearTimeout(gone);gone=setTimeout(()=>{toast.hidden=true;studio.classList.remove('m8-flipped')},1600)});
  // While filming: progress line, seconds, zoom amount.
  const line=E('div',{className:'m8-line m8'},E('i',{})),secs=E('div',{className:'m8-secs m8'}),zoomPill=E('div',{className:'m8-zoom m8'});
  let since=0,tick=0;
  new MutationObserver(()=>{
    const on=studio.classList.contains('recording');if(on===!!tick)return;
    if(!on){clearInterval(tick);tick=0;drawCells();return}
    since=Date.now();note('Recording… Slide up to zoom');
    const draw=()=>{if(!studio.isConnected)return clearInterval(tick);const t=(Date.now()-since)/1000,limit=+app.querySelector('select[aria-label=Length]').value;line.firstChild.style.width=Math.min(100,t/limit*100)+'%';secs.textContent=Math.floor(t)+'s';zoomPill.textContent=(1+(+studio.querySelector('input[aria-label=Zoom]').value-1)*4/3).toFixed(1)+'x'};
    tick=setInterval(draw,100);draw();
  }).observe(studio,{attributes:true,attributeFilter:['class']});

  const gallery=E('button',{type:'button',className:'m8-gal m8',ariaLabel:'Gallery',onclick:roll},E('i',{},svg(I.pic)),E('span',{},'Gallery'));
  const flip=E('button',{type:'button',className:'m8-flip m8',ariaLabel:'Flip camera view',onclick:()=>studio.querySelector('button[aria-label="Flip camera"]').click()},svg(I.flip));
  const pickCells=E('div',{className:'m8-cells m8',hidden:true},...[1,2,4,3].map(n=>B({1:'Single',2:'2 split',4:'4 grid',3:'Collage'}[n],()=>{cells=n;shots=[];drawCells()})));
  const drawCells=()=>{[...pickCells.children].forEach((b,i)=>b.classList.toggle('on',[1,2,4,3][i]===cells));note(sub==='LAYOUT'?'Photo '+(shots.length+1)+' of '+cells:sub==='BOOMERANG'?'Tap to make a boomerang':sub==='VIDEO'?(studio.dataset.hands?'Tap to start, tap again to finish':'Hold to record'):'Tap for photo · hold for video')};
  const modes=E('div',{className:'m8-modes m8'},...['BOOMERANG','NORMAL','VIDEO','LAYOUT'].map(m=>B(m,()=>setSub(m))));
  function setSub(m){
    if(busy||main.textContent!=='● Record')return say('Finish recording first.');
    sub=m;shots=[];studio.dataset.sub=m;pickCells.hidden=m!=='LAYOUT';intro.hidden=!(m==='BOOMERANG'&&!told);studio.classList.toggle('m8-boom',m==='BOOMERANG');left.querySelectorAll('.m8-tool').forEach(b=>b.classList.toggle('on',b.textContent.toUpperCase()===m));[...modes.children].forEach(b=>b.classList.toggle('on',b.textContent===m));drawCells();
  }
  const logo=E('div',{className:'m8-logo m8'},E('b',{},'MG-',E('span',{},'CORE')),E('small',{},'STORY CAMERA'));
  stage.append(logo,txt,left,right,more,fxSheet,toast,line,secs,zoomPill,pickCells,msgLine,intro,fileIn);row.append(gallery,flip);stage.append(modes);stage.append(E('button',{type:'button',className:'m8-flip2 m8',ariaLabel:'Switch camera',onclick:()=>flip.click()},svg(I.flip)));studio.addEventListener('mg-hands',drawCells);
  msgLine.classList.add('m8');setSub('NORMAL');

  async function layoutShot(){
    // Where each picture goes. The middle of the frame is used, never stretched.
    const spots={1:[[0,0,1080,1920]],2:[[0,0,1080,960],[0,960,1080,960]],4:[[0,0,540,960],[540,0,540,960],[0,960,540,960],[540,960,540,960]],3:[[0,0,1080,960],[0,960,540,960],[540,960,540,960]]}[cells];
    const[,,w,h]=spots[shots.length],k=Math.max(w/1080,h/1920),sw=w/k,sh=h/k;
    const piece=E('canvas',{width:w,height:h});piece.getContext('2d').drawImage(cv,(1080-sw)/2,(1920-sh)/2,sw,sh,0,0,w,h);shots.push(piece);
    if(shots.length<cells)return drawCells();
    const c=E('canvas',{width:1080,height:1920}),g=c.getContext('2d');shots.forEach((p,i)=>g.drawImage(p,spots[i][0],spots[i][1]));
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));preview(new File([blob],'layout.jpg',{type:'image/jpeg'}));
  }
  // These run before the shutter's own handlers. NORMAL keeps tap for photo, hold for video.
  const story=()=>studio.dataset.mode==='STORY';
  // VIDEO holds to record unless Hands-free is on (phase2.js sets data-hands).
  row.addEventListener('pointerdown',e=>{if(story()&&sub!=='NORMAL'&&!(sub==='VIDEO'&&!studio.dataset.hands)&&shutter.contains(e.target))e.stopPropagation()},true);
  row.addEventListener('click',e=>{
    if(!shutter.contains(e.target)||e.defaultPrevented)return;
    const recording=main.textContent!=='● Record';
    if(story()&&sub!=='NORMAL'){
      e.stopPropagation();e.preventDefault();if(busy)return;
      if(!intro.hidden)return;
      if(sub==='VIDEO'){if(recording)done.click();else if(studio.dataset.hands)main.click();else say('Hold the button to record.');return}
      busy=true;(async()=>{const off=screen?await burst():null;try{sub==='BOOMERANG'?await boomerang(cv,note):await layoutShot()}finally{off?.();busy=false}})().catch(x=>say(x.message));
      return;
    }
    if(screen&&!recording&&!passed&&shutter.classList.contains('photo')){
      e.stopPropagation();e.preventDefault();
      burst().then(off=>{passed=true;shutter.click();passed=false;off()});
    }
  },true);
};
const P='body:not(#_a#_b#_c#_d#_e) #app ',S='.studio[data-mode=STORY]';
document.head.append(E('style',{},`
${P}.studio .m8,${P}.studio .m8-modes{display:none}
.m8-flash{position:fixed;inset:0;background:#fff;z-index:2147483600;pointer-events:none}
${P}.studio.m8-light .stage::after{content:"";position:absolute;inset:0;border:14px solid #fff;border-radius:22px;box-shadow:inset 0 0 40px #fff;pointer-events:none}
${P}.studio .cs-top [aria-label=Flash].on{box-shadow:0 0 16px rgba(190,90,255,.9);border-color:#c79bff}
${P}.studio .cs-top [aria-label=Flash] svg{width:20px;height:20px;fill:none;stroke:#d8b4fe;stroke-width:1.8;stroke-linejoin:round}
${P}.studio .cs-top [aria-label=Flash] :is(b,em){display:none}
${P}${S}{background:radial-gradient(circle at 60% 20%,#1d0c4a,#0b061a 60%)}
${P}${S} .cs-top [aria-label=Flash]{width:auto;display:flex;align-items:center;gap:7px;padding:0 18px!important;border-radius:999px;border:1px solid rgba(150,110,255,.6)}
${P}${S} .cs-top [aria-label=Flash] :is(b,em){display:inline;font-style:normal;font-size:14px}
${P}${S} .cs-top [aria-label=Flash] em{color:#b18cff;font-weight:800}
${P}${S} .cs-top [aria-label=Zoom],${P}${S} .cs-top [aria-label=Timer]{display:none}
${P}${S} .cs-top [aria-label="Camera settings"]{font-size:0;background:none;width:44px;visibility:hidden}
${P}${S} :is(.cs-tools,.cs-badge,.ct-zoom,.ct-hint,.cs-guide),${P}${S} .cs-foot>:not(.m8-modes){display:none!important}
${P}${S} .m8-left{display:flex;flex-direction:column;gap:8px;position:absolute;left:8px;top:64px;bottom:158px;overflow-y:auto;scrollbar-width:none;justify-content:safe center}
${P}.studio button.m8-tool{display:flex;flex-direction:column!important;align-items:center!important;gap:2px!important;padding:0!important;margin:0!important;width:66px!important;min-height:0!important;border:0!important;background:none!important;flex:none!important}
${P}.m8-tool i{width:44px;height:44px;border-radius:50%;border:1px solid rgba(150,110,255,.6);background:rgba(22,10,56,.75);display:grid;place-items:center}
${P}.m8-tool span{font-size:11px;font-weight:600;white-space:nowrap}
${P}.studio :is(.m8-tool,.m8-eff,.m8-flip,.m8-gal) svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
${P}${S} .m8-right{display:flex;flex-direction:column;gap:10px;position:absolute;right:10px;bottom:118px}
${P}.studio button.m8-eff{width:50px!important;height:50px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;display:grid;place-items:center!important;border:2px solid rgba(190,150,255,.6)!important}
${P}.studio button.m8-eff.on{border-color:#fff!important;box-shadow:0 0 16px #ff2e9a!important}
${P}${S} button.m8-more{display:flex;align-items:center!important;gap:4px!important;position:absolute!important;left:10px!important;bottom:108px!important;width:auto!important;margin:0!important;padding:8px 14px!important;border-radius:999px!important;border:1px solid rgba(150,110,255,.6)!important;background:rgba(22,10,56,.8)!important;font-size:13px!important;font-weight:600!important}
${P}.m8-more i{width:8px;height:8px;border-radius:50%;background:#2e9dff}${P}.m8-more i+i{background:#8b5cff}${P}.m8-more i+i+i{background:#ff2e9a;margin-right:5px}
${P}${S} .m8-cells:not([hidden]){display:flex;gap:8px;justify-content:center;position:absolute;left:0;right:0;bottom:132px;pointer-events:none}
${P}.studio .m8-cells button{pointer-events:auto!important;width:auto!important;margin:0!important;padding:6px 14px!important;border-radius:999px!important;background:#0008!important;font-size:12px!important}
${P}.studio .m8-cells button.on{background:#7b2fff!important}
${P}${S} .m8-note{display:block;position:absolute;left:0;right:0;bottom:94px;text-align:center;font-size:11px;text-shadow:0 1px 4px #000;pointer-events:none}
${P}${S} button.m8-gal{display:flex;flex-direction:column!important;align-items:center!important;gap:2px!important;position:absolute!important;left:18px!important;bottom:6px!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important;font-size:11px!important}
${P}.m8-gal i{width:50px;height:50px;border-radius:12px;border:1px solid rgba(150,110,255,.6);background:linear-gradient(135deg,#1b0c45,#4a1a9a);display:grid;place-items:center}
${P}${S} button.m8-flip{display:grid;place-items:center!important;position:absolute!important;right:18px!important;bottom:16px!important;width:54px!important;height:54px!important;margin:0!important;padding:0!important;border-radius:50%!important;border:1px solid rgba(150,110,255,.6)!important;background:rgba(22,10,56,.8)!important}
${P}.studio.recording :is(.m8-gal,.m8-more,.m8-right){display:none}
${P}${S} button.cs-shutter.photo{border:7px solid #7b2fff!important;box-shadow:0 0 0 3px #ff2e9a,0 0 22px #7b2fff!important;background:#fff!important;color:transparent!important}
${P}${S} .cs-foot{justify-content:center}
${P}${S} .m8-modes{display:flex;gap:6px;width:100%;justify-content:space-around}
${P}.studio .m8-modes button{width:auto!important;margin:0!important;padding:8px 6px!important;border:0!important;border-radius:0!important;background:none!important;font-size:13px!important;letter-spacing:1px!important;font-weight:700!important;color:#8f7fd0!important}
${P}.studio .m8-modes button.on{color:#fff!important;border-bottom:3px solid #ff2e9a!important}
${P}${S} .cs-video{display:none!important}
${P}.studio .ct-zoom{display:none!important}
${P}.studio .cs-sheet{background:#16102E!important;color:#fff;border:1px solid rgba(150,110,255,.6)}
${P}.studio .cs-sheet :is(button,select,input,textarea){color:#fff!important;background-color:#0B061A;border:1px solid rgba(150,110,255,.55)}
${P}.studio .cs-sheet option{color:#fff;background:#16102E}
${P}.studio.m8-boom button.cs-shutter::after{content:"∞";color:#7b2fff;font-size:42px;font-weight:900;line-height:1}
${P}.studio.m8-boom button.cs-shutter{font-size:0!important}
${P}${S} .m8-intro:not([hidden]){display:block;position:absolute;left:24px;right:24px;top:30%;padding:20px;text-align:center;border-radius:20px;background:#16102E;border:1px solid rgba(150,110,255,.7);z-index:3}
${P}.m8-intro b{display:block;font-size:20px}${P}.m8-intro p{color:#B0A8D0;font-size:14px}
${P}.studio .m8-intro button{width:100%!important;margin:0!important;padding:12px!important;border-radius:999px!important;background:linear-gradient(135deg,#2E9DFF,#7B2FFF 55%,#FF2E9A)!important}

${P}${S} :is(.s8modes,.s8gal,.s8flip){display:none!important}
${P}.studio button:is(.m8-tool,.m8-gal),${P}.studio .m8-modes button{box-shadow:none!important}
${P}${S} .cs-row{bottom:44px}
${P}${S} .m8-modes{position:absolute;left:0;right:0;bottom:4px}
${P}${S} button.m8-gal{bottom:4px!important}
${P}${S} .m8-left{bottom:208px}
${P}${S} .m8-right{bottom:160px}
${P}${S} button.m8-more{bottom:152px!important}
${P}${S} .m8-cells:not([hidden]){bottom:178px}
${P}${S} .m8-note{bottom:138px}
${P}${S} .stage{position:absolute!important;inset:0}
${P}${S} .stage>canvas.cam{width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0!important}
${P}${S} .stage::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(11,6,26,.55),transparent 16%,transparent 66%,rgba(11,6,26,.88))}
${P}${S} .cs-top{z-index:2;top:12px;left:12px;right:12px}
${P}${S} .cs-top [aria-label="Close camera"],${P}${S} button.m8-flip2{width:52px!important;height:52px!important;border-radius:50%!important;display:grid;place-items:center;padding:0!important;background:rgba(22,16,46,.85)!important;border:1px solid rgba(139,92,255,.6)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
${P}${S} .cs-top [aria-label=Flash]{height:52px;background:rgba(22,16,46,.85)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
${P}${S} button.m8-flip2{position:absolute;right:12px;top:12px;margin:0;z-index:2}
${P}.studio button.m8-flip2 svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
${P}${S} .m8-left{top:74px;bottom:196px;gap:12px;left:6px}
${P}.studio .m8-tool i{width:52px;height:52px;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
${P}.studio .m8-tool.on i{border-color:#FF2E9A;box-shadow:0 0 14px rgba(255,46,154,.6)}
${P}${S} .m8-right{gap:12px}
${P}${S} button.m8-eff{width:56px!important;height:56px!important}
${P}${S} .m8-intro:not([hidden]){left:92px;right:16px;max-width:300px;margin:0 auto;top:28%;background:rgba(22,16,46,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
${P}${S} .m8-intro i{display:block;font-style:normal;font-size:40px;line-height:1}
${P}${S} .p2-drafts{top:76px}
${P}.studio .m8-tool:is(.on,.tap) i{background:linear-gradient(135deg,#ff2e9a,#7b2fff)!important;border-color:#ff9ad0;box-shadow:0 0 16px #ff2e9a}
${P}.studio .m8-tool:is(.on,.tap) span{color:#ff7ac4}
${P}${S} button.m8-more.on{border-color:#ff2e9a!important;box-shadow:0 0 16px #ff2e9a!important}
${P}${S} .cs-sheet{bottom:184px;max-height:42%;border-radius:20px;left:8px;right:8px;background:rgba(22,16,46,.92)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);z-index:4}
${P}${S} .m8-fx:not([hidden]){display:block;position:absolute;left:8px;right:8px;bottom:184px;padding:12px;border-radius:20px;background:rgba(22,16,46,.92);border:1px solid rgba(139,92,255,.45);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);z-index:4}
${P}.m8-fx>div:first-child{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
${P}.m8-fx>div+div{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:4px 2px}
${P}.studio button.m8-x{width:34px!important;height:34px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;background:none!important;border:1px solid rgba(139,92,255,.6)!important}
${P}.studio button.m8-look{display:flex;flex-direction:column!important;align-items:center!important;gap:4px!important;flex:none!important;width:58px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:11px!important}
${P}.m8-look i{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;border:2px solid rgba(190,150,255,.5)}
${P}.studio .m8-look svg{width:24px;height:24px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
${P}.studio .m8-look.on i{border-color:#ff2e9a;box-shadow:0 0 14px #ff2e9a}
${P}${S} .cs-top [aria-label=Flash].on{background:linear-gradient(135deg,rgba(255,46,154,.55),rgba(123,47,255,.55))!important;border-color:#ff2e9a!important;box-shadow:0 0 18px #ff2e9a!important}
${P}${S} .cs-top [aria-label=Flash].on svg{fill:#fff;stroke:#fff}
${P}${S} .cs-top [aria-label=Flash].on em{color:#ffc2e2}
${P}${S}.m8-light .stage>canvas.cam{filter:brightness(1.18)}
${P}${S}.m8-flipped button.m8-flip2{border-color:#ff2e9a!important;box-shadow:0 0 16px #ff2e9a!important}
${P}${S} .m8-toast:not([hidden]){display:block;position:absolute;top:74px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:7px 16px;border-radius:999px;background:rgba(22,16,46,.9);border:1px solid rgba(139,92,255,.6);font-size:13px;z-index:3}
${P}${S}.recording .m8-line{display:block;position:absolute;left:10px;right:10px;top:4px;height:5px;border-radius:9px;background:#ffffff26;z-index:3}
${P}.m8-line i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#2e9dff,#7b2fff,#ff2e9a)}
${P}${S}.recording .m8-secs{display:block;position:absolute;top:74px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:999px;background:#ff2e9a;font-weight:800;font-size:13px}
${P}${S}.recording .m8-zoom{display:block;position:absolute;bottom:160px;left:50%;transform:translateX(-50%);padding:3px 12px;border-radius:10px;border:1px solid #ff2e9a;background:rgba(22,16,46,.9);font-weight:700;font-size:13px}
${P}${S}.recording .m8-right{display:flex}
${P}${S}.recording :is(.m8-gal){display:flex}
${P}${S}.recording button.m8-more{display:flex}
${P}${S}.recording button.cs-shutter.photo{background:radial-gradient(#0b061a 0 100%)!important}
${P}${S}.recording button.cs-shutter::after{content:"";display:block;width:28px;height:28px;margin:auto;border-radius:7px;background:#ff2e9a}
${P}${S} .m8-intro:not([hidden]){left:84px;right:76px}
${P}${S} .m8-logo{display:block;position:absolute;left:72px;top:20px;line-height:1.1;pointer-events:none;z-index:3}
${P}.m8-logo b{font-size:20px;font-weight:900}${P}.m8-logo b span{background:linear-gradient(135deg,#2e9dff,#7b2fff 55%,#ff2e9a);-webkit-background-clip:text;background-clip:text;color:transparent}
${P}.m8-logo small{display:block;font-size:8px;letter-spacing:2.5px;color:#b0a8d0}
${P}${S} .cs-top [aria-label=Flash]{position:absolute!important;right:60px;top:0;padding:0 14px!important}
${P}${S} .m8-txt:not([hidden]){display:block;position:absolute;left:8px;right:8px;bottom:184px;padding:12px;border-radius:24px 24px 16px 16px;background:rgba(22,16,46,.94);border:1px solid rgba(139,92,255,.45);z-index:4}
${P}.m8-txt>div:first-child{display:flex;justify-content:space-between;align-items:center}
${P}.studio .m8-txt input{width:100%;margin:8px 0;padding:11px;border-radius:12px;border:1px solid rgba(139,92,255,.45);background:#0b061a;color:#fff;font-size:16px}
${P}.m8-dots{display:flex;gap:14px;margin-bottom:10px}
${P}.studio .m8-dots button{width:32px!important;height:32px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;border:2px solid rgba(139,92,255,.45)!important}
${P}.studio .m8-dots button.on{border-color:#ff2e9a!important;box-shadow:0 0 12px #ff2e9a!important}
${P}.m8-styles{display:flex;gap:8px;margin-bottom:10px}
${P}.studio .m8-styles button{flex:1!important;margin:0!important;padding:10px 0!important;border-radius:12px!important;border:1px solid rgba(139,92,255,.45)!important;background:#0b061a!important;box-shadow:none!important;color:#fff!important}
${P}.studio .m8-styles button.on{border-color:#ff2e9a!important;box-shadow:0 0 12px rgba(255,46,154,.7)!important}
${P}.studio button.m8-add{width:100%!important;margin:0!important;padding:12px!important;border:0!important;border-radius:999px!important;background:linear-gradient(135deg,#2e9dff,#7b2fff 55%,#ff2e9a)!important;font-weight:800!important}
${P}.studio button.m8-del{width:100%!important;margin:6px 0 0!important;padding:4px!important;border:0!important;background:none!important;box-shadow:none!important;color:#b0a8d0!important;font-size:12px!important}
${P}${S} .stage>.note{display:none!important}
${P}${S} .cs-done{display:none!important}
${P}${S}.recording button.p2-hands{display:none!important}
`));
})();
