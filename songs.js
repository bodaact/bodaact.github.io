// MG Originals: upload, Founder review, and the songs that may go into a video.
(()=>{
const FOUNDER='3c112e8d-ba43-44e2-bd4f-40c39367eaa9';
const TYPES={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav'},ART={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const GENRES=['Hip-Hop','R&B','Afrobeats','Pop','Latin','Electronic','Country','Reggae / Dancehall','Gospel','Other'];
const pill=(text,f,cls='',label=text)=>{const b=E('button',{type:'button',className:'nc-b nc-pill '+cls,ariaLabel:label},text);b.onclick=async()=>{b.disabled=true;try{await f(b)}catch(e){say(e.message||'That did not work. Try again.')}b.disabled=false};return b};
const clock=s=>s?' • '+Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):'';
const saved=()=>{try{return JSON.parse(localStorage.getItem('mg-saved-originals')||'[]')}catch{return[]}};
const player=new Audio();let playing=null;
window.mgStopOriginal=()=>{player.pause();if(playing){playing.textContent='▶';playing=null}};
player.onended=()=>window.mgStopOriginal();
const sign=async(bucket,path)=>ok(await db.storage.from(bucket).createSignedUrl(path,3600)).data.signedUrl;
const art=t=>{const i=E('img',{alt:'',src:window.mgNoArt||'',style:'width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none'});if(t.artwork_path)sign('photos',t.artwork_path).then(u=>i.src=u).catch(()=>{});return i};
const play=t=>pill('▶',async b=>{if(playing===b)return window.mgStopOriginal();window.mgStopOriginal();window.mgStopSound?.();player.src=await sign('songs',t.audio_path);await player.play();playing=b;b.textContent='❚❚'},'mg-pv','Play '+t.title);
const info=(t,extra)=>E('div',{style:'flex:1 1 60%;min-width:0;text-align:left'},E('b',{},t.title),E('p',{},(t.explicit?'[E] ':'')+t.artist_name+' • MG Original'+clock(t.length_sec)+(extra||'')));
const row=(...kids)=>E('div',{className:'mg-song',style:'display:flex;gap:10px;align-items:center;flex-wrap:wrap'},...kids);

// Songs a member may put in a video.
window.mgUsableRows=async({q,chip,use})=>{
  let t=ok(await db.from('mg_tracks').select('*').eq('status','approved').in('rights',['mg_original','licensed']).eq('allow_use_in_videos',true).order('created_at',{ascending:false}).limit(200)).data;
  const n=q.trim().toLowerCase();
  if(n)t=t.filter(s=>(s.title+' '+s.artist_name).toLowerCase().includes(n));
  if(chip==='MG Originals')t=t.filter(s=>s.rights==='mg_original');
  if(chip==='Hip-Hop'||chip==='R&B')t=t.filter(s=>s.genre===chip);
  if(chip==='Saved')t=t.filter(s=>saved().includes(s.id));
  if(chip==='Trending')t.sort((a,b)=>b.use_count-a.use_count);
  return t.map(s=>row(art(s),info(s),
    pill(saved().includes(s.id)?'♥':'♡',b=>{const l=saved(),has=l.includes(s.id);try{localStorage.setItem('mg-saved-originals',JSON.stringify(has?l.filter(x=>x!==s.id):[...l,s.id]))}catch{}b.textContent=has?'♡':'♥'},'','Save '+s.title),
    play(s),
    pill('Use',async()=>{window.mgStopOriginal();say('Loading song…');const file=ok(await db.storage.from('songs').download(s.audio_path)).data;await use(new File([file],s.title+'.'+s.audio_path.split('.').pop(),{type:file.type}))},'','Use '+s.title)));
};

const seconds=file=>new Promise(done=>{const a=new Audio(),u=URL.createObjectURL(file),end=v=>{URL.revokeObjectURL(u);done(v)};a.onloadedmetadata=()=>end(a.duration>=1&&a.duration<=1800?Math.round(a.duration):null);a.onerror=()=>end(null);setTimeout(()=>end(null),4000);a.src=u});

window.mgAddOriginal=back=>{
  const text=(ph,max)=>E('input',{type:'text',placeholder:ph,ariaLabel:ph,maxLength:max});
  const title=text('Song title',120),artist=text('Artist name',80),genre=E('select',{ariaLabel:'Genre'},...['Pick a genre',...GENRES].map(g=>E('option',{value:g==='Pick a genre'?'':g},g)));
  const song=E('input',{type:'file',accept:'.mp3,.m4a,.wav,audio/*',ariaLabel:'Song file'}),cover=E('input',{type:'file',accept:'image/jpeg,image/png,image/webp',ariaLabel:'Cover picture'});
  const check=(label)=>{const c=E('input',{type:'checkbox',ariaLabel:label});return[c,E('label',{className:'nc-own'},c,label)]};
  const[explicit,l0]=check('Explicit words'),[own,l1]=check('I own this music and every part of it'),[videos,l2]=check('MG members may use it in their videos'),[radio,l3]=check('MG Radio may play it');
  const send=pill('Send for approval',async()=>{
    const f=song.files[0],c=cover.files[0],ext=f?.name.split('.').pop().toLowerCase();
    if(!title.value.trim()||!artist.value.trim()||!genre.value)return say('Add the title, artist name and genre.');
    if(!f||!TYPES[ext])return say('Choose an MP3, M4A or WAV song.');
    if(f.size>15728640)return say('The song must be under 15 MB.');
    if(!c||!ART[c.type]||c.size>5242880)return say('Choose a cover picture under 5 MB (JPG, PNG or WebP).');
    if(!own.checked)return say('Tick the box that you own this music.');
    send.textContent='Sending…';
    try{
      const data=await f.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');
      const audioPath=me.id+'/'+hash+'.'+ext,artPath=me.id+'/song-'+hash+'.'+ART[c.type];
      const up=await db.storage.from('songs').upload(audioPath,new Blob([data],{type:TYPES[ext]}));
      if(up.error)throw Error(/exist|duplicate/i.test(up.error.message)?'You already sent this song.':up.error.message);
      let madeArt=false;
      try{
        ok(await db.storage.from('photos').upload(artPath,c));madeArt=true;
        const r=await db.from('mg_tracks').insert({title:title.value.trim(),artist_name:artist.value.trim(),genre:genre.value,audio_path:audioPath,artwork_path:artPath,file_hash:hash,length_sec:await seconds(f),explicit:explicit.checked,owns_rights:true,allow_use_in_videos:videos.checked,allow_radio:radio.checked});
        if(r.error)throw Error(r.error.code==='23505'?'This song is already in MG.':r.error.message);
      }catch(e){await db.storage.from('songs').remove([audioPath]);if(madeArt)await db.storage.from('photos').remove([artPath]);throw e}
      say('Sent. It shows after approval.');back();
    }finally{send.textContent='Send for approval'}
  },'nc-go nc-wide');
  return E('div',{},E('b',{},'Add my MG Original'),title,artist,genre,E('p',{},'Song file (MP3, M4A or WAV, under 15 MB)'),song,E('p',{},'Cover picture'),cover,l0,l1,l2,l3,send,pill('Back to songs',back,'nc-wide'));
};

// Founder only. The database refuses these changes from anyone else.
window.mgIsSongAdmin=()=>me?.id===FOUNDER;
window.mgReviewSongs=back=>{
  const box=E('div',{},E('p',{},'Loading…'));
  const draw=async()=>{
    const all=ok(await db.from('mg_tracks').select('*').in('status',['pending','approved']).order('created_at',{ascending:false}).limit(200)).data;
    const set=async(t,change)=>{const r=ok(await db.from('mg_tracks').update({...change,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',t.id).select('id'));if(!r.data.length)throw Error('Only the Founder can do that.');await draw()};
    const card=t=>{
      const name=E('input',{type:'text',value:t.title,ariaLabel:'Title of '+t.title,maxLength:120});
      const pic=E('input',{type:'file',accept:'image/jpeg,image/png,image/webp',ariaLabel:'New cover for '+t.title});
      pic.onchange=async()=>{const c=pic.files[0];if(!c)return;try{if(!ART[c.type]||c.size>5242880)throw Error('Use a JPG, PNG or WebP under 5 MB.');const path=me.id+'/song-'+crypto.randomUUID()+'.'+ART[c.type];ok(await db.storage.from('photos').upload(path,c));await set(t,{artwork_path:path});say('Cover changed.')}catch(e){say(e.message)}};
      return row(art(t),info(t,' • '+(t.status==='pending'?'Waiting':'Live')),play(t),name,E('p',{},'New cover'),pic,
        pill('Save title',()=>name.value.trim()?set(t,{title:name.value.trim()}):say('The title is empty.')),
        ...(t.status==='pending'?[pill('Approve',()=>set(t,{status:'approved'}),'nc-go','Approve '+t.title),pill('Reject',()=>set(t,{status:'rejected'}),'','Reject '+t.title)]
          :[pill('Take down',()=>set(t,{status:'removed'}),'','Take down '+t.title)]))};
    box.replaceChildren(E('b',{},'Songs to review'),...(all.length?all.map(card):[E('p',{},'No songs waiting.')]),pill('Back to songs',back,'nc-wide'));
  };
  draw().catch(e=>box.replaceChildren(E('p',{},e.message),pill('Back to songs',back,'nc-wide')));
  return box;
};
})();
