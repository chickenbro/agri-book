/* Build completed synthetic history from deterministic archived daily records.
 * Usage: node scripts/generate-history.cjs YYYY-MM-DD YYYY-MM-DD outputDir */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const [start,end,out]=process.argv.slice(2);if(!start||!end||!out||start>end)throw Error('start end output required');
fs.mkdirSync(out,{recursive:true});const archive=path.join(out,'archives');fs.mkdirSync(archive,{recursive:true});
const days=[],stats={days:0,readings:0,journal:0,tasks:0,inspections:0,nutrients:0,audit:0,income:0,expense:0};
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
if(end>=today)throw Error('completed dates only');
for(let t=Date.parse(start+'T00:00:00Z');t<=Date.parse(end+'T00:00:00Z');t+=86400000){
 const d=new Date(t).toISOString().slice(0,10);
 execFileSync(process.execPath,[path.join(__dirname,'generate-simulation.cjs'),d,archive]);
 execFileSync(process.execPath,[path.join(__dirname,'generate-operations.cjs'),d,archive,'--rich']);
 const a=JSON.parse(fs.readFileSync(path.join(archive,'operations-'+d+'.json')));
 const s=JSON.parse(fs.readFileSync(path.join(archive,'snapshot.json')));
 const o=JSON.parse(fs.readFileSync(path.join(archive,'operations-snapshot.json')));
 const tele=JSON.parse(fs.readFileSync(path.join(archive,'simulation-'+d+'.json')));
 if(a.scenario!==s.scenario||tele.readings.length!==384||a.journal.some(x=>!a.plots.some(p=>p.id===x.plotId))||a.tasks.some(x=>x.entryId&&!a.journal.some(j=>j.id===x.entryId)))throw Error('integrity '+d);
 const income=o.journal.reduce((n,x)=>n+Math.max(0,x[4]),0),expense=o.journal.reduce((n,x)=>n+Math.max(0,-x[4]),0);
 if(a.finance.income!==income||a.finance.expense!==expense)throw Error('finance '+d);
 days.push({date:d,scenario:o.scenario,telemetry:{slots:s.slots,events:s.events,devices:s.devices},operations:{plots:o.plots.map(([id,crop,area])=>({id,crop,area})),members:o.members.map(([id,role])=>({id,role})),journal:o.journal.map(([id,minute,plot,type,amount,code])=>({id,minute,plot,type,amount,code})),tasks:o.tasks.map(([id,plot,code,created,due,done,entryId])=>({id,plot,code,created,due,done:done!==null,entryId})),inspections:o.inspections.map(([id,minute,plot,symptom,status,entryId])=>({id,minute,plot,symptom,status,entryId})),nutrients:o.nutrients.map(([id,minute,plot,pH,ec])=>({id,minute,plot,pH,ec})),finance:{income,expense,net:income-expense,currency:'VND'}}});
 stats.days++;stats.readings+=tele.readings.length;for(const k of ['journal','tasks','inspections','nutrients'])stats[k]+=a[k].length;stats.audit+=a.auditEvents.length;stats.income+=income;stats.expense+=expense;
}
fs.unlinkSync(path.join(archive,'snapshot.json'));fs.unlinkSync(path.join(archive,'operations-snapshot.json'));
const history={schema:1,source:'SIMULATED',tenantId:'demo-eakao',start,end,stats,days};
fs.writeFileSync(path.join(out,'history.json'),JSON.stringify(history));
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({schema:1,source:'SIMULATED',start,end,stats,archiveFiles:stats.days*2,description:'Completed demo days; no real farm or customer data. Read-only history projection.'},null,2));
console.log(JSON.stringify(stats));
