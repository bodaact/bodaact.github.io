// MG-CORE settings, insights and creator calculators.
const pref=(k,d)=>{try{const v=localStorage.getItem('mg_'+k);return v===null?d:v==='1'}catch{return d}};
const setPref=(k,v)=>{try{localStorage.setItem('mg_'+k,v?'1':'0')}catch{}look()};
let breakTimer;
function look(){
  document.body.classList.toggle('dark',pref('dark',false));app.style.zoom=pref('big',false)?'1.15':'';
  clearTimeout(breakTimer);if(pref('break',false))breakTimer=setTimeout(()=>{alert('You have been on MG-CORE for an hour. Time for a short break?');look()},36e5);
}
document.head.append(E('style',{textContent:`
body.dark{background:#101016;color:#eee}body.dark button:not(.p){background:#25252f;color:#eee}body.dark button.ic,body.dark .icons button,body.dark .hi button,body.dark .stories button,body.dark nav button{background:none!important}
body.dark input,body.dark textarea,body.dark select,body.dark .tools input{background:#1b1b24;color:#eee;border-color:#333}body.dark nav,body.dark .plats{background:#16161e;border-color:#333}
body.dark article{border-color:#2c2c38}body.dark .chip,body.dark .bubble:not(.me),body.dark .ring>span{background:#25252f;color:#eee}body.dark .note{color:#aaa}body.dark a{color:#93b4ff}
select{font:inherit;width:100%;padding:10px;border-radius:10px;border:1px solid #ccc}label.opt{display:flex;justify-content:space-between;align-items:center;padding:8px 0}label.opt input{width:22px;height:22px}h3{margin:18px 0 4px}`}));
const toggle=(label,k,d)=>{const c=E('input',{type:'checkbox',checked:pref(k,d)});c.onchange=()=>setPref(k,c.checked);return E('label',{className:'opt'},label,c)};
const choose=(label,value)=>{const s=E('select',{ariaLabel:label},...[['everyone','Everyone'],['following','People I follow'],['nobody','No one']].map(([v,t])=>E('option',{value:v},t)));s.value=value;return[E('div',{},label),s]};
const mineRows=async(table,col)=>ok(await db.from(table).select().eq(col,me.id).limit(1000)).data;

