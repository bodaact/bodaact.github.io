// Chrissy Image Creator: PREVIEW, Founder account only. No image provider is connected, so nothing is AI generated. Add-only.
(()=>{
const LIVE=false,library=[];let credits=10,founder; // LIVE is the Founder switch and stays off
const BLOCK=/\b(nude|naked|sex|porn|gore|deep ?fake|look(s)? like|face of|celebrity|real person|child|kid|teen)\b/i;
function sample(prompt){const c=E('canvas',{width:600,height:600}),x=c.getContext('2d'),g=x.createLinearGradient(0,0,600,600);g.addColorStop(0,'#4c1d95');g.addColorStop(1,'#be185d');x.fillStyle=g;x.fillRect(0,0,600,600);
  x.fillStyle='#fff';x.textAlign='center';x.font='bold 34px system-ui';x.fillText('SAMPLE: not AI generated',300,270);x.font='22px system-ui';x.fillText(prompt.slice(0,44),300,320);x.fillText('Made with Chrissy AI (preview)',300,560);return c.toDataURL('image/png')}
const view=(...n)=>show(title('Chrissy Image Creator',()=>chrissy()),E('p',{className:'note'},'Preview. No image service is connected. Credits left in this preview: '+credits),...n);
function start(text){
  const box=E('textarea',{placeholder:'Describe the picture',ariaLabel:'Image prompt',rows:3,maxLength:500,value:text||''});
  view(box,B('Review prompt',()=>{const p=box.value.trim();if(p.length<5)throw Error('Describe the picture first.');if(BLOCK.test(p))return say("I can't make that one. No real people, minors or adult content.");confirmStep(p)},'p'),B('My library ('+library.length+')',shelf));
}
function confirmStep(p){view(E('h3',{},'Make this picture?'),E('p',{},p),E('p',{className:'note'},'Uses 1 preview credit.'),E('div',{className:'row'},B('Yes, make it',()=>job(p),'p'),B('Edit',()=>start(p))))}
function job(p){
  if(credits<1)return say('No credits left.');const status=E('p',{role:'status'},'Job status: working…');view(status);
  setTimeout(()=>{if(!status.isConnected)return;credits--;library.unshift({p,src:sample(p)});detail(library[0],'Job status: done')},900);
}
function detail(i,status){view(status?E('p',{role:'status'},status):null,E('img',{src:i.src,alt:'Sample placeholder for: '+i.p,style:'width:100%;border-radius:14px'}),E('div',{className:'chip'},'Made with Chrissy AI · preview sample'),E('p',{},i.p),
  E('div',{className:'row'},Object.assign(B('Download',()=>{const a=E('a',{href:i.src,download:'chrissy-sample.png'});document.body.append(a);a.click();a.remove()}),{}),B('Remix',()=>start(i.p)),B('Post (off)',()=>say('Posting is off until the Founder switches this on.')),B('Delete',()=>{library.splice(library.indexOf(i),1);shelf()})),B('My library ('+library.length+')',shelf))}
function shelf(){view(E('p',{className:'note'},'Only you can see these. They are cleared when you close the site.'),...(library.length?library.map(i=>B(i.p.slice(0,40),()=>detail(i))):[E('p',{},'Nothing here yet.')]),B('New picture',()=>start(),'p'))}
const base=chrissy;
chrissy=async function(s){await base(s);const input=app.querySelector('input[placeholder="Message Chrissy"]');if(!input||!me||LIVE)return;
  founder??=db.from('profiles').select('*').eq('id',me.id).single().then(r=>r.data?.username==='bodaact',()=>false);
  if(await founder&&input.isConnected&&!app.querySelector('.ic-open'))input.before(B('🎨 Create image',()=>start(input.value),'ic-open'))};
})();
