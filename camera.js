// MG-CORE camera: flip, photo, video, pause, timer, length, filters, zoom, flash, grid, text, teleprompter.
async function camera(){
  if(!navigator.mediaDevices?.getUserMedia)throw Error('This browser cannot open the camera. Use Upload instead.');
  const cv=E('canvas',{width:1080,height:1920,className:'cam'}),g=cv.getContext('2d'),vd=E('video',{muted:true,playsInline:true,autoplay:true});
  g.setTransform(1.5,0,0,1.5,0,0);g.imageSmoothingQuality='high';
  let stream,facing='user',mirror=true,grid=false,look='None',zoom=1,limit=15,wait=0,rec,chunks=[],used=0,since=0,busy=false,torch=false,live=true,tp=0,last=0;
  const lock=on=>app.querySelectorAll('select').forEach(x=>x.disabled=on);
  const FILTERS={None:null,'B&W':['saturation','#888'],Warm:['soft-light','#ff8a00'],Cool:['soft-light','#0077ff'],Fade:['screen','#333'],Violet:['soft-light','#7c3aed'],'Rewind 80s':['soft-light','#ff2fa0'],'Rewind 90s':['soft-light','#c8a24a'],'Rewind 2000s':['soft-light','#35d6ff'],'Dream':['overlay','rgba(168,85,247,.35)'],'Heirloom':['color','rgba(150,100,45,.55)'],'Fresh':['soft-light','rgba(34,197,94,.6)'],'Paper':['saturation','rgba(128,128,128,.55)'],'Punch':['overlay','rgba(239,68,68,.35)'],'Candy':['soft-light','rgba(236,72,153,.8)'],'Clear Blue':['soft-light','rgba(59,130,246,.7)'],'Orange Spark':['overlay','rgba(249,115,22,.4)'],'Gold':['overlay','rgba(234,179,8,.4)'],'Chrissy Glow':['soft-light','rgba(255,190,220,.6)'],'MG Glitch':['soft-light','rgba(0,255,255,.45)'],'Comic Ink':['hard-light','rgba(110,110,110,.45)']};
  const grain=E('canvas',{width:180,height:320}),gg=grain.getContext('2d'),dots=gg.createImageData(180,320);for(let i=0;i<dots.data.length;i+=4){dots.data.fill(Math.random()*255,i,i+3);dots.data[i+3]=60}gg.putImageData(dots,0,0);
  let aura=false,ac,an,level=new Uint8Array(128),ending=0;
  const roll=E('input',{placeholder:'End credits: names to show (optional)',maxLength:120,ariaLabel:'End credits'});
  const DARES=['Show your block in 10 seconds','Teach one thing you are good at','Recreate your favorite childhood photo','Say something kind to your younger self','Film three things that are blue or violet','Show how your day really starts'];
  const stop=()=>{stream?.getTracks().forEach(t=>t.stop());an=null};
  const text=E('input',{placeholder:'Text on screen (optional)',maxLength:60,ariaLabel:'Text on screen'}),prompt=E('textarea',{placeholder:'Teleprompter script (only you see it)',ariaLabel:'Teleprompter script'}),scroll=E('div',{className:'tp',hidden:true}),count=E('div',{className:'count'}),time=E('div',{className:'note'});
  const seconds=()=>used+(rec?.state==='recording'?(Date.now()-since)/1000:0);
  function frame(mark){
    const w=vd.videoWidth,h=vd.videoHeight;if(!w)return;
    const k=Math.max(720/w,1280/h)*zoom,sw=720/k,sh=1280/k;
    g.save();if(mirror&&facing==='user'){g.translate(720,0);g.scale(-1,1)}g.drawImage(vd,(w-sw)/2,(h-sh)/2,sw,sh,0,0,720,1280);g.restore();
    window.mgFx?.(g,cv,look);
    const f=FILTERS[look];if(f){g.save();g.globalCompositeOperation=f[0];g.fillStyle=f[1];g.fillRect(0,0,720,1280);g.restore()}
    if(look.startsWith('Rewind')){g.drawImage(grain,-Math.random()*20,-Math.random()*20,760,1320);g.font='bold 34px monospace';g.textAlign='left';g.fillStyle='#ffb020';g.fillText('REWIND '+look.slice(7).toUpperCase(),32,70)}
    if(aura){let v=.3;if(an){an.getByteFrequencyData(level);v=level.reduce((a,b)=>a+b,0)/level.length/128}const gr=g.createLinearGradient(0,0,720,1280);gr.addColorStop(0,'#2563eb');gr.addColorStop(1,'#c026d3');g.save();g.strokeStyle=gr;for(let n=1;n<=4;n++){g.globalAlpha=.55/n;g.lineWidth=n*(14+Math.min(v,1)*46);g.strokeRect(0,0,720,1280)}g.restore()}
    if(ending){g.fillStyle='#000c';g.fillRect(0,0,720,1280);g.textAlign='center';g.fillStyle='#fff';g.font='bold 54px system-ui';g.fillText('Built together',360,520);g.font='36px system-ui';roll.value.split(',').slice(0,8).forEach((n,i)=>g.fillText(n.trim(),360,610+i*56,660))}
    const t=text.value.trim();if(t){g.font='bold 48px system-ui';g.textAlign='center';g.lineWidth=7;g.strokeStyle='#000';g.fillStyle='#fff';g.strokeText(t,360,1050,680);g.fillText(t,360,1050,680)}
    if(mark&&grid){g.strokeStyle='#fff8';g.lineWidth=2;for(const n of[1,2]){g.beginPath();g.moveTo(240*n,0);g.lineTo(240*n,1280);g.moveTo(0,1280/3*n);g.lineTo(720,1280/3*n);g.stroke()}}
  }
  function loop(now){
    const dt=last?Math.min(now-last,100)/1000:0;last=now||0;
    if(!cv.isConnected){live=false;if(rec&&rec.state!=='inactive'){rec.onstop=null;rec.stop()}return stop()}
    if(!live)return;
    frame(!rec||rec.state==='inactive');
    if(rec&&rec.state!=='inactive'){const s=seconds();time.textContent=Math.floor(s)+' / '+limit+' seconds';if(rec.state==='recording'){tp+=30*dt;scroll.scrollTop=tp;if(s>=limit)finish()}}
    requestAnimationFrame(loop);
  }
  async function start(){
    stop();torch=false;const video={facingMode:facing,width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}};
    try{stream=await navigator.mediaDevices.getUserMedia({video,audio:true})}
    catch{try{stream=await navigator.mediaDevices.getUserMedia({video});say('No microphone. Video will be silent.')}catch(e){throw Error({NotAllowedError:'Camera permission was denied. Allow it in your browser settings, or go back and upload a file.',NotFoundError:'No camera was found. Go back and upload a file instead.',NotReadableError:'The camera is busy. Close other apps that use it, then try again.'}[e.name]||'The camera could not start. Go back and upload a file instead.')}}
    if(!cv.isConnected)return stop();
    vd.srcObject=stream;await vd.play().catch(()=>{});
  }
  const countdown=async()=>{for(let n=wait;n>0&&cv.isConnected;n--){count.textContent=n;await new Promise(r=>setTimeout(r,1000))}count.textContent=''};
  const locked=()=>{if(busy||(rec&&rec.state!=='inactive'))throw Error('Finish recording first.')};
  const pick=(label,opts,fn)=>{const s=E('select',{ariaLabel:label},...opts.map(([v,t])=>E('option',{value:v},t)));s.onchange=()=>fn(s.value);return s};
  async function photo(){
    locked();busy=true;try{await countdown();if(!cv.isConnected)return;window.mgSnapshot=true;frame(false);window.mgSnapshot=false;const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.95));review(new File([blob],'photo.jpg',{type:'image/jpeg'}))}finally{busy=false}
  }
  async function record(){
    if(busy)return;
    if(rec?.state==='recording'){used=seconds();rec.pause();window.mgSongPause?.();main.textContent='● Resume';return}
    if(rec?.state==='paused'){since=Date.now();rec.resume();window.mgSongResume?.();main.textContent='❚❚ Pause';return}
    if(!window.MediaRecorder||!cv.captureStream)throw Error('Video recording is not supported in this browser. Photo still works.');
    busy=true;lock(true);try{await countdown();if(!cv.isConnected)return;
      const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
      const out=cv.captureStream(30);(window.mgAudioTracks?.(stream)||stream.getAudioTracks()).forEach(t=>out.addTrack(t));
      rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:Math.min(8e6,340e6/limit)});chunks=[];used=0;tp=0;scroll.scrollTop=0;
      rec.ondataavailable=e=>chunks.push(e.data);
      rec.onstop=()=>{const t=type.split(';')[0];review(new File(chunks,'video.'+(t==='video/mp4'?'mp4':'webm'),{type:t}))};
      since=Date.now();rec.start(1000);main.textContent='❚❚ Pause';main.hidden=!(rec.pause&&rec.resume);done.hidden=false}finally{busy=false;if(!rec||rec.state==='inactive')lock(false)}
  }
  function finish(){if(rec&&rec.state!=='inactive'){used=seconds();rec.stop()}}
  function review(file){
    live=false;stop();window.mgStopBeat?.();const src=URL.createObjectURL(file),cap=E('textarea',{placeholder:'Caption',maxLength:1000,ariaLabel:'Caption'});
    const extra=postExtras(),send=story=>async()=>{const path=await uploadMedia(file);const r=await(story?db.from('stories').insert({path}):db.from('posts').insert({image:path,caption:cap.value.trim(),...extra.values(),parent:chainOf,fingerprint:await fingerprint(file)}));
      if(r.error){await db.storage.from('photos').remove([path]);throw r.error}URL.revokeObjectURL(src);chainOf=null;say(story?'Story shared for 24 hours.':'Posted.');await home()};
    show(title('Preview',camera),file.type.startsWith('video/')?E('video',{src,controls:true,playsInline:true,className:'cam'}):E('img',{src,alt:'Your photo',className:'cam'}),cap,extra.node,
      E('div',{className:'two'},B('Share post',send(false),'p'),B('Add to story',send(true))),E('div',{className:'two'},B('Retake',camera),B('Save to phone',()=>{const a=E('a',{href:src,download:'mg-core-'+file.name});document.body.append(a);a.click();a.remove()})));
  }
  const main=B('● Record',record,'p'),done=B('✓ Done',async()=>{if(roll.value.trim()&&rec?.state==='recording'&&!ending){ending=1;await new Promise(r=>setTimeout(r,3000))}finish();ending=0});done.hidden=true;
  const listen=()=>{try{ac=ac||new AudioContext();ac.resume();if(stream?.getAudioTracks().length){an=ac.createAnalyser();an.fftSize=256;ac.createMediaStreamSource(stream).connect(an)}}catch{an=null}};
  const effects=E('div',{className:'row'},B('✦ Aura',()=>{aura=!aura;if(aura)listen();say(aura?'Aura on':'Aura off')}),B('⚡ Spark',()=>say('Dare: '+DARES[Math.random()*DARES.length|0])));
  const zr=E('input',{type:'range',min:1,max:4,step:.1,value:1,ariaLabel:'Zoom'});zr.oninput=()=>zoom=+zr.value;
  prompt.oninput=()=>{scroll.textContent=prompt.value;scroll.hidden=!prompt.value.trim()};
  show(title('Camera',create),E('div',{className:'stage'},cv,scroll,count),time,
    E('div',{className:'two'},B('Photo',photo),main,done),
    E('div',{className:'row'},B('Flip',async()=>{locked();facing=facing==='user'?'environment':'user';await start();if(aura)listen()}),B('Mirror',()=>{mirror=!mirror}),B('Grid',()=>{grid=!grid}),
      B('Flash',async()=>{const t=stream?.getVideoTracks()[0];if(!t?.getCapabilities?.().torch)throw Error('Flash is not available on this camera or browser.');torch=!torch;await t.applyConstraints({advanced:[{torch}]})})),
    E('div',{className:'two'},pick('Filter',Object.keys(FILTERS).map(k=>[k,'Filter: '+k]),v=>look=v),pick('Timer',[[0,'Timer: off'],[3,'Timer: 3s'],[10,'Timer: 10s']],v=>wait=+v),pick('Length',[[15,'15 sec'],[60,'60 sec'],[180,'3 min']],v=>limit=+v)),
    effects,E('label',{},'Zoom',zr),text,roll,prompt);
  requestAnimationFrame(loop);await start();
}
document.head.append(E('style',{textContent:'.cam{display:block;width:100%;max-height:62vh;object-fit:contain;background:#000;border-radius:14px}.stage{position:relative}.tp{position:absolute;top:8px;left:8px;right:8px;height:30%;overflow:hidden;background:#0009;color:#fff;border-radius:10px;padding:10px;font-size:20px;white-space:pre-wrap}.count{position:absolute;inset:0;display:grid;place-items:center;font-size:96px;font-weight:800;color:#fff;text-shadow:0 2px 12px #000;pointer-events:none}.two>select{flex:1;min-width:0}'}));
const createBase=create;
create=function(){createBase();app.querySelector('.bar').after(B('📷 Open camera',camera,'p'))};
if(nav.children[2])nav.children[2].onclick=run(create);
// Turn the camera off if the page is closed or put in the back-forward cache.
addEventListener('pagehide',()=>document.querySelectorAll('canvas.cam').forEach(c=>{c.remove()}));
