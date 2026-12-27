// MG-CORE more features: video, Reels, Watch, stories, messages, activity, saved, explore.
const VID=/\.(mp4|webm|mov)($|\?)/i;
const SEL='*,profiles!posts_user_id_fkey(username,avatar),likes(user_id),comments(id,body,user_id,profiles!comments_user_id_fkey(username))';
const run=f=>()=>Promise.resolve(f()).catch(e=>say(e.message));
const show=(...n)=>{app.replaceChildren(...n.filter(Boolean));scrollTo(0,0)};
const title=(t,back)=>E('div',{className:'bar'},back?B('←',back,'ic'):null,E('b',{},t));
const vid=(src,o)=>E('video',Object.assign({src,playsInline:true,preload:'metadata'},o||{}));
const names=async ids=>{ids=[...new Set(ids)];if(!ids.length)return{};return Object.fromEntries(ok(await db.from('profiles').select().in('id',ids)).data.map(u=>[u.id,u]))};

document.head.append(E('style',{textContent:`
article>video{width:100%;border-radius:10px;max-height:70vh;background:#000}.grid video{width:100%;aspect-ratio:2/1;object-fit:cover;cursor:pointer}.ring>video{width:100%;height:100%;border-radius:50%;object-fit:cover}
.reels{height:calc(100vh - 90px);height:calc(100dvh - 90px);overflow-y:auto;scroll-snap-type:y mandatory;margin:0 -10px;background:#000}
.reel{height:100%;scroll-snap-align:start;position:relative;color:#fff}.reel video{width:100%;height:100%;object-fit:contain}
.reel .over{position:absolute;left:10px;right:10px;bottom:10px;text-shadow:0 1px 4px #000}.reel button{background:#0008;color:#fff}
.viewer{position:fixed;inset:0;z-index:9;background:#000;color:#fff;display:flex;flex-direction:column;justify-content:center;max-width:430px;margin:auto}.viewer>img,.viewer>video{width:100%;max-height:80vh;object-fit:contain}
.stories{display:flex;gap:10px;overflow-x:auto;padding:6px 0}.stories button{background:none;padding:0;font-size:11px;width:68px;flex:none;overflow:hidden}
.bubble{background:#f1f1f6;border-radius:16px;padding:8px 12px;margin:4px 0;width:fit-content;max-width:80%;white-space:pre-wrap}.bubble.me{margin-left:auto;background:linear-gradient(90deg,#2563eb,#7c3aed);color:#fff}
`}));

new MutationObserver(()=>app.querySelectorAll('img').forEach(i=>{if(!VID.test(i.src))return;const v=vid(i.src,{className:i.className,muted:true,controls:i.parentElement.tagName==='ARTICLE'});v.onclick=i.onclick;i.replaceWith(v)})).observe(app,{childList:true,subtree:true});

async function uploadMedia(file){
  if(!file)throw Error('Choose a file first.');
  if(!file.type.startsWith('video/'))return upload(file);
  const ext={'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'}[file.type];
  if(!ext)throw Error('Use an MP4, MOV or WebM video.');
  if(file.size>52428800)throw Error('Video must be under 50 MB.');
  const path=me.id+'/'+crypto.randomUUID()+'.'+ext;ok(await db.storage.from('photos').upload(path,file));return path;
}

create=function(){
  const file=E('input',{type:'file',accept:'image/*,video/mp4,video/webm,video/quicktime',ariaLabel:'Photo or video'}),text=E('textarea',{placeholder:"What's on your mind? Add #hashtags",maxLength:1000,ariaLabel:'Caption'});
  const extra=postExtras(),send=story=>async()=>{const path=await uploadMedia(file.files[0]);
    const r=await(story?db.from('stories').insert({path}):db.from('posts').insert({image:path,caption:text.value.trim(),...extra.values(),parent:chainOf,fingerprint:await fingerprint(file.files[0])}));
    if(r.error){await db.storage.from('photos').remove([path]);throw r.error}say(story?'Story shared for 24 hours.':'Posted.');chainOf=null;await home()};
  show(title('Create',home),E('p',{className:'note'},'Photo up to 5 MB, video up to 50 MB. Videos show up in Reels and Watch. Only post what you made or have permission to use.'),file,text,extra.node,
    E('div',{className:'two'},B('Share post',send(false),'p'),B('Add to story',send(true))));
};

