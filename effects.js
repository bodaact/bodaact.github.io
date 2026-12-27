// MG-CORE effects pack. Ideas by Seat 008, rebuilt add-only. PROPOSED until tested on real phones.
// Camera frames are processed on the device. AI code downloads only when an effect is picked.
(()=>{
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELS='https://storage.googleapis.com/mediapipe-models/';
let resetTiles=()=>{},bg='off',face='off',grain=false,mine=null,vision,files,seg,mesh,slow=0;
const make=(w,h)=>E('canvas',{width:w,height:h});
const person=make(1080,1920),pg=person.getContext('2d'),mask=make(1,1),mg=mask.getContext('2d'),small=make(90,160),sg=small.getContext('2d');
async function load(){
  if(!vision){vision=await import(LIB+'/vision_bundle.mjs')}
  if(!files)files=await vision.FilesetResolver.forVisionTasks(LIB+'/wasm');
}
// While worlds are loading (or could not load) the real camera stays up, with a small honest tag.
const worldsTag=on=>{document.querySelectorAll('.s8worlds').forEach(x=>x.remove());const stage=document.querySelector('.studio .stage,.s8live');if(on&&stage)stage.append(E('b',{className:'s8worlds'},'Worlds coming'))};
const needSeg=async()=>{if(!seg)worldsTag(true);await load();seg=seg||await vision.ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:MODELS+'image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'},runningMode:'VIDEO',outputConfidenceMasks:true,outputCategoryMask:false});worldsTag(false)};
const needFace=async()=>{await load();mesh=mesh||await vision.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODELS+'face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1})};

function world(g,src){
  if(bg==='blur'){sg.drawImage(src,0,0,90,160);const t=make(30,53);t.getContext('2d').drawImage(small,0,0,30,53);g.drawImage(t,0,0,720,1280);return}
  if(bg==='photo'&&mine){const k=Math.max(720/mine.width,1280/mine.height);g.drawImage(mine,(720-mine.width*k)/2,(1280-mine.height*k)/2,mine.width*k,mine.height*k);return}
  const fill=(stops,x=0)=>{const l=g.createLinearGradient(0,0,x,1280);stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));g.fillStyle=l;g.fillRect(0,0,720,1280)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  if(bg==='gold'){fill(['#8a5a00','#ffd76a','#b8860b','#ffe9a3'],720);for(let i=0;i<50;i++)dot((i*131)%720,(i*89)%1280,3,'#fff6');return}
  if(bg==='studio'){g.fillStyle='#141416';g.fillRect(0,0,720,1280);g.fillStyle='#1f1f23';for(let y=0;y<11;y++)for(let x=0;x<6;x++)if((x+y)%2)g.fillRect(x*120,y*120,117,117);g.strokeStyle='#7c3aed';g.lineWidth=6;g.strokeRect(14,14,692,1252);g.fillStyle='#a78bfa';g.font='bold 50px system-ui';g.textAlign='center';g.fillText('MG',360,128);return}
  if(bg==='galaxy'){fill(['#312e81','#0f0a2e','#000']);for(let i=0;i<160;i++)dot((i*149)%720,(i*83)%1280,i%7?1.6:3,i%5?'#fff':'#f0abfc');dot(560,230,65,'#e9d5ff');return}
  if(bg==='sunset'){fill(['#7c2d12','#f97316','#fbbf24','#0ea5e9']);dot(360,920,120,'#fff7cc');return}
  const gr=g.createLinearGradient(0,0,0,1280);
  const c={city:['#0b1026','#3b2a7a'],stage:['#14001f','#4c1d95'],chrissy:['#2563eb','#c026d3']}[bg]||['#111','#333'];
  gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.fillRect(0,0,720,1280);
  if(bg==='city')for(let i=0;i<9;i++){const h=300+(i*137)%420,x=i*84-10;g.fillStyle='#05070f';g.fillRect(x,1280-h,76,h);g.fillStyle='#ffd66b';for(let y=1280-h+24;y<1260;y+=46)for(let k=12;k<60;k+=24)if((i+y+k)%3)g.fillRect(x+k,y,10,16)}
  if(bg==='stage')for(const x of[90,360,630]){const l=g.createLinearGradient(x,0,360,1280);l.addColorStop(0,'#fff6');l.addColorStop(1,'#fff0');g.fillStyle=l;g.beginPath();g.moveTo(x-20,0);g.lineTo(x+20,0);g.lineTo(460,1280);g.lineTo(260,1280);g.fill()}
  if(bg==='chrissy')for(let i=0;i<60;i++){g.fillStyle='#ffffff'+(i%3?'55':'aa');g.beginPath();g.arc((i*193)%720,(i*331)%1280,2+i%5,0,7);g.fill()}
}
const segIn=make(360,640),ig=segIn.getContext('2d');
function replace(g,cv,paint){
  ig.drawImage(cv,0,0,360,640); // a small copy keeps background removal fast
  pg.setTransform(1.5,0,0,1.5,0,0);
  seg.segmentForVideo(segIn,performance.now(),r=>{
    const m=r.confidenceMasks[r.confidenceMasks.length-1],a=m.getAsFloat32Array(),w=m.width,h=m.height;
    // The top corners are normally background. If they read as person, the mask is reversed.
    const flip=(a[0]+a[w-1])/2>.5;
    if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
    const img=mg.createImageData(w,h);for(let i=0;i<a.length;i++)img.data[i*4+3]=(flip?1-a[i]:a[i])*255;mg.putImageData(img,0,0);
    pg.globalCompositeOperation='source-over';pg.clearRect(0,0,720,1280);pg.drawImage(cv,0,0,720,1280);pg.globalCompositeOperation='destination-in';pg.drawImage(mask,0,0,720,1280);
    if(paint)paint(g);else if(bg==='custom'&&window.mgWorldPaint)window.mgWorldPaint(g);else world(g,cv);g.drawImage(person,0,0,720,1280);
  });
}
const find=cv=>mesh.detectForVideo(cv,performance.now()).faceLandmarks?.[0];
window.mgFace={load:needFace,find};
window.mgBg={load:needSeg,set:k=>bg=k,get:()=>bg,replace};
function faces(g,p){
  if(!p)return;
  const X=i=>p[i].x*720,Y=i=>p[i].y*1280,w=Math.abs(X(454)-X(234));
  if(face==='crown'||face==='both'){const x=X(10),y=Y(10)-w*.12,s=w*.9;g.save();g.fillStyle='#ffcc33';g.strokeStyle='#8a5a00';g.lineWidth=4;g.beginPath();g.moveTo(x-s/2,y);g.lineTo(x-s/2,y-s*.42);g.lineTo(x-s/4,y-s*.2);g.lineTo(x,y-s*.55);g.lineTo(x+s/4,y-s*.2);g.lineTo(x+s/2,y-s*.42);g.lineTo(x+s/2,y);g.closePath();g.fill();g.stroke();g.restore()}
  if(face==='glow'||face==='both')for(const[a,b]of[[33,133],[362,263]]){const x=(X(a)+X(b))/2,y=(Y(a)+Y(b))/2,r=w*.09,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#ffe066cc');gr.addColorStop(1,'#ffe06600');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
}
// Portal Door: tap the door, or move your face into it, to change worlds.
const door={on:false,x:.72,y:.5,w:.34,h:.62,hue:280,flash:0,wait:0,inside:false,route:[],step:()=>{}};
const inDoor=(x,y)=>((x-door.x)/(door.w/2))**2+((y-door.y)/(door.h/2))**2<1;
function stepThrough(){if(!door.on||Date.now()<door.wait)return;door.wait=Date.now()+1600;door.flash=1;door.hue=(door.hue+70)%360;door.step();navigator.vibrate?.([30,40,30])}
function drawDoor(g,t){
  const w=door.w*720,h=door.h*1280,pulse=1+Math.sin(t/280)*.035;g.save();g.translate(door.x*720,door.y*1280);g.scale(pulse,pulse);
  const c=g.createRadialGradient(0,0,10,0,0,h/2);c.addColorStop(0,`hsla(${door.hue},100%,92%,.95)`);c.addColorStop(.45,`hsla(${door.hue},95%,65%,.85)`);c.addColorStop(1,`hsla(${door.hue+70},95%,40%,.9)`);
  const oval=(rx,ry,a=0,end=7)=>{g.beginPath();g.ellipse(0,0,rx,ry,a,0,end)};
  g.fillStyle=c;oval(w/2,h/2);g.fill();g.strokeStyle='#ffffffbf';g.lineWidth=4;for(let i=0;i<3;i++){oval(w*(.16+i*.11),h*(.16+i*.11),t/700+i*2.1,4.2);g.stroke()}
  g.strokeStyle=`hsl(${door.hue},100%,78%)`;g.lineWidth=9;g.shadowColor=`hsl(${door.hue},100%,65%)`;g.shadowBlur=34;oval(w/2,h/2);g.stroke();g.restore();
}
window.mgFx=(g,cv,look)=>{
  const t=performance.now();
  try{if(bg!=='off'&&seg)replace(g,cv);const p=mesh&&(face!=='off'||door.on)?find(cv):null;if(face!=='off')faces(g,p);
    if(door.on){const now=!!p&&inDoor(p[1].x,p[1].y);if(now&&!door.inside)stepThrough();door.inside=now;
      if(!window.mgSnapshot||now||door.flash>0){drawDoor(g,t);if(door.flash>0){g.fillStyle=`rgba(255,255,255,${door.flash*.85})`;g.fillRect(0,0,720,1280);door.flash=Math.max(0,door.flash-.07)}}}}
  catch{bg=face='off';door.on=false;resetTiles();say('That effect stopped on this phone. Filters still work.')}
  if(bg!=='off'||face!=='off'){slow=performance.now()-t>150?slow+1:0;if(slow>20){bg=face='off';door.on=false;slow=0;resetTiles();say('This phone is too slow for that effect. It was turned off.')}}
  if(look==='Chrissy Glow'){sg.drawImage(cv,0,0,90,160);g.save();g.globalCompositeOperation='screen';g.globalAlpha=.4;g.drawImage(small,0,0,720,1280);g.restore()}
  if(grain)for(let i=0;i<900;i++){g.fillStyle=Math.random()>.5?'#fff2':'#0002';g.fillRect(Math.random()*720,Math.random()*1280,3,3)}
  if(look==='MG Glitch')for(let i=0;i<5;i++){const y=Math.random()*1240|0;g.drawImage(cv,0,y*1.5,1080,36,(Math.random()-.5)*70,y,720,24)}
};
document.head.append(E('style',{textContent:'.mg-fx-row{display:flex;gap:8px;overflow-x:auto;padding:8px 2px}.mg-fx{flex:none;width:66px;padding:7px 2px;border:2px solid transparent;font-size:22px}.mg-fx small{display:block;font-size:10px;line-height:1.2}.mg-fx.on{border-color:#7c3aed}'}));
// Beats are made by code. They are mixed with the microphone so the video records both.
let au,out,timer,playing=false;
let song=null,micOn=true;
function stopSong(){if(song){song.el.pause();URL.revokeObjectURL(song.el.src);song.node.disconnect();song=null}}
function stopBeat(){clearInterval(timer);playing=false;stopSong()}
// The member's own audio file stays on the device. It is mixed into the recording.
function loadSong(file){
  stopBeat();au=au||new AudioContext();au.resume();out=out||au.createMediaStreamDestination();
  const el=new Audio(URL.createObjectURL(file));el.loop=true;const node=au.createMediaElementSource(el);node.connect(au.destination);node.connect(out);song={el,node};
  return el.play();
}
window.mgSongPause=()=>song?.el.pause();window.mgSongResume=()=>song?.el.play();
function playBeat(bpm,notes){
  stopBeat();if(!bpm)return;au=au||new AudioContext();au.resume();out=out||au.createMediaStreamDestination();playing=true;let step=0;
  const tick=()=>{if(!app.querySelector('canvas.cam'))return stopBeat();const f=notes[step++%notes.length];if(!f)return;const o=au.createOscillator(),v=au.createGain(),t=au.currentTime;o.frequency.value=f;v.gain.setValueAtTime(.25,t);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v);v.connect(au.destination);v.connect(out);o.start();o.stop(t+.25)};
  tick();timer=setInterval(tick,60000/bpm);
}
let mic;
window.mgStopBeat=stopBeat;
window.mgAudioTracks=stream=>{mic?.disconnect();mic=null;if(song){song.el.currentTime=0;song.el.play()}if(!playing&&!song)return stream.getAudioTracks();if(stream.getAudioTracks().length&&(micOn||!song)){mic=au.createMediaStreamSource(stream);mic.connect(out)}return out.stream.getAudioTracks()};
const base=camera;
camera=async function(){
  bg=face='off';grain=false;slow=0;micOn=true;stopBeat();Object.assign(door,{on:false,flash:0,wait:0,inside:false,route:[]});
  await base();
  const zoom=app.querySelector('input[type=range]');if(!zoom)return;
  const filter=app.querySelector('select[aria-label=Filter]');
  const tile=(icon,label,fn)=>{const x=B('',fn,'mg-fx');x.append(E('span',{},icon),E('small',{},label));x.setAttribute('aria-label',label+' effect');return x};
  const rowOf=(label,...k)=>{const r=E('div',{className:'mg-fx-row'},...k);r.setAttribute('role','toolbar');r.setAttribute('aria-label',label);return r};
  const mark=(x,on)=>{x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)};
  const ready=async need=>{say('Loading effect… the first time can take a while.');try{await need();return true}catch{say('This phone could not load the effect. Check your connection. Filters still work.');return false}};
  const looks=[['○','None'],['✨','Chrissy Glow'],['🔮','Dream'],['📜','Heirloom'],['🌿','Fresh'],['📰','Paper'],['🔥','Punch'],['🍬','Candy'],['💧','Clear Blue'],['🟠','Orange Spark'],['🏆','Gold'],['⚡','MG Glitch'],['🖋️','Comic Ink']];
  const lookTiles=looks.map(([i,n])=>tile(i,n,()=>{if(filter.disabled)return say('Finish recording first.');filter.value=n;filter.onchange();lookTiles.forEach(x=>mark(x,x===lookTiles[looks.findIndex(l=>l[1]===n)]))}));
  const worlds=[['🌆','city','New York'],['🎤','stage','Stage'],['✦','chrissy','Chrissy'],['🌫️','blur','Blur'],['🏆','gold','Gold Wall'],['🎙️','studio','Studio'],['🌌','galaxy','Galaxy'],['🌅','sunset','Sunset'],['🖼️','photo','My photo']];
  let chosen='city';
  const file=E('input',{type:'file',accept:'image/*',ariaLabel:'Background photo',hidden:true});
  const setWorld=k=>{chosen=bg=k;worldTiles.forEach((x,j)=>mark(x,worlds[j][1]===k))};
  const worldTiles=worlds.map(([i,k,n])=>tile(i,n,()=>{if(k==='photo'&&!mine)return file.click();setWorld(k);if(door.on&&!door.route.includes(k))door.route.push(k)}));
  const worldRow=rowOf('Worlds',...worldTiles);worldRow.hidden=true;
  file.onchange=async()=>{if(!file.files[0])return;try{mine=await createImageBitmap(file.files[0]);worldTiles[worlds.findIndex(x=>x[1]==='photo')].click()}catch{say('That picture could not be opened.')}};
  const on={crown:false,glow:false};
  const faceTile=(k,i,n)=>{const x=tile(i,n,async()=>{if(!on[k]&&!await ready(needFace))return;on[k]=!on[k];mark(x,on[k]);face=on.crown&&on.glow?'both':on.crown?'crown':on.glow?'glow':'off'});return x};
  const grainTile=tile('🎞️','Grain',()=>{grain=!grain;mark(grainTile,grain)});
  const worldTile=tile('🌍','World',async()=>{if(!worldRow.hidden){bg='off';worldRow.hidden=true;door.on=false;mark(doorTile,false);return mark(worldTile,false)}
    if(!await ready(needSeg))return;worldRow.hidden=false;mark(worldTile,true);setWorld(chosen)});
  // The worlds the member picks while the door is on are its route, in that order. Fewer than two means random.
  door.step=()=>{const r=door.route;if(r.length>1)return setWorld(r[(r.indexOf(chosen)+1)%r.length]);const all=worlds.map(x=>x[1]).filter(k=>k!=='photo'&&k!=='blur'&&k!==chosen);setWorld(all[Math.random()*all.length|0])};
  const doorTile=tile('🚪','Portal Door',async()=>{
    if(door.on){door.on=false;return mark(doorTile,false)}
    if(!await ready(needSeg))return;worldRow.hidden=false;mark(worldTile,true);setWorld(chosen);door.route=[];door.on=true;mark(doorTile,true);
    try{await needFace();say('Tap the door, or move your face into it.')}catch{say('Tap the door to step through. Walking through needs face tracking, which did not load.')}});
  const cam=app.querySelector('canvas.cam');
  cam.addEventListener('pointerdown',e=>{if(!door.on)return;const r=cam.getBoundingClientRect(),k=Math.min(r.width/720,r.height/1280),x=(e.clientX-r.left-(r.width-720*k)/2)/(720*k),y=(e.clientY-r.top-(r.height-1280*k)/2)/(1280*k);if(inDoor(x,y))stepThrough()});
  const beats=[['🔇','No beat',0,[]],['🥁','Pulse',100,[55,0,55,82]],['🎵','Bounce',120,[65,98,65,131]],['🎺','Royal',80,[131,165,196,262]],['💖','Chrissy beat',110,[262,330,392,523]]];
  const beatTiles=beats.map(([i,n,bpm,notes])=>tile(i,n,()=>{if(filter.disabled)return say('Finish recording first.');playBeat(bpm,notes);mark(songTile,false);micTile.hidden=true;beatTiles.forEach((x,j)=>mark(x,beats[j][1]===n))}));
  const audio=E('input',{type:'file',accept:'audio/*',ariaLabel:'Your song file',hidden:true});
  const songTile=tile('🎶','My song',()=>{if(filter.disabled)return say('Finish recording first.');audio.click()});
  const micTile=tile('🎤','Mic on',()=>{if(filter.disabled)return say('Finish recording first.');micOn=!micOn;mark(micTile,micOn);micTile.querySelector('small').textContent=micOn?'Mic on':'Mic off';say(micOn?'Your voice will be recorded. Use headphones so the song is not picked up twice.':'Only the song will be recorded.')});
  micTile.hidden=true;mark(micTile,true);
  audio.onchange=async()=>{const f=audio.files[0];audio.value='';if(!f)return;if(f.size>30e6)return say('Choose a song under 30 MB.');
    try{await loadSong(f);beatTiles.forEach(x=>mark(x,false));mark(songTile,true);micTile.hidden=false;say('Song ready. It starts over when you press Record. Use only music you made or have permission to use.')}
    catch{stopSong();mark(songTile,false);micTile.hidden=true;say('That audio file could not play on this device. Try MP3 or M4A.')}};
  [...app.querySelectorAll('button')].find(b=>b.textContent.includes('Record')).parentElement.after(rowOf('Sound',songTile,micTile,...beatTiles),audio,rowOf('Looks',...lookTiles),rowOf('Effects',grainTile,worldTile,doorTile,faceTile('crown','👑','Crown'),faceTile('glow','⭐','Eye glow')),worldRow,file);
  resetTiles=()=>{worldRow.hidden=true;on.crown=on.glow=false;for(const x of[worldTile,...app.querySelectorAll('.mg-fx.on')])mark(x,false)};
};
})();
