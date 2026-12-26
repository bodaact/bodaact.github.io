// MG-CORE Music Studio. Add-only. Free tools that run on the phone. No AI, no uploads.
// Feature list proposed by Seat 003. Chrissy stays off.
(()=>{
const KEY=()=>'mgStudio:'+me.id;
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY()));return Array.isArray(v)?v:[]}catch{return[]}};
const write=v=>{try{localStorage.setItem(KEY(),JSON.stringify(v));return true}catch{say('This device would not save it. Export your song to keep a copy.');return false}};
const area=(label,value,rows)=>E('label',{className:'st'},E('b',{},label),E('textarea',{rows:rows||3,value:value||'',ariaLabel:label,maxLength:4000}));
const PARTS=[['verse1','Verse 1'],['hook','Hook / chorus'],['verse2','Verse 2'],['bridge','Bridge']];
const SOUND=[['artists','Music that moves you'],['feel','How listeners should feel'],['words','Three words for your sound'],['different','What only you bring']];
const PLAN=[['arrangement','Arrangement and instruments'],['beat','Beat and tempo notes'],['mix','Mix notes'],['takes','Studio session: takes and files']];
const VIDEO=[['idea','Video idea'],['shot1','Opening shot'],['shot2','Middle shots'],['shot3','Final shot']];
const STEPS=['Lyrics finished','Beat chosen','Vocals recorded','Mix checked','Credits and splits agreed','Cover art ready','Release date picked','Description written'];

