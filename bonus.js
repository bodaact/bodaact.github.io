// Bonus creator tools. Add-only. Made on the phone; nothing is uploaded.
(()=>{
const W=1080,COLORS={Violet:['#2563eb','#7c3aed'],Night:['#111827','#4c1d95'],Gold:['#7c2d12','#f59e0b']};
const pick=()=>E('select',{ariaLabel:'Colors'},...Object.keys(COLORS).map(k=>E('option',{},k)));
function lines(g,text,max){const out=[''];for(const w of text.split(/\s+/)){const t=(out[out.length-1]+' '+w).trim();if(g.measureText(t).width>max&&out[out.length-1])out.push(w);else out[out.length-1]=t}return out.slice(0,4)}
function write(g,text,y,size,weight){g.font=weight+' '+size+'px system-ui,sans-serif';for(const l of lines(g,text,W-140)){g.fillText(l,W/2,y,W-140);y+=size*1.2}return y}
function background(g,colors,photo){
  const gr=g.createLinearGradient(0,0,W,g.canvas.height);gr.addColorStop(0,COLORS[colors][0]);gr.addColorStop(1,COLORS[colors][1]);g.fillStyle=gr;g.fillRect(0,0,W,g.canvas.height);
  if(photo){const s=Math.max(W/photo.width,g.canvas.height/photo.height);g.drawImage(photo,(W-photo.width*s)/2,(g.canvas.height-photo.height*s)/2,photo.width*s,photo.height*s);
    const d=g.createLinearGradient(0,g.canvas.height*.45,0,g.canvas.height);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,.8)');g.fillStyle=d;g.fillRect(0,0,W,g.canvas.height)}
  g.fillStyle='#fff';g.textAlign='center';
}
const save=(cv,name)=>B('⬇ Save picture',()=>cv.toBlob(b=>{if(!b)return say('This phone could not make the picture.');const a=E('a',{href:URL.createObjectURL(b),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/png'),'p');
function cover(){
  const cv=E('canvas',{width:W,height:W,className:'art'}),g=cv.getContext('2d'),name=field('Song title'),by=field('Artist name'),color=pick(),file=E('input',{type:'file',accept:'image/*',ariaLabel:'Cover photo'});
  let photo=null;const draw=()=>{background(g,color.value,photo);write(g,name.value||'Song title',photo?800:470,96,800);write(g,by.value||'Artist',photo?990:760,48,500)};
  file.onchange=async()=>{const f=file.files[0];if(!f)return;try{photo=await createImageBitmap(f);draw()}catch{say('That picture could not be opened.')}};
  name.oninput=by.oninput=color.onchange=draw;name.maxLength=by.maxLength=60;
  show(title('Cover Art Maker',()=>profile(me.id)),cv,name,by,color,E('label',{},'Your photo (optional) ',file),E('p',{className:'note'},'Use photos you made or have permission to use.'),save(cv,'mg-core-cover.png'));draw();
}
async function card(){
  const p=ok(await db.from('profiles').select('username,name,bio').eq('id',me.id).single()).data;
  const cv=E('canvas',{width:W,height:1350,className:'art'}),g=cv.getContext('2d'),color=pick(),what=field('What you do (singer, editor, dancer…)');what.maxLength=80;
  const draw=()=>{background(g,color.value);let y=write(g,p.name||p.username,420,96,800);y=write(g,'@'+p.username,y+10,48,500);if(what.value)y=write(g,what.value,y+60,56,700);if(p.bio)write(g,p.bio,y+60,42,400);write(g,'✦ MG-CORE',1270,44,800)};
  what.oninput=color.onchange=draw;
  show(title('Creator Card',()=>profile(me.id)),E('p',{className:'note'},'A picture of your name and bio to share. Check it before you send it.'),cv,what,color,save(cv,'mg-core-card.png'));draw();
}
const oldProfile=profile;
profile=async function(id,isHome){
  await oldProfile(id,isHome);
  if(id===me.id)app.querySelector('.two:has(.inv)')?.after(E('div',{className:'two'},B('🎨 Cover Art',cover),B('🪪 Creator Card',card)));
};
document.head.append(E('style',{textContent:'canvas.art{display:block;width:100%;border-radius:14px;margin-bottom:8px}'}));
})();
