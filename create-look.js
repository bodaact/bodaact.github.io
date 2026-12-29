// 008's Create screen: paste-a-link box, preview, switch. Add-only: same Share and Story buttons, no database change.
(()=>{
if(nav.children[2])nav.children[2].onclick=run(()=>create()); // the menu button was still opening the old screen
const base=create,R='#app:has(.cr-link)';
document.head.append(E('style',{},`
body:has(.cr-link){background:radial-gradient(600px 260px at 0 20%,rgba(123,47,255,.34),transparent 65%),radial-gradient(600px 300px at 100% 60%,rgba(46,157,255,.2),transparent 65%),#05010f!important}
${R} .cr-cam{width:100%!important;padding:17px!important;border-radius:18px!important;font-size:19px;background:linear-gradient(90deg,#2e9dff,#7b2fff,#ff2e9a)!important;box-shadow:0 0 20px rgba(255,46,154,.45)!important}
${R} .cr-row{display:flex;gap:8px;align-items:center;margin:10px 0 2px}${R} .cr-row input{flex:1;min-width:0;margin:0;border:1.5px solid #ff2e9a!important;box-shadow:0 0 14px rgba(255,46,154,.35)}
${R} .cr-row button{flex:none;width:auto;margin:0;padding:12px 14px}
.cr-hint{margin:4px 2px 8px;font-size:12px;color:#a99bd0}
.cr-shot{display:block;width:100%;max-height:260px;object-fit:cover;border-radius:16px;margin:8px 0}
${R} input[type=checkbox]{appearance:none;-webkit-appearance:none;width:56px!important;height:32px;padding:0;border-radius:99px;border:1.5px solid #7b2fff;background:radial-gradient(circle 11px at 15px 50%,#fff 98%,transparent) ,#1e0a3d;vertical-align:middle;margin:0 10px 0 0}
${R} input[type=checkbox]:checked{background:radial-gradient(circle 11px at 39px 50%,#fff 98%,transparent),linear-gradient(90deg,#7b2fff,#ff2e9a)}
`));
const NAMES={'instagram.com':'Instagram','tiktok.com':'TikTok','youtube.com':'YouTube','youtu.be':'YouTube','facebook.com':'Facebook','fb.watch':'Facebook'};
const read=v=>{const t=(v.match(/https:\/\/[^\s<>"']+/)||[])[0];try{return t?new URL(t):null}catch{return null}};
// A link on its own still needs a picture for the post, so draw a simple cover.
const cover=u=>new Promise((ok,no)=>{const c=document.createElement('canvas');c.width=c.height=1080;const g=c.getContext('2d'),name=NAMES[u.hostname.replace(/^(www|m|vm)\./,'')];
  const bg=g.createLinearGradient(0,0,1080,1080);bg.addColorStop(0,'#14245e');bg.addColorStop(.5,'#3b1180');bg.addColorStop(1,'#8a1560');g.fillStyle=bg;g.fillRect(0,0,1080,1080);
  g.textAlign='center';g.fillStyle='#fff';g.beginPath();g.moveTo(470,360);g.lineTo(470,560);g.lineTo(650,460);g.fill();
  g.font='800 70px sans-serif';g.fillText(name?name+' video':'Shared link',540,690);
  g.font='34px sans-serif';g.fillStyle='#d9ccff';g.fillText((u.hostname+u.pathname).slice(0,52),540,760);
  c.toBlob(b=>b?ok(new File([b],'link.png',{type:'image/png'})):no(Error('This phone could not make the post.')),'image/png')});

const P={cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',link:'<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',
  grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',video:'<path d="M3 7h12v10H3zM15 10l6-3v10l-6-3"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c1-4 3-6 6-6s5 2 6 6M16 5a3.500 3.500 0 010 7M18 14c2 1 3 3 3 6"/>',
  idea:'<path d="M9 18h6M10 21h4M8 15a6 6 0 118 0l-1 3H9z"/>',cut:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.500 9L20 18M8.500 15L20 6"/>'};
const pic=n=>"url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#b18cff' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'>"+P[n]+"</svg>")+"\")";
const svg=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','cr-i');s.innerHTML=P[n];return s};
document.head.append(E('style',{},`
${R}{padding-bottom:150px!important}
${R}>.bar>button{width:42px;height:42px;min-height:0;padding:0;border-radius:50%!important;border:1px solid rgba(255,255,255,.25)!important}
.cr-i{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
${R} .cr-cam{width:max-content!important;display:flex;align-items:center;gap:12px;padding:10px 20px 10px 12px!important}
.cr-ring{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.16);flex:none;color:#fff}
${R} label.r8pick{display:flex;align-items:center;justify-content:center;gap:14px;text-align:left;padding:18px 12px;background:rgba(30,10,61,.55)}
${R} label.r8pick>span{font-size:18px;font-weight:700}${R} label.r8pick>span small{display:block;font-size:12px;font-weight:400;color:#a99bd0}
${R} .cr-row{position:relative}${R} .cr-row input{padding:19px 44px!important;font-size:14px;background:${pic('link')} 14px center/20px no-repeat,#1a0f36!important;border-color:rgba(190,120,255,.7)!important}
${R} .cr-row button{position:absolute;right:8px;width:30px;height:30px;min-height:0;padding:0;border-radius:50%!important}
${R} textarea{height:60px;min-height:60px;resize:none;padding:19px 14px 14px 46px!important;background:${pic('grid')} 14px 20px/20px no-repeat,#1a0f36!important}
${R} h3{font-size:21px;margin:12px 0 4px}${R} h3::after{content:"";display:block;width:64px;height:3px;border-radius:9px;margin-top:6px;background:linear-gradient(90deg,#2e9dff,#ff2e9a)}
${R} input.cr-f{padding-right:46px!important;background-repeat:no-repeat!important;background-position:right 16px center!important;background-size:22px!important;background-color:#1a0f36!important}
${R} .cr-ai{display:flex!important;flex-direction:row-reverse;justify-content:flex-end;align-items:center;position:relative;font-size:18px;font-weight:700;padding:8px 0 20px}
${R} .cr-ai input{position:absolute;right:0;top:6px;margin:0}${R} .cr-ai::before{content:"✦";order:2;color:#ff8ad0;font-size:24px;margin-right:10px}
${R} .cr-ai::after{content:"Disclose AI-generated content";position:absolute;right:0;bottom:0;font-size:12px;font-weight:400;color:#a99bd0}
${R} .cr-go button{border-radius:999px!important;padding:15px 6px!important;font-size:16px}
`));
const dress=()=>{
  const cam=app.querySelector('.cr-cam');if(cam&&!cam.querySelector('.cr-ring'))cam.replaceChildren(E('span',{className:'cr-ring'},svg('cam')),'Open camera ›');
  const pick=app.querySelector('label.r8pick'),words=pick?.querySelector(':scope>span');
  if(words&&!pick.querySelector('.cr-ring')){words.before(E('span',{className:'cr-ring'},svg('cam')));words.textContent=words.textContent.replace(/^📷\s*/,'');words.append(E('small',{},'Tap to browse gallery • MP4, JPG, PNG'))}
  for(const i of app.querySelectorAll('input[placeholder*="usernames"]')){const k={Filmed:'video',Featuring:'people',Idea:'idea',Edited:'cut'}[i.placeholder.split(' ')[0]];if(k){i.classList.add('cr-f');i.style.backgroundImage=pic(k)}}
  app.querySelector('input[type=checkbox]')?.parentElement.classList.add('cr-ai');
  app.querySelector(':scope>.two')?.classList.add('cr-go');
};
create=function(){
  base();setTimeout(dress);
  const text=app.querySelector('textarea[aria-label=Caption]'),file=app.querySelector('input[aria-label="Photo or video"]');if(!text||!file)return;
  const link=E('input',{type:'url',className:'cr-link',placeholder:'Paste a link',ariaLabel:'Link'});
  const row=E('div',{className:'cr-row'},link,B('✕',()=>{link.value=''}));
  text.before(row,E('p',{className:'cr-hint'},'Instagram, Facebook, TikTok or YouTube. A link can post by itself.'));
  text.placeholder='Add a caption... #hashtags';
  const cam=[...app.querySelectorAll('button')].find(b=>/Open camera/.test(b.textContent));cam?.classList.add('cr-cam');
  let shot;file.addEventListener('change',()=>{delete file.dataset.auto;shot?.remove();const f=file.files[0];if(!f)return;
    const video=f.type.startsWith('video/');shot=E(video?'video':'img',{className:'cr-shot',src:URL.createObjectURL(f)});if(video){shot.controls=true;shot.playsInline=true}row.before(shot)});
  dress();new MutationObserver(()=>{if(app.contains(link))dress()}).observe(app,{childList:true,subtree:true});
  const find=n=>[...app.querySelectorAll('button')].find(b=>b.textContent===n);
  const share=find('Share post');
  share?.addEventListener('click',e=>{
    const v=link.value.trim();if(!v)return;
    const u=read(v),own=file.files[0]&&!file.dataset.auto;
    if(!u){e.stopImmediatePropagation();return say('That link does not look right. It should start with https://')}
    const words=text.value.includes(u.href)?text.value:(text.value.trim()+'\n'+u.href).trim();
    if(words.length>1000){e.stopImmediatePropagation();return say('The caption is too long with that link.')}
    text.value=words;
    if(own||file.dataset.auto===u.href)return;
    e.stopImmediatePropagation();
    cover(u).then(f=>{const d=new DataTransfer();d.items.add(f);file.files=d.files;file.dataset.auto=u.href;share.click()}).catch(x=>say(x.message));
  },true);
  find('Add to story')?.addEventListener('click',e=>{if(link.value.trim()&&(!file.files[0]||file.dataset.auto)){e.stopImmediatePropagation();say('A story needs a photo or video. Links go in posts.')}},true);
};
})();
