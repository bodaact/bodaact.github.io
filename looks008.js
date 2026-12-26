// 008 effects pack. Drawn straight onto the camera canvas, so the saved photo or video is the same as the screen.
// No ctx.filter or CSS filter: blend layers only.
(()=>{
const LOOKS=[['none','None','#444'],['glow','Glow','#ffe9d6'],['rewind','Rewind','#a0783c'],['purple','Seat Purple','#6d28d9'],['pink','Chrissy Pink','#ec4899'],['gold','Gold 001','#d4a017'],['noir','Noir','#111'],['neon','Neon Night','#2563eb'],['vhs','VHS','#0d9488'],['dream','Dream','#c4b5fd'],['fire','Fire','#ea580c'],['ice','Ice','#38bdf8']];
let key='none';
const small=E('canvas',{width:45,height:80});
function draw(g,cv){
  if(key==='none')return;
  const W=720,H=1280,t=performance.now();
  const layer=(mode,fill,alpha=1)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.fillStyle=fill;g.fillRect(0,0,W,H);g.restore()};
  const self=(mode,alpha,dx=0)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.drawImage(cv,dx,0,720,1280);g.restore()};
  const edge=(colour,inner=230)=>{const r=g.createRadialGradient(360,640,inner,360,640,760);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,colour);layer('source-over',r)};
  const bloom=a=>{small.getContext('2d').drawImage(cv,0,0,45,80);g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;g.drawImage(small,0,0,W,H);g.restore()};
  const stamp=word=>{for(let y=0;y<H;y+=6)layerLine(y);g.save();g.fillStyle='#ffb020';g.font='bold 34px monospace';g.textAlign='left';g.fillText(word,44,190);g.fillText(new Date().toLocaleDateString(),44,232);g.restore()};
  const layerLine=y=>{g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y,W,2)};
  if(key==='glow'){bloom(.3);layer('soft-light','#ffd9c2',.6)}
  if(key==='rewind'){layer('color','#8a6a3f',.55);layer('screen','#2a1c0c',.5);edge('rgba(40,20,0,.55)');stamp('REWIND')}
  if(key==='purple'){layer('soft-light','#7c3aed');layer('color','#7c3aed',.2);edge('rgba(60,10,140,.6)')}
  if(key==='pink'){layer('soft-light','#ff4fa3');layer('screen','#ff4fa3',.18);edge('rgba(236,72,153,.45)');
    g.save();g.fillStyle='#fff';g.textAlign='center';for(let i=0;i<14;i++){g.globalAlpha=.35+.65*Math.abs(Math.sin(t/420+i*1.7));g.font=(20+i%4*9)+'px system-ui';g.fillText('✦',(i*211)%680+20,(i*349)%1120+80)}g.restore()}
  if(key==='gold'){layer('soft-light','#ffb300');self('soft-light',.45);layer('color','#c9971c',.16)}
  if(key==='noir'){layer('saturation','#888');self('overlay',.55);edge('rgba(0,0,0,.6)')}
  if(key==='neon'){self('overlay',.4);layer('soft-light','#1d4ed8');const n=g.createLinearGradient(0,0,W,H);n.addColorStop(0,'#2563eb');n.addColorStop(1,'#c026d3');layer('screen',n,.28)}
  if(key==='vhs'){self('lighten',.4,9);layer('soft-light','#14b8a6',.5);stamp('▶ PLAY')}
  if(key==='dream'){bloom(.55);edge('rgba(255,255,255,.55)',190)}
  if(key==='fire'){layer('soft-light','#ff3d00');layer('overlay','#ff7a00',.2+.1*Math.abs(Math.sin(t/110)));edge('rgba(180,30,0,.45)')}
  if(key==='ice'){layer('soft-light','#0ea5e9');layer('color','#60a5fa',.18);self('soft-light',.3)}
}
const before=window.mgFx;
window.mgFx=(g,cv,look)=>{before?.(g,cv,look);draw(g,cv)};
const base=camera;
camera=async function(){
  key='none';await base();
  const studio=app.querySelector('.studio'),sheet=studio?.querySelector('.cs-sheet'),filter=app.querySelector('select[aria-label=Filter]');if(!sheet||!filter)return;
  const tag=E('div',{className:'cs-tag'});studio.querySelector('.stage').append(tag);
  const mark=k=>{key=k;tag.textContent=k==='none'?'':LOOKS.find(l=>l[0]===k)[1].toUpperCase();tiles.forEach((x,i)=>x.classList.toggle('on',LOOKS[i][0]===k))};
  const tiles=LOOKS.map(([k,name,colour])=>{const x=B('',()=>{if(filter.disabled)return say('Finish recording first.');filter.value='None';filter.onchange();mark(k)},'lk');x.setAttribute('aria-label',name+' look');const dot=E('span',{});dot.style.background=colour;x.append(dot,E('small',{},name));return x});
  const old=filter.onchange;filter.onchange=()=>{old();if(filter.value!=='None')mark('none')};
  const row=E('div',{className:'lk-row'},...tiles);sheet.children[0].after(row);mark('none');
  const show=()=>row.classList.toggle('cs-off',sheet.querySelector('.cs-head b').textContent!=='Effects');
  new MutationObserver(show).observe(sheet,{attributes:true,subtree:true,childList:true,attributeFilter:['hidden']});show();
};
document.head.append(E('style',{textContent:'.lk-row{display:flex;gap:6px;overflow-x:auto;padding:6px 0}.studio .cs-sheet button.lk{flex:none;width:66px;background:none;padding:2px;font-size:10px}.lk span{display:block;width:48px;height:48px;margin:auto;border-radius:50%;border:3px solid transparent}.lk.on span{border-color:#7c3aed;box-shadow:0 0 8px #7c3aed}.cs-tag{position:absolute;top:104px;left:0;right:0;text-align:center;font-weight:800;letter-spacing:2px;text-shadow:0 1px 4px #000;pointer-events:none}'}));
})();
