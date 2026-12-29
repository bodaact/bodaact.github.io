// MG Concepts, from 008's list. A button opens only something the app really has; everything else says Soon. Add-only, no database change.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const F=[
['Feed','⛓️','Remix Chain','Original, remix, remix. Credit follows.'],
['Feed','📅','Drop Friday','A weekly night to show new work of any kind.','event','Open Events'],
['Feed','📍','Near Me Creators','Your city first, then the world.'],
['Feed','👀','Watch Together','Watch a Reel or Live with friends.'],
['Create','✦','1-Tap My Version','Chrissy helps you make your own take.'],
['Create','🤝','Collab','Find someone to build, teach, film or make something with.','collab','Open Collabs'],
['Create','🎯','Chrissy Daily Mission','A daily idea to keep you creating.'],
['Create','▦','MG Templates','Teaching, building, comedy, business, fitness, crafts, music.'],
['Showcase','🛍️','Creator Store','Sell your work, from lessons to crafts to beats.'],
['Showcase','🌟','Premiere','Show a new project first.','event','Open Events'],
['Showcase','💬','Auto Captions','Your words on screen in MG style.'],
['LIVE','🎁','Goal Live','Fans help a creator reach a goal.'],
['LIVE','♛','Battle Leagues','Bronze, Silver and Crown battles.'],
['LIVE','📣','Request Line','A queue for questions, requests and shoutouts.'],
['Community','◎','Circles','Teachers, builders, comedians, business owners and more.','club','Open Clubs'],
['Community','🪪','Creator Passport','Teacher, builder, comedian, business, host, seller and artist badges.'],
['Community','💡','Mentor Rooms','Small Q and A rooms with experienced creators.'],
['Commerce','📒','Book Me','Lessons, jobs, shows, custom work and shoots.','service','Open Services'],
['Commerce','🔥','Drop Shop','Limited releases from creators.','deal','Open Drops'],
['Commerce','💜','Fan Club','Private stories, early looks and chat.'],
['Trust','🛡️','Real Views Shield','Spot fake engagement.'],
['Trust','🔒','Screenshot Guard','A website cannot block screenshots.',null,'Not possible here']
];
// The live board called its collab room "Open Verse", a music word. Every kind of creator can use it.
KINDS.collab[0]='Collabs';
let tab='All';
const concepts=()=>{
  const names=['All',...new Set(F.map(x=>x[0]))];
  show(title('MG Concepts',home),
    E('p',{className:'note'},'Ideas for MG. “Soon” means it is not built yet.'),
    E('div',{className:'mg-ctabs'},...names.map(n=>E('button',{type:'button',className:n===tab?'on':'',onclick:()=>{tab=n;concepts()}},n))),
    E('div',{className:'mg-cgrid'},...F.filter(x=>tab==='All'||x[0]===tab).map(([,icon,name,text,kind,label])=>{
      const b=E('button',{type:'button',onclick:kind?()=>board(kind).catch(e=>say(e.message)):null},label||'Soon');b.disabled=!kind;
      return E('article',{},E('i',{},icon),E('h3',{},name),E('p',{},text),b)})));
};
const add=()=>{
  const after=app.querySelector(':scope>.mg-coverbox');
  if(after&&!app.querySelector('.mg-concepts'))after.after(E('button',{type:'button',className:'mg-concepts',onclick:concepts},'✦ MG Concepts'));
};
new MutationObserver(()=>setTimeout(add,90)).observe(app,{childList:true});add();
document.head.append(E('style',{},`
${P}>.mg-concepts{display:block!important;order:-1;width:100%;margin:0 0 14px;padding:14px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;color:#fff!important;font-weight:800}
${P}.mg-ctabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px}
${P}.mg-ctabs button{flex:none;width:auto;margin:0;padding:10px 15px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;color:#fff!important}
${P}.mg-ctabs button.on{border-color:#FF2E9A!important;box-shadow:0 0 14px rgba(255,46,154,.6)!important}
${P}.mg-cgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
${P}.mg-cgrid article{display:flex;flex-direction:column;margin:0;padding:14px;border:1px solid rgba(139,92,255,.45);border-radius:20px;background:#16102E}
${P}.mg-cgrid i{font-size:28px;font-style:normal}
${P}.mg-cgrid h3{margin:8px 0 6px;font-size:16px;color:#fff}
${P}.mg-cgrid p{flex:1;margin:0 0 12px;font-size:13px;line-height:1.4;color:#B0A8D0}
${P}.mg-cgrid button{width:100%;margin:0;padding:10px!important;border:0!important;border-radius:999px!important;background:linear-gradient(135deg,#2E9DFF,#7B2FFF 55%,#FF2E9A)!important;color:#fff!important;font-weight:800;font-size:13px}
${P}.mg-cgrid button:disabled{background:none!important;border:1px solid rgba(139,92,255,.45)!important;color:#B0A8D0!important;box-shadow:none!important}
`));
})();
