const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const out=fs.mkdtempSync(path.join(os.tmpdir(),'agri-ops-'));
(async()=>{try{
 for(const date of ['2026-12-28','2026-12-29','2026-12-30','2026-12-31']){
  execFileSync(process.execPath,['scripts/generate-simulation.cjs',date,out]);execFileSync(process.execPath,['scripts/generate-operations.cjs',date,out]);
  const a=JSON.parse(fs.readFileSync(path.join(out,'operations-'+date+'.json'))),t=JSON.parse(fs.readFileSync(path.join(out,'simulation-'+date+'.json'))),s=JSON.parse(fs.readFileSync(path.join(out,'operations-snapshot.json')));
  assert.equal(a.source,'SIMULATED');assert.equal(a.scenario,t.scenario);assert.equal(a.tenant.id,'demo-eakao');assert(a.journal.every(j=>a.plots.some(p=>p.id===j.plotId)));assert(a.tasks.every(j=>j.entryId===null||a.journal.some(e=>e.id===j.entryId)));
  assert.equal(a.finance.income,a.journal.reduce((n,j)=>n+Math.max(0,j.amountVnd),0));assert.equal(a.finance.expense,a.journal.reduce((n,j)=>n+Math.max(0,-j.amountVnd),0));assert.equal(a.journal.some(x=>x.activity==='water'),t.events.some(x=>x.kind==='pump_stop'));assert(Buffer.byteLength(JSON.stringify(s))+Buffer.byteLength(fs.readFileSync(path.join(out,'snapshot.json')))<7500);
  execFileSync(process.execPath,['scripts/generate-operations.cjs',date,out]);assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out,'operations-snapshot.json'))),s);
 }
 // Use a completed date to validate all rows and test same-day time gates with fixed clock.
 const date='2026-12-30';execFileSync(process.execPath,['scripts/generate-simulation.cjs',date,out]);execFileSync(process.execPath,['scripts/generate-operations.cjs',date,out]);
 const s=JSON.parse(fs.readFileSync(path.join(out,'operations-snapshot.json'))),code=fs.readFileSync('pages/api/operations.js','utf8');
 const {default:handler}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));process.env.AGRI_SIMULATION_CONFIG='https://global-config.vercel.com/test?token=mock';
 const originalNow=Date.now;Date.now=()=>Date.parse(date+'T07:00:00+07:00');
 global.fetch=async (url,opt)=>{assert.equal(String(url),'https://global-config.vercel.com/test/item/daily_operations');assert.equal(opt.headers.Authorization,'Bearer mock');return {ok:true,json:async()=>s}};
 const response=()=>({setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}});
 let r=response();await handler({method:'GET'},r);assert.equal(r.code,200);assert(r.body.journal.every(j=>j.minute<=420));assert.equal(r.body.finance.expense,0);assert.equal(r.body.finance.income,0);assert.equal(r.body.inspections.length,0);assert.equal(r.body.tasks.find(t=>t.code==='labor').done,false);
 Date.now=()=>Date.parse(date+'T18:00:00+07:00');r=response();await handler({method:'GET'},r);assert.equal(r.body.finance.income,760000);assert.equal(r.body.finance.expense,150000);assert.equal(r.body.finance.net,610000);assert.equal(r.body.inspections.length,1);
 r=response();await handler({method:'POST'},r);assert.equal(r.code,405);
 Date.now=originalNow;console.log('PASS operations deterministic, plot and journal FKs, finance reconciliation, scenario consistency, time-gating, compact projection and read-only API');
 }finally{fs.rmSync(out,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
