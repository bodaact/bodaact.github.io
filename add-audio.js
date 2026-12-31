// Add audio, from 008's screen. Song search uses Apple's own search: its 30-second clips only preview a song and link to it
// (Apple does not allow them as sound in videos). Your own recording or file does go into the video. Add-only.
window.mgNoArt='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#2a1458"/><path d="M10 16V8l6-1.5v8" fill="none" stroke="#c4a5ff" stroke-width="1.5"/><circle cx="8.5" cy="16" r="1.8" fill="#c4a5ff"/><circle cx="14.5" cy="14.5" r="1.8" fill="#c4a5ff"/></svg>');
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
  stop();window.mgCamSong=file||null;await camera();
};
// The phone asks Apple first. If that fails, MG's own song-search server asks instead.
// Apple limits how often a phone may search, so each answer is kept while the page is open.
const answers=new Map();
const apple=async(term,limit)=>{const key=limit+':'+term.toLowerCase();if(answers.has(key))return answers.get(key);let d;
  try{const r=await fetch('https://itunes.apple.com/search?entity=song&explicit=Yes&limit='+limit+'&term='+encodeURIComponent(term));if(!r.ok)throw new Error(r.status);d=await r.json()}
  catch{const r=await db.functions.invoke('music-search',{body:{term,limit}});if(r.error||!r.data?.results)throw new Error('no songs');d=r.data}
  answers.set(key,d);return d};
