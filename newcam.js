// The new MG camera, built to the Founder's picture. It takes over camera(); the old camera screen no longer opens.
// Effects are blend layers drawn on the canvas (iPhone has no ctx.filter), so what you see is what is saved.
(()=>{
const W=720,H=1280,MAX=60;
// Draws one word or sticker.
const paint=(g,t,k,max)=>{g.save();g.font='900 '+t.size*k+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=t.color;if(t.glow){g.shadowColor=t.color;g.shadowBlur=24*k}g.fillText(t.text,t.x,t.y,max-20);g.restore()};
// A phone can keep an old copy of the page that does not list the song file. Load it when it is missing.
const songsReady=()=>window.mgUsableRows?Promise.resolve():new Promise(done=>{const s=document.createElement('script');s.src='songs.js?v=4';s.onload=s.onerror=done;document.head.append(s)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const VT=()=>['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported(t));
const svg=d=>{const t=document.createElement('template');t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';return t.content.firstChild};
const I={x:'<path d="M5 5l14 14M19 5 5 19"/>',note:'<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  flip:'<path d="M4 9a2 2 0 0 1 2-2h2l1-2h6l1 2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',wand:'<path d="m5 19 10-10M17 3v4M15 5h4M7 4v3M5.5 5.5h3M19 13v3M17.5 14.5h3"/>',
  gauge:'<path d="M4 17a9 9 0 1 1 16 0M12 14l4-4"/>',face:'<circle cx="12" cy="12" r="8"/><path d="M9 11h.01M15 11h.01M9 15c2 1.5 4 1.5 6 0"/>',pic:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m5 18 5-5 4 4 2-2 3 3"/>'};

// Effects. small is a shrunk copy used for the soft glow.
const small=E('canvas',{width:45,height:80});
const layer=(g,w,h,mode,fill,a=1)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=fill;g.fillRect(0,0,w,h);g.restore()};
const ramp=(g,w,h,...c)=>{const l=g.createLinearGradient(0,0,w,h);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l};
const soft=(g,cv,a,mode='screen')=>{small.getContext('2d').drawImage(cv,0,0,45,80);g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.drawImage(small,0,0,cv.width,cv.height);g.restore()};
// Film grain: one small noise tile, moved a little each frame.
const grain=E('canvas',{width:128,height:128});{const x=grain.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data.set([v,v,v,255],i)}x.putImageData(d,0,0)}
const EFFECTS={
  Original:()=>{},
  Glow:(g,cv)=>{soft(g,cv,.45);layer(g,cv.width,cv.height,'soft-light','#fff0f6',.6)},
  Neon:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'overlay',ramp(g,w,h,'#7b2fff','#ff2e9a'),.75);layer(g,w,h,'soft-light','#c100ff',.5)},
  Film:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'color','#a8743f',.55);const v=g.createRadialGradient(w/2,h/2,w*.3,w/2,h/2,h*.65);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.6)');layer(g,w,h,'source-over',v);
    g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.28;g.translate(-Math.random()*64,-Math.random()*64);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w+64,h+64);g.restore()},
  Mono:(g,cv)=>{const{width:w,height:h}=cv;layer(g,w,h,'saturation','#808080');layer(g,w,h,'overlay','#777',.25)},
  'Beat Sync':(g,cv,beat)=>{const{width:w,height:h}=cv;layer(g,w,h,'overlay',ramp(g,w,h,'#2e00ff','#ff00c8'),.35+.55*beat);layer(g,w,h,'screen','#ff2fb3',.28*beat)},
};
// Alive: a still photo becomes an 8 second looping video that moves with the member's own sound.
const LOOP=8,GAP=.36; // never more than 3 pulses a second, so it does not strobe
const steady=t=>Math.exp(-(t%(LOOP/12))*7);
const pulses=(buf,from)=>{
  const rate=buf.sampleRate,d=buf.getChannelData(0),hop=Math.round(rate/50),at=Math.floor(from*rate),n=Math.min(LOOP*50,Math.floor((d.length-at)/hop)),e=[];let low=0;
  for(let i=0;i<n;i++){let sum=0;for(let j=0;j<hop;j++){low+=(d[at+i*hop+j]-low)*.025;sum+=low*low}e.push(Math.sqrt(sum/hop))}
  const top=Math.max(...e,0);if(top<.002)return()=>0;
  const hits=[];e.forEach((v,i)=>{const rise=v-(e[i-3]||0);if(rise>top*.14&&(!hits.length||i/50-hits.at(-1)[0]>=GAP))hits.push([i/50,Math.min(1,.45+v/top*.55)])});
  return t=>{let p=0;for(const[h,power]of hits){if(h>t)break;p=power*Math.exp(-(t-h)*7)}return p};
};
const spark=E('canvas',{width:32,height:32});{const x=spark.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.3,'#ff7ad9');r.addColorStop(1,'rgba(123,47,247,0)');x.fillStyle=r;x.fillRect(0,0,32,32)}
const SPARKS=Array.from({length:28},(_,i)=>({x:(i*.618)%1,y:(i*.377)%1,size:.012+(i%5)*.006,turns:1+i%2,sway:i}));
const alivePaint=(g,cv,base,t,p)=>{
  const{width:w,height:h}=cv,a=t/LOOP*Math.PI*2,zoom=(k,x=0)=>g.drawImage(base,(w-w*k)/2+x,(h-h*k)/2,w*k,h*k),k=1.05+.025*Math.sin(a)+.045*p;
  zoom(k,Math.cos(a)*w*.008);
  if(p>.05){g.save();g.globalCompositeOperation='screen';g.globalAlpha=.22*p;zoom(k+.05);g.restore()}
  const c=((t/LOOP*2)%1)*2.4-.7,l=g.createLinearGradient(w*(c-.25),0,w*(c+.25),h*.35); // a band of light crosses twice
  l.addColorStop(0,'rgba(255,47,179,0)');l.addColorStop(.5,'rgba(255,170,240,.34)');l.addColorStop(1,'rgba(123,47,247,0)');layer(g,w,h,'screen',l);
  g.save();g.globalCompositeOperation='screen';
  for(const s of SPARKS){const y=((s.y-t/LOOP*s.turns)%1+1)%1,z=w*s.size*(1+p*.9);g.globalAlpha=Math.sin(y*Math.PI)*.85;g.drawImage(spark,(s.x+Math.sin(a+s.sway)*.03)*w-z,y*h-z,z*2,z*2)}
  g.restore();
  const v=g.createRadialGradient(w/2,h/2,Math.hypot(w,h)*.3,w/2,h/2,Math.hypot(w,h)*.52);v.addColorStop(0,'rgba(123,47,247,0)');v.addColorStop(.6,'rgba(123,47,247,.5)');v.addColorStop(1,'rgba(255,47,179,.95)');layer(g,w,h,'screen',v,.22+.6*p);
};
// The Founder's filters. iPhone's canvas has no filter setting,
// so the same colour maths (from the CSS filter spec) runs on the graphics chip, one step at a time.
// One CSS filter step as a colour matrix (row by row) and an amount added.
const step=(name,v)=>{const same=[1,0,0,0,1,0,0,0,1],times=k=>same.map(x=>x*k);
  if(name==='brightness')return[times(v),0];
  if(name==='grayscale'){const p=1-v;return[[.2126+.7874*p,.7152-.7152*p,.0722-.0722*p,.2126-.2126*p,.7152+.2848*p,.0722-.0722*p,.2126-.2126*p,.7152-.7152*p,.0722+.9278*p],0]}
  if(name==='contrast')return[times(v),.5-.5*v];
  if(name==='saturate')return[[.213+.787*v,.715-.715*v,.072-.072*v,.213-.213*v,.715+.285*v,.072-.072*v,.213-.213*v,.715-.715*v,.072+.928*v],0];
  if(name==='sepia'){const p=1-v;return[[.393+.607*p,.769-.769*p,.189-.189*p,.349-.349*p,.686+.314*p,.168-.168*p,.272-.272*p,.534-.534*p,.131+.869*p],0]}
  const c=Math.cos(v*Math.PI/180),n=Math.sin(v*Math.PI/180);
  return[[.213+c*.787-n*.213,.715-c*.715-n*.715,.072-c*.072+n*.928,.213-c*.213+n*.143,.715+c*.285+n*.14,.072-c*.072-n*.283,.213-c*.213-n*.787,.715-c*.715+n*.715,.072+c*.928+n*.072],0]};
