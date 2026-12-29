// Play pasted Instagram and Facebook video links inside MG-CORE. Add-only: company's own player, loads only on tap.
(()=>{
const base=card;
const find=text=>{
  for(const raw of String(text||'').match(/https:\/\/[^\s<>"']+/g)||[]){
    let u;try{u=new URL(raw)}catch{continue}
    const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname;let m;
    if(h==='instagram.com'&&(m=p.match(/^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,20})/)))return{name:'Instagram',src:`https://www.instagram.com/${m[1]==='reels'?'reel':m[1]}/${m[2]}/embed/`,height:560};
    if((h==='facebook.com'&&(/^\/(?:reel\/\d+|watch\/?$|[\w.]+\/videos\/|share\/[vr]\/)/.test(p)))||(h==='fb.watch'&&p.length>1))return{name:'Facebook',src:'https://www.facebook.com/plugins/video.php?show_text=false&href='+encodeURIComponent(u.href),height:420};
  }
  return null;
};
window.mgFindPlayer=find;
card=function(p,again){
  const a=base(p,again),bio=a.querySelector(':scope>.bio');
  // The Home layout tucks the Play button in with the comments: bring it back under the words.
  let box=[...a.querySelectorAll('button')].find(x=>x.textContent.startsWith('▶ Play from '))?.parentElement;
  const found=!box&&find(p.caption);
  if(found){box=E('div',{});box.append(B('▶ Play from '+found.name,()=>{const f=E('iframe',{src:found.src,title:found.name+' player',loading:'lazy'});f.setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture');f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation');f.style.cssText='width:100%;border:0;border-radius:14px;height:'+found.height+'px';box.replaceChildren(f)}))}
  if(box){box.classList.add('mg-play');box.style.cssText='padding:8px 12px 0';if(bio&&found)bio.after(box)}
  return a;
};
// The Home layout moves it after the post is drawn, so put it back under the words.
const lift=()=>{for(const box of app.querySelectorAll('article .mg-play')){const art=box.closest('article'),bio=art.querySelector(':scope>.bio');
  if(bio&&box.parentElement!==art&&(box.dataset.n=(+box.dataset.n||0)+1)<5)bio.after(box)}};
new MutationObserver(lift).observe(app,{childList:true,subtree:true});lift();
})();

// Reply to a comment, and video speed. Add-only, no database change.
(()=>{
const add=()=>{
  for(const art of app.querySelectorAll('article')){
    const input=art.querySelector('input[aria-label="Add a comment"],input[placeholder^="Add a comment"]');
    if(input)for(const row of art.querySelectorAll('.row')){
      const name=row.querySelector(':scope>b'),words=row.querySelector(':scope>span');
      if(!name||!words||row.dataset.re)continue;row.dataset.re='1';
      words.after(B('Reply',()=>{const at='@'+name.textContent+' ';if(!input.value.startsWith(at))input.value=at+input.value;input.focus()},'mg-reply'));
    }
    const v=art.querySelector('video');
    if(v&&!art.querySelector('.mg-speed')){const speeds=[1,1.5,2,0.5];let n=0;
      const b=B('Speed 1x',()=>{const v=art.querySelector('video');if(!v)return b.remove();n=(n+1)%speeds.length;v.playbackRate=speeds[n];b.textContent='Speed '+speeds[n]+'x'},'mg-speed');
      (art.querySelector(':scope>.bio')||v).after(b)}
  }
};
document.head.append(E('style',{},'#app article .mg-reply,#app article .mg-speed{flex:none;width:auto;min-height:0;justify-self:start;margin:4px 12px;padding:5px 12px;font-size:12px;border-radius:999px}'));
new MutationObserver(add).observe(app,{childList:true,subtree:true});add();
})();
