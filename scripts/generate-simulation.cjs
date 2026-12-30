/* Deterministic synthetic data only; timezone Asia/Ho_Chi_Minh (+07:00).
 * Usage: node scripts/generate-simulation.cjs YYYY-MM-DD [output-dir] */
const fs=require('node:fs'), path=require('node:path');
const date=process.argv[2]||new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T00:00:00+07:00')))throw new Error('Invalid date');
const out=process.argv[3]||'.';fs.mkdirSync(out,{recursive:true});
let seed=Number(date.replace(/-/g,''))>>>0;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const round=(n,d=1)=>Number(n.toFixed(d));
const scenarios=['dry','normal','rain','offline'];const scenario=scenarios[Number(date.slice(-2))%scenarios.length];
const devices=Array.from({length:4},(_,i)=>({id:'SIM-S'+(i+1),plot:i<2?'A':'B'}));
const slots=[],events=[],readings=[];let moisture=[33,31,35,32],waterLitres=0;
let pump=false,low=false,off=false;
const time=m=>date+'T'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+':00+07:00';
function evt(m,kind,message){events.push({id:date+'-'+m+'-'+kind,minute:m,kind,message})}
for(let m=0;m<1440;m+=15){
 const daylight=Math.max(0,Math.sin(Math.PI*(m-360)/720));
 const temp=round(20+10*daylight+(scenario==='dry'?2:0)+rand());
 const humidity=round(82-32*daylight+(scenario==='rain'?5:0)+rand()*3);
 const rain=scenario==='rain'&&m>=720&&m<810?round(1+rand()*2):0;
 const shouldPump=(scenario==='dry'||scenario==='normal')&&m>=420&&m<480;
 if(shouldPump!==pump){pump=shouldPump;evt(m,pump?'pump_start':'pump_stop',pump?'Bắt đầu chu kỳ tưới mô phỏng':'Hoàn thành chu kỳ tưới mô phỏng')}
 if(pump)waterLitres+=600;
 moisture=moisture.map(v=>round(Math.max(15,Math.min(65,v-(scenario==='dry'?.34:.13)*(.5+daylight)+(pump?3:0)+rain*.9+(rand()-.5)*.16))));
 const isLow=Math.min(...moisture)<28;
 if(isLow&&!low)evt(m,'low_moisture','Độ ẩm đất dưới ngưỡng mô phỏng 28%');
 low=isLow;
 const offline=scenario==='offline'&&m>=540&&m<600;
 if(offline!==off){off=offline;evt(m,offline?'offline':'online',offline?'SIM-S4 mất kết nối':'SIM-S4 khôi phục kết nối')}
 const online=offline?3:4;
 slots.push([m,temp,humidity,...moisture.map((v,i)=>i===3&&offline?null:v),rain,online,pump?1:0,waterLitres]);
 for(let i=0;i<4;i++)readings.push({timestamp:time(m),deviceId:devices[i].id,plot:devices[i].plot,online:i!==3||!offline,soilMoisture:i===3&&offline?null:moisture[i],airTemperature:temp,airHumidity:humidity,soilTemperature:i===3&&offline?null:round(temp-1.8),pH:m%30||i===3&&offline?null:round(5.8+i*.12+rand()*.2,2),ec:i===3&&offline||m%30?null:round(.65+rand()*.3,2),battery:round(90-i*3-m/1440),rain,light:round(daylight*60000,0),source:'SIMULATED'});
}
const snapshot={schema:1,source:'SIMULATED',date,timezone:'Asia/Ho_Chi_Minh',scenario,devices,columns:['minute','airTemperature','airHumidity','soilA1','soilA2','soilB1','soilB2','rain','online','pump','waterLitres'],slots,events};
const archive={...snapshot,readings,description:'Synthetic demo farm. No real device, farm location, or actuator data. Future slots are a planned simulation.'};
fs.writeFileSync(path.join(out,'simulation-'+date+'.json'),JSON.stringify(archive,null,2));
fs.writeFileSync(path.join(out,'snapshot.json'),JSON.stringify(snapshot));
console.log(JSON.stringify({date,scenario,readings:readings.length,slots:slots.length,events:events.length,snapshotBytes:Buffer.byteLength(JSON.stringify(snapshot))}));
