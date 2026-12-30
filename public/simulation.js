/* Daily synthetic Drive archive projection, separate from local user data. */
let simulationData=null,simulationError=false,simulationFetching=false,simulationChecked=0,simSelected="today";
function simClock(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function simulationMount(){
 const admin=window.__AGRI_KIND==='admin',root=admin?document.querySelector('.admin-content'):document.querySelector('.client-content');
 const visible=admin?adminScreen==='fleet':tenantStore.active==='ea-kao'&&screen==='iot';
 if(!root||!visible)return;
 let box=root.querySelector('[data-simulation-panel]');if(!box){box=document.createElement('section');box.className='card sim-panel';box.setAttribute('data-simulation-panel','');const first=root.querySelector(admin?'.admin-heading':'.top');if(first)first.after(box);else root.prepend(box)}
 const lang=typeof locale!=='undefined'&&locale==='en',L=(vi,en)=>lang?en:vi;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const head='<div class="sim-header"><div><div class="sim-eyebrow">GOOGLE DRIVE · SIMULATED</div><h2>'+L('Lịch sử cảm biến','Sensor history')+'</h2><p>'+L('Kho lưu trữ riêng · 4 cảm biến ảo · không điều khiển thiết bị thật','Private archive · 4 virtual sensors · no real device commands')+'</p></div><button class="btn outline" type="button" data-sim-refresh>'+L('Làm mới','Refresh')+'</button></div>';
 const history=demoHistory?.days||[],historic=history.find(d=>d.date===simSelected);
 const selector='<div class="ops-range"><label>'+L('Ngày đo','Reading date')+' <select aria-label="'+L('Ngày đo','Reading date')+'" data-sim-date><option value="today" '+(simSelected==='today'?'selected':'')+'>'+L('Hôm nay','Today')+'</option>'+history.slice().reverse().map(d=>'<option value="'+esc(d.date)+'" '+(simSelected===d.date?'selected':'')+'>'+esc(d.date)+'</option>').join('')+'</select></label><small>'+history.length+' '+L('ngày lịch sử','historical days')+'</small></div>';
 const selected=historic?{date:historic.date,scenario:historic.scenario,...historic.telemetry,stale:false}:simulationData;
 if(!selected){box.innerHTML=head+selector+'<div class="sim-status">'+(simulationError?L('Chưa đồng bộ được. Vui lòng thử lại.','Snapshot unavailable. Try again.'):L('Đang tải bản ghi từ kho mô phỏng…','Loading simulation snapshot…'))+'</div>';return}
 const s=selected,v=s.slots.at(-1),scenario={normal:L('Bình thường','Normal'),dry:L('Khô hạn','Dry'),rain:L('Mưa','Rain'),offline:L('Mất kết nối','Offline')}[s.scenario]||s.scenario;
 const moist=v.slice(3,7).filter(x=>x!==null),average=moist.length?(moist.reduce((a,b)=>a+b,0)/moist.length).toFixed(1):'—';
 const metric=(label,val)=>'<div class="sim-metric"><small>'+label+'</small><strong>'+esc(val)+'</strong></div>';
 const recent=historic?s.slots.filter((_,i)=>i%4===3):s.slots.slice(-24);
 const bars=recent.map(x=>{const w=x.slice(3,7).filter(y=>y!==null),avg=w.length?w.reduce((a,b)=>a+b,0)/w.length:0;return '<span title="'+simClock(x[0])+' · '+avg.toFixed(1)+'%" style="height:'+Math.max(3,Math.min(100,avg))+'%"></span>'}).join('');
 const cards=s.devices.map((d,i)=>'<div class="sim-device"><div><b>'+esc(d.id)+'</b><small>'+L('Lô','Plot')+' '+esc(d.plot)+'</small></div><div><strong>'+esc(v[i+3]===null?'—':v[i+3]+'%')+'</strong><small class="'+(v[i+3]===null?'sim-warn':'sim-ok')+'">'+(v[i+3]===null?'Offline':'Online')+'</small></div></div>').join('');
 const events=s.events.slice(-4).reverse().map(e=>'<div class="sim-event"><b>'+simClock(e.minute)+'</b><span>'+esc(e.message)+'</span></div>').join('');
 box.innerHTML=head+selector+'<div class="sim-status'+(!historic&&(s.stale||simulationError)?' sim-warn':'')+'">'+(historic?L('Bản ghi lưu trữ','Archived sample'):s.stale||simulationError?L('Bản ghi cũ / mất kết nối','Stale snapshot / offline'):L('Đã đồng bộ bản demo','Demo snapshot synced'))+' · '+esc(s.date)+' '+simClock(v[0])+' ICT · '+esc(scenario)+'</div><div class="sim-metrics">'+metric(L('Nhiệt độ','Air temperature'),v[1]+'°C')+metric(L('Độ ẩm đất TB','Avg soil moisture'),average+'%')+metric(L('Thiết bị online','Devices online'),v[8]+'/4')+metric(L('Nước tưới','Irrigation'),v[10].toLocaleString()+' L')+'</div><div class="sim-detail"><div><div class="sim-chart-title"><b>'+(historic?L('Độ ẩm đất · 24 giờ','Soil moisture · 24 hours'):L('Độ ẩm đất · 6 giờ gần nhất','Soil moisture · last 6 hours'))+'</b><small>'+L('Trung bình 4 điểm đo','Mean of 4 locations')+'</small></div><div class="sim-chart" aria-label="'+L('Biểu đồ độ ẩm đất','Soil moisture chart')+'">'+bars+'</div><div class="sim-axis"><span>'+simClock(recent[0][0])+'</span><span>'+simClock(v[0])+'</span></div></div><div class="sim-devices">'+cards+'</div></div><div class="sim-events"><b>'+L('Sự kiện mô phỏng','Simulation events')+'</b>'+(events||'<p>'+L('Chưa có sự kiện trong ngày.','No events yet today.')+'</p>')+'</div>';
}
async function simulationRefresh(force=false){
 demoHistoryLoad(force);if(simulationFetching||(!force&&Date.now()-simulationChecked<300000))return;
 simulationFetching=true;simulationChecked=Date.now();
 try{const r=await fetch('/api/simulation',{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();const s=await r.json();if(s.source!=='SIMULATED'||!s.slots?.length)throw Error();simulationData=s;simulationError=false}catch{simulationError=true}finally{simulationFetching=false;simulationMount()}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-sim-refresh]'))simulationRefresh(true)});
document.addEventListener('change',e=>{if(e.target.matches('[data-sim-date]')){simSelected=e.target.value;simulationMount()}});
setInterval(()=>{if(document.querySelector('[data-simulation-panel]')&&!document.hidden)simulationRefresh()},300000);
