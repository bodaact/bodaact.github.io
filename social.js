// Things people expect from X, Instagram, Facebook and TikTok. Add-only. No database change.
(()=>{
const TAG=/#[\p{L}\p{N}_]{2,40}/gu;
function picture(text){
  const cv=E('canvas',{width:1080,height:1080}),g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,1080,1080);gr.addColorStop(0,'#2563eb');gr.addColorStop(1,'#7c3aed');g.fillStyle=gr;g.fillRect(0,0,1080,1080);
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  let size=92,rows;
  do{size-=4;g.font='700 '+size+'px system-ui,sans-serif';rows=[''];
    for(const word of text.split(/\s+/))for(const w of word.match(/.{1,20}/gu)||[]){const t=(rows[rows.length-1]+' '+w).trim();if(g.measureText(t).width>920&&rows[rows.length-1])rows.push(w);else rows[rows.length-1]=t}
  }while(rows.length*size*1.3>940&&size>30);
  rows.forEach((r,i)=>g.fillText(r,540,540+(i-(rows.length-1)/2)*size*1.3,940));
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(new File([b],'text.png',{type:'image/png'})):no(Error('This phone could not make the post.')),'image/png'));
}
function compose(quoted){
  const box=E('textarea',{placeholder:quoted?'Add your thoughts':"What's happening?",maxLength:280,rows:5,ariaLabel:'Text post'}),left=E('div',{className:'note'},'280 left');
  box.oninput=()=>left.textContent=(280-box.value.length)+' left';
  show(title(quoted?'Quote @'+quoted.profiles.username:'Text post',home),box,left,B('Post',async()=>{
    const text=box.value.trim();if(!text)throw Error('Write something first.');
    const quote=quoted?'\n\n🔁 @'+quoted.profiles.username+': '+(quoted.caption||'').slice(0,200):'';
    const path=await uploadMedia(await picture(text));
    const r=await db.from('posts').insert({image:path,caption:text+quote,...(quoted?{parent:quoted.id}:{})});
    if(r.error){await db.storage.from('photos').remove([path]);throw r.error}
    say('Posted.');await home()},'p'));
}
async function listing(name,test,empty){
  const found=(await posts()).filter(test);
  show(title(name,home),...(found.length?found.map(p=>card(p,()=>listing(name,test,empty))):[E('p',{},empty)]));
}
async function trending(){
  const count=new Map();for(const p of await posts())for(const t of new Set((p.caption||'').toLowerCase().match(TAG)||[]))count.set(t,(count.get(t)||0)+1);
  const top=[...count].sort((a,b)=>b[1]-a[1]).slice(0,15);
  show(title('Trending',home),E('p',{className:'note'},'Hashtags in the 50 newest posts.'),...(top.length?top.map(([t,n])=>E('div',{className:'row'},B(t+' · '+n+(n>1?' posts':' post'),()=>listing(t,p=>((p.caption||'').toLowerCase().match(TAG)||[]).includes(t),'No posts.'),'wide'))):[E('p',{},'No hashtags yet. Add one to your next post.')]));
}
const oldCard=card;
card=function(p,again){
  const el=oldCard(p,again),like=[...el.querySelectorAll('button')].find(b=>/^[♥♡] /.test(b.textContent));
  like?.parentNode.append(B('🔁 Quote',()=>compose(p)));
  const media=el.querySelector(':scope > img');if(media&&like)media.ondblclick=()=>{if(like.textContent.startsWith('♡'))like.click()};
  return el;
};
const oldProfile=profile;
profile=async function(id,isHome){
  await oldProfile(id,isHome);
  const bar=app.querySelector('.bar');
  if(isHome&&bar)bar.after(E('div',{className:'two'},B('✍️ Text post',()=>compose()),B('🔥 Trending',trending)));
  const studio=[...app.querySelectorAll('button')].find(b=>b.textContent==='🎼 Music Studio');
  for(const b of app.querySelectorAll('.hi button')){
    if(b.textContent==='Music'&&studio)b.onclick=()=>studio.click();
    if(b.textContent==='Movies')b.onclick=()=>watch().catch(e=>say(e.message));
  }
  const tagged=app.querySelector('.icons button[aria-label=Tagged]');
  if(tagged)tagged.onclick=async()=>{try{const u=ok(await db.from('profiles').select('username').eq('id',id).single()).data.username,at=new RegExp('@'+u.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\w.])','i');
    await listing('Tagged @'+u,p=>at.test(p.caption||''),'No posts mention @'+u+' yet.')}catch(e){say(e.message)}};
};
})();
