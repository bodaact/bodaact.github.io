// Home and Create post to match the Founder's two pictures (no people photos). Add-only: same buttons, same actions.
(()=>{
const S='body:not(#_a#_b#_c#_d) #app';
const svg=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=d;return s};
document.head.append(E('style',{},`
${S} .mg-cards{display:flex!important;gap:10px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:none}
${S} .mg-cards button{flex:0 0 108px;height:150px;border-radius:18px!important;border:1px solid rgba(190,150,255,.55)!important;box-shadow:none!important;color:#fff!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px!important;font-size:13px;font-weight:700;line-height:1.25;text-shadow:none!important}
${S} .mg-cards svg,${S} .mg-cover svg{width:34px;height:34px;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
${S} .mg-cards small{font-weight:500;font-size:11px;opacity:.75;margin-top:-6px}
${S} .s8top .mg-new{order:2}
${S} .s8top>:is(.s8badge,.mg-hide),${S} .s8top>button[aria-label="Chrissy AI"]{display:none!important}
${S} .s8top{display:flex;align-items:flex-start;gap:8px}
${S} .s8top>:first-child{margin-right:auto!important}
${S} .s8top button:is([aria-label=Search],[aria-label=Create],[aria-label=Activity],[aria-label=Messages]){display:flex!important;flex-direction:column;align-items:center;gap:4px;width:auto;min-width:50px;margin:0;padding:0!important;font-size:11px;color:#e9e4ff}
${S} .s8top button[aria-label]>:is(svg,.s8i){display:grid;place-items:center;width:40px;height:40px;padding:9px;box-sizing:border-box;border:1px solid rgba(170,110,255,.6);border-radius:50%}
${S} .s8top button[aria-label=Search]{order:1}${S} .s8top button[aria-label=Activity]{order:3}${S} .s8top button[aria-label=Messages]{order:4}
${S} .s8top button[aria-label=Search]::after{content:"Search"}${S} .s8top button[aria-label=Create]::after{content:"Create"}${S} .s8top button[aria-label=Activity]::after{content:"Notifications"}${S} .s8top button[aria-label=Messages]::after{content:"Inbox"}
${S} .mg-mind{display:flex!important;gap:10px;align-items:center;margin:6px 0 14px}
${S} .mg-mind img,${S} .mg-coverbox>div img{width:44px;height:44px;border-radius:50%;flex:none}
${S} .mg-mind button{flex:1;display:flex;justify-content:space-between;align-items:center;padding:12px 18px!important;border-radius:999px!important;border:1px solid rgba(160,110,255,.6)!important;background:rgba(18,8,42,.85)!important;box-shadow:none!important;font-weight:500;color:#e9e4ff!important}
${S} .mg-mind svg{width:24px;height:24px;fill:none;stroke:#b18cff;stroke-width:1.8}
${S} .mg-cards{align-items:stretch;height:252px}
${S} .mg-cards>div{flex:0 0 112px;display:flex;flex-direction:column;gap:6px}
${S} .mg-cards>div button{flex:1;height:auto;width:100%}
${S} .mg-cards button.mg-a{background:linear-gradient(135deg,#2a35d8,#5a17c9)!important}
${S} .mg-cards button.mg-b{background:linear-gradient(20deg,#c2562c,#8a1f86 45%,#2b1670)!important}
${S} .mg-cards button.mg-tall{flex:0 0 112px;height:100%;position:relative;align-items:flex-start;justify-content:flex-end;gap:0;background:#0b0620 center/cover!important}
${S} .mg-cards button.mg-d{background-image:url(mg8-discover.jpg)!important}
${S} .mg-cards button.mg-v{background-image:url(mg8-vibes.jpg)!important}
${S} .mg-cards button.mg-s{background-image:radial-gradient(circle at 50% 45%,#d9b8ff 0,#7b2fff 12%,#0b0620 65%)!important}
${S} .mg-cards .mg-tall i{position:absolute;left:8px;top:8px;width:32px;height:32px;border-radius:50%;border:1.5px solid #3a63ff;background:rgba(10,4,30,.6);display:grid;place-items:center}
${S} .mg-cards .mg-tall i svg{width:18px;height:18px}
${S} .mg-cards .mg-tall small{margin:0}
${S} .mg-coverbox{display:block!important;margin:0 0 14px}
${S} .mg-coverbox>div{display:flex;gap:10px;align-items:center;margin-bottom:10px}
${S} .mg-coverbox small{display:block;color:#a99bd0;font-size:12px}
${S} button.mg-cover{padding:0!important;margin:0;overflow:hidden;border-radius:20px!important;background:none!important}
${S} .mg-cover img{display:block;width:100%}
${S}.mg-post{display:flex!important;flex-direction:column;align-items:stretch}
${S}.mg-post>*{order:2}
${S}.mg-post>.bar{order:0}
${S}.mg-post>textarea{order:1;height:110px!important;font-size:22px!important;font-weight:600;border:0!important;box-shadow:none!important;padding:36px 8px 8px 76px!important;background:url(mg8-logo.png) left 28px/62px no-repeat!important}
${S}.mg-post>:is(label.r8pick,.cr-cam,.mg-who){order:1;display:flex!important;align-items:center;justify-content:flex-start;gap:14px;width:100%!important;box-sizing:border-box;margin:6px 0!important;padding:16px!important;text-align:left;border-radius:18px!important;border:1px solid rgba(160,110,255,.65)!important;background:rgba(18,8,42,.75)!important;box-shadow:none!important;color:#fff!important}
${S}.mg-post>:is(label.r8pick,.cr-cam)::after{content:"›";margin-left:auto;font-size:28px;font-weight:300;color:#cfc4ff}
${S}.mg-post .cr-ring{width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#2a35d8,#7b2fff 55%,#d63ab0)}
${S}.mg-post .mg-who .cr-ring{border-radius:50%}
${S}.mg-post :is(.mg-t,label.r8pick>span:not(.cr-ring)){display:block;font-size:17px;font-weight:700}
${S}.mg-post :is(.mg-t,label.r8pick>span) small{display:block;font-size:12px;font-weight:400;color:#a99bd0}
${S}.mg-post>.bar b{border-bottom:3px solid transparent;border-image:linear-gradient(90deg,#2e9dff,#7b2fff,#ff2e9a) 1;flex:0 1 auto;margin-right:auto}
${S}.mg-post>.two{margin-top:14px}
${S} .s8top>:is(.s8new,.s8ver,[class*=badge]),${S} .s8top>:not(button):not(:first-child){display:none!important}
${S} .s8top button[aria-label] svg{fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;stroke-linecap:round;stroke-linejoin:round}
${S} .s8top button:is([aria-label=Search],[aria-label=Create],[aria-label=Activity],[aria-label=Messages]){font-size:10px;min-width:54px;white-space:nowrap}
${S} .s8top{gap:6px}
${S}.mg-post .cr-ring svg{width:26px;height:26px;fill:none!important;stroke:#fff!important;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
${S}:has(>.s8top):has(>.mg-cards){display:flex!important;flex-direction:column;align-items:stretch}
${S}:has(>.s8top):has(>.mg-cards)>*{flex-shrink:0;min-width:0}
${S}:has(>.mg-cards)>.s8top{order:-4}
${S}:has(>.mg-cards)>.mg-mind{order:-3}
${S}:has(>.mg-cards)>.mg-cards{order:-2}
${S} .mg-coverbox{order:-1}
body:not(#_a#_b#_c#_d#_e) #app .s8top button[aria-label=Messages]>:is(svg,.s8i){background:linear-gradient(135deg,#2a35d8,#7b2fff 55%,#e32ab4)!important;border-color:#e0b8ff!important;box-shadow:0 0 14px rgba(190,80,255,.85)}
${S} .s8top button[aria-label=Messages]{font-weight:800;color:#fff}
${S} .mg-off{display:none!important}
${S} .mg-tags{display:block;margin:8px 0}
${S} .mg-tags input{width:100%;box-sizing:border-box;padding:18px 16px!important;border-radius:16px!important}
${S} :is(.mg-chips,.mg-found){display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
${S} .mg-found p{margin:0;color:#a99bd0;font-size:13px}
${S} :is(.mg-chips,.mg-found) button{width:auto;margin:0;padding:8px 14px!important}
${S} article>.mg-with{padding:6px 14px 0;font-size:13px;color:#cfc4ff}
${S} article>.mg-with button{display:inline;width:auto;min-height:0;margin:0 6px 0 0;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;color:#b9a6ff!important;font-weight:700}
${S} .mg-list{display:block;border:1px solid rgba(160,110,255,.55);border-radius:18px;background:rgba(18,8,42,.75);padding:8px 10px;margin:8px 0}
${S}.mg-post>.mg-list{order:1}
${S} .mg-list>b{display:block;padding:8px 6px;font-size:16px}
${S} .mg-list button.mg-row{display:flex;align-items:center;gap:14px;width:100%;margin:0;padding:13px 6px!important;border:0!important;border-radius:0!important;border-top:1px solid rgba(160,110,255,.22)!important;background:none!important;box-shadow:none!important;text-align:left;font-size:16px;color:#fff!important}
${S} .mg-row svg{width:26px;height:26px;fill:none;stroke:#b79bff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
${S} .mg-list button.mg-row>i{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;flex:none}
${S} .mg-list button.mg-row>i svg{stroke:#fff!important}
${S} .mg-row>span{display:block;min-width:0}
${S} .mg-row>span small{display:block;font-size:12px;font-weight:400;color:#a99bd0}
${S} .mg-list button.mg-row::after{content:"›";font-size:26px;font-weight:300;color:#cfc4ff}
${S} .mg-list button.mg-soon>i{opacity:.55}
${S} .mg-row em:empty+*,${S} .mg-row em{margin-right:0}
${S} .mg-row em{margin-left:auto;font-style:normal;font-size:13px;color:#ff9ad5;max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${S} .mg-panel{padding:4px 2px 12px}
${S} .mg-panel[hidden]{display:none!important}
${S} .mg-panel input{width:100%;box-sizing:border-box;margin:0}
${S} .mg-panel small{display:block;width:100%;color:#a99bd0;font-size:12px;margin-top:6px}
${S} .mg-paint{display:flex;flex-wrap:wrap;gap:10px}
${S} .mg-paint[hidden]{display:none!important}
${S} .mg-paint button{width:40px;height:40px;min-height:0;margin:0;padding:0!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.35)!important}
${S} .mg-paint button.mg-on,${S} .mg-chips button.mg-on{border:3px solid #fff!important}
`));
// Posts that only have tags read "With @name" in place of the credits box.
const cardWas=card;
card=function(p,again){
  const a=cardWas(p,again),c=p.credits||{},k=Object.keys(c);
  if(k.length===1&&k[0]==='Featuring'&&/^@/.test(c.Featuring)){
    const names=c.Featuring.match(/@[\w.]+/g)||[];
    const line=E('div',{className:'mg-with'},'With ',...names.map(n=>B(n,async()=>{const r=await db.from('profiles').select('id').eq('username',n.slice(1)).maybeSingle();r.data?profile(r.data.id):say('That member was not found.')})));
    const box=a.querySelector('.credits');box?box.replaceWith(line):a.append(line);
  }
  const bio=a.querySelector(':scope>.bio'),cap=p.caption||'';
  if(bio&&/(^|\n)Message me$/.test(cap)){
    for(const n of bio.childNodes)if(n.nodeType===3)n.data=n.data.replace(/\n?Message me$/,'');
    if(p.user_id!==me.id)bio.after(E('div',{className:'mg-with'},B('Message me',()=>chat(p.user_id))));
  }
  return a;
};
const go=f=>()=>Promise.resolve(f()).catch(e=>say(e.message));
const P={book:"<path d='M4 5a9 9 0 0 1 8 2 9 9 0 0 1 8-2v13a9 9 0 0 0-8 2 9 9 0 0 0-8-2zM12 7v13'/>",reel:"<rect x='3' y='9' width='18' height='11' rx='2'/><path d='M3 9l1-4 16-2 1 4zM8 5l2 4M13 4l2 4'/>",spark:"<path d='M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'/>",note:"<path d='M9 18V5l11-2v13'/><circle cx='6' cy='18' r='3'/><circle cx='17' cy='16' r='3'/>",pic:"<rect x='3' y='4' width='18' height='16' rx='3'/><circle cx='15.500' cy='9' r='1.6'/><path d='M4 18l5-6 4 4 2-2 5 5'/>",cam:"<rect x='3' y='7' width='12' height='10' rx='2'/><path d='M15 11l6-3v8l-6-3z'/>",lock:"<rect x='5' y='10' width='14' height='10' rx='2'/><path d='M8 10V7a4 4 0 0 1 8 0v3'/>"};
const wordsPicture=(text,col)=>new Promise((ok,no)=>{const c=document.createElement('canvas');c.width=c.height=1080;const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,1080,1080);
  col.forEach((x,i)=>bg.addColorStop(i/(col.length-1),x));g.fillStyle=bg;g.fillRect(0,0,1080,1080);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  let size=92,rows;do{size-=4;g.font='700 '+size+'px system-ui,sans-serif';rows=[''];
    for(const word of text.split(/\s+/))for(const w of word.match(/.{1,20}/gu)||[]){const t=(rows[rows.length-1]+' '+w).trim();if(g.measureText(t).width>920&&rows[rows.length-1])rows.push(w);else rows[rows.length-1]=t}
  }while(rows.length*size*1.3>940&&size>30);
  rows.slice(0,24).forEach((r,i)=>g.fillText(r,540,540+(i-(Math.min(rows.length,24)-1)/2)*size*1.3,940));
  c.toBlob(b=>b?ok(new File([b],'text.jpg',{type:'image/jpeg'})):no(Error('This phone could not make the post.')),'image/jpeg',.9)});
