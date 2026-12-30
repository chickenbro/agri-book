/* v0.4 mobile-first client interface; semantic controls, compact journal. */
const iconPaths={
 camera:'<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="14" r="4"/>',
 diagnosis:'<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="14" r="4"/>',
 knowledge:'<path d="M12 5v16M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 journal:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4M3 7h3M3 12h3M3 17h3"/>',
 farm:'<path d="M4 20h16M12 20V9m0 4c-5 0-8-3-8-7 5 0 8 3 8 7Zm0 2c0-5 3-8 8-8 0 5-3 8-8 8Z"/>',
 finance:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h2m-2 3h2"/>',
 iot:'<path d="M3 12h4l3-7 4 14 3-7h4"/><circle cx="3" cy="12" r=".7"/><circle cx="21" cy="12" r=".7"/>',
 menu:'<path d="M5 6h14M5 12h14M5 18h14"/>',
 ai:'<path d="m12 2 2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5L12 2Zm6 15v5m-2.5-2.5h5"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/>',
 admin:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
 filter:'<path d="M4 7h16M7 12h10M10 17h4"/><circle cx="8" cy="7" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
 leaf:'<path d="M5 20c2-7 7-12 14-15M6 15C2 6 13 3 21 3c0 9-3 18-12 16"/>',
 water:'<path d="M12 3C8 9 5 12 5 16a7 7 0 0 0 14 0c0-4-3-7-7-13Z"/>',
 prune:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.5 8 12 12M8.5 16l12-12M13 12h.01"/>',
 pest:'<rect x="7" y="6" width="10" height="15" rx="5"/><path d="M12 6V3m-5 7H3m14 0h4M7 15H3m14 0h4m-9-4v10M9 3l3 3 3-3"/>',
 harvest:'<path d="M3 10h18l-3 10H6L3 10Zm4 0 5-7 5 7M9 13v4m6-4v4"/>',
 labor:'<circle cx="12" cy="7" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/>',
 expense:'<path d="M7 17 17 7M7 7h10v10"/>',income:'<path d="m7 7 10 10M7 17h10V7"/>',
 edit:'<path d="m14 5 5 5M4 20l4-1 12-12-4-4L4 15v5Z"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 photo:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="8" cy="10" r="2"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
function uiIcon(name,size=20){
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="ui-icon">'+(iconPaths[name]||iconPaths.journal)+'</svg>'
}
const activityIcons={fertilizer:'leaf',water:'water',prune:'prune',pest:'pest',care:'farm',harvest:'harvest',labor:'labor',sale:'finance',other:'journal'};
function activityIcon(type,size=20){return uiIcon(activityIcons[type]||'journal',size)}
function tenantBarV3(){
 return '<div class="workspace-bar client-workspace"><div class="workspace-brand"><img src="/icon.svg" alt="Nông Ký"><div class="workspace-context"><label class="context-label" for="tenant-switch">Nông hộ</label><div class="workspace-select"><select id="tenant-switch" aria-label="Chuyển nông hộ">'+Object.values(tenantStore.tenants).filter(t=>t.profile.status==='active').map(t=>'<option value="'+E(t.profile.id)+'" '+(tenantStore.active===t.profile.id?'selected':'')+'>'+E(t.profile.name)+'</option>').join('')+'</select>'+uiIcon('down',15)+'</div></div></div><div class="workspace-actions">'+localeSwitcher()+notificationButton()+(typeof authAccountMarkup==='function'?authAccountMarkup():'')+(!navigator.onLine?'<span class="offline-dot" title="Ngoại tuyến"></span>':'')+'</div></div>';
}
function journalFilterCount(){return Number(journalQuery!=='')+Number(journalPlot!=='all')+Number(filter!=='all')}
function journalFilterModal(){
 modal('Tìm và lọc nhật ký','<form id="journal-filter-form"><label class="field">Tìm kiếm<input name="query" placeholder="Ghi chú, vật tư, người làm..." value="'+E(journalQuery)+'"></label><div class="form-grid"><label class="field">Lô canh tác<select name="plot"><option value="all">Tất cả lô</option>'+db.plots.map(p=>'<option value="'+E(p.id)+'" '+(journalPlot===p.id?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select></label></div><label class="field">Hoạt động<select name="kind"><option value="all">Tất cả hoạt động</option>'+kinds.map(k=>'<option value="'+k[0]+'" '+(filter===k[0]?'selected':'')+'>'+k[2]+'</option>').join('')+'</select></label><div class="row"><button type="button" class="btn outline grow" data-clearjournal>Đặt lại</button><button class="btn grow">'+uiIcon('filter',18)+' Áp dụng</button></div></form>')
}
let journalPeriod="7";
function journalV3(){
 const base=new Date(selectedDay+'T12:00:00'),offset=(base.getDay()+6)%7,days=Array.from({length:7},(_,i)=>{let d=new Date(base);d.setDate(d.getDate()-offset+i);return day(d)});
 const list=db.entries.filter(e=>(inDatePeriod(e.date,journalPeriod,selectedDay))&&(filter==='all'||e.type===filter)&&(journalPlot==='all'||e.plot===journalPlot)&&[e.note,e.material,kind(e.type)[2],e.worker].join(' ').toLowerCase().includes(journalQuery.toLowerCase())).sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||''))),s=sums(list),n=journalFilterCount(),dateLabel=datePeriod(journalPeriod,selectedDay).map(fmt).filter((v,i,a)=>i===0||v!==a[0]).join(' – ');
 const groups=allDays?[...new Set(list.map(e=>e.date))]:[];
 const activeFilters=[journalQuery?trPlain('Từ khóa:')+' '+journalQuery:'',journalPlot!=='all'?plotName(journalPlot):''].filter(Boolean);
 return '<header class="journal-title"><div><h1>Nhật ký</h1><p>Hoạt động canh tác</p></div><button class="btn journal-add" data-new>'+uiIcon('plus',18)+' Ghi nhật ký</button></header>'+
 '<section class="journal-calendar"><div class="period-toolbar">'+periodButtons('journalperiod',journalPeriod)+'<input aria-label="Ngày tham chiếu" type="date" id="journal-date" value="'+E(selectedDay)+'"></div><div class="week-toolbar"><button class="calendar-arrow" data-week="-7" aria-label="Tuần trước">'+uiIcon('left',18)+'</button><div class="week-month"><span>'+uiIcon('calendar',17)+'</span><b>Tháng '+Number(selectedDay.slice(5,7))+' / '+selectedDay.slice(0,4)+'</b></div><button class="calendar-arrow" data-week="7" aria-label="Tuần sau">'+uiIcon('chevron',18)+'</button><button class="today-btn" data-today>Hôm nay</button></div><div class="week-days">'+days.map((d,i)=>'<button data-day="'+d+'" aria-label="'+fmt(d)+'" aria-pressed="'+(d===selectedDay)+'" class="'+(d===selectedDay&&!allDays?'selected ':'')+(d===today?'is-today ':'')+(db.entries.some(e=>e.date===d)?'has-entry':'')+'"><small>'+['T2','T3','T4','T5','T6','T7','CN'][i]+'</small><b>'+Number(d.slice(8))+'</b><i></i></button>').join('')+'</div></section>'+
 '<section class="journal-summary" aria-label="Tổng hợp theo bộ lọc"><div><span>Hoạt động</span><strong>'+list.length+'</strong></div><div><span>Chi phí</span><strong class="expense-value">'+money(s.expense)+'</strong></div><div><span>Thu nhập</span><strong class="income-value">'+money(s.income)+'</strong></div></section>'+
 '<section class="journal-results"><div class="journal-list-heading"><div><h2>'+E(trPlain(dateLabel))+'</h2><small>'+list.length+' hoạt động</small></div><div class="journal-tools"><button class="filter-button '+(n?'has-filter':'')+'" data-journalfilter aria-label="Tìm và lọc">'+uiIcon('filter',19)+'<span>Lọc</span>'+(n?'<b>'+n+'</b>':'')+'</button></div></div>'+
 '<div class="category-strip" aria-label="Lọc loại hoạt động"><button data-filter="all" class="'+(filter==='all'?'active':'')+'">Tất cả</button>'+kinds.map(k=>'<button data-filter="'+k[0]+'" class="'+(filter===k[0]?'active':'')+'">'+activityIcon(k[0],15)+' '+k[2]+'</button>').join('')+'</div>'+
 (activeFilters.length?'<div class="applied-filters">'+activeFilters.map(x=>'<span>'+E(x)+'</span>').join('')+'<button class="link" data-clearjournal>Xóa lọc</button></div>':'')+
 (list.length?'<div class="table-wrap journal-table"><table><thead><tr><th>Ngày / giờ</th><th>Hoạt động</th><th>Lô</th><th>Ghi chú / vật tư</th><th>Thu / chi</th><th>Thao tác</th></tr></thead><tbody>'+list.map(e=>'<tr><td>'+fmt(e.date)+'<small>'+E(e.time||'')+'</small></td><td><div class="row">'+activityIcon(e.type,18)+'<strong>'+E(kind(e.type)[2])+'</strong></div></td><td>'+E(plotName(e.plot))+'</td><td><strong>'+E(e.note||'—')+'</strong><small>'+E([e.material,e.worker].filter(Boolean).join(' · '))+'</small></td><td class="'+(e.direction==='income'?'income-value':'expense-value')+'">'+(Number(e.amount)?(e.direction==='income'?'+':'−')+money(e.amount):'—')+'</td><td><div class="row">'+(e.photo?'<button class="link" data-photo="'+E(e.id)+'">Ảnh</button>':'')+'<button class="link" data-edit="'+E(e.id)+'">Sửa</button><button class="link" data-delete="'+E(e.id)+'">Xóa</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="journal-empty"><h3>Không có nhật ký trong khoảng chọn</h3><button class="btn secondary" data-new>Ghi nhật ký</button></div>')+'</section><section class="card"><div class="panel-title"><h2>Công việc</h2><button class="btn secondary" data-addtask>＋ Thêm công việc</button></div>'+(db.tasks.length?'<div class="table-wrap"><table><thead><tr><th>Công việc</th><th>Lô</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>'+db.tasks.map(t=>'<tr><td><strong>'+E(t.name)+'</strong></td><td>'+E(plotName(t.plot))+'</td><td><label class="row"><input type="checkbox" data-task="'+E(t.id)+'" '+(t.done?'checked':'')+'> '+(t.done?'Hoàn thành':'Chờ xử lý')+'</label></td><td><button class="link" data-taskdelete="'+E(t.id)+'">Xóa</button></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">Chưa có công việc.</div>')+'</section>';
}
function entryCards(items,actions=true){
 if(!items.length)return '<div class="empty">Chưa có nhật ký.</div>';
 return items.slice().sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||''))).map(e=>{let k=kind(e.type),amount=Number(e.amount||0),meta=[e.material,e.quantity!=null?num(e.quantity)+' '+(e.unit||''):null,e.worker].filter(Boolean);
 return '<article class="activity-card"><div class="activity-icon activity-'+E(e.type)+'">'+activityIcon(e.type,21)+'</div><div class="activity-body"><div class="activity-head"><div class="grow"><strong>'+E(trPlain(k[2]))+'</strong><small>'+E(plotName(e.plot))+' · '+(!actions?fmt(e.date)+' ':'')+E(e.time||'')+'</small></div>'+(amount?'<span class="entry-money '+(e.direction==='income'?'income-value':'expense-value')+'">'+(e.direction==='income'?'+':'−')+money(amount)+'</span>':'')+'</div>'+(e.note?'<p>'+E(e.note)+'</p>':'')+(meta.length?'<div class="entry-meta">'+meta.map(v=>'<span>'+E(v)+'</span>').join('')+'</div>':'')+
 (e.photo?'<button class="activity-photo" data-photo="'+E(e.id)+'">'+uiIcon('photo',16)+' Xem hình ảnh</button>':'')+
 (actions?'<div class="activity-actions"><button data-edit="'+E(e.id)+'" aria-label="Sửa nhật ký">'+uiIcon('edit',15)+' Sửa</button><button class="activity-delete" data-delete="'+E(e.id)+'">Xóa</button></div>':'')+'</div></article>'}).join('')
}
function uxClick(d){
 if(d.journalperiod){journalPeriod=d.journalperiod;render();return true}
 if('journalfilter'in d){journalFilterModal();return true}
 if('clearjournal'in d){journalQuery='';journalPlot='all';filter='all';if($('#modal').open)$('#modal').close();render();return true}
 return false;
}
function uxSubmit(f,data){
 if(f.id==='journal-filter-form'){journalQuery=data.query.trim();journalPlot=data.plot;filter=data.kind;$('#modal').close();render();return true}return false;
}