function home(){
  const list=read(),name=field('New song title');name.maxLength=80;
  show(title('Music Studio',()=>profile(me.id)),
    E('p',{className:'note'},'Your notes stay on this device and are not backed up. Export anything you want to keep. Chrissy’s music help is not switched on.'),
    name,B('Start a song',()=>{const t=name.value.trim();if(!t)throw Error('Give the song a title.');const s={id:Date.now(),title:t,done:[]};if(write([s,...read()]))song(s.id)},'p'),
    ...list.map(s=>E('div',{className:'row'},B('🎵 '+s.title+' ('+(s.done||[]).length+'/'+STEPS.length+')',()=>song(s.id),'wide'))),
    E('h3',{},'Tools'),E('div',{className:'row'},B('🥁 Beat Coach',beat),B('🎚️ Recording check',check),B('🤝 Credits and splits',ledger),B('📷 Record a take',camera)));
}
function song(id){
  const s=read().find(x=>x.id===id);if(!s)return home();
  const boxes={},make=(list,rows)=>list.map(([k,l])=>{const a=area(l,s[k],rows);boxes[k]=a.lastChild;return a});
  const group=(name,...kids)=>E('details',{},E('summary',{},name),...kids);
  const ticks=STEPS.map(t=>{const c=E('input',{type:'checkbox',checked:(s.done||[]).includes(t)});c.dataset.step=t;return E('label',{className:'tick'},c,' '+t)});
  const left=E('p',{className:'note'});
  const current=()=>{const n={...s,done:ticks.map(t=>t.firstChild).filter(c=>c.checked).map(c=>c.dataset.step)};for(const k in boxes)n[k]=boxes[k].value;return n};
  const report=()=>{const n=current(),empty=PARTS.filter(([k])=>k!=='bridge'&&!(n[k]||'').trim()).map(p=>p[1]),todo=STEPS.filter(t=>!n.done.includes(t));left.textContent=(empty.length?'Still to write: '+empty.join(', ')+'. ':'')+(todo.length?'Next step: '+todo[0]+'.':'All steps ticked.')};
  const save=quiet=>{if(write(read().map(x=>x.id===id?current():x))&&!quiet)say('Saved on this device.')};
  const text=()=>{const n=current();return n.title+'\n\n'+[...PARTS,...SOUND,...PLAN,...VIDEO,['release','Release description']].filter(([k])=>n[k]).map(([k,l])=>l.toUpperCase()+'\n'+n[k]).join('\n\n')+'\n\nDONE\n'+n.done.join('\n')};
  const screen=[group('✍️ Songwriting',...make(PARTS,5)),group('🧭 Find My Sound',...make(SOUND,2)),group('🎛️ Producer and session notes',...make(PLAN,3)),group('🎬 Music video storyboard',...make(VIDEO,2)),group('🚀 Release plan',...make([['release','Release description']],4)),E('h3',{},'Finish My Song'),...ticks,left];
  screen[0].open=true;
  show(title(s.title,()=>{save(true);home()}),...screen,
    E('div',{className:'two'},B('Save',()=>save(),'p'),B('Export text',()=>{const a=E('a',{href:URL.createObjectURL(new Blob([text()],{type:'text/plain'})),download:'mg-core-song.txt'});document.body.append(a);a.click();a.remove()})),
    B('✦ Ask Chrissy about this song',()=>{save(true);const n=current();mgAskChrissy('Songwriter: give me notes on my song "'+n.title+'": '+PARTS.map(([k])=>n[k]).filter(Boolean).join(' / '))}),
    B('Delete song',()=>{if(confirm('Delete this song from this device?')){write(read().filter(x=>x.id!==id));home()}}));
  app.oninput=()=>{if(left.isConnected){save(true);report()}};app.onchange=app.oninput;report();
}
// Metronome and tap tempo.
let ac,timer;
const stopClick=()=>clearInterval(timer);
function beat(){
  stopClick();let taps=[],n=0;
  const bpm=E('input',{type:'number',min:40,max:220,value:90,ariaLabel:'Beats per minute'}),note=E('p',{className:'note'},'Tap the button in time with your song to find its speed.');
  const start=()=>{stopClick();const v=Math.min(220,Math.max(40,+bpm.value||90));bpm.value=v;ac=ac||new AudioContext();ac.resume();n=0;
    const tick=()=>{if(!bpm.isConnected)return stopClick();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=n++%4?700:1100;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.08)};tick();timer=setInterval(tick,60000/v)};
  show(title('Beat Coach',()=>{stopClick();home()}),note,B('Tap tempo',()=>{const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2000)taps=[];taps.push(now);taps=taps.slice(-8);if(taps.length>1){bpm.value=Math.round(60000*(taps.length-1)/(now-taps[0]));note.textContent='About '+bpm.value+' beats per minute.'}},'p'),
    bpm,E('div',{className:'two'},B('Start click',start),B('Stop',stopClick)));
}
// Measures a recording on the device. It reports levels only; it does not judge the music.
function measure(data,rate){
  let peak=0,sum=0,clip=0,first=-1,last=0;
  for(let i=0;i<data.length;i++){const v=Math.abs(data[i]);if(v>peak)peak=v;sum+=v*v;if(v>=.99)clip++;if(v>.01){if(first<0)first=i;last=i}}
  const db=v=>v>0?20*Math.log10(v):-99;
  return{seconds:data.length/rate,peak:db(peak),average:db(Math.sqrt(sum/data.length)),clipped:100*clip/data.length,lead:first<0?data.length/rate:first/rate,tail:first<0?0:(data.length-1-last)/rate};
}
function check(){
  const file=E('input',{type:'file',accept:'audio/*,video/*',ariaLabel:'Recording to check'}),out=E('div');
  file.onchange=async()=>{const f=file.files[0];if(!f)return;if(f.size>30e6)return say('Choose a file under 30 MB.');out.textContent='Checking…';
    try{ac=ac||new AudioContext();const a=await ac.decodeAudioData(await f.arrayBuffer()),all=Array.from({length:a.numberOfChannels},(_,i)=>measure(a.getChannelData(i),a.sampleRate));
      const m=all.reduce((x,y)=>y.peak>x.peak?y:x),tips=[];
      if(m.peak<=-60)tips.push('This file is silent or nearly silent.');else{if(m.clipped>.1)tips.push('Parts are clipping (distorting). Record with a lower level or move back from the mic.');if(m.average<-24)tips.push('It is quiet. Move closer to the mic or raise the level.');if(m.lead>1.5)tips.push('There is '+m.lead.toFixed(1)+' seconds of silence at the start. Trim it.');if(m.tail>3)tips.push('There is '+m.tail.toFixed(1)+' seconds of silence at the end.')}
      out.replaceChildren(E('p',{},'Length '+m.seconds.toFixed(1)+' s · loudest point '+m.peak.toFixed(1)+' dBFS · average '+m.average.toFixed(1)+' dBFS'),...(tips.length?tips:['No level problems found.']).map(t=>E('p',{},'• '+t)))}
    catch{out.textContent='That file could not be read on this device. Try MP3, M4A or WAV.'}};
  show(title('Recording check',home),E('p',{className:'note'},'Checks volume, distortion and silence. The file is not uploaded.'),file,out);
}
window.mgMeasure=measure;
const oldProfile=profile;
profile=async function(id,isHome){
  stopClick();await oldProfile(id,isHome);
  if(id===me.id)app.querySelector('.two:has(.inv)')?.after(E('div',{className:'two'},B('🎼 Music Studio',home),B('🎞️ TripleTake (test)',()=>{location.href='tripletake.html'})));
};
nav.addEventListener('click',stopClick,true);
document.head.append(E('style',{textContent:'.st{display:block;margin:8px 0}.st textarea{width:100%}.tick{display:block;padding:5px 0}#app details summary{font-weight:700;padding:10px 0;cursor:pointer}'}));
})();
