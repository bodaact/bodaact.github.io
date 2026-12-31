// Settings as tap rows that open their own pages. Reuses the existing controls; nothing is rebuilt.
(()=>{
let page=null;
const full=settings;
const ICON={
 spark:"<path d='M11 4c.8 4.4 2.6 6.2 7 7-4.4.8-6.2 2.6-7 7-.8-4.4-2.6-6.2-7-7 4.4-.8 6.2-2.600 7-7zM19 3v4M17 5h4'/>",
 user:"<circle cx='12' cy='8' r='4'/><path d='M4 21c0-4 3.5-6.500 8-6.500s8 2.500 8 6.500z'/>",
 save:"<path d='M6 3h12v18l-6-4-6 4z'/>",
 eyeoff:"<path d='M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM4 20L20 4'/><circle cx='12' cy='12' r='2.500'/>",
 chat:"<path d='M4 5h16v11H10l-5 4v-4H4z'/><path d='M9 10.500h.01M12 10.500h.01M15 10.500h.01'/>",
 eye:"<path d='M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z'/><circle cx='12' cy='12' r='3'/>",
 bell:"<path d='M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4'/>",
 bars:"<path d='M6 20v-7M12 20V5M18 20v-10'/>",
 paint:"<path d='M12 3a9 9 0 1 0 0 18c2 0 1-2 2-3s7 1 7-5c0-6-4-10-9-10z'/><path d='M7 12h.01M9 8h.01M14 7h.01M17 10h.01'/>",
 data:"<ellipse cx='12' cy='6' rx='7' ry='3'/><path d='M5 6v12c0 1.7 3 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3 3 7 3s7-1.300 7-3'/>",
 help:"<path d='M9 9a3 3 0 1 1 4 3c-1 .500-1 1-1 2.500M12 18h.01'/>",
 out:"<path d='M10 4H5v16h5M14 8l5 4-5 4M19 12H9'/>",
 mic:"<rect x='9' y='3' width='6' height='11' rx='3'/><path d='M6 11a6 6 0 0 0 12 0M12 17v4'/>",
 face:"<circle cx='12' cy='12' r='9'/><path d='M8 14c2 3 6 3 8 0M9 9h.01M15 9h.01'/>",
 shield:"<path d='M12 3l8 3v5c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V6zM8.500 12l2.500 2.500 4.500-5'/>",
 rocket:"<path d='M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5zM7 11H3l4-4h4M13 17v4l4-4v-4M5 19l2-2'/>",
 link:"<path d='M10 14l4-4M8 11l-3 3a3.500 3.500 0 0 0 5 5l3-3M16 13l3-3a3.500 3.500 0 0 0-5-5l-3 3'/>",
 lock:"<rect x='5' y='10' width='14' height='11' rx='2'/><path d='M8 10V7a4 4 0 0 1 8 0v3'/>",
 reset:"<path d='M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5'/>"
};
const icon=k=>{const i=E('i',{className:'sm-ic'});i.innerHTML="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'>"+ICON[k]+"</svg>";return i};
const row=(label,fn,cls='',ic,sub,extra)=>{const b=B('',fn,'sm-row '+cls);b.append(...[ic&&icon(ic),E('span',{className:'sm-tx'},E('b',{},label),sub?E('small',{},sub):''),extra].filter(Boolean));return b};
const go=p=>()=>{page=p;scrollTo(0,0);return settings()};
const PARENT={'Email':'MG Account','Password':'MG Account','Connected platforms':'MG Account','Voice':'Chrissy AI','Personality':'Chrissy AI','Permissions':'Chrissy AI','Creator help':'Chrissy AI','Chrissy privacy':'Chrissy AI'};
const note=t=>E('p',{className:'note sm-say'},t);
const consent=async()=>(await db.from('chrissy_consent').select().eq('user_id',me.id)).data?.[0];
settings=async function(){
  await full();
  const kids=[...app.children];
  if(!kids[0]?.classList.contains('bar'))return;
  const sec={};let cur;
  for(const el of kids.slice(1)){
    if(el.matches('.mg-sfind')||el.textContent==='No setting matches that.')continue;
    if(el.tagName==='H3'){cur=sec[el.textContent]=[];continue}
    if(el.querySelector(':scope>h3')?.textContent==='Appearance'){sec.Appearance=[...el.children].slice(1);continue}
    cur?.push(el);
  }
  const take=k=>sec[k]||[];
  const[editRow,mail,mailBtn,pass,passBtn]=take('Account');
  const[ml,msg,cl,com,words,savePrivacy,blockedRow]=take('Privacy and safety');
  const[dataRow,outRow]=take('Your data');
  const[signOut,del]=outRow?[...outRow.children]:[];
  const install=take('Get the app')[0]?.querySelector('button');
  const hidden=take('Hidden and muted on this phone');
  const help=take('Help'),display=take('Display and playback'),colors=take('Appearance');
  const toggleOf=t=>display.find(l=>l.textContent===t);
  const asRows=(wrap,icons)=>[...(wrap?.children||[])].map((b,i)=>row(b.textContent,()=>b.click(),'',icons[i]));
  const back=()=>{page=PARENT[page]||null;scrollTo(0,0);return settings()};
  const open=(name,...nodes)=>show(title(name,back),...nodes.filter(Boolean),E('span',{className:'sm-mark'}));
  const P=page;
  if(P==='MG Account'){
    const u=(await db.from('profiles').select('username').eq('id',me.id).single()).data?.username||'';
    open(P,row('Edit profile and links',editProfile,'','user'),row('Email',go('Email'),'','chat',me.email),row('Password',go('Password'),'','lock'),row('Connected platforms',go('Connected platforms'),'','link','TikTok, Instagram, Facebook, YouTube'),note('Username: @'+u));
  }
  else if(P==='Email')open(P,mail,mailBtn);
  else if(P==='Password'){
    const two=field('Type the new password again','password');
    open(P,pass,two,B('Change password',async()=>{if(pass.value!==two.value)throw Error('The passwords do not match.');await passBtn.click();two.value=''}));
  }
  else if(P==='Connected platforms'){
    const p=(await db.from('profiles').select().eq('id',me.id).single()).data||{};
    open(P,...['TikTok','Instagram','Facebook','YouTube'].map(n=>row(n,editProfile,'','link',p[n.toLowerCase()]||p.links?.[n.toLowerCase()]?'Added':'Not added')));
  }
  else if(P==='Chrissy AI'){
    const c=await consent();
    const sw=E('span',{className:'sm-sw'+(c?.memory?' on':''),ariaLabel:c?.memory?'On':'Off'});
    const hero=E('div',{className:'sm-hero'},E('div',{className:'sm-orb'},icon('spark')),E('div',{},E('b',{},'Chrissy'),E('p',{},'The AI the whole Table is building together'),E('em',{},'Your AI. Your Seat. Your Aura.')));
    open(P,hero,
      row('Talk to Chrissy',()=>chrissy(),'','chat','Chat, ideas, voice and more'),
      row('Chrissy memory',()=>{window.mgMemBack=go('Chrissy AI');return window.mgMemory()},'','data','What she remembers about you',sw),
      row('Voice',go('Voice'),'','mic','How Chrissy sounds'),
      row('Personality',go('Personality'),'','face','How Chrissy talks to you'),
      row('Permissions',go('Permissions'),'','shield','What Chrissy can do for you'),
      row('Creator help',go('Creator help'),'','rocket','Teach Build Laugh Sell Grow'),
      row('Connected platforms help',go('Connected platforms'),'','link','Your platform links'),
      row('Privacy',go('Chrissy privacy'),'','lock','What happens to your chats','' ),
      row('Reset Chrissy',async()=>{if(!confirm('Delete your chat with Chrissy and everything she remembers? This cannot be undone.'))return;ok(await db.from('chrissy_messages').delete().eq('user_id',me.id));ok(await db.rpc('chrissy_forget_memory'));say('Chrissy is reset.')},'sm-red','reset','Clear memory and start fresh'));
  }
  else if(P==='Voice')open(P,note('Voice controls are in the chat: Tap to talk, Play and Pause voice. Voice is in preview for the Founder.'),row('Open chat',()=>chrissy(),'','mic'));
  else if(P==='Personality')open(P,note('Chrissy has one personality right now. Choosing how she talks is not built yet.'),row('Talk to Chrissy',()=>chrissy(),'','face'));
  else if(P==='Permissions'){
    const c=await consent();
    open(P,note('Chrissy can chat with you and make plans. She cannot post, message or pay for you.'),row(c?.disabled?'Turn Chrissy on':'Turn Chrissy off',async()=>{ok(await db.from('chrissy_consent').upsert({user_id:me.id,disabled:!c?.disabled}));await settings()},'','shield'));
  }
  else if(P==='Creator help')open(P,note('Pick one and Chrissy opens. Check the words, then send.'),...['Teach','Build','Laugh','Sell','Grow'].map(w=>row(w,async()=>{await chrissy();const i=app.querySelector('input[placeholder^="Message"],textarea[placeholder^="Message"]');if(i)i.value='Help me '+w.toLowerCase()+' as a creator. '},'','rocket')));
  else if(P==='Chrissy privacy')open('Privacy',note('Chrissy only sees your most recent messages. Chats are sent to an AI provider to get replies and are deleted after 30 days. Reported or safety-flagged messages can be read by the Founder and are kept up to 90 days after review. Chats are not used for training without your written consent.'));
  else if(P==='How you use MG')open(P,row('Saved',()=>saved(),'','save'),row('Your activity',()=>activity(),'','bell'),toggleOf('Remind me to take a break hourly'));
  else if(P==='Who can see your content')open(P,...asRows(blockedRow,['eyeoff']),...hidden,note('Private accounts are not built yet.'));
  else if(P==='How others interact')open(P,ml,msg,cl,com,savePrivacy);
  else if(P==='What you see')open(P,E('p',{},'Hide comments that use these words'),words,savePrivacy,...hidden);
  else if(P==='Notifications')open(P,row('Likes, comments and follows',()=>activity(),'','bell'),row('Messages',()=>inbox(),'','chat'),note('On and off switches for alerts are not built yet.'));
  else if(P==='Creator tools')open(P,...asRows(take(P)[0],['bars','user','data']));
  else if(P==='Appearance and display')open(P,...colors,...['Larger text','Autoplay Reels','Start Reels with sound off'].map(toggleOf));
  else if(P==='Your data')open(P,...asRows(dataRow,['data','lock']),install&&row('Install MG',()=>install.click(),'','link'));
  else if(P==='Help')open(P,note('Report a problem or send feedback.'),...help);
  else if(P==='Delete account'){
    del.textContent='Yes, delete my account';del.className='sm-row sm-red';
    open(P,note('This removes your account, your posts and your photos. It cannot be undone.'),row('Keep my account',go(null)),del);
  }else{
    const u=(await db.from('profiles').select().eq('id',me.id).single()).data||{};
    const face=E('span',{className:'sm-face'});face.style.backgroundImage='url("mg8-logo.png")';if(u.avatar)face.style.backgroundImage='url("'+url(u.avatar)+'"),url("mg8-logo.png")';
    const card=row('@'+(u.username||''),go('MG Account'),'sm-me',null,'Creator account',E('span',{className:'sm-edit',onclick:e=>{e.stopPropagation();run(editProfile)()}},'Edit profile'));card.prepend(face);
    const theme=colors.find(b=>b.ariaPressed==='true')?.querySelector('b')?.textContent||'MG Purple';
    const rows=[
      ['Chrissy AI','spark','Your AI, memory, voice, permissions','sm-chrissy'],
      ['MG Account','user','Email, password, connected platforms'],
      ['How you use MG','save','Saved, activity, break reminder'],
      ['Who can see your content','eyeoff','Blocked, hidden'],
      ['How others interact','chat','Messages, comments'],
      ['What you see','eye','Muted, hidden words'],
      ['Notifications','bell','Likes, comments, messages, followers'],
      ['Creator tools','bars','Insights, ownership split, revenue'],
      ['Appearance and display','paint',theme+' selected, autoplay, larger text'],
      ['Your data','data','Download, privacy, install MG'],
      ['Help','help','Report, feedback']].map(([n,i,s,c])=>row(n,go(n),c||'',i,s));
    const q=E('input',{className:'mg-sfind',placeholder:'Search settings',ariaLabel:'Search settings'});
    q.oninput=()=>{const t=q.value.trim().toLowerCase();for(const b of rows)b.hidden=!b.textContent.toLowerCase().includes(t)};
    show(title('Settings',home),q,card,...rows,row('Sign out',()=>signOut.click(),'sm-red sm-out','out'),B('Delete account',go('Delete account'),'sm-del'));
  }
};
// Coming from Home or a profile always starts at the menu.
new MutationObserver(()=>{if(app.querySelector(':scope>.mg-cards,.plats'))page=null;
  const t=app.querySelector(':scope>.bar b')?.textContent;document.body.classList.toggle('sm-on',!!app.querySelector('.sm-row,label.opt,.th-row')||t==='Settings')}).observe(app,{childList:true});
nav.addEventListener('click',()=>page=null,true);
const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i) #app';
document.head.append(E('style',{},`
body.sm-on::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:#0b0620;z-index:30}
body.sm-on #app{padding-top:calc(env(safe-area-inset-top,0px) + 12px)!important}
${P} .sm-row{display:flex!important;width:100%!important;box-sizing:border-box;align-items:center;gap:14px;min-height:58px;margin:6px 0!important;padding:10px 16px!important;border:1px solid rgba(168,85,247,.6)!important;border-radius:18px!important;background:rgba(30,10,60,.6)!important;box-shadow:0 0 10px rgba(120,70,255,.18)!important;color:#fff!important;text-align:left;font-size:16px}
${P} .sm-row::after{content:"›";font-size:26px;line-height:1;color:#b9a6ff;flex:none}
${P} .sm-row[hidden]{display:none!important}
.sm-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.sm-tx b{font-size:16px}.sm-tx small{font-size:12.500px;font-weight:500;color:#c4b5fd;line-height:1.3}
.sm-ic{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%;border:1.500px solid #9d4edd;box-shadow:0 0 8px rgba(192,38,211,.35);color:#e9d5ff;font-style:normal}.sm-ic svg{width:22px;height:22px}
.sm-face{display:grid;place-items:center;flex:none;width:52px;height:52px;border-radius:50%;border:2.500px solid #ec4899;background:#12052b center/cover no-repeat;width:52px;height:52px}
.sm-me .sm-tx{flex:1 1 auto}.sm-edit{white-space:nowrap;flex:none;border:1px solid #9d4edd;border-radius:10px;padding:8px 10px;font-size:13px}
${P} .sm-me{margin-bottom:14px!important}
${P} .sm-chrissy{border:1.500px solid #ec4899!important;background:linear-gradient(90deg,rgba(236,72,153,.32),rgba(139,92,246,.28))!important;box-shadow:0 0 20px rgba(236,72,153,.45)!important}
${P} .sm-red{border-color:#ef4444!important;background:rgba(220,38,38,.14)!important;box-shadow:0 0 12px rgba(239,68,68,.25)!important}
${P} .sm-out,${P} .sm-out .sm-ic,${P} .sm-out::after{color:#f87171!important}${P} .sm-out .sm-ic{border:0;box-shadow:none;width:30px;height:30px}
${P} .sm-del{display:block;margin:14px auto!important;padding:10px!important;background:none!important;border:0!important;box-shadow:none!important;color:#ef4444!important;font-weight:600}
.sm-sw{flex:none;width:48px;height:28px;border-radius:99px;background:radial-gradient(circle at 14px 50%,#fff 10px,transparent 11px),#3b2a5e}.sm-sw.on{background:radial-gradient(circle at 34px 50%,#fff 10px,transparent 11px),#c026d3}
.sm-hero{display:flex;gap:16px;align-items:center;padding:20px 16px;margin:12px 0 14px;border-radius:20px;border:1px solid #9d4edd;background:radial-gradient(120% 100% at 100% 100%,rgba(192,38,211,.4),transparent 55%),rgba(30,10,60,.7);box-shadow:0 0 18px rgba(139,92,246,.35)}
.sm-hero b{font-size:28px}.sm-hero p{margin:4px 0 8px;font-size:14px;color:#d8ccff}.sm-hero em{font-style:normal;font-weight:700;font-size:14px;background:linear-gradient(90deg,#ec4899,#8b5cf6);-webkit-background-clip:text;color:transparent}
.sm-orb .sm-ic{width:82px;height:82px;border:3px solid #ec4899;background:radial-gradient(circle,#7b2fff,#1b0840);box-shadow:0 0 20px #c026d3}.sm-orb svg{width:44px;height:44px}
.sm-say{font-size:15px!important;line-height:1.5}
${P} label.opt input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:52px!important;height:30px!important;margin:0;padding:0;border:0!important;border-radius:999px!important;cursor:pointer;background:radial-gradient(circle at 15px 50%,#fff 11px,transparent 12px),#3b2a5e!important}
${P} label.opt input[type=checkbox]:checked{background:radial-gradient(circle at 37px 50%,#fff 11px,transparent 12px),#c026d3!important}
`));
})();
