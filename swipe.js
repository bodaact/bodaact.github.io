// Swipe left or right between Home, Search, Reels and your Profile. Small dots show where you are.
// Reels already move up and down one video at a time. Add-only.
(()=>{
const PAGES=[
  [()=>app.classList.contains('s8home'),()=>home()],
  [()=>!!app.querySelector(':scope>input[aria-label^="Search people"]'),()=>search()],
  [()=>!!app.querySelector(':scope>.reels'),()=>nav.children[1].click()],
  [()=>app.classList.contains('fx-own'),()=>nav.children[4].click()],
];
const dots=E('div',{className:'mg-dots',ariaHidden:'true'},...PAGES.map(()=>E('i')));
document.head.append(E('style',{},'.mg-dots{position:fixed;left:0;right:0;bottom:calc(82px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:6px;z-index:60;pointer-events:none;opacity:0;transition:opacity .25s}.mg-dots.on{opacity:1}.mg-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.35)}.mg-dots i.on{background:#ff2fb3}'));
document.body.append(dots);
// Leave swipes alone on anything that already uses them.
const taken=el=>{
  if(el.closest('input,textarea,select,video[controls],[role=dialog],.viewer,.s8sheet'))return true;
  for(;el&&el!==app;el=el.parentElement)if(el.scrollWidth>el.clientWidth+4&&/auto|scroll/.test(getComputedStyle(el).overflowX))return true;
  return false;
};
let from=null,hide=0;
app.addEventListener('touchstart',e=>{const t=e.touches[0];from=e.touches.length===1&&!taken(e.target)?{x:t.clientX,y:t.clientY,at:Date.now()}:null},{passive:true});
app.addEventListener('touchend',e=>{
  if(!from)return;const t=e.changedTouches[0],dx=t.clientX-from.x,dy=t.clientY-from.y,quick=Date.now()-from.at<600;from=null;
  if(!me||nav.hidden||!quick||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;
  const at=PAGES.findIndex(([here])=>here()),to=at+(dx<0?1:-1);
  if(at<0||to<0||to>=PAGES.length)return;
  [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===to));dots.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>dots.classList.remove('on'),1400);
  Promise.resolve(PAGES[to][1]()).catch(x=>say(x.message));
},{passive:true});
})();
