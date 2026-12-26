// MG-CORE hub: credit on posts, chain stories, Then and Now, community boards, ownership records, goals, reports.
const ROLES=['Filmed by','Featuring','Idea by','Edited by'];
const slug=t=>'#'+(t.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30)||'mgcore');
const userId=async name=>{const n=name.trim().toLowerCase().replace(/^@/,'');const u=ok(await db.from('profiles').select('id').eq('username',n)).data[0];if(!u)throw Error('No member called @'+n);return u.id};
function postExtras(){
  const inputs=ROLES.map(r=>{const i=field(r+' (names or @usernames)');i.maxLength=60;return i}),ai=E('input',{type:'checkbox',style:'width:auto'});
  const note=chainOf?E('div',{className:'row'},E('b',{},'This will be added to a chain.'),B('Post it on its own',()=>{chainOf=null;note.remove()})):null;
  return{node:E('div',{},note,E('h3',{},'Give credit'),...inputs,E('label',{},ai,' Made with AI')),
    values:()=>({ai:ai.checked,credits:Object.fromEntries(ROLES.map((r,i)=>[r,inputs[i].value.trim()]).filter(x=>x[1]))})};
}
function report(what,ref){
  const reason=prompt('What is wrong? This goes to the MG-CORE operator.');if(!reason?.trim())return;
  return db.from('flags').insert({what,ref:String(ref),reason:reason.trim().slice(0,500)}).then(r=>{ok(r);say('Report sent.')});
}
let chainOf=null;
const fingerprint=async f=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
const shortPrint=h=>'MG-'+h.slice(0,4).toUpperCase()+'-'+h.slice(4,8).toUpperCase();
async function checkFile(){
  const file=E('input',{type:'file',accept:'image/*,video/*',ariaLabel:'File to check'}),out=E('div');
  show(title('Check a file',hub),E('p',{className:'note'},'Finds posts made from this exact file. It shows when it was posted here, not who created it. Edited, screen-recorded or re-compressed copies will not match. The file is not uploaded.'),file,B('Check',async()=>{
    if(!file.files[0])throw Error('Choose a file first.');const h=await fingerprint(file.files[0]),list=ok(await db.from('posts').select(SEL).eq('fingerprint',h).order('created_at',{ascending:true}).limit(10)).data;
    out.replaceChildren(E('p',{},shortPrint(h)),...(list.length?[E('b',{},'First posted here '+new Date(list[0].created_at).toLocaleString()+' by @'+list[0].profiles.username),...list.map(p=>card(p,checkFile))]:[E('p',{},'No matching post.')]))},'p'),out);
}
const cardBase=card;
card=function(p,again){
  const a=cardBase(p,again),root=p.parent||p.id;
  if(p.ai)a.firstChild.after(E('div',{className:'chip',style:'display:inline-block'},'Made with AI (labeled by poster)'));
  const c=ROLES.filter(r=>p.credits?.[r]);
  if(p.fingerprint)a.append(E('div',{className:'note'},'File fingerprint '+shortPrint(p.fingerprint)));
  if(c.length)a.append(E('div',{className:'credits'},E('b',{},'Credits'),...c.map(r=>E('div',{},r+': '+p.credits[r])),E('div',{className:'note'},'Added by the poster.')));
  a.append(E('div',{className:'row'},B('➕ Add the next part',()=>{chainOf=root;create();say('Your part will join this chain.')}),B('▶ Play chain',()=>playChain(root))));
  return a;
};
async function playChain(root){
  const list=ok(await db.from('posts').select(SEL).or('id.eq.'+(+root)+',parent.eq.'+(+root)).order('created_at',{ascending:true})).data;
  if(!list.length)return say('That chain is not available.');
  const box=E('div',{className:'viewer'});let n=0,timer;
  const close=()=>{clearTimeout(timer);box.remove()};
  const step=()=>{clearTimeout(timer);if(!box.isConnected)return;const p=list[n],src=url(p.image),next=()=>{if(++n<list.length)step()};
    const media=VID.test(p.image)?vid(src,{autoplay:true,controls:true,onended:next}):E('img',{src,alt:p.caption||'Part'});
    if(!VID.test(p.image))timer=setTimeout(next,4000);
    box.replaceChildren(E('div',{className:'row'},E('b',{className:'wide'},'Part '+(n+1)+' of '+list.length+' · @'+p.profiles.username),B('Next',next),B('Close',close)),media,E('div',{},p.caption))};
  document.body.append(box);step();
}

