// MG-CORE "After Hours" look: purple-to-pink brand, night screens. Settings > Dark mode switches to light. Add-only; remove this file to undo.
(()=>{
const css=`
:root{--ink:var(--mg-ink);--panel:var(--mg-card-dark);--panel2:var(--mg-card-dark);--line:var(--mg-line-dark);--text:#fff;--muted:#a3a3b8;--violet:var(--mg-violet);--orchid:var(--mg-magenta);--pink:var(--mg-pink);--light:var(--mg-grad)}
body{font-family:var(--mg-font);-webkit-font-smoothing:antialiased;padding:0 14px 112px;letter-spacing:-.005em}
button{border-radius:14px;min-height:40px;transition:transform .12s ease}button:active{transform:scale(.96)}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:2px solid var(--violet);outline-offset:2px}
input,textarea,select{border-radius:14px}
.bar{font-size:20px;letter-spacing:-.02em;padding:12px 0}button.ic,.hi button,nav button,.icons button{min-height:0}
.mg-brand{text-align:center;margin:2px 0 14px}.mg-brand b{display:block;font-size:34px;line-height:1.05;font-weight:900;letter-spacing:-.045em;background:var(--light);-webkit-background-clip:text;background-clip:text;color:transparent}.mg-brand span{font-size:13px;opacity:.7}
.mg-dock{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:4px 0 14px;align-items:start}.mg-dock>.two{display:contents}
.mg-dock>.two>button,.mg-dock>button,.mg-dock details.toolbox>summary{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:100%;height:66px;margin:0;padding:6px 2px;border-radius:18px;font-size:11px;font-weight:700}
.mg-dock i{font-style:normal;font-size:20px;line-height:1}
.mg-dock>details{margin:0}.mg-dock>details[open]{grid-column:1/-1}
.ring{background:var(--light)}.hi .ring{width:64px;height:64px}
.two>button{min-height:44px}
.tabs{gap:6px;overflow-x:auto}.tabs button{border-radius:999px;padding:8px 13px;white-space:nowrap;flex:none}
.grid{gap:3px;margin:4px -14px}.grid img,.grid video{aspect-ratio:4/5!important;border-radius:4px;width:100%;object-fit:cover}
article{border-radius:22px;padding:12px;box-shadow:0 8px 28px #a855f726}article>img,article>video{border-radius:16px}
.p,.tabs button.p,details.toolbox>summary{background:var(--light);color:#fff}
nav{left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:410px;border-radius:28px;padding:8px 6px;border:1px solid #0000000f;-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6)}
nav button:nth-child(3) svg{background:var(--light);box-shadow:0 6px 22px #8b5cf699}
#msg{bottom:100px;border-radius:14px}

body.dark{background-color:var(--ink);color:var(--text);min-height:100vh}
body.dark button:not(.p){background:var(--panel2);color:var(--text)}
body.dark button.ic,body.dark .icons button,body.dark .hi button,body.dark .stories button,body.dark nav button{background:none}
body.dark input,body.dark textarea,body.dark select,body.dark .tools input{background:var(--panel);color:var(--text);border:1px solid var(--line)}
body.dark ::placeholder{color:var(--muted)}
body.dark nav{background:#17112dd9;border-color:#ffffff14;box-shadow:0 10px 34px #0009}
body.dark article{background:var(--panel);border-color:var(--line)}
body.dark .plats{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:10px;box-shadow:none}
body.dark .chip,body.dark .bubble:not(.me){background:var(--panel2);color:var(--text)}
body.dark .ring>span,body.dark .ring>img{border-color:var(--ink);background:var(--panel);color:#c4b5fd}
body.dark .plus{border-color:var(--ink)}
body.dark .note{color:var(--muted)}body.dark a{color:#a5b4fc}
body.dark .icons button.on{color:#c4b5fd;border-bottom-color:var(--violet)}
body.dark .mg-dock>.two>button:not(.p),body.dark .mg-dock>button:not(.p){background:var(--panel);border:1px solid var(--line)}
body.dark .cs-sheet{background:#151027ee;color:var(--text);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
body.dark .studio .cs-sheet button:not(.p){color:var(--text);background:var(--panel2)}
.tabs button.p,.icons button.on{border-color:var(--orchid)}.icons button.on{color:#a21caf}a{color:#a21caf}
body:not(.dark) .mg-dock>.two>button:not(.p),body:not(.dark) .mg-dock>button:not(.p){background:#faf5ff;border:1px solid #f0abfc66;box-shadow:0 4px 14px #a855f71f}
body.dark a{color:#f0abfc}
.mg-mark{margin-left:auto;font-weight:900;font-size:17px;letter-spacing:-.04em;background:var(--light);-webkit-background-clip:text;background-clip:text;color:transparent}
.mg-red{display:inline-block;background:#e11d48;color:#fff;font-size:11px;font-weight:800;border-radius:7px;padding:3px 7px;font-variant-numeric:tabular-nums}
.stories .mg-on{position:relative}.stories .mg-on .mg-red{position:absolute;top:50px;left:50%;transform:translateX(-50%);font-size:9px;padding:2px 6px}
.mg-fxbar{position:fixed;top:calc(10px + env(safe-area-inset-top));left:0;right:0;z-index:6;display:flex;justify-content:center;gap:8px}
.mg-fxbar button,body.dark .mg-fxbar button:not(.p){background:#150f28cc;color:#fff;border:1px solid #d946ef99;border-radius:999px;font-size:13px;font-weight:700;padding:8px 13px}
@media (prefers-reduced-motion:reduce){button{transition:none}button:active{transform:none}}`;
document.head.append(E('style',{textContent:css}));
// Home: a wordmark, and the big stacked buttons become one row of tiles. Same buttons, same actions.
const tile=(b,icon,label)=>{b.setAttribute('aria-label',label);b.replaceChildren(E('i',{},icon),document.createTextNode(label))};
function dress(){
  const stories=app.querySelector('.stories');if(!stories)return;
  const find=t=>[...app.querySelectorAll('button')].find(b=>b.textContent.includes(t));
  const tag=[...app.querySelectorAll('.tag')].find(e=>e.textContent.includes('One Home')&&!e.hidden);if(tag)tag.hidden=true;
  if(!app.querySelector('.mg-brand'))app.querySelector('.bar')?.after(E('div',{className:'mg-brand'},E('img',{src:'mg-mark.png',alt:'MG',style:'height:40px;width:auto;vertical-align:middle'}),E('span',{},'One home. All creators.')));
  let dock=app.querySelector('.mg-dock');
  const messages=find('Messages');
  if(!dock){const row=messages?.parentElement;if(!row||!row.classList.contains('two')||row.parentElement!==app)return;
    dock=E('div',{className:'mg-dock'});row.before(dock);dock.append(row);
    [...row.children].forEach(b=>{const t=b.textContent;for(const[k,i]of[['Messages','✉️'],['Activity','💜'],['Saved','🔖']])if(t.includes(k))tile(b,i,k)})}
  const chrissy=find('Chat with Chrissy');if(chrissy){const row=chrissy.parentElement;tile(chrissy,'✨','Chrissy');dock.append(chrissy);if(row!==app&&row!==dock&&!row.children.length)row.remove()}
  const tools=app.querySelector('details.toolbox');if(tools&&tools.parentElement!==dock){tile(tools.querySelector('summary'),'🧰','Tools');dock.append(tools)}
}
function tone(){
  // 008's ruling: Reels, Camera, Live and Messages are dark; Home, Profile and Edit are light. Settings > Dark mode darkens everything.
  const heading=app.querySelector('.bar b')?.textContent||'';
  const night=!!app.querySelector('.reels,.lv-chat,.studio,.s8head,input[placeholder^="Message @"]')||/^(Reels|Messages|Live|Live ended|✦ Chrissy)$/.test(heading);
  const d=true; // Founder theme lock: every screen dark
  document.body.classList.toggle('dark',d);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',d?'#0a0716':'#ffffff');
}
const oldLook=look;look=function(){oldLook();tone()};
// Reels: the three signature effects, one tap into the camera with that effect on.
const SIGNATURE=[['👑 Crown','Crown 001 face'],['🟣 Seat Aura','Seat Aura face'],['🚪 Portal','Portal Door effect']];
const use=label=>run(async()=>{await camera();app.querySelector('.studio [aria-label="'+label+'"]')?.click()});
// Home: a red LIVE badge for each person who is live right now (from the real list, nothing made up).
async function liveNow(row){
  try{const{data}=await db.functions.invoke('live',{body:{action:'list'}});
    for(const r of(data?.rooms||[]).slice().reverse()){
      const x=B('',()=>[...app.querySelectorAll('.hi button')].find(b=>b.lastChild?.textContent==='Live')?.click(),'mg-on');x.setAttribute('aria-label',r.username+' is live');
      x.append(E('span',{className:'ring'},E('span',{},(r.username[0]||'?').toUpperCase())),E('b',{className:'mg-red'},'LIVE'),r.username);row.children[0]?.after(x)}
  }catch{}
}
function extras(){
  const reelsBox=app.querySelector('.reels');
  if(reelsBox&&!app.querySelector('.mg-fxbar'))app.append(E('div',{className:'mg-fxbar'},...SIGNATURE.map(([n,l])=>B(n,use(l)))));
  const bar=app.querySelector('.bar');
  if(bar&&!app.querySelector('.stories')&&!bar.querySelector('.mg-mark')&&!bar.querySelector('button:not(:first-child)'))bar.append(E('span',{className:'mg-mark'},E('img',{src:'mg-mark.png',alt:'MG',style:'height:24px;width:auto;vertical-align:middle'})));
  const row=app.querySelector('.stories');if(row&&!row.dataset.live){row.dataset.live='1';liveNow(row)}
}
new MutationObserver(()=>{dress();extras();tone()}).observe(app,{childList:true,subtree:true});dress();extras();tone();
})();
