// Keeps Home and your Profile short. Nothing is removed: extra buttons move under "Tools".
(()=>{
const old=profile;
profile=async function(id,isHome){
  await old(id,isHome);
  if(id!==me.id)return;
  const anchor=isHome?app.querySelector('.stories')?.previousElementSibling:app.querySelector('.two:has(.inv)');
  if(!anchor)return;
  const pick=[],add=e=>{if(e&&e!==anchor&&e.parentNode===app&&!pick.includes(e))pick.push(e)};
  const rows=['Text post','Explore more','Chat with Chrissy','Portfolio','Cover Art','Music Studio','MG-CORE Plus'];
  for(const e of app.children)if(e.matches('.two,.row')&&[...e.querySelectorAll('button')].some(b=>rows.some(n=>b.textContent.includes(n))))add(e);
  if(isHome){const plats=app.querySelector(':scope > .plats');if(plats){add(plats);if(plats.nextElementSibling?.querySelector('input[type=url]'))add(plats.nextElementSibling)}}
  add(app.querySelector(':scope > .connect'));
  if(!pick.length)return;
  const box=E('details',{className:'toolbox'},E('summary',{},'✦ Tools'),...pick);
  anchor.after(box);
};
document.head.append(E('style',{textContent:'details.toolbox{margin:8px 0}details.toolbox>summary{list-style:none;cursor:pointer;text-align:center;padding:10px;border-radius:12px;font-weight:700;color:#fff;background:linear-gradient(90deg,#7c3aed,#ec4899)}details.toolbox>summary::-webkit-details-marker{display:none}'}));
})();
