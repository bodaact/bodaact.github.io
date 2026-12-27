// MG-CORE Plus storefront PREVIEW. Add-only. No payment is connected and nothing can be bought.
(()=>{
const plan=(name,price,note,items,button)=>E('article',{className:'plan'},E('h3',{},name),E('div',{className:'price'},price),E('div',{className:'note'},note),E('ul',{},...items.map(t=>E('li',{},t))),button);
function store(){
  const soon=E('button',{type:'button',className:'p',disabled:true},'Coming soon');
  show(title('MG-CORE Plus',()=>profile(me.id)),
    E('p',{className:'note'},'Preview. Nothing is for sale yet. Prices and features are proposed and may change.'),
    plan('MG-CORE Free','$0','Everybody gets a home.',['Profile, posts, reels and stories','Likes, comments and messages','Camera with effects, worlds and Portal Door','Links to your other apps'],E('div',{className:'chip'},'Free now')),
    E('h3',{},'Free while we test'),E('ul',{},...['TripleTake: three video edits from your own media','Music Studio and recording check','Cover Art Maker and Creator Card'].map(t=>E('li',{},t))),
    plan('MG-CORE Plus','Price not set yet','Planned extras. Not built yet.',['Premium profile designs and themes','Chrissy Creator Energy daily plan (in testing)','Chrissy Live Director cards (planned)','Chrissy Comment-to-Content ideas (planned)','Animated profile cover','Extra camera effects and worlds','Plus room effects in Live: Fire and Ice crowns, Gold Room, open the Portal Door (preview, free while we test)','Creator templates','A Plus badge (not identity verification)'],soon),
    E('p',{className:'note'},'What is free today stays free. Extras that come with Plus would last while you subscribe. Buying will be for ages 18 and up.'));
}
const oldProfile=profile;
profile=async function(id,isHome){
  await oldProfile(id,isHome);
  if(id===me.id)app.querySelector('.two:has(.inv)')?.after(E('div',{className:'two'},B('✦ MG-CORE Plus (preview)',store)));
};
document.head.append(E('style',{textContent:'.plan .price{font-size:26px;font-weight:800;color:#7c3aed}.plan ul{padding-left:18px;margin:8px 0}.plan>button{width:100%}.plan>button:disabled{opacity:.65;cursor:default}'}));
})();