const big=u=>u.replace(/\/\d+x\d+(?=bb)/,'/600x600');
const ALIAS={beamo:'King Beamo',capo:'Jim Jones',brent:'Brent Faiyaz',french:'French Montana',biggie:'The Notorious B.I.G.',pac:'Tupac'};
const clock=ms=>{const t=Math.round(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
// Apple's official badge, unchanged, linking to the song. Until the file is in assets/, the plain text link stands alone.
const badge=(link,got)=>{const a=E('a',{href:link,target:'_blank',rel:'noopener noreferrer',className:'mg-badge',ariaLabel:'Listen on Apple Music',hidden:true});
  a.append(E('img',{src:'assets/listen-on-apple-music.svg',alt:'Listen on Apple Music',onload:()=>{a.hidden=false;got?.()},onerror:()=>a.remove()}));return a};
window.mgBadge=badge;
const songRow=(s,use)=>{
  if(typeof use==='function')return pickRow(s,use);
  const saved=()=>read().some(x=>x.id===s.id);
  const heart=B(saved()?'♥':'♡',()=>{keep(saved()?read().filter(x=>x.id!==s.id):[...read(),s]);heart.textContent=saved()?'♥':'♡';heart.classList.toggle('mg-saved',saved())});heart.classList.toggle('mg-saved',saved());heart.setAttribute('aria-label','Save '+s.title);
  const play=B('▶',()=>{const mine=audio?.src===s.preview&&!audio.paused;stop();app.querySelectorAll('.mg-pv').forEach(x=>x.textContent='▶');if(mine)return;
    audio=new Audio(s.preview);audio.onended=()=>play.textContent='▶';play.textContent='❚❚';return audio.play()},'mg-pv');play.setAttribute('aria-label','Preview '+s.title);
  return E('div',{className:'mg-song'},E('img',{src:big(s.cover||'')||mgNoArt,alt:'',onerror:e=>{e.target.onerror=null;e.target.src=mgNoArt}}),E('div',{},E('b',{},s.title),E('span',{className:'mg-by'},E('small',{},s.artist),s.ms?E('small',{},clock(s.ms)):null,s.ex?E('span',{className:'mg-ex',title:'Explicit',ariaLabel:'Explicit'},'E'):null,E('span',{className:'preview-only'},'Preview only')),
    ...(text=>[text,badge(s.link,()=>text.remove())])(E('a',{href:s.link,target:'_blank',rel:'noopener noreferrer'},'Listen on Apple Music'))),heart,play);
};
const pickRow=(s,use)=>{
  const saved=()=>read().some(x=>x.id===s.id);
  const heart=B(saved()?'♥':'♡',()=>{keep(saved()?read().filter(x=>x.id!==s.id):[...read(),s]);heart.textContent=saved()?'♥':'♡'},'mg-heart');heart.setAttribute('aria-label','Save '+s.title);
  const row=E('div',{className:'mg-song mg-tap',tabIndex:0,role:'button',ariaLabel:'Play '+s.title},E('img',{src:big(s.cover||'')||mgNoArt,alt:'',loading:'lazy',onerror:e=>{e.target.onerror=null;e.target.src=mgNoArt}}),
    E('div',{},E('b',{},s.title),E('small',{},(s.ex?'[E] ':'')+s.artist+(s.ms?' · '+clock(s.ms):'')+' · Preview'),badge(s.link)),heart);
  row.dataset.song=s.id;row.song=s;
  const go=()=>{stop();use(s,row)};
  const play=B('▶',go,'mg-pv');play.setAttribute('aria-label','Preview '+s.title);
  row.append(play);
  row.onclick=e=>{if(!e.target.closest('button,a'))go()};
  row.onkeydown=e=>{if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go()}};
  return row;
};
// Artist page. Nothing here is invented: songs and covers come from Apple, and a claim is an email the Founder reads.
// Claim page, drawn to the Founder's picture. It emails the claim; MG stores no claim and takes no ID.
const icon=d=>{const t=document.createElement('template');t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';return t.content.firstChild};
const ICON={bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',music:'<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',id:'<path d="M12 3 4 6v5c0 5 3.500 8 8 10 4.500-2 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',up:'<path d="M12 15V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>'};
const claimForm=name=>{
  stop();
  // One code per artist on this phone. The artist posts it on their official account, which shows they control it.
  let code='';const key='mg-code-'+name.toLowerCase();try{code=localStorage.getItem(key)||''}catch{}
  if(!code){code='MG-'+String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0');try{localStorage.setItem(key,code)}catch{}}
  const input=(hint,label)=>E('input',{type:'url',placeholder:hint,ariaLabel:label,maxLength:300}),post=input('Paste link','Link to your post showing the code'),music=input('Distributor or Apple Music link','Distributor or Apple Music link');
  const msg=E('p',{className:'cl-msg',role:'status'});
  const card=(n,pic,head,...kids)=>E('section',{className:'cl-card'},E('span',{className:'cl-ic'},icon(ICON[pic])),E('div',{},E('small',{},'Step '+n),E('h2',{},head),...kids));
  const bell=B('',()=>activity(),'cl-bell');bell.setAttribute('aria-label','Activity');bell.append(icon(ICON.bell));
  const back=B('←',()=>artistPage(name),'cl-back');back.setAttribute('aria-label','Back');
  show(E('div',{className:'mg-claim'},
    E('div',{className:'cl-top'},E('img',{src:'mg-mark.png',alt:'MG'}),bell,back),
    E('h1',{},'Claim Artist ',E('span',{},'Page')),E('p',{className:'cl-sub'},'Prove it is you.'),
    E('div',{className:'cl-steps'},...['Post code','Prove music','ID check'].map((t,i)=>E('div',{className:i?'':'on'},E('b',{},String(i+1)),E('small',{},t)))),
    card(1,'code','Post your code',E('div',{className:'cl-code'},code),E('p',{},'Post on official Instagram, TikTok or YouTube'),post),
    card(2,'music','Prove your music',music,E('p',{},'DistroKid, TuneCore, UnitedMasters or ISRC')),
    card(3,'id','Private ID check',E('div',{className:'cl-up'},icon(ICON.up),E('b',{},'Upload ID'),E('small',{},'Not open yet. Do not send your ID.'))),
    B('Send for approval  ›',()=>{
      const bad=f=>!/^https:\/\/\S+\.\S+/.test(f.value.trim());
      if(bad(post))return msg.textContent='Step 1: paste the link where you posted '+code+'. It starts with https://';
      if(bad(music))return msg.textContent='Step 2: paste your distributor or Apple Music link. It starts with https://';
      msg.textContent='Press Send in your mail app. Your page stays unclaimed until it is approved.';
      location.href='mailto:'+CONTACT+'?subject='+encodeURIComponent('MG artist page claim: '+name)+'&body='+encodeURIComponent('Artist page: '+name+'\nCode: '+code+'\nPost with code: '+post.value.trim()+'\nMusic link: '+music.value.trim()+'\nMG member: @'+me.username);
    },'cl-send'),
    E('p',{className:'cl-no'},'No auto-verify.'),msg));
};
const artistPage=async name=>{
  stop();
  // Once the claim button is tapped it stays off this artist's page on this phone.
  const done='mg-claimed-'+name.toLowerCase();let tapped=false;try{tapped=!!localStorage.getItem(done)}catch{}
  const claim=tapped?E('a',{href:'#',className:'mg-again',onclick:e=>{e.preventDefault();claimForm(name)}},'Claim started. Finish or resend it'):B('This is me, claim this page',()=>{try{localStorage.setItem(done,'1')}catch{}claimForm(name)},'p mg-more');
  const cover=E('div',{className:'mg-cover'}),face=E('img',{className:'mg-face',src:mgNoArt,alt:''}),list=E('div',{},E('p',{className:'note'},'Loading songs…'));
  const page=E('div',{className:'mg-au mg-artist'},
    E('div',{className:'mg-card2'},cover,face,E('h2',{},name),E('p',{className:'mg-unclaimed'},'Unclaimed artist page'),
      claim,E('p',{className:'note'},'The Founder checks your proof before a verified badge.')),
    E('h3',{},'Top sounds'),list,B('See all songs',()=>{addAudio();const i=app.querySelector('input[aria-label="Search songs"]');i.value=name;i.oninput()},'mg-more'),
    E('h3',{},'Videos using this sound'),E('p',{className:'note'},'No MG videos use this artist\u2019s sound yet.'));
  show(title('Artist Page',()=>addAudio()),page);
  const watch=setInterval(()=>{if(page.isConnected)return;clearInterval(watch);stop()},400);
  try{
    const d=await apple(name,50),want=name.toLowerCase();
    const songs=(d.results||[]).filter(x=>(x.artistName||'').toLowerCase().includes(want)).map(x=>({id:x.trackId,title:x.trackName,artist:x.artistName,cover:safe(x.artworkUrl100),preview:safe(x.previewUrl),link:safe(x.trackViewUrl),ex:x.trackExplicitness==='explicit',ms:x.trackTimeMillis||0})).filter(x=>x.preview&&x.link).slice(0,3);
    if(songs[0]?.cover){const art=big(songs[0].cover);cover.style.backgroundImage='url("'+art+'")';face.src=art}
    list.replaceChildren(...(songs.length?[...songs.map(songRow),E('p',{className:'note'},'Previews provided courtesy of iTunes.')]:[E('p',{className:'note'},'No songs found for this artist yet.')]));
  }catch{list.replaceChildren(E('p',{className:'note'},'Songs did not load. Wait a minute and try again.'))}
};
window.mgArtistPage=artistPage;window.mgUseOwnSound=toCamera;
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
        const d=await apple(v,200);if(mine!==turn)return;
        songs=(d.results||[]).map(s=>({id:s.trackId,title:s.trackName,artist:s.artistName,cover:safe(s.artworkUrl100),preview:safe(s.previewUrl),link:safe(s.trackViewUrl),ex:s.trackExplicitness==='explicit',ms:s.trackTimeMillis||0})).filter(s=>s.preview&&s.link);
        if(songs.length){used=v;break}
      }
      if(!songs.length)return list.replaceChildren(E('p',{className:'note'},'We could not find '+q+' in the catalog yet. Try another spelling, or upload your own recording.'),B('Upload my song',()=>toCamera(),'p'),B('Artist page: '+q,()=>artistPage(q),'mg-more mg-toartist'));
      const seen=new Map();for(const x of songs){const k=(x.title+'|'+x.artist).toLowerCase();if(!seen.has(k)||(x.ex&&!seen.get(k).ex))seen.set(k,x)}
      const want=used.toLowerCase(),all=[...seen.values()].sort((a,b)=>(b.artist.toLowerCase()===want)-(a.artist.toLowerCase()===want));
      const rows=E('div',{}),more=B('Load more songs',()=>page(),'p mg-more');let n=0;
      const page=()=>{rows.append(...all.slice(n,n+50).map(row));n+=50;more.hidden=n>=all.length};page();
      list.replaceChildren(B('Artist page: '+all[0].artist,()=>artistPage(all[0].artist),'mg-more mg-toartist'),...(used.toLowerCase()===q.toLowerCase()?[]:[E('p',{className:'note'},'Showing results for '+used+'.')]),rows,more,E('p',{className:'note'},'Previews provided courtesy of iTunes.'));
    }catch{if(mine===turn)list.replaceChildren(E('p',{className:'note'},'Song search did not load.'),B('Retry',()=>search.oninput(),'p'))}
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
    const saved=E('div',{className:'mg-savedrow'});
    const drawSaved=()=>{const l=read().slice().reverse();saved.replaceChildren(...(l.length?[E('b',{},'Saved sounds'),E('div',{className:'mg-autabs'},...l.map(x=>B(x.title,()=>{input.value=x.title+' '+x.artist;input.oninput()})))]:[]))};
    drawSaved();list.addEventListener('click',()=>setTimeout(drawSaved));
    body.append(saved,input,list);top(list);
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
// Apple's current top songs, as rows for the camera's sound sheet.
window.mgSavedRows=use=>read().slice().reverse().map(s=>songRow(s,use));
const found=async(q,limit)=>{const d=await apple(q,limit);
  return (d.results||[]).map(s=>({id:s.trackId,title:s.trackName,artist:s.artistName,cover:safe(s.artworkUrl100),preview:safe(s.previewUrl),link:safe(s.trackViewUrl),ex:s.trackExplicitness==='explicit',ms:s.trackTimeMillis})).filter(s=>s.preview&&s.link)};
window.mgTopRows=async(genre,use)=>{const d=await (await fetch('https://itunes.apple.com/us/rss/topsongs/limit='+(typeof use==='function'?100:25)+'/'+(genre?'genre='+genre+'/':'')+'json')).json();
  return (d.feed?.entry||[]).map(x=>({id:+x.id.attributes['im:id'],title:x['im:name'].label,artist:x['im:artist'].label,cover:safe(x['im:image']?.at(-1)?.label),preview:safe(x.link?.find(l=>l.attributes.type?.startsWith('audio'))?.attributes.href),link:safe(x.link?.find(l=>l.attributes.rel==='alternate')?.attributes.href)})).filter(s=>s.preview&&s.link).map(s=>songRow(s,use))};
window.mgSongRows=async(q,use)=>(await found(q,typeof use==='function'?200:25)).map(s=>songRow(s,use));
// Songs from several artists, taken in turn. Fails only when every search fails.
window.mgMixRows=async(names,use)=>{const got=await Promise.allSettled(names.map(n=>found(n,8))),lists=got.filter(g=>g.status==='fulfilled').map(g=>g.value);
  if(!lists.length)throw new Error('no songs');
  const seen=new Set(),out=[];for(let i=0;i<8;i++)for(const l of lists)if(l[i]&&!seen.has(l[i].id)){seen.add(l[i].id);out.push(l[i])}
  return out.slice(0,25).map(s=>songRow(s,use))};
// The Founder's For you songs, in order. A song is shown only when Apple returns that artist.
window.mgPickRows=async(picks,use)=>{const got=await Promise.allSettled(picks.map(([q])=>found(q,10)));
  if(got.every(g=>g.status==='rejected'))throw new Error('no songs');
  const has=(text,part)=>(text||'').toLowerCase().includes(part.toLowerCase()),seen=new Set();
  return got.map((g,i)=>{const[,artist,title='']=picks[i],s=(g.value||[]).find(s=>has(s.artist,artist)&&has(s.title,title)&&!seen.has(s.id));if(s)seen.add(s.id);return s&&songRow(s,use)}).filter(Boolean)};
window.mgStopSound=()=>stop();
document.head.append(E('style',{},`
.nc .mg-song{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,47,179,.25)}
.nc .mg-song img{width:52px!important;height:52px!important;min-height:0;aspect-ratio:1!important;object-fit:cover;border-radius:12px;flex:none;margin:0}
.nc .mg-song>div{flex:1;min-width:0}.nc .mg-song b,.nc .mg-song small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nc .mg-song a{font-size:12px;color:#ff9ad5}.nc .mg-song .preview-only,.nc .mg-song .mg-ex{display:inline;font-size:10px;color:#ffb3e2}
.nc .mg-song button{flex:none;width:44px;height:44px;min-height:0;margin:0;padding:0!important;border-radius:50%!important}
${P}.mg-claim{display:block;padding:4px 2px 150px}
${P}.cl-top{display:flex;align-items:center;gap:14px}
${P}.cl-top img{height:40px!important;width:auto!important;min-height:0;margin:0}
${P}.cl-top button{width:44px;height:44px;min-height:0;margin:0;padding:0!important;border-radius:50%!important;display:grid;place-items:center}
${P}.cl-top .cl-back{margin-left:auto}
${P}.cl-top svg{width:22px;height:22px}
${P}.mg-claim h1{display:block;text-align:left;margin:16px 0 0;font-size:clamp(28px,8.6vw,38px);line-height:1.1}
${P}.mg-claim h1 span{color:#e93fd0}
${P}.cl-sub{margin:4px 0 16px;color:#b79cf0;font-size:18px}
${P}.cl-steps{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-bottom:4px}
${P}.cl-steps div{position:relative}
${P}.cl-steps div:not(:last-child)::after{content:'';position:absolute;top:21px;left:calc(50% + 30px);right:calc(-50% + 30px);height:2px;background:rgba(139,92,255,.45)}
${P}.cl-steps div.on::after{background:#ff2fb3}
${P}.cl-steps b{display:grid;place-items:center;width:44px;height:44px;margin:0 auto 6px;border-radius:50%;border:2px solid #7b2ff7}
${P}.cl-steps .on b{background:linear-gradient(135deg,#ff2fb3,#7b2ff7);color:#fff;box-shadow:0 0 16px rgba(255,47,179,.8)}
${P}.cl-steps small{font-size:12px;color:#b79cf0}
${P}.cl-card{display:flex;gap:12px;margin:12px 0;padding:14px;border:1px solid rgba(217,70,239,.55);border-radius:18px;background:#140b2e;color:#fff}
${P}.cl-card>div{flex:1;min-width:0}
${P}.cl-ic{flex:none;width:48px;height:48px;border-radius:50%;border:1px solid #d946ef;display:grid;place-items:center;color:#e9d5ff}
${P}.cl-ic svg{width:24px;height:24px}
${P}.cl-card small{color:#e879f9;font-weight:700}
${P}.cl-card h2{margin:0 0 10px;font-size:19px;color:#fff}
${P}.cl-card p{margin:6px 0;font-size:12px;color:#c4a5ff}
${P}.cl-card input{width:100%;box-sizing:border-box;margin:4px 0;padding:13px;font-size:16px}
${P}.cl-code{text-align:center;padding:12px;border:1px dashed #d946ef;border-radius:14px;font-size:30px;font-weight:900;letter-spacing:1px;color:#f08cf0}
${P}.cl-up{display:grid;justify-items:center;gap:4px;padding:16px 8px;border:1px dashed rgba(217,70,239,.6);border-radius:14px;text-align:center}
${P}.cl-up svg{width:28px;height:28px;color:#e879f9}
${P}.cl-up small{color:#c4a5ff;font-weight:400}
${P}.mg-claim .cl-send{width:100%;margin:6px 0;padding:16px!important;border:0!important;border-radius:16px!important;font-weight:900;font-size:17px;color:#fff!important;background:linear-gradient(90deg,#ff2fb3,#7b2ff7)!important}
${P}.cl-no,${P}.cl-msg{text-align:center;color:#b79cf0;margin:6px 0;font-size:13px}
body:has(#app .mg-claim) #app{padding-bottom:150px!important}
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
${P}.mg-more{width:100%;margin:12px 0}
${P}.mg-song button.mg-saved{color:#ff2fb3!important;border-color:#ff2fb3!important}
${P}.mg-savedrow .mg-autabs button{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${P}.mg-song .mg-ex{flex:none;font-size:10px;font-weight:800;line-height:1;padding:3px 5px;border-radius:4px;background:#B0A8D0;color:#16102E}
${P}.mg-au{padding-bottom:12px}
body:has(#app .mg-au) #app{padding-bottom:150px!important}
${P}.mg-card2{border:1px solid rgba(139,92,255,.6);border-radius:22px;padding:0 14px 8px;overflow:hidden;background:#140b2e}
${P}.mg-cover{height:150px;margin:0 -14px;background:linear-gradient(135deg,#2b1070,#8a1560) center/cover}
${P}.mg-face{display:block;width:92px!important;height:92px!important;border-radius:50%!important;object-fit:cover;border:3px solid #d946ef;margin:-46px 0 6px;position:relative;background:#140b2e}
${P}.mg-card2 h2{margin:4px 0;color:#fff}${P}.mg-unclaimed{margin:0;color:#e879f9}
#app:has(.mg-artist) .bar>button:first-child,#app:has(.rd) .bar>button:first-child{order:-2}
#app:has(.mg-artist) .bar .mg-mark,#app:has(.rd) .bar .mg-mark{order:-1;margin:0}
${P}.mg-again{display:block;margin:12px 0;color:#ff9ad5}
${P}.mg-song button{flex:none;width:44px;height:44px;min-height:0;margin:0;padding:0!important;border-radius:50%!important}
html body .mg-badge.mg-badge:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i){display:inline-block;margin:6px 0 2px;padding:0;line-height:0}
html body .mg-badge.mg-badge:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i)[hidden]{display:none}
html body .mg-badge.mg-badge:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i) img{height:32px!important;width:auto!important;max-width:100%;aspect-ratio:auto!important;border-radius:0!important;object-fit:contain!important;margin:0!important;filter:none!important;box-shadow:none!important}
`));
})();
