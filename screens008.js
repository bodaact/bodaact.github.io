// Screens matched to the Founder's example pictures: Home feed, Messages, Reels, Profile. Add-only; nothing is removed.
(()=>{
const P={bell:'M6 10a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0',chat:'M4 5h16v11H9l-5 4z',find:'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',heart:'M12 20S4 15 4 9a4.2 4.2 0 018-2 4.2 4.2 0 018 2c0 6-8 11-8 11z',share:'M13 5l8 7-8 7v-4c-5 0-8 1-10 4 0-7 4-10 10-10z',gift:'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 2 5 5 8 7M12 7c3-5 7-2 4 0',dots:'M5 12h.01M12 12h.01M19 12h.01',pen:'M5 19l1-4L16 5l3 3L9 18zM4 21h16',save:'M6 4h12v17l-6-4-6 4z'};
const ico=n=>{const s=E('span',{className:'s8i'});s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>';return s};
const btn=(n,label,fn,cls)=>{const b=B('',run(fn),cls||'s8ic');b.append(ico(n));b.setAttribute('aria-label',label);return b};
const logo=()=>E('span',{className:'s8logo'},E('img',{src:'mg-mark.png',alt:'MG',style:'height:30px;width:auto;vertical-align:middle'}));
const face=(u,cls)=>E('span',{className:'s8av '+(cls||'')},u?.avatar?E('img',{src:url(u.avatar),alt:''}):E('span',{},(u?.username||'?')[0].toUpperCase()));
const liveList=async()=>{try{const{data}=await db.functions.invoke('live',{body:{action:'list'}});return data?.rooms||[]}catch{return[]}};
const openLive=async()=>{await profile(me.id);[...app.querySelectorAll('.hi button')].find(b=>b.lastChild?.textContent==='Live')?.click()};

// ---- Home: logo, search and alerts, tabs, stories, feed, AI bar. The other controls sit behind "More".
function feedCard(a){
  if(a.dataset.s8)return;a.dataset.s8='1';
  const head=a.querySelector('.head'),media=a.querySelector(':scope>img,:scope>video'),cap=a.querySelector(':scope>p.bio'),actions=a.querySelector(':scope>.row');
  if(!actions||!head)return;
  actions.classList.add('s8act');if(media){a.prepend(media);media.after(head)}if(cap)head.after(cap,actions);a.classList.add('mg-card');
  const extra=[...a.children].filter(c=>c!==head&&c!==media&&c!==cap&&c!==actions),box=E('div',{hidden:true},...extra);a.append(box);
  const like=[...actions.children].find(b=>/^[♥♡] /.test(b.textContent));
  if(like){like.classList.toggle('s8liked',like.textContent.startsWith('♥'));like.setAttribute('aria-label','Like')}
  const n=box.querySelectorAll(':scope>.row').length,talk=B('💬 '+n,()=>{box.hidden=!box.hidden});talk.setAttribute('aria-label','Comments');(like||actions.firstChild).after(talk);
}
function homeScreen(){
  const stories=app.querySelector('.stories'),ring=app.querySelector('.ring.big'),isHome=!!(stories&&ring);
  app.classList.toggle('s8home',isHome);if(!isHome)return;
  if(!app.querySelector('.s8top'))app.prepend(E('div',{className:'s8top'},logo(),E('span',{className:'s8grow'}),btn('find','Search',()=>search()),btn('chat','Messages',()=>inbox()),btn('bell','Activity',()=>activity())));
  const tabs=app.querySelector('.tabs');if(tabs&&tabs.previousElementSibling!==app.querySelector('.s8top'))app.querySelector('.s8top').after(tabs);
  if(tabs&&tabs.nextElementSibling!==stories)tabs.after(stories);
  if(!stories.querySelector('.s8more')){const b=B('',()=>{app.classList.toggle('s8open')},'s8more');b.append(E('span',{className:'ring'},E('span',{},'⋯')),'More');stories.append(b)}
  for(const c of app.children){
    const extra=c.matches('.mg-dock')||(c.matches('.two')&&/Text post|Trending/.test(c.textContent));
    const keep=c.matches('.s8top,.tabs,.stories,.tools')||!!c.querySelector(':scope>article')||/^(No posts yet|Follow creators)/.test(c.textContent);
    c.classList.toggle('s8extra',extra);c.classList.toggle('s8off',!keep&&!extra);
  }
  app.querySelectorAll('article').forEach(feedCard);
  const add=stories.querySelector('button:not(.mg-on):not(.s8more)');
  if(add&&!add.dataset.me&&add.textContent.includes('Add story')){add.dataset.me='1';names([me.id]).then(u=>{const x=u[me.id],ring=add.querySelector('.ring');if(!x||!ring)return;ring.replaceChildren(x.avatar?E('img',{src:url(x.avatar),alt:''}):E('span',{className:'s8letter'},(x.name||x.username||'?').trim()[0].toUpperCase()),E('i',{className:'plus'},'+'))}).catch(()=>{})}
  const ai=app.querySelector('.tools');if(ai&&app.lastElementChild!==ai){const b=[...ai.querySelectorAll('button')].find(x=>/Chrissy|with AI/.test(x.textContent));if(b){b.textContent='✨ Create something with AI';b.className='mg-btn-primary'}app.append(ai)}
  if(tabs)tabs.querySelectorAll('button').forEach(b=>{b.classList.add('mg-chip');b.classList.toggle('on',b.classList.contains('p'))});
}

// ---- Messages
inbox=async function(){
  const list=ok(await db.from('messages').select().order('created_at',{ascending:false}).limit(200)).data,last=new Map();
  list.forEach(m=>{const o=m.sender===me.id?m.recipient:m.sender;if(!last.has(o))last.set(o,m)});
  const u=await names([...last.keys()]),rows=E('div',{className:'s8list'});
  const row=(av,name,text,when,fn,cls)=>{const b=B('',run(fn),'s8row '+(cls||''));b.append(av,E('span',{className:'s8mid'},E('b',{},name),E('small',{},text)),E('span',{className:'s8when'},when||''));return b};
  const q=field('Search messages…');q.className='s8q';q.oninput=()=>{const v=q.value.trim().toLowerCase();rows.querySelectorAll('.s8row').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(v))};
  const big=(icon,name,sub,fn)=>{const b=B('',run(fn),'s8card');b.append(E('span',{className:'s8tile'},ico(icon)),E('b',{},name),E('small',{},sub));return b};
  rows.append(E('div',{className:'s8pin'},'📌 Pinned'),row(E('span',{className:'s8av s8ring'},E('img',{src:window.mgChrissyArt('avatar'),className:'c8av',alt:'Chrissy AI'})),'Chat with Chrissy','Your MG-CORE assistant','',()=>chrissy()),
    ...[...last].map(([o,m])=>row(face(u[o]),u[o]?.username||'member',(m.sender===me.id?'You: ':'')+m.body.slice(0,60),ago(m.created_at),()=>chat(o))),
    ...(last.size?[]:[E('p',{className:'note'},'No messages yet. Tap the pencil to find someone.')]));
  show(E('div',{className:'bar s8head'},btn('cam','Home',()=>home(),'s8logobtn'),E('b',{},'Messages'),btn('pen','New message',()=>search())),q,
    E('div',{className:'s8two'},big('heart','Activity','Likes, comments and follows',()=>activity()),big('save','Saved','Your saved posts and reels',()=>saved())),rows);
  app.querySelector('.s8logobtn').replaceChildren(logo());
  for(const r of await liveList()){if(!rows.isConnected)return;const x=row(face({username:r.username},'s8ring'),r.username,'🔴 is live now: '+r.title,'',openLive,'s8islive');x.querySelector('.s8when').append(E('b',{className:'mg-red'},'LIVE'));rows.children[1].after(x)}
};

// ---- Reels
const MONEY='Gifts';
function giftSheet(){
  document.querySelector('.s8sheet')?.remove();
  const s=E('div',{className:'s8sheet',role:'dialog'},E('b',{},MONEY),E('p',{},'Gifts are not open yet. MG-CORE cannot take payments, so nothing can be bought or charged.'),B('Close',()=>s.remove(),'p'));document.body.append(s);
}
const share8=async p=>{const link=location.origin+'/#post-'+p.id;if(navigator.share)await navigator.share({title:'MG-CORE',url:link}).catch(()=>{});else{try{await navigator.clipboard.writeText(link);say('Link copied.')}catch{prompt('Copy this link:',link)}}};
let reelTab='For You';
reels=async function(){
  const follows=ok(await db.from('follows').select('followed').eq('follower',me.id)).data.map(x=>x.followed);
  let list=await videos();if(reelTab==='Following')list=list.filter(p=>follows.includes(p.user_id));
  const tab=t=>B(t,run(async()=>{reelTab=t;await reels()}),reelTab===t?'s8t on':'s8t');
  const top=E('div',{className:'s8reeltop'},btn('cam','Camera',()=>camera()),E('span',{className:'s8grow'}),tab('Following'),tab('For You'),E('span',{className:'s8grow'}),btn('find','Search',()=>search()));
  const seen=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?(pref('autoplay',true)&&e.target.play().catch(()=>{})):e.target.pause()),{threshold:.6});
  const box=E('div',{className:'reels'},...list.map(p=>{
    const v=vid(url(p.image),{loop:true,muted:pref('muted',true),controls:!pref('autoplay',true)});v.onclick=()=>v.muted=!v.muted;seen.observe(v);
    const bar=E('i');v.ontimeupdate=()=>bar.style.width=(100*v.currentTime/(v.duration||1))+'%';
    let liked=p.likes.some(l=>l.user_id===me.id),n=p.likes.length,following=follows.includes(p.user_id);
    const count=E('small',{},String(n)),like=btn('heart','Like',async()=>{ok(await(liked?db.from('likes').delete().match({post_id:p.id,user_id:me.id}):db.from('likes').insert({post_id:p.id})));liked=!liked;n+=liked?1:-1;count.textContent=n;like.classList.toggle('s8liked',liked)});
    like.classList.toggle('s8liked',liked);like.append(count);
    const talk=btn('chat','Comments',()=>onePost(p.id));talk.append(E('small',{},String(p.comments.length)));
    const send=btn('share','Share',()=>share8(p));send.append(E('small',{},'Share'));
    const gift=btn('gift','Gift',giftSheet);
    const more=btn('dots','More',async()=>{await onePost(p.id)});
    const who=B('',run(()=>profile(p.user_id)),'s8who');who.append(face(p.profiles),E('b',{},p.profiles.username));
    const follow=p.user_id===me.id?null:B(following?'Following':'Follow',run(async()=>{ok(await(following?db.from('follows').delete().match({follower:me.id,followed:p.user_id}):db.from('follows').insert({followed:p.user_id})));following=!following;follow.textContent=following?'Following':'Follow'}),'p s8follow');
    const av=B('',run(()=>profile(p.user_id)),'s8ic');av.append(face(p.profiles,'s8ring'));av.setAttribute('aria-label','Profile of '+p.profiles.username);
    return E('div',{className:'reel'},v,E('div',{className:'s8rail'},av,like,talk,gift,send,p.user_id===me.id?null:(()=>{const r=B('',()=>mgRecreate(p),'s8ic mg-re');r.append(E('span',{style:'font-size:30px;line-height:1'},'\u21BB'),E('small',{},'Re-create'));r.setAttribute('aria-label','Re-create this');return r})(),more),E('div',{className:'s8info'},E('div',{},who,follow),E('p',{},p.caption)),E('div',{className:'s8prog'},bar));
  }));
  show(list.length?box:E('div',{className:'reels s8empty'},E('p',{},reelTab==='Following'?'Follow creators to see their videos here.':'No videos yet.'),B('Post a video',run(()=>create()),'p')),top);
};
nav.children[1].onclick=run(()=>reels());

