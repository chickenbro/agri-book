/* Enterprise control-plane prototype. Local metadata only; no authenticated server. */
const roleDefinitions={
 owner:['Chủ nông hộ','Quản lý hồ sơ, thành viên, toàn bộ dữ liệu'],
 manager:['Quản lý','Quản lý lô, nhật ký, tài chính, thiết bị'],
 worker:['Nhân viên','Ghi nhật ký và cập nhật công việc'],
 viewer:['Người xem','Xem báo cáo và chỉ số']
};
const planLabels={pilot:'Pilot',standard:'Standard',enterprise:'Enterprise'};
const adminRoutes=[['overview','▦','Tổng quan'],['tenants','◈','Nông hộ'],['members','♙','Thành viên & vai trò'],['fleet','⌁','Thiết bị IoT'],['audit','▤','Nhật ký kiểm toán'],['knowledge','▤','Tri thức Nhà Nông'],['governance','⚙','Bảo mật & vận hành']];
let adminMode=false,adminScreen='overview',adminMemberTenant='all',adminFleetTenant='all',adminAuditTenant='all',adminAuditCategory='all',adminTenantSearch='',adminTenantStatus='all',adminTenantPlan='all',adminFleetMode='all',adminMemberSearch='';
function ensureEnterprise(){
 if(!Array.isArray(tenantStore.audit))tenantStore.audit=[];
 for(const t of Object.values(tenantStore.tenants)){
  t.profile.plan=planLabels[t.profile.plan]?t.profile.plan:'pilot';
  if(!Array.isArray(t.members))t.members=t.profile.owner?[{id:'owner-'+t.profile.id,name:t.profile.owner,email:'',role:'owner',status:'active',created:day()}]:[];
 }
}
function auditAppend(action,category,tenantId,detail){
 const prev=tenantStore.audit;
 tenantStore.audit=[{id:uid(),at:new Date().toISOString(),actor:'Quản trị demo',action,category,tenantId:tenantId||'',detail:detail||''},...prev].slice(0,500);
 return prev;
}
function auditCategory(prev,next){
 for(const [k,c] of [['entries','Nhật ký'],['plots','Lô canh tác'],['tasks','Công việc'],['devices','Thiết bị'],['readings','Bản đo'],['nutrients','Phân tích đất']])if(prev[k]!==next[k])return c;
 return 'Cài đặt';
}
function readRoute(){
 const hash=typeof location==='undefined'?'':location.hash;
 if(hash==='#admin'||hash.startsWith('#admin/')){adminMode=true;const r=hash.split('/')[1]||'overview';adminScreen=adminRoutes.some(x=>x[0]===r)?r:'overview'}
 else {adminMode=false;if(hash==='#workspace/knowledge')screen='knowledge';else if(hash==='#workspace')screen='home'}
}
function goAdmin(route='overview'){
 adminMode=true;adminScreen=adminRoutes.some(x=>x[0]===route)?route:'overview';
 if(typeof history!=='undefined')history.pushState(null,'','#admin/'+adminScreen);
 render();scrollTo(0,0);
}
function goWorkspace(id){
 if(id&&id!==tenantStore.active){
  const target=tenantStore.tenants[id];if(!target||target.profile.status!=='active'){toast('Nông hộ đã lưu trữ. Hãy khôi phục trước.');return}
  switchTenant(id);if(tenantStore.active!==id)return
 }
 adminMode=false;screen='home';if(typeof history!=='undefined')history.pushState(null,'','#workspace');render();scrollTo(0,0)
}
function tenantOptions(selected,all=true){return (all?'<option value="all">Tất cả nông hộ</option>':'')+Object.values(tenantStore.tenants).map(t=>'<option value="'+E(t.profile.id)+'" '+(t.profile.id===selected?'selected':'')+'>'+E(t.profile.name)+(t.profile.status==='archived'?' (lưu trữ)':'')+'</option>').join('')}
function memberCount(t){return t.members.filter(m=>m.status==='active').length}
function fleetRows(){return Object.values(tenantStore.tenants).flatMap(t=>t.data.devices.map(d=>({t,d,r:t.data.readings.filter(x=>x.device===d.id).slice().reverse().sort((a,b)=>b.at.localeCompare(a.at))[0]})))}
function adminHeader(title,sub,action=''){return '<div class="admin-heading"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+action+'</div>'}
function adminNav(mob=false){return adminRoutes.map(([id,icon,label])=>'<button class="'+(adminScreen===id?'active':'')+'" data-adminroute="'+id+'"><span class="ic">'+icon+'</span><span>'+label+'</span></button>').join('')}
function adminFrame(content){
 const activeName=adminRoutes.find(r=>r[0]===adminScreen)[2];
 return '<div class="admin-shell"><aside class="admin-sidebar"><div class="admin-brand"><img src="/icon.svg" alt=""><div><b>Nông Ký</b><small>Platform Console</small></div></div><div class="admin-navlabel">QUẢN TRỊ NỀN TẢNG</div><nav class="admin-nav">'+adminNav()+'</nav><div class="admin-side-bottom"><div class="admin-user"><div class="admin-avatar">AD</div><div><b>Platform Admin</b><small>Chế độ demo</small></div></div><button data-workspace class="admin-return">← Về nông trại</button></div></aside><div class="admin-main"><header class="admin-topbar"><div class="admin-breadcrumb"><span>Admin Console</span><span>›</span><strong>'+activeName+'</strong></div><div class="row">'+localeSwitcher()+'<span class="admin-env"><i></i> DEMO</span><button class="btn outline" data-workspace>← Workspace</button></div></header><nav class="admin-mobile-nav">'+adminNav(true)+'</nav><main class="admin-content">'+content+'</main></div></div>'
}
function renderAdmin(){document.title='Nông Ký Admin · '+trPlain(adminRoutes.find(x=>x[0]===adminScreen)[2]);$('#app').innerHTML=localeHTML(adminFrame(adminPages[adminScreen]()))}
function fleetStatus(d,r){return d.mode==='simulation'?'<span class="status-pill neutral">Mô phỏng</span>':'<span class="status-pill warn">Chưa kết nối</span>'}
function tenantTable(tenants,compact=false){
 return '<div class="table-wrap admin-table"><table><thead><tr><th>Nông hộ</th><th>Trạng thái</th><th>Gói demo</th><th>Thành viên</th><th>Diện tích</th><th>Thiết bị</th><th></th></tr></thead><tbody>'+tenants.map(t=>{let p=t.profile;return '<tr><td><div class="row"><div class="tenant-avatar">'+E(tenantInitial(p.name))+'</div><div><strong>'+E(p.name)+'</strong><small>'+E(p.location||p.id)+'</small></div></div></td><td>'+statusPill(p.status)+'</td><td><span class="plan-label">'+planLabels[p.plan]+'</span></td><td>'+memberCount(t)+'</td><td>'+num(areaOf(t.data))+' ha</td><td>'+t.data.devices.length+'</td><td><div class="row"><button class="link" data-edittenant="'+E(p.id)+'">Hồ sơ</button>'+(p.status==='active'?'<button class="link" data-workspace="'+E(p.id)+'">Mở ›</button>':'')+'</div></td></tr>'}).join('')+'</tbody></table>'+(tenants.length?'':'<div class="empty">Không có nông hộ phù hợp.</div>')+'</div>'
}
function adminOverview(){
 const t=Object.values(tenantStore.tenants),a=t.filter(x=>x.profile.status==='active'),f=fleetRows(),members=t.reduce((n,x)=>n+memberCount(x),0),readings=t.reduce((n,x)=>n+x.data.readings.length,0),recent=tenantStore.audit.slice(0,6),totalArea=a.reduce((n,x)=>n+areaOf(x.data),0);
 return adminHeader('Tổng quan nền tảng','Theo dõi tenant, thành viên, thiết bị và tình trạng triển khai.','<button class="btn" data-addtenant>＋ Tạo nông hộ</button>')+
 '<div class="admin-overview-banner"><div><span class="eyebrow">NÔNG KÝ · CONTROL PLANE</span><h2>Quản trị nông nghiệp tập trung</h2><p>Quản lý workspace độc lập và sẵn sàng cho mô hình SaaS đa nông hộ.</p></div><div class="admin-overview-stamp"><b>v0.6.0</b><small>Enterprise prototype</small></div></div>'+
 '<div class="metric-grid four admin-metrics">'+metric('Nông hộ hoạt động',a.length,'◈','Tổng '+t.length+' nông hộ')+metric('Thành viên',members,'♙','Hồ sơ cục bộ')+metric('Thiết bị đăng ký',f.length,'⌁',f.filter(x=>x.d.mode==='simulation').length+' thiết bị mô phỏng')+metric('Diện tích',num(totalArea)+' ha','▦','Nông hộ hoạt động')+'</div>'+
 '<div class="admin-two"><section class="card"><div class="panel-title"><div><h2>Tình trạng nền tảng</h2><small>Khả năng hiện tại của bản triển khai</small></div><button class="link" data-adminroute="governance">Chi tiết ›</button></div><div class="health-list">'+healthRow('Ứng dụng web','Đang hoạt động','good','Đã triển khai trên Vercel')+healthRow('Lưu trữ dữ liệu','Cục bộ','neutral','Trình duyệt / LocalStorage')+healthRow('Xác thực &amp; RLS','Chưa cấu hình','warn','Chưa có backend bảo mật')+healthRow('IoT Gateway','Chưa kết nối','warn',readings+' bản đo nhập tay / mô phỏng')+'</div></section>'+
 '<section class="card"><div class="panel-title"><div><h2>Phân bổ nông hộ</h2><small>Diện tích theo tenant đang hoạt động</small></div><span class="pill">'+num(totalArea)+' ha</span></div>'+(a.length?a.map(x=>'<div class="dist-row"><div class="row"><strong class="grow">'+E(x.profile.name)+'</strong><b>'+num(areaOf(x.data))+' ha</b></div><div class="progress"><i style="width:'+(totalArea?areaOf(x.data)/totalArea*100:0)+'%"></i></div></div>').join(''):'<div class="empty">Chưa có nông hộ hoạt động.</div>')+'<div class="admin-note">Số liệu tổng hợp từ workspace trên thiết bị này, không phải telemetry production.</div></section></div>'+
 '<section class="card admin-section"><div class="panel-title"><div><h2>Nông hộ</h2><small>Danh sách truy cập nhanh</small></div><button class="link" data-adminroute="tenants">Xem tất cả ›</button></div>'+tenantTable(t.slice(0,5),true)+'</section>'+
 '<section class="card admin-section"><div class="panel-title"><div><h2>Hoạt động quản trị gần đây</h2><small>Nhật ký thao tác phát sinh từ phiên bản này</small></div><button class="link" data-adminroute="audit">Xem nhật ký ›</button></div>'+auditTable(recent)+'</section>';
}
function healthRow(label,status,cls,detail){return '<div class="health-row"><div class="health-icon '+cls+'">'+(cls==='good'?'✓':cls==='warn'?'!':'○')+'</div><div class="grow"><strong>'+label+'</strong><small>'+detail+'</small></div><span class="status-pill '+cls+'">'+status+'</span></div>'}
function adminTenants(){
 const list=Object.values(tenantStore.tenants).filter(t=>(adminTenantStatus==='all'||t.profile.status===adminTenantStatus)&&(adminTenantPlan==='all'||t.profile.plan===adminTenantPlan)&&[t.profile.name,t.profile.owner,t.profile.id,t.profile.location].join(' ').toLowerCase().includes(adminTenantSearch.toLowerCase()));
 return adminHeader('Quản lý nông hộ','Quản lý vòng đời tenant, phân loại và truy cập workspace.','<button class="btn" data-addtenant>＋ Tạo nông hộ</button>')+
 '<section class="card"><div class="panel-title"><div><h2>Danh mục tenant</h2><small>'+list.length+' kết quả</small></div><button class="btn outline" data-exporttenants>Xuất CSV</button></div><form id="admin-tenant-search" class="admin-filters"><input name="query" placeholder="Tên, mã nông hộ, địa phương..." value="'+E(adminTenantSearch)+'"><select id="admin-tenant-status" aria-label="Trạng thái tenant"><option value="all">Tất cả trạng thái</option><option value="active" '+(adminTenantStatus==='active'?'selected':'')+'>Hoạt động</option><option value="archived" '+(adminTenantStatus==='archived'?'selected':'')+'>Lưu trữ</option></select><select id="admin-tenant-plan" aria-label="Gói demo"><option value="all">Tất cả gói</option>'+Object.entries(planLabels).map(([k,l])=>'<option value="'+k+'" '+(adminTenantPlan===k?'selected':'')+'>'+l+'</option>').join('')+'</select><button class="btn secondary">Tìm</button></form>'+tenantTable(list)+'</section><div class="admin-note">Gói dịch vụ là metadata mô phỏng, chưa có subscription hoặc tính phí. Lưu trữ nông hộ không xóa dữ liệu.</div>';
}
function adminMembers(){
 const all=Object.values(tenantStore.tenants),rows=all.filter(t=>adminMemberTenant==='all'||t.profile.id===adminMemberTenant).flatMap(t=>t.members.map(m=>({t,m}))).filter(({t,m})=>[m.name,m.email,t.profile.name].join(' ').toLowerCase().includes(adminMemberSearch.toLowerCase()));
 return adminHeader('Thành viên & vai trò','Danh mục membership theo từng tenant.','<button class="btn" data-addmember>＋ Thêm thành viên</button>')+
 '<section class="card"><div class="panel-title"><div><h2>Thành viên nông hộ</h2><small>'+rows.length+' hồ sơ · Không gửi lời mời thật</small></div><span class="pill">RBAC model</span></div><form id="admin-member-search" class="admin-filters"><input name="query" placeholder="Tìm tên hoặc email..." value="'+E(adminMemberSearch)+'"><select id="admin-member-tenant" aria-label="Lọc tenant thành viên">'+tenantOptions(adminMemberTenant)+'</select><button class="btn secondary">Tìm</button></form><div class="table-wrap admin-table"><table><thead><tr><th>Thành viên</th><th>Nông hộ</th><th>Vai trò</th><th>Trạng thái</th><th></th></tr></thead><tbody>'+rows.map(({t,m})=>'<tr><td><div class="row"><div class="tenant-avatar">'+E(tenantInitial(m.name))+'</div><div><strong>'+E(m.name)+'</strong><small>'+E(m.email||trPlain('Chưa có email'))+'</small></div></div></td><td>'+E(t.profile.name)+'</td><td><span class="plan-label">'+E(trPlain(roleDefinitions[m.role]?.[0]||m.role))+'</span></td><td>'+statusPill(m.status)+'</td><td><button class="link" data-editmember="'+E(t.profile.id)+'|'+E(m.id)+'">Chỉnh sửa</button></td></tr>').join('')+'</tbody></table>'+(rows.length?'':'<div class="empty">Chưa có thành viên phù hợp.</div>')+'</div></section><section class="card admin-section"><div class="panel-title"><h2>Vai trò được thiết kế</h2><span class="status-pill warn">Chưa thực thi server-side</span></div><div class="role-grid">'+Object.entries(roleDefinitions).map(([k,[label,desc]])=>'<div class="role-card"><strong>'+label+'</strong><code>'+k+'</code><p>'+desc+'</p></div>').join('')+'</div></section>';
}
function memberModal(tenantId=null,memberId=null){
 const t=tenantStore.tenants[tenantId]||tenantStore.tenants[tenantStore.active],m=t.members.find(x=>x.id===memberId)||{name:'',email:'',role:'worker',status:'active'};
 modal(memberId?'Chỉnh sửa thành viên':'Thêm thành viên (demo)','<form id="member-form" data-id="'+E(memberId||'')+'" data-origin="'+E(t.profile.id)+'"><label class="field">Nông hộ<select name="tenant" '+(memberId?'disabled':'')+'>'+tenantOptions(t.profile.id,false)+'</select></label><label class="field">Tên thành viên<input name="name" required maxlength="80" value="'+E(m.name)+'"></label><label class="field">Email (tùy chọn)<input name="email" type="email" maxlength="120" value="'+E(m.email)+'"></label><div class="form-grid"><label class="field">Vai trò<select name="role">'+Object.entries(roleDefinitions).map(([k,[l]])=>'<option value="'+k+'" '+(m.role===k?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label class="field">Trạng thái<select name="status"><option value="active" '+(m.status==='active'?'selected':'')+'>Hoạt động</option><option value="archived" '+(m.status==='archived'?'selected':'')+'>Ngưng hoạt động</option></select></label></div><div class="notice">Đây là hồ sơ phân quyền mô phỏng. Không tạo tài khoản hoặc gửi email tự động.</div><button class="btn full">Lưu thành viên</button></form>');
}
function adminFleet(){
 const rows=fleetRows().filter(({t,d})=>(adminFleetTenant==='all'||t.profile.id===adminFleetTenant)&&(adminFleetMode==='all'||d.mode===adminFleetMode));
 return adminHeader('Quản lý thiết bị IoT','Danh mục thiết bị của tất cả nông hộ.','<button class="btn outline" data-exportfleet>Xuất CSV</button>')+
 '<div class="metric-grid three">'+metric('Thiết bị trong danh sách',rows.length,'⌁','Theo bộ lọc')+metric('Mô phỏng',rows.filter(x=>x.d.mode==='simulation').length,'◈','Không phải thiết bị thật')+metric('Chờ gateway',rows.filter(x=>x.d.mode==='manual').length,'○','Chưa có kết nối live')+'</div><section class="card"><div class="panel-title"><div><h2>Device registry</h2><small>Trạng thái được phân loại theo chế độ cấu hình</small></div></div><div class="admin-filters"><select id="admin-fleet-tenant" aria-label="Lọc tenant thiết bị">'+tenantOptions(adminFleetTenant)+'</select><select id="admin-fleet-mode" aria-label="Lọc chế độ thiết bị"><option value="all">Tất cả chế độ</option><option value="simulation" '+(adminFleetMode==='simulation'?'selected':'')+'>Mô phỏng</option><option value="manual" '+(adminFleetMode==='manual'?'selected':'')+'>Chờ gateway</option></select></div><div class="table-wrap admin-table"><table><thead><tr><th>Thiết bị</th><th>Nông hộ</th><th>Lô</th><th>Trạng thái</th><th>Bản đo gần nhất</th><th></th></tr></thead><tbody>'+rows.map(({t,d,r})=>'<tr><td><strong>'+E(d.name)+'</strong><small>'+E(d.code)+'</small></td><td>'+E(t.profile.name)+'</td><td>'+E(t.data.plots.find(p=>p.id===d.plot)?.name||trPlain('Toàn nông trại'))+'</td><td>'+fleetStatus(d,r)+'</td><td>'+(r?timeLabel(r.at)+' · '+labelSource(r.source):'—')+'</td><td>'+(t.profile.status==='active'?'<button class="link" data-openfleet="'+E(t.profile.id)+'">Mở IoT ›</button>':'Đã lưu trữ')+'</td></tr>').join('')+'</tbody></table>'+(rows.length?'':'<div class="empty">Không có thiết bị phù hợp.</div>')+'</div></section>';
}
function auditTable(rows){
 return '<div class="table-wrap admin-table"><table><thead><tr><th>Thời gian</th><th>Hoạt động</th><th>Nông hộ</th><th>Phân loại</th><th>Actor</th></tr></thead><tbody>'+rows.map(a=>'<tr><td>'+timeLabel(a.at)+'</td><td><strong>'+E(trPlain(a.action))+'</strong>'+(a.detail?'<small>'+E(trPlain(a.detail))+'</small>':'')+'</td><td>'+E(tenantStore.tenants[a.tenantId]?.profile.name||a.tenantId||'Nền tảng')+'</td><td><span class="plan-label">'+E(trPlain(a.category))+'</span></td><td>'+E(trPlain(a.actor))+'</td></tr>').join('')+'</tbody></table>'+(rows.length?'':'<div class="empty">Chưa có hoạt động. Tạo tenant, thành viên hoặc cập nhật dữ liệu để ghi nhật ký.</div>')+'</div>';
}
function adminAudit(){
 const rows=tenantStore.audit.filter(a=>(adminAuditTenant==='all'||a.tenantId===adminAuditTenant)&&(adminAuditCategory==='all'||a.category===adminAuditCategory)),cats=[...new Set(tenantStore.audit.map(a=>a.category))];
 return adminHeader('Nhật ký kiểm toán','Theo dõi hoạt động thay đổi dữ liệu và cấu hình.','<button class="btn outline" data-exportaudit>Xuất CSV</button>')+'<section class="card"><div class="panel-title"><div><h2>Audit trail</h2><small>'+rows.length+' sự kiện · Tối đa 500 sự kiện cục bộ</small></div><span class="status-pill neutral">Local audit</span></div><div class="admin-filters"><select id="admin-audit-tenant" aria-label="Lọc tenant audit">'+tenantOptions(adminAuditTenant)+'</select><select id="admin-audit-category" aria-label="Lọc loại sự kiện"><option value="all">Tất cả loại sự kiện</option>'+cats.map(k=>'<option value="'+E(k)+'" '+(adminAuditCategory===k?'selected':'')+'>'+E(trPlain(k))+'</option>').join('')+'</select></div>'+auditTable(rows)+'</section><div class="notice">Nhật ký chỉ phục vụ kiểm thử UX. LocalStorage có thể bị sửa hoặc xóa; chưa phải audit log bất biến, chưa xác minh danh tính actor thực.</div>';
}
function adminGovernance(){
 const items=[['Multi-tenant workspace','Đã mô phỏng','good','Dữ liệu và chuyển ngữ cảnh riêng trong browser.'],['Tenant membership','Đã mô hình hóa','neutral','Quản lý danh mục vai trò cục bộ, chưa thực thi quyền.'],['OIDC / MFA','Chưa triển khai','warn','Cần IdP, session bảo mật và xác minh danh tính.'],['PostgreSQL tenant isolation','Chưa triển khai','warn','Cần tenant_id, RLS, composite keys, migration và test.'],['MQTT & xác thực thiết bị','Chưa kết nối','warn','Cần gateway, TLS, device identity và broker ACL.'],['Audit & retention','Cục bộ','neutral','Cần audit server-side, retention và chống chỉnh sửa.'],['Backup / DR','Sao lưu JSON','neutral','Cần backup tự động, PITR, RTO/RPO và drill.'],['Observability & SLO','Chưa cấu hình','warn','Cần metrics, traces, logs và alerting theo tenant.']];
 return adminHeader('Bảo mật & vận hành','Hiện trạng và điều kiện trước khi đưa dữ liệu thật vào hệ thống.')+'<div class="admin-two"><section class="card"><div class="panel-title"><h2>Enterprise readiness</h2><span class="status-pill warn">Không production-ready</span></div>'+items.map(x=>healthRow(x[0],x[1],x[2],x[3])).join('')+'</section><section class="card"><h2>Kiến trúc mục tiêu</h2><p class="muted">Phân tách control plane và data plane.</p><div class="arch-stack"><div><b>Identity Provider</b><small>OIDC · MFA · session</small></div><span>↓</span><div><b>Go API Gateway / Control Plane</b><small>Tenants · Membership · RBAC</small></div><span>↓</span><div><b>Data Plane</b><small>PostgreSQL RLS · object storage · MQTT ingestion</small></div><span>↓</span><div><b>Observability / Audit</b><small>OpenTelemetry · audit retention · backup</small></div></div><div class="notice">Không nhập dữ liệu khách hàng hoặc thiết bị thực cho đến khi xác thực và kiểm thử tenant isolation phía server hoàn tất.</div></section></div>';
}
const adminPages={overview:adminOverview,tenants:adminTenants,members:adminMembers,fleet:adminFleet,audit:adminAudit,governance:adminGovernance,knowledge:adminKnowledge};
function csvExport(name,header,rows){
 const esc=x=>{let v=String(x??'');if(/^[=+@-]/.test(v)&&typeof x!=='number')v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+[header,...rows].map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download=name+'-'+today+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function adminClick(d){
 if('adminroute'in d){goAdmin(d.adminroute);return true}
 if('adminboard'in d){goAdmin();return true}
 if('workspace'in d){goWorkspace(d.workspace);return true}
 if(d.screen==='tenants'){goAdmin('tenants');return true}
 if('addmember'in d){memberModal(adminMemberTenant==='all'?null:adminMemberTenant);return true}
 if(d.editmember){const [tid,mid]=d.editmember.split('|');memberModal(tid,mid);return true}
 if(d.openfleet){goWorkspace(d.openfleet);if(tenantStore.active===d.openfleet){screen='iot';render()}return true}
 if('exporttenants'in d){csvExport('nongky-tenants',['tenant_id','name','location','status','plan','members','plots','devices'],Object.values(tenantStore.tenants).map(t=>[t.profile.id,t.profile.name,t.profile.location,t.profile.status,t.profile.plan,memberCount(t),t.data.plots.length,t.data.devices.length]));return true}
 if('exportfleet'in d){csvExport('nongky-fleet',['tenant_id','device_id','code','name','mode','last_reading'],fleetRows().map(({t,d,r})=>[t.profile.id,d.id,d.code,d.name,d.mode,r?.at]));return true}
 if('exportaudit'in d){csvExport('nongky-audit',['at','actor','tenant_id','category','action','detail'],tenantStore.audit.map(r=>[r.at,r.actor,r.tenantId,r.category,r.action,r.detail]));return true}
 return false;
}
function adminSubmit(f,data){
 if(f.id==='admin-tenant-search'){adminTenantSearch=data.query.trim();render();return true}
 if(f.id==='admin-member-search'){adminMemberSearch=data.query.trim();render();return true}
 if(f.id==='member-form'){
  const tid=f.dataset.id?f.dataset.origin:data.tenant,t=tenantStore.tenants[tid],id=f.dataset.id||uid(),old=t?.members.find(m=>m.id===id),name=data.name.trim(),email=data.email.trim().toLowerCase();
  if(!t||!name||!roleDefinitions[data.role]||!['active','archived'].includes(data.status)){toast('Hồ sơ không hợp lệ.');return true}
  if(email&&t.members.some(m=>m.id!==id&&m.email?.toLowerCase()===email)){toast('Email đã tồn tại trong nông hộ.');return true}
  if(old?.role==='owner'&&old.status==='active'&&(data.role!=='owner'||data.status!=='active')&&!t.members.some(m=>m.id!==id&&m.role==='owner'&&m.status==='active')){toast('Không thể ngưng hoạt động chủ hộ cuối cùng.');return true}
  const prev=t.members,m={id,name,email,role:data.role,status:data.status,created:old?.created||today};
  t.members=old?prev.map(x=>x.id===id?m:x):[...prev,m];
  const prevAudit=auditAppend(old?'Cập nhật thành viên':'Thêm thành viên','Membership',tid,'Vai trò: '+data.role);
  if(!saveRoot()){t.members=prev;tenantStore.audit=prevAudit;return true}
  $('#modal').close();render();toast('Đã lưu thành viên');return true
 }
 return false;
}
function adminChange(el){
 const mapping={'admin-tenant-status':v=>adminTenantStatus=v,'admin-tenant-plan':v=>adminTenantPlan=v,'admin-member-tenant':v=>adminMemberTenant=v,'admin-fleet-tenant':v=>adminFleetTenant=v,'admin-fleet-mode':v=>adminFleetMode=v,'admin-audit-tenant':v=>adminAuditTenant=v,'admin-audit-category':v=>adminAuditCategory=v};
 if(mapping[el.id]){mapping[el.id](el.value);render();return true}return false;
}
function adminEntryButton(){return '<button class="platform-entry" data-adminboard><span>▦</span><div><b>Admin Board</b><small>Quản trị nền tảng</small></div><span>›</span></button>'}
