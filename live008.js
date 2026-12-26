// Live (test) and a real Edit profile screen. Add-only: the old Events screen is still one tap away.
(()=>{
let room=null,fx=null;
const load=()=>window.LivekitClient?Promise.resolve():new Promise((ok,no)=>{const s=E('script',{src:'https://cdn.jsdelivr.net/npm/livekit-client@2/dist/livekit-client.umd.min.js'});s.onload=ok;s.onerror=()=>{s.remove();no(Error('Live did not load. Check your connection.'))};document.head.append(s)});
async function call(body){
  const {data,error}=await db.functions.invoke('live',{body});
  if(error){let m='Live is not available right now.';try{m=(await error.context.json()).error||m}catch{}throw Error(m)}
  return data;
}
async function stop(host){const r=room;room=null;fx?.stop();fx=null;if(!r)return;await r.disconnect();if(host)await call({action:'end'}).catch(()=>{})}
async function lobby(events){
  await stop();
  const name=field('Live title'),list=E('div',{}),note=E('p',{className:'note'},'Live is in testing. Anyone signed in to MG-CORE can watch. Video goes through LiveKit. Do not show anyone who has not agreed.');
  show(title('Live',home),name,E('div',{className:'two'},B('🔴 Go Live',()=>go(true,{action:'start',title:name.value.trim()},events),'p')),note,E('h3',{},'Live now'),list,events?B('Events',events):null);
  try{const {rooms}=await call({action:'list'});list.replaceChildren(...rooms.length?rooms.map(r=>E('div',{className:'two'},B('▶ '+r.username+': '+r.title+' · '+r.watching+' watching',()=>go(false,{action:'join',room:r.room},events)))):[E('p',{},'Nobody is live right now.')])}
  catch(e){list.replaceChildren(E('p',{},e.message))}
}
async function go(host,body,events){
  await load();const {url:server,token}=await call(body);
  const L=window.LivekitClient,r=new L.Room({adaptiveStream:{pixelDensity:'screen'},dynacast:true,videoCaptureDefaults:{facingMode:'user',resolution:L.VideoPresets.h1080.resolution},publishDefaults:{videoEncoding:L.VideoPresets.h1080.encoding}});room=r;
  const video=E('video',{autoplay:true,playsInline:true,muted:host,className:'cam'}),sound=E('div',{}),count=E('b',{}),chat=E('div',{className:'lv-chat'}),input=field('Comment'),began=Date.now();
  let ended=false,mirrored=true;
  if(host)video.style.transform='scaleX(-1)';
  const line=(who,text)=>{chat.append(E('div',{},E('b',{},who+' '),text));while(chat.children.length>50)chat.firstChild.remove();chat.scrollTop=chat.scrollHeight};
  const tally=()=>count.textContent='🔴 LIVE · '+(host?r.remoteParticipants.size+' watching':'watching');
  const summary=()=>{if(ended)return;ended=true;const s=Math.round((Date.now()-began)/1000);show(title('Live ended',()=>lobby(events)),E('p',{},host?'You were live for '+Math.floor(s/60)+' min '+s%60+' s.':'This live has ended.'))};
  const finish=async()=>{await stop(host);summary()};
  r.on('trackSubscribed',t=>{if(t.kind==='video')t.attach(video);else sound.append(t.attach())});
  r.on('participantConnected',tally);r.on('participantDisconnected',tally);
  r.on('dataReceived',(bytes,p)=>{const text=new TextDecoder().decode(bytes).slice(0,200);if(!mine?.data(text,p))line(p?.name||'member',text)});
  r.on('disconnected',()=>{room=null;mine?.stop();if(video.isConnected)summary()});
  const hostId=host?me.id:String(body.room||'').slice(5);
  const mine=fx=window.mgRoom?.({r,L,host,hostId,video});
  const send=async text=>{await r.localParticipant.publishData(new TextEncoder().encode(text),{reliable:true});line('You',text);mine?.sent(text)};
  show(title(host?'You are live':'Watching',async()=>{await stop(host);await lobby(events)}),count,video,sound,mine?.node,chat,input,
    E('div',{className:'two'},B('Send',async()=>{const t=input.value.trim();if(t){await send(t.slice(0,200));input.value=''}},'p'),B('❤️',()=>send('❤️')),host?B('⇋ Mirror',()=>{mirrored=!mirrored;(mine?.view()||video).style.transform=mirrored?'scaleX(-1)':''}):B('🔊 Sound',()=>r.startAudio())),
    B(host?'End Live':'Leave',finish));
  try{await r.connect(server,token);if(host){
      let roomOn=false;
      if(mine)try{await r.localParticipant.setMicrophoneEnabled(true);await mine.start();roomOn=true}catch{mine.plain()}
      if(!roomOn){await r.localParticipant.enableCameraAndMicrophone();for(const p of r.localParticipant.videoTrackPublications.values())p.track?.attach(video)}
    }tally()}
  catch(e){await stop(host);ended=true;await lobby(events);throw Error(host?'Could not go live. Allow the camera and microphone, then try again.':'Could not join this live.')}
  // Leaving the screen any other way also ends it.
  const watch=setInterval(()=>{if(!video.isConnected){clearInterval(watch);if(room===r)stop(host)}},500);
}
addEventListener('pagehide',()=>room?.disconnect());
const old=profile;
profile=async function(id,isHome){
  await old(id,isHome);
  const live=[...app.querySelectorAll('.hi button')].find(b=>b.lastChild?.textContent==='Live');
  if(live){const events=live.onclick;live.onclick=run(()=>lobby(events));const badge=live.querySelector('.badge');if(badge)badge.textContent='TEST'}
  if(id!==me.id)return;
  const edit=[...app.querySelectorAll('button')].find(b=>b.textContent==='Edit profile');
  const form=[...app.querySelectorAll('button')].find(b=>b.textContent==='Save profile')?.parentElement.parentElement;
  if(!edit||!form)return;
  const open=()=>{form.hidden=false;show(title('Edit profile',()=>profile(me.id)),form)};
  edit.onclick=open;const ring=app.querySelector('.ring.big');if(ring)ring.onclick=open;
};
document.head.append(E('style',{textContent:'.lv-chat{max-height:26vh;overflow-y:auto;font-size:14px;padding:4px 0}'}));
})();