// Tag people instead of the credit boxes. The names are saved in the post's old "Featuring" spot, so no database change.
const tags=()=>{
  const feat=app.querySelector('input[placeholder^="Featuring"]');if(!feat||feat.dataset.tag)return;feat.dataset.tag='1';
  const boxes=[...app.querySelectorAll('input[placeholder*="usernames"]')];
  for(const el of [...app.querySelectorAll('h3')].filter(h=>h.textContent==='Give credit').concat(boxes))el.classList.add('mg-off');
  const picked=[],chips=E('div',{className:'mg-chips'}),found=E('div',{className:'mg-found'});
  const find=E('input',{className:'mg-tag',placeholder:'Tag people',ariaLabel:'Tag people',maxLength:40,autocapitalize:'none'});
  const draw=()=>{feat.value=picked.map(n=>'@'+n).join(', ');chips.replaceChildren(...picked.map(n=>B('@'+n+'  ✕',()=>{picked.splice(picked.indexOf(n),1);draw()})))};
  let turn=0;
  find.oninput=async()=>{const q=find.value.trim().replace(/^@/,'').replace(/[%_\\]/g,''),mine=++turn;if(!q)return found.replaceChildren();
    const r=await db.from('profiles').select('id,username').ilike('username','%'+q+'%').limit(5);if(mine!==turn)return;
    const list=(r.data||[]).filter(u=>u.id!==me.id&&!picked.includes(u.username));
    found.replaceChildren(...(list.length?list.map(u=>B('@'+u.username,()=>{if(picked.length<10)picked.push(u.username);find.value='';found.replaceChildren();draw()})):[E('p',{},r.error?'Search did not work. Try again.':'No member found.')]))};
  feat.before(E('div',{className:'mg-tags'},find,found,chips));
};
// Facebook-style "Add to your post" list. What is picked is written under the words, so no database change.
const COLORS=[['#14245e','#3b1180','#8a1560'],['#2a35d8','#7b2fff'],['#c2185b','#ff5c6a'],['#00695c','#1565c0'],['#e65100','#8a1f86'],['#111111','#333344']];
const FEEL=['happy','blessed','excited','loved','proud','creative','tired','focused'],DOING=['celebrating','listening to music','recording','filming','travelling','working out'];
const LIFE=['New job','New project','New release','Moved','Graduated','Birthday','Milestone'];
const MONEY=/^https:\/\/([\w-]+\.)?(gofundme\.com|gofund\.me|givebutter\.com|kickstarter\.com|indiegogo\.com)\//i,SONG=/^https:\/\/(open\.spotify\.com|music\.apple\.com|soundcloud\.com|music\.amazon\.com|audiomack\.com|[\w-]+\.bandcamp\.com|tidal\.com|(www\.|music\.|m\.)?youtube\.com|youtu\.be)\//i;
let pick={},color=COLORS[0];
const LOOK={'Tag people':['Tag friends in this post','#ff2e9a','#ff5c6a'],'Live video':['Go live on MG-CORE','#ff2e9a','#ff1744'],'Check in':['Type where you are','#ff6b35','#ff2e9a'],'Background color':['Choose a color for your words','#00b8a9','#2e9dff'],'Feeling / activity':['Share how you feel','#ff9f00','#ff6b00'],'Tag event':['Add an event to your post','#ff2e9a','#7b2fff'],'GIF':['Add a moving picture','#00bfa5','#00897b'],'Get messages':['Let people message you','#2e9dff','#00a6e0'],'Poll':['Ask a question with choices','#ff9f00','#ff7a00'],'Music':['Add a song link','#ff5c6a','#ff2e9a'],'Raise money':['Link your fundraiser','#ff2e9a','#ff5c8a'],'Life update':['Share a big moment','#2e9dff','#00bfa5'],'Get calls':['Let people call you','#2e9dff','#1a5cff']};
Object.assign(P,{gif:"<rect x='3' y='5' width='18' height='14' rx='3'/><path d='M10 10H7v4h3v-2H9M13 10v4M16 14v-4h3M16 12h2'/>",poll:"<path d='M5 20v-8M12 20V4M19 20v-11'/>",phone:"<path d='M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4c-9 2-17-6-15-15z'/>",tag:"<circle cx='10' cy='8' r='3.500'/><path d='M3 20c1-4 4-6 7-6s6 2 7 6M18 6v6M15 9h6'/>",live:"<rect x='3' y='7' width='12' height='10' rx='2'/><path d='M15 11l6-3v8l-6-3z'/><circle cx='9' cy='12' r='2'/>",pin:"<path d='M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z'/><circle cx='12' cy='10' r='2.500'/>",aa:"<path d='M3 18L8 6l5 12M5 14h6M21 18v-7M21 14a3 3 0 1 0-6 1 3 3 0 0 0 6-1z'/>",smile:"<circle cx='12' cy='12' r='9'/><path d='M8 14c2 3 6 3 8 0M9 9v1M15 9v1'/>",cal:"<rect x='4' y='5' width='16' height='15' rx='2'/><path d='M4 10h16M9 3v4M15 3v4'/>",chat:"<path d='M4 5h16v11H9l-5 4z'/>",money:"<path d='M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-3 4.500 4.500 0 0 1 8 3c0 6-8 11-8 11z'/>",flag:"<path d='M5 21V4h12l-2 4 2 4H5'/>"});
const addList=text=>{
  pick={};color=COLORS[0];
  const list=E('div',{className:'mg-list'},E('b',{},'Add to your post'));
  const row=(icon,name,panel,act)=>{const[desc,a,z]=LOOK[name],b=E('button',{type:'button',className:'mg-row'},E('i',{style:'background:linear-gradient(135deg,'+a+','+z+')'},svg(P[icon])),E('span',{},name,E('small',{},desc)),E('em',{}));list.append(b);
    if(panel){panel.classList.add('mg-panel');panel.hidden=true;list.append(panel)}
    b.onclick=()=>act?Promise.resolve(act(b)).catch(x=>say(x.message)):(panel.hidden=!panel.hidden);return b};
  const mark=(b,v)=>{b.querySelector('em').textContent=v||''};
  const typed=(key,icon,name,hint,type)=>{const i=E('input',{type:type||'text',placeholder:hint,ariaLabel:name,maxLength:type?300:80}),panel=E('div',{},i);const b=row(icon,name,panel);i.oninput=()=>{pick[key]=i.value.trim();mark(b,type?(pick[key]?'Added':''):pick[key])};return panel};
  const choose=(key,icon,name,groups)=>{const panel=E('div',{});const b=row(icon,name,panel);
    for(const [label,words] of groups)panel.append(E('div',{className:'mg-chips'},...words.map(w=>B(w,()=>{const v=label+w;pick[key]=pick[key]===v?'':v;panel.querySelectorAll('button').forEach(x=>x.classList.toggle('mg-on',!!pick[key]&&x.textContent===w));mark(b,pick[key]?w:'');panel.hidden=true}))))};
  const soon=(icon,name,why)=>{const b=row(icon,name,E('div',{},E('small',{},why)));b.classList.add('mg-soon');mark(b,'Soon')};
  const tagBox=app.querySelector('.mg-tags')||E('div',{});const tagRow=row('tag','Tag people',tagBox);
  new MutationObserver(()=>mark(tagRow,tagBox.querySelectorAll('.mg-chips button').length||'')).observe(tagBox,{childList:true,subtree:true});
  row('live','Live video',null,async()=>{await profile(me.id);await new Promise(r=>setTimeout(r,400));const b=[...app.querySelectorAll('.hi button')].find(x=>x.textContent.includes('Live'));b?b.click():say('Live is on your profile.')});
  typed('at','pin','Check in','Where are you? (only what you type is shared)');
  const paint=E('div',{className:'mg-paint'});const bg=row('aa','Background color',paint);
  paint.append(E('small',{},'For posts that are only words.'),...COLORS.map((c,n)=>E('button',{type:'button',ariaLabel:'Color '+(n+1),style:'background:linear-gradient(135deg,'+c.join(',')+')!important',onclick:()=>{color=c;paint.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('mg-on',j===n));mark(bg,'Picked')}})));
  choose('feel','smile','Feeling / activity',[['Feeling ',FEEL],['',DOING]]);
  typed('event','cal','Tag event','Event name and date');
  soon('gif','GIF','Not ready yet. GIF files need a storage change that you have to approve first.');
  const gm=row('chat','Get messages',null,b=>{pick.dm=!pick.dm;mark(b,pick.dm?'On':'')});
  soon('poll','Poll','Not ready yet. Voting needs a database change that you have to approve first.');
  typed('song','note','Music','Paste a song link (Spotify, Amazon, Apple, YouTube)','url');
  typed('money','money','Raise money','Paste your GoFundMe or Kickstarter link','url').append(E('small',{},'MG-CORE does not take or hold any money.'));
  choose('life','flag','Life update',[['Life update: ',LIFE]]);
  soon('phone','Get calls','Not ready yet. MG-CORE does not have calling.');
  app.querySelector('.mg-who')?.after(list);
};
const extraLines=()=>{
  if(pick.song&&!SONG.test(pick.song))throw Error('Use a Spotify, Amazon Music, Apple Music, YouTube, SoundCloud, Audiomack, Bandcamp or Tidal link.');
  if(pick.money&&!MONEY.test(pick.money))throw Error('Raise money needs a GoFundMe, Givebutter, Kickstarter or Indiegogo link.');
  return[pick.feel&&(/^[a-z]/.test(pick.feel)?pick.feel[0].toUpperCase()+pick.feel.slice(1):pick.feel),pick.at&&'At: '+pick.at,pick.event&&'Event: '+pick.event,pick.life,pick.song&&'Music: '+pick.song,pick.money&&'Fundraiser: '+pick.money,pick.dm&&'Message me'].filter(Boolean)};
