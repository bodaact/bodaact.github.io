// Discover screen, search inside Settings, and a character count on posts. Real members and posts only. Add-only.
(()=>{
const TABS=['For You','People','Posts','Reels','Music','Live'];
const isVideo=u=>/\.(mp4|webm|mov)(\?|$)/i.test(u||'');
let turn=0;
const get=async q=>{const r=await q;if(r.error)throw r.error;return r.data||[]};
const discover=async(tab='For You')=>{
  const mine=++turn,body=E('div',{}),find=E('button',{type:'button',className:'mg-dfind',onclick:()=>window.mgFind?.()},'Search people, posts, music and more');
  show(title('Discover',home),find,E('div',{className:'mg-autabs'},...TABS.map(t=>B(t,()=>t==='Music'?window.mgAddAudio('Songs'):discover(t),t===tab?'on':''))),body);
  if(tab==='Live')return body.append(E('p',{className:'note'},'See who is live now, or start your own.'),B('Open Live',async()=>{await home();setTimeout(()=>app.querySelector('.mg-golive')?.click(),600)},'p'));
  body.append(E('p',{className:'note'},'Loading…'));
  try{
    const posts=tab==='People'?[]:await get(db.from('posts').select('id,user_id,image,caption,created_at,likes(user_id)').order('created_at',{ascending:false}).limit(60));
    let shown=posts.filter(p=>tab!=='Reels'||isVideo(p.image)).sort((a,b)=>(b.likes?.length||0)-(a.likes?.length||0)).slice(0,30);
    const out=[];
    if(shown.length)out.push(E('h3',{},tab==='Reels'?'Reels':'Most liked lately'),E('div',{className:'mg-dgrid'},...shown.map(p=>{
      const b=E('button',{type:'button',ariaLabel:'Open post: '+(p.caption||'no caption').slice(0,60),onclick:()=>onePost(p.id)});
      if(p.image&&isVideo(p.image))b.append(E('video',{src:url(p.image)+'#t=0.1',muted:true,playsInline:true,preload:'metadata'}),E('i',{},'▶'));
      else if(p.image)b.append(E('img',{src:url(p.image),alt:'',loading:'lazy'}));
      else b.append(E('span',{},(p.caption||'').slice(0,80)));
      return b;
    })));
    else if(tab!=='People')out.push(E('p',{className:'note'},tab==='Reels'?'No reels yet. Make the first one.':'No posts yet. Make the first one.'));
    if(tab==='For You'||tab==='People'){
      const [people,follows,blocks]=await Promise.all([get(db.from('profiles').select('id,username').limit(60)),get(db.from('follows').select('followed').eq('follower',me.id)),get(db.from('blocks').select('blocked').eq('blocker',me.id))]);
      const skip=new Set([me.id,...follows.map(x=>x.followed),...blocks.map(x=>x.blocked)]);
      const rows=people.filter(u=>!skip.has(u.id)).slice(0,tab==='People'?30:5).map(u=>{
        const follow=B('Follow',async()=>{const r=await db.from('follows').insert({followed:u.id});if(r.error)return say('Could not follow. Try again.');follow.textContent='Following';follow.disabled=true},'mg-follow');
        return E('div',{className:'mg-person'},B('@'+u.username,()=>profile(u.id),'mg-name'),follow);
      });
      out.push(E('h3',{},'Creators to follow'),...(rows.length?rows:[E('p',{className:'note'},'You follow everyone here. Invite more creators.')]));
    }
    if(mine===turn)body.replaceChildren(...out);
  }catch{if(mine===turn)body.replaceChildren(E('p',{className:'note'},'Discover did not load. Check your connection.'),B('Try again',()=>discover(tab)))}
};
document.addEventListener('click',e=>{if(!e.target.closest?.('.mg-cards .mg-d'))return;e.stopImmediatePropagation();e.preventDefault();discover()},true);
window.mgDiscover=discover;
// Search inside Settings.
const settingsSearch=()=>{
  const bar=app.querySelector(':scope>.bar');
  if(!bar||bar.querySelector('b')?.textContent!=='Settings'||app.querySelector('.mg-sfind'))return;
  const q=E('input',{className:'mg-sfind',placeholder:'Search settings',ariaLabel:'Search settings'});
  const none=E('p',{className:'note',hidden:true},'No setting matches that.');
  q.oninput=()=>{
    const n=q.value.trim().toLowerCase(),groups=[];
    for(const el of app.children){if(el===bar||el===q||el===none)continue;if(el.tagName==='H3')groups.push([el]);else groups.at(-1)?.push(el)}
    let any=false;
    for(const g of groups){
      const words=g.map(el=>[el.textContent,el.placeholder,el.ariaLabel,...[...el.querySelectorAll('input,select,textarea')].map(x=>x.ariaLabel||x.placeholder)].join(' ')).join(' ').toLowerCase();
      const hit=words.includes(n);any=any||hit;g.forEach(el=>el.classList.toggle('mg-nomatch',!hit));
    }
    none.hidden=any;
  };
  bar.after(q,none);
};
// Character count under the post box.
const count=()=>{
  const t=app.querySelector(':scope>textarea[aria-label=Caption]');if(!t)return;
  let c=app.querySelector(':scope>.mg-count');
  if(!c){c=E('small',{className:'mg-count'});t.after(c);t.addEventListener('input',count)}
  const text=t.value.length+' / '+(t.maxLength>0?t.maxLength:1000);if(c.textContent!==text)c.textContent=text;
};
new MutationObserver(()=>setTimeout(()=>{settingsSearch();count()},150)).observe(app,{childList:true});
document.addEventListener('click',()=>setTimeout(count,200));
const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h) #app';
document.head.append(E('style',{},`
${P} .mg-nomatch{display:none!important}
${P}>.mg-sfind{width:100%;box-sizing:border-box;padding:14px 16px;font-size:16px}
${P}>.mg-count{display:block;width:100%;order:1;text-align:right;color:#B0A8D0;font-size:12px}
${P}>.mg-dfind{width:100%;box-sizing:border-box;text-align:left;padding:15px 16px;border-radius:16px;border:1px solid rgba(139,92,255,.6);background:#16102E;color:#B0A8D0}
${P} .mg-dgrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px}
${P} .mg-dgrid button{position:relative;width:100%;aspect-ratio:1;min-height:0;margin:0;padding:0!important;overflow:hidden;border:0;border-radius:12px!important;background:#16102E!important;color:#fff}
${P} .mg-dgrid :is(img,video){width:100%!important;height:100%!important;min-height:0;object-fit:cover;margin:0}
${P} .mg-dgrid span{display:block;padding:8px;font-size:12px;text-align:left}
${P} .mg-dgrid i{position:absolute;right:6px;top:4px;font-style:normal}
${P} .mg-person{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid rgba(139,92,255,.3)}
${P} .mg-person button{width:auto;margin:0;padding:10px 16px!important;border-radius:999px!important}
${P} .mg-person .mg-follow{border:0;background:linear-gradient(135deg,#7B2FFF,#FF2E9A)!important;color:#fff}
`));
})();
