// Missing everyday social features: tappable #tags and @names, post links, hide post, mute on this phone. Add-only, no database change.
(()=>{
const read=()=>{try{return{posts:[],users:[],...JSON.parse(localStorage.getItem('mgQuiet'))}}catch{return{posts:[],users:[]}}};
let quiet=read();
const keep=()=>{try{localStorage.setItem('mgQuiet',JSON.stringify(quiet))}catch{}};
async function list(name,test){const found=(await posts()).filter(test);show(title(name,home),...(found.length?found.map(p=>card(p,()=>list(name,test))):[E('p',{},'No posts to show.')]))}
const send=async(url,text)=>{if(navigator.share)await navigator.share({title:text,url}).catch(()=>{});else{try{await navigator.clipboard.writeText(url);say('Link copied.')}catch{say(url)}}};
function link(text){
  return text.split(/([#@][\p{L}\p{N}_]{2,40})/u).map((part,i)=>{
    if(!(i%2))return part;
    return Object.assign(B(part,async()=>{
      if(part[0]==='#'){const re=new RegExp(part+'(?![\\p{L}\\p{N}_])','iu');return list(part,p=>re.test(p.caption||''))}
      const found=ok(await db.from('profiles').select('*').eq('username',part.slice(1))).data[0];
      if(!found)return say('No account named '+part+'.');await profile(found.id)},'ic xt-link'),{});
  });
}
const before=card;
card=function(p,again){
  const el=before(p,again),cap=el.querySelector(':scope > p.bio');
  if(cap&&/[#@][\p{L}\p{N}_]{2}/u.test(p.caption||''))cap.replaceChildren(...link(p.caption));
  const buttons=[...el.querySelectorAll('button')],sh=buttons.find(b=>b.textContent==='Share');
  if(sh)sh.onclick=()=>send(location.origin+location.pathname+'#post-'+p.id,'A post on MG-CORE').catch(e=>say(e.message));
  if(p.user_id!==me.id){
    if(quiet.posts.includes(p.id)||quiet.users.includes(p.user_id))el.hidden=true;
    sh?.after(B('Not interested',()=>{quiet.posts.push(p.id);keep();el.hidden=true;say('Hidden on this phone. Undo in Settings.')}),
      B('Mute',()=>{quiet.users.push(p.user_id);keep();el.hidden=true;say('@'+p.profiles.username+' muted on this phone. Undo in Settings.')}));
  }
  return el;
};
const oldSettings=settings;
settings=async function(){await oldSettings();
  app.append(E('h3',{},'Hidden and muted on this phone'),E('p',{className:'note'},quiet.posts.length+' hidden posts, '+quiet.users.length+' muted accounts.'),B('Show everything again',()=>{quiet={posts:[],users:[]};keep();say('Everything is showing again.');return settings()}));
};
const oldProfile=profile;
profile=async function(id,isHome){await oldProfile(id,isHome);
  if(isHome)return;const bar=app.querySelector('.bar'),name=bar?.querySelector('b')?.textContent;
  if(bar&&name&&!app.querySelector('.xt-share'))bar.after(B('Share profile',()=>send(location.origin+location.pathname+'#user-'+encodeURIComponent(name),'@'+name+' on MG-CORE'),'xt-share'));
};
// A shared link opens that post or profile after sign-in.
let opened=false;
async function openLink(){
  if(opened||!me||!app.querySelector('.stories'))return;const m=location.hash.match(/^#(post|user)-(.+)$/);if(!m)return;opened=true;
  history.replaceState(null,'',location.pathname);
  if(m[1]==='post')await list('Post',p=>String(p.id)===m[2]);
  else{const u=ok(await db.from('profiles').select('*').eq('username',decodeURIComponent(m[2]))).data[0];if(u)await profile(u.id)}
}
new MutationObserver(()=>openLink().catch(e=>say(e.message))).observe(app,{childList:true});
document.head.append(E('style',{},'button.xt-link,body.dark button.xt-link:not(.p){display:inline;padding:0;min-height:0;background:none;color:#c084fc;font:inherit;font-weight:700}'));
})();
