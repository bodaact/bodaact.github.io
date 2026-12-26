// Chrissy's quick-start skills. Add-only. Nothing is sent until the person taps Send.
(()=>{
const SKILLS=[['🎚️ Producer','Producer: here is my song idea: '],['✍️ Songwriter','Songwriter: help me with a hook about '],['🎬 Director','Director: plan three video cuts for a song about '],['💬 Captions','Captions: write three for a post about '],['🪪 Profile','Profile: help me describe what I create. I make '],['🚀 Release','Release: I want to put out a song called ']];
const base=chrissy;
chrissy=async function(start){
  await base();
  const input=app.querySelector('input[placeholder="Message Chrissy"]');if(!input)return;
  const fill=t=>{input.value=t.slice(0,1500);input.focus()};
  input.before(E('div',{className:'row'},...SKILLS.map(([name,text])=>B(name,()=>fill(text)))));
  if(typeof start==='string')fill(start);
};
window.mgAskChrissy=t=>chrissy(t).catch(e=>say(e.message));
})();