// Runs before the older Share handlers, so they see the finished caption.
app.addEventListener('click',e=>{
  const share=e.target.closest('button');if(!share||share.textContent!=='Share post'||!app.classList.contains('mg-post'))return;
  const text=app.querySelector('textarea[aria-label=Caption]'),file=app.querySelector('input[aria-label="Photo or video"]'),link=app.querySelector('.cr-link');if(!text||!file)return;
  const stop=()=>{e.stopImmediatePropagation();e.preventDefault()};
  let lines;try{lines=extraLines()}catch(x){stop();return say(x.message)}
  let words=text.value;const old=text.dataset.added;if(old&&words.includes(old))words=words.replace(old,'');words=words.trim();
  const sfx=lines.join('\n'),full=[words,sfx].filter(Boolean).join('\n');
  if(full.length>1000){stop();return say('The post is too long. Please shorten it.')}
  text.value=full;text.dataset.added=sfx;
  if(file.files[0]||link?.value.trim()||!full)return;
  stop();
  const shown=words||lines.filter(l=>!/https:|^Message me$/.test(l)).join('  •  ')||'New post';
  wordsPicture(shown,color).then(f=>{const d=new DataTransfer();d.items.add(f);file.files=d.files;share.click()}).catch(x=>say(x.message));
},true);
const add=()=>{
  tags();
  const top=app.querySelector(':scope>.s8top');
  if(top&&app.querySelector(':scope>.stories')&&!app.querySelector(':scope>.mg-cards')){
    if(!top.querySelector('.mg-new'))top.append(E('button',{type:'button',className:'s8ic mg-new',ariaLabel:'Create',onclick:go(()=>create())},svg("<path d='M12 5v14M5 12h14'/>")));
    const mind=E('div',{className:'mg-mind'},E('img',{src:'mg8-logo.png',alt:''}),E('button',{type:'button',onclick:go(()=>create())},E('span',{},"What's on your mind?"),svg(P.pic)));
    const tile=(cls,icon,title,f)=>E('button',{type:'button',className:cls,onclick:go(f)},svg(icon),E('b',{},title));
    const tall=(cls,icon,title,f)=>E('button',{type:'button',className:'mg-tall '+cls,onclick:go(f)},E('i',{},svg(icon)),E('b',{},title),E('small',{},'Suggested'));
    const story=()=>{const b=[...app.querySelectorAll('.stories button')].find(x=>x.textContent.includes('Add story'));b?b.click():create()};
    const row=E('div',{className:'mg-cards'},E('div',{},tile('mg-a',P.book,'Create story',story),tile('mg-b',P.reel,'Create reel',()=>create())),
      tall('mg-d',P.spark,'Discover',search),tall('mg-v',P.note,'Vibes',reels),tall('mg-s',P.spark,'Shine',search));
    const cover=E('div',{className:'mg-coverbox'},E('div',{},E('img',{src:'mg8-logo.png',alt:''}),E('span',{},E('b',{},'MG - CORE'),E('small',{},'One Home. All Creators.'))),
      E('button',{type:'button',className:'mg-cover',ariaLabel:'Chrissy AI. Your AI. Your Seat. Your Aura.',onclick:go(chrissy)},E('img',{src:'mg8-cover.jpg',alt:''})));
    top.after(mind,row,cover);
  }
  const text=app.querySelector('textarea[aria-label=Caption]'),pick=app.querySelector('label.r8pick'),cam=app.querySelector('.cr-cam'),head=app.querySelector(':scope>.bar b');
  if(text&&pick&&cam&&!app.querySelector(':scope>.mg-who')){
    app.classList.add('mg-post');
    if(head)head.textContent='Create post';
    text.placeholder="What's on your mind?";
    const words=pick.querySelector(':scope>span:not(.cr-ring)'),ring=pick.querySelector('.cr-ring');
    if(words&&ring){ring.replaceChildren(svg(P.pic));words.replaceChildren('Add photos/videos',E('small',{},'Share images, clips & moments'))}
    cam.replaceChildren(E('span',{className:'cr-ring'},svg(P.cam)),E('span',{className:'mg-t'},'Add camera',E('small',{},'Capture a new photo or video')));
    pick.after(cam);
    cam.after(E('div',{className:'mg-who'},E('span',{className:'cr-ring'},svg(P.lock)),E('span',{className:'mg-t'},'Members only',E('small',{},'Signed-in members can see this'))));
    pick.before(text);
    addList(text);
  }
  if(!app.querySelector('.cr-link'))app.classList.remove('mg-post');
};
new MutationObserver(()=>setTimeout(add,30)).observe(app,{childList:true});add();
})();

