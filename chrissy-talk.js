// Founder only: big voice button, Tap to talk sends by itself, new reply plays in her voice. Add-only; load last.
(()=>{
const FOUNDER='3c112e8d-ba43-44e2-bd4f-40c39367eaa9';
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const audio=new Audio();let pending=null;
const paused=()=>{try{return !!JSON.parse(localStorage.getItem('mgVoice'))?.paused}catch{return false}};
document.head.append(E('style',{},'html body button.mg-hv.mg-hv.mg-hv.mg-hv{display:block!important;box-sizing:border-box!important;width:100%!important;max-width:none!important;align-self:stretch!important;grid-column:1/-1!important;margin:10px 0 4px!important;padding:16px!important;border:0!important;border-radius:999px!important;font-size:18px!important;font-weight:700!important;color:#fff!important;background:linear-gradient(90deg,#ff2f92,#8a2be2)!important}button.mg-hv::before{content:"▶  "}'));
const base=chrissy;
chrissy=async function(start){
  await base(start);
  if(!me||me.id!==FOUNDER)return;
  const input=app.querySelector('input[placeholder]');if(!input)return;
  const find=t=>[...app.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));
  const bubbles=()=>[...app.querySelectorAll('.bubble')];
  // iPhone only allows sound that starts from a tap, so wake the player on the tap itself.
  const arm=()=>{const text=input.value.trim();audio.src=SILENT;audio.play().catch(()=>{});if(text)pending=text};
  find('Send')?.addEventListener('click',arm,true);
  input.addEventListener('keydown',e=>{if(e.key==='Enter')arm()},true);
  find('Tap to talk')?.addEventListener('click',()=>{audio.src=SILENT;audio.play().catch(()=>{})},true);
  const speak=async text=>{
    if(paused())return;
    const {data,error}=await db.functions.invoke('chrissy-voice',{body:{text}});
    if(error||!(data instanceof Blob))return say('Voice is not available. The words are on screen.');
    audio.src=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));audio.play().catch(()=>say('Tap Her voice to hear it.'));
  };
  let heard='';
  const watch=()=>{
    for(const b of app.querySelectorAll('button:not(.mg-hv)'))if(b.textContent==='Her voice'||b.textContent==='Play her voice'){b.classList.add('mg-hv')}
    // Spoken words are finished: send them.
    const dot=app.querySelector('.vc-rec')?.textContent||'';
    if(dot.startsWith('Check the words')&&input.value.trim()&&heard!==input.value){heard=input.value;pending=input.value.trim();find('Send')?.click()}
    if(!dot)heard='';
    const list=bubbles(),last=list.at(-1),ask=list.at(-2);
    if(pending&&last&&ask&&!last.classList.contains('me')&&ask.classList.contains('me')&&ask.textContent===pending&&last.textContent!=='Chrissy is thinking…'){pending=null;speak(last.textContent)}
  };
  watch();new MutationObserver(watch).observe(app,{childList:true,subtree:true,characterData:true});
};
})();
