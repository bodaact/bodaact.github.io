// Google, Apple and phone sign-in. A button appears only when that method is switched on in Supabase.
(()=>{
const base=auth;
auth=function(){
  base();
  const age=app.querySelector('input[type=checkbox]'),box=E('div',{});app.append(box);
  const agreed=()=>{if(!age.checked)throw Error('Please confirm the age box first.')};
  fetch(db.supabaseUrl+'/auth/v1/settings',{headers:{apikey:db.supabaseKey}}).then(r=>r.json()).then(({external:x={}})=>{
    const oauth=(p,label)=>B(label,async()=>{agreed();ok(await db.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin}}))},'wide');
    if(x.google)box.append(E('div',{className:'row'},oauth('google','Continue with Google')));
    if(x.apple)box.append(E('div',{className:'row'},oauth('apple','Continue with Apple')));
    if(x.phone){const num=field('Phone, like +1 212 555 0100','tel'),code=field('6-digit code'),tel=()=>num.value.replace(/[^\d+]/g,'');code.hidden=true;
      const go=B('Text me a code',async()=>{agreed();if(!/^\+\d{8,15}$/.test(tel()))throw Error('Start with + and your country code.');ok(await db.auth.signInWithOtp({phone:tel()}));code.hidden=check.hidden=false;say('Code sent.')},'wide');
      const check=B('Sign in with code',async()=>{ok(await db.auth.verifyOtp({phone:tel(),token:code.value.trim(),type:'sms'}))},'p');check.hidden=true;
      box.append(num,E('div',{className:'row'},go),code,check)}
    if(!x.google||!x.apple||!x.phone)box.append(E('p',{className:'note'},'Not switched on yet: '+[['google','Google'],['apple','Apple'],['phone','phone number']].filter(([k])=>!x[k]).map(v=>v[1]).join(', ')+'. Email sign-up works now.'))
  }).catch(()=>{});
};
})();