// Slide-up Create menu from 008's pictures: Post, Story, Reel, Live. Every choice opens something the app already has.
(()=>{
const R='body:not(#_a#_b#_c#_d) .mg-veil';
const svg=(d,fill)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=d;if(fill)s.classList.add('f');return s};
const I={book:"<path d='M4 5a9 9 0 0 1 8 2 9 9 0 0 1 8-2v13a9 9 0 0 0-8 2 9 9 0 0 0-8-2zM12 7v13'/>",reel:"<rect x='3' y='9' width='18' height='11' rx='2'/><path d='M3 9l1-4 16-2 1 4zM8 5l2 4M13 4l2 4M10 12l5 2.500-5 2.500z'/>",vid:"<rect x='3' y='7' width='12' height='10' rx='2'/><path d='M15 11l6-3v8l-6-3z'/>",pic:"<rect x='3' y='4' width='18' height='16' rx='3'/><circle cx='15.500' cy='9' r='1.600'/><path d='M4 18l5-6 4 4 2-2 5 5'/>",aa:"<path d='M3 18L8 6l5 12M5 14h6M21 18v-7M21 14a3 3 0 1 0-6 1 3 3 0 0 0 6-1z'/>",plus:"<path d='M12 5v14M5 12h14'/>",cam:"<path d='M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z'/>",grid:"<path d='M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'/>",note:"<path d='M9 18V5l11-2v13'/><circle cx='6' cy='18' r='3'/><circle cx='17' cy='16' r='3'/>",spark:"<path d='M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'/>",cal:"<rect x='4' y='5' width='16' height='15' rx='2'/><path d='M4 10h16M9 3v4M15 3v4'/>",menu:"<path d='M4 6h16M4 12h16M4 18h11'/>"};
document.head.append(E('style',{},`
${R}{position:fixed;inset:0;z-index:2147483000;background:rgba(3,1,14,.72);display:flex;align-items:flex-end;justify-content:center}
${R} .mg-sheet{width:100%;max-width:520px;max-height:86vh;overflow:auto;box-sizing:border-box;padding:10px 16px calc(22px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#1b0c45,#0d0625);border:1px solid rgba(160,110,255,.6);border-bottom:0;border-radius:30px 30px 0 0;box-shadow:0 -10px 40px rgba(110,50,230,.45);color:#fff}
${R} .mg-grip{width:52px;height:5px;border-radius:9px;background:rgba(220,210,255,.3);margin:0 auto 12px}
${R} .mg-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
${R} .mg-head b{font-size:19px}
${R} .mg-head button{width:auto;min-width:44px;margin:0;padding:8px 14px!important}
${R} .mg-pick{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:14px!important;text-align:left;border-radius:18px!important;border:1px solid rgba(160,110,255,.5)!important;background:rgba(36,18,82,.6)!important;box-shadow:none!important;color:#fff!important;cursor:pointer;font-size:16px;font-weight:700}
${R} .mg-pick small{display:block;font-size:13px;font-weight:400;color:#a99bd0}
${R} .mg-pick>span{min-width:0;flex:1}
${R} .mg-pick::after{content:"›";font-size:26px;font-weight:300;color:#cfc4ff}
${R} .mg-pick img{width:56px;height:56px;border-radius:50%;flex:none}
${R} i{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;flex:none}
${R} svg{width:26px;height:26px;fill:none!important;stroke:#fff!important;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
${R} .mg-three{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
${R} .mg-three button{display:flex;flex-direction:column;align-items:center;gap:10px;margin:0;width:100%;padding:18px 4px!important;border-radius:18px!important;border:1px solid rgba(160,110,255,.5)!important;background:rgba(36,18,82,.6)!important;box-shadow:none!important;color:#fff!important;font-weight:700;font-size:16px}
${R} .mg-three i{width:62px;height:62px;border-radius:50%}
${R} input[type=file]{display:none!important}
${R} .mg-soon{opacity:.6}
body:not(#_a#_b#_c#_d) #app .s8top .mg-menu{order:-1;width:36px;margin:0;padding:8px 0!important;border:0!important;background:none!important;box-shadow:none!important;flex:none}
body:not(#_a#_b#_c#_d) #app .s8top .mg-menu svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round}
`));
const C={blue:'#2e9dff,#1a5cff',pink:'#ff2e9a,#ff1744',violet:'#2a35d8,#7b2fff',reel:'#7b2fff,#ff2e9a',teal:'#00b8a9,#2e9dff',orange:'#ff9f00,#ff2e9a'};
let veil=null;
const close=()=>{veil?.remove();veil=null};
const say2=e=>say(e.message);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const icon=(k,c)=>E('i',{style:'background:linear-gradient(135deg,'+C[c]+')'},svg(I[k]));
const panel=(title,back,...kids)=>{
  const head=E('div',{className:'mg-head'},back?B('‹ Back',back):E('span',{}),E('b',{},title),B('✕',close));
  const sheet=E('div',{className:'mg-sheet',role:'dialog',ariaLabel:title},E('div',{className:'mg-grip'}),head,...kids);
  if(!veil){veil=E('div',{className:'mg-veil'});veil.onclick=e=>{if(e.target===veil)close()};document.body.append(veil)}
  veil.replaceChildren(sheet);
};
const pickRow=(k,c,title,desc,f)=>E('button',{type:'button',className:'mg-pick',onclick:()=>{close();Promise.resolve(f()).catch(say2)}},icon(k,c),E('span',{},title,E('small',{},desc)));
// Not built yet: says so, and does nothing else.
const soon=(k,c,title,why)=>{const b=E('button',{type:'button',className:'mg-pick mg-soon'},icon(k,c),E('span',{},title,E('small',{},'Soon')));b.onclick=()=>{b.querySelector('small').textContent=why};return b};
// Picks from the phone's own library or camera, then puts the file on the Create screen.
const fileRow=(k,c,title,desc,accept,story)=>{
  const input=E('input',{type:'file',accept,ariaLabel:title});
  input.onchange=()=>{const f=input.files[0];if(!f)return;close();(async()=>{
    await create();await wait(200);
    const to=app.querySelector('input[aria-label="Photo or video"]');if(!to)return say('Open Create and choose your file.');
    const d=new DataTransfer();d.items.add(f);to.files=d.files;to.dispatchEvent(new Event('change',{bubbles:true}));
    if(story){[...app.querySelectorAll('button')].find(b=>b.textContent==='Add to story')?.scrollIntoView({block:'center'});say('Tap Add to story to share it.')}
  })().catch(say2)};
  return E('label',{className:'mg-pick'},icon(k,c),E('span',{},title,E('small',{},desc)),input);
};
const studio=async(mode,tool)=>{await camera();await wait(500);app.querySelector('[aria-label="'+mode+' mode"]')?.click();if(tool){await wait(200);app.querySelector('[aria-label="'+tool+'"]')?.click()}};
const write=async more=>{await create();await wait(400);if(more)app.querySelector('.mg-list')?.scrollIntoView();else app.querySelector('textarea[aria-label=Caption]')?.focus()};
const media='image/*,video/mp4,video/webm,video/quicktime',films='video/mp4,video/webm,video/quicktime';
const post=()=>panel('Create a post',main,
  fileRow('pic','violet','Photo / video','Choose from your phone',media),
  pickRow('aa','teal','Write text','Words with a background color',()=>write()),
  pickRow('plus','reel','Add more','Tag, check in, music and more',()=>write(true)));
const storyMenu=()=>panel('Story',main,
  pickRow('cam','blue','Record story','Use your camera now',()=>studio('STORY')),
  fileRow('pic','reel','Upload from camera roll','Photo or video',media,true),
  soon('grid','orange','Use template','MG-CORE does not have templates yet.'));
const reelMenu=()=>panel('Reel',main,
  pickRow('vid','pink','Record video','Use your camera now',()=>studio('REEL')),
  fileRow('pic','violet','Upload from camera roll','Choose a video',films),
  pickRow('note','pink','Add music','Browse the music catalog',()=>{window.mgCamSheet=true;return camera()}),
  pickRow('spark','teal','Add effects','Filters and effects',()=>studio('REEL','Effects')),
  soon('grid','reel','Use template','MG-CORE does not have templates yet.'));
const goLive=async()=>{await profile(me.id);await wait(400);const b=[...app.querySelectorAll('.hi button')].find(x=>x.textContent.includes('Live'));b?b.click():say('Live is on your profile.')};
const liveMenu=()=>panel('Live',main,
  pickRow('vid','pink','Go live','Live is still in testing',goLive),
  pickRow('cal','violet','Events','Open events',async()=>{await goLive();await wait(600);[...app.querySelectorAll('button')].find(b=>b.textContent==='Events')?.click()}));
function main(){
  const big=E('button',{type:'button',className:'mg-pick',onclick:post},E('img',{src:'mg8-logo.png',alt:''}),E('span',{},'Create a post',E('small',{},"What's on your mind?")));
  const tile=(k,c,title,f)=>E('button',{type:'button',onclick:f},icon(k,c),title);
  panel('Create',null,big,E('div',{className:'mg-three'},tile('book','blue','Story',storyMenu),tile('reel','orange','Reel',reelMenu),tile('vid','pink','Live',liveMenu)));
}
// The Create buttons on Home and in the bottom bar open this menu. The old screens are still behind it.
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const open=b===nav.children[2]||b.matches('.s8top .mg-new,.mg-mind button')?main:b.matches('.mg-cards .mg-a')?storyMenu:b.matches('.mg-cards .mg-b')?reelMenu:null;
  if(!open)return;e.stopImmediatePropagation();e.preventDefault();open();
},true);
// Header menu button and the small labels under the cards, as in the picture.
const dress=()=>{
  const top=app.querySelector(':scope>.s8top');
  if(top&&app.querySelector(':scope>.mg-cards')&&!top.querySelector('.mg-menu'))top.prepend(E('button',{type:'button',className:'mg-menu',ariaLabel:'Menu',onclick:()=>Promise.resolve(settings()).catch(say2)},svg(I.menu)));
  for(const [cls,label] of [['.mg-d','Featured'],['.mg-v','Daily'],['.mg-s','Spotlight']]){const s=app.querySelector('.mg-cards '+cls+' small');if(s&&s.textContent!==label)s.textContent=label}
};
new MutationObserver(()=>setTimeout(dress,60)).observe(app,{childList:true,subtree:true});dress();
})();