// ---- Profile: follower faces (real follows only) and a red LIVE badge on the photo while that person is live.
const before=profile;
profile=async function(id,isHome){
  app.classList.remove('s8open');await before(id,isHome);homeScreen();
  if(isHome)return;
  const people=async(col,other,label)=>{const ids=ok(await db.from('follows').select().eq(col,id)).data.map(f=>f[other]),u2=await names(ids);
    show(title(label,()=>profile(id)),...(ids.length?ids.map(i=>E('div',{className:'row'},B('@'+(u2[i]?.username||'member'),run(()=>profile(i)),'p'))):[E('p',{},'No one yet.')]))};
  const cells=app.querySelectorAll('.stats>div');
  [()=>app.querySelector('.grid')?.scrollIntoView({behavior:'smooth'}),()=>people('followed','follower','Followers'),()=>people('follower','followed','Following')].forEach((f,i)=>{const c=cells[i];if(!c)return;c.setAttribute('role','button');c.tabIndex=0;c.onclick=run(f)});
  const plats=app.querySelector('.plats');if(plats){plats.classList.add('mg-card');if(!plats.previousElementSibling?.classList.contains('s8plh'))plats.before(E('b',{className:'s8plh'},'Your platform links'))}
  const u=ok(await db.from('profiles').select().eq('id',id).single()).data;
  const who=ok(await db.from('follows').select().eq('followed',id)).data.map(f=>f.follower).slice(0,30),who3=await names(who.slice(0,3)),three=Object.values(who3),two=app.querySelector('.two:has(.inv)');
  if(two&&three.length&&!app.querySelector('.s8by'))two.after(E('div',{className:'s8by'},...three.map(x=>face(x)),E('span',{},'Followed by '+three.slice(0,2).map(x=>x.username).join(', ')+(who.length>2?' and '+(who.length-2)+' more':''))));
  if((await liveList()).some(r=>r.username===u.username)){const ring=app.querySelector('.ring.big');if(ring&&!ring.querySelector('.mg-red'))ring.append(E('b',{className:'mg-red s8onpic'},'LIVE'))}
};
// Your photo on the Profile tab.
let navFor;
async function navPhoto(){
  if(!me||navFor===me.id)return;navFor=me.id;
  const u=(await names([me.id]))[me.id];if(!u?.avatar)return;
  nav.children[4].querySelector('svg')?.replaceWith(E('img',{src:url(u.avatar),alt:'',className:'s8navpic'}));
}
function mark(){
  const t=app.querySelector('.bar b')?.textContent,at=app.querySelector('.reels')?1:app.classList.contains('s8home')?0:app.querySelector('.ring.big')?4:t==='Create'?2:t==='Explore'?3:-1;
  [...nav.children].forEach((b,i)=>b.classList.toggle('s8on',i===at));
}
// Live: video edge to edge, host pill, viewers, rail and comment bar (008's layout).
let room8=null;const wrapped=window.mgRoom;
window.mgRoom=o=>{room8={r:o.r,host:o.host,id:o.hostId,began:0,who:null};return wrapped?.(o)};
const hms=s=>[s/3600,s/60%60,s%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
const find=t=>[...app.querySelectorAll('button')].find(b=>t.test(b.textContent)&&!b.closest('.s8rail,.s8host'));
function liveScreen(){
  const on=!!app.querySelector('.lv-chat');app.classList.toggle('s8live',on);if(!on||!room8||app.querySelector('.s8host'))return;
  const send=find(/^Send$/),row=send?.parentElement,input=row?.previousElementSibling,heart=find(/^❤️$/),end=find(/^(End Live|Leave)$/);if(!row||!input||!end)return;
  const video=app.querySelector('.cam');if(!room8.host&&video)video.before(E('div',{className:'mg-media s8wait'},poster()));
  const name=E('span',{className:'s8name'},'…'),timer=E('span',{className:'mg-live-meta'},E('span',{className:'mg-live-tag'},'LIVE'),E('span',{className:'s8time'},'00:00:00'));
  const pill=E('div',{className:'mg-hostpill'},face(null),E('span',{},name,E('br'),timer)),eyes=E('span',{className:'mg-viewers'},'👁 ',E('span',{className:'s8eyes'},'0'));
  const close=B('✕',()=>end.click(),'s8x');close.setAttribute('aria-label',end.textContent);
  app.append(E('div',{className:'s8host'},pill,E('span',{className:'s8grow'}),eyes,close));
  names([room8.id]).then(u=>{const x=u[room8.id];name.textContent=x?.username||'member';pill.firstChild.replaceWith(face(x))}).catch(()=>{});
  const item=(label,icon,fn,text,cls)=>{const x=B('',run(fn),cls||'');x.setAttribute('aria-label',label);x.append(E('span',{className:'ic'},icon),text||'');return x};
  app.append(E('div',{className:'mg-rail s8rail'},item('Send a heart','❤️',()=>heart?.click()),item('Gift','🎁',giftSheet,'','mg-gift-btn'),item('Share MG-CORE','↗',()=>share(),'Share')));
  input.classList.add('mg-comment-input');input.placeholder='Add comment...';send.textContent='➤';send.setAttribute('aria-label','Send comment');send.classList.remove('p');
  const bottom=E('div',{className:'s8bottom'},input,send);row.before(bottom);if(heart)heart.hidden=true;end.classList.add('s8end');row.classList.add('s8endrow');
  // Everything about effects lives in one sheet, so nothing sits over the face.
  const banner=app.querySelector('.rm-say'),room=banner?.parentElement,other=find(/Mirror|Sound/),sheet=E('div',{className:'s8fx',hidden:true});
  sheet.append(E('div',{className:'s8fxhead'},E('b',{},'Effects'),B('Done',()=>{sheet.hidden=true})));
  if(room&&room!==app){app.querySelector('.lv-chat').before(banner);sheet.append(room)}
  if(other)sheet.append(other);
  if(sheet.children.length>1){const open=B('✨ Effects',()=>{sheet.hidden=!sheet.hidden},'s8fxbtn');bottom.prepend(open);app.append(sheet)}
}
setInterval(()=>{
  const t=app.querySelector('.s8time');if(!t||!room8)return;
  const joined=room8.host?0:room8.r.remoteParticipants.get?.(room8.id)?.joinedAt?.getTime();if(!room8.began)room8.began=Date.now();
  t.textContent=hms(Math.max(0,Math.floor((Date.now()-(joined||room8.began))/1000)));
  app.querySelector('.s8eyes').textContent=String(room8.host?room8.r.remoteParticipants.size:Math.max(1,room8.r.remoteParticipants.size));
},500);

// Camera: tools down the right side, POST STORY REEL above the record button, gallery and flip beside it.
function cameraScreen(){
  const st=app.querySelector('.studio'),tools=st?.querySelector('.cs-tools'),row=st?.querySelector('.cs-row'),foot=st?.querySelector('.cs-foot');
  if(!tools||!row||!foot||st.dataset.s8)return;st.dataset.s8='1';
  const modes=foot.querySelector(':scope>div'),upload=foot.querySelector('[aria-label="Upload from your phone"]'),flip=foot.querySelector('[aria-label="Flip camera"]');
  modes.className='s8modes';st.querySelector('.stage').append(modes);upload.classList.add('s8gal');flip.classList.add('s8flip');row.append(upload,flip);foot.hidden=true;
  const sheet=st.querySelector('.cs-sheet'),effects=tools.querySelector('[aria-label=Effects]');
  const tool=(label,icon,fn)=>{const x=B('',run(fn),'cs-tool');x.setAttribute('aria-label',label);x.append(E('span',{},icon),E('small',{},label));return x};
  effects.after(tool('Worlds','🌌',()=>{if(sheet.hidden||sheet.querySelector('.cs-head b').textContent!=='Effects')effects.click();setTimeout(()=>(sheet.querySelector('[aria-label=Worlds]')||sheet.querySelector('button[aria-label="World effect"]'))?.scrollIntoView({block:'center'}),50)}),
    tool('Portal','🚪',()=>{const d=sheet.querySelector('button[aria-label="Portal Door effect"]');if(!d)return say('Portal Door is not available on this device.');d.click();say(d.classList.contains('on')?'Portal Door on.':'Portal Door off.')}));
}

const shrink=async f=>{
  let bmp;try{bmp=await createImageBitmap(f)}catch{throw Error('That photo could not be opened. Try a JPG or a screenshot of it.')}
  const k=Math.min(1,1080/Math.max(bmp.width,bmp.height)),c=E('canvas',{width:Math.round(bmp.width*k),height:Math.round(bmp.height*k)});c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const blob=await new Promise(done=>c.toBlob(done,'image/jpeg',.9));if(!blob)throw Error('That photo could not be saved. Try another one.');return new File([blob],'photo.jpg',{type:'image/jpeg'});
};
// Edit profile: back, title, Save; photo; labelled fields.
function editScreen(){
  const bar=app.querySelector('.bar');if(bar?.querySelector('b')?.textContent!=='Edit profile'||bar.querySelector('.s8save'))return;
  const save=find(/^Save profile$/),name=app.querySelector('input[aria-label=Name]'),bio=app.querySelector('textarea[aria-label=Bio]'),file=app.querySelector('input[aria-label="Profile photo"]');
  if(!save||!name||!bio||!file)return;
  bar.append(B('Save',()=>save.click(),'s8save'));
  const pic=E('div',{className:'mg-avatar'},face(null,'s8big')),change=B('Change profile photo',()=>file.click(),'s8link');
  file.hidden=true;file.onchange=run(async()=>{const f=file.files[0];if(!f)return;say('Saving your photo…');
    const path=await upload(await shrink(f));ok(await db.from('profiles').update({avatar:path}).eq('id',me.id));
    file.value='';pic.firstChild.replaceWith(face({avatar:path},'s8big'));navFor=null;await navPhoto();say('Profile photo saved.')});
  const user=E('input',{readOnly:true,ariaLabel:'Username'});
  names([me.id]).then(u=>{const x=u[me.id];user.value=x?.username||'';pic.firstChild.replaceWith(face(x,'s8big'))}).catch(()=>{});
  const label=(t,el)=>{const l=E('label',{className:'s8label'},E('b',{},t));el.before(l);l.append(el)};
  name.parentElement.prepend(E('div',{className:'s8photo'},pic,change));label('Name',name);
  bio.before(E('label',{className:'s8label'},E('b',{},'Username'),user));label('Bio',bio);
}
// 008's artwork wherever there is no photo or video yet, or one fails to load. Real media is never covered.
const mark8=(text,sub)=>E('span',{className:'mg-watermark'},E('span',{},text,sub?E('small',{},sub):''));
const poster=()=>mark8('MG','DREAM IT · CREATE IT · SHARE IT');
function placeholders(){
  const ring=app.querySelector('.ring.big>span'),who=app.querySelector('.bar b')?.textContent;
  if(ring&&ring.querySelector('svg')&&who)ring.replaceWith(E('span',{className:'s8letter'},who.trim()[0].toUpperCase()));
  app.querySelectorAll('article .head>span:not(.s8letter)').forEach(x=>{x.className='s8letter';x.textContent=(x.parentElement.querySelector('button')?.textContent||'?')[0].toUpperCase()});
  app.querySelectorAll('.reels.s8empty:not(.mg-media)').forEach(x=>{x.classList.add('mg-media');x.prepend(poster())});
}
const broken=e=>{const m=e.target;if(!m.matches?.('#app img,#app video'))return;
  const box=E('div',{className:'mg-media s8gone'},poster());box.onclick=m.onclick;
  if(m.closest('.ring,.s8av,.head')){box.classList.add('s8round');box.replaceChildren(mark8('MG'))}
  m.replaceWith(box)};
app.addEventListener('error',broken,true);
new MutationObserver(()=>{homeScreen();liveScreen();cameraScreen();editScreen();placeholders();document.body.classList.toggle('s8reel',!!app.querySelector('.reels'));mark();navPhoto().catch(()=>{});if(!app.querySelector('.reels,.lv-chat'))document.querySelector('.s8sheet')?.remove()}).observe(app,{childList:true,subtree:true});homeScreen();

const css=`
.s8i svg{display:block;width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
button.s8ic,body.dark button.s8ic:not(.p),.s8logobtn,body.dark button.s8logobtn:not(.p){background:none;border:0;padding:4px;min-height:0;display:flex;flex-direction:column;align-items:center}
.s8grow{flex:1}
.s8logo{display:inline-flex;flex-direction:column;align-items:center;line-height:1}.s8logo i{font-style:normal;font-size:13px;color:#d946ef;margin-bottom:-4px}.s8logo b{font-size:30px;font-weight:900;font-style:italic;letter-spacing:-.08em;padding-right:5px;background:var(--light);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px #d946ef88)}.s8logo small{font-size:9px;font-weight:800;letter-spacing:.04em;color:#c084fc}
.s8top{display:flex;align-items:center;gap:8px;padding:8px 0 4px}
.s8home>.s8off,.s8home:not(.s8open)>.s8extra{display:none!important}
.s8home .tabs{justify-content:flex-start;margin:4px -14px 8px;padding:0 10px;scrollbar-width:none}.s8home .tabs button{font-size:14px}body.dark .s8home .tabs button:not(.p){background:none;color:var(--muted)}
.s8home .stories{display:flex;gap:10px;overflow-x:auto;margin:0 -14px 6px;padding:2px 14px 10px;border-bottom:1px solid #8b5cf633}
.s8home article{padding:0;overflow:hidden;margin:12px -6px}.s8home article .head{padding:12px}.s8home article>img,.s8home article>video{border-radius:0;width:100%;display:block}.s8home article>p.bio{margin:0;padding:0 14px 14px}.s8home article>div[hidden]+*{margin:0}.s8home article>div:last-child{padding:0 12px 8px}
.s8act{padding:6px 10px;margin:0;gap:4px;flex-wrap:nowrap}.s8act button,body.dark .s8act button:not(.p){background:none;border:0;padding:6px 8px;font-size:13px}.s8act .s8liked,body.dark .s8act button.s8liked:not(.p){color:#fb4d8a}
.s8home .tools{margin:10px 0}.s8home .tools input,.s8home .tools button:last-child{display:none}.s8home .tools button{flex:1;border:1px solid #d946ef;box-shadow:0 0 18px #d946ef44;border-radius:18px;padding:13px}
.s8head{gap:12px}.s8head b{flex:1;font-size:28px}.s8q{border-radius:18px}
.s8two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 12px}.s8card{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px;border-radius:22px;text-align:left}.s8card small{font-weight:500;opacity:.7}body.dark button.s8card:not(.p){background:linear-gradient(160deg,#2a1650,#151027 70%);border:1px solid #8b5cf666}
.s8tile{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:var(--light);color:#fff;box-shadow:0 0 18px #d946ef66;margin-bottom:8px}
.s8list{border:1px solid #8b5cf655;border-radius:24px;padding:10px}.s8pin{display:inline-block;background:#8b5cf633;border-radius:10px;padding:4px 10px;font-size:13px;margin-bottom:4px}
.s8row,body.dark button.s8row:not(.p){display:flex;width:100%;align-items:center;gap:12px;background:none;border:0;border-bottom:1px solid #8b5cf622;border-radius:0;padding:10px 0;text-align:left}.s8row[hidden]{display:none}.s8mid{flex:1;min-width:0;display:flex;flex-direction:column}.s8mid small{font-weight:400;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.s8when{font-size:12px;font-weight:500;opacity:.8}
.s8av{display:inline-grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;overflow:hidden;background:#3b2466;color:#fff;font-weight:800}.s8av img{width:100%;height:100%;object-fit:cover}.s8ring{border:2px solid #d946ef;box-shadow:0 0 12px #d946ef66}
.reels .reel{position:relative}
.s8reeltop{position:fixed;top:calc(6px + env(safe-area-inset-top));left:0;right:0;max-width:430px;margin:auto;padding:0 12px;display:flex;align-items:center;gap:14px;z-index:6;color:#fff;text-shadow:0 1px 6px #000}.s8reeltop button.s8ic{color:#fff}
.s8t,body.dark button.s8t:not(.p){background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:#ffffffaa;font-size:17px;padding:4px 0;min-height:0}.s8t.on,body.dark button.s8t.on:not(.p){color:#fff;border-bottom-color:#fff}
.mg-fxbar{top:calc(54px + env(safe-area-inset-top))}
.s8rail{position:absolute;right:8px;bottom:120px;display:flex;flex-direction:column;align-items:center;gap:14px;z-index:4}.s8rail button.s8ic,body.dark .s8rail button.s8ic:not(.p){color:#fff;filter:drop-shadow(0 1px 4px #000a)}.s8rail .s8i svg{width:32px;height:32px}.s8rail small{font-size:12px;font-weight:700}.s8rail .s8liked svg{fill:#fb2d65;stroke:#fb2d65}
.s8price{background:#2b0f4ad9;border:1px solid #d946ef99;border-radius:999px;padding:2px 7px;white-space:nowrap}
.s8info{position:absolute;left:12px;right:76px;bottom:104px;color:#fff;z-index:3;text-shadow:0 1px 6px #000}.s8info>div{display:flex;align-items:center;gap:10px}.s8info p{margin:6px 0 0}.s8who,body.dark button.s8who:not(.p){display:flex;align-items:center;gap:8px;background:none;border:0;color:#fff;padding:0}.s8who .s8av{width:36px;height:36px}.s8follow{border-radius:999px;min-height:0;padding:6px 16px}
.s8prog{position:absolute;left:12px;right:12px;bottom:92px;height:3px;background:#ffffff33;z-index:3}.s8prog i{display:block;height:100%;width:0;background:var(--light)}
.s8empty{display:grid;place-content:center;text-align:center;min-height:60vh}
.s8sheet{position:fixed;left:10px;right:10px;bottom:100px;max-width:400px;margin:auto;z-index:60;background:#17112d;color:#fff;border:1px solid #d946ef88;border-radius:24px;padding:18px;box-shadow:0 0 40px #0009}.s8sheet button{width:100%}
.s8by{display:flex;align-items:center;margin:8px 0;font-size:13px}.s8by .s8av{width:28px;height:28px;margin-right:-8px;border:2px solid var(--ink)}.s8by>span:last-child{margin-left:16px}
.s8onpic{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%)}
.stats>div+div{border-left:1px solid #8b5cf633}.stats>div{flex:1}
.plats{gap:6px}.plats>div{text-align:center;border:1px solid #8b5cf655;border-radius:14px;padding:8px 2px}.plats i{display:grid!important;width:34px!important;height:34px!important;border-radius:10px!important;margin:0 auto 4px!important;font-size:18px}.plats b{display:block;font-size:11px}
.grid{grid-template-columns:repeat(3,1fr)}.grid img,.grid video{aspect-ratio:1!important;border-radius:8px}
.s8navpic{display:block;width:24px;height:24px;margin:auto;border-radius:50%;object-fit:cover}
nav button.s8on{color:#d946ef}nav button.s8on::after{content:'';display:block;width:5px;height:5px;border-radius:50%;background:#d946ef;margin:1px auto -6px}

.s8word{font-size:24px;font-weight:900}.s8word span{color:var(--mg-purple)}
.s8home .tabs{gap:8px}.s8home .tabs button.mg-chip,body.dark .s8home .tabs button.mg-chip:not(.p){background:var(--mg-card-dark);color:#fff;border:1px solid var(--mg-line-dark);font-size:14px;padding:8px 14px}.s8home .tabs button.mg-chip.on{background:var(--mg-grad);border:0;box-shadow:var(--mg-glow)}
body:not(.dark) .s8home .tabs button.mg-chip:not(.on){background:#fff;color:var(--mg-text);border-color:var(--mg-line)}
.s8home article.mg-card{padding:0;margin:10px 2px;border-radius:var(--mg-radius)}body.dark .mg-card{background:var(--mg-card-dark);border-color:var(--mg-line-dark);color:#fff}
.s8home article>img,.s8home article>video{aspect-ratio:4/5;object-fit:cover}.s8home .s8act{gap:12px}.s8home article>p.bio{padding:0 14px 4px}
.s8home .tools{display:block}
.ring{background:var(--mg-grad-soft)}.hi .ring,.stories .ring{width:68px;height:68px;padding:2.5px}.ring.big{width:88px;height:88px}
.hi .ring>span,.hi .ring>img,.stories .ring>span,.stories .ring>img{border-width:2.5px}
.mg-red{white-space:nowrap;background:var(--mg-red);font-weight:900;border:2px solid #fff;letter-spacing:.5px}
.two>button,.mg-btn-primary,.p{border-radius:14px;min-height:44px}.tabs button.p{min-height:0;border-radius:999px}
.stats b{font-size:18px;font-weight:800}.stats div{color:var(--muted);font-size:13px}.stats b{color:var(--text)}body:not(.dark) .stats b{color:var(--mg-text)}.stats>[role=button]{cursor:pointer;min-height:44px}
.s8plh{display:block;margin:12px 0 4px}.plats.mg-card{padding:10px;box-shadow:var(--mg-shadow)}
.grid{gap:3px}.grid img,.grid video{aspect-ratio:3/4!important;border-radius:0}
nav button{font-size:12px;font-weight:600;color:var(--mg-muted)}body.dark nav button:not(.p){color:var(--muted)}nav button.s8on,body.dark nav button.s8on:not(.p){color:var(--mg-magenta)}
nav button:nth-child(3) svg{width:58px;height:58px;margin-top:-26px;padding:14px;background:var(--mg-grad);box-shadow:var(--mg-glow)}
.studio .shutter{width:76px;height:76px;border:5px solid #fff;background:var(--mg-grad);background-clip:content-box;padding:4px}.studio .shutter.rec{background:var(--mg-red);background-clip:content-box;padding:14px}
#msg{z-index:70}
#app.s8live{position:fixed;inset:0;max-width:430px;margin:auto;z-index:550;zoom:1!important;background:#000;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;padding:0 14px calc(12px + env(safe-area-inset-bottom));isolation:isolate;text-shadow:0 1px 5px #000}
.s8live>video.cam,.s8live>canvas.cam{position:absolute;inset:0;width:100%;height:100%;max-height:none;object-fit:cover;border-radius:0;z-index:-2;margin:0}
.s8live::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.5),transparent 26%,transparent 55%,rgba(0,0,0,.7))}
.s8live>.bar{position:absolute;top:env(safe-area-inset-top);left:14px;right:14px;color:#fff}.s8live>.bar button{color:#fff;background:none!important}
.s8live>b{position:absolute;top:calc(56px + env(safe-area-inset-top));left:14px;background:rgba(0,0,0,.45);border-radius:999px;padding:7px 11px;font-size:13px}
.s8live>div:has(>.mg-timer){position:absolute;top:calc(58px + env(safe-area-inset-top));right:14px}
.s8live .lv-chat{font-size:14.5px;max-height:24vh}.s8live>input{background:rgba(0,0,0,.42)!important;border:1px solid #ffffff59!important;color:#fff;border-radius:999px;margin:0;flex:none}
.s8live>.two{margin:0;flex-wrap:wrap}.s8live>.two>button:not(.p){background:rgba(0,0,0,.5)!important;color:#fff!important;min-width:44px}.s8live>.two>.s8gift{flex:none;background:var(--mg-grad)!important;box-shadow:var(--mg-glow)}
.s8sheet{background:rgba(18,18,28,.97);border-radius:26px}

body.s8reel{padding-left:0;padding-right:0;padding-bottom:0}
.reels{height:100vh;height:100dvh;margin:0}.reels .reel video{object-fit:cover}.reels .reel::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.42),transparent 26%,transparent 62%,rgba(0,0,0,.62))}
#app.s8live>.bar,#app.s8live>b,#app.s8live>div:has(>.mg-timer){display:none}
.s8host{position:absolute;top:calc(14px + env(safe-area-inset-top));left:14px;right:14px;display:flex;align-items:center;gap:8px}.s8host .s8av{width:38px;height:38px;border:2px solid var(--mg-pink)}.s8name{font-weight:800;font-size:15px}.s8time{font-variant-numeric:tabular-nums}
.s8live button.s8x,body.dark .s8live button.s8x:not(.p){width:44px;height:44px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;padding:0;font-size:17px}
.s8live>.mg-rail{right:12px;top:calc(90px + env(safe-area-inset-top));bottom:auto;left:auto;gap:14px}.s8live>.mg-rail button,body.dark .s8live>.mg-rail button:not(.p){background:none;border:0;color:#fff;padding:0;font-size:12px}
.s8bottom{display:flex;gap:10px;align-items:center}.s8bottom input{flex:1;margin:0;color:#fff}.s8live .s8bottom button,body.dark .s8live .s8bottom button:not(.p){background:none;border:0;color:#fff;font-size:23px;min-width:44px}
.studio .cs-tools{left:auto;right:8px;top:70px;bottom:215px;justify-content:flex-start;gap:8px;scrollbar-width:none}.studio button.cs-tool{flex-direction:column;gap:2px;width:80px;align-items:center;text-align:center}.studio .cs-tool small{font-size:10px}
.studio .tp{left:12px;right:80px}
.studio .cs-row{height:96px}.studio .s8modes{position:absolute;left:0;right:0;bottom:118px;display:flex;justify-content:center;gap:22px}.studio button.cs-mode{font-weight:800;letter-spacing:1.5px;font-size:14px}.studio button.cs-mode.on{border-bottom-color:#fff}
.studio button.s8gal{position:absolute;left:34px;bottom:18px;width:48px;height:48px;border-radius:12px;border:2px solid #fff;padding:0;font-size:20px}.studio button.s8flip{position:absolute;right:34px;bottom:18px;width:48px;height:48px;font-size:30px;padding:0}
.studio button.cs-shutter:not(.photo):not(.rec):not(.paused){background:var(--mg-grad);background-clip:content-box;padding:4px;width:76px;height:76px}
.studio button.cs-video{left:calc(50% + 44px);font-size:12px;padding:6px 9px}.studio button.cs-done{left:calc(50% - 118px)}
.studio .ct-zoom{bottom:160px!important}
.s8photo{text-align:center;padding:6px 0 12px}.s8photo .mg-avatar{margin:0 auto}.s8photo .s8big{width:100%;height:100%;font-size:28px}
.s8link,body.dark button.s8link:not(.p),.s8save,body.dark button.s8save:not(.p){background:none;border:0;color:var(--mg-magenta);font-weight:900}
.s8label{display:block;margin:12px 0}.s8label input,.s8label textarea{display:block;width:100%}
.s8gone{width:100%;aspect-ratio:4/5}.grid .s8gone{aspect-ratio:3/4}.reel>.s8gone{height:100%;aspect-ratio:auto}.s8gone.s8round{aspect-ratio:1;border-radius:50%;height:100%}.head .s8round{width:36px;height:36px;flex:none}
.s8av.mg-media .mg-watermark,.ring .mg-watermark,.s8round .mg-watermark{font-size:16px}.head>span.mg-media{position:relative}.ring>span.mg-media{position:relative}
.s8av,.head>span.s8letter,.ring>span.s8letter{background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;font-weight:900}
.head>span.s8letter{display:grid;place-items:center}.ring.big>span.s8letter{font-size:36px}
.grid .mg-watermark{font-size:14px}.grid .mg-watermark small{display:none}
body:not(.dark){background:var(--mg-bg);color:var(--mg-text)}body:not(.dark) .plats.mg-card,body:not(.dark) .s8home article.mg-card{background:#fff;border:1px solid var(--mg-line);box-shadow:var(--mg-shadow)}
body:not(.dark) .stats div{color:var(--mg-muted)}body:not(.dark) .stats b{color:var(--mg-text)}body:not(.dark) .mg-media{color:#fff}
.s8live .lv-chat{margin-right:72px;max-height:22vh}.s8live>.rm-say{margin-right:72px}
.s8live>.mg-rail{top:auto;bottom:150px}
.s8fx{position:absolute;left:0;right:0;bottom:0;max-height:55%;overflow-y:auto;background:rgba(18,18,28,.97);border-radius:26px 26px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));z-index:5}.s8fx[hidden]{display:none}.s8fxhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.s8live .s8bottom button.s8fxbtn,body.dark .s8live .s8bottom button.s8fxbtn:not(.p){font-size:13px;font-weight:800;background:rgba(0,0,0,.5);border:1px solid #d946ef99;border-radius:999px;padding:10px 12px;flex:none}
.s8live>.two.s8endrow{justify-content:center}.s8live>.two.s8endrow>button.s8end{flex:none;padding:8px 22px;font-size:13px;min-height:44px;border-radius:999px}
.s8live>.mg-media.s8wait{position:absolute;inset:0;z-index:-3}
.hi .ring>span,.hi .ring>span.mg-media,.stories .ring>span:not(.s8letter),body.dark .ring>span{background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff}
article>img,article>video,.grid img,.grid video,.reel video{background:linear-gradient(160deg,#2b0a4a,#12071f 70%)}.reel video{background-color:transparent}
.s8worlds{position:absolute;left:50%;top:118px;transform:translateX(-50%);z-index:4;background:#000b;color:#fff;border:1px solid #d946ef99;border-radius:999px;padding:6px 12px;font-size:12px;white-space:nowrap}
.s8live>video.cam{background:transparent}
`;
document.head.append(E('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap'}),E('style',{textContent:css}));
})();
