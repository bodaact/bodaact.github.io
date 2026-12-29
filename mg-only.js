// The app calls itself MG. Rewrites the app's own wording; what members typed is left alone.
(()=>{
const RE=/MG\s*-?\s*CORE/gi;
const THEIRS='textarea,script,style,article .bio,.credits,.comments,.msg-text,.bubble';
const fix=n=>{if(n.parentElement?.closest(THEIRS))return;const next=n.data.replace(RE,'MG');if(next!==n.data)n.data=next};
const sweep=()=>{
  // The two places that draw the name in pieces: the Home logo and the camera logo.
  for(const b of document.querySelectorAll('.s8logo>b'))if(b.textContent==='-CORE')b.textContent='';
  for(const b of document.querySelectorAll('.m8-logo>b'))if(b.textContent==='MG-CORE')b.textContent='MG';
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=walk.nextNode()))fix(n);
  for(const el of document.querySelectorAll('[placeholder],[aria-label],[alt],[title]'))
    for(const a of['placeholder','aria-label','alt','title']){const v=el.getAttribute(a),next=v?.replace(RE,'MG');if(v&&next!==v)el.setAttribute(a,next)}
  const t=document.title.replace(RE,'MG');if(t!==document.title)document.title=t;
};
new MutationObserver(sweep).observe(document.body,{childList:true,characterData:true,subtree:true});sweep();
})();
