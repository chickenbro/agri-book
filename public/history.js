/* A sanitized, immutable projection of completed synthetic archives in Drive. */
let demoHistory=null,demoHistoryError=false,demoHistoryPromise=null;
function demoHistoryLoad(force=false){
 if(demoHistoryPromise)return demoHistoryPromise;if(demoHistory&&!force)return Promise.resolve(demoHistory);
 demoHistoryPromise=fetch('/demo/history.json',{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(s=>{
  if(s.schema!==1||s.source!=='SIMULATED'||s.tenantId!=='demo-eakao'||!Array.isArray(s.days)||s.days.length>90||!s.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&Array.isArray(d.telemetry?.slots)&&d.telemetry.slots.length===96&&Array.isArray(d.operations?.journal)))throw Error();
  demoHistory=s;demoHistoryError=false;return s
 }).catch(()=>{demoHistoryError=true;return demoHistory}).finally(()=>{demoHistoryPromise=null;typeof opsMount==='function'&&opsMount();typeof simulationMount==='function'&&simulationMount()});
 return demoHistoryPromise;
}
function demoICTDate(){return new Date(Date.now()+7*3600000).toISOString().slice(0,10)}
function demoFromDate(days){const now=new Date(demoICTDate()+'T00:00:00Z');now.setUTCDate(now.getUTCDate()-days+1);return now.toISOString().slice(0,10)}
function demoHistoryDays(days){return (demoHistory?.days||[]).filter(d=>d.date>=demoFromDate(days)&&d.date<demoICTDate())}
