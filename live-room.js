// The Room Controls the Live. Viewers tap, the host's picture changes, everyone sees it. Add-only.
// Effects are drawn on the host's phone and sent as part of the video. Plus items are a preview: nothing is sold.
window.mgRoom=({r,L,host,hostId,video})=>{
const CMD='\u0001r:',SAY='\u0001s:',GOAL=10;
const DARES=['Show your block in 10 seconds','Teach one thing you are good at','Say something kind to your younger self','Show three things that are blue or violet','Do your best dance for 10 seconds','Shout out someone in the room'];
const WORLDS=['Galaxy','New York','Stage','Chrissy Hearts'],ICON={Galaxy:'🌌','New York':'🏙️',Stage:'🎤','Chrissy Hearts':'💖','Gold Room':'🌟'};
const banner=E('div',{className:'rm-say'}),meter=E('div',{className:'note'});
let enabled=true,hearts=0,world=null,crown=null,crownUntil=0,portal=0,pending=null,votes=new Map(),voteTimer=0,dareAt=0,floats=[],bannerTimer=0,stopped=false,camera=null,canvas=null,slow=0;
const seen=new Map();
const shout=text=>{banner.textContent=text;clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>banner.textContent='',4000)};
const publish=text=>r.localParticipant.publishData(new TextEncoder().encode(text),{reliable:true}).catch(()=>{});
const announce=text=>{shout(text);publish(SAY+text)};
const goal=()=>meter.textContent=host?'❤️ '+hearts+' / '+GOAL+' opens the Portal Door':'';
const openDoor=to=>{pending=to;portal=performance.now();announce('🚪 The Portal Door is opening…');window.mgBg.load().then(()=>{if(!stopped)world=pending},()=>announce('New worlds did not load on the host phone.'))};
const wear=async(kind,who)=>{try{await window.mgFace.load()}catch{return announce('Face effects did not load on the host phone.')}crown=kind;crownUntil=performance.now()+15000;announce(who+' put a crown on the host 👑')};
function heart(){
  if(floats.length<40)floats.push({x:80+Math.random()*560,y:1240,v:5+Math.random()*5,s:44+Math.random()*40});
  if(++hearts>=GOAL){hearts=0;const i=WORLDS.indexOf(world);openDoor(WORLDS[(i+1)%WORLDS.length])}
  goal();
}
function vote(to,id){
  votes.set(id,to);
  if(voteTimer)return;
  announce('🗳️ World vote is open. 8 seconds!');
  voteTimer=setTimeout(()=>{voteTimer=0;const n={};for(const v of votes.values())n[v]=(n[v]||0)+1;votes.clear();const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];if(top&&enabled&&!stopped)openDoor(top)},8000);
}
// Runs on the host only. One tap per person every 0.6 seconds, and only known commands.
function apply(cmd,id,who){
  if(!enabled)return announce('The host paused room controls.');
  const now=Date.now(),key=id+(cmd==='heart'?':h':':c');if(now-(seen.get(key)||0)<600)return;seen.set(key,now);
  if(cmd==='heart')return heart();
  if(cmd==='crown'||cmd==='fire'||cmd==='ice')return wear(cmd,who);
  if(cmd==='door'){const list=WORLDS.filter(w=>w!==world);return openDoor(list[Math.random()*list.length|0])}
  if(cmd==='dare'){if(now-dareAt<20000)return;dareAt=now;return announce('⚡ Dare: '+DARES[Math.random()*DARES.length|0])}
  if(cmd.startsWith('w:')&&(WORLDS.includes(cmd.slice(2))||cmd.slice(2)==='Gold Room'))vote(cmd.slice(2),id);
}
const tap=cmd=>()=>{if(host)apply(cmd,'host','The host');else{publish(CMD+cmd);shout('Sent to the host')}};
const chip=(icon,label,cmd,plus)=>{const b=B('',tap(cmd),'rm'+(plus?' rm-plus':''));b.setAttribute('aria-label',label+(plus?' (Plus preview)':''));b.append(E('span',{},icon),E('small',{},label));return b};
const free=E('div',{className:'rm-row'},chip('👑','Crown','crown'),...WORLDS.map(w=>chip(ICON[w],w,'w:'+w)),chip('⚡','Dare','dare'));
const plus=E('div',{className:'rm-row'},chip('🔥','Fire Crown','fire',true),chip('❄️','Ice Crown','ice',true),chip(ICON['Gold Room'],'Gold Room','w:Gold Room',true),chip('🚪','Open Door','door',true));
const clear=()=>{world=null;crown=null;floats=[];votes.clear();clearTimeout(voteTimer);voteTimer=0;portal=0;hearts=0;goal()};
const controls=host?E('div',{className:'two'},B('Room controls: ON',e=>{},'rm-toggle'),B('Clear effects',()=>{clear();announce('Effects cleared')})):null;
if(controls){const t=controls.firstChild;t.onclick=()=>{enabled=!enabled;t.textContent='Room controls: '+(enabled?'ON':'OFF');if(!enabled)clear();announce(enabled?'Room controls are on':'The host paused room controls.')}}
const node=E('div',{},banner,E('b',{},host?'The room controls your Live':'You control this Live'),free,E('div',{className:'note'},'✦ MG-CORE Plus effects. Preview: free while we test, nothing is for sale.'),plus,meter,controls);
goal();
function crownOn(g,p){
  const pt=i=>({x:p[i].x*720,y:p[i].y*1280}),[a,b]=[pt(234),pt(454)].sort((m,n)=>m.x-n.x),top=pt(10),w=(b.x-a.x)*1.05,h=w*.52;
  const [fill,glow]={crown:['#f5c542','#f5c542'],fire:['#f97316','#ef4444'],ice:['#bae6fd','#38bdf8']}[crown];
  g.save();g.translate((a.x+b.x)/2,top.y-h*.32);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));g.shadowColor=glow;g.shadowBlur=26;g.fillStyle=fill;g.beginPath();
  g.moveTo(-w/2,h/2);g.lineTo(-w/2,-h*.18);g.lineTo(-w*.26,h*.08);g.lineTo(0,-h/2);g.lineTo(w*.26,h*.08);g.lineTo(w/2,-h*.18);g.lineTo(w/2,h/2);g.closePath();g.fill();g.restore();
}
function paint(g,cv,vd){
  const w=vd.videoWidth,h=vd.videoHeight;if(!w)return;
  const k=Math.max(720/w,1280/h),sw=720/k,sh=1280/k,now=performance.now();
  g.drawImage(vd,(w-sw)/2,(h-sh)/2,sw,sh,0,0,720,1280);
  if(crown&&now>crownUntil)crown=null;
  try{
    const face=crown?window.mgFace.find(cv):null;
    if(world){window.mgBg.replace(g,cv,x=>window.mgWorlds[world](x,now));slow=performance.now()-now>200?slow+1:0;if(slow>20){world=null;slow=0;announce('This phone is too slow for worlds.')}}
    if(face)crownOn(g,face);
  }catch{world=crown=null;announce('An effect stopped on the host phone.')}
  g.font='64px serif';g.textAlign='center';
  floats=floats.filter(f=>f.y>500);for(const f of floats){f.y-=f.v;g.globalAlpha=Math.min(1,(f.y-500)/300);g.font=f.s+'px serif';g.fillText('❤️',f.x,f.y)}g.globalAlpha=1;
  if(portal){const t=(now-portal)/1800;if(t>=1)portal=0;else{const s=Math.sin(Math.PI*t);g.save();g.translate(360,640);const c=g.createRadialGradient(0,0,10,0,0,900*s+20);c.addColorStop(0,'rgba(255,255,255,.95)');c.addColorStop(.4,'rgba(168,85,247,.85)');c.addColorStop(1,'rgba(37,99,235,0)');g.fillStyle=c;g.fillRect(-360,-640,720,1280);g.strokeStyle='#fff';g.lineWidth=8;for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,(150+i*90)*s,(300+i*150)*s,now/300+i*2,0,4.5);g.stroke()}g.restore()}}
}
// Host: camera -> canvas -> Live, so what the room does is part of the video.
async function start(){
  camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}}});
  const vd=E('video',{muted:true,playsInline:true,autoplay:true});vd.srcObject=camera;await vd.play();
  canvas=E('canvas',{width:1080,height:1920,className:'cam'});const g=canvas.getContext('2d');g.setTransform(1.5,0,0,1.5,0,0);
  if(!canvas.captureStream)throw Error('no canvas capture');
  video.after(canvas);video.hidden=true;canvas.style.transform=video.style.transform;
  (function loop(){if(stopped||!canvas.isConnected)return halt();paint(g,canvas,vd);requestAnimationFrame(loop)})();
  await r.localParticipant.publishTrack(canvas.captureStream(30).getVideoTracks()[0],{source:L.Track.Source.Camera,videoEncoding:L.VideoPresets.h1080.encoding});
}
const halt=()=>{camera?.getTracks().forEach(t=>t.stop());camera=null};
return{node,start,
  stop(){stopped=true;clearTimeout(voteTimer);clearTimeout(bannerTimer);halt()},
  // Back to the plain camera if the effects pipeline cannot run on this phone.
  plain(){halt();canvas?.remove();canvas=null;video.hidden=false;node.hidden=true},
  view:()=>canvas||video,
  sent(text){if(host&&text==='❤️')apply('heart','host','The host')},
  // True means the message was a room command, so it does not show in chat.
  data(text,p){
    if(text.startsWith(SAY)){if(!host&&p?.identity===hostId)shout(text.slice(SAY.length,160));return true}
    if(text.startsWith(CMD)){if(host&&p)apply(text.slice(CMD.length,40),p.identity,String(p.name||'Someone').slice(0,30));return true}
    if(host&&p&&text==='❤️')apply('heart',p.identity,p.name);
    return false}
};
};
document.head.append(E('style',{textContent:'.rm-row{display:flex;gap:8px;overflow-x:auto;padding:6px 2px}button.rm{flex:none;width:72px;padding:6px 2px;border-radius:14px;font-size:22px}button.rm small{display:block;font-size:10px;line-height:1.2}button.rm-plus{border:2px solid #c026d3}.rm-say{min-height:22px;text-align:center;font-weight:800;color:#7c3aed;padding:4px}'}));
