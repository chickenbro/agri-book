// Public read-only endpoint for synthetic demo data only.
// The private Drive archive is synchronized by an authorized scheduled job;
// this runtime reads its compact projection, never Google credentials/files.
export default async function handler(req,res){
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'METHOD_NOT_ALLOWED'})}
  res.setHeader('Cache-Control','no-store');
  try {
    const cfg=new URL(process.env.AGRI_SIMULATION_CONFIG||'');
    if(cfg.protocol!=='https:'||!['global-config.vercel.com','edge-config.vercel.com'].includes(cfg.hostname))throw new Error('configuration');
    const token=cfg.searchParams.get('token');if(!token)throw new Error('configuration');
    cfg.search='';cfg.pathname=cfg.pathname.replace(/\/$/,'')+'/item/daily_snapshot';
    const upstream=await fetch(cfg,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(7000)});
    if(!upstream.ok)throw new Error('snapshot unavailable');
    const s=await upstream.json();
    if(s.schema!==1||s.source!=='SIMULATED'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s.date)||!Array.isArray(s.slots)||s.slots.length!==96||!Array.isArray(s.events)||!Array.isArray(s.devices)||s.devices.length!==4)throw new Error('invalid snapshot');
    const now=new Date(Date.now()+7*3600000),today=now.toISOString().slice(0,10),minute=now.getUTCHours()*60+now.getUTCMinutes();
    if(s.date>today)throw new Error('future snapshot');
    const slots=s.slots.filter((x,i)=>Array.isArray(x)&&x.length===11&&x[0]===i*15&&x.every(v=>v===null||(typeof v==='number'&&Number.isFinite(v)))&&(s.date<today||x[0]<=minute));
    const events=s.events.filter(e=>e&&Number.isInteger(e.minute)&&e.minute>=0&&e.minute<1440&&(s.date<today||e.minute<=minute)).slice(0,30).map(e=>({minute:e.minute,kind:String(e.kind).slice(0,40),message:String(e.message).slice(0,150)}));
    if(!slots.length)throw new Error('no available readings');
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).json({schema:1,source:'SIMULATED',storage:'GOOGLE_DRIVE_ARCHIVE',date:s.date,stale:s.date!==today,scenario:['normal','dry','rain','offline'].includes(s.scenario)?s.scenario:'normal',slots,events,devices:s.devices.map((_,i)=>({id:'SIM-S'+(i+1),plot:i<2?'A':'B'}))});
  }catch{return res.status(503).json({error:'SIMULATION_UNAVAILABLE',source:'SIMULATED'})}
}
