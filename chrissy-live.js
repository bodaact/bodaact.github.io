(()=>{const f=window.fetch.bind(window),K='chrissyLast';let mem=null,busy=false;
const load=()=>{try{return JSON.parse(sessionStorage.getItem(K))||mem}catch{return mem}};
const save=v=>{mem=v;try{v?sessionStorage.setItem(K,JSON.stringify(v)):sessionStorage.removeItem(K)}catch{}};
const out=(error,status)=>new Response(JSON.stringify({error}),{status});const soft="I'm having a moment, try me again in a bit.";
window.fetch=async(u,o)=>{if(u!=='/api/chrissy')return f(u,o);
if(busy)return out('Still sending.',409);busy=true;
try{const b=JSON.parse(o.body);let last=load();
if(last&&last.m===b.message){if(last.failed){if(!window.confirm('Trying again may use another of your messages. Continue?'))return out('Not sent again.',409);
  if(!last.keep)last.id=crypto.randomUUID();last.failed=false}}
else last={m:b.message,id:crypto.randomUUID()};
save(last);const fail=keep=>{save({...last,failed:true,keep});return out(soft,502)};
let r,d;try{r=await f(URL_+'/functions/v1/chrissy',{...o,body:JSON.stringify({...b,request_id:last.id}),headers:{...o.headers,apikey:KEY}});d=await r.clone().json()}catch{return fail(true)}
if(!r.ok&&!d.error)return fail(true);
if(d.reply&&d.saved===false)window.alert(d.reply);
if(r.status===502||r.status===409)save({...last,failed:true,keep:false});else save(null);
return r}finally{busy=false}}})();
