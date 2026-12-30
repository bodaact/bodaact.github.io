// Settings > Appearance (5 themes, saved to this phone and the account) and the Chrissy AI tab. Add-only.
(()=>{
const T={purple:['MG Purple','Dark purple · pink'],blue:['Ocean Blue','Deep blue · cyan',['#031326','#06213f','#0b2a4d','#0284c7','#22d3ee','#67e8f9','56,189,248']],
 sunset:['Sunset','Dark plum · orange · pink',['#1c0714','#2d0b20','#3d1230','#c2410c','#ec4899','#fb923c','251,113,133']],emerald:['Emerald','Black · green · gold',['#050806','#0a120d','#121c15','#047857','#ca8a04','#34d399','52,211,153']]};
let css='';
for(const[k,[,,c]]of Object.entries(T)){if(!c)continue;const[bg,bg2,card,a,b,hi,rgb]=c,s=`:root[data-theme=${k}]`;
 css+=`${s}{--mg-bg:${bg};--mg-bg2:${bg2};--mg-ink:${bg};--mg-card-dark:${card};--mg-card:${card};--mg-card-solid:${card};--mg-line:rgba(${rgb},.34);--mg-line-dark:rgba(${rgb},.3);--mg-violet:${a};--mg-purple:${a};--mg-pink:${b};--mg-magenta:${hi};--mg-grad:linear-gradient(90deg,${a},${b});--mg-grad-pink:linear-gradient(90deg,${a},${b});--mg-grad-soft:linear-gradient(135deg,${a},${b})}
 ${s} body.dark{background:radial-gradient(90% 55% at 85% -5%,rgba(${rgb},.28),transparent 60%),linear-gradient(180deg,${bg2},${bg}) fixed}
 ${s} body.dark .p,${s} body.dark nav button:nth-child(3) svg,${s} body.dark .ring{background:linear-gradient(135deg,${a},${b})!important}
 ${s} body.dark nav,${s} body.dark article,${s} body.dark .plats{background:${card};border-color:rgba(${rgb},.3)}
 ${s} .s8logo b{filter:none}`;
 // The whole screen follows the colour, not only the buttons.
 const hi_=`${s} body:not(#_a#_b#_c#_d#_e#_f#_g#_h#_i#_j)`;
 css+=`${hi_}{background:radial-gradient(120% 55% at 100% 0,${a}88,transparent 62%),radial-gradient(110% 50% at 0 45%,${b}55,transparent 62%),radial-gradient(120% 45% at 70% 105%,${hi}44,transparent 65%),linear-gradient(180deg,${bg2},${bg}) fixed!important}
 ${hi_} #app :is(.sm-row:not(.sm-danger),.th-row,article,.mg-card,.s8sheet,.plats,input:not([type=checkbox],[type=range],[type=file]),textarea,select){background:${card}e6!important;border-color:rgba(${rgb},.6)!important;box-shadow:0 0 14px rgba(${rgb},.22)!important}
 ${hi_} #app :is(button:not(.p,.sm-row,.th-row,.s8ic,.s8who,.s8x,.cl-talk button),.mg-chip):not(.mg-cards button,.hi button,.s8act button,.stories button,.s8reeltop button,.head button,.bio button,.stats button){background:linear-gradient(${card},${bg2}) padding-box,linear-gradient(100deg,${a},${b}) border-box!important;box-shadow:0 0 12px rgba(${rgb},.35)!important}
 ${hi_} #app :is(button.p,.cl-go,button.mg-hv){background:linear-gradient(100deg,${a},${b})!important;box-shadow:0 0 18px rgba(${rgb},.55)!important}
 ${hi_} nav{background:linear-gradient(${card}f2,${bg}f5) padding-box,linear-gradient(100deg,${a},${b}) border-box!important;box-shadow:0 0 20px rgba(${rgb},.45)!important}`}
css+=`:root[data-theme=light] body{background:#fff;color:#111118}:root[data-theme=light] .s8logo b{filter:none}:root[data-theme=light] nav{background:#fff}
:root[data-theme=light] .tabs button:not(.p),:root[data-theme=light] .mc-tab{color:#3b0764!important;border:1px solid #c4b5fd!important}
:root[data-theme=light] .s8ic.r8chr{color:#6d28d9!important}:root[data-theme=light] nav button{color:#27272a!important;opacity:1!important}:root[data-theme=light] nav button.on,:root[data-theme=light] nav button:first-child{color:#6d28d9!important}
:root[data-theme=light] button.xt-link{color:#6d28d9!important}:root[data-theme=light] .note.r8ai{color:#2e1065;background:#f3e8ff}
.th-row{display:flex!important;gap:10px;align-items:center;width:100%;text-align:left;margin:6px 0;min-height:54px}.th-dot{flex:none;width:34px;height:34px;border-radius:50%}.th-row span:nth-child(2){flex:1}.th-row small{display:block;opacity:.75}
.th-nav i{display:grid;place-items:center;width:23px;height:23px;margin:auto;border-radius:50%;background:var(--mg-grad);color:#fff;font-style:normal;font-size:13px}`;
document.head.append(E('style',{},css));
const get=()=>{try{const k=localStorage.getItem('mg_theme');return T[k]?k:'purple'}catch{return'purple'}};
let theme=get();
function paint(){document.documentElement.dataset.theme=theme;const dark=theme!=='light';if(document.body.classList.contains('dark')!==dark)document.body.classList.toggle('dark',dark)}
new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['class']});
function set(k,account){theme=k;try{localStorage.setItem('mg_theme',k)}catch{}paint();if(account&&db)(async()=>{if((await db.auth.updateUser({data:{mg_theme:k}})).error)throw Error()})().catch(()=>say('Saved on this phone only.'))}
let pulled=false; // once signed in, the account choice wins
new MutationObserver(()=>{if(pulled||!me)return;pulled=true;const k=me.user_metadata?.mg_theme;if(T[k]&&k!==theme)set(k)}).observe(app,{childList:true});
const old=settings;
settings=async function(){await old();
 const rows=Object.entries(T).map(([k,[name,sub,c]])=>{const b=B('',()=>{set(k,true);return settings()},'th-row');
  b.append(E('span',{className:'th-dot',style:'background:'+(c?`linear-gradient(135deg,${c[0]} 40%,${c[4]})`:k==='light'?'#fff;border:2px solid #7c3aed':'linear-gradient(135deg,#3b0764 40%,#ec4899)')}),E('span',{},E('b',{},name),E('small',{},sub)),E('span',{className:'th-check'},theme===k?'✓':''));b.ariaPressed=String(theme===k);return b});
 const box=E('div',{},E('h3',{},'Appearance'),...rows,E('p',{className:'note'},'Clean Light is not ready yet, so it is turned off.'),B('Reset to MG Purple',()=>{set('purple',true);return settings()}));
 const at=[...app.querySelectorAll('h3')].find(h=>h.textContent==='Display and playback');at?at.before(box):app.append(box);
 // The theme picker replaces the old dark mode switch.
 [...app.querySelectorAll('label.opt')].find(l=>l.textContent==='Dark mode')?.setAttribute('hidden','');
};
// Bottom bar: Chrissy AI takes the Search spot. Search stays at the top of Home.
if(nav.children[3]){const b=B('',()=>chrissy(),'th-nav');b.append(E('i',{},'✦'),'Chrissy AI');nav.children[3].replaceWith(b)}
const oldChrissy=chrissy;
chrissy=async function(s){await oldChrissy(s);const h=app.querySelector('.bar b');if(h?.textContent==='✦ Chrissy')h.textContent='✦ Chrissy AI'};
paint();
})();
