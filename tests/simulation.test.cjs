const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'agri-sim-'));
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
try{
 const gen=()=>execFileSync(process.execPath,['scripts/generate-simulation.cjs',date,out]);
 gen();const s=JSON.parse(fs.readFileSync(path.join(out,'snapshot.json'))),a=JSON.parse(fs.readFileSync(path.join(out,'simulation-'+date+'.json')));
 assert.equal(a.readings.length,384);assert.equal(s.slots.length,96);assert.equal(s.source,'SIMULATED');assert(s.slots.every((x,i)=>x[0]===i*15&&x.length===11));assert(Buffer.byteLength(JSON.stringify(s))<7500);
 gen();assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out,'snapshot.json'))),s);
 (async()=>{const code=fs.readFileSync('pages/api/simulation.js','utf8');const {default:handler}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));process.env.AGRI_SIMULATION_CONFIG='https://global-config.vercel.com/test?token=mock';
 global.fetch=async (url,opt)=>{assert.equal(String(url),'https://global-config.vercel.com/test/item/daily_snapshot');assert.equal(opt.headers.Authorization,'Bearer mock');return {ok:true,json:async()=>s}};
 const response=()=>({headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(x){this.body=x;return this}});
 let r=response();await handler({method:'GET'},r);assert.equal(r.code,200);assert.equal(r.body.source,'SIMULATED');assert(!r.body.readings);const now=new Date(Date.now()+7*3600000);assert(r.body.slots.every(x=>x[0]<=now.getUTCHours()*60+now.getUTCMinutes()));
 r=response();await handler({method:'POST'},r);assert.equal(r.code,405);global.fetch=async()=>{throw Error()};r=response();await handler({method:'GET'},r);assert.equal(r.code,503);console.log('PASS simulation deterministic archive, API time gate, failure and read-only');
 })().catch(e=>{console.error(e);process.exitCode=1});
}finally{fs.rmSync(out,{recursive:true,force:true})}
