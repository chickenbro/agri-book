/* Local notification projection; no browser push, cloud inbox or real telemetry. */
const NOTIFY_KEY='nongky-notification-read-v1';
let notifFilter='all',notifCache={},notifPageKey='';
const nText=(vi,en)=>locale==='en'?en:vi;
const nScope=()=>adminMode?'admin':'tenant:'+tenantStore.active;
function notifReadIds(){
 const scope=nScope();
 if(!notifCache[scope]){
  let data;try{data=mockStore.read(NOTIFY_KEY+':'+scope)}catch{}
  notifCache[scope]=new Set(Array.isArray(data)?data.filter(x=>typeof x==='string').slice(-500):[]);
 }
 return notifCache[scope];
}
function notifMark(ids){
 const set=notifReadIds();for(const id of ids)set.add(id);
 const values=[...set].slice(-500);notifCache[nScope()]=new Set(values);
 try{mockStore.write(NOTIFY_KEY+':'+nScope(),values)}catch{}
}
function notifItems(){
 const out=[];
 if(adminMode){
  for(const a of (tenantStore.audit||[]).slice(0,25))out.push({id:'audit:'+a.id,kind:'activity',level:'info',title:a.action,body:a.category+' · '+(tenantStore.tenants[a.tenantId]?.profile.name||nText('Nền tảng','Platform')),at:a.at,route:'audit'});
  for(const {t,d} of fleetRows().filter(x=>x.d.mode!=='simulation').slice(0,20))out.push({id:'fleet:'+t.profile.id+':'+d.id,kind:'alerts',level:'warning',title:d.name,body:nText('Thiết bị chưa kết nối bộ thu dữ liệu trong bản mô phỏng.','Gateway is not connected in this mock.')+' · '+t.profile.name,route:'fleet'});
 }else{
  for(const a of deviceAlerts())out.push({id:'sensor:'+a.device+':'+a.at+':'+a.text.split(' ')[0],kind:'alerts',level:'warning',title:a.name,body:a.text+' · '+(a.source==='simulation'?nText('Dữ liệu mô phỏng','Simulated data'):nText('Bản đo nhập tay','Manual reading')),at:a.at,route:'iot'});
  for(const t of db.tasks.filter(t=>!t.done).slice(0,30))out.push({id:'task:'+t.id,kind:'tasks',level:'info',title:t.name,body:nText('Công việc chưa hoàn thành','Pending farm task')+' · '+plotName(t.plot),route:'farm'});
  if(typeof diagnosisHistory==='function')for(const d of diagnosisHistory().slice(0,10))out.push({id:'diagnosis:'+d.id,kind:'activity',level:'info',title:nText('Phiếu kiểm tra cây trồng','Crop inspection saved'),body:diagCropLabel(d.crop)+' · '+(d.source==='deepseek'?'DeepSeek Flash':nText('Kết quả sàng lọc mô phỏng','Mock triage result')),at:d.at,route:'diagnosis'});
 }
 if(typeof opsNotifications==='function')out.push(...opsNotifications());
 out.push({id:'system:mock-v09',kind:'system',level:'info',title:nText('Môi trường mô phỏng','Mock environment'),body:adminMode?nText('Dữ liệu quản trị lưu riêng trên trình duyệt; chưa đồng bộ Client.','Admin mock data is local; not synchronized with Client.'):nText('Thông báo dựa trên dữ liệu lưu trên thiết bị, chưa có thông báo đẩy.','Notifications use local device data; push is not connected.'),route:adminMode?'governance':'settings'});
 return out.sort((a,b)=>(b.level==='warning')-(a.level==='warning')||(b.at||'').localeCompare(a.at||''));
}
const notifBell='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
function notificationButton(){
 const unread=notifItems().filter(x=>!notifReadIds().has(x.id)).length,label=nText('Thông báo','Notifications')+' · '+unread+' '+nText('chưa đọc','unread');
 return '<button type="button" class="notification-bell" data-notif-open aria-haspopup="dialog" aria-label="'+E(label)+'" title="'+E(label)+'">'+notifBell+(unread?'<span class="notification-count">'+(unread>99?'99+':unread)+'</span>':'')+'</button>';
}
function notifTitle(kind){return {alerts:nText('Cảnh báo','Alerts'),tasks:nText('Công việc','Tasks'),activity:nText('Hoạt động','Activity'),system:nText('Hệ thống','System')}[kind]||''}
function notifBody(){
 const items=notifItems(),read=notifReadIds(),count=items.filter(x=>!read.has(x.id)).length;
 const filtered=items.filter(x=>notifFilter==='all'||(notifFilter==='unread'?!read.has(x.id):notifFilter===x.kind));
 const filters=[['all',nText('Tất cả','All')],['unread',nText('Chưa đọc','Unread')],['alerts',notifTitle('alerts')],...(adminMode?[]:[['tasks',notifTitle('tasks')]]),['activity',notifTitle('activity')],['system',notifTitle('system')]];
 return '<div class="notif-summary"><div><strong>'+count+' '+nText('chưa đọc','unread')+'</strong><small>'+nText('Thông báo trên thiết bị này','Notifications on this device')+'</small></div><button class="btn outline" type="button" data-notif-all '+(count?'':'disabled')+'>'+nText('Đọc tất cả','Mark all read')+'</button></div><div class="notif-tabs" role="group" aria-label="'+nText('Lọc thông báo','Filter notifications')+'">'+filters.map(([id,title])=>'<button type="button" class="'+(notifFilter===id?'active':'')+'" aria-pressed="'+(notifFilter===id)+'" data-notif-filter="'+id+'">'+title+'</button>').join('')+'</div><div class="notif-list">'+(filtered.map(x=>'<div class="notif-row '+(read.has(x.id)?'':'unread')+'"><span class="notif-icon '+x.level+'">'+(x.level==='warning'?'!':x.kind==='tasks'?'✓':x.kind==='activity'?'↻':'i')+'</span><div class="notif-copy"><div class="notif-meta">'+E(notifTitle(x.kind))+(x.at?' · '+E(timeLabel(x.at)):'')+'</div><strong>'+E(x.title)+'</strong><p>'+E(x.body)+'</p><button type="button" class="link" data-notif-go="'+E(x.id)+'">'+nText('Xem chi tiết','View details')+' ›</button></div>'+(!read.has(x.id)?'<button type="button" class="notif-read" data-notif-read="'+E(x.id)+'" title="'+nText('Đánh dấu đã đọc','Mark read')+'" aria-label="'+nText('Đánh dấu đã đọc','Mark read')+'">✓</button>':'<span class="notif-read-state">'+nText('Đã đọc','Read')+'</span>')+'</div>').join('')||'<div class="empty notif-empty">'+notifBell+'<strong>'+nText('Không có thông báo','No notifications')+'</strong><small>'+nText('Các thông báo phù hợp sẽ xuất hiện ở đây.','Matching notifications will appear here.')+'</small></div>')+'</div><div class="notif-footer">'+nText('Mock mode · Không có thông báo đẩy hoặc cảnh báo trực tiếp.','Mock mode · No push or live alerts.')+'</div>';
}
function notifOpen(){
 const dlg=$('#modal');if(!dlg.open){notifFilter='all';modal(nText('Thông báo','Notifications'),notifBody())}
 else dlg.innerHTML=localeHTML('<div class="modalhead"><h2>'+nText('Thông báo','Notifications')+'</h2><button class="x" data-close aria-label="'+nText('Đóng','Close')+'">×</button></div>'+notifBody());
 dlg.classList?.add('notification-dialog');
}
function notifRefresh(){render();notifOpen()}
function notificationClick(d){
 if('notifOpen'in d){notifOpen();return true}
 if('notifFilter'in d){notifFilter=d.notifFilter;notifOpen();return true}
 if('notifAll'in d){notifMark(notifItems().map(x=>x.id));notifRefresh();return true}
 if('notifRead'in d){if(notifItems().some(x=>x.id===d.notifRead))notifMark([d.notifRead]);notifRefresh();return true}
 if('notifGo'in d){const item=notifItems().find(x=>x.id===d.notifGo);if(!item)return true;notifMark([item.id]);$('#modal').close();if(adminMode)goAdmin(item.route);else{screen=item.route;navigatePath(clientPath(screen));render();scrollTo(0,0)}return true}
 if('toastDismiss'in d){$('#toast')?.classList.remove('show');return true}
 return false;
}
function notificationToast(text,type){
 const value=String(text??'');const severity=['success','error','warning','info'].includes(type)?type:/^(Không thể|Lỗi|Không đủ|Không hợp lệ)/i.test(value)?'error':/^(Cần|Chọn|Vui lòng|Kiểm tra|Chưa|Không tìm)/i.test(value)?'warning':/^(Đã|Lưu thành công|Thêm thành công)/i.test(value)?'success':'info';
 const el=$('#toast');if(!el)return;
 el.setAttribute?.('role',severity==='error'?'alert':'status');
 el.dataset&&(el.dataset.severity=severity);
 const labels={success:nText('Thành công','Success'),error:nText('Lỗi','Error'),warning:nText('Lưu ý','Attention'),info:nText('Thông tin','Information')};
 const glyph={success:'✓',error:'!',warning:'!',info:'i'};
 el.innerHTML='<span class="toast-icon">'+glyph[severity]+'</span><div class="toast-copy"><strong>'+labels[severity]+'</strong><span>'+E(trPlain(value))+'</span></div><button type="button" data-toast-dismiss aria-label="'+nText('Đóng thông báo','Dismiss notification')+'">×</button>';
 el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),severity==='error'?5500:3400);
}
function agriPageKey(){return adminMode?'admin:'+adminScreen:'client:'+screen+(screen==='knowledge'?':'+blogCategory+':'+blogArticle:'')}
function applyPageMotion(){
 const key=agriPageKey();
 if(key===notifPageKey)return;notifPageKey=key;
 document.querySelector('.client-content,.admin-content')?.classList?.add('page-enter');
}
