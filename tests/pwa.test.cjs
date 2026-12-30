const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
(async()=>{
const p=path.join(__dirname,'../public'),manifest=JSON.parse(fs.readFileSync(path.join(p,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.start_url,'/workspace');assert.equal(manifest.display,'standalone');assert.ok(manifest.icons.some(i=>i.sizes==='192x192'));assert.ok(manifest.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'));
for(const i of manifest.icons)assert.ok(fs.existsSync(path.join(p,i.src)));
const events={},stored=new Map(),cache={addAll:async urls=>{for(const url of urls){assert.ok(fs.existsSync(path.join(p,url.split('?')[0])));stored.set(url,{ok:true,body:url,clone(){return this}})}},match:async req=>stored.get(typeof req==='string'?req:new URL(req.url).pathname+new URL(req.url).search),put:async(key,value)=>stored.set(typeof key==='string'?key:new URL(key.url).pathname+new URL(key.url).search,value)};
const self={location:{origin:'https://demo.test'},addEventListener:(name,f)=>events[name]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches={open:async()=>cache,keys:async()=>['nongky-v2','other-app'],delete:async(k)=>{assert.equal(k,'nongky-v2')},match:cache.match};
const context=vm.createContext({self,caches,URL,Response,fetch:async()=>{throw Error('offline')}});
vm.runInContext(fs.readFileSync(path.join(p,'sw.js'),'utf8'),context);
let work;events.install({waitUntil:p=>work=p});await work;events.activate({waitUntil:p=>work=p});await work;
events.fetch({request:{method:'GET',url:'https://demo.test/',mode:'navigate'},respondWith:p=>work=p});assert.equal((await work).body,'/offline-shell.html');
events.fetch({request:{method:'GET',url:'https://demo.test/client-core.js?v=0.16.0',mode:'cors'},respondWith:p=>work=p});assert.equal((await work).body,'/client-core.js?v=0.16.0');
let intercepted=false;events.fetch({request:{method:'GET',url:'https://demo.test/api/private',mode:'cors'},respondWith:()=>intercepted=true});assert.equal(intercepted,false);
console.log('PASS: client manifest, icon files, shell precache, offline navigation, and API cache exclusion.');
})().catch(err=>{console.error(err);process.exit(1)});
