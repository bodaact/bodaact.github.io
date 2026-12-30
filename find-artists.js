// One search box: MG members and posts first, then the web and each music service's own search. Nothing is copied into MG. Add-only.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e) #app ';
const q=encodeURIComponent;
const SERVICES=[
['Spotify',n=>'https://open.spotify.com/search/'+q(n)],
['Amazon Music',n=>'https://music.amazon.com/search/'+q(n)],
['Apple Music',n=>'https://music.apple.com/us/search?term='+q(n)],
['SoundCloud',n=>'https://soundcloud.com/search?q='+q(n)],
['Audiomack',n=>'https://audiomack.com/search?q='+q(n)],
['Bandcamp',n=>'https://bandcamp.com/search?q='+q(n)],
['Deezer',n=>'https://www.deezer.com/search/'+q(n)]
];
const WEB=[
['Google',n=>'https://www.google.com/search?q='+q(n)],
['Google Images',n=>'https://www.google.com/search?tbm=isch&q='+q(n)],
['YouTube',n=>'https://www.youtube.com/results?search_query='+q(n)],
['TikTok',n=>'https://www.tiktok.com/search?q='+q(n)],
['Wikipedia',n=>'https://en.wikipedia.org/w/index.php?search='+q(n)],
['Maps',n=>'https://www.google.com/maps/search/?api=1&query='+q(n)]
];
const out=(url,label)=>E('a',{href:url,target:'_blank',rel:'noopener noreferrer',className:'mg-svc'},label);
const screen=()=>{
  const name=E('input',{placeholder:'A person, job, class, product or artist',ariaLabel:'Search anything',maxLength:100,enterKeyHint:'search'});
  const members=E('div',{}),songs=E('div',{className:'mg-au'}),facts=E('div',{}),links=E('div',{className:'mg-svcs'});
  let turn=0,wait;
  // Songs and quick answers show up by themselves, right under the box.
  const fill=async(n,mine)=>{
    window.mgStopSound?.();songs.replaceChildren();facts.replaceChildren();if(n.length<2)return;
    window.mgSongRows?.(n).then(rows=>{if(mine===turn&&rows.length)songs.replaceChildren(E('b',{},'Songs'),...rows,E('p',{className:'note'},'Previews provided courtesy of iTunes.'))}).catch(()=>{});
    try{const d=await (await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=3&srsearch='+q(n))).json();if(mine!==turn)return;
      const hits=d.query?.search||[];
      if(hits.length)facts.replaceChildren(E('b',{},'Quick answers'),...hits.map(h=>E('a',{className:'mg-fact',target:'_blank',rel:'noopener noreferrer',href:'https://en.wikipedia.org/?curid='+Number(h.pageid)},
        E('strong',{},h.title),E('small',{},new DOMParser().parseFromString(h.snippet,'text/html').body.textContent+'…'))),E('p',{className:'note'},'From Wikipedia.'));
    }catch{}
  };
  name.onkeydown=e=>{if(e.key==='Enter'){name.blur();name.oninput()}};
  name.oninput=async()=>{
    const n=name.value.trim(),mine=++turn;
    clearTimeout(wait);wait=setTimeout(()=>fill(n,mine),450);
    const group=(title,list)=>[E('b',{},title),...list.map(([label,url])=>out(url(n),label))];
    links.replaceChildren(...(n?[B('Posts on MG with “'+n+'”',async()=>{await search();const i=app.querySelector('input');i.value=n;i.onkeydown({key:'Enter'})},'mg-posts'),...group('Search the web',WEB),...group('Music and artists',SERVICES)]:[]));
    const like=n.replace(/^@/,'').replace(/[%_\\]/g,'');
    if(!like)return members.replaceChildren();
    const r=await db.from('profiles').select('id,username').ilike('username','%'+like+'%').limit(5);if(mine!==turn)return;
    members.replaceChildren(E('b',{},'On MG'),...(r.data?.length?r.data.map(u=>B('@'+u.username,()=>profile(u.id))):[E('p',{className:'note'},r.error?'Member search did not work.':'No member by that name yet.')]));
  };
  show(title('Search',home),name,members,songs,facts,links,E('p',{className:'note'},'Web and music results open on those sites. Their music cannot be saved into your videos.'));
};
window.mgFind=screen;
const add=()=>{
  const after=app.querySelector(':scope>.mg-golive')||app.querySelector(':scope>.mg-mind');
  if(after&&!app.querySelector('.mg-find'))after.after(E('button',{type:'button',className:'mg-find',onclick:screen},E('b',{},'Search anything'),E('small',{},'People, posts, jobs, classes and the web')));
};
new MutationObserver(()=>setTimeout(add,130)).observe(app,{childList:true});add();
// Links the player list does not cover get an Open button on the post.
const OPEN=[[/^music\.amazon\.(com|co\.uk|ca)$/,'Amazon Music'],[/^audiomack\.com$/,'Audiomack'],[/(^|\.)bandcamp\.com$/,'Bandcamp'],[/^(listen\.)?tidal\.com$/,'Tidal']];
const base=card;
card=function(p,again){
  const a=base(p,again);
  for(const raw of String(p.caption||'').match(/https:\/\/[^\s<>"']+/g)||[]){
    let u;try{u=new URL(raw)}catch{continue}
    const hit=OPEN.find(([re])=>re.test(u.hostname.replace(/^www\./,'')));if(!hit)continue;
    const box=E('div',{className:'mg-open'},out(u.href,'▶ Open in '+hit[1])),bio=a.querySelector(':scope>.bio');bio?bio.after(box):a.append(box);break;
  }
  return a;
};
document.head.append(E('style',{},`
${P}>.mg-find{display:block!important;order:-3;width:100%;margin:0 0 14px;padding:14px 18px!important;text-align:left;border-radius:18px!important;border:1px solid rgba(139,92,255,.6)!important;background:#16102E!important;color:#fff!important}
${P}>.mg-find small{display:block;font-size:12px;font-weight:400;color:#B0A8D0}
${P}>input[aria-label="Search anything"]{width:100%;box-sizing:border-box;padding:16px;font-size:17px}
${P}.mg-svcs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
${P}.mg-svcs>b{grid-column:1/-1}
${P}.mg-svcs>.mg-posts{grid-column:1/-1;width:100%}
${P}.mg-svc{display:block;padding:14px 8px;text-align:center;border-radius:999px;border:1px solid rgba(139,92,255,.6);background:#16102E;color:#fff;font-weight:800;text-decoration:none}
${P}.mg-fact{display:block;margin:8px 0;padding:12px 14px;border-radius:16px;border:1px solid rgba(139,92,255,.45);background:#16102E;color:#fff;text-decoration:none}
${P}.mg-fact strong,${P}.mg-fact small{display:block}${P}.mg-fact small{color:#B0A8D0}
${P}.mg-open{padding:8px 12px 0}${P}.mg-open .mg-svc{display:inline-block;padding:10px 16px}
`));
})();
