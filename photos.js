// Private photo storage: swap old public links for short-lived signed links (signed-in members only). Add-only.
(()=>{
const MARK='/storage/v1/object/public/photos/',cache=new Map();
function sign(key){let c=cache.get(key);if(c&&Date.now()-c.at<50*60e3)return c.p;
  const p=db.storage.from('photos').createSignedUrl(key,3600).then(r=>{if(r.error)throw r.error;return r.data.signedUrl});
  cache.set(key,{p,at:Date.now()});p.catch(()=>cache.delete(key));return p}
for(const proto of [HTMLImageElement.prototype,HTMLMediaElement.prototype]){
  const d=Object.getOwnPropertyDescriptor(proto,'src'),want=new WeakMap();
  Object.defineProperty(proto,'src',{configurable:true,enumerable:true,get(){return want.get(this)??d.get.call(this)},set(v){
    const s=String(v),i=s.indexOf(MARK);if(i<0){want.delete(this);return d.set.call(this,v)}
    want.set(this,s);const [path,hash]=s.slice(i+MARK.length).split('#');
    sign(decodeURIComponent(path.split('?')[0])).then(u=>{if(want.get(this)===s)d.set.call(this,u+(hash?'#'+hash:''))},()=>{if(want.get(this)===s)d.set.call(this,s)});
  }});
}
})();