const oldCard=card;
card=function(p,again){
  const a=oldCard(p,again),share=[...a.querySelectorAll('button')].find(b=>b.textContent==='Share');
  if(share){share.onclick=run(async()=>{const link=location.origin+'/#post-'+p.id;if(navigator.share)await navigator.share({title:'MG-CORE',url:link}).catch(()=>{});else{try{await navigator.clipboard.writeText(link);say('Link copied.')}catch{prompt('Copy this link:',link)}}});
    share.after(B('Save',async()=>{const r=await db.from('saves').insert({post_id:p.id});if(r.error&&r.error.code!=='23505')throw r.error;say('Saved.')}))}
  return a;
};
async function onePost(id){
  const p=ok(await db.from('posts').select(SEL).eq('id',id)).data[0];
  if(!p){say('That post is not available.');return home()}
  show(title('Post',home),card(p,()=>onePost(id)));
}

async function videos(){return(await posts()).filter(p=>VID.test(p.image))}
async function reels(){
  const list=await videos();
  if(!list.length)return show(title('Reels',home),E('p',{},'No videos yet.'),B('Post the first video',create,'p'));
  const seen=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?(pref('autoplay',true)&&e.target.play().catch(()=>{})):e.target.pause()),{threshold:.6});
  const box=E('div',{className:'reels'},...list.map(p=>{const v=privateMedia(vid('',{loop:true,muted:pref('muted',true),controls:!pref('autoplay',true)}),p.image);v.onclick=()=>v.muted=!v.muted;seen.observe(v);
    let liked=p.likes.some(l=>l.user_id===me.id),n=p.likes.length;
    const like=B((liked?'♥ ':'♡ ')+n,async()=>{ok(await(liked?db.from('likes').delete().match({post_id:p.id,user_id:me.id}):db.from('likes').insert({post_id:p.id})));liked=!liked;n+=liked?1:-1;like.textContent=(liked?'♥ ':'♡ ')+n});
    return E('div',{className:'reel'},v,E('div',{className:'over'},E('b',{},'@'+p.profiles.username),E('div',{},p.caption),E('div',{className:'row'},like,B('💬 '+p.comments.length,()=>onePost(p.id)),E('span',{className:'note',style:'color:#fff'},'Tap video for sound'))))}));
  show(box);
}
async function watch(){
  const list=await videos();
  show(title('Watch',home),...(list.length?list.map(p=>card(p,watch)):[E('p',{},'No videos yet.')]));
}

function viewStory(s,who){
  const box=E('div',{className:'viewer'}),media=VID.test(s.path)?privateMedia(vid('',{autoplay:true,controls:true}),s.path):privateMedia(E('img',{alt:'Story'}),s.path);
  box.append(E('div',{className:'row'},E('b',{className:'wide'},'@'+who),B('Close',()=>box.remove())),media);
  if(s.user_id===me.id)box.append(B('Delete story',async()=>{ok(await db.from('stories').delete().eq('id',s.id));await db.storage.from('photos').remove([s.path]);box.remove();await home()}));
  document.body.append(box);
}
async function storyRow(){
  const since=new Date(Date.now()-864e5).toISOString(),list=ok(await db.from('stories').select().gt('created_at',since).order('created_at',{ascending:false}).limit(30)).data,u=await names(list.map(s=>s.user_id));
  const bubble=(label,inner,fn)=>{const b=B('',fn);b.append(E('span',{className:'ring'},inner),label);return b};
  return E('div',{className:'stories'},bubble('Add story',E('span',{},'+'),create),...list.map(s=>bubble(u[s.user_id].username,VID.test(s.path)?E('span',{},icon('play')):privateMedia(E('img',{alt:''}),s.path),()=>viewStory(s,u[s.user_id].username))));
}

async function inbox(){
  const list=ok(await db.from('messages').select().order('created_at',{ascending:false}).limit(200)).data,last=new Map();
  list.forEach(m=>{const o=m.sender===me.id?m.recipient:m.sender;if(!last.has(o))last.set(o,m)});
  const u=await names([...last.keys()]);
  show(title('Messages',home),...(last.size?[...last].map(([o,m])=>E('div',{className:'row'},B('@'+u[o].username,()=>chat(o),'p'),E('span',{className:'note'},m.body.slice(0,40)+' · '+ago(m.created_at)))):[E('p',{},'No messages yet. Open a profile and tap Message.')]));
}
async function chat(other){
  const u=(await names([other]))[other],box=E('div'),input=field('Message @'+u.username);input.maxLength=1000;let count=-1;
  const load=async()=>{const list=ok(await db.from('messages').select().or(`and(sender.eq.${me.id},recipient.eq.${other}),and(sender.eq.${other},recipient.eq.${me.id})`).order('created_at',{ascending:false}).limit(100)).data.reverse();
    if(list.length===count)return;count=list.length;box.replaceChildren(...list.map(m=>E('div',{className:'bubble'+(m.sender===me.id?' me':'')},m.body)));scrollTo(0,document.body.scrollHeight)};
  show(title('@'+u.username,inbox),E('p',{className:'note'},'Messages are private to you two in the app, but not end-to-end encrypted.'),box,input,
    E('div',{className:'two'},B('Send',async()=>{const body=input.value.trim();if(!body)return;ok(await db.from('messages').insert({recipient:other,body}));input.value='';await load()},'p'),
    B('Block',async()=>{if(!confirm('Block this person?'))return;ok(await db.from('blocks').insert({blocked:other}));say('Blocked.');await home()})));
  await load();
  const timer=setInterval(()=>{if(!box.isConnected)return clearInterval(timer);load().catch(()=>{})},4000);
}