async function downloadData(){
  const out={exported:new Date().toISOString(),email:me.email,note:'Up to 1000 rows per list. Photo and video files are listed by address.'};
  out.profile=ok(await db.from('profiles').select().eq('id',me.id).single()).data;
  for(const[t,c]of[['posts','user_id'],['comments','user_id'],['likes','user_id'],['follows','follower'],['saves','user_id'],['stories','user_id'],['blocks','blocker'],['prefs','user_id'],['feedback','user_id'],['chrissy_messages','user_id'],['board','user_id'],['board_joins','user_id'],['flags','user_id'],['tracker','user_id'],['splits','owner'],['split_members','user_id']])out[t]=await mineRows(t,c);
  out.messages_sent=await mineRows('messages','sender');out.messages_received=await mineRows('messages','recipient');
  out.posts.forEach(p=>p.file=url(p.image));out.stories.forEach(s=>s.file=url(s.path));
  const a=E('a',{href:URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'})),download:'mg-core-my-data.json'});document.body.append(a);a.click();a.remove();
}
async function insights(){
  const list=ok(await db.from('posts').select('id,caption,likes(user_id),comments(user_id)').eq('user_id',me.id)).data;
  const followers=ok(await db.from('follows').select('*',{count:'exact',head:true}).eq('followed',me.id)).count;
  const sum=k=>list.reduce((n,p)=>n+p[k].length,0),top=[...list].sort((a,b)=>b.likes.length+b.comments.length-a.likes.length-a.comments.length)[0];
  show(title('Insights',settings),...[['Posts',list.length],['Likes received',sum('likes')],['Comments on your posts',sum('comments')],['Followers',followers]].map(([l,n])=>E('label',{className:'opt'},l,E('b',{},String(n)))),
    top?B('Open your top post: '+(top.caption.slice(0,30)||'no caption'),()=>onePost(top.id),'p'):E('p',{},'Post something to see results.'),E('p',{className:'note'},'Real counts from MG-CORE only. Views are not tracked.'));
}
function splitCalc(){
  const rows=E('div'),out=E('div');
  const add=()=>rows.append(E('div',{className:'row'},E('input',{placeholder:'Name',ariaLabel:'Name',style:'flex:2;width:auto'}),E('input',{placeholder:'Share points',ariaLabel:'Share points',type:'number',min:0,style:'flex:1;width:90px'})));
  add();add();
  show(title('Ownership split',settings),E('p',{className:'note'},'A planning calculator. It is not a contract or legal advice, and nothing is saved.'),rows,E('div',{className:'two'},B('Add person',add),B('Calculate',()=>{
    const p=[...rows.children].map(r=>{const[n,v]=r.querySelectorAll('input');return[n.value.trim()||'Unnamed',Math.max(0,+v.value||0)]}),total=p.reduce((a,x)=>a+x[1],0);
    if(!total)throw Error('Enter share points first.');out.replaceChildren(...p.map(([n,v])=>E('label',{className:'opt'},n,E('b',{},(v/total*100).toFixed(2)+'%'))))},'p')),out);
}
function scenarios(){
  const price=field('Price per sale in dollars','number'),buyers=field('Expected sales per month','number'),cost=field('Monthly costs in dollars','number'),out=E('div');
  show(title('Revenue scenarios',settings),E('p',{className:'note'},'What-if math from your own guesses. Not a prediction. Before fees and taxes.'),price,buyers,cost,B('Calculate',()=>{
    const a=+price.value,n=+buyers.value,c=+cost.value||0;if(!(a>0&&n>0))throw Error('Enter a price and sales above zero.');
    out.replaceChildren(...[['Low (half your guess)',.5],['Your guess',1],['High (double)',2]].map(([l,m])=>E('label',{className:'opt'},l,E('b',{},'$'+(a*n*m-c).toFixed(2)+' / month'))))},'p'),out);
}
async function blockedList(){
  const bl=ok(await db.from('blocks').select('blocked,profiles!blocks_blocked_fkey(username)')).data;
  show(title('Blocked accounts',settings),...(bl.length?bl.map(x=>B('Unblock @'+x.profiles.username,async()=>{ok(await db.from('blocks').delete().match({blocker:me.id,blocked:x.blocked}));await blockedList()})):[E('p',{},'You have not blocked anyone.')]));
}
async function editProfile(){await profile(me.id);const b=[...app.querySelectorAll('.two button')].find(b=>b.textContent==='Edit profile');if(b)b.click()}
async function settings(){
  const p=ok(await db.from('prefs').select().eq('user_id',me.id)).data[0]||{msg_from:'everyone',comment_from:'everyone',hidden_words:''};
  const[ml,msg]=choose('Who can message me',p.msg_from),[cl,com]=choose('Who can comment on my posts',p.comment_from);
  const words=field('Hidden comment words, separated by commas');words.value=p.hidden_words;words.maxLength=500;
  const mail=field('New email address','email'),pass=field('New password, 8+ characters','password'),note=E('textarea',{placeholder:'Report a problem or suggest something',maxLength:1000,ariaLabel:'Feedback'});
  const h=t=>E('h3',{},t),rowB=(...b)=>E('div',{className:'row'},...b);
  show(title('Settings',home),
    h('Account'),rowB(B('Edit profile and links',editProfile)),mail,B('Change email',async()=>{if(!mail.value.includes('@'))throw Error('Type the new email.');ok(await db.auth.updateUser({email:mail.value.trim()},{emailRedirectTo:location.origin}));say('Check your email to confirm the change.')}),
    pass,B('Change password',async()=>{if(pass.value.length<8)throw Error('Password needs 8 or more characters.');ok(await db.auth.updateUser({password:pass.value}));pass.value='';say('Password changed.')}),
    h('Privacy and safety'),ml,msg,cl,com,words,B('Save privacy',async()=>{ok(await db.from('prefs').upsert({user_id:me.id,msg_from:msg.value,comment_from:com.value,hidden_words:words.value.trim()}));say('Privacy saved.')},'p'),rowB(B('Blocked accounts',blockedList)),
    h('Display and playback'),toggle('Dark mode','dark',false),toggle('Larger text','big',false),toggle('Autoplay Reels','autoplay',true),toggle('Start Reels with sound off','muted',true),toggle('Remind me to take a break hourly','break',false),
    h('Creator tools'),rowB(B('Insights',insights),B('Ownership split',splitCalc),B('Revenue scenarios',scenarios)),
    h('Get the app'),rowB(B('Install MG-CORE',install)),
    h('Help'),note,B('Send feedback',async()=>{const body=note.value.trim();if(!body)return;ok(await db.from('feedback').insert({body}));note.value='';say('Sent. Thank you.')}),
    h('Your data'),rowB(B('Download my data',downloadData),B('Privacy policy',()=>rules(settings))),rowB(B('Sign out',async()=>{ok(await db.auth.signOut())}),B('Delete account',deleteAccount)));
}
const settingsBase=profile;
profile=async function(id,isHome){
  nav.style.pointerEvents='none';app.style.visibility='hidden';
  try{await settingsBase(id,isHome);
    app.querySelectorAll('.bar button[aria-label=Settings],.bar button[aria-label=Menu]').forEach(b=>b.onclick=run(settings));
  }finally{nav.style.pointerEvents='';app.style.visibility=''}
};
look();

// Install and network status.
let installPrompt;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
async function install(){
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return say('MG-CORE is already installed.');
  if(installPrompt){installPrompt.prompt();installPrompt=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  alert(ios?'On iPhone or iPad: open this site in Safari, tap the Share button, then "Add to Home Screen".':'Open your browser menu and choose "Install app" or "Add to Home screen".');
}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
addEventListener('offline',()=>say('You are offline. Check your connection.'));
addEventListener('online',()=>say('Back online.'));
document.head.append(E('style',{textContent:'nav{padding-bottom:calc(8px + env(safe-area-inset-bottom))}'}));
