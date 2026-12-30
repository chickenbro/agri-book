// Daily synthetic operations only. No credentials or user records leave the server.
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'METHOD_NOT_ALLOWED'})}
 res.setHeader('Cache-Control','no-store');
 try {
  const cfg=new URL(process.env.AGRI_SIMULATION_CONFIG||'');
  if(cfg.protocol!=='https:'||!['global-config.vercel.com','edge-config.vercel.com'].includes(cfg.hostname))throw Error();
  const token=cfg.searchParams.get('token');if(!token)throw Error();
  cfg.search='';cfg.pathname=cfg.pathname.replace(/\/$/,'')+'/item/daily_operations';
  const upstream=await fetch(cfg,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(7000)});
  if(!upstream.ok)throw Error();
  const s=await upstream.json();
  const now=new Date(Date.now()+7*3600000),today=now.toISOString().slice(0,10),minute=now.getUTCHours()*60+now.getUTCMinutes();
  if(s.schema!==1||s.source!=='SIMULATED'||s.tenantId!=='demo-eakao'||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||s.date>today||!['normal','dry','rain','offline'].includes(s.scenario))throw Error();
  const time=m=>Number.isInteger(m)&&m>=0&&m<1440,elapsed=m=>time(m)&&(s.date<today||m<=minute),plot=p=>['A','B'].includes(p),id=x=>typeof x==='string'&&x.startsWith(s.date+'-')&&/^[0-9a-z-]{1,60}$/.test(x);
  const code=c=>['inspect','labor','review','water','rain','sale','prune','weed','fertilize','harvest','maintain','supply','transport','field-check'].includes(c);
  const rows=(key,n,validator)=>{if(!Array.isArray(s[key])||s[key].length>30||!s[key].every(x=>Array.isArray(x)&&x.length===n&&validator(x)))throw Error();return s[key]};
  const allJournal=rows('journal',6,x=>id(x[0])&&time(x[1])&&plot(x[2])&&['care','labor','water','sale','prune','fertilizer','harvest','other'].includes(x[3])&&Number.isSafeInteger(x[4])&&Math.abs(x[4])<=100000000&&code(x[5]));
  const journal=allJournal.filter(x=>elapsed(x[1])).map(([id,minute,plot,type,amount,code])=>({id,minute,plot,type,amount,code}));
  const fk=x=>x===null||allJournal.some(j=>j[0]===x);
  const tasks=rows('tasks',7,x=>id(x[0])&&plot(x[1])&&code(x[2])&&time(x[3])&&time(x[4])&&x[4]>=x[3]&&(x[5]===null||time(x[5])&&x[5]>=x[3])&&fk(x[6])).filter(x=>elapsed(x[3])).map(([id,plot,code,created,due,done,entryId])=>({id,plot,code,created,due,done:elapsed(done),entryId:elapsed(done)?entryId:null}));
  const inspections=rows('inspections',6,x=>id(x[0])&&time(x[1])&&plot(x[2])&&['yellow','spots','wilt','insect','root'].includes(x[3])&&x[4]==='review'&&fk(x[5])).filter(x=>elapsed(x[1])).map(([id,minute,plot,symptom,status,entryId])=>({id,minute,plot,symptom,status,entryId}));
  const nutrients=rows('nutrients',5,x=>id(x[0])&&time(x[1])&&plot(x[2])&&Number.isFinite(x[3])&&x[3]>=0&&x[3]<=14&&Number.isFinite(x[4])&&x[4]>=0&&x[4]<=20).filter(x=>elapsed(x[1])).map(([id,minute,plot,pH,ec])=>({id,minute,plot,pH,ec}));
  const income=journal.reduce((a,j)=>a+Math.max(0,j.amount),0),expense=journal.reduce((a,j)=>a+Math.max(0,-j.amount),0);
  const plots=rows('plots',3,x=>plot(x[0])&&['TR4','Robusta'].includes(x[1])&&Number.isFinite(x[2])&&x[2]>0&&x[2]<10).map(([id,crop,area])=>({id,crop,area}));
  const members=rows('members',2,x=>['M1','M2','M3'].includes(x[0])&&['owner','operator','viewer'].includes(x[1])).map(([id,role])=>({id,role}));
  res.setHeader('Cache-Control','public, max-age=60, s-maxage=120, stale-while-revalidate=60');
  return res.status(200).json({schema:1,source:'SIMULATED',storage:'GOOGLE_DRIVE_ARCHIVE',date:s.date,stale:s.date!==today,tenantId:s.tenantId,scenario:s.scenario,plots,members,journal,tasks,inspections,nutrients,finance:{income,expense,net:income-expense,currency:'VND'}});
 }catch{return res.status(503).json({error:'OPERATIONS_UNAVAILABLE',source:'SIMULATED'})}
}