async function activity(){
  const mine=ok(await db.from('posts').select('id,likes(user_id,created_at),comments(user_id,body,created_at)').eq('user_id',me.id)).data;
  const f=ok(await db.from('follows').select().eq('followed',me.id)).data;
  const all=f.map(x=>({who:x.follower,at:x.created_at,text:'followed you'}));
  mine.forEach(p=>{p.likes.forEach(l=>all.push({who:l.user_id,at:l.created_at,text:'liked your post',post:p.id}));p.comments.forEach(c=>all.push({who:c.user_id,at:c.created_at,text:'commented: '+c.body.slice(0,60),post:p.id}))});
  const list=all.filter(x=>x.who!==me.id).sort((a,b)=>b.at.localeCompare(a.at)).slice(0,50),u=await names(list.map(x=>x.who));
  show(title('Activity',home),...(list.length?list.map(x=>E('div',{className:'row'},B('@'+u[x.who].username,()=>profile(x.who)),B(x.text+' · '+ago(x.at),()=>x.post?onePost(x.post):profile(x.who),'ic'))):[E('p',{},'Nothing yet.')]));
}
async function saved(){
  const ids=ok(await db.from('saves').select().order('created_at',{ascending:false}).limit(50)).data.map(s=>s.post_id);
  const list=ids.length?ok(await db.from('posts').select(SEL).in('id',ids)).data:[];
  show(title('Saved',home),...(list.length?list.map(p=>{const a=card(p,saved);a.append(B('Remove from saved',async()=>{ok(await db.from('saves').delete().match({user_id:me.id,post_id:p.id}));await saved()}));return a}):[E('p',{},'Tap Save on a post to keep it here.')]));
}

search=async function(){
  const q=field('Search people, words or #hashtags'),people=E('div'),grid=E('div',{className:'grid'});
  const go=async()=>{const v=q.value.trim().toLowerCase(),like='%'+v.replace(/[%_\\]/g,'\\$&')+'%';
    const u=v?ok(await db.from('profiles').select().ilike('username',like.replace('%#','%').replace('%@','%')).limit(20)).data:[];
    let r=db.from('posts').select(SEL).order('created_at',{ascending:false}).limit(48);if(v)r=r.ilike('caption',like);
    const found=ok(await r).data;
    people.replaceChildren(...u.map(x=>E('div',{className:'row'},B('@'+x.username,()=>profile(x.id)))));
    grid.replaceChildren(...found.map(p=>privateMedia(E('img',{alt:p.caption||'Post',onclick:run(()=>onePost(p.id))}),p.image)));
    if(v&&!u.length&&!found.length)people.append(E('p',{},'Nothing found.'))};
  q.onkeydown=e=>{if(e.key==='Enter')run(go)()};
  show(title('Explore',home),q,B('Search',go,'p'),people,grid);await go();
};

const oldProfile=profile;
profile=async function(id,isHome){
  await oldProfile(id,isHome);
  const set=(sel,text,fn)=>app.querySelectorAll(sel).forEach(b=>{if(!text||b.textContent===text)b.onclick=run(fn)});
  set('.two button','Message',id===me.id?inbox:()=>chat(id));
  set('.tabs button','Shorts',reels);set('.tabs button','Reels',reels);set('.tabs button','Watch',watch);
  set('.tools button','Reel',create);
  set('.icons button[aria-label=Reels]','',reels);set('.icons button[aria-label=Videos]','',watch);
  const bar=app.querySelector('.bar');
  if(bar&&isHome){bar.after(E('div',{className:'two'},B('✉ Messages',inbox),B('♡ Activity',activity),B('🔖 Saved',saved)));
    bar.nextSibling.after(await storyRow())}
};

const oldRules=rules;
rules=function(back){oldRules(back);app.append(E('p',{},'We also store your videos, stories, saved posts and messages. Stories stop showing after 24 hours; delete a story to remove its file. Messages are not end-to-end encrypted.'))};