let chip=null;
function graphics(){
  if(chip&&!chip.gl.isContextLost())return chip;
  const canvas=E('canvas',{}),gl=canvas.getContext('webgl');if(!gl)return null;
  const program=gl.createProgram();
  for(const[type,code]of[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 t;void main(){t=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],
    [gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 t;uniform sampler2D i;uniform mat3 m[6];uniform float a[6];void main(){vec3 c=texture2D(i,t).rgb;for(int k=0;k<6;k++)c=clamp(m[k]*c+a[k],0.,1.);gl_FragColor=vec4(c,1.);}']]){
    const x=gl.createShader(type);gl.shaderSource(x,code);gl.compileShader(x);gl.attachShader(program,x)}
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  return chip={canvas,gl,m:gl.getUniformLocation(program,'m[0]'),a:gl.getUniformLocation(program,'a[0]')};
}
const grade=css=>{
  const steps=[...css.matchAll(/([a-z-]+)\((-?[\d.]+)/g)].map(x=>step(x[1],+x[2]));while(steps.length<6)steps.push(step('brightness',1));
  // WebGL reads a matrix column by column.
  const m=new Float32Array(steps.flatMap(([r])=>[r[0],r[3],r[6],r[1],r[4],r[7],r[2],r[5],r[8]])),a=new Float32Array(steps.map(x=>x[1]));
  return(g,cv)=>{const c=graphics();if(!c)return;const{gl,canvas}=c;
    if(canvas.width!==cv.width||canvas.height!==cv.height){canvas.width=cv.width;canvas.height=cv.height}
    gl.viewport(0,0,cv.width,cv.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,cv);
    gl.uniformMatrix3fv(c.m,false,m);gl.uniform1fv(c.a,a);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);g.drawImage(canvas,0,0)};
};
// The Founder's full set: [colour and blur, grain, dark edges, tint, tint strength]. Grain only on Gritty, Grainy and Lo-res. An iPhone canvas has no blur,
// so the picture is shrunk or layered instead.
const LOOKS={
  'Simple':['brightness(1.05) contrast(1.02) saturate(1.05)',0,0,'#000',0],
  'Fade':['brightness(1.12) contrast(.82) saturate(.75) sepia(.18)',0,0.15,'#000',0],
  'Hyper':['saturate(2.2) contrast(1.25) hue-rotate(18deg) brightness(1.1)',0,0.1,'#000',0],
  'Graphite':['grayscale(1) contrast(1.15) brightness(1.05)',0,0.2,'#000',0],
  'Gritty':['grayscale(1) contrast(1.6) brightness(.75)',0.45,0.5,'#000',0],
  'Grainy':['contrast(1.1) brightness(.85) saturate(1.2)',0.3,0.3,'#000',0],
  'Midnight':['brightness(.55) contrast(1.2) hue-rotate(25deg) saturate(1.3)',0,0.55,'#000',0],
  'Zoom blur':['blur(3px) saturate(1.3) brightness(1.05)',0,0.2,'#000',0],
  'Soft light':['brightness(1.18) contrast(.9) saturate(1.15)',0,0,'#000',0],
  'Rio De Janeiro':['sepia(.3) saturate(1.8) hue-rotate(-15deg) brightness(1.08)',0,0.15,'#000',0],
  'Handheld':['contrast(1.2) saturate(1.4) brightness(.98)',0,0.25,'#000',0],
  'Lo-res':['contrast(1.3) saturate(1.1) blur(.6px)',0.2,0.2,'#000',0],
  'Paris':['sepia(.35) saturate(1.4) hue-rotate(-12deg) brightness(1.08)',0,0.1,'#000',0],
  'Los Angeles':['saturate(1.7) contrast(1.15) hue-rotate(8deg)',0,0.1,'#000',0],
  'Jakarta':['contrast(1.25) saturate(1.3) brightness(.95) hue-rotate(-20deg)',0,0.25,'#000',0],
  'MG Neon':['saturate(2) contrast(1.2) hue-rotate(35deg)',0,0.3,'#000',0],
  'Night Flash':['brightness(1.25) contrast(1.35) saturate(.85)',0,0.4,'#000',0],
  'Golden':['sepia(.55) saturate(1.6) brightness(1.1)',0,0.15,'#000',0],
  'Mono':['grayscale(1) contrast(1.2)',0,0.3,'#000',0],
};
const spare=E('canvas',{});
const copy=(cv,k=1)=>{spare.width=Math.max(2,Math.round(cv.width*k));spare.height=Math.max(2,Math.round(cv.height*k));spare.getContext('2d').drawImage(cv,0,0,spare.width,spare.height);return spare};
const blurred={
  'Zoom blur':(g,cv)=>{const from=copy(cv),{width:w,height:h}=cv;g.save();for(let i=1;i<=6;i++){const k=1+i*.018;g.globalAlpha=1/(i+1);g.drawImage(from,(w-w*k)/2,(h-h*k)/2,w*k,h*k)}g.restore()},
  'Soft light':(g,cv)=>g.drawImage(copy(cv,.7),0,0,cv.width,cv.height),
  'Lo-res':(g,cv)=>g.drawImage(copy(cv,.4),0,0,cv.width,cv.height),
};
for(const[name,[css,noise,edges,tint,strength]]of Object.entries(LOOKS)){
  const colour=grade(css.replace(/blur\([^)]*\)/,''));
  EFFECTS[name]=(g,cv,beat)=>{const{width:w,height:h}=cv;colour(g,cv,beat);blurred[name]?.(g,cv);
    if(strength)layer(g,w,h,'soft-light',tint,strength);
    if(edges){const r=Math.hypot(w,h)/2,v=g.createRadialGradient(w/2,h/2,r*.55,w/2,h/2,r);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');layer(g,w,h,'source-over',v,edges)}
    if(noise){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=noise*.55;g.translate(-Math.random()*64,-Math.random()*64);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w+64,h+64);g.restore()}};
}

document.head.append(E('style',{},`
.nc{position:fixed;inset:0;z-index:1000;background:#05010d;color:#fff;overflow:hidden;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none}
#msg{z-index:1100}
.nc-zoom{position:absolute;z-index:1;right:12px;bottom:calc(150px + env(safe-area-inset-bottom));padding:5px 10px;border-radius:999px;background:#160c27d9;color:#fff;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;pointer-events:none}
.nc canvas.nc-view{touch-action:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;margin:0;max-height:none;border-radius:0}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-b{all:unset!important;box-sizing:border-box!important;cursor:pointer!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;color:#fff!important;background:none;border:0;box-shadow:none!important;margin:0!important;min-height:0;-webkit-tap-highlight-color:transparent!important;text-shadow:0 1px 4px rgba(0,0,0,.7)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-b:focus-visible{outline:2px solid #ff2fb3!important}
.nc svg{width:28px;height:28px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
.nc-top{position:absolute;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));height:46px;display:flex;align-items:center;gap:10px}
.nc-top img{height:28px;width:auto;margin:0;min-height:0;aspect-ratio:auto;border-radius:0}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-x{width:44px!important;height:44px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add{position:absolute!important;left:50%!important;transform:translateX(-50%)!important;flex-direction:row!important;gap:8px!important;max-width:52%!important;height:44px!important;padding:0 18px!important;border-radius:999px!important;background:rgba(10,4,24,.6)!important;border:1px solid rgba(255,255,255,.3)!important;font-weight:700!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add span{overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;min-width:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-add svg{width:20px!important;height:20px!important;flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-flip{margin-left:auto!important;width:46px!important;height:46px!important;border-radius:50%!important;background:rgba(10,4,24,.55)!important}
html body .nc-rail{position:absolute!important;right:8px!important;top:calc(68px + env(safe-area-inset-top))!important;display:flex!important;flex-direction:column!important;gap:14px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rail .nc-b{width:58px!important;min-height:48px!important;font-size:12px!important;font-weight:600!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rail .on{color:#ff6ad5!important}
.nc-low{position:absolute;left:0;right:0;bottom:0;padding:24px 0 calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgba(5,1,13,.85) 55%)}
html body .nc-fx{display:flex!important;gap:12px!important;overflow-x:auto!important;padding:4px 12px!important;scrollbar-width:none!important}
html body .nc-fx[hidden]{display:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .nc-b{flex:none!important;width:64px!important;font-size:12px!important;color:#cfc4ee!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx canvas{width:58px!important;height:58px!important;border-radius:50%!important;border:3px solid transparent!important;margin:0!important;object-fit:cover!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .on{color:#fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-fx .on canvas{border-color:#ff2fb3!important;box-shadow:0 0 14px #ff2fb3!important}
.nc-mid{display:flex;align-items:center;justify-content:space-between;padding:10px 28px}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-gal,html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wand{width:52px!important;height:52px!important;border-radius:14px!important;background:rgba(10,4,24,.6)!important;border:1.5px solid rgba(255,255,255,.55)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wand{border-radius:50%!important;border:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rec{width:78px!important;height:78px!important;border-radius:50%!important;background:#fff!important;border:6px solid #e54bd8!important;box-shadow:0 0 22px #7b2ff7!important;touch-action:none!important;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-rec.on{background:#ff2e6a!important;border-radius:24px!important}
html body .nc-modes{display:flex!important;justify-content:space-around!important;padding:2px 10px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-modes .nc-b{padding:6px 8px!important;color:#bdb4d6!important;font-weight:600!important;border-bottom:3px solid transparent!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-modes .on{color:#fff!important;border-bottom-color:#ff2fb3!important}
html body .nc-big{position:absolute!important;left:0!important;right:0!important;top:34%!important;text-align:center!important;font-size:90px!important;font-weight:900!important;pointer-events:none!important;text-shadow:0 0 24px #000!important}
.nc-time{position:absolute;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));background:#ff2e6a;border-radius:999px;padding:3px 12px;font-weight:800}
.nc-time:empty{display:none}
.nc-sheet{position:absolute;left:0;right:0;bottom:0;max-height:78%;overflow-y:auto;background:#120824;border-radius:24px 24px 0 0;border-top:1px solid rgba(139,92,255,.6);padding:14px 16px calc(24px + env(safe-area-inset-bottom));z-index:3}
.nc-head h2{margin:0;font-size:24px}.nc-head small{display:block;color:#c9a7ff;font-weight:400;font-size:13px}.nc-head img{height:32px;width:auto;margin:0 10px 0 0;min-height:0;aspect-ratio:auto;border-radius:0}
.nc-chips{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-chips .nc-pill{flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-chips .nc-pill.on{border-color:transparent!important;background:linear-gradient(90deg,#ff2fb3,#7b2ff7)!important}
.nc-head{display:flex;justify-content:space-between;align-items:center;font-size:19px;font-weight:800}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-pill{min-height:44px!important;padding:0 18px!important;border-radius:999px!important;border:1px solid rgba(139,92,255,.8)!important;flex-direction:row!important;font-weight:700!important;text-align:center!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-go{border:0!important;background:linear-gradient(90deg,#7b2ff7,#ff2fb3)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-wide{display:flex!important;width:100%!important;margin:10px 0!important}
.nc-sheet label.nc-own{display:flex;gap:10px;align-items:center;margin:10px 0;font-size:14px}
.nc-sheet label.nc-own input{width:22px;height:22px;flex:none;margin:0}
.nc-sheet input[type=search]{width:100%;box-sizing:border-box;margin:8px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
.nc-sheet input[type=range]{width:100%;accent-color:#ff2fb3}
.nc-sheet canvas.nc-wave{width:100%;height:56px;margin:8px 0 0}
.nc-sheet p{color:#c4a5ff;font-size:13px;margin:6px 0}
.nc-sheet select{width:100%;margin:8px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
.nc-sheet input[type=file]:not([hidden]){width:100%;margin:4px 0;font-size:14px;color:#c4a5ff}
.nc-done{position:absolute;inset:0;background:#05010d;display:flex;flex-direction:column;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));z-index:4}
.nc-bin{position:absolute;left:0;right:0;top:0;height:90px;background:rgba(255,46,106,.85);display:flex;align-items:center;justify-content:center;font-weight:800;z-index:2;pointer-events:none}
.nc-bin[hidden],.nc-sheet label.nc-own[hidden]{display:none}
#ncam .nc-sheet.nc-short{top:auto;max-height:70%}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-head img{height:24px!important;width:auto!important;max-width:64px!important;margin:0 8px 0 0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-head h2{font-size:19px!important;margin:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-head .nc-pill{min-height:34px!important;height:34px!important;width:34px!important;padding:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet input[type=search]{border-radius:999px!important;padding:10px 16px!important;margin:8px 0!important;min-height:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-chips .nc-pill{min-height:34px!important;padding:0 14px!important;font-size:13px!important;margin:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-three .nc-pill{min-height:34px!important;font-size:12px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song{gap:8px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song button{width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song.playing b{color:#ff6ad5!important}
.nc-three{display:flex;gap:8px;margin:8px 0}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-three .nc-pill{flex:1!important;width:auto!important;min-height:38px!important;padding:0 6px!important;font-size:13px!important;margin:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:12px!important;background:transparent!important;border:0!important;border-bottom:1px solid rgba(255,255,255,.08)!important;border-radius:0!important;padding:9px 2px!important;margin:0!important;cursor:pointer}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song img{width:52px!important;height:52px!important;border-radius:8px!important;flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song>div{flex:1 1 0!important;min-width:0!important;text-align:left}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song b,html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song small,html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song p{display:block!important;white-space:normal!important;overflow:visible!important;line-height:1.25!important;margin:0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song b{font-size:15px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song small,html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song p{font-size:12px!important;color:#b9abe0!important;margin-top:3px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song button{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;font-size:13px!important;padding:0!important;margin:0!important;border-radius:50%!important;flex:none!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song button.mg-heart{background:transparent!important;border:0!important;box-shadow:none!important;font-size:20px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song.playing{background:rgba(139,92,255,.18)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song.playing b{color:#ff8ad8!important}
.nc-player{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#05010c;border:1px solid #7b2ff7;border-radius:22px;padding:8px 10px;margin-top:8px}
.nc-player[hidden]{display:none}
.nc-player{border:2px solid #ff2fb3!important;border-radius:24px!important;padding:14px 12px!important;box-shadow:0 0 22px rgba(255,47,179,.35);background:#1b0838!important;margin:10px 0!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-player>img{width:84px!important;height:84px!important;border-radius:14px!important;object-fit:cover}
.nc-player>div{flex:1;min-width:0;text-align:left}.nc-player b,.nc-player small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.nc-player b{font-size:19px}.nc-player small{font-size:13px;color:#b9abe0}.nc-player a:not(.mg-badge){font-size:12px;color:#ff9ad5}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-player .nc-pill{flex:none!important;width:40px!important;min-width:0!important;height:40px!important;min-height:40px!important;margin:0!important;padding:0!important;border-radius:50%!important;font-size:20px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-player .nc-heart{border-color:transparent!important;background:none!important;font-size:24px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-player .nc-big{width:52px!important;height:52px!important;min-height:52px!important;border:2px solid #d946ef!important;box-shadow:0 0 14px rgba(217,70,239,.55)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .nc-three .nc-act{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;text-align:left!important;gap:3px;min-width:0;min-height:112px!important;height:auto!important;padding:12px 10px!important;border-radius:18px!important;text-align:left;white-space:normal}
.nc-act i{font-style:normal;font-size:24px;margin-bottom:6px}.nc-act b{font-size:15px;line-height:1.15}.nc-act small{font-size:11px;color:#c4b5fd;font-weight:400}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sheet .mg-song img{width:64px!important;height:64px!important;border-radius:12px!important}
.nc-card:has(.nc-wave){border:2px solid #ff2fb3!important;border-radius:24px!important;box-shadow:0 0 22px rgba(255,47,179,.3)}
.nc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}
.nc-sheet input[type=text]{width:100%;box-sizing:border-box;margin:10px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-grid .nc-pill{padding:4px!important;font-size:12px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-sticker{font-size:34px!important;min-height:56px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-swatch{height:80px!important;border-radius:14px!important;border:1px solid #fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-dot{flex:none!important;width:40px!important;height:40px!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.6)!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-dot.on{border:4px solid #fff!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) button.nc-pill.on{background:linear-gradient(90deg,#ff2fb3,#7b2ff7)!important}
.nc-stage{position:relative;flex:1;min-height:0}
.nc-edit{width:100%;height:100%;object-fit:contain;display:block}
.nc-name{position:absolute;left:0;right:0;top:46%;text-align:center;font-weight:700;font-size:28px;text-shadow:0 2px 12px #000;pointer-events:none}
.nc-tools{position:absolute;right:0;top:4px;display:flex;flex-direction:column;gap:6px}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-tool{width:56px!important;min-height:52px!important;border-radius:18px!important;background:rgba(30,30,40,.75)!important;font-size:10px!important;gap:1px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-tool.on{background:linear-gradient(135deg,#ff2fb3,#7b2ff7)!important;box-shadow:0 0 16px rgba(255,47,179,.8)!important}
.nc-tools{max-height:calc(100% - 8px);overflow-y:auto;scrollbar-width:none}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-tool b{font-size:19px!important;color:#fff!important}
#ncam .nc-done~.nc-sheet{z-index:9}
.nc-sheet input[type=date]{width:100%;box-sizing:border-box;margin:8px 0;padding:13px;font-size:16px;border-radius:14px;border:1px solid #7b2ff7;background:#0b0418;color:#fff}
.nc-strip{display:flex;gap:10px;overflow-x:auto;flex:none}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-strip .nc-b{flex:none!important;width:68px!important;font-size:11px!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-strip canvas{width:64px!important;height:96px!important;border-radius:12px!important;margin:0!important;aspect-ratio:auto}
.nc-hidden{position:absolute!important;left:0;bottom:0;width:2px!important;height:2px!important;opacity:.01;pointer-events:none;flex:none!important;margin:0!important}
.nc-share{display:flex;flex-direction:column;gap:10px}
.nc-share[hidden],.nc-pens[hidden],.nc-tools[hidden],.nc-strip[hidden]{display:none}
.nc-pens{position:absolute;left:0;right:64px;bottom:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-leave{position:absolute!important;left:10px!important;top:calc(10px + env(safe-area-inset-top))!important;background:rgba(10,4,24,.65)!important;border-radius:50%!important}
html body #ncam.nc:not(#_a#_b#_c#_d#_e#_f) .nc-done [hidden]{display:none!important}
#ncam .nc-sheet{max-height:none;top:calc(8px + env(safe-area-inset-top))}
#ncam .nc-head h2{font-size:28px;line-height:1.1}#ncam .nc-head h2 span{color:#e93fd0}
html body #ncam .nc-head img{height:40px!important;width:auto!important}
#ncam .nc-sheet .mg-song{border:1px solid rgba(139,92,255,.4);border-radius:14px;padding:8px;margin:8px 0;background:#140b2e}
html body #ncam .nc-sheet .mg-song button.mg-pv{background:linear-gradient(135deg,#ff2fb3,#7b2ff7)!important;border:0!important;color:#fff!important}
#ncam .nc-card{border:1.5px solid #e54bd8;border-radius:18px;padding:12px;margin:12px 0;background:#1a0b35;box-shadow:0 0 16px rgba(229,75,216,.35)}
#ncam .nc-card:empty{display:none}
html body #ncam .nc-card input[type=range]{height:28px;margin:0}

`));

// Drafts stay on this phone.
const drafts=()=>new Promise((ok,no)=>{const r=indexedDB.open('mg-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=async(mode,f)=>{const d=await drafts();return new Promise((ok,no)=>{const t=d.transaction('d',mode),r=f(t.objectStore('d'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=()=>no(t.error)})};
let close=null;
async function open(){
  close?.();window.mgStopSound?.();
  let stream=null,facing='user',effect='Original',mode='VIDEO',beauty=false,wait_=0,flash='Off',raf=0,rec=null,chunks=[],timer=0,counting=0,dead=false,ac=null,playing=null,analyser=null;
  const song={file:null,buf:null,name:'',start:0,vol:.8,voice:1};
  const items=[];let bg=null,cells=0,shots=[],drag=null,busyBoom=false;
  const video=E('video',{muted:true,playsInline:true,autoplay:true}),view=E('canvas',{width:W,height:H,className:'nc-view'}),g=view.getContext('2d');
  const btn=(cls,label,f,...kids)=>E('button',{type:'button',className:'nc-b '+cls,ariaLabel:label,onclick:f},...kids);
  const root=E('div',{className:'nc',id:'ncam'}),big=E('div',{className:'nc-big'}),time=E('div',{className:'nc-time'});
  const audioCtx=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
  const shut=()=>{if(dead)return;dead=true;stopPick();try{navigator.audioSession.type='auto'}catch{}for(const v of root.querySelectorAll('.nc-done video'))v.pause();cancelAnimationFrame(raf);clearInterval(timer);clearInterval(counting);clearGestures();document.removeEventListener("visibilitychange",cameraVisibility);stopSong();
    if(rec?.state==='recording'){rec.onstop=null;rec.stop()}stream?.getTracks().forEach(t=>t.stop());ac?.close().catch(()=>{});root.remove();watch.disconnect();close=null};
  close=shut;
  // If another screen is opened underneath, the camera turns itself off.
  const mark=E('div',{className:'nc-mark'}),watch=new MutationObserver(()=>{if(!mark.isConnected)shut()});

  // An iPhone plays music quietly, like a phone call, while the microphone is open.
  // So it is closed to listen, and opened again when a video starts.
  const session=type=>{try{navigator.audioSession.type=type}catch{}};
  let opening=false;
  function quiet(){if(rec?.state==='recording')return;stream?.getAudioTracks().forEach(t=>{t.stop();stream.removeTrack(t)});session('playback')}
  async function micBack(){session('auto');
    try{const a=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(dead)return a.getTracks().forEach(t=>t.stop());a.getAudioTracks().forEach(t=>stream.addTrack(t))}
    catch{say('Microphone is off, so your voice will not be recorded.')}}
  async function start(){
    session('auto');
    stream?.getTracks().forEach(t=>t.stop());
    const v={facingMode:facing,width:{ideal:1280},height:{ideal:720}};
    try{stream=await navigator.mediaDevices.getUserMedia({video:v,audio:{echoCancellation:true,noiseSuppression:true}})}
    catch{try{stream=await navigator.mediaDevices.getUserMedia({video:v});say('Microphone is off, so your voice will not be recorded.')}catch{return say('Allow the camera for this site, then open it again.')}}
    if(dead)return stream.getTracks().forEach(t=>t.stop());
    video.srcObject=stream;await video.play().catch(()=>{});torch();syncTrackZoom();
  }
  const beat=()=>{if(analyser&&playing){const d=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(d);let s=0;for(let i=0;i<8;i++)s+=d[i];return Math.pow(s/2040,2)}
    return Math.pow(Math.max(0,Math.cos(performance.now()/1000*Math.PI*4)),4)}; // no song: 120 beats a minute
  let frame=0;
  function draw(){
    if(dead)return;raf=requestAnimationFrame(draw);
    if(root.querySelector('.nc-done'))return;
    const w=video.videoWidth,h=video.videoHeight;if(!w&&!bg)return;
    const k=Math.max(W/w,H/h),sw=W/k,sh=H/k;
    const b=beat(),z=renderZoom()*(effect==='Beat Sync'?1+.08*b:1); // Beat Sync punches in on each beat
    if(bg){g.fillStyle=ramp(g,W,H,...bg);g.fillRect(0,0,W,H)}else{g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);if(facing==='user'){g.translate(W,0);g.scale(-1,1)}g.drawImage(video,(w-sw)/2,(h-sh)/2,sw,sh,0,0,W,H);g.restore()}
    if(beauty){soft(g,view,.3,'source-over');soft(g,view,.16)}
    EFFECTS[effect](g,view,b);
    for(const t of items){g.save();g.font='900 '+t.size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=t.color;
      if(t.glow){g.shadowColor=t.color;g.shadowBlur=24}g.fillText(t.text,t.x,t.y,W-20);g.restore()}
    if(frame++%12===0&&!fx.hidden)thumbs.forEach(([name,c])=>{const t=c.getContext('2d');t.drawImage(view,0,0,W,H,0,-50,116,206);if(name!==effect&&effect==='Original')EFFECTS[name](t,c,.8)});
  }

  const bin=E('div',{className:'nc-bin',hidden:true},'Drop here to delete');
  const shown=E('div',{className:'nc-name'});
  const zoomPill=E('span',{className:'nc-zoom',ariaLabel:'Camera zoom'},'1.0x');
  const pointers=new Map();
  let zoom=1,displayZoom=1,lastZoomFrame=0,hardwareJob=null,unsupportedTrack=null;
  let press=null,pinch=null,multiTouch=false,previewTouch=null,lastTap=null,fade=0;
  const clampZoom=value=>Math.max(1,Math.min(3,value));

  function setZoom(value){
    zoom=clampZoom(value);
    zoomPill.textContent=zoom.toFixed(1)+'x';
  }
  // The canvas is both the live preview and the source for photos and recordings.
  // Apply the remaining digital crop after any optical zoom so the two don't multiply.
  function renderZoom(){
    const now=performance.now();
    displayZoom+=(zoom-displayZoom)*(1-Math.exp(-Math.min(50,now-lastZoomFrame)/45));
    lastZoomFrame=now;
    const track=stream?.getVideoTracks()[0];
    const range=track?.getCapabilities?.().zoom;
    const optical=range? (track.getSettings?.().zoom||Math.max(1,range.min||1))/Math.max(1,range.min||1):1;
    syncTrackZoom();
    return Math.max(1,displayZoom/optical);
  }
  function syncTrackZoom(){
    const track=stream?.getVideoTracks()[0];
    if(!track||track===unsupportedTrack||hardwareJob===track)return;
    const range=track.getCapabilities?.().zoom;
    const current=track.getSettings?.().zoom;
    if(!range||!Number.isFinite(current))return;
    const base=Math.max(1,range.min||1),step=range.step||.01;
    const target=Math.min(range.max,base+Math.floor(((zoom-1)*base+1e-6)/step)*step);
    if(Math.abs(target-current)<step*.5)return;
    hardwareJob=track;
    Promise.resolve().then(()=>track.applyConstraints({advanced:[{zoom:target}]}))
      .then(()=>{if(Math.abs((track.getSettings?.().zoom??current)-current)<step*.5)unsupportedTrack=track})
      .catch(()=>{unsupportedTrack=track})
      .finally(()=>{if(hardwareJob===track)hardwareJob=null});
  }

  const point=e=>{
    const box=view.getBoundingClientRect(),scale=Math.max(box.width/W,box.height/H);
    return {x:(e.clientX-box.left-(box.width-W*scale)/2)/scale,y:(e.clientY-box.top-(box.height-H*scale)/2)/scale};
  };
  function pinchDistance(ids){
    const [a,b]=ids.map(id=>pointers.get(id));
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  function clearGestures(){
    clearTimeout(press?.timer);
    if(press?.held)stop();
    press=pinch=previewTouch=lastTap=null;
    pointers.clear();
    multiTouch=false;
    bin.hidden=true;
  }
  function cameraVisibility(){
    if(document.hidden)clearGestures();
  }
  function applyDragZoom(gesture,y){
    setZoom(gesture.zoom+(gesture.y-y)/300);
    // Rebase only at a limit so reversing direction responds immediately.
    if(zoom===1||zoom===3){gesture.y=y;gesture.zoom=zoom}
  }
  function cameraPointerDown(e){
    if(e.button!==0)return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const position={x:e.clientX,y:e.clientY,at:performance.now()};
    pointers.set(e.pointerId,position);
    if(pointers.size>1){
      multiTouch=true;
      previewTouch=lastTap=null;
      bin.hidden=true;
      if(press){
        clearTimeout(press.timer);
        press.zoomCancelled=true;
      }
      if(!pinch&&!opening&&rec?.state!=='recording'){
        const ids=[...pointers.keys()].slice(0,2);
        pinch={ids,distance:Math.max(1,pinchDistance(ids)),zoom};
      }
      return;
    }
    if(e.currentTarget===shutter){
      lastTap=null;
      const gesture={id:e.pointerId,y:e.clientY,zoom,held:false,zoomCancelled:false};
      press=gesture;
      if(!cells&&!counting&&!busyBoom&&!opening&&!finishing&&rec?.state!=='recording'&&stream&&video.videoWidth&&mode!=='BOOMERANG'){
        gesture.timer=setTimeout(()=>{
          if(press!==gesture||multiTouch)return;
          gesture.held=true;
          applyDragZoom(gesture,pointers.get(gesture.id).y);
          startRecording(gesture);
        },250);
      }
      return;
    }
    const p=point(e);
    const item=[...items].reverse().find(t=>Math.abs(p.x-t.x)<Math.max(70,t.size*t.text.length*.35)&&Math.abs(p.y-t.y)<t.size);
    previewTouch={...position,id:e.pointerId,item};
    bin.hidden=!item;
  }
  function cameraPointerMove(e){
    e.preventDefault();
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch?.ids.includes(e.pointerId)){
      const distance=pinchDistance(pinch.ids);
      setZoom(pinch.zoom*distance/pinch.distance);
      if(zoom===1||zoom===3){pinch.distance=Math.max(1,distance);pinch.zoom=zoom}
    }else if(!multiTouch&&press?.id===e.pointerId&&press.held&&!press.zoomCancelled){
      applyDragZoom(press,e.clientY);
    }else if(!multiTouch&&previewTouch?.id===e.pointerId&&previewTouch.item){
      Object.assign(previewTouch.item,point(e));
    }
  }
  function cameraPointerEnd(e){
    e.preventDefault();
    if(!pointers.delete(e.pointerId))return;
    const released=e.type==='pointerup';
    if(pinch?.ids.includes(e.pointerId))pinch=null;
    if(press?.id===e.pointerId){
      const gesture=press;
      press=null;
      clearTimeout(gesture.timer);
      if(gesture.held)stop();
      else if(released&&!multiTouch)toggleShutter();
    }
    if(previewTouch?.id===e.pointerId){
      const {x,y,at,item}=previewTouch;
      previewTouch=null;
      bin.hidden=true;
      const dx=e.clientX-x,dy=e.clientY-y,now=performance.now();
      if(released&&!multiTouch){
        if(item){
          if(e.clientY<90)items.splice(items.indexOf(item),1);
        }else if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)){
          const buttons=[...fx.children];
          const current=buttons.findIndex(button=>button.classList.contains('on'));
          const next=buttons[(current+(dx<0?1:-1)+buttons.length)%buttons.length];
          selectEffect(next.ariaLabel,next);
          fx.scrollLeft=next.offsetLeft-(fx.clientWidth-next.offsetWidth)/2;
          shown.textContent=effect==='Original'?'Normal':effect;
          clearTimeout(fade);
          fade=setTimeout(()=>shown.textContent='',900);
          lastTap=null;
        }else if(Math.hypot(dx,dy)<12&&now-at<250){
          if(lastTap&&now-lastTap.at<300&&Math.hypot(x-lastTap.x,y-lastTap.y)<28){
            setZoom(1);
            lastTap=null;
          }else lastTap={x,y,at:now};
        }else lastTap=null;
      }else lastTap=null;
    }
    if(!pointers.size)multiTouch=false;
  }

  function selectEffect(name,button){
    effect=name;
    for(const choice of fx.children)choice.classList.toggle('on',choice===button);
  }
  // Effects row: each circle is a live picture of you with that effect.
  const thumbs=[],fx=E('div',{className:'nc-fx'},...Object.keys(EFFECTS).map(name=>{const c=E('canvas',{width:116,height:116});thumbs.push([name,c]);
    const b=btn(name==='Original'?'on':'',name,()=>selectEffect(name,b),c,E('span',{},name));return b}));

  // Sound.
  function stopSong(){try{playing?.stop()}catch{}playing=null;stopPick()}
  const playSong=(dest,loud=true)=>{const ctx=audioCtx(),s=ctx.createBufferSource(),gain=ctx.createGain();s.buffer=song.buf;gain.gain.value=song.vol;analyser=ctx.createAnalyser();analyser.fftSize=256;
    s.connect(gain);gain.connect(analyser);if(loud)gain.connect(ctx.destination);if(dest)gain.connect(dest);s.start(0,Math.min(song.start,Math.max(0,song.buf.duration-1)));playing=s;return s};
  const addLabel=E('span',{},'Add sound');
  // An Apple preview being listened to. It plays once and never goes with a post.
  let pickAudio=null;
  const stopPick=()=>{pickAudio?.pause();pickAudio=null};
  async function load(file){
    try{const data=await file.arrayBuffer();song.buf=await audioCtx().decodeAudioData(data);song.file=file;song.name=file.name.replace(/\.[^.]+$/,'');song.start=0;stopPick();addLabel.textContent=song.name;return true}
    catch{say('That file could not be read. Try an MP3, M4A or WAV.');return false}
  }
  let sheet=null;
  const closeSheet=()=>{stopSong();window.mgStopSound?.();window.mgStopOriginal?.();sheet?.remove();sheet=null};
  function soundSheet(){
    if(rec?.state==='recording')return;closeSheet();quiet();
    const own=E('input',{type:'checkbox'}),input=E('input',{type:'file',accept:'audio/*',hidden:true,ariaLabel:'My song file'}),mine=E('div',{className:'nc-card'}),list=E('div',{}),search=E('input',{type:'search',placeholder:'🔍 Search songs or artists',ariaLabel:'Search the catalog',maxLength:80});
    own.onchange=()=>{if(own.checked)input.click()};
    const tick=E('label',{className:'nc-own',hidden:true},own,'I own this music or have permission to use it');
    const trim=()=>{
      if(!song.buf)return mine.replaceChildren();
      const c=E('canvas',{width:600,height:100,className:'nc-wave'}),data=song.buf.getChannelData(0),step=Math.floor(data.length/100)||1,peaks=Array.from({length:100},(_,i)=>{let m=0;for(let j=i*step;j<(i+1)*step&&j<data.length;j+=50)m=Math.max(m,Math.abs(data[j]));return m}),top=Math.max(...peaks)||1;
      const at=E('p',{}),paint=()=>{const x=c.getContext('2d');x.clearRect(0,0,600,100);peaks.forEach((p,i)=>{x.fillStyle=i/100>=song.start/song.buf.duration?'#ff2fb3':'#4b2c85';const h=Math.max(4,p/top*96);x.fillRect(i*6,(100-h)/2,4,h)});at.textContent='Starts at '+Math.floor(song.start/60)+':'+String(Math.floor(song.start%60)).padStart(2,'0')};
      const range=(label,max,value,step_,f)=>{const r=E('input',{type:'range',min:0,max,step:step_,ariaLabel:label});r.value=value;r.oninput=()=>f(+r.value);return[E('p',{},label),r]};
      const from=range('Start point',Math.max(0,Math.floor(song.buf.duration-1)),song.start,1,v=>{song.start=v;paint()});from[1].onchange=()=>{stopSong();playSong()};
      mine.replaceChildren(E('b',{},'♪ '+song.name),E('p',{},'Pick your part'),c,at,...from,...range('Song volume',1,song.vol,.05,v=>{song.vol=v;stopSong();playSong()}),...range('Your voice volume',2,song.voice,.05,v=>{song.voice=v}),
        btn('nc-pill nc-go nc-wide','Use this sound',()=>{closeSheet();stopSong();playSong()},'♪ Use this sound'),
        E('div',{},btn('nc-pill','Play from start point',()=>{stopSong();window.mgStopSound?.();playSong()},'▶ Play'),btn('nc-pill nc-wide','Remove sound',()=>{stopSong();song.buf=song.file=null;addLabel.textContent='Add sound';trim()},'Remove sound')));
      paint();
    };
    input.onchange=async()=>{const f=input.files[0];if(f&&await load(f)){window.mgStopSound?.();trim()}input.value=''};
    // Only songs that may go into a video are listed here: approved MG Originals and licensed songs.
    let turn=0,wait,chip='For you';
    const CHIPS=['For you','Trending','MG Originals','Saved','Hip-Hop','R&B'],chips=E('div',{className:'nc-chips'},...CHIPS.map(n=>{const b=btn('nc-pill'+(n===chip?' on':''),n,()=>{chip=n;search.value='';[...chips.children].forEach(x=>x.classList.toggle('on',x===b));find()},n);return b}));
    const HIP=['Drake','50 Cent','Kendrick Lamar'],RNB=['Brent Faiyaz','SZA','Usher'];
    const PICKS=[["I'm Back Pooh Shiesty",'Pooh Shiesty','Back'],['Best Of Me Lil Baby','Lil Baby','Best of Me'],['Dead Fresh Lil Baby','Lil Baby','Dead Fresh'],['My Only Vice Justice The Weeknd','','My Only Vice'],
      ["Hold On We're Going Home Drake",'Drake','Hold On'],['Down On Me Jeremih','Jeremih','Down On Me'],['luther Kendrick Lamar SZA','Kendrick','luther'],['In Da Club 50 Cent','50 Cent','In da Club'],['Brent Faiyaz','Brent Faiyaz'],['SZA','SZA'],['Usher','Usher']];
    // The picked song sits in a large card with Apple's badge. Its clip plays once and never goes with a post.
    const player=E('div',{className:'nc-player',hidden:true});let picked=null;
    const icon=on=>{const b=list.querySelector('.playing .mg-pv');if(b)b.textContent=on?'❚❚':'▶';const p=player.querySelector('[aria-label="Pause"]');if(p)p.textContent=on?'❚❚':'▶'};
    const hidePlayer=()=>{icon(false);stopPick();picked=null;player.hidden=true;list.querySelectorAll('.playing').forEach(x=>x.classList.remove('playing'))};
    const card=(s,row)=>{picked={s,row};
      const own=()=>row.querySelector('.mg-heart'),heart=btn('nc-pill nc-heart','Save '+s.title,()=>{own()?.click();heart.textContent=own()?.textContent||heart.textContent},own()?.textContent||'♡'),
        play=btn('nc-pill nc-big','Pause',()=>{if(!pickAudio)return tryOut(s,row);const off=pickAudio.paused;off?pickAudio.play():pickAudio.pause();icon(off)},'▶');
      const text=E('a',{href:s.link,target:'_blank',rel:'noopener noreferrer'},'Listen on Apple Music'),time=s.ms?Math.floor(s.ms/60000)+':'+String(Math.floor(s.ms/1000)%60).padStart(2,'0'):'';
      player.replaceChildren(E('img',{src:(s.cover||'').replace(/\/\d+x\d+(?=bb)/,'/600x600')||mgNoArt,alt:''}),E('div',{},E('b',{},s.title),E('small',{},s.artist),E('small',{},(time?time+' · ':'')+'Preview only'),text,mgBadge(s.link,()=>text.remove())),heart,play);
      player.hidden=false};
    const tryOut=(s,row)=>{if(row.classList.contains('playing')&&pickAudio){const off=pickAudio.paused;off?pickAudio.play():pickAudio.pause();return icon(off)}
      hidePlayer();window.mgStopSound?.();window.mgStopOriginal?.();stopSong();row.classList.add('playing');
      pickAudio=new Audio(s.preview);pickAudio.onended=()=>icon(false);card(s,row);icon(true);pickAudio.play().catch(()=>icon(false))};
    list.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.closest('.mg-tap')&&!/^Save /.test(b.getAttribute('aria-label')||''))hidePlayer()},true);
    const apple=async q=>{
      if(q)return window.mgSongRows(q,tryOut);
      if(chip==='Saved')return window.mgSavedRows(tryOut);
      if(chip==='MG Originals')return[];
      if(chip==='For you')return longer(window.mgPickRows(PICKS,tryOut),[18,15]);
      if(chip==='Trending'){const rows=await tops([18,15]);return rows.length?rows:window.mgMixRows([...HIP,...RNB],tryOut)}
      return longer(window.mgMixRows(chip==='Hip-Hop'?HIP:RNB,tryOut),[chip==='Hip-Hop'?18:15])};
    // One long list: the first songs, then Apple's current top Hip-Hop and R&B songs, each song once.
    const tops=async genres=>{const got=await Promise.allSettled(genres.map(g=>window.mgTopRows(g,tryOut))),[a=[],b=[]]=got.map(g=>g.value);return Array.from({length:Math.max(a.length,b.length)},(_,i)=>[a[i],b[i]]).flat().filter(Boolean)};
    const longer=async(first,genres)=>{const[a,b]=await Promise.allSettled([first,tops(genres)]),seen=new Set(),rows=[...(a.value||[]),...(b.value||[])].filter(r=>{const id=r.dataset.song;return!seen.has(id)&&seen.add(id)});
      if(!rows.length&&a.status==='rejected')throw a.reason;return rows};
    // MG songs that may go into a video come first, then Apple previews.
    const find=async()=>{const q=search.value.trim(),my=++turn;
      list.replaceChildren(E('p',{},'Loading songs…'));
      const[ours,theirs]=await Promise.allSettled([songsReady().then(()=>window.mgUsableRows({q,chip,use:async f=>{if(await load(f)){trim();mine.scrollIntoView()}}})),apple(q)]);
      if(my!==turn)return;
      const a=ours.value||[],b=theirs.value||[];
      list.replaceChildren(...a,...(b.length?[E('p',{},'30s previews · listen only'),...b,E('p',{},'Previews provided courtesy of iTunes.')]:[]),
        ...(theirs.status==='rejected'?[E('p',{},'Song search did not load.'),btn('nc-pill nc-wide','Retry',()=>find(),'Retry')]:!a.length&&!b.length?[E('p',{},chip==='Saved'?'No saved songs yet.':chip==='MG Originals'?'No approved songs here yet.':'No songs found.')]:[]));
      // Show the first song in the large card. A song that is playing stays.
      if(!pickAudio){const first=b.find(r=>r.song);first?card(first.song,first):hidePlayer()}};
    search.oninput=()=>{clearTimeout(wait);wait=setTimeout(find,450)};
    const isAdmin=()=>{try{return!!window.mgIsSongAdmin?.()}catch{return false}};
    const swap=make=>{window.mgStopOriginal?.();stopSong();const view_=make(()=>soundSheet());sheet.replaceChildren(sheet.firstChild,view_)};
    const big=(label,onTap,mark,name,sub)=>{const b=btn('nc-pill nc-act',label,onTap,'');b.replaceChildren(E('i',{},mark),E('b',{},name),E('small',{},sub));return b};
    const extra=[window.mgAddOriginal?big('Add my MG Original',()=>swap(window.mgAddOriginal),'➕','Create MG Original','Make your own'):'',isAdmin()?big('Songs to review',()=>swap(window.mgReviewSongs),'👀','Review','Check audio'):''];
    sheet=E('div',{className:'nc-sheet',role:'dialog',ariaLabel:'Add sound'},
      E('div',{className:'nc-head'},E('div',{style:'display:flex;align-items:center'},E('img',{src:'mg-mark.png',alt:'MG'}),E('div',{},E('h2',{},'Add ',E('span',{},'sound')))),btn('nc-pill','Close',closeSheet,'✕')),
      search,chips,
      E('div',{className:'nc-three'},big('Use a song from my phone',()=>{if(own.checked)return input.click();tick.hidden=false;say('Tick the box to choose your song.')},'📱','My phone','On device'),...extra),tick,input,mine,player,list);
    root.append(sheet);trim();find();
  }

  // Set while a photo is open for editing, so Text, Stickers and Mention go onto that photo.
  let target=null;
  function mentionTool(){
    const box=E('input',{type:'text',placeholder:'Search a member',ariaLabel:'Search a member',maxLength:20}),list=E('div',{});let turn=0;
    const find=async()=>{const q=box.value.toLowerCase().replace(/[^a-z0-9_.]/g,''),my=++turn;
      const r=await db.from('profiles').select('username').ilike('username',q+'%').limit(8);if(my!==turn)return;
      list.replaceChildren(...(r.error?[E('p',{},'Members did not load.')]:r.data.length?r.data.map(u=>btn('nc-pill nc-wide','Mention '+u.username,()=>add('@'+u.username,56,'#ffffff',true),'@'+u.username)):[E('p',{},'No member by that name.')]))};
    box.oninput=find;panel('Mention',box,list,E('p',{},'The name shows on your picture. They are not told yet.'));find();
  }

  // The editor. A photo and a video open here first; caption and sharing come after Next.
  function editor(file,source){
    const isVideo=file.type.startsWith('video/'),looks=['Original',...Object.keys(LOOKS)];
    const canvas=E('canvas',{className:'nc-edit',ariaLabel:'Your '+(isVideo?'video':'photo')+'. Swipe for the next filter.'}),name=E('div',{className:'nc-name'}),words=[],strokes=[];
    const clip=isVideo?E('video',{src:source,loop:true,playsInline:true,autoplay:true,preload:'auto',className:'nc-hidden'}):new Image(),had=song.buf;
    let look=0,hide,start=null,held=null,ready=false,pinch=0,last=null,lastAt=0,pen=null,stroke=null,loop=0,live=true,baking=false,done=null;const fingers=new Map();
    const label=n=>n==='Original'?'Normal':n,touched=()=>{done=null};
    let alive=false,resting=false,base=null,t0=0,covered=false,pulse=steady,heard=null;
    const still=()=>{if(base)return base;const k=Math.min(1,720/canvas.width),c=E('canvas',{width:Math.round(canvas.width*k/2)*2,height:Math.round(canvas.height*k/2)*2}),g=c.getContext('2d');g.drawImage(clip,0,0,c.width,c.height);EFFECTS[looks[look]](g,c,0);return base=c};
    const listen=()=>{const key=song.buf?song.start+'/'+song.vol:'';if(heard&&heard.buf===song.buf&&heard.key===key)return;heard={buf:song.buf,key};done=null;pulse=song.buf?pulses(song.buf,Math.min(song.start,Math.max(0,song.buf.duration-1))):steady};
    const again=()=>{listen();t0=performance.now();stopSong();if(song.buf)playSong()};
    const move=()=>{if(!live||!alive)return;loop=requestAnimationFrame(move);if(baking||resting||!ready)return;
      if(sheet){covered=true}else if(covered||performance.now()-t0>=LOOP*1000){covered=false;again()}
      const t=(performance.now()-t0)/1000%LOOP;paintOn(canvas.getContext('2d'),canvas,clip,looks[look],{t,p:pulse(t)})};
    const wake=()=>{alive=!alive;touched();aliveButton.classList.toggle('on',alive);cancelAnimationFrame(loop);
      if(alive){resting=false;audioCtx();again();move();say(song.buf?'Your photo moves with your sound.':'Your photo is alive. Tap Music to move it with your own sound.')}else{stopSong();render()}};
    const added=()=>isVideo&&song.buf&&song.buf!==had; // a song picked while editing
    const paintOn=(g,cv,from,n,m)=>{if(m)alivePaint(g,cv,m.base||still(),m.t,m.p);else{g.drawImage(from,0,0,cv.width,cv.height);EFFECTS[n](g,cv,0)}
      const k=cv.width/W;g.lineCap=g.lineJoin='round';
      for(const s of strokes){g.strokeStyle=s.color;g.lineWidth=12*cv.width/720;g.beginPath();s.pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x*cv.width/canvas.width,p.y*cv.height/canvas.height));g.lineTo(s.pts.at(-1).x*cv.width/canvas.width+.1,s.pts.at(-1).y*cv.height/canvas.height);g.stroke()}
      for(const t of words)paint(g,{...t,x:t.x*cv.width/canvas.width,y:t.y*cv.height/canvas.height},k,cv.width)};
    const render=()=>{if(ready&&!alive)paintOn(canvas.getContext('2d'),canvas,clip,looks[look])};
    const tick=()=>{if(!live)return;loop=requestAnimationFrame(tick);if(!baking)render()};
    const choose=i=>{look=(i+looks.length)%looks.length;base=null;touched();render();name.textContent=label(looks[look]);clearTimeout(hide);hide=setTimeout(()=>name.textContent='',900)};
    const strip=E('div',{className:'nc-strip'}),previews=looks.map((n,i)=>{const c=E('canvas',{width:64,height:96});strip.append(btn('','Preview '+label(n),()=>choose(i),c,E('span',{},label(n))));return c});
    const begin=(w,h)=>{if(ready||!w)return;const s=Math.min(1,(isVideo?720:1080)/w);canvas.width=Math.round(w*s/2)*2;canvas.height=Math.round(h*s/2)*2;ready=true;render();
      previews.forEach((c,i)=>{const g=c.getContext('2d'),k=Math.max(64/w,96/h),sw=64/k,sh=96/k;g.drawImage(clip,(w-sw)/2,(h-sh)/2,sw,sh,0,0,64,96);EFFECTS[looks[i]](g,c,0)});if(isVideo)tick()};
    if(isVideo){for(const ev of['loadeddata','playing'])clip.addEventListener(ev,()=>begin(clip.videoWidth,clip.videoHeight))}
    else{clip.onload=()=>begin(clip.naturalWidth,clip.naturalHeight);clip.src=source}
    const play=()=>{if(!live)return;if(alive){resting=false;again()}if(!isVideo)return;clip.play().catch(()=>{clip.muted=true;clip.play().catch(()=>{})});if(added()){stopSong();playSong()}};

    const point=e=>{const r=canvas.getBoundingClientRect(),k=Math.min(r.width/canvas.width,r.height/canvas.height);return{x:(e.clientX-r.left-(r.width-canvas.width*k)/2)/k,y:(e.clientY-r.top-(r.height-canvas.height*k)/2)/k}};
    canvas.style.touchAction='none';
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);if(isVideo&&clip.muted){clip.muted=false;clip.play().catch(()=>{clip.muted=true;clip.play()})}
      if(pen){stroke={color:pen,pts:[point(e)]};strokes.push(stroke);touched();render();return}
      fingers.set(e.pointerId,point(e));if(fingers.size>1)return;const p=point(e),k=canvas.width/W;start={x:e.clientX,y:e.clientY};held=[...words].reverse().find(t=>Math.abs(p.x-t.x)<Math.max(70,t.size*t.text.length*.35)*k&&Math.abs(p.y-t.y)<t.size*k)||null};
    canvas.onpointermove=e=>{if(stroke){stroke.pts.push(point(e));render();return}if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,point(e));if(!held)return;touched();
      if(fingers.size>1){const[a,b]=[...fingers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)held.size=Math.max(24,Math.min(240,held.size*d/pinch));pinch=d}else Object.assign(held,point(e));render()};
    canvas.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=0;start=held=stroke=null};
    canvas.onpointerup=e=>{if(stroke){stroke=null;return}fingers.delete(e.pointerId);pinch=0;if(fingers.size||!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(!held){if(Math.abs(dx)>40)choose(look+(dx<0?1:-1));else if(Math.abs(dy)<20)choose(look+1)}else if(Math.abs(dx)+Math.abs(dy)<8){if(held===last&&Date.now()-lastAt<400){words.splice(words.indexOf(held),1);touched();render()}last=held;lastAt=Date.now()}start=held=null};
    target=(text,size,color,glow)=>{words.push({text,size,color,glow,x:canvas.width/2,y:canvas.height*(.3+words.length%5*.08)});touched();render()};

    // Draw.
    const colors=['#ffffff','#ff2fb3','#7b2ff7','#00e5ff','#ffe600','#000000'],bar=E('div',{className:'nc-pens',hidden:true});
    const draw_=on=>{pen=on;bar.hidden=!on;[...bar.querySelectorAll('.nc-dot')].forEach((b,i)=>b.classList.toggle('on',colors[i]===on))};
    bar.append(...colors.map(c=>{const b=btn('nc-dot','Pen '+c,()=>draw_(c));b.style.setProperty('background',c,'important');return b}),
      btn('nc-pill','Undo drawing',()=>{strokes.pop();touched();render()},'Undo'),btn('nc-pill','Done drawing',()=>draw_(null),'Done'));
    const clear=()=>{words.length=strokes.length=0;choose(0);closeSheet()};
    const tool=(icon,label_,f)=>btn('nc-tool','Photo '+label_,()=>{draw_(null);f()},E('b',{},icon),E('span',{},label_));
    const rail=E('div',{className:'nc-tools'},tool('Aa','Text',textTool),tool('☺','Stickers',stickerTool),
      tool('♪','Music',()=>isVideo||alive?soundSheet():say('Tap Alive first, then add your sound to the photo.')),tool('@','Mention',mentionTool),
      tool('✦','Effects',()=>panel('Effects',E('div',{className:'nc-grid'},...looks.map((n,i)=>btn('nc-pill','Filter '+label(n),()=>{choose(i);closeSheet()},label(n)))),btn('nc-pill nc-wide','Remove words, drawing and filter',clear,'Remove words, drawing and filter'))),
      tool('✎','Draw',()=>draw_('#ff2fb3')));
    const aliveButton=isVideo?null:tool('✧','Alive',wake);if(aliveButton)rail.append(aliveButton);
    const node=E('div',{className:'nc-stage'},canvas,name,rail,bar,isVideo?clip:'');
    // The moving photo, recorded once through with its sound.
    async function film(){
      const type=VT();if(!type||!canvas.captureStream)throw Error('This browser cannot make a moving photo. Tap Alive to turn it off and share the photo.');
      const b=still(),out=E('canvas',{width:b.width,height:b.height,className:'nc-hidden'}),g=out.getContext('2d'),ctx=audioCtx(),n=looks[look];node.append(out);
      let frame=0,extra=null,r=null;baking=true;stopSong();listen();
      try{
        paintOn(g,out,clip,n,{t:0,p:0,base:b});const stream=out.captureStream(30),parts=[];
        if(song.buf){const dest=ctx.createMediaStreamDestination(),gain=ctx.createGain();extra=ctx.createBufferSource();extra.buffer=song.buf;gain.gain.value=song.vol;extra.connect(gain);gain.connect(dest);stream.addTrack(dest.stream.getAudioTracks()[0])}
        r=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:4e6});r.ondataavailable=e=>parts.push(e.data);const stopped=new Promise(x=>r.onstop=x);r.start();
        extra?.start(0,Math.min(song.start,Math.max(0,song.buf.duration-1)));const from=performance.now();
        await new Promise(end=>{const paintFrame=()=>{const t=(performance.now()-from)/1000;if(t>=LOOP||!live)return end();paintOn(g,out,clip,n,{t,p:pulse(t),base:b});canvas.getContext('2d').drawImage(out,0,0,canvas.width,canvas.height);frame=requestAnimationFrame(paintFrame)};paintFrame()});
        r.stop();await stopped;const t=type.split(';')[0];return new File(parts,'mg-alive.'+(t==='video/mp4'?'mp4':'webm'),{type:t});
      }finally{cancelAnimationFrame(frame);if(r?.state==='recording')r.stop();try{extra?.stop()}catch{}out.remove();baking=false}
    }

    // A video with edits is recorded again with them in the picture. It takes as long as the video runs.
    async function bake(){
      const type=VT(),ctx=audioCtx();if(!type||!canvas.captureStream)throw Error('This browser cannot save video edits. Remove the edits to share the video.');
      const v=E('video',{src:source,playsInline:true,preload:'auto',className:'nc-hidden'}),out=E('canvas',{width:canvas.width,height:canvas.height,className:'nc-hidden'}),g=out.getContext('2d'),dest=ctx.createMediaStreamDestination(),own=ctx.createGain(),n=looks[look];
      node.append(v,out);let frame=0,extra=null,r=null,cap;baking=true;clip.pause();stopSong();
      try{
        ctx.createMediaElementSource(v).connect(own);own.connect(dest);own.gain.value=added()?song.voice:1;
        await v.play();paintOn(g,out,v,n);
        const stream=out.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0]);
        const parts=[];r=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:4e6});r.ondataavailable=e=>parts.push(e.data);
        const stopped=new Promise(x=>r.onstop=x);r.start();
        if(added()){extra=ctx.createBufferSource();const gain=ctx.createGain();extra.buffer=song.buf;gain.gain.value=song.vol;extra.connect(gain);gain.connect(dest);extra.start(0,Math.min(song.start,Math.max(0,song.buf.duration-1)))}
        const paintFrame=()=>{paintOn(g,out,v,n);paintOn(canvas.getContext('2d'),canvas,v,n);if(!v.ended)frame=requestAnimationFrame(paintFrame)};paintFrame();
        await new Promise((ok_,no)=>{cap=setTimeout(()=>no(Error('Saving took too long. Try a shorter video.')),200000);v.onended=ok_;v.onerror=()=>no(Error('That video could not be read.'))});
        r.stop();await stopped;const t=type.split(';')[0];return new File(parts,'mg-video.'+(t==='video/mp4'?'mp4':'webm'),{type:t});
      }finally{clearTimeout(cap);cancelAnimationFrame(frame);if(r?.state==='recording')r.stop();try{extra?.stop()}catch{}v.pause();v.remove();out.remove();baking=false}
    }
    const changed=()=>alive||look||words.length||strokes.length||added();
    const result=async()=>{
      if(!changed())return file;if(done)return done;
      if(isVideo||alive){const hold=v=>{node.style.pointerEvents=strip.style.pointerEvents=v};hold('none');try{return done=await(isVideo?bake():film())}finally{hold('')}}
      render();return done=await new Promise(ok_=>canvas.toBlob(b=>ok_(new File([b],'mg-photo.jpg',{type:'image/jpeg'})),'image/jpeg',.92));
    };
    const close=()=>{live=false;cancelAnimationFrame(loop);if(isVideo)clip.pause();stopSong();if(song.buf!==had&&!had){song.buf=song.file=null;addLabel.textContent='Add sound'}target=null};
    return{node,strip,rail,bar,result,changed,play,close,wake,moving:()=>isVideo||alive,pause:()=>{resting=true;if(isVideo)clip.pause();stopSong();draw_(null)}};
  }

  // Tools: text, stickers, create, layout, drafts.
  const panel=(name,...kids)=>{if(rec?.state==='recording')return;closeSheet();sheet=E('div',{className:'nc-sheet nc-short',role:'dialog',ariaLabel:name},E('div',{className:'nc-head'},E('span',{},name),btn('nc-pill','Close',closeSheet,'✕')),...kids);root.append(sheet)};
  const add=(text,size,color,glow)=>{if(target){target(text,size,color,glow);return closeSheet()}items.push({text,size,color,glow,x:W/2,y:H*.4+items.length%5*70});closeSheet()};
  function textTool(){
    const box=E('input',{type:'text',placeholder:'Type something',ariaLabel:'Your text',maxLength:60});let color='#ffffff',glow=false;
    const dots=E('div',{className:'nc-chips'},...['#ffffff','#ff2fb3','#7b2ff7','#00e5ff','#ffe600','#000000'].map(c=>{const b=btn('nc-dot','Colour '+c,()=>{color=c;[...dots.children].forEach(x=>x.classList.toggle('on',x===b))});b.style.setProperty('background',c,'important');return b}));
    const neon=btn('nc-pill','Glow text',()=>{glow=!glow;neon.classList.toggle('on',glow)},'Glow text');
    panel('Text',box,dots,neon,btn('nc-pill nc-go nc-wide','Put on screen',()=>box.value.trim()?add(box.value.trim(),64,color,glow):say('Type something first.'),'Put on screen'));
  }
  // Word stickers: typed by you, shown on the picture.
  const words_=(name,hint,start,color)=>{const box=E('input',{type:'text',placeholder:hint,ariaLabel:hint,maxLength:40});
    panel(name,box,btn('nc-pill nc-go nc-wide','Add sticker',()=>box.value.trim()?add(start+box.value.trim(),52,color,true):say('Type it first.'),'Add sticker'))};
  const countTool=()=>{const box=E('input',{type:'text',placeholder:'Counting down to what',ariaLabel:'Counting down to what',maxLength:30}),day=E('input',{type:'date',ariaLabel:'Countdown date'});
    panel('Countdown',box,day,btn('nc-pill nc-go nc-wide','Add sticker',()=>{const n=day.value?Math.ceil((new Date(day.value+'T00:00')-new Date())/864e5):-1;if(!box.value.trim()||n<0)return say('Type a name and pick a day that is not past.');add('⏳ '+box.value.trim()+' · '+(n===0?'today':n+(n===1?' day':' days')),52,'#ffe600',true)},'Add sticker'))};
  const stickerTool=()=>panel('Stickers',E('div',{className:'nc-grid'},
    ...[['📍 Location',()=>words_('Location','Name the place','📍 ','#ffffff')],['@ Mention',mentionTool],['# Hashtag',()=>words_('Hashtag','Type the tag','#','#00e5ff')],
      ['♪ Music',()=>words_('Music','Song and artist name','♪ ','#ff2fb3')],['🕐 Time',()=>add(new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),72,'#ffffff',true)],['🎁 Gift',()=>add('🎁',120,'#fff',false)],['⏳ Countdown',countTool]]
      .map(([n,f])=>btn('nc-pill',n.slice(n.indexOf(' ')+1)+' sticker',f,n))),E('div',{className:'nc-grid'},...['🔥','💜','✨','🏆','🎵','📸','💯','🫶','⭐','🌙','💎','🚀','❤️','😂','👀','🎤'].map(x=>btn('nc-sticker','Sticker '+x,()=>add(x,120,'#fff',false),x))),E('p',{},'Drag to move. Two fingers to resize. To delete: on a photo, double tap. On the camera, drop it on the top.'));
  const createTool=()=>panel('Create',E('div',{className:'nc-grid'},...[['#7b2ff7','#ff2fb3'],['#0d0221','#7b2ff7'],['#ff2fb3','#ff8a00'],['#001a33','#00e5ff'],['#000000','#000000']].map((c,i)=>{const b=btn('nc-swatch','Background '+(i+1),()=>{bg=c;closeSheet()});b.style.setProperty('background','linear-gradient(135deg,'+c[0]+','+c[1]+')','important');return b})),
    btn('nc-pill nc-wide','Use camera',()=>{bg=null;closeSheet()},'Use camera'),btn('nc-pill nc-wide','Add text',textTool,'Add text'));
  const layoutTool=()=>panel('Layout',E('div',{className:'nc-grid'},...[2,3,4,6].map(n=>btn('nc-pill',n+' photos',()=>{cells=n;shots=[];mode='NORMAL';[...modes.children].forEach(x=>x.classList.toggle('on',x.ariaLabel==='Normal'));closeSheet();say('Layout: take photo 1 of '+n+'.')},n+' photos'))),
    btn('nc-pill nc-wide','Layout off',()=>{cells=0;shots=[];closeSheet()},'Layout off'));
  async function draftTool(){
    let all;try{all=await store('readonly',o=>o.getAll())}catch{return say('Drafts are not available in this browser.')}
    panel('Drafts',...(all.length?all.reverse().map((d,i)=>E('div',{style:'display:flex;gap:8px;margin:8px 0'},btn('nc-pill nc-wide','Open draft '+(i+1),()=>{closeSheet();review(d.file,d.id)},(d.file.type.startsWith('video/')?'Video':'Photo')+' · '+new Date(d.at).toLocaleString()),btn('nc-pill','Delete draft '+(i+1),async()=>{await store('readwrite',o=>o.delete(d.id));draftTool()},'Delete'))):[E('p',{},'No drafts yet. Take a photo or video, then tap Save draft.')]));
  }
  const toolsSheet=()=>panel('Tools',E('div',{className:'nc-grid'},...[['Text',textTool],['Stickers',stickerTool],['Create',createTool],['Layout',layoutTool],['Drafts',draftTool],['Mention',mentionTool]].map(([n,f])=>btn('nc-pill',n,f,n))));

  // Rail.
  const dark=()=>{const c=small.getContext('2d');c.drawImage(view,0,0,45,80);const d=c.getImageData(0,0,45,80).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return n/(d.length/4*3)<60};
  const torch=async(on=flash==='On')=>{const t=stream?.getVideoTracks()[0];if(t?.getCapabilities?.().torch)await t.applyConstraints({advanced:[{torch:on}]}).catch(()=>{})};
  const rail=(icon,label,f)=>{const b=btn('',label,()=>f(b),svg(I[icon]),E('span',{},label));return b};
  const side=E('div',{className:'nc-rail'},
    rail('bolt','Flash',b=>{flash={Off:'On',On:'Auto',Auto:'Off'}[flash];b.classList.toggle('on',flash!=='Off');b.lastChild.textContent=flash==='Off'?'Flash':'Flash '+flash;torch()}),
    rail('clock','Timer',b=>{wait_=wait_===0?3:wait_===3?10:0;b.classList.toggle('on',!!wait_);b.lastChild.textContent=wait_?wait_+'s':'Timer'}),
    rail('wand','Effects',()=>{fx.hidden=!fx.hidden}),
    rail('gauge','Speed',()=>say('Speed is not built yet.')),
    rail('face','Beauty',b=>{beauty=!beauty;b.classList.toggle('on',beauty)}),
    rail('pic','More',toolsSheet));

  // Photo, video and what to do with them.
  const lit=()=>flash==='On'||flash==='Auto'&&dark();
  const light=()=>{if(!lit())return()=>{};const w=E('div',{style:'position:absolute;inset:0;background:#fff;z-index:2'});root.append(w);return()=>w.remove()};
  async function photo(){
    const use=lit(),off=light();if(use){await torch(true);await wait(350)}
    if(cells){const c=E('canvas',{width:W,height:H});c.getContext('2d').drawImage(view,0,0);shots.push(c);off();torch();
      if(shots.length<cells)return say('Photo '+(shots.length+1)+' of '+cells+'.');
      const cols=cells<4?1:2,rows=Math.ceil(cells/cols),out=E('canvas',{width:W,height:H}),o=out.getContext('2d'),cw=W/cols,ch=H/rows;
      shots.forEach((p,i)=>{const k=Math.max(cw/W,ch/H),sw=cw/k,sh=ch/k;o.drawImage(p,(W-sw)/2,(H-sh)/2,sw,sh,(i%cols)*cw,(i/cols|0)*ch,cw,ch)});shots=[];
      const b=await new Promise(r=>out.toBlob(r,'image/jpeg',.92));return review(new File([b],'mg-layout.jpg',{type:'image/jpeg'}))}
    const blob=await new Promise(r=>view.toBlob(r,'image/jpeg',.92));off();torch();
    if(blob)review(new File([blob],'mg-photo.jpg',{type:'image/jpeg'}));
  }
  let finishing=false,recordingRequest=0;
  function startRecording(gesture){
    record(gesture).catch(error=>{
      if(!dead){stop();say(error.message||'Recording could not start.')}
    });
  }
  async function record(gesture){
    const type=VT();if(!type||!view.captureStream)return say('This browser cannot record video. Photo still works.');
    if(opening||finishing||!stream||dead||rec?.state==='recording')return;
    const request=++recordingRequest;
    window.mgStopSound?.();closeSheet();stopSong();
    if(!stream.getAudioTracks().length){
      audioCtx();
      opening=true;
      try{await micBack()}finally{opening=false}
    }
    if(dead||document.hidden||request!==recordingRequest||(gesture&&press!==gesture))return;
    const out=view.captureStream(30),mic=stream.getAudioTracks();
    if(mic.length||song.buf){const ctx=audioCtx(),dest=ctx.createMediaStreamDestination();
      if(mic.length){const gain=ctx.createGain();gain.gain.value=song.voice;ctx.createMediaStreamSource(new MediaStream(mic)).connect(gain);gain.connect(dest)}
      if(song.buf)playSong(dest);
      dest.stream.getAudioTracks().forEach(t=>out.addTrack(t))}
    chunks=[];rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:4e6});
    rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    rec.onstop=()=>{finishing=false;const t=type.split(';')[0];review(new File(chunks,'mg-video.'+(t==='video/mp4'?'mp4':'webm'),{type:t}))};
    rec.start();shutter.classList.add('on');let s=0;time.textContent='0:00';
    timer=setInterval(()=>{s++;time.textContent='0:'+String(s).padStart(2,'0');if(s>=MAX)stop()},1000);
  }
  // Boomerang: about two seconds, played forward and back.
  async function boomerang(){
    const type=VT();if(!type||!view.captureStream)return say('This browser cannot make a boomerang.');
    busyBoom=true;shutter.classList.add('on');
    try{const frames=[];for(let i=0;i<24&&!dead;i++){const c=E('canvas',{width:540,height:960});c.getContext('2d').drawImage(view,0,0,540,960);frames.push(c);await wait(80)}
      time.textContent='Making boomerang…';
      const out=E('canvas',{width:540,height:960,style:'position:absolute;width:2px;height:2px;opacity:.01;left:0;bottom:0'}),o=out.getContext('2d');root.append(out);o.drawImage(frames[0],0,0);
      const r=new MediaRecorder(out.captureStream(30),{mimeType:type,videoBitsPerSecond:4e6}),parts=[];r.ondataavailable=e=>parts.push(e.data);const done=new Promise(x=>r.onstop=x);r.start();
      const order=[...frames,...frames.slice(1,-1).reverse()];for(const f of [...order,...order]){o.drawImage(f,0,0);await wait(60)}
      r.stop();await done;out.remove();const t=type.split(';')[0];review(new File(parts,'mg-boomerang.'+(t==='video/mp4'?'mp4':'webm'),{type:t}));
    }finally{busyBoom=false;shutter.classList.remove('on');time.textContent=''}
  }
  function stop(){
    ++recordingRequest;
    clearInterval(timer);time.textContent='';shutter.classList.remove('on');stopSong();
    if(rec?.state==='recording'){finishing=true;rec.stop()}
  }
  function countdown(then){
    if(!wait_)return then();let n=wait_;big.textContent=n;
    counting=setInterval(()=>{if(--n)return big.textContent=n;clearInterval(counting);counting=0;big.textContent='';then()},1000);
  }
  function review(file,draftId,from){
    if(dead)return;const src=URL.createObjectURL(file);
    closeSheet();quiet();target=null;const edit=editor(file,src);
    let busy=false,final=file;
    const send=async story=>{if(busy)return;busy=true;say('Posting…');
      try{const path=await uploadMedia(final);const r=await(story?db.from('stories').insert({path}):db.from('posts').insert({image:path,caption:cap.value.trim()}));
        if(r.error){await db.storage.from('photos').remove([path]);throw r.error}if(draftId)await store('readwrite',o=>o.delete(draftId)).catch(()=>{});leave();shut();say(story?'Story shared for 24 hours.':'Posted.');await home()}
      catch(x){busy=false;say(x.message)}};
    const cap=E('input',{placeholder:'Caption for your post',maxLength:500,ariaLabel:'Caption'});
    const keep=async()=>{try{draftId=await store('readwrite',o=>o.put(draftId?{id:draftId,file:final,at:Date.now()}:{file:final,at:Date.now()}));say('Draft saved on this phone.')}catch{say('The draft could not be saved.')}};
    const leave=()=>{closeSheet();edit.close();URL.revokeObjectURL(src);panel.remove()},quit=()=>{leave();if(from){shut();from.back()}};
    const toShare=on=>{edit.rail.hidden=edit.strip.hidden=next.hidden=top.hidden=on;share.hidden=!on;edit.node.style.pointerEvents=on?'none':''};
    const next=btn('nc-pill nc-go nc-wide','Next',async()=>{if(busy)return;busy=true;closeSheet();edit.pause();next.disabled=true;
      const work=edit.result(); // starts inside the tap, so iPhone lets the video play
      if(edit.moving()&&edit.changed()){next.textContent='Saving your edits… keep MG open'}
      try{final=await work;toShare(true)}catch(x){say(x.message||'Your edits could not be saved.')}
      next.textContent='Next';next.disabled=false;busy=false;edit.play()},'Next');
    const top=btn('nc-x nc-leave','Discard and retake',quit,svg(I.x));
    const share=E('div',{className:'nc-share',hidden:true},cap,btn('nc-pill nc-wide','Save draft',keep,'Save draft'),
      E('div',{style:'display:flex;gap:8px'},btn('nc-pill nc-go nc-wide','Add to story',()=>send(true),'Add to story'),btn('nc-pill nc-go nc-wide','Post',()=>send(false),'Post')),
      E('div',{style:'display:flex;gap:8px'},btn('nc-pill nc-wide','Retake',quit,from?'Back to post':'Retake'),
        btn('nc-pill nc-wide','Save to phone',()=>{const u=URL.createObjectURL(final),a=E('a',{href:u,download:final.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'Save to phone')),
      btn('nc-pill nc-wide','Back to edit',()=>{if(!busy)toShare(false)},'Back to edit'));
    const panel=E('div',{className:'nc-done'},edit.node,edit.strip,next,share,top);
    root.append(panel);edit.play();if(from){cap.value=from.caption||'';edit.wake()}
  }

  function toggleShutter(){
    if(!video.videoWidth&&!bg)return say('The camera is not ready.');
    if(counting||busyBoom||finishing)return;
    if(rec?.state==='recording'||opening)return stop();
    countdown(mode==='VIDEO'?()=>startRecording():mode==='BOOMERANG'?boomerang:photo);
  }
  const shutter=btn('nc-rec','Record',null);
  for(const target of [view,shutter]){
    target.addEventListener('pointerdown',cameraPointerDown);
    target.addEventListener('pointermove',cameraPointerMove);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,cameraPointerEnd);
    target.addEventListener('contextmenu',e=>e.preventDefault());
  }
  // Keyboard activation is independent of the pointer gesture.
  shutter.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    e.preventDefault();
    if(!e.repeat&&!pointers.size)toggleShutter();
  });
  document.addEventListener('visibilitychange',cameraVisibility);
  const modes=E('div',{className:'nc-modes'},...['Story','Normal','Video','Boomerang','Live'].map(name=>{const b=btn(name==='Video'?'on':'',name,async()=>{
    if(rec?.state==='recording')return;
    if(name==='Live'){shut();await profile(me.id);await wait(400);const live=[...app.querySelectorAll('.hi button')].find(x=>x.textContent.includes('Live'));return live?live.click():say('Live is on your profile.')}
    mode=name.toUpperCase();if(mode!=='NORMAL'){cells=0;shots=[]}[...modes.children].forEach(x=>x.classList.toggle('on',x===b))},name);return b}));
  const gallery=E('input',{type:'file',accept:'image/*,video/mp4,video/webm,video/quicktime',hidden:true,ariaLabel:'Gallery file'});
  gallery.onchange=()=>{const f=gallery.files[0];if(f)review(f);gallery.value=''};

  root.append(view,bin,shown,zoomPill,
    E('div',{className:'nc-top'},E('img',{src:'mg-mark.png',alt:'MG'}),btn('nc-x','Close camera',()=>{shut();home()},svg(I.x)),btn('nc-add','Add sound',soundSheet,svg(I.note),addLabel),
      btn('nc-flip','Flip camera',()=>{if(press||opening||finishing||rec?.state==='recording')return;facing=facing==='user'?'environment':'user';start()},svg(I.flip))),
    side,time,big,
    E('div',{className:'nc-low'},fx,E('div',{className:'nc-mid'},btn('nc-gal','Gallery',()=>gallery.click(),svg(I.pic)),shutter,btn('nc-wand','Show effects',()=>{fx.hidden=!fx.hidden},svg(I.wand))),modes),gallery);
  show(mark);watch.observe(app,{childList:true});document.body.append(root);draw();
  if(window.mgCamSong){const f=window.mgCamSong;window.mgCamSong=null;load(f)}
  if(window.mgCamSheet){window.mgCamSheet=false;soundSheet()}
  // MG Alive from the Create post page: straight to the editor with that photo, so the camera stays off.
  if(window.mgAlivePhoto){const a=window.mgAlivePhoto;window.mgAlivePhoto=null;return review(a.file,undefined,a)}
  await start();
}
camera=open;
// One way into the music catalog, used by the camera's Add sound and the Reel menu's Add music.
window.openMusicPicker=()=>{window.mgCamSheet=true;return camera()};
})();
