// A Live button on Home. It opens the Live screen the app already has, and says who is live now. Add-only.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const open=async()=>{await profile(me.id);await wait(400);const b=[...app.querySelectorAll('.hi button')].find(x=>x.textContent.includes('Live'));b?b.click():say('Live is on your profile.')};
const add=()=>{
  const after=app.querySelector(':scope>.mg-mind');
  if(!after||app.querySelector('.mg-golive'))return;
  const label=E('small',{},'Go live or watch');
  const b=E('button',{type:'button',className:'mg-golive',onclick:()=>open().catch(e=>say(e.message))},E('i',{}),E('span',{},E('b',{},'Live'),label));
  after.after(b);
  db.functions.invoke('live',{body:{action:'list'}}).then(({data})=>{const n=data?.rooms?.length||0;if(n)label.textContent=n+(n===1?' person is':' people are')+' live now'}).catch(()=>{});
};
new MutationObserver(()=>setTimeout(add,110)).observe(app,{childList:true});add();
document.head.append(E('style',{},`
${P}>.mg-golive{display:flex!important;order:-3;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:14px 18px!important;text-align:left;border-radius:18px!important;border:1px solid #FF2E9A!important;background:#16102E!important;box-shadow:0 0 16px rgba(255,46,154,.35)!important;color:#fff!important}
${P}>.mg-golive i{width:14px;height:14px;border-radius:50%;background:#FF2E9A;box-shadow:0 0 12px #FF2E9A;flex:none}
${P}>.mg-golive span{display:block}
${P}>.mg-golive small{display:block;font-size:12px;font-weight:400;color:#B0A8D0}
`));
})();
