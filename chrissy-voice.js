// Founder-only "Her voice" button under each Chrissy reply. Add-only; load after voice.js.
(()=>{
const made=new Map();let player;
const base=chrissy;
chrissy=async function(start){
  await base(start);
  if(!me||me.id!=='3c112e8d-ba43-44e2-bd4f-40c39367eaa9')return;
  const input=app.querySelector('input[placeholder="Message Chrissy"]');if(!input)return;
  const add=()=>{
    // Only on Chrissy's screen, only for the Founder (other chats use bubbles too).
    if(me?.id!=='3c112e8d-ba43-44e2-bd4f-40c39367eaa9'||!app.querySelector('input[placeholder="Message Chrissy"]'))return;
    for(const b of app.querySelectorAll('.bubble:not(.me):not([data-hv])')){
    if(b.textContent==='Chrissy is thinking…')continue;b.dataset.hv='1';const text=b.textContent;
    const btn=B('Her voice',async()=>{
      // Second tap plays: iPhone only allows sound straight from a tap.
      if(made.has(text)){player?.pause();player=new Audio(made.get(text));player.play().catch(()=>say('Could not play. Tap again.'));return}
      btn.textContent='Loading';
      const {data,error}=await db.functions.invoke('chrissy-voice',{body:{text}});
      if(error||!(data instanceof Blob)){btn.textContent='Her voice';return say('Voice is not available. The words are on screen.')}
      made.set(text,URL.createObjectURL(new Blob([data],{type:'audio/mpeg'})));btn.textContent='Play her voice';
    });
    b.after(btn);
  }};
  add();new MutationObserver(add).observe(input.previousElementSibling?.parentElement||app,{childList:true,subtree:true});
};
})();
