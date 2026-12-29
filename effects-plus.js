// Five more story looks, plus moving sparkles. Painted into the picture, so photos and video keep them. Add-only.
(()=>{
const W=720,H=1280,BLUE='#2e9dff',V='#7b2fff',P='#ff2e9a',WHITE='#ffffff';
const wash=(g,mode,a,...c)=>{const l=g.createLinearGradient(0,0,W,H);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=l;g.fillRect(0,0,W,H);g.restore()};
const halo=(g,r,width)=>{g.save();g.globalCompositeOperation='lighter';for(const[w,a,c]of[[width*5,.12,V],[width*2.5,.22,P],[width,.9,P]]){g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(W/2,H*.42,r,0,7);g.stroke()}g.restore()};
// name: [button colours, how many sparkles, sparkle colours, what else to draw]
const NEW={
  'MG Drive':[[BLUE,V],25,[BLUE,V,P],(g,t)=>{wash(g,'soft-light',.8,BLUE,V,P);g.save();g.strokeStyle=BLUE;g.globalAlpha=.55;g.lineWidth=4;g.beginPath();for(let i=0;i<22;i++){const y=(i/22+t*.7)%1*H;g.moveTo(50,y);g.lineTo(170,y+45);g.moveTo(W-50,y);g.lineTo(W-170,y+45)}g.stroke();g.restore()}],
  'Bronx Neon':[[V,P],45,[BLUE,P,WHITE],g=>{wash(g,'overlay',.45,V,P);g.save();g.font='900 40px system-ui';g.textAlign='center';g.shadowColor=P;g.shadowBlur=24;g.fillStyle=WHITE;g.fillText('MG • BRONX NEON',W/2,955);g.restore()}],
  'Chrissy Aura':[[P,V,BLUE],70,[P,V,BLUE],(g,t)=>{wash(g,'soft-light',.7,P,V,BLUE);halo(g,245+Math.sin(t*4)*13,6)}],
  'Beat Pulse':[[P,V,BLUE],40,[P,V,BLUE],(g,t)=>{const k=window.mgBeatLevel?.()??Math.pow(1-(t*2%1),3);wash(g,'soft-light',.35+k*.65,P,V,BLUE);halo(g,240+k*45,5+k*5)}],
  'Crown MG':[[V,P],60,[WHITE,P,V],g=>{wash(g,'soft-light',.6,V,P);g.save();g.fillStyle=WHITE;g.shadowColor=P;g.shadowBlur=26;g.beginPath();[[300,250],[292,180],[330,212],[360,160],[390,212],[428,180],[420,250]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.fill();g.restore()}]
};
// The six looks already there get moving sparkles too.
const SPARKS={'Nebula Glow':[90,[BLUE,V,P]],'Aura Pink':[55,[P,WHITE]],'Cyber Violet':[35,[BLUE,V,P]],'Golden Pink':[80,[P,WHITE]],'Moon Night':[110,[WHITE,BLUE]],Galaxy:[40,[WHITE,V]]};
for(const[n,[,count,colours]]of Object.entries(NEW))SPARKS[n]=[count,colours];
const sparkles=(g,t,[count,colours])=>{g.save();for(let i=0;i<count;i++){
  const s=.2+(i*37%100)/100,x=(i*397%W)+Math.sin(t+i)*6,y=(((i*761%H)-t*32*s)%H+H)%H;
  g.globalAlpha=.35+.65*Math.abs(Math.sin(t*2+i));g.fillStyle=colours[i%colours.length];g.beginPath();g.arc(x,y,2+i%4,0,7);g.fill()}g.restore()};
const fx=window.mgFx;
window.mgFx=(g,cv,look)=>{fx?.(g,cv,look);const t=performance.now()/1000;NEW[look]?.[3](g,t);if(SPARKS[look])sparkles(g,t,SPARKS[look])};
const base=camera;
camera=async function(){
  await base();
  const studio=app.querySelector('.studio'),row=studio?.querySelector('.m8-fx>div+div'),select=app.querySelector('select[aria-label=Filter]');
  if(!row||!select)return;
  for(const[name,[colours]]of Object.entries(NEW)){
    select.append(E('option',{value:name},'Filter: '+name));
    const b=E('button',{type:'button',className:'m8-look',ariaLabel:name+' look'},E('i',{style:'background:linear-gradient(135deg,'+colours+')'},'✦'),E('span',{},name));
    b.dataset.look=name;
    b.onclick=()=>{select.value=select.value===name?'None':name;select.onchange();studio.querySelectorAll('[data-look]').forEach(x=>x.classList.toggle('on',x.dataset.look===select.value))};
    row.append(b);
  }
  // One-tap MG phrases (Create) and extra stickers, placed with the camera's own draggable text so they save into the picture.
  const sheet=studio.querySelector('.cs-sheet'),head=sheet.querySelector('.cs-head'),input=sheet.querySelector('input[aria-label="New text"]');
  const add=input&&[...sheet.querySelectorAll('button')].find(x=>x.textContent==='Add text'),size=sheet.querySelector('input[aria-label="Text size"]');
  if(add){
    const place=(t,px)=>{const was=size.value;size.value=px;input.value=t;add.click();size.value=was};
    const chips=(title,list,px)=>E('div',{className:'fxp-extra',hidden:true},E('b',{},title),E('div',{className:'lk-row'},...list.map(t=>B(t,()=>place(t,px),'w8'))));
    const phrases=chips('MG phrases',['MG DRIVE MODE','One Home. All Creators.','Built Different. MG.','Chrissy, make it viral ✦'],48);
    const stickers=chips('More MG stickers',['♛','✦','♥','🩷','💙','🚗','🎵','⭐','👑','💎'],130);
    head.after(phrases,stickers);
    const sync=()=>{const n=head.querySelector('b').textContent,story=studio.dataset.mode==='STORY';phrases.hidden=!(story&&n==='Camera settings');stickers.hidden=!(story&&n==='Text')};
    new MutationObserver(sync).observe(head.querySelector('b'),{childList:true,characterData:true,subtree:true});sync();
  }
  // The tray from the new design: MG CULTURE label and the name of the look you are on.
  const tray=row.parentElement;tray.firstChild.querySelector('b').after(E('em',{},'MG CULTURE'));
  const label=E('p',{className:'fxp-name'},'Original');tray.append(label);
  const name=()=>label.textContent=select.value==='None'?'Original':select.value;
  const mark=()=>{studio.querySelectorAll('[data-look]').forEach(x=>x.classList.toggle('on',x.dataset.look===select.value));name()};
  // Remember the last look picked on this phone, and bring it to the middle of the row.
  studio.addEventListener('click',e=>{const hit=e.target.closest('[data-look]');setTimeout(()=>{name();if(!hit)return;try{localStorage.mgEffect=select.value}catch{}
    const on=row.querySelector('.on');if(on)row.scrollTo({left:on.offsetLeft-row.offsetLeft-(row.clientWidth-on.offsetWidth)/2,behavior:'smooth'})})});
  let saved='';try{saved=localStorage.mgEffect||''}catch{}
  if(studio.dataset.mode==='STORY'&&[...select.options].some(o=>o.value===saved)){select.value=saved;select.onchange();mark()}
  // A story look never carries over into Post or Reel by itself.
  new MutationObserver(()=>{if(studio.dataset.mode!=='STORY'&&SPARKS[select.value]){select.value='None';select.onchange();mark()}}).observe(studio,{attributes:true,attributeFilter:['data-mode']});
};
const F='body:not(#_a#_b#_c#_d#_e) #app .studio[data-mode=STORY] .m8-fx';
document.head.append(E('style',{},`
@keyframes fxUp{from{transform:translateY(24px);opacity:0}}
${F}:not([hidden]){animation:fxUp .28s ease;padding:14px 12px 10px;border-radius:28px;box-shadow:0 18px 50px #000c,0 0 35px rgba(255,46,154,.35)}
${F}>div:first-child{justify-content:flex-start;gap:10px}${F}>div:first-child b{font-size:20px}
${F}>div:first-child em{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.18em;color:#ff2e9a}
${F}>div:first-child button{margin-left:auto!important}
${F}>div+div{gap:14px;padding:10px 6px;scroll-snap-type:x mandatory}
${F} button.m8-look{width:74px!important;scroll-snap-align:center}
${F} .m8-look i{width:68px;height:68px;font-style:normal;font-size:28px;transition:transform .2s}
${F} .m8-look.on i{transform:scale(1.1);border:3px solid #fff;box-shadow:0 0 0 4px #ff2e9a,0 0 28px #ff2e9a}
${F} .fxp-name{margin:0;text-align:center;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b0a8d0}
`));
})();