const PROMPTS=['Your block, then and now','A song your parents played, your way','The first phone you remember','A family recipe, your version','An old dance move, updated','How you dressed at 10 and today','A game from childhood, replayed','Advice you got and what you say now'];
const weekly=()=>PROMPTS[Math.floor((Date.now()+3*864e5)/6048e5)%PROMPTS.length];
async function thenNow(){
  const list=ok(await db.from('posts').select(SEL).ilike('caption','%#thenandnow%').order('created_at',{ascending:false}).limit(30)).data;
  show(title('Then and Now',hub),E('h3',{},'This week: '+weekly()),E('p',{},'Make your version with a Rewind look. Add #thenandnow to your caption.'),B('Open camera',camera,'p'),...list.map(p=>card(p,thenNow)));
}

const KINDS={idea:['Idea Board','Suggest what MG-CORE should build next.','▲ Vote'],challenge:['Challenges','Start a creative challenge. Entries use its hashtag.','Join'],event:['Events','Premieres, showcases and live meetups. MG-CORE does not stream.','I am going'],club:['Creator Clubs','Join people who share an interest.','Join'],world:['Creator Worlds','A home for your own theme and community.','Join'],collab:['Open Verse','Share an unfinished idea and find collaborators.','I am interested'],service:['Services','Offer your creative skills. No payments on MG-CORE.','Interested'],brand:['Brand Collabs','Brands and creators looking for each other.','Interested'],deal:['Deals and Drops','Show a new release. No payments on MG-CORE.','Interested'],project:['Portfolios','Show finished projects.',null],credit:['Built Together','Say thank you to people who helped build something.',null]};
async function board(kind,owner){
  const[name,blurb,action]=KINDS[kind];let q=db.from('board').select().eq('kind',kind).order('created_at',{ascending:false}).limit(60);if(owner)q=q.eq('user_id',owner);
  const list=ok(await q).data,u=await names(list.map(x=>x.user_id)),joins=list.length?ok(await db.from('board_joins').select().in('item_id',list.map(x=>x.id))).data:[];
  const count=x=>joins.filter(j=>j.item_id===x.id).length;if(kind==='idea')list.sort((a,b)=>count(b)-count(a));
  const t=field('Title'),body=E('textarea',{placeholder:'Details',maxLength:600,ariaLabel:'Details'}),link=field('Link (optional, https://)','url'),day=field('Date','date');t.maxLength=80;
  const reload=()=>board(kind,owner);
  const item=x=>{const mine=x.user_id===me.id,joined=joins.some(j=>j.item_id===x.id&&j.user_id===me.id);
    return E('article',{},E('b',{},x.title),E('div',{className:'note'},'@'+u[x.user_id].username+' · '+ago(x.created_at)+(x.day?' · '+x.day:'')),E('p',{className:'bio'},x.body),
      x.link?E('a',{href:x.link,target:'_blank',rel:'noopener noreferrer nofollow'},x.link):null,
      E('div',{className:'row'},action?B((joined?'✓ ':'')+action+' · '+count(x),async()=>{ok(await(joined?db.from('board_joins').delete().match({item_id:x.id,user_id:me.id}):db.from('board_joins').insert({item_id:x.id})));await reload()},joined?'p':''):null,
        ['challenge','club','world'].includes(kind)?B('Posts '+slug(x.title),async()=>{await search();const i=app.querySelector('input');i.value=slug(x.title);i.onkeydown({key:'Enter'})}):null,
        mine?B('Delete',async()=>{if(!confirm('Delete this?'))return;ok(await db.from('board').delete().eq('id',x.id));await reload()}):B('Message',()=>chat(x.user_id)),
        mine?null:B('Report',()=>report('listing',x.id))))};
  show(title(name,hub),E('p',{},blurb),t,body,link,kind==='event'?day:null,
    B('Add',async()=>{if(!t.value.trim())throw Error('Add a title.');const l=link.value.trim();if(l&&!/^https:\/\/\S+$/.test(l))throw Error('Links must start with https://');
      ok(await db.from('board').insert({kind,title:t.value.trim(),body:body.value.trim(),link:l,day:day.value||null}));await reload()},'p'),
    ...(list.length?list.map(item):[E('p',{},'Nothing here yet. Be the first.')]));
}