[null,reels,create,search].forEach((f,i)=>{if(f&&nav.children[i])nav.children[i].onclick=run(f)});

const linked=location.hash.match(/^#post-(\d+)$/);
if(linked&&db){const wait=setInterval(()=>{if(me&&app.querySelector('.bar')){clearInterval(wait);history.replaceState(null,'',location.pathname);run(()=>onePost(+linked[1]))()}},300)}

async function chrissy(){
  const box=E('div'),input=field('Message Chrissy');input.maxLength=1500;
  const load=async()=>{const list=ok(await db.from('chrissy_messages').select().order('id',{ascending:false}).limit(40)).data.reverse();
    box.replaceChildren(...list.map(m=>E('div',{className:'bubble'+(m.role==='user'?' me':'')},m.body)));scrollTo(0,document.body.scrollHeight)};
  const send=async()=>{const text=input.value.trim();if(!text)return;box.append(E('div',{className:'bubble me'},text),E('div',{className:'bubble'},'Chrissy is thinking…'));
    try{const s=(await db.auth.getSession()).data.session;
      const r=await fetch('/api/chrissy',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+s.access_token},body:JSON.stringify({message:text})});
      const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||(r.status===404?'Chrissy is not switched on yet.':'Chrissy could not answer. Try again.'));input.value=''}
    finally{await load()}};
  show(title('✦ Chrissy',home),E('p',{className:'note'},'Chrissy is an AI, not a person, and can be wrong. Your chat is saved and sent to an AI provider to get replies. 20 messages a day. She cannot post, message or pay for you.'),box,input,
    E('div',{className:'two'},B('Send',send,'p'),B('Clear chat',async()=>{if(!confirm('Delete your chat with Chrissy?'))return;ok(await db.from('chrissy_messages').delete().eq('user_id',me.id));await load()})));
  await load();
}
const profileBase=profile;
profile=async function(id,isHome){
  await profileBase(id,isHome);
  app.querySelectorAll('.tools button').forEach(b=>{if(b.textContent.includes('with AI')){b.textContent='✦ Ask Chrissy';b.onclick=run(chrissy)}});
  if(isHome){const row=app.querySelector('.stories');if(row)row.before(E('div',{className:'two'},B('✦ Chat with Chrissy',chrissy,'p')))}
};
const rulesBase=rules;
rules=function(back){rulesBase(back);app.append(E('p',{},'Chats with Chrissy, our AI helper, are stored with your account and sent to an AI provider (Anthropic) to create replies. You can clear them.'))};

const SITES=[['tiktok','TikTok','tiktok.com'],['instagram','Instagram','instagram.com'],['facebook','Facebook','facebook.com'],['youtube','YouTube','youtube.com']];
function cleanLink(v,host){
  v=v.trim();if(!v)return'';
  if(!/^https?:\/\//i.test(v))v='https://'+v;
  let u;try{u=new URL(v)}catch{throw Error('That '+host+' link is not valid.')}
  if(!['','www.','m.'].some(p=>u.hostname===p+host)||u.pathname.length<2)throw Error('Paste your own '+host+' profile link.');
  u.protocol='https:';return u.href;
}
const linksBase=profile;
profile=async function(id,isHome){
  await linksBase(id,isHome);
  const box=app.querySelector('.plats'),mine=id===me.id;if(!box)return;
  const u=ok(await db.from('profiles').select().eq('id',id).single()).data;
  const inputs=SITES.map(([k,n,h])=>{const i=field('Your '+n+' link ('+h+'/…)','url');i.value=u[k]||'';return i});
  const form=E('div',{hidden:true},E('p',{className:'note'},'These are links only. MG-CORE is not connected to or endorsed by these companies.'),...inputs,
    B('Save links',async()=>{const c={};SITES.forEach(([k,,h],n)=>c[k]=cleanLink(inputs[n].value,h));ok(await db.from('profiles').update(c).eq('id',me.id));say('Links saved.');await profile(id,isHome)},'p'));
  [...box.children].forEach((cell,n)=>{const k=SITES[n][0],state=cell.lastChild;
    if(u[k]){state.replaceChildren(E('a',{href:u[k],target:'_blank',rel:'noopener noreferrer nofollow'},'Open link'))}
    else if(mine){state.textContent='Add link';cell.style.cursor='pointer';cell.onclick=()=>{form.hidden=false;inputs[n].focus()}}
    else state.textContent='No link'});
  if(mine)box.after(form);
};
const policyBase=rules;
rules=function(back){policyBase(back);app.append(E('p',{},E('a',{href:'/privacy.html',target:'_blank'},'Read the full draft privacy policy and terms')))};
