// Re-create this: film your own version of a creator's video. Credit goes in the caption and the post joins that creator's chain.
// No audio or video is copied, and Apple preview songs never get this button.
(()=>{
window.mgRecreate=p=>{
  const name=p.profiles?.username||'the creator';
  chainOf=p.parent||p.id;create();
  setTimeout(()=>{const t=app.querySelector('textarea[aria-label=Caption]');if(t&&!t.value){t.value='Re-created from @'+name;t.dispatchEvent(new Event('input',{bubbles:true}))}},80);
  say('Film your own version. @'+name+' gets credit.');
};
const base=card;
card=function(p,again){
  const a=base(p,again);
  if(VID.test(p.image)&&p.user_id!==me.id){const share=[...a.querySelectorAll('button')].find(b=>b.textContent==='Share'),b=B('Re-create this',()=>mgRecreate(p));
    if(share)share.parentNode.append(b);else a.append(b)}
  return a;
};
})();