async function ledger(){
  const list=ok(await db.from('splits').select().order('created_at',{ascending:false})).data,rows=list.length?ok(await db.from('split_members').select().in('split_id',list.map(s=>s.id))).data:[];
  const u=await names([...rows.map(r=>r.user_id),...list.map(s=>s.owner)]),t=field('Project name'),who=E('textarea',{placeholder:'One per line: @username percent\n@'+'name 50',ariaLabel:'Members and percent'});t.maxLength=80;
  show(title('Ownership records',hub),E('p',{className:'note'},'A record of who agreed to what. It is not a contract or legal advice. Shares cannot be edited. To change them, the creator deletes the record and starts again.'),t,who,
    B('Create record',async()=>{const lines=who.value.split('\n').map(l=>l.trim()).filter(Boolean);if(!t.value.trim()||!lines.length)throw Error('Add a project name and at least one member.');
      const m=[];for(const l of lines){const x=l.match(/^(\S+)\s+([\d.]+)\s*%?$/);if(!x)throw Error('Use: @username percent');m.push({user_id:await userId(x[1]),percent:+x[2]})}
      if(m.reduce((a,x)=>a+x.percent,0)>100)throw Error('Shares add up to more than 100 percent.');
      const s=ok(await db.from('splits').insert({title:t.value.trim()}).select().single()).data;
      const r=await db.from('split_members').insert(m.map(x=>({...x,split_id:s.id})));if(r.error){await db.from('splits').delete().eq('id',s.id);throw r.error}await ledger()},'p'),
    ...list.map(s=>E('article',{},E('b',{},s.title),E('div',{className:'note'},'Created by @'+(u[s.owner]?.username||'member')),
      ...rows.filter(r=>r.split_id===s.id).map(r=>E('div',{className:'row'},E('span',{className:'wide'},'@'+u[r.user_id].username+' · '+r.percent+'%'),E('b',{},r.agreed?'Agreed':'Waiting'),
        r.user_id===me.id&&!r.agreed?B('I agree',async()=>{ok(await db.from('split_members').update({agreed:true}).match({split_id:s.id,user_id:me.id}));await ledger()},'p'):null)),
      s.owner===me.id?B('Delete record',async()=>{if(!confirm('Delete this record?'))return;ok(await db.from('splits').delete().eq('id',s.id));await ledger()}):null)));
}
async function tracker(){
  const list=ok(await db.from('tracker').select().order('created_at',{ascending:false})).data,t=field('Goal or income source'),amt=field('Amount in dollars (income only)','number');t.maxLength=80;
  const add=kind=>async()=>{if(!t.value.trim())throw Error('Type a name first.');ok(await db.from('tracker').insert({kind,title:t.value.trim(),amount:kind==='income'?+amt.value||0:0}));await tracker()};
  const total=list.filter(x=>x.kind==='income').reduce((a,x)=>a+ +x.amount,0);
  show(title('Goals and earnings',hub),E('p',{className:'note'},'Private to you. Earnings are what you type in. MG-CORE does not handle money.'),t,amt,E('div',{className:'two'},B('Add goal',add('goal')),B('Add income',add('income'),'p')),E('h3',{},'Recorded income: $'+total.toFixed(2)),
    ...list.map(x=>E('div',{className:'row'},E('span',{className:'wide'},(x.kind==='goal'?(x.done?'✅ ':'🎯 '):'💵 ')+x.title+(x.kind==='income'?' · $'+(+x.amount).toFixed(2):'')),
      x.kind==='goal'&&!x.done?B('Done',async()=>{ok(await db.from('tracker').update({done:true}).eq('id',x.id));await tracker()}):null,B('×',async()=>{ok(await db.from('tracker').delete().eq('id',x.id));await tracker()}))));
}
const seenList=()=>{try{return JSON.parse(localStorage.getItem('mg_seen'))||[]}catch{return[]}};
document.addEventListener('play',e=>{const s=e.target.src;if(!s||s.startsWith('blob:')||!e.target.closest('#app'))return;try{localStorage.setItem('mg_seen',JSON.stringify([s,...seenList().filter(x=>x!==s)].slice(0,30)))}catch{}},true);
async function watched(){
  const seen=seenList(),list=(await posts()).filter(p=>seen.includes(url(p.image)));
  show(title('Watch history',hub),E('p',{className:'note'},'Saved on this device only.'),B('Clear history',()=>{try{localStorage.removeItem('mg_seen')}catch{}return watched()}),...(list.length?list.map(p=>card(p,watched)):[E('p',{},'Nothing watched yet.')]));
}
async function collections(folder){
  const sv=ok(await db.from('saves').select().order('created_at',{ascending:false}).limit(100)).data,folders=[...new Set(sv.map(s=>s.folder).filter(Boolean))];
  const pick=sv.filter(s=>folder===undefined||s.folder===folder),ids=pick.map(s=>s.post_id),list=ids.length?ok(await db.from('posts').select(SEL).in('id',ids)).data:[];
  show(title(folder||'Saved',hub),E('div',{className:'row'},B('All',()=>collections()),...folders.map(f=>B(f,()=>collections(f),f===folder?'p':''))),
    ...(list.length?list.map(p=>{const a=card(p,()=>collections(folder));a.append(E('div',{className:'row'},B('Move to folder',async()=>{const f=prompt('Folder name');if(f===null)return;ok(await db.from('saves').update({folder:f.trim().slice(0,30)}).match({user_id:me.id,post_id:p.id}));await collections(folder)}),
      B('Remove from saved',async()=>{ok(await db.from('saves').delete().match({user_id:me.id,post_id:p.id}));await collections(folder)})));return a}):[E('p',{},'Tap Save on a post to keep it here.')]));
}
saved=collections;
const tagged=async()=>{const n=ok(await db.from('profiles').select('username').eq('id',me.id).single()).data.username;await search();const i=app.querySelector('input');i.value='@'+n;i.onkeydown({key:'Enter'})};

