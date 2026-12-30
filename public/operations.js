/* Read-only domain data from the Drive archive; never writes local tenant records. */
let opsData=null,opsError=false,opsFetching=false,opsChecked=0;
function opsLang(vi,en){return typeof locale!=='undefined'&&locale==='en'?en:vi}
function opsLabel(c){const m={inspect:['Kiểm tra tình trạng cây','Inspect crop condition'],labor:['Công chăm sóc lô','Plot maintenance labor'],review:['Kiểm tra lại triệu chứng','Review crop symptoms'],water:['Hoàn thành chu kỳ tưới','Irrigation completed'],rain:['Kiểm tra thoát nước sau mưa','Inspect drainage after rain'],sale:['Doanh thu bán nông sản mẫu','Sample crop sale']};return m[c]?opsLang(...m[c]):opsLang('Hoạt động','Activity')}
function opsEsc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function opsMoney(x){return Number(x).toLocaleString(locale==='en'?'en-US':'vi-VN')+' ₫'}
function opsPage(){const admin=window.__AGRI_KIND==='admin';return admin?(['tenants','members','audit'].includes(adminScreen)?adminScreen:''):(tenantStore.active==='ea-kao'&&['journal','farm','finance','diagnosis','tenants'].includes(screen)?screen:'')}
function opsRows(rows,heading){return '<div class="ops-rows">'+(heading?'<h3>'+heading+'</h3>':'')+(rows.length?rows.map(([first,second,right])=>'<div class="ops-row"><div><strong>'+opsEsc(first)+'</strong><small>'+opsEsc(second)+'</small></div><span>'+opsEsc(right)+'</span></div>').join(''):'<p class="muted">'+opsLang('Chưa có bản ghi đến thời điểm hiện tại.','No records yet at the current time.')+'</p>')+'</div>'}
function opsMount(){
 const admin=window.__AGRI_KIND==='admin',p=opsPage(),root=admin?document.querySelector('.admin-content'):document.querySelector('.client-content');if(!p||!root)return;
 let box=root.querySelector('[data-ops-panel]');if(!box){box=document.createElement('section');box.className='card ops-panel';box.dataset.opsPanel='';const first=root.querySelector(admin?'.admin-heading':'.top');if(first)first.after(box);else root.prepend(box)}
 const L=opsLang;
 const titles={journal:L('Nhật ký & công việc trong ngày','Daily journal & tasks'),farm:L('Lô canh tác & mẫu đất','Plots & soil samples'),finance:L('Thu chi trong ngày','Daily farm cashflow'),diagnosis:L('Phiếu kiểm tra cây trồng','Crop inspection records'),tenants:L('Hồ sơ nông hộ mẫu','Demo tenant profile'),members:L('Thành viên mẫu','Demo member roles'),audit:L('Nhật ký sự kiện đồng bộ','Synced audit activity')};
 const head='<div class="sim-header"><div><h2>'+titles[p]+'</h2><p>'+L('Dữ liệu mẫu từ Google Drive · chỉ đọc','Sample data from Google Drive · read-only')+'</p></div><button type="button" class="btn outline" data-ops-refresh>'+L('Làm mới','Refresh')+'</button></div>';
 if(!opsData){box.innerHTML=head+'<div class="sim-status">'+(opsError?L('Chưa đồng bộ được.','Data unavailable.'):L('Đang tải dữ liệu…','Loading data…'))+'</div>';return}
 const s=opsData,status='<div class="ops-status'+(opsError||s.stale?' sim-warn':'')+'">'+opsEsc(s.date)+' · '+(opsError||s.stale?L('Bản ghi cũ / mất kết nối','Stale / offline'):L('Đã đồng bộ','Synced'))+'</div>';
 const journal=s.journal.map(j=>[opsLabel(j.code),simClock(j.minute)+' · '+L('Lô','Plot')+' '+j.plot,j.amount?opsMoney(j.amount):L('Ghi nhận','Recorded')]);
 const tasks=s.tasks.map(t=>[opsLabel(t.code),L('Lô','Plot')+' '+t.plot+' · '+L('Hạn','Due')+' '+simClock(t.due),t.done?L('Hoàn thành','Done'):L('Chờ xử lý','Pending')]);
 const plots=s.plots.map(t=>[L('Lô','Plot')+' '+t.id,t.crop,t.area+' ha']);
 const diagnoses=s.inspections.map(d=>[L('Vàng lá · cần kiểm tra','Yellow leaves · review needed'),simClock(d.minute)+' · '+L('Lô','Plot')+' '+d.plot,L('Chưa chẩn đoán AI','No AI diagnosis')]);
 let body='';
 if(p==='journal')body=opsRows(journal,L('Nhật ký đã phát sinh','Recorded activities'))+opsRows(tasks,L('Công việc','Tasks'));
 else if(p==='farm')body=opsRows(plots,L('Lô mẫu','Demo plots'))+opsRows(s.nutrients.map(n=>[L('Mẫu đất lô','Soil sample plot')+' '+n.plot,simClock(n.minute),'pH '+n.pH+' · EC '+n.ec+' mS/cm']),L('Chỉ số đất mô phỏng','Synthetic soil sample'))+opsRows(tasks,L('Công việc','Tasks'));
 else if(p==='finance'){const metric=(label,val)=>'<div class="sim-metric"><small>'+label+'</small><strong>'+opsEsc(opsMoney(val))+'</strong></div>';body='<div class="ops-finance">'+metric(L('Thu','Income'),s.finance.income)+metric(L('Chi','Expense'),s.finance.expense)+metric(L('Chênh lệch','Net'),s.finance.net)+'</div>'+opsRows(journal.filter((_,i)=>s.journal[i].amount!==0),L('Phát sinh từ nhật ký trong ngày','Derived from today’s journal'))}
 else if(p==='diagnosis')body=opsRows(diagnoses)+ '<p class="muted">'+L('Chỉ lưu metadata triệu chứng; không lưu ảnh hoặc kết luận bệnh.','Symptom metadata only; no stored photo or disease inference.')+'</p>';
 else if(p==='tenants')body=opsRows([[L('Nông trại cà phê mẫu','Demo coffee farm'),s.tenantId,s.plots.reduce((a,t)=>a+t.area,0).toFixed(1)+' ha']])+opsRows(plots,L('Lô canh tác','Plots'));
 else if(p==='members')body=opsRows(s.members.map(m=>[m.id,L('Hồ sơ minh họa, không phải tài khoản','Illustrative profile, not an account'),({owner:L('Chủ hộ','Owner'),operator:L('Vận hành','Operator'),viewer:L('Chỉ xem','Viewer')})[m.role]]));
 else if(p==='audit')body=opsRows([...s.journal.map(j=>[opsLabel(j.code),simClock(j.minute)+' · '+j.id,'Journal']),...s.inspections.map(d=>[L('Tạo phiếu kiểm tra','Inspection created'),simClock(d.minute)+' · '+d.id,'Inspection'])]);
 box.innerHTML=head+status+body;
}
function opsNotifications(){
 if(!opsData||opsData.stale)return [];
 const admin=window.__AGRI_KIND==='admin';
 if(!admin&&tenantStore.active!=='ea-kao')return [];
 const s=opsData,at=m=>s.date+'T'+simClock(m)+':00+07:00';
 return admin?s.journal.map(j=>({id:'drive:'+j.id,kind:'activity',level:'info',title:opsLabel(j.code),body:opsLang('Nhật ký demo đã đồng bộ','Synced demo activity'),at:at(j.minute),route:'audit'})):
 [...s.tasks.filter(t=>!t.done).map(t=>({id:'drive:'+t.id,kind:'tasks',level:'info',title:opsLabel(t.code),body:opsLang('Công việc mẫu · Google Drive','Demo task · Google Drive'),at:at(t.created),route:'journal'})),...s.inspections.map(d=>({id:'drive:'+d.id,kind:'activity',level:'info',title:opsLang('Phiếu kiểm tra mẫu','Sample crop inspection'),body:opsLang('Chờ kiểm tra · không có kết luận AI','Review pending · no AI inference'),at:at(d.minute),route:'diagnosis'}))];
}
async function opsRefresh(force=false){
 if(opsFetching||(!force&&Date.now()-opsChecked<300000))return;opsFetching=true;opsChecked=Date.now();
 try{const r=await fetch('/api/operations',{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();const s=await r.json();if(s.source!=='SIMULATED'||!Array.isArray(s.journal))throw Error();opsData=s;opsError=false}catch{opsError=true}finally{opsFetching=false;opsMount();const bell=document.querySelector('.notification-bell');if(bell&&typeof notificationButton==='function')bell.outerHTML=notificationButton()}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-ops-refresh]'))opsRefresh(true);else if(e.target.closest('[data-notif-open]')&&!opsData)opsRefresh()});
setInterval(()=>{if(document.querySelector('[data-ops-panel]')&&!document.hidden)opsRefresh()},300000);
