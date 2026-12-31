// MG Movies: writes an 8-second video prompt. Nothing is generated or charged here; the member makes the clip in Google Flow and posts it.
(()=>{
document.head.append(E('style',{},`
.mv-top{display:flex;gap:12px;align-items:center;margin:4px 0 10px}.mv-top img{width:64px;height:64px;flex:none;border-radius:50%;object-fit:cover}.mv-top p{margin:0}
.mv h3{margin:14px 0 4px}.mv-chips{display:flex;flex-wrap:wrap;gap:8px}.mv-chips button{min-height:40px}
.mv-chips button[aria-pressed=true]{outline:2px solid #fff;outline-offset:1px;background:linear-gradient(90deg,#7c3aed,#be185d)!important;color:#fff!important}
:root[data-theme=clean-light] .mv-chips button[aria-pressed=true]{outline-color:#17102b}
.mv textarea{width:100%;min-height:190px;font-size:16px}.mv-go{display:block;text-align:center;padding:14px;border-radius:999px;margin:8px 0;font-weight:700;text-decoration:none;color:#fff!important;background:linear-gradient(90deg,#6d28d9,#be185d)}
.mv-btn{width:100%;margin:8px 0;padding:14px;border-radius:999px}
#app>.mv-btn{order:1!important;flex:none}
`));
const TALENT={Music:['recording a new song','Got a song? Drop it.'],Teach:['teaching someone a skill','Got a skill? Teach it.'],Build:['proudly showing something they built','Built something? Show it.'],
  Laugh:['filming a funny skit with friends','Got jokes? Share them.'],Sell:['showing off something they made to sell','Got a hustle? Sell it.']};
const PLACE={'Music studio':'in a music studio','Car wash':'at a neighborhood car wash','Pharmacy':'on a work break outside a pharmacy','Fast food':'on a work break at a fast food restaurant','Bus stop':'at a city bus stop','Front steps':'on the front steps of a city building'};
const WHO=['A young woman','A young man','A woman','A man','A group of friends'];
const LOOK=['Black','Latino','Asian','White','Mixed'];
const pick={talent:'Music',place:'Music studio',who:'A young woman',look:'Black'};
const who=()=>{if(pick.who==='A group of friends')return 'A group of '+pick.look+' friends';const [a,...rest]=pick.who.split(' ');return (pick.look==='Asian'?'An':a)+' '+pick.look+' '+rest.join(' ')};
function movies(){
  const out=E('textarea',{ariaLabel:'Your movie prompt'}),line=E('input',{maxLength:80,ariaLabel:'What the voice says'});let typed=false;
  const write=()=>{
    if(!typed)line.value=TALENT[pick.talent][1]+' Take your seat on MG.';
    const said=(line.value.trim()||TALENT[pick.talent][1]).replace(/"/g,"'").replace(/\bMG\b/g,'M G');
    out.value='Vertical 8-second commercial. '+who()+' '+PLACE[pick.place]+', '+TALENT[pick.talent][0]+', actively using a smartphone, with the phone screen glowing soft purple. Smooth camera movement, warm cinematic light with purple accents. A confident, warm voiceover says: "'+said+'" Uplifting hip-hop soul beat. No on-screen text, brand names or logos.';
  };
  const chips=(key,list)=>{const row=E('div',{className:'mv-chips'});for(const v of list){const b=B(v,()=>{pick[key]=v;[...row.children].forEach(c=>c.setAttribute('aria-pressed',c===b));write()});b.setAttribute('aria-pressed',pick[key]===v);row.append(b)}return row};
  line.oninput=()=>{typed=true;write()};
  write();
  const box=E('div',{className:'mv'},
    E('div',{className:'mv-top'},E('img',{src:'chrissy-avatar.jpg',alt:'Chrissy, an AI character'}),E('p',{},'Pick who, where and what. Your 8-second movie prompt writes itself.')),
    E('h3',{},'Talent'),chips('talent',Object.keys(TALENT)),E('h3',{},'Place'),chips('place',Object.keys(PLACE)),E('h3',{},'Who'),chips('who',WHO),chips('look',LOOK),
    E('h3',{},'What the voice says'),line,E('h3',{},'Your prompt'),out,
    B('Copy prompt',async()=>{try{await navigator.clipboard.writeText(out.value);say('Copied. Paste it into Google Flow.')}catch{out.select();say('Press and hold the words to copy.')}},'p mv-btn'),
    E('a',{className:'mv-go',href:'https://flow.google.com',target:'_blank',rel:'noopener'},'Open Google Flow'),
    E('p',{className:'note'},'Google Flow is Google\u2019s service, not part of MG. You use your own Google account, you must be 18 or older, and Google sets the free limit. In Flow choose Video, 9:16 and 1 result. Do not describe real people.'),
    B('Post my movie',()=>{create();setTimeout(()=>{const c=app.querySelector('input[type=checkbox]');if(c&&!c.checked)c.click()},60)},'mv-btn'));
  show(title('MG Movies',create),box);
}
window.mgMovies=movies;
const base=create;
create=function(){base();app.querySelector(':scope>.bar')?.after(B('\uD83C\uDFAC MG Movies',movies,'p mv-btn'))};
})();
