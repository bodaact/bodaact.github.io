// MG is for every kind of creator: wording and pictures that pointed only at music now point at everyone. Add-only.
(()=>{
const SWAP={'Search beats, merch, services':'Search classes, products, services','Need help finding the perfect beat or merch?':'Need help finding a class, product or service?','Open Verse':'Collabs'};
if(window.KINDS||typeof KINDS!=='undefined')KINDS.collab[0]='Collabs';
const sweep=()=>{
  const walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT);let n;
  while((n=walk.nextNode()))if(SWAP[n.data]&&!n.parentElement.closest('article,textarea'))n.data=SWAP[n.data];
  for(const el of app.querySelectorAll('[placeholder]'))if(SWAP[el.placeholder])el.placeholder=SWAP[el.placeholder];
  const vibes=app.querySelector('.mg-v>i');
  if(vibes&&!vibes.dataset.all){vibes.dataset.all='1';vibes.querySelector('svg').innerHTML="<path d='M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'/>"}
};
new MutationObserver(sweep).observe(app,{childList:true,subtree:true});sweep();
document.head.append(E('style',{},'body:not(#_a#_b#_c#_d#_e#_f) #app .mg-cards button.mg-v{background:radial-gradient(circle at 50% 40%,#FF2E9A 0,#7B2FFF 22%,#0B061A 68%)!important}'));
})();
