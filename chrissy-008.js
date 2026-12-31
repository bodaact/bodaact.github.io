// 008 Chrissy screen: wave under each reply, she speaks new replies, tap a reply to replay. Add-only; load last.
// Takes over from chrissy-talk.js (kept in the repo, no longer loaded).
(()=>{
const FOUNDER='3c112e8d-ba43-44e2-bd4f-40c39367eaa9',R='#app:has(.cl-head)';
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const audio=new Audio(),made=new Map();let pending=null,current=null,turn=0;
const paused=()=>{try{return !!JSON.parse(localStorage.getItem('mgVoice'))?.paused}catch{return false}};
document.head.append(E('style',{},`
${R}>.cl-head .cl-pill,${R} .cl-tag,${R} .cl-plate,${R} .cl-h2,${R} .cl-h3,${R} .cl-build{display:none!important}
${R} .cl-top{justify-content:flex-start;gap:12px}
${R} .cl-top h1{position:static;width:auto;height:auto;clip-path:none;overflow:visible;font-size:27px!important;line-height:1.1}
.c8-sub{display:block;font-size:13px;font-weight:400;color:#c4a5ff}
${R} .cl-top>img{margin-left:auto}
${R} .cl-hero{border:1.5px solid rgba(230,150,255,.7)!important;border-radius:24px!important}
${R} .cl-hero>img{aspect-ratio:975/679!important;object-position:50% 50%!important}
.c8-ring{position:absolute;left:5.6%;top:64.5%;width:21%;aspect-ratio:1;border-radius:50%;pointer-events:none}
.c8-talking .c8-ring{animation:c8ring 1s ease-out infinite}
@keyframes c8ring{0%{box-shadow:0 0 0 0 rgba(255,80,190,.85)}100%{box-shadow:0 0 0 18px rgba(80,120,255,0)}}
${R} .bubble:not(.me){border-radius:18px!important;border:1.5px solid rgba(160,110,255,.65)!important;background:rgba(30,10,61,.75)!important;max-width:86%;margin-left:54px!important;position:relative;overflow:visible}
${R} .bubble:not(.me).c8::before{content:"Chrissy AI";display:block;font-size:13px;color:#c4a5ff;margin-bottom:6px}
${R} .bubble.c8::after{content:"";position:absolute;left:-54px;top:0;width:44px;height:44px;border-radius:50%;background:url(chrissy-008-av.jpg) center/cover;border:1.5px solid rgba(200,170,255,.6)}
${R} .bubble.me{background:linear-gradient(100deg,#2e5bff,#8b2fff 55%,#ff3fae)!important;margin-left:auto!important}
.c8-row{display:flex;align-items:center;gap:10px;margin-top:10px}
.c8-play{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;background:linear-gradient(120deg,#ff3fae,#7b2fff);font-size:13px}
.c8-play::before{content:"▶"}.c8-on .c8-play::before{content:"❚❚"}
.c8-wave{display:flex;align-items:center;gap:2px;height:34px;flex:1;min-width:0}
.c8-wave i{flex:1;border-radius:3px;background:var(--c);height:var(--h)}
.c8-on .c8-wave i{animation:c8bar .7s ease-in-out infinite alternate;animation-delay:var(--d)}
@keyframes c8bar{from{transform:scaleY(.35)}to{transform:scaleY(1.15)}}
.c8-line{height:3px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:8px}.c8-line b{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#ff3fae,#7b2fff)}
.c8-foot{display:flex;justify-content:space-between;gap:10px;margin-top:6px;font-size:12px;color:#b8a9e0}
${R}>.cl-talk{order:-22!important}
${R} .cl-talk button{border-radius:999px!important}
${R} .vc-rec.c8-hide{display:none}
${R}>input{order:-21!important;background-image:none!important;padding:19px 20px!important;margin-right:68px!important;border-radius:999px!important;font-size:16px}
${R}>.cl-send,${R}.cl-open>.cl-send{order:-20!important;margin:-69px 0 0!important;justify-content:flex-start!important}
${R} .cl-send button.cl-go{width:58px!important;height:58px!important;padding:0!important;border-radius:50%!important;font-size:0!important;justify-content:center}
${R} .cl-send button.cl-go .cl-i{width:26px;height:26px}
${R}>.cl-foot{order:-1!important;grid-column:1;border:0;padding:0;align-self:center}
${R}>.cl-foot i{width:26px;height:26px}${R}>.cl-foot b{font-size:11.5px;font-weight:400;color:#a99bd0}
${R}>.cl-more{order:0!important;grid-column:2;justify-self:end;align-self:center}
${R}{grid-template-columns:minmax(0,1fr) auto!important;padding-bottom:calc(120px + env(safe-area-inset-bottom))!important}
${R}.cl-open>.cl-acts button,${R}.cl-open>.cl-clear,${R}.cl-open>.cl-image,${R}.cl-open>.cl-plan,${R}.cl-open>.vc-pause{grid-column:1/-1}
${R}>input{width:calc(100% - 68px)!important;justify-self:start;min-width:0}
${R}>.cl-foot>span{font-size:0;line-height:0}${R}>.cl-foot>span b{font-size:11.5px;line-height:1.4}
${R} .bubble.c8{min-width:250px}
body:has(.cl-head) #nav>button:nth-child(3) svg{width:34px!important;height:34px!important;padding:7px!important;box-sizing:border-box!important;box-shadow:none!important}
.mg-gone{display:none!important}
body:has(.cl-head) #nav{left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;border-radius:0!important;border-width:1px 0 0!important;box-shadow:none!important;padding-bottom:env(safe-area-inset-bottom)!important;background:#0b0322!important;box-sizing:border-box}
body:has(.cl-head) #nav>button:nth-child(3) svg{margin-top:0!important}
`));
const clock=s=>isFinite(s)&&s>0?'0:'+String(Math.round(s)).padStart(2,'0'):'';
const note=(b,t)=>{const n=b.querySelector('.c8-note');if(n)n.textContent=t};
const still=()=>{app.querySelectorAll('.c8-on').forEach(b=>b.classList.remove('c8-on'));app.querySelector('.cl-hero')?.classList.remove('c8-talking')};
const live=()=>[...app.querySelectorAll('.bubble.c8')].find(b=>b.dataset.t===current);
audio.onplaying=()=>{still();const b=live();if(!b)return;b.classList.add('c8-on');app.querySelector('.cl-hero')?.classList.add('c8-talking');note(b,'Tap reply to pause')};
audio.onpause=audio.onended=()=>{still();const b=live();if(b)note(b,'Tap reply to replay')};
audio.ontimeupdate=()=>{const b=live();if(!b||!audio.duration)return;b.querySelector('.c8-line b').style.width=100*audio.currentTime/audio.duration+'%';b.querySelector('.c8-time').textContent=clock(audio.duration)};
const stop=()=>{turn++;audio.pause()};
// iPhone only allows sound that starts from a tap, so wake the player on the tap itself.
const arm=()=>{stop();current=null;audio.src=SILENT;audio.play().catch(()=>{})};
async function speak(text){
  if(paused())return say('Chrissy voice is paused.');
  const mine=++turn;current=text;let url=made.get(text);
  if(!url){
    let b=live();if(b)note(b,'Loading her voice…');
    const {data,error}=await db.functions.invoke('chrissy-voice',{body:{text}});
    if(mine!==turn)return;b=live();
    if(error||!(data instanceof Blob)){if(b)note(b,'Voice is not available. The words are on screen.');return}
    url=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));made.set(text,url);
  }
  audio.src=url;audio.play().catch(()=>{const b=live();if(b)note(b,'Tap reply to play')});
}
function tap(text){
  if(current===text&&made.get(text)===audio.src){
    if(!audio.paused)return stop();
    if(audio.currentTime>0&&!audio.ended)return void audio.play();
  }
  speak(text);
}
function dress(b){
  const text=b.textContent;b.dataset.t=text;b.classList.add('c8');
  const C=['#ff5fc0','#c45bff','#7b6bff','#3f9dff'];
  const bars=Array.from({length:30},(_,i)=>{const bar=E('i');bar.style.cssText=`--h:${20+(i*37%23)*3.4}%;--c:${C[Math.floor(i/8)]};--d:${-(i%7)*.11}s`;return bar});
  b.append(E('div',{className:'c8-row'},E('span',{className:'c8-play'}),E('div',{className:'c8-wave'},...bars)),E('div',{className:'c8-line'},E('b')),
    E('div',{className:'c8-foot'},E('span',{className:'c8-note'},'Tap reply to replay'),E('span',{className:'c8-time'})));
  b.onclick=()=>tap(text);
}
const base=chrissy;
chrissy=async function(start){
  stop();current=null;await base(start);
  const head=app.querySelector('.cl-head');if(!head||head.querySelector('.c8-sub'))return;
  head.querySelector('h1').append(E('span',{className:'c8-sub'},'AI assistant • Ask me anything'));
  const hero=head.querySelector('.cl-hero');hero.querySelector('img').src='chrissy-008.jpg';hero.querySelector('img').alt='Chrissy, an AI character, waving';hero.append(E('span',{className:'c8-ring'}));
  const input=app.querySelector(':scope>input');input.placeholder='Message Chrissy...';input.enterKeyHint='send';
  const find=t=>[...app.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));
  const send=app.querySelector('.cl-send button.cl-go');send.ariaLabel='Send';
  const founder=me?.id===FOUNDER;
  const armSend=()=>{const t=input.value.trim();if(!t)return;pending=t;if(founder)arm()};
  send.addEventListener('click',armSend,true);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send.click()}});
  const vc=app.querySelector('.cl-talk'),mic=vc?.querySelector('button');
  if(mic){
    const label=()=>{const svg=mic.querySelector('svg'),span=mic.querySelector('.cl-sub')?.parentElement;if(!svg||!span)return;
      const on=/Stop|Listening/.test(span.firstChild.textContent),title=on?'Listening…':'Tap to talk',sub=on?'Tap to stop':'Tap and Chrissy will listen';
      if(span.firstChild.textContent!==title)span.firstChild.textContent=title;
      const s=span.querySelector('.cl-sub');if(s.textContent!==sub)s.textContent=sub;
      if(!svg.dataset.m){svg.dataset.m=1;svg.innerHTML='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'}};
    label();new MutationObserver(label).observe(mic,{childList:true,subtree:true,characterData:true});
    vc.addEventListener('click',e=>{
      if(!(window.SpeechRecognition||window.webkitSpeechRecognition)){e.stopImmediatePropagation();const d=vc.querySelector('.vc-rec');if(d)d.textContent='Voice not available on this phone. Type instead.';return}
      if(founder)arm()},true);
  }
  if(!app.querySelector('.bubble'))app.querySelector('.cl-chat')?.append(E('div',{className:'bubble'},"Hey, I'm Chrissy, your AI. Ready when you are. What are we creating today?"));
  let heard='';
  const watch=()=>{
    for(const b of app.querySelectorAll('button'))if(/^(Her voice|Play her voice|Loading)$/.test(b.textContent)&&!b.classList.contains('mg-gone'))b.classList.add('mg-gone');
    const dot=app.querySelector('.vc-rec'),said=dot?.textContent.startsWith('Check the words');
    dot?.classList.toggle('c8-hide',!!said);
    // Spoken words are finished: send them.
    if(said&&input.value.trim()&&heard!==input.value){heard=input.value;pending=input.value.trim();send.click()}
    if(!dot?.textContent)heard='';
    if(!founder)return;
    const list=[...app.querySelectorAll('.cl-chat .bubble')];
    for(const b of list)if(!b.classList.contains('me')&&!b.classList.contains('c8')&&b.textContent!=='Chrissy is thinking…'&&!b.textContent.startsWith("Hey, I'm Chrissy, your AI."))dress(b);
    const last=list.at(-1),ask=list.at(-2);
    if(pending&&last?.dataset.t&&ask?.classList.contains('me')&&ask.textContent===pending){pending=null;speak(last.dataset.t)}
  };
  watch();new MutationObserver(watch).observe(app,{childList:true,subtree:true,characterData:true});
  if(app.querySelectorAll('.cl-chat .bubble').length<3)scrollTo(0,0);
};
})();