// Header like the picture (menu, MG-CORE with its line, icons), plus "Next" and the AI label button on Create post.
(()=>{
const S='body:not(#_a#_b#_c#_d#_e) #app';
document.head.append(E('style',{},`
${S} .s8top{gap:5px;align-items:center}
${S} .s8top>.s8logo{display:grid!important;grid-template-columns:max-content 1fr;align-items:center;width:128px;flex:none;margin-right:auto!important;order:0;line-height:1}
${S} .s8top>.s8logo img{height:22px!important;margin:0!important;max-width:none}
${S} .s8top>.s8logo b{font-size:19px;letter-spacing:0;white-space:nowrap;color:#fff}
${S} .s8top>.s8logo small{grid-column:1/-1;font-size:6.5px;letter-spacing:.6px;color:#c3b2f5;margin-top:3px;white-space:nowrap}
${S} .s8top>.mg-menu{order:-1}
${S} .s8top .mg-new{order:1}${S} .s8top button[aria-label=Search]{order:2}
${S} .s8top button:is([aria-label=Search],[aria-label=Create],[aria-label=Activity]){min-width:40px;width:40px;flex:none}
${S} .s8top button:is([aria-label=Search],[aria-label=Create],[aria-label=Activity])::after{content:none}
${S} .s8top button[aria-label=Messages]{min-width:44px;width:44px;flex:none}
${S}.mg-post>.bar .mg-next{width:auto;margin:0;padding:8px 6px!important;border:0!important;background:none!important;box-shadow:none!important;color:#b9a6ff!important;font-weight:800;font-size:16px}
${S}.mg-post>.mg-pill{order:0;align-self:flex-start;width:auto;margin:4px 0 0;padding:7px 14px!important;border-radius:12px!important;border:1px solid rgba(150,110,255,.7)!important;background:rgba(30,16,70,.8)!important;box-shadow:none!important;color:#b9a6ff!important;font-size:14px;font-weight:700}
`));
const dress=()=>{
  const logo=app.querySelector(':scope>.s8top>.s8logo');
  if(logo&&app.querySelector(':scope>.mg-cards')&&!logo.querySelector('b'))logo.append(E('b',{},'-CORE'),E('small',{},'YOUR AI. YOUR SEAT. YOUR AURA.'));
  if(!app.classList.contains('mg-post'))return;
  const bar=app.querySelector(':scope>.bar');
  if(bar&&!bar.querySelector('.mg-next'))bar.append(E('button',{type:'button',className:'mg-next',onclick:()=>[...app.querySelectorAll('button')].find(b=>b.textContent==='Share post')?.click()},'Next'));
  // The same "Disclose AI-generated content" tick box, shown as a button at the top.
  const tick=app.querySelector('.cr-ai input[type=checkbox]')||app.querySelector('.cr-ai');
  const box=tick?.matches?.('input')?tick:null;
  if(box&&!app.querySelector(':scope>.mg-pill')){
    const pill=E('button',{type:'button',className:'mg-pill'});
    const draw=()=>{pill.textContent=box.checked?'AI label on':'+ AI label off'};
    pill.onclick=()=>{box.click();draw()};box.addEventListener('change',draw);draw();bar.after(pill);
  }
};
new MutationObserver(()=>setTimeout(dress,90)).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});dress();
})();

// 008's final list: the Inbox bubble gets its lightning, and "Members" sits beside the AI label.
(()=>{
const dress=()=>{
  const inbox=app.querySelector(':scope>.s8top button[aria-label=Messages] svg');
  if(inbox&&app.querySelector(':scope>.mg-cards')&&!inbox.querySelector('.mg-zap')){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('class','mg-zap');p.setAttribute('d','M13 7l-4 4h3l-1 3 4-4h-3z');inbox.append(p)}
  const pill=app.querySelector(':scope>.mg-pill');
  if(pill&&!app.querySelector(':scope>.mg-aud'))pill.before(E('span',{className:'mg-aud'},'Members'));
};
document.head.append(E('style',{},'body:not(#_a#_b#_c#_d#_e) #app.mg-post>.mg-aud{order:0;align-self:flex-start;margin-top:4px;padding:7px 14px;border-radius:12px;border:1px solid rgba(150,110,255,.7);background:rgba(30,16,70,.8);color:#b9a6ff;font-size:14px;font-weight:700}'));
new MutationObserver(()=>setTimeout(dress,120)).observe(app,{childList:true,subtree:true});dress();
})();
