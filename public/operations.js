/* Read-only domain data from the Drive archive; never writes local tenant records. */
let opsData=null,opsError=false,opsFetching=false,opsChecked=0,opsRange=7,opsLimits={};
function opsLang(vi,en){return typeof locale!=='undefined'&&locale==='en'?en:vi}
function opsLabel(c){const m={inspect:['Kiểm tra tình trạng cây','Inspect crop condition'],labor:['Công chăm sóc lô','Plot maintenance labor'],review:['Kiểm tra lại triệu chứng','Review crop symptoms'],water:['Hoàn thành chu kỳ tưới','Irrigation completed'],rain:['Kiểm tra thoát nước sau mưa','Inspect drainage after rain'],sale:['Doanh thu bán nông sản mẫu','Sample crop sale'],prune:['Tỉa cành','Pruning'],weed:['Làm cỏ','Weeding'],fertilize:['Bón phân','Fertilization'],harvest:['Thu hoạch','Harvest'],maintain:['Bảo dưỡng hệ thống','Maintenance'],supply:['Mua vật tư','Supplies'],transport:['Vận chuyển','Transport'],['field-check']:['Kiểm tra lô canh tác','Plot inspection']};return m[c]?opsLang(...m[c]):opsLang('Hoạt động','Activity')}
function opsEsc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function opsMoney(x){return Number(x).toLocaleString(locale==='en'?'en-US':'vi-VN')+' ₫'}
function opsPage(){const admin=window.__AGRI_KIND==='admin';return admin?(['tenants','members','audit'].includes(adminScreen)?adminScreen:''):(tenantStore.active==='ea-kao'&&['journal','farm','finance','diagnosis','tenants'].includes(screen)?screen:'')}
function opsRows(rows,heading,key){
 const limit=opsLimits[key]||8;
 return '<div class="ops-rows">'+(heading?'<h3>'+heading+' <small>('+rows.length+')</small></h3>':'')+(rows.length?rows.slice(0,limit).map(([first,second,right])=>'<div class="ops-row"><div><strong>'+opsEsc(first)+'</strong><small>'+opsEsc(second)+'</small></div><span>'+opsEsc(right)+'</span></div>').join(''):'<p class="muted">'+opsLang('Chưa có bản ghi trong khoảng đã chọn.','No records in the selected period.')+'</p>')+(rows.length>limit?'<button type="button" class="btn outline ops-more" data-ops-more="'+key+'">'+opsLang('Xem thêm','Show more')+' · '+Math.min(8,rows.length-limit)+'</button>':'')+'</div>'
}
function opsDateLabel(d){return d.slice(8,10)+'/'+d.slice(5,7)}
function opsSymptom(symptom){const m={yellow:['Vàng lá','Yellow leaves'],spots:['Đốm lá','Leaf spots'],wilt:['Héo cây','Wilting'],insect:['Dấu hiệu côn trùng','Insect signs'],root:['Bất thường vùng rễ','Root symptoms']};return opsLang(...(m[symptom]||['Triệu chứng','Symptom']))}
function opsPeriod(){
 const records=new Map(demoHistoryDays(opsRange).map(d=>[d.date,{date:d.date,...d.operations}]));
 if(opsData&&opsData.date>=demoFromDate(opsRange)&&opsData.date<=demoICTDate())records.set(opsData.date,opsData);
 return [...records.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
function opsMount(){
 const admin=window.__AGRI_KIND==='admin',p=opsPage(),root=admin?document.querySelector('.admin-content'):document.querySelector('.client-content');if(!p||!root)return;
 let box=root.querySelector('[data-ops-panel]');if(!box){box=document.createElement('section');box.className='card ops-panel';box.dataset.opsPanel='';const first=root.querySelector(admin?'.admin-heading':'.top');if(first)first.after(box);else root.prepend(box)}
 const L=opsLang;
 const titles={journal:L('Nhật ký & công việc','Journal & tasks'),farm:L('Lô canh tác & mẫu đất','Plots & soil samples'),finance:L('Thu chi nông trại','Farm cashflow'),diagnosis:L('Phiếu kiểm tra cây trồng','Crop inspection records'),tenants:L('Hồ sơ nông hộ mẫu','Demo tenant profile'),members:L('Thành viên mẫu','Demo member roles'),audit:L('Nhật ký sự kiện đồng bộ','Synced audit activity')};
 const head='<div class="sim-header"><div><h2>'+titles[p]+'</h2><p>'+L('Dữ liệu mẫu từ Google Drive · chỉ đọc','Sample data from Google Drive · read-only')+'</p></div><button type="button" class="btn outline" data-ops-refresh>'+L('Làm mới','Refresh')+'</button></div>';
 const statics=['tenants','members'].includes(p);
 const days=opsPeriod();
 const master=opsData||days[0]||demoHistory?.days.at(-1)?.operations;
 const controls=statics?'':'<div class="ops-range"><div class="ops-tabs">'+[[1,L('Hôm nay','Today')],[7,L('7 ngày','7 days')],[30,L('30 ngày','30 days')]].map(([n,t])=>'<button type="button" data-ops-range="'+n+'" class="'+(opsRange===n?'active':'')+'" aria-pressed="'+(opsRange===n)+'">'+t+'</button>').join('')+'</div><small>'+days.length+' '+L('ngày có dữ liệu','days with data')+'</small></div>';
 if(!master){box.innerHTML=head+controls+'<div class="sim-status">'+(opsError||demoHistoryError?L('Chưa đồng bộ được.','Data unavailable.'):L('Đang tải dữ liệu…','Loading data…'))+'</div>';return}
 const status='<div class="ops-status'+(opsError||opsData?.stale?' sim-warn':'')+'">'+(days.length?opsEsc(days.at(-1).date)+' — '+opsEsc(days[0].date):L('Chưa có dữ liệu trong khoảng chọn','No data in period'))+' · '+(opsError||opsData?.stale?L('Dữ liệu hôm nay chưa đồng bộ','Today unavailable'):L('Bản mẫu lịch sử + dữ liệu ngày hiện tại','Archived sample + current day'))+'</div>';
 const all=(key)=>days.flatMap(d=>d[key].map(x=>({...x,date:d.date}))).sort((a,b)=>b.date.localeCompare(a.date)||(b.minute??b.due??0)-(a.minute??a.due??0));
 const journalData=all('journal'),taskData=all('tasks'),inspections=all('inspections'),samples=all('nutrients');
 const journal=journalData.map(j=>[opsLabel(j.code),opsDateLabel(j.date)+' · '+simClock(j.minute)+' · '+L('Lô','Plot')+' '+j.plot,j.amount?opsMoney(j.amount):L('Ghi nhận','Recorded')]);
 const tasks=taskData.map(t=>[opsLabel(t.code),opsDateLabel(t.date)+' · '+L('Lô','Plot')+' '+t.plot+' · '+L('Hạn','Due')+' '+simClock(t.due),t.done?L('Hoàn thành','Done'):L('Chờ xử lý','Pending')]);
 const plots=master.plots.map(t=>[L('Lô','Plot')+' '+t.id,t.crop,t.area+' ha']);
 const diagnoses=inspections.map(d=>[opsSymptom(d.symptom)+' · '+L('cần kiểm tra','review needed'),opsDateLabel(d.date)+' · '+simClock(d.minute)+' · '+L('Lô','Plot')+' '+d.plot,L('Chưa chẩn đoán AI','No AI diagnosis')]);
 const metric=(label,val)=>'<div class="sim-metric"><small>'+label+'</small><strong>'+opsEsc(val)+'</strong></div>';
 let body='';
 if(p==='journal')body='<div class="ops-finance">'+metric(L('Nhật ký','Journal'),journal.length)+metric(L('Công việc','Tasks'),tasks.length)+metric(L('Đã hoàn thành','Completed'),taskData.filter(t=>t.done).length)+'</div>'+opsRows(journal,L('Nhật ký đã phát sinh','Recorded activities'),'journal')+opsRows(tasks,L('Công việc','Tasks'),'tasks');
 else if(p==='farm')body=opsRows(plots,L('Lô mẫu','Demo plots'),'plots')+opsRows(samples.map(n=>[L('Mẫu đất lô','Soil sample plot')+' '+n.plot,opsDateLabel(n.date)+' · '+simClock(n.minute),'pH '+n.pH+' · EC '+n.ec+' mS/cm']),L('Chỉ số đất mô phỏng','Synthetic soil sample'),'nutrients')+opsRows(tasks,L('Công việc','Tasks'),'farm-tasks');
 else if(p==='finance'){
  const income=journalData.reduce((v,j)=>v+Math.max(0,j.amount),0),expense=journalData.reduce((v,j)=>v+Math.max(0,-j.amount),0);
  const max=Math.max(1,...days.flatMap(d=>[d.finance.income,d.finance.expense]));
  const chart=days.slice().reverse().map(d=>'<div class="ops-cash-col" title="'+opsEsc(d.date+' · '+L('Thu','Income')+' '+opsMoney(d.finance.income)+' · '+L('Chi','Expense')+' '+opsMoney(d.finance.expense))+'"><div class="ops-cash-bars"><i style="height:'+Math.round(d.finance.income/max*100)+'%"></i><i style="height:'+Math.round(d.finance.expense/max*100)+'%"></i></div></div>').join('');
  body='<div class="ops-finance">'+metric(L('Thu','Income'),opsMoney(income))+metric(L('Chi','Expense'),opsMoney(expense))+metric(L('Chênh lệch','Net'),opsMoney(income-expense))+'</div>'+(days.length?'<div class="ops-cash-chart"><div class="ops-cash-legend"><b>'+L('Dòng tiền theo ngày','Daily cashflow')+'</b><small><i></i>'+L('Thu','Income')+' <i></i>'+L('Chi','Expense')+'</small></div><div class="ops-cash-grid">'+chart+'</div><div class="sim-axis"><span>'+opsDateLabel(days.at(-1).date)+'</span><span>'+opsDateLabel(days[0].date)+'</span></div></div>':'')+opsRows(journal.filter((_,i)=>journalData[i].amount!==0),L('Phát sinh từ nhật ký','Derived from journal'),'finance');
 }
 else if(p==='diagnosis')body=opsRows(diagnoses,L('Phiếu kiểm tra','Inspection reports'),'diagnosis')+'<p class="muted">'+L('Chỉ lưu metadata triệu chứng; không lưu ảnh hoặc kết luận bệnh.','Symptom metadata only; no stored photo or disease inference.')+'</p>';
 else if(p==='tenants')body=opsRows([[L('Nông trại cà phê mẫu','Demo coffee farm'),'demo-eakao',master.plots.reduce((a,t)=>a+t.area,0).toFixed(1)+' ha']],'','tenant')+opsRows(plots,L('Lô canh tác','Plots'),'tenant-plots');
 else if(p==='members')body=opsRows(master.members.map(m=>[m.id,L('Hồ sơ minh họa, không phải tài khoản','Illustrative profile, not an account'),({owner:L('Chủ hộ','Owner'),operator:L('Vận hành','Operator'),viewer:L('Chỉ xem','Viewer')})[m.role]]),'','members');
 else if(p==='audit'){
  const a=[...journalData.map(j=>({...j,summary:opsLabel(j.code),category:'Journal'})),...inspections.map(d=>({...d,summary:L('Tạo phiếu kiểm tra','Inspection created'),category:'Inspection'}))].sort((a,b)=>b.date.localeCompare(a.date)||b.minute-a.minute);
  body=opsRows(a.map(j=>[j.summary,opsDateLabel(j.date)+' · '+simClock(j.minute)+' · '+j.id,j.category]),L('Hoạt động nghiệp vụ','Domain activities'),'audit');
 }
 box.innerHTML=head+controls+(statics?'':status)+body;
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
 demoHistoryLoad(force);if(opsFetching||(!force&&Date.now()-opsChecked<300000))return;opsFetching=true;opsChecked=Date.now();
 try{const r=await fetch('/api/operations',{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();const s=await r.json();if(s.source!=='SIMULATED'||!Array.isArray(s.journal))throw Error();opsData=s;opsError=false}catch{opsError=true}finally{opsFetching=false;opsMount();const bell=document.querySelector('.notification-bell');if(bell&&typeof notificationButton==='function')bell.outerHTML=notificationButton()}
}
document.addEventListener('click',e=>{const range=e.target.closest('[data-ops-range]'),more=e.target.closest('[data-ops-more]');if(range){opsRange=Number(range.dataset.opsRange);opsLimits={};opsMount()}else if(more){const k=more.dataset.opsMore;opsLimits[k]=(opsLimits[k]||8)+8;opsMount()}else if(e.target.closest('[data-ops-refresh]'))opsRefresh(true);else if(e.target.closest('[data-notif-open]')&&!opsData)opsRefresh()});
setInterval(()=>{if(document.querySelector('[data-ops-panel]')&&!document.hidden)opsRefresh()},300000);
