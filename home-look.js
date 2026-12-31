// Home screen look (Founder's picture from 008). Add-only: same posts, same buttons, same actions.
(()=>{
const R='#app:has(>.s8top):has(>.stories)';
const m=p=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>${p}</svg>`)}")`;
document.head.append(E('style',{},`
body:has(#app>.s8top){background:radial-gradient(600px 320px at 0 0,rgba(123,47,255,.35),transparent 62%),radial-gradient(600px 420px at 100% 20%,rgba(255,46,154,.2),transparent 62%),#0b0220!important}
${R} .stories button{font-size:12px;white-space:nowrap;max-width:76px;overflow:hidden;text-overflow:ellipsis;display:block}
${R} .stories .ring{box-shadow:0 0 14px rgba(255,46,154,.45)}
${R}>.hl-ai{display:block!important;width:100%;margin:4px 0 14px;padding:16px;border-radius:999px;font-size:17px;font-weight:800;color:#fff;background:rgba(30,10,61,.8)!important;border:1.5px solid #c44bff!important;box-shadow:0 0 18px rgba(255,46,154,.4),inset 0 0 18px rgba(123,47,255,.35)}
${R} article.mg-card{display:grid;grid-template-columns:minmax(0,1fr);background:rgba(24,8,48,.9)!important;border:1.5px solid rgba(160,90,255,.55)!important;border-radius:22px;overflow:hidden;box-shadow:0 0 18px rgba(123,47,255,.25)}
${R} article>*{grid-column:1;min-width:0}
${R} article>.mg-media.s8gone:first-child{display:none!important}
${R} article>:is(img,video):first-child{grid-row:1;width:100%;aspect-ratio:4/3;object-fit:cover;object-position:50% 20%;display:block;margin:0}
${R} article>.head{grid-row:1;align-self:start;z-index:2;display:flex;align-items:center;gap:10px;padding:12px;margin:0}
${R} article>:is(img,video):first-child+.head{background:linear-gradient(rgba(0,0,0,.72),transparent);padding-bottom:30px;pointer-events:none}
${R} article>.head button{pointer-events:auto;padding:0;min-height:0;font-weight:800;color:#fff;background:none!important}
${R} article>.head>:first-child{width:44px;height:44px;flex:none;border-radius:50%;border:2px solid #ff2e9a;box-shadow:0 0 10px rgba(123,47,255,.7);object-fit:cover}
${R} article>.bio{padding:10px 14px 0;margin:0}
${R} article>.s8act{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:6px 8px 8px;margin:0}
${R} article>.s8act button{flex:0 0 auto;width:auto;min-height:40px;min-width:0;padding:6px 7px;margin:0;background:none!important;border:0!important;box-shadow:none!important;white-space:nowrap;font-size:15px;color:#fff;display:flex;align-items:center;gap:6px}
${R} article>.s8act button:first-child{font-size:18px}
${R} article>.s8act :is(.hl-share,.hl-save)::before{content:'';width:21px;height:21px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
${R} .hl-share{--i:${m("<path d='M21 3L3 11l7 3 3 7zM10 14l5-5'/>")}}
${R} article>.s8act .hl-dots{order:2}
${R} article>.s8act .hl-extra{order:3}
${R} article>.s8act .hl-save{order:1}
${R} .hl-save{--i:${m("<path d='M6 3h12v18l-6-4-6 4z'/>")};margin-left:auto!important}
${R} article>.s8act .hl-dots{font-size:20px;letter-spacing:1px}
${R} article>.s8act:not(.hl-open) .hl-extra{display:none!important}
${R}:has(>.hl-ai)>.tools .mg-btn-primary{display:none!important}

/* closer to 008: picture-first cards, side buttons, neon edges, star field */
body:has(#app>.s8top){background:radial-gradient(1.5px 1.5px at 12% 18%,#c9a6ff,transparent),radial-gradient(1.5px 1.5px at 78% 9%,#7fd8ff,transparent),radial-gradient(1.5px 1.5px at 64% 47%,#ff9ad5,transparent),radial-gradient(1.5px 1.5px at 8% 72%,#8fb8ff,transparent),radial-gradient(1.5px 1.5px at 91% 81%,#d9b3ff,transparent),radial-gradient(600px 320px at 0 0,rgba(123,47,255,.45),transparent 62%),radial-gradient(600px 420px at 100% 25%,rgba(255,46,154,.28),transparent 62%),radial-gradient(520px 420px at 0 80%,rgba(46,157,255,.2),transparent 62%),#0b0220!important}
${R} .tabs button.mg-chip{border:1px solid rgba(190,120,255,.45)!important;box-shadow:0 0 12px rgba(123,47,255,.35)!important;font-size:15px!important;padding:10px 18px!important}
${R} .tabs button.mg-chip.on{box-shadow:0 0 20px rgba(196,75,255,.8)!important}
${R} .stories .ring{width:72px;height:72px;box-shadow:0 0 10px #7b2fff,0 0 22px rgba(255,46,154,.6)}
${R} article.mg-card{border-color:rgba(196,75,255,.75)!important;box-shadow:0 0 14px rgba(196,75,255,.45),0 0 34px rgba(46,157,255,.18),inset 0 1px 0 rgba(255,255,255,.12)!important}
${R} article>:is(img,video):first-child{aspect-ratio:1/1}
${R} article:has(>:is(img,video):first-child)>.s8act:not(.hl-open){grid-row:1;align-self:end;justify-self:end;z-index:3;flex-direction:column;flex-wrap:nowrap;gap:4px;padding:0 6px 10px}
${R} article:has(>img:first-child)>.s8act:not(.hl-open) button{flex-direction:column;gap:2px;font-size:12px;padding:3px 4px;margin:0!important;text-shadow:0 1px 6px #000;filter:drop-shadow(0 1px 4px #000)}
${R} article:has(>video:first-child)>.s8act:not(.hl-open){margin-bottom:56px}
${R} article:has(>video:first-child)>.s8act:not(.hl-open) button{flex-direction:column;gap:2px;font-size:12px;padding:3px 4px}
${R} article:has(>img:first-child)>.bio{grid-row:1;align-self:end;z-index:2;padding:40px 76px 12px 14px;background:linear-gradient(transparent,rgba(0,0,0,.82));font-weight:700;text-shadow:0 1px 6px #000;pointer-events:none}
${R} article>.bio button{pointer-events:auto}
${R} article>.s8act:not(.hl-open) .hl-save{margin-left:auto}
${R} article:has(>:is(img,video):first-child)>.s8act:not(.hl-open) .hl-save{margin-left:0!important}
${R} article:not(:has(>:is(img,video):first-child))>.bio{font-size:17px;line-height:1.5;margin:0 12px;padding:16px;border-radius:18px;background:linear-gradient(135deg,rgba(46,157,255,.16),rgba(123,47,255,.28),rgba(255,46,154,.18));border:1px solid rgba(190,120,255,.35)}
body:has(#app>.s8top) nav{border-color:rgba(196,75,255,.6)!important;box-shadow:0 0 22px rgba(123,47,255,.55)!important}
`));
const decorate=()=>{
  if(!app.querySelector(':scope>.s8top')||!app.querySelector(':scope>.stories'))return;
  if(!app.querySelector(':scope>.hl-ai'))app.querySelector(':scope>.stories').after(E('button',{type:'button',className:'hl-ai',onclick:()=>{const b=app.querySelector(':scope>.tools .mg-btn-primary');b?b.click():chrissy()}},'✨ Create something with AI'));
  for(const row of app.querySelectorAll('article>.s8act:not([data-hl])')){
    row.dataset.hl='1';
    const all=[...row.querySelectorAll(':scope>button')];
    for(const b of all){const t=b.textContent.trim();
      if(t==='Share')b.classList.add('hl-share');
      else if(/^Saved?$/.test(t))b.classList.add('hl-save');
      else if(!/^(Like|Comments)$/.test(b.getAttribute('aria-label')||''))b.classList.add('hl-extra')}
    if(row.querySelector('.hl-extra')){const d=E('button',{type:'button',className:'hl-dots',ariaLabel:'More options',onclick:()=>row.classList.toggle('hl-open')},'•••');row.append(d)}
  }
};
new MutationObserver(decorate).observe(app,{childList:true,subtree:true});decorate();
})();
