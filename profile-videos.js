// Videos and music play inside a creator's profile, sorted by tabs. Only that creator's own posts. Add-only.
(()=>{
const NAMES=['YouTube','TikTok','Instagram','Facebook','Spotify','Apple Music','SoundCloud','Deezer'];
const hosts={YouTube:/^(youtube\.com|youtu\.be|music\.youtube\.com)$/,TikTok:/^(tiktok\.com|vm\.tiktok\.com)$/,Instagram:/^instagram\.com$/,Facebook:/^(facebook\.com|fb\.watch)$/,Spotify:/^open\.spotify\.com$/,'Apple Music':/^music\.apple\.com$/,SoundCloud:/^soundcloud\.com$/,Deezer:/^deezer\.com$/};
const MUSIC=['Spotify','Apple Music','SoundCloud','Deezer'];
const links=p=>(String(p.caption||'').match(/https:\/\/[^\s<>"']+/g)||[]).flatMap(raw=>{try{return[new URL(raw)]}catch{return[]}});
const kinds=p=>{
  const out=new Set(links(p).map(u=>NAMES.find(n=>hosts[n].test(u.hostname.replace(/^(www|m)\./,'')))).filter(Boolean));
  if(/\.(mp4|webm|mov)(\?|$)/i.test(p.image||''))out.add('Videos');
  if([...out].some(n=>MUSIC.includes(n)))out.add('Music');
  return out;
};
const tabsFor=async id=>{
  const grid=app.querySelector(':scope>.grid')?.closest('#app>*')||app.querySelector('.grid');
  if(!grid||app.querySelector('.mg-ptabs'))return;
  const got=await posts(id||me.id);if(!grid.isConnected||app.querySelector('.mg-ptabs'))return;
  const list=(Array.isArray(got)?got:got?.data||[]).map(p=>[p,kinds(p)]);
  const tabs=['Videos','Music',...NAMES].filter(t=>list.some(([,k])=>k.has(t)));
  if(!tabs.length)return;
  const feed=E('div',{className:'mg-pfeed'}),bar=E('div',{className:'mg-autabs mg-ptabs'});
  const pick=t=>{
    for(const b of bar.children)b.classList.toggle('on',b.textContent===t);
    grid.classList.toggle('mg-phide',t!=='All');
    feed.replaceChildren(...(t==='All'?[]:list.filter(([,k])=>k.has(t)).map(([p])=>card(p,()=>profile(id||me.id)))));
  };
  bar.append(...['All',...tabs].map(t=>B(t,()=>pick(t),t==='All'?'on':'')));
  grid.before(bar,feed);
};
const was=profile;
profile=async function(id,isHome){await was(id,isHome);if(!isHome)tabsFor(id).catch(()=>{})};
const P='body:not(#_a#_b#_c#_d#_e#_f#_g#_h) #app';
document.head.append(E('style',{},`
${P} .mg-phide{display:none!important}
`));
})();
