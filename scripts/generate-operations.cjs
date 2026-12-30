/* Generate related synthetic operations from the existing telemetry archive. */
const fs=require('node:fs'),path=require('node:path');
const date=process.argv[2],dir=process.argv[3]||'.';
if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))throw Error('date required');
const tele=JSON.parse(fs.readFileSync(path.join(dir,'simulation-'+date+'.json'),'utf8'));
if(tele.source!=='SIMULATED'||tele.date!==date||tele.slots.length!==96||tele.readings.length!==384)throw Error('invalid telemetry');
const tenantId='demo-eakao', id=(s)=>date+'-'+s;
const plots=[['A','TR4',0.7],['B','Robusta',0.8]], members=[['M1','owner'],['M2','operator'],['M3','viewer']];
const journal=[
 [id('inspect'),390,'A','care',0,'inspect'],
 [id('labor'),465,'B','labor',-150000,'labor'],
];
const tasks=[
 [id('task-inspect'),'A','inspect',360,390,390,id('inspect')],
 [id('task-labor'),'B','labor',360,465,465,id('labor')],
 [id('task-review'),'B','review',480,990,null,null],
];
const stop=tele.events.find(e=>e.kind==='pump_stop');
if(stop){journal.push([id('water'),stop.minute,'A','water',-18000,'water']);tasks.push([id('task-water'),'A','water',360,stop.minute,stop.minute,id('water')]);}
else if(tele.scenario==='rain'){journal.push([id('rain'),810,'B','care',0,'rain']);}
if(Number(date.slice(-2))%5===0){journal.push([id('sale'),930,'A','sale',760000,'sale']);}
const inspections=Number(date.slice(-2))%3===0?[[id('case'),450,'A','yellow','review',id('inspect')]]:[];
if(process.argv.includes('--rich')){
 const n=Number(date.slice(-2)),p=n%2?'A':'B';
 const activities=[['prune','prune',-85000],['weed','care',-90000],['fertilize','fertilizer',-280000],['harvest','harvest',-210000],['maintain','other',-75000],['supply','other',-120000]];
 const [code,type,amount]=activities[n%activities.length];
 journal.push([id(code),570,p,type,amount,code]);
 tasks.push([id('task-'+code),p,code,360,570,570,id(code)]);
 journal.push([id('field-check'),720,p,'care',0,'field-check']);
 tasks.push([id('task-field-check'),p,'field-check',420,720,720,id('field-check')]);
 if(n%3===1){journal.push([id('transport'),840,p,'other',-55000,'transport']);}
 if(n%4===2){journal.push([id('harvest-extra'),900,p,'harvest',-185000,'harvest']);}
 if(n%4===0&&n%5!==0){journal.push([id('sale-extra'),960,p,'sale',820000+n*17000,'sale']);}
 if(n%2===0&&!inspections.length){const symptoms=['spots','wilt','insect','root'];inspections.push([id('case'),450,p,symptoms[n%4],'review',id('inspect')]);}
}
const sample=tele.readings.find(r=>r.deviceId==='SIM-S1'&&r.timestamp.includes('T07:00:00')&&r.pH!==null&&r.ec!==null);
const nutrients=sample?[[id('sample'),420,'A',sample.pH,sample.ec]]:[];
if(process.argv.includes('--rich')){const b=tele.readings.find(r=>r.deviceId==='SIM-S3'&&r.timestamp.includes('T07:30:00')&&r.pH!==null&&r.ec!==null);if(b)nutrients.push([id('sample-b'),450,'B',b.pH,b.ec]);}
journal.sort((a,b)=>a[1]-b[1]);
const compact={schema:1,source:'SIMULATED',date,tenantId,scenario:tele.scenario,plots,members,journal,tasks,inspections,nutrients};
const dateTime=m=>m===null?null:date+'T'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':00+07:00';
const archive={schema:1,source:'SIMULATED',date,timezone:'Asia/Ho_Chi_Minh',tenant:{id:tenantId,displayName:'Demo Coffee Farm',areaHa:1.5},scenario:tele.scenario,
 plots:plots.map(([id,crop,areaHa])=>({tenantId,id,crop,areaHa})),members:members.map(([id,role])=>({tenantId,id,role})),
 devices:tele.devices.map(x=>({tenantId,...x})),
 journal:journal.map(([id,m,plotId,activity,amountVnd,code])=>({tenantId,id,at:dateTime(m),plotId,activity,amountVnd,code})),
 tasks:tasks.map(([id,plotId,code,c,d,f,entryId])=>({tenantId,id,plotId,code,createdAt:dateTime(c),dueAt:dateTime(d),doneAt:dateTime(f),entryId})),
 inspections:inspections.map(([id,m,plotId,symptom,status,entryId])=>({tenantId,id,at:dateTime(m),plotId,symptom,status,entryId,modelInference:false,photoStored:false})),
 nutrients:nutrients.map(([id,m,plotId,pH,ec])=>({tenantId,id,at:dateTime(m),plotId,pH,ec,unitEC:'mS/cm',sampleType:'simulated'})),
 finance:{currency:'VND',derivedFrom:'journal',income:journal.reduce((s,e)=>s+Math.max(0,e[4]),0),expense:journal.reduce((s,e)=>s+Math.max(0,-e[4]),0)},
 auditEvents:[...journal.map(e=>({id:'audit-'+e[0],at:dateTime(e[1]),category:'journal',recordId:e[0]})),...inspections.map(e=>({id:'audit-'+e[0],at:dateTime(e[1]),category:'inspection',recordId:e[0]})),...tele.events.map(e=>({id:'audit-'+e.id,at:dateTime(e.minute),category:'telemetry',recordId:e.id}))],
 description:'Synthetic planned day, not real farm data. Finance is a projection of journal amounts; inspections are triage metadata only.'};
fs.writeFileSync(path.join(dir,'operations-'+date+'.json'),JSON.stringify(archive,null,2));
fs.writeFileSync(path.join(dir,'operations-snapshot.json'),JSON.stringify(compact));
console.log(JSON.stringify({date,journal:journal.length,tasks:tasks.length,inspections:inspections.length,nutrients:nutrients.length,snapshotBytes:Buffer.byteLength(JSON.stringify(compact))}));
