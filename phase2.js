// Phase 2: Drafts (kept on this phone only), Hands-free, zoom to 5x. Add-only.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
// ---- Drafts: a photo or clip that reaches the caption screen is kept until it is shared or deleted.
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('mg-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,f)=>{const d=await open();try{return await new Promise((ok,no)=>{const t=d.transaction('d',mode),r=f(t.objectStore('d'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
const all=async()=>(await tx('readonly',s=>s.getAll())).filter(d=>d.user===me.id).sort((a,b)=>b.id-a.id);
const drop=id=>tx('readwrite',s=>s.delete(id));
let current=null;
const save=async el=>{
  const blob=await (await fetch(el.src)).blob(),id=Date.now(),data=await blob.arrayBuffer();
  await tx('readwrite',s=>s.put({id,user:me.id,type:blob.type,data}));current=id;
  for(const old of (await all()).slice(10))await drop(old.id);
};
const note=t=>{const n=app.querySelector('.p2-kept');if(n)n.textContent=t};
// "Posted." and "Story shared" mean it is out: the draft is no longer needed.
new MutationObserver(()=>{const t=document.getElementById('msg')?.textContent||'';
  if(current&&/^(Posted\.|Story shared)/.test(t)){const id=current;current=null;drop(id).catch(()=>{})}}).observe(document.getElementById('msg'),{childList:true,characterData:true,subtree:true});

function openDraft(d){
  const file=new File([d.data],(d.type.startsWith('video/')?'clip.':'photo.')+(d.type.split('/')[1]==='jpeg'?'jpg':d.type.split('/')[1]),{type:d.type});
  const src=URL.createObjectURL(file),video=d.type.startsWith('video/');
  const cap=E('textarea',{placeholder:'Caption',maxLength:1000,ariaLabel:'Caption'}),extra=postExtras();
  const send=story=>async()=>{current=d.id;const path=await uploadMedia(file);
    const r=await(story?db.from('stories').insert({path}):db.from('posts').insert({image:path,caption:cap.value.trim(),...extra.values(),fingerprint:await fingerprint(file)}));
    if(r.error){await db.storage.from('photos').remove([path]);throw r.error}URL.revokeObjectURL(src);say(story?'Story shared for 24 hours.':'Posted.');await home()};
  const toStory=B('Add to story',send(true));toStory.dataset.cs=1;
  const media=video?E('video',{src,controls:true,playsInline:true,className:'cam'}):E('img',{src,alt:'Your draft',className:'cam'});media.dataset.kept=1;
  show(title('Draft',list),media,cap,extra.node,E('div',{className:'two'},B('Share post',send(false),'p'),toStory),
    B('Delete draft',async()=>{if(!confirm('Delete this draft? It cannot be brought back.'))return;await drop(d.id);await list()}));
}
async function list(){
  const items=await all();
  show(title('Drafts',()=>create()),E('p',{className:'note'},'Drafts stay on this phone only. Clearing Safari data removes them.'),
    ...(items.length?items.map(d=>B((d.type.startsWith('video/')?'▶ Video':'▣ Photo')+' · '+new Date(d.id).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),()=>openDraft(d))):[E('p',{},'No drafts yet.')]));
}
const chip=async(cls,host,place)=>{
  const n=(await all()).length;if(!n||host.querySelector('.'+cls))return;
  place(E('button',{type:'button',className:cls,onclick:()=>list().catch(x=>say(x.message))},'Drafts ('+n+')'));
};
new MutationObserver(()=>setTimeout(()=>{
  if(!me)return;
  // A new caption screen: keep what is on it.
  const el=app.querySelector(':scope>:is(img,video).cam');
  if(el&&!el.dataset.kept&&el.src.startsWith('blob:')){
    el.dataset.kept=1;current=null;const n=E('p',{className:'note p2-kept'},'Saving a draft…');el.after(n);
    save(el).then(()=>note('Saved to Drafts until you share it.')).catch(()=>note('This phone could not save a draft.'));
  }
  const cap=app.querySelector(':scope>textarea[aria-label=Caption]');
  if(el&&cap&&!app.querySelector('.p2-chrissy')){const b=E('button',{type:'button',className:'p2-chrissy'},'✦ Let Chrissy write your caption? · Soon');b.onclick=()=>{b.textContent='Not ready yet. Chrissy cannot write captions until her AI is turned on.'};cap.after(b)}
  if(app.classList.contains('mg-post'))chip('p2-row',app,b=>app.querySelector(':scope>.mg-who')?.before(b)).catch(()=>{});
},150)).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

