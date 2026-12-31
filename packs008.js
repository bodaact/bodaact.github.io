// Packs: Worlds, Text and stickers, Captions, Voice. Everything is drawn or mixed into what gets saved.
(()=>{
const W=720,H=1280;
// ---- Worlds
const WORLDS={
  Stage(g,t){const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#12071f');b.addColorStop(1,'#2b0a4a');g.fillStyle=b;g.fillRect(0,0,W,H);
    [[.22,'168,85,247'],[.5,'236,72,153'],[.78,'56,189,248']].forEach(([x,c],i)=>{g.save();g.globalCompositeOperation='lighter';const sway=Math.sin(t/900+i*2)*W*.06,l=g.createLinearGradient(W*x,0,W*x+sway,H*.82);l.addColorStop(0,`rgba(${c},.5)`);l.addColorStop(1,`rgba(${c},0)`);g.fillStyle=l;g.beginPath();g.moveTo(W*x-14,0);g.lineTo(W*x+14,0);g.lineTo(W*x+sway+W*.2,H*.82);g.lineTo(W*x+sway-W*.2,H*.82);g.closePath();g.fill();g.restore()});
    g.fillStyle='rgba(168,85,247,.25)';g.beginPath();g.ellipse(W/2,H*.9,W*.46,H*.07,0,0,7);g.fill()},
  Galaxy(g,t){const b=g.createRadialGradient(W*.7,H*.25,40,W/2,H/2,W);b.addColorStop(0,'#3b0764');b.addColorStop(.55,'#150329');b.addColorStop(1,'#030014');g.fillStyle=b;g.fillRect(0,0,W,H);
    for(let i=0;i<130;i++){g.fillStyle=`rgba(255,255,255,${.35+.65*Math.abs(Math.sin(t/700+i))})`;g.beginPath();g.arc((i*137.5)%W,(i*89.3*7)%H,i%9?1.6:3,0,7);g.fill()}},
  'New York'(g){const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#0b1026');b.addColorStop(.7,'#1e1b4b');b.addColorStop(1,'#312e81');g.fillStyle=b;g.fillRect(0,0,W,H);
    g.fillStyle='#fde68a';g.beginPath();g.arc(W*.82,H*.14,W*.055,0,7);g.fill();
    for(let i=0;i<11;i++){const bw=W*.11,bh=H*(.28+((i*37)%40)/100),x=i*bw-W*.02,y=H-bh;g.fillStyle='#0a0a18';g.fillRect(x,y,bw-4,bh);g.fillStyle='rgba(253,224,71,.9)';for(let r=0;r<9;r++)for(let c=0;c<3;c++)if((i+r+c)%3)g.fillRect(x+8+c*bw*.28,y+14+r*bh*.1,5,7)}},
  'Chrissy Hearts'(g,t){const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#fdf2f8');b.addColorStop(1,'#f9a8d4');g.fillStyle=b;g.fillRect(0,0,W,H);g.save();g.font='64px serif';g.globalAlpha=.55;g.fillStyle='#db2777';for(let i=0;i<14;i++)g.fillText('♥',(i*113)%W,((i*171)+t/28)%(H+80)-40);g.restore()},
  'Gold Room'(g){const b=g.createRadialGradient(W/2,H*.38,40,W/2,H/2,W);b.addColorStop(0,'#fef3c7');b.addColorStop(.5,'#b45309');b.addColorStop(1,'#451a03');g.fillStyle=b;g.fillRect(0,0,W,H)}
};
let world=null;
window.mgWorlds=WORLDS;
window.mgWorldPaint=g=>world&&WORLDS[world](g,performance.now());
// ---- Text and stickers
let items=[],picked=null,cam=null;
function drawItems(g){
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const t of items){g.font=`900 ${t.size}px system-ui`;if(!t.sticker){g.lineWidth=8;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText(t.text,t.x,t.y)}g.fillStyle=t.color;g.fillText(t.text,t.x,t.y)}
  g.restore();
}
// ---- Captions
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,caption='',listening=false;
function stopCaptions(){listening=false;caption='';try{rec?.stop()}catch{}rec=null}
function startCaptions(fail){
  rec=new SR();rec.continuous=true;rec.interimResults=true;listening=true;
  rec.onresult=e=>{let s='';for(const r of e.results)s+=r[0].transcript;caption=s.trim().split(/\s+/).slice(-7).join(' ')};
  rec.onerror=e=>{if(['not-allowed','service-not-allowed','audio-capture','network','language-not-supported'].includes(e.error)){stopCaptions();fail('Captions did not work here ('+e.error+').')}};
  rec.onend=()=>{if(listening&&cam?.isConnected)try{rec.start()}catch{}};
  try{rec.start()}catch{stopCaptions();fail('Captions could not start on this device.')}
}
function drawCaption(g){
  if(!caption)return;const words=caption.toUpperCase().split(' ');g.save();g.font='900 52px system-ui';g.textAlign='center';g.lineWidth=9;g.strokeStyle='rgba(0,0,0,.85)';
  [words.slice(0,4).join(' '),words.slice(4).join(' ')].forEach((l,i)=>{if(!l)return;const y=H*.8+i*64;g.strokeText(l,360,y,680);g.fillStyle=i?'#f9a8d4':'#fff';g.fillText(l,360,y,680)});g.restore();
}
const before=window.mgFx;
window.mgFx=(g,cv,look)=>{before?.(g,cv,look);drawItems(g);drawCaption(g)};
// ---- Voice: a live pitch shift on the microphone only, so the saved video has it.
const VOICES={Normal:1,'Deep Boss':.72,Chipmunk:1.55,'Chrissy Sparkle':1.32};
let voice='Normal',ac=null,nodes=[];
function shift(tracks,ratio){
  nodes.forEach(n=>n.disconnect());
  const src=ac.createMediaStreamSource(new MediaStream(tracks)),p=ac.createScriptProcessor(1024,1,1),out=ac.createMediaStreamDestination(),N=8192,G=2048,buf=new Float32Array(N);let w=0,d=0;
  p.onaudioprocess=e=>{const a=e.inputBuffer.getChannelData(0),b=e.outputBuffer.getChannelData(0);for(let i=0;i<a.length;i++){buf[w]=a[i];d=(d+(1-ratio)+G)%G;let s=0;for(const dl of[d,(d+G/2)%G]){const r=(w-dl+N)%N,j=r|0,f=r-j,k=Math.sin(Math.PI*dl/G);s+=(buf[j]*(1-f)+buf[(j+1)%N]*f)*k*k}b[i]=s;w=(w+1)%N}};
  src.connect(p);p.connect(out);nodes=[src,p];return out.stream;
}
const tracksBefore=window.mgAudioTracks;
window.mgAudioTracks=stream=>{
  if(voice!=='Normal'&&stream.getAudioTracks().length){const s=shift(stream.getAudioTracks(),VOICES[voice]);return tracksBefore(s)}
  return tracksBefore(stream);
};
// ---- Panels
const base=camera;
camera=async function(){
  world=null;items=[];picked=null;voice='Normal';stopCaptions();
  await base();
  const studio=app.querySelector('.studio'),sheet=studio?.querySelector('.cs-sheet');if(!sheet)return;
  cam=studio.querySelector('canvas.cam');const head=sheet.querySelector('.cs-head b'),rows=[];
  const add=(panel,...els)=>{const box=E('div',{},...els);box.dataset.panel=panel;rows.push(box);sheet.append(box)};
  const chips=(names,fn)=>{const list=names.map(n=>{const x=B(n,async()=>{if(await fn(n)!==false)list.forEach(y=>y.classList.toggle('p8',y===x))},'w8');return x});return E('div',{className:'lk-row'},...list)};
  // Worlds
  add('Effects',E('b',{},'Worlds and scenes'),chips(['No world',...Object.keys(WORLDS)],async n=>{
    if(n==='No world'){world=null;window.mgBg.set('off');return}
    say('Loading worlds… the first time can take a while.');try{await window.mgBg.load();say('')}catch{say('Worlds did not load on this device. Filters still work.');return false}
    world=n;window.mgBg.set('custom')}));
  // Text and stickers
  const input=E('input',{placeholder:'Type your text',maxLength:40,ariaLabel:'New text'}),colour=E('input',{type:'color',value:'#ffffff',ariaLabel:'Text color'}),size=E('input',{type:'range',min:30,max:200,value:64,ariaLabel:'Text size'});
  const place=(text,sticker)=>{picked={text,sticker,x:360,y:420+items.length%4*110,size:sticker?130:+size.value,color:colour.value};items.push(picked);say('Drag it on the screen.')};
  size.oninput=()=>{if(picked)picked.size=+size.value};colour.oninput=()=>{if(picked)picked.color=colour.value};
  add('Text',E('b',{},'Text and stickers'),input,E('div',{className:'two'},B('Add text',()=>{if(input.value.trim()){place(input.value.trim(),false);input.value=''}},'p'),B('Delete selected',()=>{items=items.filter(t=>t!==picked);picked=items.at(-1)||null})),
    E('div',{className:'lk-row'},...['🔥','👑','💜','✨','🎤','🎶','💯','🚀','😂','❤️'].map(s=>B(s,()=>place(s,true),'w8'))),E('label',{},'Color ',colour),E('label',{},'Size',size));
  let held=null;const at=e=>{const r=cam.getBoundingClientRect(),k=Math.min(r.width/W,r.height/H);return{x:(e.clientX-r.left-(r.width-W*k)/2)/k,y:(e.clientY-r.top-(r.height-H*k)/2)/k}};
  cam.style.touchAction='none';
  cam.addEventListener('pointerdown',e=>{const p=at(e);held=[...items].reverse().find(t=>Math.abs(p.y-t.y)<t.size*.8&&Math.abs(p.x-t.x)<Math.max(70,t.text.length*t.size*.35))||null;if(held){picked=held;size.value=held.size;cam.setPointerCapture(e.pointerId)}});
  cam.addEventListener('pointermove',e=>{if(held)Object.assign(held,at(e))});
  cam.addEventListener('pointerup',()=>held=null);cam.addEventListener('pointercancel',()=>held=null);
  // Voice and captions
  add('Audio',E('b',{},'Voice (saved into the video)'),chips(Object.keys(VOICES),n=>{ac=ac||new AudioContext();ac.resume();voice=n;say(n==='Normal'?'Normal voice.':n+' is applied when you record. You will hear it in the preview.')}));
  if(SR){const c=B('💬 Captions: off',()=>{if(listening){stopCaptions();c.textContent='💬 Captions: off';return}startCaptions(m=>{c.textContent='💬 Captions: off';say(m)});if(listening)c.textContent='💬 Captions: on'},'w8');add('Audio',c,E('p',{className:'note'},'Captions send your speech to your phone or browser maker to turn it into words.'))}
  else add('Audio',E('p',{className:'note'},'Captions are not available in this browser.'));
  const sync=()=>rows.forEach(r=>r.classList.toggle('cs-off',head.textContent!==r.dataset.panel&&head.textContent!=='Camera settings'));
  new MutationObserver(sync).observe(head,{childList:true,characterData:true,subtree:true});sync();
  // Turn captions off when the camera is left.
  const watch=setInterval(()=>{if(!cam.isConnected){stopCaptions();nodes.forEach(n=>n.disconnect());clearInterval(watch)}},500);
};
document.head.append(E('style',{textContent:'.studio .cs-sheet button.w8{flex:none;background:#ededf2;padding:8px 11px;font-size:13px}.studio .cs-sheet button.w8.p8{background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff}'}));
})();
