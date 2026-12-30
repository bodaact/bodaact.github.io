// Fixes: back-camera flash, top Search buttons, links that are tappable by themselves. Add-only.
(()=>{
// Remember the live camera so Flash knows which way it points.
let live=null;
const md=navigator.mediaDevices;
if(md?.getUserMedia){const real=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await real(c);if(s.getVideoTracks().length)live=s;return s}}
// An iPhone does not let a website switch on the back flash, so Flash opens the iPhone's own camera, which can.
const native=E('input',{type:'file',accept:'image/*,video/*',hidden:true,ariaLabel:'iPhone camera'});
native.setAttribute('capture','environment');document.body.append(native);
native.onchange=async()=>{
  const file=native.files[0];if(!file)return;
  let input=app.querySelector('input[aria-label="Camera roll"]');
  if(!input){await create();input=app.querySelector('input[aria-label="Photo or video"]')||app.querySelector('input[type=file]')}
  if(!input)return say('Add it from Create, under photo or video.');
  const d=new DataTransfer();d.items.add(file);input.files=d.files;input.dispatchEvent(new Event('change',{bubbles:true}));native.value='';
};
document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b)return;
  const name=b.getAttribute('aria-label')||b.textContent.trim();
  if(name==='Search'&&b.classList.contains('s8ic')&&window.mgFind){e.stopImmediatePropagation();e.preventDefault();return window.mgFind()}
  if(!/^(⚡\s*)?Flash/.test(name)||!app.querySelector('.studio, canvas.cam'))return;
  const t=live?.getVideoTracks()[0];
  if(t?.getSettings?.().facingMode!=='environment'||t.getCapabilities?.().torch)return;
  e.stopImmediatePropagation();e.preventDefault();
  say('Use the ⚡ button inside your iPhone camera.');native.click();
},true);
// Any web address a creator types becomes a link. Nothing to tag.
const URL_RE=/(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/g;
const link=()=>{
  for(const box of app.querySelectorAll('.bio')){
    for(const n of [...box.childNodes]){
      if(n.nodeType!==3||!n.data.match(URL_RE))continue;
      n.replaceWith(...n.data.split(URL_RE).map((part,i)=>{
        if(!(i%2))return part;
        const clean=part.replace(/[.,!?)]+$/,''),a=E('a',{href:clean.startsWith('www.')?'https://'+clean:clean,target:'_blank',rel:'noopener noreferrer',className:'mg-link'},clean);
        const f=document.createDocumentFragment();f.append(a,part.slice(clean.length));return f;
      }));
    }
  }
};
new MutationObserver(()=>setTimeout(link,60)).observe(app,{childList:true,subtree:true});link();
document.head.append(E('style',{},'#app .mg-link{color:#8fc7ff;text-decoration:underline;overflow-wrap:anywhere}'));
})();
