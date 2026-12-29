// Neon glass look from the Founder's Reels picture, on every screen. Add-only: same buttons, same actions. Load last.
(()=>{
const B0='body:not(#_a#_b)';
const ico=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
document.head.append(E('style',{},`
${B0}{background:#04020f url(neon-bg.jpg) center top/cover fixed!important;color:#f3f0ff}
${B0} :is(#app,main){background:transparent!important}
/* every button, box and card: dark glass with a violet to blue edge */
${B0} :is(button:not(.s8ic,.s8who,.hl-dots,.cl-more,.c8-play),.mg-chip):not(#nav button,.s8act button,.stories button,.s8reeltop button,.head button,.bio button,.stats button){
  border:1.5px solid transparent!important;border-radius:999px;color:#fff!important;
  background:linear-gradient(rgba(20,10,48,.82),rgba(12,6,34,.82)) padding-box,linear-gradient(100deg,#8b5cff,#3a63ff 45%,#6d3bd6 70%,#c84bff) border-box!important;
  box-shadow:0 0 14px rgba(112,72,255,.45),inset 0 1px 6px rgba(160,130,255,.28)!important}
/* main actions: filled glow */
${B0} :is(button.p,.mg-btn-primary,.cl-go,.cl-talk button,button.mg-hv,.tabs button.on):not(#nav button,.s8reeltop button){
  background:linear-gradient(100deg,#3b2cff,#8b23f0 50%,#e32ab4) padding-box,linear-gradient(100deg,#8fb4ff,#c99bff,#ff9ae0) border-box!important;
  box-shadow:0 0 22px rgba(150,60,255,.7),inset 0 2px 8px rgba(255,255,255,.3)!important}
${B0} :is(input:not([type=checkbox],[type=range],[type=file]),textarea,select){background-color:rgba(14,8,38,.8)!important;color:#fff!important;border:1.5px solid rgba(130,100,255,.55)!important;box-shadow:0 0 12px rgba(100,70,255,.28)!important}
${B0} :is(article,.mg-card,.cl-chat .bubble:not(.me),.s8sheet){background:rgba(16,8,42,.78)!important;border:1.5px solid rgba(130,100,255,.5)!important;box-shadow:0 0 16px rgba(100,70,255,.3),inset 0 1px 0 rgba(255,255,255,.08)!important}
/* bottom menu */
${B0} #nav{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;width:auto!important;margin:0 auto!important;max-width:500px!important;box-sizing:border-box;padding-bottom:8px!important;
  border-radius:30px!important;border:1.5px solid transparent!important;background:linear-gradient(rgba(16,9,42,.94),rgba(9,5,28,.96)) padding-box,linear-gradient(100deg,#7b5cff,#3553e8 50%,#b14bff) border-box!important;
  box-shadow:0 0 24px rgba(112,72,255,.6),inset 0 1px 10px rgba(150,120,255,.22)!important;overflow:visible}
${B0} #nav>button{position:relative}
${B0} #nav>button.ng-on{color:#fff!important;text-shadow:0 0 10px #b98cff}
${B0} #nav>button.ng-on:not(:nth-child(3)) svg{filter:drop-shadow(0 0 6px #8fc4ff)}
${B0} #nav>button.ng-on::after{content:"";position:absolute;content:""!important;position:absolute!important;display:block!important;left:6%!important;right:6%!important;width:auto!important;margin:0!important;bottom:-4px!important;height:3px!important;border-radius:3px!important;background:linear-gradient(90deg,#24e6ff,#8b5cff,#ff3fc0);box-shadow:0 0 12px 3px rgba(130,90,255,.85)}
${B0} #nav>button.ng-on:not(:nth-child(3)){background:radial-gradient(70% 75% at 50% 75%,rgba(70,140,255,.38),rgba(139,92,255,.18) 55%,transparent 75%)!important;border-radius:22px}
/* Reels */
${B0} .s8reeltop button.s8t{font-size:19px;background:none!important;border:0!important;box-shadow:none!important;color:#9c99b8!important;position:relative;padding-bottom:12px}
${B0} .s8reeltop button.s8t.on{color:#fff!important}
${B0} .s8reeltop button.s8t.on::after{content:"";position:absolute;left:-14px;right:-6px;bottom:0;height:3px;background:linear-gradient(90deg,transparent,#24d8ff,#8b5cff,#ff3fc0,transparent);box-shadow:0 0 10px #8b5cff}
${B0} .mg-fxbar{gap:8px;justify-content:center;flex-wrap:nowrap;left:0!important;right:0!important;width:100%!important;transform:none!important;box-sizing:border-box;padding:0 8px!important}
${B0} .mg-fxbar button{display:flex;align-items:center;gap:8px;padding:10px 12px!important;font-size:14px;white-space:nowrap}
${B0} .mg-fxbar button::before{content:"";width:22px;height:22px;flex:none;background:linear-gradient(135deg,#fff,#b98cff 55%,#4fd8ff);-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
${B0} .mg-fxbar button:nth-child(1){--i:${ico("<path d='M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5zM5 21h14'/>")}}
${B0} .mg-fxbar button:nth-child(2){--i:${ico("<circle cx='12' cy='12' r='6'/><ellipse cx='12' cy='12' rx='11' ry='4' transform='rotate(-22 12 12)'/>")}}
${B0} .mg-fxbar button:nth-child(3){--i:${ico("<ellipse cx='12' cy='12' rx='6' ry='10'/><ellipse cx='12' cy='12' rx='3' ry='7'/>")}}
${B0} .reels.s8empty{background:transparent!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
${B0} .reels.s8empty p{font-size:19px;color:#d9d6ee;margin:0;text-align:center}
${B0} .reels.s8empty .mg-watermark{position:static!important;inset:auto!important;background:none!important;order:1;display:block;opacity:1;width:auto;height:auto}
${B0} .reels.s8empty .mg-watermark>span{font-size:0!important;line-height:0;transform:none!important;position:static!important;background:none!important;display:block;text-align:center;opacity:1!important;-webkit-text-fill-color:initial}
${B0} .reels.s8empty .mg-watermark>span::before{content:"";display:block;width:110px;height:58px;margin:0 auto 8px;background:url(neon-mg.jpg) center/contain no-repeat;mix-blend-mode:screen}
${B0} .reels.s8empty .mg-watermark small{display:block;font-size:12px!important;line-height:1.5;letter-spacing:.3em;color:#cfc8ee;-webkit-text-fill-color:#cfc8ee;white-space:nowrap}
${B0} .reels.s8empty>p{order:0}${B0} .reels.s8empty>button{order:2}
${B0} .reels.s8empty button.p{font-size:18px;font-weight:700;padding:15px 34px;width:auto}
`));
let last=0;
const EMOJI=/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+\s*/gu;
function plain(){
  for(const el of app.querySelectorAll('button,button span,h1,h2,h3,label,.mg-chip')){
    if(el.closest('.bio,.bubble,.comments,.s8act,.rail'))continue;
    for(const n of el.childNodes){if(n.nodeType!==3)continue;const t=n.data.replace(EMOJI,'');if(t!==n.data&&t.trim())n.data=t}
  }
}
[...nav.children].forEach((b,i)=>b.addEventListener('click',()=>{last=i;setTimeout(mark,60)},true));
const where=()=>app.querySelector('.cl-head')?3:app.querySelector('.reels')?1:app.querySelector(':scope>.stories')?0:app.querySelector('.stats')?4:app.querySelector('.cr-link')?2:last;
function mark(){
  const i=where();[...nav.children].forEach((b,j)=>b.classList.toggle('ng-on',i===j));
  plain();
}
new MutationObserver(mark).observe(app,{childList:true,subtree:true});mark();
})();
