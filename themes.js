// Settings > Appearance (5 themes, saved to this phone and the account) and the Chrissy AI tab. Add-only.
(()=>{
const T={purple:['MG Purple','Dark purple · pink'],'clean-light':['Clean Light','White · soft purple · pink'],blue:['Ocean Blue','Deep blue · cyan',['#031326','#06213f','#0b2a4d','#0369a1','#0e7490','#67e8f9','56,189,248']],
 sunset:['Sunset Creator','Dark plum · orange · pink',['#1c0714','#2d0b20','#3d1230','#c2410c','#be185d','#fb923c','251,113,133']],emerald:['Emerald Table','Black · green · gold',['#020a06','#06351f','#0a1f16','#047857','#a16207','#00e68c','0,230,140']],
 'apple-fire':['Apple Fire','Black · red · orange',['#0d0202','#330a06','#220806','#d70015','#c2550a','#ff9500','255,80,40']],
 galaxy:['Midnight Galaxy','Midnight · indigo · silver',['#02020d','#14143d','#0e0e2b','#3f4bd1','#6d5ad0','#d6d9ff','124,140,255']],
 chrissy:['Chrissy AI','Deep teal · gold',['#021414','#064d4a','#062a29','#00796b','#96700a','#00e5cc','0,229,204']]};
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
 ${hi_} #app label.opt input[type=checkbox]:checked{background:radial-gradient(circle at 37px 50%,#fff 11px,transparent 12px),linear-gradient(90deg,${a},${b})!important}
 ${hi_} nav{background:linear-gradient(${card}f2,${bg}f5) padding-box,linear-gradient(100deg,${a},${b}) border-box!important;box-shadow:0 0 20px rgba(${rgb},.45)!important}`}
css+=`:root[data-theme=light] body{background:#fff;color:#111118}:root[data-theme=light] .s8logo b{filter:none}:root[data-theme=light] nav{background:#fff}
:root[data-theme=light] .tabs button:not(.p),:root[data-theme=light] .mc-tab{color:#3b0764!important;border:1px solid #c4b5fd!important}
:root[data-theme=light] .s8ic.r8chr{color:#6d28d9!important}:root[data-theme=light] nav button{color:#27272a!important;opacity:1!important}:root[data-theme=light] nav button.on,:root[data-theme=light] nav button:first-child{color:#6d28d9!important}
:root[data-theme=light] button.xt-link{color:#6d28d9!important}:root[data-theme=light] .note.r8ai{color:#2e1065;background:#f3e8ff}
.th-row{display:flex!important;gap:10px;align-items:center;width:100%;text-align:left;margin:6px 0;min-height:54px}.th-dot{flex:none;width:34px;height:34px;border-radius:50%}.th-row span:nth-child(2){flex:1}.th-row small{display:block;opacity:.75}
.th-nav i{display:grid;place-items:center;width:23px;height:23px;margin:auto;border-radius:50%;background:var(--mg-grad);color:#fff;font-style:normal;font-size:13px}`;
// Clean Light: white screens, dark text. Pictures, video and filled buttons keep white text.
{const H=':root[data-theme=clean-light] body:not(:has(#app .reels,#app .s8live)):not(#_a#_b#_c#_d#_e#_f#_g#_h#_i#_j#_k#_l)';
 const keep=':is(.p,.p *,.cl-go,.cl-go *,.cl-talk button,.cl-talk button *,.mg-cards *,.toolbox>summary,.toolbox>summary *,.plats i,.plats i *,.s8av,.s8av *,.s8tile,.s8tile *,.cr-cam,.cr-cam *,.r8pick,.r8pick *,.reels *,.s8live *,.sm-orb *,.sm-red,.sm-red *,.sm-del,button.mg-hv,button.mg-hv *,.ring *,.th-dot)';
 css+=`${H}{background:radial-gradient(120% 55% at 100% 0,#ffe1f3,transparent 60%),linear-gradient(180deg,#ffffff,#f3e8ff) fixed!important;color:#17102b!important;color-scheme:light}
 ${H} #app :not(${keep}){color:#17102b!important;text-shadow:none!important}
 ${H} #app :is(small,small *,.note,.sm-tx small):not(${keep}){color:#5d5575!important}
 ${H} #app :is(button:not(.p,.cl-go,.sm-red,.sm-del,.s8ic,.s8who,.s8x,.cl-talk button,.mg-hv),.mg-chip,article,.mg-card,.s8sheet,.plats,.sm-hero,.bubble,.sm-row:not(.sm-red),input:not([type=checkbox],[type=range],[type=file]),textarea,select):not(.mg-cards button,.hi button,.stories button,.s8act button,.head button,.bio button,.stats button,.reels *,.s8live *){background:#ffffff!important;border-color:rgba(139,92,255,.35)!important;box-shadow:0 4px 16px rgba(255,47,179,.12)!important}
 ${H} #app label.opt input[type=checkbox]:not(:checked){background:radial-gradient(circle at 15px 50%,#fff 11px,transparent 12px),#c9c2da!important}
 ${H} #nav{background:#ffffff!important;border:1.5px solid rgba(139,92,255,.35)!important;box-shadow:0 6px 22px rgba(139,92,255,.22)!important}
 ${H} #nav>button{color:#17102b!important;text-shadow:none!important}
 ${H} #app .c8head span,${H} #app .c8head span *{color:#17102b!important;-webkit-text-fill-color:#17102b!important}
 ${H} #app .mg-aud{background:#ffffff!important}
 ${H} #app :is(.cr-cam,.r8pick){background:linear-gradient(120deg,#4a3bd6,#b02bb0)!important}
 ${H} #app :is(h1,.c8-sub){color:#17102b!important;-webkit-text-fill-color:#17102b!important}
 ${H}.sm-on::before{background:#fff}`}
document.head.append(E('style',{},css));
const get=()=>{try{const k=localStorage.getItem('mg_theme');return T[k]?k:'purple'}catch{return'purple'}};
let theme=get();
function paint(){document.documentElement.dataset.theme=theme;const dark=true;if(document.body.classList.contains('dark')!==dark)document.body.classList.toggle('dark',dark)}
new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['class']});
function set(k,account){theme=k;try{localStorage.setItem('mg_theme',k)}catch{}paint();if(account&&db)(async()=>{if((await db.auth.updateUser({data:{mg_theme:k}})).error)throw Error()})().catch(()=>say('Saved on this phone only.'))}
let pulled=false; // once signed in, the account choice wins
new MutationObserver(()=>{if(pulled||!me)return;pulled=true;const k=me.user_metadata?.mg_theme;if(T[k]&&k!==theme)set(k)}).observe(app,{childList:true});
const old=settings;
settings=async function(){await old();
 const rows=Object.entries(T).map(([k,[name,sub,c]])=>{const b=B('',()=>{set(k,true);return settings()},'th-row');
  b.append(E('span',{className:'th-dot',style:'background:'+(c?`linear-gradient(135deg,${c[0]} 40%,${c[4]})`:k==='clean-light'?'linear-gradient(135deg,#fff 50%,#e9d5ff 50%,#ffb3e2);border:2px solid #8b5cff':'linear-gradient(135deg,#3b0764 40%,#ec4899)')}),E('span',{},E('b',{},name),E('small',{},sub)),E('span',{className:'th-check'},theme===k?'✓':''));b.ariaPressed=String(theme===k);return b});
 const box=E('div',{},E('h3',{},'Appearance'),...rows,E('p',{className:'note'},''),B('Reset to MG Purple',()=>{set('purple',true);return settings()}));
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
