// A simpler, more futuristic Create screen. Looks only: every button still does what it did.
(()=>{
const P='body:not(#_a#_b#_c#_d#_e#_f#_g) #app.mg-post';
document.head.append(E('style',{},`
${P}{flex-direction:row!important;flex-wrap:wrap;align-content:flex-start;column-gap:10px}
${P}>*{flex:0 0 100%;min-width:0;box-sizing:border-box}
${P}>:is(.mg-aud,.mg-pill){flex:0 0 auto;margin:2px 0 8px!important;padding:7px 14px!important;border-radius:999px!important;font-size:13px}
${P}>textarea{height:150px!important;margin:0!important;padding:18px!important;background:linear-gradient(#100a26,#100a26) padding-box,linear-gradient(135deg,#2E9DFF,#7B2FFF 55%,#FF2E9A) border-box!important;border:1.5px solid transparent!important;border-radius:24px!important;box-shadow:0 0 26px rgba(123,47,255,.35)!important;font-size:20px!important;font-weight:500}
${P}>.mg-capplus{margin:0}
${P}>.mg-capplus button{padding:7px 13px!important;font-size:13px;border-color:rgba(139,92,255,.35)!important;background:transparent!important}
${P}>:is(label.r8pick,.cr-cam){flex:1 1 0;width:auto!important;flex-direction:column;justify-content:center!important;gap:8px;margin:10px 0!important;padding:16px 8px!important;text-align:center!important;border-radius:22px!important;border:1px solid rgba(139,92,255,.45)!important;background:rgba(22,16,46,.8)!important}
${P}>:is(label.r8pick,.cr-cam)::after{content:none}
${P}>:is(label.r8pick,.cr-cam) small{display:none}
${P}>.mg-who{display:none!important}
${P}>.mg-list{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:dense;gap:6px;margin:0 0 8px;padding:0;border:0;background:none;align-items:start}
${P}>.mg-list>b{display:none}
${P}>.mg-list>.mg-panel{grid-column:1/-1}
${P}>.mg-list>button.mg-row{flex-direction:column;justify-content:flex-start;gap:6px;width:100%;min-height:0;margin:0;padding:10px 2px!important;border:0!important;border-radius:18px!important;text-align:center;font-size:11.5px;line-height:1.25}
${P}>.mg-list>button.mg-row::after{content:none}
${P}>.mg-list>button.mg-row>i{width:52px;height:52px;border-radius:18px;background:#16102E!important;border:1px solid rgba(139,92,255,.55);box-shadow:0 0 14px rgba(123,47,255,.3)}
${P}>.mg-list>button.mg-row small{display:none}
${P}>.mg-list>button.mg-row em{margin:0;max-width:100%;font-size:10px}
${P}>.mg-list>button.mg-row em:empty{display:none}
${P}>.mg-list>button.mg-soon{opacity:.45}
${P}>:is(.note,.cr-hint){display:none}
`));
})();
