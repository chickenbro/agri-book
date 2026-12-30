/* Enterprise control-plane prototype. Local metadata only; no authenticated server. */
const roleDefinitions={
 owner:['Chủ nông hộ','Quản lý hồ sơ, thành viên, toàn bộ dữ liệu'],
 manager:['Quản lý','Quản lý lô, nhật ký, tài chính, thiết bị'],
 worker:['Nhân viên','Ghi nhật ký và cập nhật công việc'],
 viewer:['Người xem','Xem báo cáo và chỉ số']
};
const planLabels={pilot:'Thử nghiệm',standard:'Tiêu chuẩn',enterprise:'Doanh nghiệp'};
let adminMode=false;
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
 if(typeof location==='undefined')return;
 const r=routePath('client',location.pathname,location.hash);
 screen=r.screen;
 if(screen==='knowledge')blogRoute('#workspace/knowledge'+(r.article?'/article/'+r.article:r.category?'/category/'+r.category:''));
}
function adminEntryButton(){return '<button class="platform-entry" data-adminboard><span>▦</span><div><b>Admin Board</b><small>Ứng dụng quản trị riêng</small></div><span>›</span></button>'}
function adminClick(d){if('adminboard'in d){externalApp('/overview');return true}return false}
function adminSubmit(){return false}
function adminChange(){return false}
function renderAdmin(){throw Error('Admin console is a separate application')}
