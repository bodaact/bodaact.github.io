// MG-CORE connections. Add-only: more profile links, tap-to-play embeds, and sending posts to other apps.
// No account logins and no keys. Nothing from another company loads until a member taps Play.
(()=>{
const MAIL=['mail'];
const MORE=[['spotify','Spotify',['open.spotify.com']],['applemusic','Apple Music',['music.apple.com']],['soundcloud','SoundCloud',['soundcloud.com']],['x','X',['x.com','twitter.com']],['snapchat','Snapchat',['snapchat.com']],['threads','Threads',['threads.net','threads.com']],['twitch','Twitch',['twitch.tv']],['kick','Kick',['kick.com']],['pinterest','Pinterest',['pinterest.com']],['linkedin','LinkedIn',['linkedin.com']],['discord','Discord',['discord.gg','discord.com']],['amazon','Amazon store or wish list',['amazon.com','a.co']],['google','Google page',['sites.google.com','g.page','share.google']],['gmail','Public email',MAIL],['chatgpt','ChatGPT',['chatgpt.com']],['claude','Claude',['claude.ai']],['gemini','Gemini',['gemini.google.com','g.co']],['metaai','Meta AI',['meta.ai']],['perplexity','Perplexity',['perplexity.ai']],['floot','Floot',null],['tidal','TIDAL',['tidal.com','listen.tidal.com']],['amazonmusic','Amazon Music',['music.amazon.com']],['youtubemusic','YouTube Music',['music.youtube.com']],['deezer','Deezer',['deezer.com','link.deezer.com']],['pandora','Pandora',['pandora.com']],['iheart','iHeart',['iheart.com']],['audiomack','Audiomack',['audiomack.com']],['bandcamp','Bandcamp',['.bandcamp.com']],['podcasts','Apple Podcasts',['podcasts.apple.com']],['netflix','Netflix',['netflix.com']],['hulu','Hulu',['hulu.com']],['disney','Disney+',['disneyplus.com']],['max','HBO Max',['hbomax.com','max.com','play.max.com','play.hbomax.com']],['prime','Prime Video',['primevideo.com']],['appletv','Apple TV',['tv.apple.com']],['peacock','Peacock',['peacocktv.com']],['paramount','Paramount+',['paramountplus.com']],['tubi','Tubi',['tubitv.com']],['pluto','Pluto TV',['pluto.tv']],['roku','The Roku Channel',['therokuchannel.roku.com']],['crunchyroll','Crunchyroll',['crunchyroll.com']],['starz','STARZ',['starz.com']],['youtubetv','YouTube TV',['tv.youtube.com']],['fubo','Fubo',['fubo.tv']],['sling','Sling TV',['sling.com']],['amc','AMC+',['amcplus.com']],['bet','BET+',['bet.plus']],['vimeo','Vimeo',['vimeo.com']],['dailymotion','Dailymotion',['dailymotion.com','dai.ly']],['rumble','Rumble',['rumble.com']],['triller','Triller',['triller.co']],['reddit','Reddit',['reddit.com']],['bluesky','Bluesky',['bsky.app']],['telegram','Telegram',['t.me']],['whatsapp','WhatsApp',['wa.me','chat.whatsapp.com']],['bereal','BeReal',['bere.al']],['tumblr','Tumblr',['.tumblr.com']],['steam','Steam',['steamcommunity.com']],['xbox','Xbox',['xbox.com']],['playstation','PlayStation',['playstation.com']],['roblox','Roblox',['roblox.com']],['patreon','Patreon',['patreon.com']],['substack','Substack',['.substack.com']],['website','Website or other app',null]];
function safe(v,hosts){
  v=String(v||'').trim();if(!v)return'';
  const mail=v.replace(/^mailto:/i,'');if(/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(mail))return hosts===MAIL?'mailto:'+mail:null;
  if(hosts===MAIL)return null;
  if(!/^https?:\/\//i.test(v))v='https://'+v;
  let u;try{u=new URL(v)}catch{return null}
  if(u.username||u.password||!u.hostname.includes('.'))return null;
  if(hosts){const h=u.hostname.replace(/^(www|m)\./,''),sub=hosts.some(x=>x[0]==='.'&&(h.endsWith(x)||h===x.slice(1)));if(!sub&&(!hosts.includes(h)||u.pathname.length<2))return null}
  u.protocol='https:';return u.href;
}
// Folds the long list into groups so the form stays short.
function groups(inputs){
  const G=[['Music and podcasts',['spotify','applemusic','soundcloud','tidal','amazonmusic','youtubemusic','deezer','pandora','iheart','audiomack','bandcamp','podcasts']],['TV and movies',['netflix','hulu','disney','max','prime','appletv','peacock','paramount','tubi','pluto','roku','crunchyroll','starz','youtubetv','fubo','sling','amc','bet']],['Video and live',['twitch','kick','vimeo','dailymotion','rumble','triller']],['Games and creators',['steam','xbox','playstation','roblox','patreon','substack','amazon']],['AI',['chatgpt','claude','gemini','metaai','perplexity','floot']]];
  const at=k=>inputs[MORE.findIndex(x=>x[0]===k)],used=G.flatMap(g=>g[1]);
  G.push(['Social and more',MORE.map(x=>x[0]).filter(k=>!used.includes(k))]);
  return G.map(([n,keys])=>E('details',{},E('summary',{},n),...keys.map(at)));
}
// Turns a shared link into the company's own player address. Anything unrecognised returns null.
function player(text){
  for(const raw of String(text||'').match(/https:\/\/[^\s<>"']+/g)||[]){
    let u;try{u=new URL(raw)}catch{continue}
    const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname;let m;
    if(h==='open.spotify.com'&&(m=p.match(/^\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{10,40})\/?$/)))return{name:'Spotify',src:`https://open.spotify.com/embed/${m[1]}/${m[2]}`,height:152};
    if(h==='youtube.com'||h==='youtu.be'){const id=h==='youtu.be'?p.slice(1):u.searchParams.get('v')||(p.match(/^\/shorts\/([\w-]+)/)||[])[1];if(/^[\w-]{11}$/.test(id||''))return{name:'YouTube',src:`https://www.youtube-nocookie.com/embed/${id}`,height:215}}
    if(h==='tiktok.com'&&(m=p.match(/^\/@[\w.-]+\/video\/(\d{8,25})/)))return{name:'TikTok',src:`https://www.tiktok.com/player/v1/${m[1]}`,height:560};
    if(h==='soundcloud.com'&&p.split('/').filter(Boolean).length>=1)return{name:'SoundCloud',src:'https://w.soundcloud.com/player/?url='+encodeURIComponent('https://soundcloud.com'+p),height:166};
    if(h==='music.apple.com'&&/^\/[a-z]{2}\/(album|playlist|song)\//.test(p))return{name:'Apple Music',src:'https://embed.music.apple.com'+p+u.search,height:175};
    let m2;
    if((h==='tidal.com'||h==='listen.tidal.com')&&(m2=p.match(/^\/(?:browse\/)?(track|album|playlist|video)\/([\w-]+)/)))return{name:'TIDAL',src:`https://embed.tidal.com/${m2[1]}s/${m2[2]}`,height:m2[1]==='track'?120:360};
    if(h==='deezer.com'&&(m2=p.match(/^\/(?:[a-z]{2}\/)?(track|album|playlist)\/(\d+)/)))return{name:'Deezer',src:`https://widget.deezer.com/widget/auto/${m2[1]}/${m2[2]}`,height:m2[1]==='track'?150:300};
    if(h==='vimeo.com'&&(m2=p.match(/^\/(\d{6,12})\/?$/)))return{name:'Vimeo',src:`https://player.vimeo.com/video/${m2[1]}`,height:215};
    if((h==='dailymotion.com'&&(m2=p.match(/^\/video\/([a-z0-9]+)/i)))||(h==='dai.ly'&&(m2=p.match(/^\/([a-z0-9]+)/i))))return{name:'Dailymotion',src:`https://geo.dailymotion.com/player.html?video=${m2[1]}`,height:215};
    if(h==='twitch.tv'&&(m2=p.match(/^\/(\w{3,25})\/?$/)))return{name:'Twitch',src:`https://player.twitch.tv/?channel=${m2[1]}&parent=${location.hostname}`,height:215};
    if(h==='kick.com'&&(m2=p.match(/^\/([\w-]{3,30})\/?$/)))return{name:'Kick',src:`https://player.kick.com/${m2[1]}`,height:215};
  }
  return null;
}
function playButton(found){
  const box=E('div',{});
  box.append(B('▶ Play from '+found.name,()=>{const f=E('iframe',{src:found.src,title:found.name+' player',loading:'lazy'});f.setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture');f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-presentation');f.style.cssText='width:100%;border:0;border-radius:12px;height:'+found.height+'px';box.replaceChildren(f)}),E('div',{className:'note'},'Loads from '+found.name+', which has its own privacy rules.'));
  return box;
}
function sendButton(p){
  let ready=null;
  const b=B('📤 Send to apps',async()=>{
    if(ready){try{await navigator.share({files:[ready]})}catch(e){if(e.name!=='AbortError')save(ready)}return}
    b.textContent='Getting file…';
    try{
      const src=await privateMediaUrl(p.image),r=await fetch(src);if(!r.ok)throw 0;const blob=await r.blob(),ext=(blob.type.split('/')[1]||'jpg').split(';')[0].replace('quicktime','mov').replace('jpeg','jpg');
      const file=new File([blob],'mg-core-'+p.id+'.'+ext,{type:blob.type});
      if(navigator.canShare?.({files:[file]})){ready=file;b.textContent='Tap again to choose an app'}else{save(file);b.textContent='📤 Send to apps'}
    }catch{b.textContent='📤 Send to apps';say('Could not get that file. Try again.')}
  });
  return b;
}
function save(file){const a=E('a',{href:URL.createObjectURL(file),download:file.name});document.body.append(a);a.click();a.remove();say('Saved to your device. Open the other app and upload it there.')}
const oldCard=card;
card=function(p,again){
  const a=oldCard(p,again),found=player(p.caption);
  if(found)a.querySelector('.bio')?.after(playButton(found));
  if(p.user_id===me.id)a.append(E('div',{className:'row'},sendButton(p)));
  return a;
};
const oldProfile=profile;
profile=async function(id,isHome){
  await oldProfile(id,isHome);
  const plats=app.querySelector('.plats');if(!plats)return;
  const mine=id===me.id,u=ok(await db.from('profiles').select().eq('id',id).single()).data,links=u.links||{};
  const open=(n,href)=>E('a',{className:'chip',href,target:'_blank',rel:'noopener noreferrer nofollow'},n+' ↗');
  const shown=MORE.map(([k,n,h])=>[n,safe(links[k],h)]).filter(x=>x[1]);
  const box=E('div',{className:'connect'});
  if(shown.length)box.append(E('div',{className:'row'},...shown.map(([n,h])=>open(n,h))));
  const music=player(['spotify','applemusic','soundcloud','tidal','deezer','twitch','kick'].map(k=>links[k]).filter(Boolean).join(' '));
  if(music)box.append(playButton(music));
  if(mine){
    const inputs=MORE.map(([k,n,h])=>{const i=field(h===MAIL?'Public email (everyone signed in can see it)':n+(h?' link ('+h[0]+'/…)':' link'),h===MAIL?'email':'url');i.value=(links[k]||'').replace(/^mailto:/,'');return i});
    const form=E('div',{hidden:true},E('p',{className:'note'},'Links only. MG-CORE is not connected to or endorsed by these companies.'),...groups(inputs),B('Save app links',async()=>{
      const c={};MORE.forEach(([k,n,h],i)=>{const v=safe(inputs[i].value,h);if(v===null)throw Error('Check your '+n+' link.');if(v)c[k]=v});
      if(JSON.stringify(c).length>3800)throw Error('That is too many long links. Remove a few.');
      ok(await db.from('profiles').update({links:c}).eq('id',me.id));say('Links saved.');await profile(id,isHome)},'p'));
    box.append(B('🔗 Connect more apps',()=>{form.hidden=!form.hidden}),form);
  }
  (plats.nextElementSibling?.querySelector('input')?plats.nextElementSibling:plats).after(box);
};
window.mgPlayer=player;window.mgSafeLink=safe;
})();
document.head.append(E('style',{textContent:'.connect summary{font-weight:700;padding:8px 0;cursor:pointer}'}));
