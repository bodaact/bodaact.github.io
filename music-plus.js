// Music by link (the company's own player, nothing is copied), an "I own this music" box, and trim and mix for your own songs. Add-only.
(()=>{
const find=text=>{
  for(const raw of String(text||'').match(/https:\/\/[^\s<>"']+/g)||[]){
    let u;try{u=new URL(raw)}catch{continue}
    const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname;let m;
    if(h==='open.spotify.com'&&(m=p.match(/^\/(?:intl-\w+\/)?(track|album|playlist|episode)\/(\w+)/)))return{name:'Spotify',height:152,src:`https://open.spotify.com/embed/${m[1]}/${m[2]}`};
    if(h==='music.apple.com'&&p.length>4)return{name:'Apple Music',height:175,src:'https://embed.music.apple.com'+p+u.search};
    const yt=h==='youtu.be'?p.slice(1):(h==='youtube.com'||h==='music.youtube.com')?(u.searchParams.get('v')||p.match(/^\/shorts\/([\w-]+)/)?.[1]):'';
    if(/^[\w-]{6,20}$/.test(yt||''))return{name:'YouTube',height:200,src:'https://www.youtube-nocookie.com/embed/'+yt};
    if(h==='soundcloud.com'&&p.length>2)return{name:'SoundCloud',height:166,src:'https://w.soundcloud.com/player/?auto_play=false&color=%23ff2e9a&url='+encodeURIComponent(u.href)};
    if(h==='deezer.com'&&(m=p.match(/^\/(?:\w\w\/)?(track|album|playlist)\/(\d+)/)))return{name:'Deezer',height:150,src:`https://widget.deezer.com/widget/dark/${m[1]}/${m[2]}`};
  }
  return null;
};
const player=f=>{const el=E('iframe',{src:f.src,title:f.name+' player',loading:'lazy'});el.setAttribute('allow','autoplay; encrypted-media');el.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation');el.style.cssText='width:100%;border:0;border-radius:16px;margin-top:8px;height:'+f.height+'px';return el};
// A music link in a post gets a Play button. The player loads only when it is tapped.
const baseCard=card;
card=function(p,again){
  const a=baseCard(p,again),f=find(p.caption),bio=a.querySelector(':scope>.bio');
  if(f){const box=E('div',{className:'mg-play'});box.style.cssText='padding:8px 12px 0';const go=B('▶ Play from '+f.name,()=>{go.replaceWith(player(f))});box.append(go);bio?bio.after(box):a.append(box)}
  return a;
};
// ---- Trim and mix an uploaded song.
let ac=null,song=null,preview=null,voice=.35;
const stopPreview=()=>{try{preview?.stop()}catch{}preview=null};
const hand=(input,file)=>{const d=new DataTransfer();d.items.add(file);input.files=d.files;input.dataset.trimmed='1';input.dispatchEvent(new Event('change',{bubbles:true}))};
const wav=(data,rate)=>{
  const view=new DataView(new ArrayBuffer(44+data.length*2)),text=(at,t)=>[...t].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
  text(0,'RIFF');view.setUint32(4,36+data.length*2,true);text(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,data.length*2,true);
  data.forEach((x,i)=>view.setInt16(44+i*2,Math.max(-1,Math.min(1,x))*32767,true));
  return new File([view.buffer],'song-part.wav',{type:'audio/wav'});
};
// How loud each thirtieth of a second is, from 0 to 1. Used to pulse the picture on the beat.
const shape=(data,rate)=>{const step=Math.floor(rate/30),out=[];for(let i=0;i<data.length;i+=step){let sum=0,n=0;for(let j=i;j<i+step&&j<data.length;j+=8,n++)sum+=data[j]*data[j];out.push(Math.sqrt(sum/n))}const top=Math.max(...out,.001);return out.map(x=>x/top)};
async function openTrim(file,input,host){
  stopPreview();host.replaceChildren(E('p',{className:'note'},'Reading your song…'));
  let buf;try{ac=ac||new AudioContext();ac.resume();buf=await ac.decodeAudioData(await file.arrayBuffer())}
  catch{host.replaceChildren(E('p',{className:'note'},'Trimming did not work for this file, so the whole song is used.'));return hand(input,file)}
  const rate=buf.sampleRate,all=buf.getChannelData(0),right=buf.numberOfChannels>1?buf.getChannelData(1):all,mono=new Float32Array(all.length);
  for(let i=0;i<all.length;i++)mono[i]=(all[i]+right[i])/2;
  const total=buf.duration,range=(label,min,max,step,value)=>{const out=E('b',{}),el=E('input',{type:'range',min,max,step,value,ariaLabel:label});return{el,out,node:E('div',{},E('span',{},label+' '),out,el)}};
  const start=range('Start',0,Math.max(0,total-5),.1,0),len=range('Length',Math.min(5,total),Math.min(60,total),1,Math.min(15,total)),music=range('Music volume',0,1,.05,.8),mic=range('Voice volume',0,1,.05,voice);
  const cv=E('canvas',{width:600,height:90}),g=cv.getContext('2d'),peaks=shape(mono,rate);
  const draw=()=>{const a=+start.el.value,b=a+ +len.el.value;g.clearRect(0,0,600,90);
    for(let i=0;i<600;i+=3){const h=Math.max(3,peaks[Math.floor(i/600*peaks.length)]*84),t=i/600*total;g.fillStyle=t>=a&&t<=b?'#ff2e9a':'#4a2a8a';g.fillRect(i,(90-h)/2,2,h)}
    start.out.textContent=a.toFixed(1)+'s';len.out.textContent=Math.round(+len.el.value)+'s';music.out.textContent=Math.round(music.el.value*10);mic.out.textContent=Math.round(mic.el.value*10)};
  const part=()=>mono.slice(Math.floor(+start.el.value*rate),Math.floor((+start.el.value+ +len.el.value)*rate));
  const play=B('▶ Preview',()=>{if(preview){stopPreview();play.textContent='▶ Preview';return}
    ac.resume();const gain=ac.createGain();gain.gain.value=+music.el.value;preview=ac.createBufferSource();preview.buffer=buf;preview.connect(gain).connect(ac.destination);
    preview.onended=()=>{preview=null;play.textContent='▶ Preview'};preview.start(0,+start.el.value,+len.el.value);play.textContent='■ Stop'});
  const loud=B('✦ Loudest part',()=>{const size=Math.round(+len.el.value*30);let sum=0,best=0,at=0;for(let i=0;i<peaks.length;i++){sum+=peaks[i];if(i>=size)sum-=peaks[i-size];if(i>=size-1&&sum>best){best=sum;at=i-size+1}}start.el.value=Math.min(at/30,+start.el.max);draw()});
  const use=B('✓ Use this part',()=>{stopPreview();const cut=part(),v=+music.el.value;voice=+mic.el.value;
    song={shape:shape(cut,rate),from:performance.now(),held:0};
    hand(input,wav(cut.map(x=>x*v),rate));
    host.replaceChildren(E('p',{className:'note'},'Using '+Math.round(cut.length/rate)+' seconds. Beat Pulse now follows your song.'),B('Change the part',()=>openTrim(file,input,host)))},'p');
  for(const r of[start,len,music,mic])r.el.oninput=()=>{stopPreview();play.textContent='▶ Preview';draw()};
  host.replaceChildren(E('b',{},'Trim and mix'),cv,start.node,len.node,music.node,mic.node,E('div',{},play,loud,use));draw();
}
window.mgBeatLevel=()=>song&&!song.held?song.shape[Math.floor((performance.now()-song.from)/1000*30)%song.shape.length]:null;
// Recording restarts the song, and the voice is turned down to the level picked.
const tracks=window.mgAudioTracks;
if(tracks)window.mgAudioTracks=stream=>{
  if(!song)return tracks(stream);
  song.from=performance.now();song.held=0;
  if(voice<1&&stream.getAudioTracks().length)try{ac.resume();const gain=ac.createGain(),out=ac.createMediaStreamDestination();gain.gain.value=voice;ac.createMediaStreamSource(stream).connect(gain).connect(out);return tracks(out.stream)}catch{}
  return tracks(stream);
};
const pause=window.mgSongPause,resume=window.mgSongResume;
window.mgSongPause=()=>{pause?.();if(song&&!song.held)song.held=performance.now()};
window.mgSongResume=()=>{resume?.();if(song?.held){song.from+=performance.now()-song.held;song.held=0}};
const baseCamera=camera;
camera=async function(){
  await baseCamera();
  const studio=app.querySelector('.studio'),sheet=studio?.querySelector('.cs-sheet'),head=sheet?.querySelector('.cs-head');if(!head)return;
  const own=E('input',{type:'checkbox'}),link=E('input',{type:'url',placeholder:'Paste a Spotify, Apple, YouTube, SoundCloud or Deezer link',ariaLabel:'Music link'}),out=E('div',{}),info=E('p',{className:'note'},'Links only play here. They are not saved into your video.');
  const box=E('div',{className:'mg-music',hidden:true},E('b',{},'Add music'),link,
    B('Play link',()=>{const f=find(link.value.trim());out.replaceChildren(f?player(f):'');info.textContent=f?'Playing from '+f.name+'. Not saved into your video.':'That link is not supported. Try Spotify, Apple, YouTube, SoundCloud or Deezer.'}),
    out,info,E('label',{},own,' I own this music or have a license to use it'),E('p',{className:'note'},'Tick the box before you add your own song below. Your own song is saved into the video.'));
  head.after(box);
  const trim=E('div',{className:'mg-trim'});box.append(trim);
  song=null;
  // Uploading a song needs the box ticked first. Then pick the part to use.
  sheet.addEventListener('change',e=>{
    const input=e.target;if(!input.matches('input[accept="audio/*"]'))return;
    if(input.dataset.trimmed){delete input.dataset.trimmed;return}
    e.stopImmediatePropagation();
    const file=input.files[0];input.value='';if(!file)return;
    if(!own.checked)return say('Tick "I own this music" first.');
    if(file.size>30e6)return say('Choose a song under 30 MB.');
    openTrim(file,input,trim);
  },true);
  // Picking one of the built-in beats drops the song, so the pulse stops following it.
  sheet.addEventListener('click',e=>{if(/No beat|Pulse|Bounce|Royal|Chrissy beat/.test(e.target.closest('button')?.textContent||''))song=null},true);
  const sync=()=>{box.hidden=head.querySelector('b').textContent!=='Audio';if(box.hidden)out.replaceChildren()};
  new MutationObserver(sync).observe(head.querySelector('b'),{childList:true,characterData:true,subtree:true});
  new MutationObserver(()=>{if(sheet.hidden){out.replaceChildren();stopPreview()}}).observe(sheet,{attributes:true,attributeFilter:['hidden']});sync();
};
window.mgFindMusic=find;
document.head.append(E('style',{},`#app .mg-trim canvas{width:100%;height:70px;background:#16102E;border-radius:14px;margin:8px 0}#app .mg-trim input[type=range]{width:100%;accent-color:#ff2e9a}#app .mg-trim button{width:auto;margin:6px 6px 0 0}#app .mg-music input[type=url]{width:100%;margin:8px 0;padding:11px;border-radius:12px;font-size:16px}#app .mg-music label{display:flex;gap:8px;align-items:center;margin-top:10px}#app .mg-music label input{width:auto}`));
})();