// ---- Camera: Drafts button, Hands-free, and zoom up to 5x.
const base=camera;
camera=async function(){
  await base();
  const studio=app.querySelector('.studio');if(!studio)return;
  const stage=studio.querySelector('canvas.cam').parentElement,shutter=studio.querySelector('.cs-shutter'),range=studio.querySelector('input[aria-label=Zoom]');
  chip('p2-drafts',stage,b=>stage.append(b)).catch(()=>{});
  // The camera's zoom slider runs 1 to 4; stretch what it does to 1 to 5.
  const apply=range.oninput;
  range.oninput=()=>{const v=+range.value;range.max=5;range.value=1+(v-1)*4/3;apply();range.max=4;range.value=v};
  const timer=()=>app.querySelector('select[aria-label=Timer]');
  const toggle=E('button',{type:'button',className:'p2-hands',ariaLabel:'Hands-free'},'⏱ 3s + Hands-free: OFF');
  toggle.onclick=()=>{
    const on=!studio.dataset.hands;if(on)studio.dataset.hands='1';else delete studio.dataset.hands;
    toggle.textContent='⏱ 3s + Hands-free: '+(on?'ON':'OFF');toggle.classList.toggle('on',on);
    const t=timer();t.value=on?'3':'0';t.onchange();studio.dispatchEvent(new Event('mg-hands'));
  };
  stage.append(toggle);
  // Slide up or down on the button while a hands-free clip is filming.
  let from=null,z=1,slid=false;
  studio.addEventListener('pointerdown',e=>{slid=false;if(studio.dataset.hands&&studio.classList.contains('recording')&&shutter.contains(e.target)){from=e.clientY;z=+range.value;try{shutter.setPointerCapture(e.pointerId)}catch{}}},true);
  studio.addEventListener('pointermove',e=>{if(from===null)return;if(Math.abs(e.clientY-from)>12)slid=true;if(slid){range.value=Math.min(4,Math.max(1,z+(from-e.clientY)/70));range.oninput()}},true);
  for(const n of['pointerup','pointercancel'])studio.addEventListener(n,()=>from=null,true);
  studio.addEventListener('click',e=>{if(slid&&shutter.contains(e.target)){slid=false;e.stopPropagation();e.preventDefault()}},true);
};
document.head.append(E('style',{},`
${P}.studio .p2-hands{display:none}
${P}.studio[data-mode=STORY][data-sub=VIDEO] .p2-hands{display:block;position:absolute;left:50%;transform:translateX(-50%);bottom:178px;width:auto;white-space:nowrap;margin:0;padding:8px 16px!important;border-radius:999px!important;border:1px solid rgba(150,110,255,.7)!important;background:rgba(22,10,56,.85)!important;box-shadow:none!important;font-size:13px;font-weight:700}
${P}.studio[data-mode=STORY][data-sub=VIDEO] .p2-hands.on{background:linear-gradient(135deg,#2E9DFF,#7B2FFF 55%,#FF2E9A)!important}
${P}.studio .p2-drafts{position:absolute;right:12px;top:64px;width:auto;margin:0;padding:7px 14px!important;border-radius:999px!important;border:1px solid rgba(150,110,255,.7)!important;background:rgba(22,10,56,.85)!important;box-shadow:none!important;font-size:12px;font-weight:700;z-index:2}
${P}.studio.recording :is(.p2-drafts,.p2-hands){display:none}
${P}.mg-post>.p2-row{order:1;width:100%;margin:6px 0;padding:14px!important;border-radius:18px!important}
${P}.p2-chrissy{width:100%;margin:6px 0;white-space:normal}
`));
})();
