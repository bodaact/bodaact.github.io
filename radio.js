// MG Radio screen. No MG Originals are on air yet, so nothing is shown as live. Members can play a list of their own song files.
// Apple previews are not queued here: Apple's terms do not allow them as entertainment on their own.
(()=>{
const STATIONS=['My Generation Mix','Hip-Hop','R&B','Jazz','Soul','Rock','Pop','Harlem','Table Picks','Afrobeats','Latin','Electronic','Country','Reggae / Dancehall'];
document.head.append(E('style',{},`
#app>.rd-open{display:block!important;flex:none;order:0}
.rd-open{display:block;width:calc(100% - 8px);margin:8px 4px;padding:13px;border-radius:16px;font-weight:800}
.rd{display:block}.rd-tag{display:inline-block;margin:0 0 8px;padding:4px 12px;border-radius:999px;border:1px solid #d946ef;font-weight:800;font-size:12px}
.rd-card{border:1px solid rgba(139,92,255,.6);border-radius:24px;padding:16px;background:#140b2e;color:#fff;text-align:center}
.rd-art{width:min(100%,260px);aspect-ratio:1;margin:0 auto;border-radius:20px;border:1px solid rgba(217,70,239,.6);display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#8a1fd1,#14082e 72%)}
.rd-art img{width:55%}.rd-card h2{margin:12px 0 2px;color:#fff;overflow-wrap:anywhere}.rd-card p{margin:0;color:#c4a5ff}
.rd-wave{display:flex;align-items:center;justify-content:space-between;height:56px;margin:12px 0 2px;cursor:pointer}
.rd-wave i{width:3px;border-radius:3px;background:#4b2c85}.rd-wave i.on{background:linear-gradient(#8b5cff,#ff2fb3)}
.rd-time{display:flex;justify-content:space-between;font-size:12px;color:#b8a9e0}
.rd-ctl{display:flex;justify-content:space-around;align-items:center;margin:8px 0}
.rd .rd-ctl button{width:52px;height:52px;min-height:0;padding:0!important;border-radius:50%!important;font-size:20px}
.rd .rd-ctl button.rd-play{width:76px;height:76px;font-size:28px}
.rd-two{display:flex;gap:8px}.rd-two button{flex:1;margin:0}
.rd button:disabled{opacity:.45}
.rd .rd-list button{display:block;width:100%;margin:4px 0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rd .rd-list button[aria-current=true]{outline:2px solid #d946ef}
.rd-st{display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px;scrollbar-width:none}.rd .rd-st button{flex:none}
.rd .rd-st button[aria-pressed=true]{outline:2px solid #d946ef}
`));
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function radio(){
  let audio=null,file=null,station=STATIONS[0],list=[],at_=0;
  const name=E('h2',{},'No songs on air yet'),by=E('p',{},station),note=E('p',{className:'note'},'No songs are shared on MG Radio yet. Add songs from your phone and they play one after another, only for you.');
  const bars=Array.from({length:40},(_,i)=>E('i',{style:'height:'+(12+Math.round(38*Math.abs(Math.sin(i*1.7)*Math.cos(i*.45))))+'px'})),wave=E('div',{className:'rd-wave'},...bars);
  const at=E('span',{},'0:00'),left=E('span',{},'0:00');
  const off=b=>{b.disabled=true;return b};
  const play=off(B('▶',()=>audio.paused?audio.play():audio.pause(),'p rd-play'));play.setAttribute('aria-label','Play or pause');
  const prev=off(B('⏮',()=>{audio.currentTime=0}));prev.setAttribute('aria-label','Start over');
  const next=off(B('⏭',()=>load(at_+1)));next.setAttribute('aria-label','Next');
  const heart=off(B('♡',()=>{}));heart.setAttribute('aria-label','Save');
  const share=B('↗',async()=>{const d={title:'MG Radio',url:location.origin};if(navigator.share)await navigator.share(d).catch(()=>{});else{await navigator.clipboard.writeText(d.url);say('Link copied.')}});share.setAttribute('aria-label','Share MG');
  // B() re-enables a button after a tap, so the unavailable ones are never tapped while disabled.
  const use=off(B('♪ Use this sound',()=>mgUseOwnSound(file),'p'));
  const tip=off(B('Tip artist · Soon',()=>{}));
  const input=E('input',{type:'file',accept:'audio/*',multiple:true,hidden:true,ariaLabel:'My songs'}),queue=E('div',{className:'rd-list'});
  const title_=f=>f.name.replace(/\.[^.]+$/,'');
  const draw=()=>queue.replaceChildren(...list.map((f,i)=>{const b=B((i+1)+'. '+title_(f),()=>load(i));b.setAttribute('aria-current',i===at_);return b}));
  // One audio element for the whole list, so the phone lets the next song start by itself.
  const load=i=>{if(!list.length)return;at_=(i+list.length)%list.length;const f=file=list[at_];
    if(!audio)audio=new Audio();else{audio.pause();URL.revokeObjectURL(audio.src)}audio.src=URL.createObjectURL(f);
    name.textContent=title_(f);by.textContent='Your song '+(at_+1)+' of '+list.length+' · only you can hear it here';draw();
    audio.onended=()=>load(at_+1);
    audio.ontimeupdate=()=>{const d=audio.duration||0,x=d?audio.currentTime/d:0;bars.forEach((b,i)=>b.classList.toggle('on',i/bars.length<x));at.textContent=clock(audio.currentTime);left.textContent='-'+clock(Math.max(0,d-audio.currentTime))};
    audio.onplay=()=>play.textContent='❚❚';audio.onpause=()=>play.textContent='▶';
    for(const b of [play,prev,use])b.disabled=false;next.disabled=list.length<2;audio.play().catch(()=>{})};
  input.onchange=()=>{const f=[...input.files];if(!f.length)return;const first=!list.length;list.push(...f);input.value='';
    if(first)load(0);else{next.disabled=list.length<2;by.textContent='Your song '+(at_+1)+' of '+list.length+' · only you can hear it here';draw()}};
  wave.onclick=e=>{if(!audio?.duration)return;const r=wave.getBoundingClientRect();audio.currentTime=audio.duration*(e.clientX-r.left)/r.width};
  const stations=E('div',{className:'rd-st'},...STATIONS.map(n=>{const b=B(n,()=>{station=n;[...stations.children].forEach(c=>c.setAttribute('aria-pressed',c===b));if(!file)by.textContent=n});b.setAttribute('aria-pressed',n===station);return b}));
  const box=E('div',{className:'rd'},E('span',{className:'rd-tag'},'Coming soon'),
    E('div',{className:'rd-card'},E('div',{className:'rd-art'},E('img',{src:mgNoArt,alt:''})),name,by,wave,E('div',{className:'rd-time'},at,left),
      E('div',{className:'rd-ctl'},heart,prev,play,next,share),E('div',{className:'rd-two'},use,tip)),
    B('Add my songs',()=>input.click(),'rd-open'),input,queue,note,E('h3',{},'Stations'),stations,E('p',{className:'note'},'Hosted by: no host yet'));
  show(title('MG Radio',home),box);
  const watch=setInterval(()=>{if(box.isConnected)return;clearInterval(watch);audio?.pause()},400);
}
window.mgRadio=radio;
const add=()=>{
  const open=()=>B('MG Radio',radio,'p rd-open');
  const home=app.querySelector(':scope>.stories');if(home&&!app.querySelector(':scope>.rd-open'))home.after(open());
  const au=app.querySelector(':scope>.mg-autabs');if(au&&!app.querySelector(':scope>.rd-open'))au.before(open());
};
new MutationObserver(add).observe(app,{childList:true});add();
})();