function hub(){
  show(title('Explore more',home),E('p',{className:'bio'},'One Home. All Creators.\nDon’t just post. Build it together.'),B('⏳ Then and Now: '+weekly(),thenNow,'p'),
    E('h3',{},'Community'),E('div',{className:'row'},...Object.entries(KINDS).map(([k,v])=>B(v[0],()=>board(k)))),
    E('h3',{},'Your work'),E('div',{className:'row'},B('Ownership records',ledger),B('Goals and earnings',tracker),B('Saved folders',()=>collections()),B('Watch history',watched),B('Posts that mention me',tagged),B('Check a file',checkFile)));
}

const hubProfile=profile;
profile=async function(id,isHome){
  await hubProfile(id,isHome);
  const two=app.querySelector('.two');if(!app.querySelector('.plats')||!two)return;
  app.querySelector('.plats').before(E('div',{className:'row'},B('Portfolio',()=>board('project',id)),id===me.id?null:B('Report profile',()=>report('profile',id))));
  const go={Music:async()=>{await search();const i=app.querySelector('input');i.value='#music';i.onkeydown({key:'Enter'})},Movies:async()=>{await search();const i=app.querySelector('input');i.value='#movies';i.onkeydown({key:'Enter'})},Live:()=>board('event'),Deals:()=>board('deal')};
  app.querySelectorAll('.hi button').forEach(b=>{const k=b.lastChild.textContent;if(go[k])b.onclick=run(go[k]);b.querySelector('.badge')?.remove()});
  app.querySelectorAll('.icons button[aria-label=Tagged]').forEach(b=>b.onclick=run(id===me.id?tagged:()=>say('Search their @username in Explore.')));
  if(isHome){app.querySelector('.bar').after(E('div',{className:'tag'},'One Home. All Creators.'),E('div',{className:'two'},B('✦ Explore more',hub,'p')));
    app.append(E('div',{className:'end'},E('b',{},'You’re caught up.'),E('p',{},'Now go make something.'),B('Create',create,'p')))}
};
const storyBase=viewStory;
viewStory=function(s,who){storyBase(s,who);if(s.user_id!==me.id)document.querySelector('.viewer').append(B('Report story',()=>report('story',s.id)))};
const chatBase=chat;
chat=async function(other){await chatBase(other);app.append(B('Report this conversation',()=>report('message',other)))};
const signBase=auth;
auth=function(){signBase();app.prepend(E('div',{className:'tag'},'One Home. All Creators.'))};
const lastRules=rules;
rules=function(back){lastRules(back);app.append(E('p',{},'We also store the credits you add to posts, community listings, ownership records, goals and income you type in, and reports you send.'))};
document.head.append(E('style',{textContent:'.tag{text-align:center;font-weight:800;color:#6d4aea;margin:4px 0}.end{text-align:center;margin:24px 0}.credits{font-size:13px;border-left:3px solid #7c3aed;padding-left:8px;margin:8px 0}.viewer .row{justify-content:center}'}));
// Tapping the bottom menu leaves a chain.
nav.addEventListener('click',()=>{chainOf=null},true);
