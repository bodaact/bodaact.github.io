// Chrissy controls: report, memory, daily feedback, Founder panel. Add-only.
(()=>{
const base=chrissy;
window.mgMemory=memory;
chrissy=async function(start){
  window.mgMemBack=null;await base(start);
  const input=app.querySelector('input[placeholder="Message Chrissy"]');if(!input)return;
  if((await db.from('chrissy_consent').select().eq('user_id',me.id)).error)return; // database not set up: plain chat only
  const founder=(await db.rpc('chrissy_is_founder')).data===true;
  const c=ok(await db.from('chrissy_consent').select().eq('user_id',me.id)).data[0];
  if(c?.terms_version!=='terms-1')return welcome();
  input.addEventListener('input',()=>{if(input.value.length>=1500)say('Message limit reached (1500 characters). Anything longer is cut off.')});
  if(founder){const n=(await db.rpc('chrissy_founder',{p_action:'view',p_id:null})).data?.flags?.length;if(n)app.prepend(B(n+' flagged message(s) waiting for review',()=>panel(),'p'))}
  input.before(B("✦ Plus: Today's plan",energy,'p'));
  app.append(E('div',{className:'two'},B('Report last reply',report),B('Ask for review',async()=>say(ok(await db.rpc('chrissy_appeal')).data?'Review requested. The Founder aims to decide within 72 hours.':'Chrissy is not paused on your account.'))),
    E('div',{className:'two'},B('Daily feedback',feedback),founder?B('Founder panel',()=>panel()):null),
    E('div',{className:'two'},B('Helpful',()=>rate(true)),B('Not helpful',()=>rate(false))),
    E('div',{className:'two'},B('Download my data',download),B(c.disabled?'Turn Chrissy on':'Turn Chrissy off',async()=>{await setting({disabled:!c.disabled});await chrissy();say(c.disabled?'Chrissy is on.':'Chrissy is off.')})),
    E('p',{className:'note'},'Chrissy only sees your most recent messages. Chats are deleted after 30 days. Reported or safety-flagged messages can be read by the Founder and are kept up to 90 days after review. Chats are not used for training without your written consent.'));
};
const setting=async v=>ok(await db.from('chrissy_consent').upsert({user_id:me.id,...v}));
function welcome(){show(title('Before you chat',home),
  ...['This private test is for adults 18 and older. By continuing, you confirm you are at least 18 and agree to the following.','Crisis support: If you are in crisis, call or text 988 in the United States. If you are in immediate danger, call 911.','Safety review: If a message is reported or flagged for safety, the Founder may review it. Review is not monitored continuously and may not happen right away. Chrissy is not an emergency service.','AI disclosure: Chrissy is an AI, not a person. Her replies can be wrong or incomplete.','Chat storage: Your chats are kept for up to 30 days, then deleted automatically.','AI provider: Your messages are sent to Anthropic to create Chrissy\'s replies.','Safety records: Reported or safety-flagged messages may be reviewed by the Founder and kept up to 90 days after review, subject to legal requirements.','AI training: Your chats are not used to train AI models without your separate written consent.','Creative ownership: What you make with Chrissy\'s ideas is yours, as far as the law allows. Others may get similar ideas.','Text only: Chrissy cannot open links, read files or look at pictures or videos in this test.','Clear chat: Clear chat deletes your saved chat right away. It does not remove reported or safety-flagged records, or Anthropic\'s copy, which is normally deleted within 30 days (longer for policy or legal reasons).','Limit and feedback: You get 10 messages a day. Feedback and ratings you send are saved for the Founder to review.'].map(t=>E('p',{},t)),
  B('I am 18 or older and I agree',async()=>{await setting({terms_version:'terms-1',terms_at:new Date().toISOString()});await chrissy()},'p'))}
async function rate(up){
  const why=up?['helpful']:['wrong','off-tone','unsafe','boring'];
  const send=async r=>{const done=ok(await db.rpc('chrissy_rate',{p_up:up,p_reason:r})).data;await chrissy();say(done?'Thank you.':'Nothing to rate yet.')};
  if(up)return send('helpful');
  show(title('What was wrong?',()=>chrissy()),...why.map(r=>B(r,()=>send(r))));
}
async function download(){
  const all=async t=>ok(await db.from(t).select().eq('user_id',me.id)).data;
  const data={exported_at:new Date().toISOString(),chats:await all('chrissy_messages'),memory:await all('chrissy_memory'),feedback:await all('chrissy_feedback'),settings:await all('chrissy_consent')};
  const a=E('a',{href:URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),download:'chrissy-data.json'});document.body.append(a);a.click();a.remove();say('Your file is ready.');
}
function energy(){
  const pick={};const row=(label,key,options)=>{const buttons=options.map(([text,value])=>{const b=B(text,()=>{pick[key]=value;buttons.forEach(x=>{x.className=x===b?'p':'';x.ariaPressed=String(x===b)})});b.ariaPressed='false';return b});return E('div',{},E('p',{},label),E('div',{className:'row'},...buttons))};
  show(title("Today's plan",()=>chrissy()),E('p',{className:'note'},'MG Core Plus feature, free while we test. One plan a day, and it counts as 1 of your 10 messages. Your answers are used for this plan and not saved.'),
    row('Energy','energy',[1,2,3,4,5].map(n=>[String(n),n])),row('Time','minutes',[10,30,60].map(n=>[n+' min',n])),row('Camera ready?','camera',[['Yes',true],['No',false]]),
    B('Make my plan',async()=>{if(!pick.energy||!pick.minutes||pick.camera===undefined)return say('Tap one in each row.');
      say('Chrissy is thinking…');const s=(await db.auth.getSession()).data.session;
      const r=await fetch('/api/chrissy',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+s.access_token},body:JSON.stringify({message:`plan ${pick.energy} ${pick.minutes} ${pick.camera}`,plan:pick})});
      const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"I'm having a moment, try me again in a bit.");
      show(title("Today's plan",()=>chrissy()),E('div',{className:'bubble'},d.reply),E('p',{className:'note'},'Saved in your chat. Resting is always a fine choice.'))},'p'));
}
function report(){
  const send=async c=>{const done=ok(await db.rpc('chrissy_report_last',{p_category:c})).data;await chrissy();say(done?'Report received. The Founder aims to review it within 48 hours.':'Nothing to report right now.')};
  show(title('Report last reply',()=>chrissy()),...[['Unsafe','unsafe'],['Wrong','wrong'],['Offensive','offensive'],['Other','other']].map(([n,c])=>B(n,()=>send(c))));
}
async function alertFounder(){
  if(typeof db==='undefined'||!db||typeof me==='undefined'||!me)return;
  if((await db.rpc('chrissy_is_founder')).data!==true)return;
  const f=(await db.rpc('chrissy_founder',{p_action:'view',p_id:null})).data?.flags||[];
  let bar=document.getElementById('chrissyAlert');
  if(!f.length){bar?.remove();return}
  if(!bar){bar=B('',()=>panel(),'p');bar.id='chrissyAlert';bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:99';document.body.append(bar)}
  bar.textContent='Chrissy: '+f.length+' item(s) to review'+(f.some(x=>x.late)?', PAST DEADLINE':'');
}
window.mgChrissyAlert=()=>alertFounder().catch(()=>{});
setTimeout(window.mgChrissyAlert,3000);setInterval(window.mgChrissyAlert,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.mgChrissyAlert()});
async function memory(){
  const on=!!ok(await db.from('chrissy_consent').select().eq('user_id',me.id)).data[0]?.memory;
  const notes=ok(await db.from('chrissy_memory').select().order('id')).data;
  const add=field('Something Chrissy should remember');add.maxLength=300;
  show(title('Chrissy memory',()=>(window.mgMemBack||chrissy)()),E('p',{className:'note'},on?'Memory is ON. Chrissy uses only the notes you see here.':'Memory is OFF. Chrissy does not use any notes.'),
    B(on?'Turn memory off':'Turn memory on',async()=>{ok(await db.from('chrissy_consent').upsert({user_id:me.id,memory:!on,changed_at:new Date().toISOString()}));await memory()},'p'),
    ...notes.map(n=>{const i=E('input',{value:n.note,maxLength:300,ariaLabel:'Memory note'});return E('div',{className:'two'},i,B('Save',async()=>{ok(await db.from('chrissy_memory').update({note:i.value.trim()}).eq('id',n.id));say('Saved.')}),B('Delete',async()=>{ok(await db.from('chrissy_memory').delete().eq('id',n.id));await memory()}))}),
    notes.length<20?E('div',{className:'two'},add,B('Add',async()=>{if(!add.value.trim())return;ok(await db.from('chrissy_memory').insert({note:add.value.trim()}));await memory()})):null,
    B('Delete all memory',async()=>{if(!confirm('Delete every memory note?'))return;const left=ok(await db.rpc('chrissy_forget_memory')).data;await memory();say('Deleted. Notes remaining: '+left)}));
}
async function feedback(){
  const q=['Did Chrissy help you create today?','Did she sound like Chrissy?','What should she never say again?'].map(t=>{const i=field(t);i.maxLength=500;return i});
  show(title('Daily feedback',()=>chrissy()),...q.flatMap(i=>[E('p',{},i.placeholder),i]),
    B('Send feedback',async()=>{ok(await db.from('chrissy_feedback').upsert({user_id:me.id,day:new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),helped:q[0].value,sounded:q[1].value,never_say:q[2].value}));await chrissy();say('Thank you.')},'p'));
}
async function panel(action,id){
  const d=ok(await db.rpc('chrissy_founder',{p_action:action||'view',p_id:id||null})).data;
  const day=(name,r)=>E('p',{},`${name} (${r.day}): ${r.calls} calls, ${r.members} members, ${r.answered} replies, ${r.input_tokens} tokens in, ${r.output_tokens} out, model ${(r.models||[]).join(', ')||'-'}, $${r.usd_per_million_input} in / $${r.usd_per_million_output} out per million, total $${Number(r.total_usd).toFixed(4)} (held $${Number(r.held_usd).toFixed(4)}), left of cap $${Number(r.remaining_usd).toFixed(2)}`);
  show(title('Founder panel',()=>chrissy()),E('p',{},d.on?'Chrissy is ON.':'Chrissy is PAUSED.'),
    E('p',{},`Spend today $${Number(d.today.total_usd).toFixed(4)}. Total spent $${Number(d.today.spent_all_usd).toFixed(4)}. Messages used ${d.today.messages_all}. Cap remaining $${Number(d.today.remaining_usd).toFixed(2)}.`),
    B(d.on?'Pause Chrissy now':'Resume Chrissy',()=>panel(d.on?'pause':'resume'),'p'),...(d.testers||[]).map(t=>E('p',{className:'note'},`${t.name}: ${t.messages} messages, $${Number(t.cost_usd).toFixed(4)}`)),day('Today',d.today),day('Yesterday',d.yesterday),E('p',{className:'note'},d.today.formula||''),
    E('p',{},'Per active creator today: $'+Number(d.today.usd_per_active_creator||0).toFixed(4)+(d.today.alert_usd?'. COST ALERT: $'+d.today.alert_usd+' passed':'')),
    E('p',{},'Ratings, 7 days: '+(Object.entries(d.ratings||{}).map(([k,n])=>k+' '+n).join(', ')||'none')),
    E('p',{},'Flagged: '+d.flags.length),...d.flags.map(f=>E('div',{},E('p',{className:'note'},f.reason+', '+ago(f.at)+(f.late?', PAST DEADLINE':'')+(f.weeks_overdue?', OVERDUE '+f.weeks_overdue+' week(s)':'')),E('div',{className:'bubble'},f.excerpt),B('Mark reviewed',()=>panel('reviewed',f.id)))),
    E('p',{},'Feedback: '+d.feedback.length),...d.feedback.map(f=>E('div',{className:'bubble'},`${f.day} | Helped: ${f.helped||'-'} | Sounded right: ${f.sounded||'-'} | Never say: ${f.never||'-'}`)));
}
})();
