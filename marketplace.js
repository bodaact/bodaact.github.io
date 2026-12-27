// MG-CORE Marketplace: PREVIEW with sample listings. No payments, no database, Founder account only. Add-only.
(()=>{
const MARKETPLACE_LIVE=false, FEE=0.10; // live checkout stays off; members see dollar amounts, never percentages
const CATS=['Beats','Merch','Services','Tickets','Deals','Creator Gear','Movies','Live Gear'];
const ICON={All:'▦',Beats:'♫',Merch:'👕',Services:'💼',Tickets:'🎟️',Deals:'🔥'};
const BANNED=/\b(gun|guns|firearm|ammo|ammunition|knife|weapon|weed|cannabis|vape|cocaine|pills?|replica|counterfeit|knock-?off|bootleg|stolen|porn|adult|puppy|kitten|reptile|scalp|tickets?)\b/i;
const money=c=>'$'+(c/100).toFixed(2);
const fees=(item,ship)=>{const mg=Math.round(item*FEE),proc=Math.round((item+ship)*0.029)+30;return{mg,proc,seller:item+ship-mg-proc}};
const S=(id,title,cat,price,seller,img,extra,desc,ship=0,cond='New')=>({id,title,cat,price,cond,city:'New York, NY',ship,seller,img:img?'mk-'+img+'.jpg':undefined,extra,desc,status:'live',sample:true});
let list=[S(1,'"Neon Nights" Beat','Beats',2499,'JayVibe','beat1','WAV + MP3','Sample beat listing. No audio file yet.'),
  S(2,'MG Core Hoodie','Merch',4900,'MG-CORE','hoodie','','Sample merch listing.',800),
  S(3,'"Midnight Drive" Beat','Beats',1999,'KAIRO','beat2','WAV + MP3','Sample beat listing. No audio file yet.'),
  S(4,'MG Live: Summer Fest','Tickets',3500,'MG Events','fest','Jun 14 • LA','Sample event. No real tickets exist.'),
  S(5,'Mix & Master Service','Services',7900,'AriaSound','mix','Starting price','Sample service listing.'),
  S(6,'MG Snapback Cap','Merch',2800,'MG-CORE','cap','','Sample merch listing.',500)];
const cart=[];
const saved=new Set(),reports=[];let paused=false,q='',cat='All',next=100;
document.head.append(E('style',{},`.mc{padding-bottom:30px;color:#fff}.mc h2{font-size:17px;margin:14px 0 6px}
.mc button{color:#fff;background:#1a1030}.mc button.p{background:linear-gradient(90deg,#7c3aed,#ec4899)}
.mc-head{display:flex;align-items:center;gap:8px;padding:8px 0}.mc-head img{width:62px;mix-blend-mode:screen}.mc-head div{flex:1;min-width:0}.mc-head b{display:block;font-size:22px}.mc-head small{color:#c4a5f5}
.mc button.mc-cart{position:relative;border-radius:50%;width:44px;height:44px;padding:0;border:1px solid #8b5cf666;font-size:18px}.mc-cart i{position:absolute;top:-4px;right:-4px;background:#ec4899;border-radius:9px;font:700 11px/18px system-ui;min-width:18px}
.mc-title{font-size:44px;font-weight:900;margin:6px 0 0;background:linear-gradient(90deg,#8b5cf6,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1.15}.mc-sub{margin:0 0 10px;font-size:18px}.mc-sub span{color:#f472b6}
.mc .mc-search{border-radius:14px;background:#1a1030;border:1px solid #8b5cf666;color:#fff}
.mc-flag{border:1px solid #f59e0b;background:#451a03;color:#fde68a;border-radius:12px;padding:8px 10px;font-size:13px;margin:8px 0}
.mc-cats{display:flex;gap:8px;overflow-x:auto;padding:8px 0}.mc .mc-cats button{flex:none;font-size:14px;border:1px solid #8b5cf666}
.mc-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mc-card{border:1px solid #8b5cf666;border-radius:16px;background:#140c26;overflow:hidden;min-width:0;display:flex;flex-direction:column}
.mc-top{position:relative}.mc .mc-top>button:first-child{display:block;width:100%;padding:0;border-radius:0}
.mc-pic{display:grid;place-items:center;aspect-ratio:386/209;background:linear-gradient(135deg,#312e81,#86198f);font-size:44px;overflow:hidden}.mc-pic img{width:100%;height:100%;object-fit:cover}
.mc-tag{position:absolute;left:7px;top:8px;background:#2a1557;border:1px solid #8b5cf6;border-radius:8px;font:800 11px/1 system-ui;padding:6px 9px;text-transform:uppercase;pointer-events:none}
.mc .mc-heart{position:absolute;right:3px;top:3px;width:38px;height:38px;padding:0;border-radius:50%;background:#1a1030;font-size:18px}
.mc-body{padding:8px;display:flex;flex-direction:column;flex:1;font-size:13px}.mc-body>b{font-size:14px}.mc-by{color:#c4a5f5}
.mc-buy{display:flex;align-items:flex-end;gap:4px;margin-top:auto;padding-top:6px}.mc-buy div{flex:1;min-width:0}.mc-buy b{display:block;font-size:17px}.mc-buy small{color:#c4a5f5;font-size:11px}.mc .mc-buy button{border-radius:20px;padding:8px 16px}
.mc-chrissy{display:flex;align-items:center;gap:12px;border-radius:18px;padding:12px;margin:14px 0 10px;background:linear-gradient(100deg,#3b0764,#4c1d95,#9d174d)}.mc-chrissy img{width:104px;height:120px;object-fit:cover;border-radius:14px}.mc-chrissy b{font-size:24px;display:block}.mc .mc-chrissy button{background:#fff!important;color:#4c1d95!important;margin-top:6px;border-radius:20px}
.mc-lock{text-align:center;border:1px solid #8b5cf666;border-radius:20px;padding:8px;margin:8px auto 14px;width:max-content;max-width:100%;color:#e9d5ff}
.mc-row{border:1px solid #8b5cf666;border-radius:12px;padding:10px;margin:8px 0}.mc select,.mc textarea,.mc input:not([type=checkbox]){width:100%;border-radius:10px;padding:11px;font-size:16px;margin:5px 0;background:#1a1030;color:#fff;border:1px solid #8b5cf666}
.mc button:disabled{opacity:.55}.mc-tab{color:#e879f9!important}`));
const page=(name,back,...kids)=>{show(E('div',{className:'mc'},title(name,back),E('div',{className:'mc-flag'},'Preview. Sample listings, no payments, nothing is saved to the site.'),...kids))};
const pic=x=>E('span',{className:'mc-pic'},x.img?E('img',{src:x.img,alt:x.title}):ICON[x.cat]||'📦');
const add=x=>{if(!cart.includes(x))cart.push(x);say('Added to cart. Payments are not open yet.')};
function tile(x,redraw){
  return E('div',{className:'mc-card'},E('div',{className:'mc-top'},B('',()=>listing(x),''),E('span',{className:'mc-tag'},x.cat),
      Object.assign(B(saved.has(x.id)?'♥':'♡',()=>{saved.has(x.id)?saved.delete(x.id):saved.add(x.id);redraw()},'mc-heart'),{ariaLabel:'Save '+x.title})),
    E('div',{className:'mc-body'},E('b',{},x.title),E('div',{className:'mc-by'},'by '+x.seller+(x.sample?' · Sample':'')),
      E('div',{className:'mc-buy'},E('div',{},E('b',{},money(x.price)),E('small',{},x.extra||'')),B('Buy',()=>{add(x);redraw()},'p'))));
}
function home(){
  const search=field('Search beats, merch, services');search.value=q;search.className='mc-search';const grid=E('div',{className:'mc-grid'}),cats=E('div',{className:'mc-cats'}),empty=E('p',{}),count=E('i',{});
  const bag=Object.assign(B('🛒',basket,'mc-cart'),{ariaLabel:'Cart'});bag.append(count);
  const draw=()=>{const rows=paused?[]:list.filter(x=>x.status==='live'&&(cat==='All'||(cat==='Deals'?x.deal:x.cat===cat))&&(x.title+' '+x.desc+' '+x.cat).toLowerCase().includes(q.toLowerCase()));
    grid.replaceChildren(...rows.map(x=>{const t=tile(x,draw),p=t.querySelector('.mc-top>button');p.ariaLabel='View '+x.title;p.append(pic(x));return t}));
    empty.textContent=paused?'The marketplace is paused.':rows.length?'':cat==='Deals'?'No deals yet.':'Nothing found. Try another word or category.';
    count.textContent=cart.length||'';count.hidden=!cart.length;
    cats.replaceChildren(...['All',...CATS].map(c=>B((ICON[c]?ICON[c]+' ':'')+c,()=>{cat=c;draw()},c===cat?'p':'')))};
  search.oninput=()=>{q=search.value;draw()};
  show(E('div',{className:'mc'},
    E('div',{className:'mc-head'},Object.assign(B('←',()=>location.reload(),'ic'),{ariaLabel:'Back to Home'}),E('img',{src:'mk-logo.jpg',alt:'MG'}),E('div',{},E('b',{},'MG'),E('small',{},'My Generation Marketplace')),Object.assign(B('🔔',()=>activity(),'mc-cart'),{ariaLabel:'Activity'}),bag),
    E('div',{className:'mc-title'},'Marketplace'),E('p',{className:'mc-sub'},'One Home. ',E('span',{},'All Creators.')),
    search,cats,E('div',{className:'mc-flag'},'Preview with sample listings. Nothing here is for sale.'),
    grid,empty,E('div',{className:'row'},B('Sell',()=>sell(),'p'),B('My seller page',dashboard),B('Orders',orders),B('Founder admin',admin)),
    E('div',{className:'mc-chrissy'},E('img',{src:'chrissy-portrait.jpg',alt:'Chrissy, an AI character'}),E('div',{},E('b',{},'Chrissy AI'),E('div',{},'Need help finding the perfect beat or merch?'),B('Ask Chrissy →',()=>say('Chrissy cannot search the marketplace yet.')))),
    E('div',{className:'mc-lock'},'🔒 Payments not open yet'),
    E('h2',{},'Chrissy Creator Picks'),E('p',{className:'note'},'As an Amazon Associate I earn from qualifying purchases.'),E('p',{className:'note'},'Links are off until Amazon Associates approval. No picks yet.'),
    B('Marketplace rules',policies)));
  draw();
}
function basket(){
  page('Cart',home,...(cart.length?cart.map(x=>E('div',{className:'mc-row'},E('b',{},x.title+' · '+money(x.price)),x.ship?E('div',{className:'note'},'Shipping '+money(x.ship)):null,B('Remove',()=>{cart.splice(cart.indexOf(x),1);basket()}))):[E('p',{},'Your cart is empty.')]),
    E('p',{},'Total before tax: '+money(cart.reduce((n,x)=>n+x.price+x.ship,0))),Object.assign(B('Checkout (payments not open yet)',()=>{},'p'),{disabled:true}));
}
function listing(x){
  page(x.title,home,pic(x),E('h2',{},money(x.price)),E('p',{},x.desc),E('p',{},'Condition: '+x.cond),E('p',{},['Beats','Services','Tickets'].includes(x.cat)?'No shipping. Delivery rules are not written yet.':x.ship?'Shipping '+money(x.ship)+', or local pickup near '+x.city:'Free shipping, or local pickup near '+x.city),
    E('p',{},'Seller: @'+x.seller+(x.sample?' (sample seller, no ratings yet)':'')),
    B('Add to cart',()=>add(x),'p wide'),E('p',{className:'note'},'Payments not open yet.'),
    E('div',{className:'row'},B(saved.has(x.id)?'Saved ✓':'Save',()=>{saved.has(x.id)?saved.delete(x.id):saved.add(x.id);listing(x)}),
      B('Share',async()=>{const t=x.title+' '+money(x.price)+' on Marketplace (preview)';if(navigator.share)await navigator.share({title:t}).catch(()=>{});else say('Sharing to post, story or live is not built yet.')}),
      B('Ask Chrissy',()=>say('Chrissy cannot read listings yet.')),B('Report',()=>{reports.push({id:x.id,title:x.title});say('Report noted in this preview only.')})));
}
function sell(x){
  const t=field('Title'),d=E('textarea',{placeholder:'Description',ariaLabel:'Description',rows:3}),p=field('Price in dollars','number'),s=field('Shipping in dollars (0 for free)','number'),city=field('City for local pickup');
  const pick=(label,opts)=>E('select',{ariaLabel:label},...opts.map(o=>E('option',{value:o},o)));
  const c=pick('Category',['Creator Gear','Merch','Beats','Movies','Live Gear','Services','Tickets']),k=pick('Condition',['New','Used, like new','Used, good','Used, fair']),f=E('input',{type:'file',accept:'image/*',ariaLabel:'Listing photo'});
  let img=x?.img;if(x){t.value=x.title;d.value=x.desc;p.value=x.price/100;s.value=x.ship/100;city.value=x.city;c.value=x.cat;k.value=x.cond}
  const math=E('div',{className:'mc-row'}),age=E('input',{type:'checkbox',style:'width:auto'});
  const cents=i=>Math.round(Number(i.value||0)*100);
  const calc=()=>{const a=cents(p),b=cents(s);if(a<100){math.textContent='Enter a price to see what you get.';return}const r=fees(a,b);math.replaceChildren(E('div',{},'Buyer pays '+money(a+b)+' plus tax'),E('div',{},'MG fee '+money(r.mg)),E('div',{},'Card processing about '+money(r.proc)),E('b',{},'You get about '+money(r.seller)))};
  p.oninput=s.oninput=calc;calc();
  f.onchange=()=>{if(f.files[0])img=URL.createObjectURL(f.files[0])};
  const save=status=>()=>{const a=cents(p),b=cents(s);
    if(!t.value.trim()||!d.value.trim())throw Error('Add a title and a description.');
    if(a<100||a>1000000)throw Error('Price must be from $1 to $10,000.');if(b<0||b>50000)throw Error('Shipping must be from $0 to $500.');
    if(BANNED.test(t.value+' '+d.value))throw Error('This looks like a prohibited item. See Marketplace rules.');
    if(status==='live'&&!img)throw Error('Add a photo before publishing.');
    if(status==='live'&&!age.checked)throw Error('Sellers must be 18 or older.');
    const n={id:x?.id||next++,title:t.value.trim(),desc:d.value.trim(),price:a,ship:b,cat:c.value,cond:k.value,city:city.value.trim()||'City not given',seller:'you',img,status};
    list=list.filter(y=>y.id!==n.id).concat(n);say(status==='live'?'Published in this preview only.':'Draft saved for this visit.');dashboard()};
  page(x?'Edit listing':'Sell an item',home,E('p',{className:'note'},'Photo'),f,t,c,k,p,s,city,d,B('Chrissy: help me write it',()=>say('Chrissy listing help is not on yet.')),math,
    E('label',{},age,' I am 18 or older'),E('div',{className:'row'},B('Save draft',save('draft')),B('Publish in preview',save('live'),'p')));
}
function dashboard(){
  const mine=list.filter(x=>x.seller==='you');
  page('Seller page',home,E('h2',{},'Listings'),...(mine.length?mine.map(x=>E('div',{className:'mc-row'},E('b',{},x.title+' · '+money(x.price)),E('div',{className:'note'},x.status),
      E('div',{className:'row'},B('Edit',()=>sell(x)),B('Delete',()=>{list=list.filter(y=>y!==x);dashboard()})))):[E('p',{},'No listings yet. Tap Sell to make one.')]),
    E('h2',{},'Orders'),E('p',{},'None. Buying is off.'),E('h2',{},'Payouts'),E('p',{},'Not set up. Seller sign-up with Stripe is not connected.'),E('h2',{},'Reviews and reports'),E('p',{},'None.'));
}
function orders(){page('My orders',home,E('p',{},'No orders. Buying is off in this preview.'))}
function admin(){
  page('Founder admin',home,E('p',{className:'note'},'Live checkout: '+(MARKETPLACE_LIVE?'ON':'OFF')),B(paused?'Resume marketplace':'Pause marketplace',()=>{paused=!paused;admin()},'p'),
    E('h2',{},'Listings'),...list.map(x=>E('div',{className:'mc-row'},x.title+' · '+x.status+' ',B(x.status==='removed'?'Restore':'Remove',()=>{x.status=x.status==='removed'?'live':'removed';admin()}))),
    E('h2',{},'Reports'),...(reports.length?reports.map(r=>E('div',{className:'mc-row'},r.title)):[E('p',{},'None.')]),
    E('h2',{},'Sellers, orders, refunds, disputes, tax'),E('p',{},'Empty. These need the server, which is not deployed.'),E('h2',{},'Fee'),E('p',{},'MG fee on a $100.00 item: '+money(fees(10000,0).mg)+'. You can change it before launch.'));
}
function policies(){
  const P=[['Marketplace (draft)','Physical goods open first. Beats, services and tickets need their own delivery and refund rules before they can be sold. MG-CORE checkout, when it is on, is the only way to pay.'],
    ['Refunds (draft)','Ask for a refund from your order if the item does not arrive, arrives damaged or is not as described. Refunds go back to the original payment method.'],
    ['Sellers (draft)','18 or older. Identity checks are done by Stripe; MG-CORE does not store ID documents. You see a buyer address only after a paid order. Add tracking for orders over $50. Payout is held until delivery, or 7 days after shipping with no problem reported.'],
    ['Prohibited (draft)','No weapons, drugs, counterfeit or stolen goods, adult items, animals, regulated goods or ticket scalping.'],
    ['Affiliate disclosure','As an Amazon Associate I earn from qualifying purchases. Amazon items are sold by Amazon, not MG-CORE.']];
  page('Marketplace rules',home,E('p',{className:'note'},'Drafts. Not reviewed by a lawyer.'),...P.flatMap(([h,t])=>[E('h2',{},h),E('p',{},t)]));
}
let founder; // ask once who is signed in
const apply=async()=>{const tabs=app.querySelector('.s8home .tabs')||app.querySelector('.tabs');if(!tabs||!me||tabs.querySelector('.mc-tab')||!app.querySelector('.stories'))return;
  founder??=db.from('profiles').select('*').eq('id',me.id).single().then(r=>r.data?.username==='bodaact',()=>false);
  if(await founder&&!tabs.querySelector('.mc-tab')&&tabs.isConnected)tabs.prepend(B('Marketplace',home,'mc-tab'))};
new MutationObserver(apply).observe(app,{childList:true,subtree:true});apply();
})();
