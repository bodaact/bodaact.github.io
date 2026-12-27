// Chrissy voice v1 PREVIEW: device speech only ($0), Founder account only. Add-only.
(()=>{
const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
const load=()=>{try{const v=JSON.parse(localStorage.getItem('mgVoice'));if(v?.day===day())return v;return{day:day(),used:[],paused:!!v?.paused,ok:!!v?.ok}}catch{return{day:day(),used:[]}}};
let st=load(),muted=false,speed=1,timer,founder;
const keep=()=>{try{localStorage.setItem('mgVoice',JSON.stringify(st))}catch{}};
const stop=()=>{clearTimeout(timer);window.speechSynthesis?.cancel()};
function play(text){
  if(st.paused)return say('Chrissy voice is paused.');
  if(muted)return say('Muted. The words are on screen.');
  if(!window.speechSynthesis)return say('This browser cannot read aloud. The words are on screen.');
  if(!st.used.includes(text)){if(st.used.length>=5)return say("That's our 5 voice replies for today. You can keep reading and typing.");st.used.push(text);keep()}
  stop();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';
  const calm=/988|911|crisis|emergency|hurt yourself/i.test(text);u.rate=calm?0.9:speed;
  const v=speechSynthesis.getVoices().find(v=>/^en[-_]US/i.test(v.lang)&&/samantha|ava|zoe|allison/i.test(v.name));if(v)u.voice=v;
  speechSynthesis.speak(u);timer=setTimeout(stop,30000);
}
function controls(text){
  const speedB=B(speed+'x',()=>{speed=speed===1?1.25:1;speedB.textContent=speed+'x'});
  const muteB=B(muted?'Unmute':'Mute',()=>{muted=!muted;muteB.textContent=muted?'Unmute':'Mute';if(muted)stop()});
  return E('div',{className:'row vc-ctl'},B('▶ Play',()=>speechSynthesis?.paused?speechSynthesis.resume():play(text)),B('Pause',()=>speechSynthesis?.pause()),B('Replay',()=>{stop();play(text)}),muteB,speedB);
}
function mic(input){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition,dot=E('p',{className:'note vc-rec',role:'status'});let rec,limit;
  const button=B('🎤 Tap to talk',()=>{
    if(rec){rec.stop();return}
    if(st.paused)return say('Chrissy voice is paused.');
    if(!R)return say('Voice typing is not available in this browser. Type instead.');
    if(!st.ok){if(!confirm('Chrissy voice uses your mic only after you tap. Your phone or browser maker turns speech into words and may process the audio on its servers. MG-CORE does not receive or save audio. Allow?'))return;st.ok=true;keep()}
    rec=new R();rec.lang='en-US';rec.interimResults=true;
    rec.onresult=e=>{input.value=[...e.results].map(r=>r[0].transcript).join('').slice(0,1500)};
    rec.onerror=e=>say(e.error==='not-allowed'?'Mic is off for this site. You can still type.':"I didn't catch that. Try again or type.");
    rec.onend=()=>{clearTimeout(limit);rec=null;button.textContent='🎤 Tap to talk';dot.textContent=input.value?'Check the words, fix anything, then tap Send.':''};
    stop();rec.start();button.textContent='⏹ Stop';dot.textContent='🔴 Recording. 30 seconds max.';limit=setTimeout(()=>rec?.stop(),30000);
  },'p');
  return E('div',{className:'vc'},button,dot);
}
const base=chrissy;
chrissy=async function(start){
  stop();st=load();await base(start);
  const input=app.querySelector('input[placeholder="Message Chrissy"]');if(!input||!me)return;
  founder??=db.from('profiles').select('*').eq('id',me.id).single().then(r=>r.data?.username==='bodaact',()=>false);
  if(!await founder||!input.isConnected||app.querySelector('.vc'))return;
  input.before(mic(input));
  const box=input.previousElementSibling.parentElement;
  const dress=()=>{for(const b of box.querySelectorAll('.bubble:not(.me):not([data-vc])')){if(b.textContent==='Chrissy is thinking…')continue;b.dataset.vc='1';b.after(controls(b.textContent))}};
  dress();new MutationObserver(dress).observe(box,{childList:true,subtree:true});
  const panel=E('p',{className:'note'}),info=()=>{panel.textContent=`Chrissy is an AI voice. Voice preview, Founder only: ${st.used.length} of 5 voice replies today on this phone. Voice cost $0.00 (phone voices).`};info();box.addEventListener('click',()=>setTimeout(info,50));
  app.append(panel,B(st.paused?'Turn voice back on':'Pause voice',function(){st.paused=!st.paused;keep();stop();chrissy()},'vc-pause'));
};
})();
