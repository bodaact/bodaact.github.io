// Touch controls for the camera: zoom buttons, pinch to zoom, hold the shutter to film. Add-only.
(()=>{
const base=camera;
camera=async function(){
  await base();
  const studio=app.querySelector('.studio'),cv=studio?.querySelector('canvas.cam'),range=studio?.querySelector('input[aria-label=Zoom]');if(!studio||!range)return;
  const stage=cv.parentElement,shutter=studio.querySelector('.cs-shutter'),done=studio.querySelector('.cs-done');
  const main=[...app.querySelectorAll('button')].find(b=>['● Record','❚❚ Pause','● Resume'].includes(b.textContent)&&!b.classList.contains('cs-video'));
  const top=studio.querySelector('.cs-top [aria-label=Zoom]');if(top)top.classList.add('cs-off');
  // Zoom: one tap, pinch, or slide up while filming.
  const chips=[1,2,3].map(v=>{const b=B(v+'×',()=>setZoom(v),'ct-z');b.setAttribute('aria-label','Zoom '+v+' times');return b});
  function setZoom(v){
    v=Math.round(Math.min(4,Math.max(1,v))*10)/10;range.value=v;range.oninput();
    const near=v>=3?2:v>=2?1:0;chips.forEach((b,i)=>{b.classList.toggle('on',i===near);b.textContent=(i===near?v:i+1)+'×'});
  }
  stage.append(E('div',{className:'ct-zoom'},...chips),E('div',{className:'ct-hint'},'Tap for photo · hold for video'));setZoom(1);
  const touches=new Map();let pinch=null;
  const gap=()=>{const[a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2)pinch={d:gap(),z:+range.value}});
  cv.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&touches.size===2&&pinch.d>0)setZoom(pinch.z*gap()/pinch.d)});
  for(const n of['pointerup','pointercancel','pointerleave'])cv.addEventListener(n,e=>{touches.delete(e.pointerId);if(touches.size<2)pinch=null});
  // Double tap jumps between 1x and 2.5x.
  let tapped=0,downAt=null;
  cv.addEventListener('pointerdown',e=>downAt={x:e.clientX,y:e.clientY});
  cv.addEventListener('pointerup',e=>{if(pinch||!downAt||Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)>12)return;const now=Date.now();if(now-tapped<320){setZoom(+range.value>1?1:2.5);tapped=0}else tapped=now});
  // Stop Safari from zooming the whole page while the camera is open.
  for(const n of['gesturestart','gesturechange','contextmenu','selectstart'])studio.addEventListener(n,e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
  // Hold the shutter to film, let go to finish. A quick tap still takes a photo.
  let wait=0,held=false,skip=false,from=0,z0=1;
  const filming=()=>main.textContent.includes('Pause');
  function release(){
    clearTimeout(wait);if(!held)return;held=false;shutter.classList.remove('ct-held');
    skip=true;setTimeout(()=>skip=false,400);
    let tries=0,since=0;
    const stop=setInterval(()=>{if(!studio.isConnected||++tries>150)return clearInterval(stop);if(!filming())return;since+=100;if(since>=800){clearInterval(stop);done.click()}},100);
  }
  shutter.addEventListener('pointerdown',e=>{
    if(main.textContent!=='● Record')return;
    from=e.clientY;z0=+range.value;try{shutter.setPointerCapture(e.pointerId)}catch{}
    wait=setTimeout(()=>{held=true;shutter.classList.add('ct-held');if(window.mgCamMode==='POST')studio.querySelector('[aria-label="STORY mode"]').click();navigator.vibrate?.(20);main.click()},350);
  });
  shutter.addEventListener('pointermove',e=>{if(held)setZoom(z0+(from-e.clientY)/70)});
  for(const n of['pointerup','pointercancel'])shutter.addEventListener(n,release);
  // The click that follows a hold must not take a photo or pause the video.
  shutter.parentElement.addEventListener('click',e=>{if((skip||held)&&shutter.contains(e.target)){e.stopPropagation();e.preventDefault();skip=false}},true);
};
// Posted photos: pinch to look closer, let go and it springs back.
let zoomed=null,start=null;
const two=t=>({d:Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
app.addEventListener('touchstart',e=>{if(e.touches.length!==2)return;const img=e.target.closest('img');if(!img||img.closest('.studio')||img.offsetWidth<150)return;zoomed=img;start=two(e.touches);img.style.transition='';img.style.position='relative';img.style.zIndex=30},{passive:true});
app.addEventListener('touchmove',e=>{if(!zoomed||e.touches.length!==2)return;e.preventDefault();const n=two(e.touches),k=Math.min(4,Math.max(1,n.d/start.d));zoomed.style.transform=`translate(${n.x-start.x}px,${n.y-start.y}px) scale(${k})`},{passive:false});
for(const n of['touchend','touchcancel'])app.addEventListener(n,e=>{if(!zoomed||e.touches.length>1)return;const img=zoomed;zoomed=null;img.style.transition='transform .2s';img.style.transform='';setTimeout(()=>{img.style.zIndex='';img.style.position=''},220)});
document.head.append(E('style',{textContent:`
.studio{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}.studio input,.studio textarea{-webkit-user-select:text;user-select:text}
.studio button.cs-shutter{touch-action:none}.studio button.cs-shutter.ct-held{transform:scale(1.25)}
.ct-zoom{position:absolute;bottom:108px;left:0;right:0;display:flex;justify-content:center;gap:10px;pointer-events:none}
.studio button.ct-z{pointer-events:auto;width:40px;height:40px;border-radius:50%;background:#0007;padding:0;font-size:12px;font-weight:800}.studio button.ct-z.on{width:46px;height:46px;background:#000b;color:#ffd60a;font-size:13px}
.ct-hint{position:absolute;bottom:0;left:0;right:0;text-align:center;font-size:11px;pointer-events:none;text-shadow:0 1px 4px #000}
.studio[data-mode=REEL] .ct-hint,.studio.recording .ct-hint{display:none}`}));
})();
