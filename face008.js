// 008 face effects. One face effect can be worn with one filter. Drawn on the camera canvas, so it is saved too.
(()=>{
const FACES=[['none','None','∅'],['crown','Crown 001','👑'],['aura','Seat Aura','🟣'],['halo','Halo','😇'],['sparkle','Sparkle','✨'],['glasses','Neon Glasses','👓'],['fire','Fire Crown','🔥'],['ice','Ice Crown','❄️']];
let key='none',sparks=[],hint=null;
function box(p){
  const W=720,H=1280,pt=i=>({x:p[i].x*W,y:p[i].y*H});
  // Sort left and right by screen position so a mirrored picture can never flip a crown upside down.
  const byX=(a,b)=>[pt(a),pt(b)].sort((m,n)=>m.x-n.x),[L,R]=byX(234,454),[le,re]=byX(33,263),T=pt(10),B=pt(152);
  return{cx:(L.x+R.x)/2,cy:(T.y+B.y)/2,fw:R.x-L.x,fh:Math.abs(B.y-T.y),top:T.y,tilt:Math.atan2(R.y-L.y,R.x-L.x),le,re};
}
function crown(g,f,colour,glow){
  const w=f.fw*1.05,h=w*.52;g.save();g.translate(f.cx,f.top-h*.32);g.rotate(f.tilt);g.shadowColor=glow;g.shadowBlur=26;g.fillStyle=colour;g.beginPath();
  g.moveTo(-w/2,h/2);g.lineTo(-w/2,-h*.18);g.lineTo(-w*.26,h*.08);g.lineTo(0,-h/2);g.lineTo(w*.26,h*.08);g.lineTo(w/2,-h*.18);g.lineTo(w/2,h/2);g.closePath();g.fill();g.shadowBlur=0;
  ['#a855f7','#ec4899','#38bdf8'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc((i-1)*w*.26,h*.22,w*.055,0,7);g.fill()});g.restore();
}
function draw(g,f,t){
  if(key==='crown')crown(g,f,'#f5c542','#f5c542');
  if(key==='fire')crown(g,f,'#f97316','#ef4444');
  if(key==='ice')crown(g,f,'#bae6fd','#38bdf8');
  g.save();
  if(key==='aura'){const r=f.fw*(.82+Math.sin(t/320)*.045);g.strokeStyle='#a855f7';g.shadowColor='#a855f7';g.shadowBlur=34;g.lineWidth=Math.max(5,f.fw*.045);g.beginPath();g.ellipse(f.cx,f.cy,r,r*1.18,f.tilt,0,7);g.stroke()}
  if(key==='halo'){g.translate(f.cx,f.top-f.fh*.34+Math.sin(t/480)*f.fh*.03);g.rotate(f.tilt);g.strokeStyle='#fff0be';g.shadowColor='#fde68a';g.shadowBlur=30;g.lineWidth=Math.max(5,f.fw*.05);g.beginPath();g.ellipse(0,0,f.fw*.42,f.fw*.13,0,0,7);g.stroke()}
  if(key==='glasses'){g.strokeStyle='#c084fc';g.shadowColor='#a855f7';g.shadowBlur=22;g.lineWidth=Math.max(4,f.fw*.035);const rx=f.fw*.17;for(const e of[f.le,f.re]){g.beginPath();g.ellipse(e.x,e.y,rx,f.fw*.13,f.tilt,0,7);g.stroke()}g.beginPath();g.moveTo(f.le.x+rx,f.le.y);g.lineTo(f.re.x-rx,f.re.y);g.stroke()}
  if(key==='sparkle'){if(sparks.length<42&&Math.random()<.55)sparks.push({x:f.cx+(Math.random()-.5)*f.fw*2.1,y:f.top-f.fh*.3,s:6+Math.random()*10,v:2+Math.random()*3,life:1});
    sparks=sparks.filter(p=>p.life>0);g.fillStyle='#f9a8d4';g.shadowColor='#ec4899';g.shadowBlur=12;
    for(const p of sparks){p.y+=p.v;p.life-=.014;g.globalAlpha=Math.max(0,p.life);g.beginPath();for(let i=0;i<8;i++){const r=i%2?p.s*.35:p.s,a=i*Math.PI/4;g.lineTo(p.x+r*Math.sin(a),p.y-r*Math.cos(a))}g.closePath();g.fill()}}
  g.restore();
}
const before=window.mgFx;
window.mgFx=(g,cv,look)=>{
  before?.(g,cv,look);
  let p;if(key!=='none')try{p=window.mgFace.find(cv)}catch{key='none';say('Face effects stopped on this phone. Filters still work.')}
  if(p)draw(g,box(p),performance.now());
  if(hint)hint.textContent=key!=='none'&&!p?'Show your face':'';
};
const base=camera;
camera=async function(){
  key='none';sparks=[];await base();
  const studio=app.querySelector('.studio'),sheet=studio?.querySelector('.cs-sheet'),filters=sheet?.querySelector('.lk-row');if(!filters)return;
  hint=E('div',{className:'cs-hint'});studio.querySelector('.stage').append(hint);
  const mark=k=>{key=k;tiles.forEach((x,i)=>x.classList.toggle('on',FACES[i][0]===k))};
  const tiles=FACES.map(([k,name,icon])=>{const x=B('',async()=>{if(k!=='none'){say('Loading face tracking…');try{await window.mgFace.load();say('')}catch{return say('Face tracking did not load. Check your connection. Filters still work.')}}mark(k)},'lk');x.setAttribute('aria-label',name+' face');x.append(E('span',{},icon),E('small',{},name));return x});
  const door=B('',()=>sheet.querySelector('button[aria-label="Portal Door effect"]')?.click(),'lk');door.setAttribute('aria-label','Portal Door face');door.append(E('span',{},'🚪'),E('small',{},'Portal Door'));
  const rows=[E('b',{},'Filters'),filters,E('b',{},'Face'),E('div',{className:'lk-row'},...tiles,door)];sheet.children[0].after(...rows);mark('none');
  const show=()=>rows.forEach(r=>r.classList.toggle('cs-off',sheet.querySelector('.cs-head b').textContent!=='Effects'));
  new MutationObserver(show).observe(sheet.querySelector('.cs-head b'),{childList:true,characterData:true,subtree:true});show();
};
document.head.append(E('style',{textContent:'.lk span{font-size:22px;line-height:42px;text-align:center}.cs-hint{position:absolute;top:126px;left:0;right:0;text-align:center;font-size:12px;text-shadow:0 1px 4px #000;pointer-events:none}'}));
})();
