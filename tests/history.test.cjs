const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const s=JSON.parse(fs.readFileSync('public/demo/history.json'));assert.equal(s.source,'SIMULATED');assert.equal(s.tenantId,'demo-eakao');assert.equal(s.days.length,29);assert.equal(s.stats.readings,29*384);assert.equal(new Set(s.days.map(d=>d.date)).size,29);
const totals={journal:0,tasks:0,inspections:0,nutrients:0,income:0,expense:0};
for(const d of s.days){assert.equal(d.telemetry.slots.length,96);const o=d.operations;assert(o.journal.every(j=>o.plots.some(p=>p.id===j.plot)));assert(o.tasks.every(t=>!t.entryId||o.journal.some(j=>j.id===t.entryId)));for(const k of ['journal','tasks','inspections','nutrients'])totals[k]+=o[k].length;const income=o.journal.reduce((a,j)=>a+Math.max(0,j.amount),0),expense=o.journal.reduce((a,j)=>a+Math.max(0,-j.amount),0);assert.equal(o.finance.income,income);assert.equal(o.finance.expense,expense);totals.income+=income;totals.expense+=expense}
for(const k in totals)assert.equal(totals[k],s.stats[k]);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'agri-history-'));
try{for(let day=1;day<=31;day++){const date='2027-01-'+String(day).padStart(2,'0');execFileSync(process.execPath,['scripts/generate-simulation.cjs',date,temp]);execFileSync(process.execPath,['scripts/generate-operations.cjs',date,temp,'--rich']);const bytes=fs.statSync(path.join(temp,'operations-snapshot.json')).size+fs.statSync(path.join(temp,'snapshot.json')).size;assert(bytes<7500,'projection exceeds budget '+date+' '+bytes)}}
finally{fs.rmSync(temp,{recursive:true,force:true})}
console.log('PASS historical fixture counts, FKs, finance reconciliation and rich daily snapshot size across 31 days');
