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
const big=u=>u.replace(/\/\d+x\d+(?=bb)/,'/600x600');
const ARTISTS=['King Beamo','Dave East','Jim Jones','Max B','French Montana','Brent Faiyaz','Vory','Lil Baby','Ice Spice','Fivio Foreign','SZA','Summer Walker','Pop Smoke','50 Cent','Michael Jackson'];
const ALIAS={beamo:'King Beamo',capo:'Jim Jones',brent:'Brent Faiyaz',french:'French Montana',biggie:'The Notorious B.I.G.',pac:'Tupac'};
const clock=ms=>{const t=Math.round(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const songRow=s=>{
  const saved=()=>read().some(x=>x.id===s.id);
  const heart=B(saved()?'♥':'♡',()=>{keep(saved()?read().filter(x=>x.id!==s.id):[...read(),s]);heart.textContent=saved()?'♥':'♡';heart.classList.toggle('mg-saved',saved())});heart.classList.toggle('mg-saved',saved());heart.setAttribute('aria-label','Save '+s.title);
  const play=B('▶',()=>{const mine=audio?.src===s.preview&&!audio.paused;stop();app.querySelectorAll('.mg-pv').forEach(x=>x.textContent='▶');if(mine)return;
    audio=new Audio(s.preview);audio.onended=()=>play.textContent='▶';play.textContent='❚❚';return audio.play()},'mg-pv');play.setAttribute('aria-label','Preview '+s.title);
  return E('div',{className:'mg-song'},E('img',{src:big(s.cover||'')||'mg-mark.png',alt:'',onerror:e=>{e.target.onerror=null;e.target.src='mg-mark.png'}}),E('div',{},E('b',{},s.title),E('span',{className:'mg-by'},E('small',{},s.artist),s.ms?E('small',{},clock(s.ms)):null,s.ex?E('span',{className:'mg-ex',title:'Explicit',ariaLabel:'Explicit'},'E'):null,E('span',{className:'preview-only'},'Preview only')),
    E('a',{href:s.link,target:'_blank',rel:'noopener noreferrer'},'Listen on Apple Music')),heart,play);
};
const addAudio=(tab='Songs')=>{
  stop();if(rec?.state==='recording')rec.stop();
  const body=E('div',{className:'mg-au'});let turn=0,timer;
  const row=songRow;
  // Apple returns at most 200 songs for one search, so we ask for all 200 and show 50 at a time.
  const variants=q=>{const c=q.trim(),plain=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.'\u2019]/g,''),first=c.split(/\s+/)[0];
    return [...new Set([ALIAS[c.toLowerCase()]||c,c,first.length>2?first:c,plain])].filter(Boolean)};
  const find=async(q,list)=>{
    const mine=++turn;if(!q)return list.replaceChildren();
    list.replaceChildren(E('p',{className:'note'},'Searching…'));
    try{
      let songs=[],used=q;
      for(const v of variants(q)){
        const d=await (await fetch('https://itunes.apple.com/search?media=music&entity=song&explicit=Yes&limit=200&term='+encodeURIComponent(v))).json();if(mine!==turn)return;
        songs=(d.results||[]).map(s=>({id:s.trackId,title:s.trackName,artist:s.artistName,cover:safe(s.artworkUrl100),preview:safe(s.previewUrl),link:safe(s.trackViewUrl),ex:s.trackExplicitness==='explicit',ms:s.trackTimeMillis||0})).filter(s=>s.preview&&s.link);
        if(songs.length){used=v;break}
      }
      if(!songs.length)return list.replaceChildren(E('p',{className:'note'},'We could not find '+q+' in the catalog yet. Try another spelling, or upload your own recording.'),B('Upload my song',()=>toCamera(),'p'));
      const seen=new Map();for(const x of songs){const k=(x.title+'|'+x.artist).toLowerCase();if(!seen.has(k)||(x.ex&&!seen.get(k).ex))seen.set(k,x)}
      const want=used.toLowerCase(),all=[...seen.values()].sort((a,b)=>(b.artist.toLowerCase()===want)-(a.artist.toLowerCase()===want));
      const rows=E('div',{}),more=B('Load more songs',()=>page(),'p mg-more');let n=0;
      const page=()=>{rows.append(...all.slice(n,n+50).map(row));n+=50;more.hidden=n>=all.length};page();
      list.replaceChildren(...(used.toLowerCase()===q.toLowerCase()?[]:[E('p',{className:'note'},'Showing results for '+used+'.')]),rows,more,E('p',{className:'note'},'Previews provided courtesy of iTunes.'));
    }catch{if(mine===turn)list.replaceChildren(E('p',{className:'note'},'Song search did not load. Wait a minute and try again.'))}
  };
  const top=async list=>{
    const mine=++turn;list.replaceChildren(E('p',{className:'note'},'Loading songs…'));
    try{const d=await (await fetch('https://itunes.apple.com/us/rss/topsongs/limit=50/json')).json();if(mine!==turn)return;
      const songs=(d.feed?.entry||[]).map(x=>({id:+x.id.attributes['im:id'],title:x['im:name'].label,artist:x['im:artist'].label,cover:safe(x['im:image']?.at(-1)?.label),
        preview:safe(x.link?.find(l=>l.attributes.type?.startsWith('audio'))?.attributes.href),link:safe(x.link?.find(l=>l.attributes.rel==='alternate')?.attributes.href)})).filter(s=>s.preview&&s.link);
      if(!songs.length)throw 0;
      list.replaceChildren(E('b',{},'Top songs right now'),...songs.map(row),E('p',{className:'note'},'Previews provided courtesy of iTunes. Songs here are for listening, not for your videos.'));
    }catch{if(mine===turn)find('top hits',list)}
  };
  if(tab==='Songs'){
    const input=E('input',{placeholder:'Search songs, artists…',ariaLabel:'Search songs',maxLength:80,enterKeyHint:'search'}),list=E('div',{});
    input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>input.value.trim()?find(ALIAS[input.value.trim().toLowerCase()]||input.value.trim(),list):top(list),450)};
    const chips=E('div',{className:'mg-autabs mg-artists'});
    const names=l=>{chips.replaceChildren(...l.map(n=>B(n,()=>{input.value=n;input.oninput()})));chips.scrollLeft=0};
    names(ARTISTS);
    const G=window.mgGenres||{},every=[...new Set(Object.values(G).flat())].sort((a,b)=>a.localeCompare(b));
    const genres=E('div',{className:'mg-autabs mg-genres'},B('A-Z',()=>{az.hidden=!az.hidden}),...['Our picks',...Object.keys(G)].map(n=>B(n,()=>names(G[n]||ARTISTS))));
    const az=E('div',{className:'mg-autabs mg-az'},...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l=>B(l,()=>{const m=every.filter(n=>n.replace(/^The /,'').normalize('NFD')[0].toUpperCase()===l);
      if(m.length)names(m);else say('No artists under '+l+' in the list yet. Type the name in search.')})));
    const S=window.mgSpots||{},spots=E('div',{className:'mg-autabs mg-spots'},...Object.keys(S).map(n=>B(n,()=>names(S[n]))));
    const saved=E('div',{className:'mg-savedrow'});
    const drawSaved=()=>{const l=read().slice().reverse();saved.replaceChildren(...(l.length?[E('b',{},'Saved sounds'),E('div',{className:'mg-autabs'},...l.map(x=>B(x.title,()=>{input.value=x.title+' '+x.artist;input.oninput()})))]:[]))};
    drawSaved();list.addEventListener('click',()=>setTimeout(drawSaved));
    az.hidden=true;
    body.append(saved,input,spots,genres,az,chips,list);top(list);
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
${P}.mg-song .preview-only{flex:none;font-size:.62rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#ffb3e2;border:1px solid rgba(255,47,179,.5);padding:3px 8px;border-radius:999px}
:root[data-theme=clean-light] ${P}.mg-song .preview-only{color:#9d174d}
${P}.mg-song .mg-by{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0}
${P}.mg-song .mg-by small{min-width:0}
${P}.mg-az button{min-width:44px}
${P}.mg-more{width:100%;margin:12px 0}
${P}.mg-song button.mg-saved{color:#ff2fb3!important;border-color:#ff2fb3!important}
${P}.mg-savedrow .mg-autabs button{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${P}.mg-song .mg-ex{flex:none;font-size:10px;font-weight:800;line-height:1;padding:3px 5px;border-radius:4px;background:#B0A8D0;color:#16102E}
${P}.mg-au{padding-bottom:12px}
body:has(#app .mg-au) #app{padding-bottom:150px!important}
${P}.mg-song button{flex:none;width:44px;height:44px;min-height:0;margin:0;padding:0!important;border-radius:50%!important}
`));
})();
