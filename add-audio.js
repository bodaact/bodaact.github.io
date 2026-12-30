// Add audio, from 008's screen. Song search uses Apple's own search: its 30-second clips only preview a song and link to it
// (Apple does not allow them as sound in videos). Your own recording or file does go into the video. Add-only.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let audio=null,rec=null;
const stop=()=>{audio?.pause();audio=null};
const read=()=>{try{return JSON.parse(localStorage.mgSavedSongs||'[]')}catch{return[]}};
const keep=list=>{try{localStorage.mgSavedSongs=JSON.stringify(list.slice(-50))}catch{}};
const safe=u=>/^https:\/\/[\w.-]+\.(apple\.com|mzstatic\.com)\//.test(u||'')?u:'';
// Opens the story camera on its Music panel, and hands it a file if there is one.
const toCamera=async file=>{
  stop();window.mgCamMode=window.mgCamMode||'STORY';await camera();await wait(600);
  app.querySelector('[aria-label="Story Music"]')?.click();await wait(300);
  if(!file)return say('Tick "I own this music", then tap My song.');
  const own=app.querySelector('.mg-music label input'),input=app.querySelector('input[accept="audio/*"]');
  if(!own||!input)return say('Open Music in the camera and choose your file.');
  own.checked=true;const d=new DataTransfer();d.items.add(file);input.files=d.files;input.dispatchEvent(new Event('change',{bubbles:true}));
};
const songRow=s=>{
  const saved=()=>read().some(x=>x.id===s.id);
  const heart=B(saved()?'♥':'♡',()=>{keep(saved()?read().filter(x=>x.id!==s.id):[...read(),s]);heart.textContent=saved()?'♥':'♡'});heart.setAttribute('aria-label','Save '+s.title);
  const play=B('▶',()=>{const mine=audio?.src===s.preview&&!audio.paused;stop();app.querySelectorAll('.mg-pv').forEach(x=>x.textContent='▶');if(mine)return;
    audio=new Audio(s.preview);audio.onended=()=>play.textContent='▶';play.textContent='❚❚';return audio.play()},'mg-pv');play.setAttribute('aria-label','Preview '+s.title);
  return E('div',{className:'mg-song'},E('img',{src:s.cover,alt:''}),E('div',{},E('b',{},s.title),E('small',{},s.artist),
    E('a',{href:s.link,target:'_blank',rel:'noopener noreferrer'},'Listen on Apple Music')),heart,play);
};
const addAudio=(tab='Songs')=>{
  stop();if(rec?.state==='recording')rec.stop();
  const body=E('div',{className:'mg-au'});let turn=0,timer;
  const row=songRow;
  const find=async(q,list)=>{
    const mine=++turn;if(!q)return list.replaceChildren();
    list.replaceChildren(E('p',{className:'note'},'Searching…'));
    try{const r=await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=25&term='+encodeURIComponent(q));const d=await r.json();if(mine!==turn)return;
      const songs=(d.results||[]).map(s=>({id:s.trackId,title:s.trackName,artist:s.artistName,cover:safe(s.artworkUrl100),preview:safe(s.previewUrl),link:safe(s.trackViewUrl)})).filter(s=>s.preview&&s.link);
      list.replaceChildren(...(songs.length?[...songs.map(row),E('p',{className:'note'},'Previews provided courtesy of iTunes.')]:[E('p',{className:'note'},'No songs found.')]));
    }catch{if(mine===turn)list.replaceChildren(E('p',{className:'note'},'Song search did not load. Use Search anything to look on Apple Music or Spotify.'))}
  };
  const top=async list=>{
    const mine=++turn;list.replaceChildren(E('p',{className:'note'},'Loading songs…'));
    try{const d=await (await fetch('https://itunes.apple.com/us/rss/topsongs/limit=25/json')).json();if(mine!==turn)return;
      const songs=(d.feed?.entry||[]).map(x=>({id:+x.id.attributes['im:id'],title:x['im:name'].label,artist:x['im:artist'].label,cover:safe(x['im:image']?.at(-1)?.label),
        preview:safe(x.link?.find(l=>l.attributes.type?.startsWith('audio'))?.attributes.href),link:safe(x.link?.find(l=>l.attributes.rel==='alternate')?.attributes.href)})).filter(s=>s.preview&&s.link);
      if(!songs.length)throw 0;
      list.replaceChildren(E('b',{},'Top songs right now'),...songs.map(row),E('p',{className:'note'},'Previews provided courtesy of iTunes. Songs here are for listening, not for your videos.'));
    }catch{if(mine===turn)find('top hits',list)}
  };
  if(tab==='Songs'){
    const input=E('input',{placeholder:'Search songs, artists…',ariaLabel:'Search songs',maxLength:80,enterKeyHint:'search'}),list=E('div',{});
    input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>input.value.trim()?find(input.value.trim(),list):top(list),450)};
    body.append(input,list);top(list);
  }else if(tab==='Saved'){
    const list=read();body.append(...(list.length?list.map(row):[E('p',{className:'note'},'No saved songs yet. Tap ♡ on a song.')]));
  }else{
    const note=E('p',{className:'note'},'Teach a lesson, walk through a job, tell a joke, make your pitch or play your own sound. Record it, then put it in a video.'),out=E('div',{});
    const button=B('● Record',async()=>{
      if(rec?.state==='recording')return rec.stop();
      if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return say('This browser cannot record.');
      let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return say('Allow the microphone to record.')}
      const type=['audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'',chunks=[];
      const r=rec=new MediaRecorder(stream,type?{mimeType:type}:{});
      r.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      const limit=setTimeout(()=>r.state==='recording'&&r.stop(),60000);
      r.onstop=()=>{clearTimeout(limit);stream.getTracks().forEach(t=>t.stop());button.textContent='● Record again';if(!button.isConnected||!chunks.length)return;
        const t=r.mimeType.split(';')[0]||type,file=new File(chunks,'my-sound.'+(t.includes('mp4')?'m4a':'webm'),{type:t});
        const el=E('audio',{controls:true,src:URL.createObjectURL(file)});
        out.replaceChildren(el,B('Use in my video (this is my own sound)',()=>toCamera(file),'p'))};
      r.start();button.textContent='■ Stop recording';
    },'p');
    body.append(note,button,out);
  }
  show(title('Add sound',home),
    E('div',{className:'mg-autabs'},...['Songs','My voice','Saved'].map(n=>B(n,()=>addAudio(n),n===tab?'on':''))),
    body,B('⬆ Import my own audio',()=>toCamera()));
  // Leaving this screen stops the preview and the recording.
  const watch=setInterval(()=>{if(body.isConnected)return;clearInterval(watch);stop();if(rec?.state==='recording')rec.stop()},400);
};
const baseShow=()=>{
  const search=app.querySelector(':scope>input[aria-label="Search anything"]');
  if(search&&!app.querySelector('.mg-songs'))search.after(B('♪ Add sound: songs or your voice',()=>addAudio(),'mg-songs'));
  const box=app.querySelector('.mg-music');
  if(box&&!box.querySelector('.mg-songs'))box.append(B('♪ Songs and your voice',()=>addAudio(),'mg-songs'));
};
new MutationObserver(()=>setTimeout(baseShow,140)).observe(app,{childList:true,subtree:true});
window.mgAddAudio=addAudio;
window.mgSongRows=async q=>{const r=await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=6&term='+encodeURIComponent(q));return ((await r.json()).results||[]).map(s=>({id:s.trackId,title:s.trackName,artist:s.artistName,cover:safe(s.artworkUrl100),preview:safe(s.previewUrl),link:safe(s.trackViewUrl)})).filter(s=>s.preview&&s.link).map(songRow)};
window.mgStopSound=()=>stop();
document.head.append(E('style',{},`
${P}.mg-songs{width:100%;margin:10px 0}
${P}.mg-autabs{display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px}
${P}.mg-autabs button{flex:none;width:auto;margin:0;padding:10px 15px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;color:#fff!important}
${P}.mg-autabs button.on{border-color:#FF2E9A!important;box-shadow:0 0 14px rgba(255,46,154,.6)!important}
${P}.mg-au input{width:100%;box-sizing:border-box;padding:14px 16px;font-size:16px}
${P}.mg-au audio{width:100%;margin:12px 0}
${P}.mg-song{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(139,92,255,.3)}
${P}.mg-song img{width:54px!important;height:54px!important;min-height:0;aspect-ratio:1!important;object-fit:cover;border-radius:12px;flex:none;margin:0}
${P}.mg-song>div{flex:1;min-width:0}
${P}.mg-song b,${P}.mg-song small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${P}.mg-song small{color:#B0A8D0;font-size:13px}
${P}.mg-song a{font-size:12px;color:#ff9ad5}
${P}.mg-song button{flex:none;width:44px;height:44px;min-height:0;margin:0;padding:0!important;border-radius:50%!important}
`));
})();
