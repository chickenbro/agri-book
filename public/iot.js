/* v0.5 — device-scoped monitoring, traceable observations and soil analysis. */
const iotInfo={
 moisture:{icon:'water',color:'blue',meaning:'Tỷ lệ độ ẩm do thiết bị báo cáo. Để diễn giải theo hàm lượng nước thể tích (VWC), cần biết phương pháp hiệu chuẩn của đầu dò.',check:'Đối chiếu với loại đất, độ sâu đặt đầu dò và quan sát thực địa.'},
 soilTemp:{icon:'iot',color:'amber',meaning:'Nhiệt độ tại vị trí đầu dò trong đất, tính theo °C.',check:'So sánh các lần đo tại cùng độ sâu và thời điểm.'},
 airTemp:{icon:'iot',color:'amber',meaning:'Nhiệt độ không khí tại vị trí lắp cảm biến, tính theo °C.',check:'Đặt đầu dò trong nơi thông thoáng, có chắn bức xạ trực tiếp.'},
 humidity:{icon:'water',color:'blue',meaning:'Độ ẩm tương đối của không khí (%RH).',check:'Diễn giải cùng nhiệt độ không khí và điều kiện đo.'},
 ph:{icon:'leaf',color:'violet',meaning:'Chỉ số pH biểu thị tính axit hoặc kiềm của mẫu. pH là thang logarit, không phải phần trăm.',check:'Ghi phương pháp đo và dung dịch hiệu chuẩn; không so sánh trực tiếp các phương pháp khác nhau.'},
 ec:{icon:'iot',color:'teal',meaning:'Độ dẫn điện của môi trường đo, đơn vị mS/cm. EC phản ánh khả năng dẫn điện tổng thể, không nhận diện riêng từng chất dinh dưỡng.',check:'Cần biết phương pháp đo, nhiệt độ và độ ẩm mẫu trước khi kết luận.'}
};
let iotTab='overview',iotDetail='',iotRange='day',iotSource='all',iotLabPlot='all',iotSample='';
const iotFinite=v=>typeof v==='number'&&Number.isFinite(v);
function iotReset(){iotTab='overview';iotDetail='';iotRange='day';iotSource='all';iotLabPlot='all';iotSample='';sensorMetric='moisture'}
function iotRows(id,range='all',source='all',now=Date.now()){
 const anchor=new Date(now+7*3600000).toISOString().slice(0,10);const cutoff=['day','7','month','year'].includes(range)?Date.parse(datePeriod(range,anchor)[0]+'T00:00:00+07:00'):range==='all'?-Infinity:now-Number(range)*3600000;
 return db.readings.filter(r=>r.device===id&&(source==='all'||r.source===source)&&Date.parse(r.at)>=cutoff&&Date.parse(r.at)<=now).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
}
function iotStats(rows,key){
 const values=rows.filter(r=>iotFinite(r[key]));
 if(!values.length)return null;
 let n=values.length,min=Infinity,max=-Infinity,sum=0;
 for(const r of values){min=Math.min(min,r[key]);max=Math.max(max,r[key]);sum+=r[key]}
 return {n,min,max,avg:sum/n,latest:values[n-1],delta:n>1?values[n-1][key]-values[0][key]:null};
}
function iotLimit(d,key,v){
 if(!iotFinite(v))return ['neutral','Chưa có dữ liệu'];
 if(key==='moisture')return v<d.low?['warning','Dưới ngưỡng']:v>d.high?['warning','Trên ngưỡng']:['good','Trong ngưỡng cài đặt'];
 if(key==='airTemp')return v>d.tempMax?['warning','Vượt ngưỡng']:['good','Trong ngưỡng cài đặt'];
 return ['neutral','Chưa đặt ngưỡng'];
}
function iotStamp(at){return at?new Date(at).toLocaleString(currentLocale(),{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Chưa có bản đo'}
function iotAge(at){if(!at)return 'Chưa đo';const m=Math.max(0,Math.floor((Date.now()-Date.parse(at))/60000));return m<1?'Vừa ghi':m<60?m+' phút trước':m<1440?Math.floor(m/60)+' giờ trước':Math.floor(m/1440)+' ngày trước'}
function iotValue(v,u=''){return iotFinite(v)?num(v)+(u?' '+u:''):'—'}
function iotDeviceCard(d){
 const rows=iotRows(d.id),r=rows.at(-1),mo=iotStats(rows,'moisture')?.latest,t=iotStats(rows,'airTemp')?.latest;
 const alerts=deviceAlerts().filter(a=>a.device===d.id).length;
 return '<article class="iot-station"><div class="iot-station-head"><span class="station-icon">'+uiIcon('iot',23)+'</span><div class="grow"><h3>'+E(d.name)+'</h3><small>'+E(d.code)+' · '+E(plotName(d.plot))+'</small></div><span class="iot-chip neutral">'+(d.mode==='simulation'?'Mô phỏng':'Chờ bộ thu dữ liệu')+'</span></div><div class="station-values"><div><small>Ẩm đất</small><b>'+iotValue(mo?.moisture,'%')+'</b></div><div><small>Nhiệt độ KK</small><b>'+iotValue(t?.airTemp,'°C')+'</b></div><div><small>Bản đo</small><b>'+rows.length+'</b></div></div><div class="station-foot"><small>'+(r?E(trPlain(iotAge(r.at)))+' · '+labelSource(r.source):'Chưa đo')+(alerts?' · '+alerts+' cảnh báo':'')+'</small><button class="btn secondary" data-iotdevice="'+E(d.id)+'">Chi tiết '+uiIcon('chevron',15)+'</button></div></article>';
}
function iotTabs(){return '<nav class="iot-tabs" aria-label="Mục IoT">'+[['overview','Tổng quan'],['devices','Thiết bị'],['lab','Đất & dinh dưỡng']].map(([id,l])=>'<button data-iottab="'+id+'" aria-pressed="'+(iotTab===id)+'" class="'+(iotTab===id?'active':'')+'">'+l+'</button>').join('')+'</nav>'}
function iotMetricCard(d,m,rows){
 const [k,label,u]=m,info=iotInfo[k],s=iotStats(rows,k),r=s?.latest,status=iotLimit(d,k,r?.[k]),selected=sensorMetric===k;
 return '<button class="iot-measure '+info.color+(selected?' chosen':'')+'" data-iotmetric="'+k+'" aria-pressed="'+selected+'"><div class="measure-head"><span class="measure-icon">'+uiIcon(info.icon,20)+'</span><span>'+label+'</span>'+uiIcon('chevron',14)+'</div><div class="measure-number">'+iotValue(r?.[k])+' <small>'+(r?u:'')+'</small></div><span class="iot-measure-status '+status[0]+'">'+(r?status[1]:'Chưa đo')+'</span><span class="measure-source">'+(r?labelSource(r.source)+' · '+iotAge(r.at):'—')+'</span></button>';
}
function iotChart(rows,key,d){
 const m=sensorMetrics.find(m=>m[0]===key),points=rows.filter(r=>iotFinite(r[key]));
 if(!points.length)return '<div class="iot-nochart">'+uiIcon('iot',32)+'<strong>Chưa có bản đo trong phạm vi này</strong><span>Đổi khoảng thời gian hoặc nguồn dữ liệu.</span></div>';
 const W=600,H=242,L=48,R=15,T=15,B=38,PW=W-L-R,PH=H-T-B,first=Date.parse(points[0].at),last=Date.parse(points.at(-1).at),timeSpan=last-first;
 const limits=key==='moisture'?[d.low,d.high]:key==='airTemp'?[d.tempMax]:[];
 let st=iotStats(points,key),vmin=Math.min(st.min,...limits),vmax=Math.max(st.max,...limits);
 const pad=Math.max((vmax-vmin)*.12,(key==='ph'||key==='ec')?.1:1);
 let min=vmin-pad,max=vmax+pad;if(['moisture','humidity','ph','ec'].includes(key))min=Math.max(0,min);if(['moisture','humidity'].includes(key))max=Math.min(100,max);if(key==='ph')max=Math.min(14,max);
 if(max<=min)max=min+1;
 const x=p=>L+(timeSpan?(Date.parse(p.at)-first)/timeSpan:.5)*PW,y=v=>T+(max-v)/(max-min)*PH;
 const fmtTick=v=>Number(v.toFixed(key==='ph'||key==='ec'?2:1)).toLocaleString(currentLocale());
 let ticks=Array.from({length:5},(_,i)=>max-(max-min)*i/4);
 let grid=ticks.map(v=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#e1e9e5" stroke-dasharray="3 4"/><text x="'+(L-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+fmtTick(v)+'</text>').join('');
 let band=key==='moisture'?'<rect x="'+L+'" y="'+y(d.high)+'" width="'+PW+'" height="'+Math.max(0,y(d.low)-y(d.high))+'" fill="#e8f4e8"/>':'';
 let refs=limits.map(v=>'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#b58b4a" stroke-dasharray="6 4"/>').join('');
 // Split by source: never imply continuous observations across provenance changes.
 let groups=[];for(const p of points){if(!groups.length||groups.at(-1)[0].source!==p.source)groups.push([]);groups.at(-1).push(p)}
 let lines=groups.map(g=>'<polyline points="'+g.map(p=>x(p)+','+y(p[key])).join(' ')+'" fill="none" stroke="'+(g[0].source==='simulation'?'#749685':'#176b52')+'" stroke-width="2.4" '+(g[0].source==='simulation'?'stroke-dasharray="5 3"':'')+' stroke-linecap="round" stroke-linejoin="round"/>').join('');
 let dots=points.map(p=>'<circle cx="'+x(p)+'" cy="'+y(p[key])+'" r="'+(points.length>100?1.6:3.5)+'" fill="'+(p.source==='simulation'?'#749685':'#176b52')+'"><title>'+E(iotStamp(p.at)+' · '+iotValue(p[key],m[2])+' · '+trPlain(labelSource(p.source)))+'</title></circle>').join('');
 let labels=(timeSpan?[first,first+timeSpan/2,last]:[first]).map((t,i,a)=>'<text x="'+(a.length===1?L+PW/2:L+PW*i/(a.length-1))+'" y="'+(H-12)+'" text-anchor="'+(a.length===1?'middle':i===0?'start':i===2?'end':'middle')+'">'+E(new Date(t).toLocaleString(currentLocale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))+'</text>').join('');
 return '<div class="iot-chart-wrap"><svg class="iot-chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Biểu đồ '+m[1]+' theo thời gian, đơn vị '+m[2]+'">'+band+grid+refs+lines+dots+labels+'</svg></div><div class="iot-legend"><span><i class="solid"></i>Nhập tay</span><span><i class="dashed"></i>Mô phỏng</span>'+(limits.length?'<span><i class="threshold"></i>Ngưỡng cài đặt</span>':'')+'</div>';
}
function iotTrend(d,detail=false){
 const m=sensorMetrics.find(m=>m[0]===sensorMetric)||sensorMetrics[0],rows=iotRows(d.id,iotRange,iotSource),s=iotStats(rows,m[0]),info=iotInfo[m[0]];
 return '<section class="iot-panel trend-panel"><div class="iot-panel-head"><div><h2>'+m[1]+'</h2><small>'+E(d.name)+' · '+m[2]+'</small></div><select id="iot-source" aria-label="Nguồn bản đo"><option value="all" '+(iotSource==='all'?'selected':'')+'>Mọi nguồn</option><option value="manual" '+(iotSource==='manual'?'selected':'')+'>Nhập tay</option><option value="simulation" '+(iotSource==='simulation'?'selected':'')+'>Mô phỏng</option></select></div><div class="iot-periods">'+[['day','Ngày'],['7','7 ngày'],['month','Tháng'],['year','Năm']].map(([id,l])=>'<button data-iotrange="'+id+'" aria-pressed="'+(iotRange===id)+'" class="'+(iotRange===id?'active':'')+'">'+l+'</button>').join('')+'</div>'+ (s?'<div class="trend-current"><strong>'+iotValue(s.latest[m[0]],m[2])+'</strong><div><span>'+E(iotStamp(s.latest.at))+'</span><small>'+labelSource(s.latest.source)+' · '+s.n+' điểm đo</small></div></div>':'')+iotChart(rows,m[0],d)+'<div class="iot-stat-strip">'+[['Thấp nhất',s?.min],['Trung bình',s?.avg],['Cao nhất',s?.max]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+iotValue(v,m[2])+'</strong></div>').join('')+'</div><details class="iot-science" '+(detail?'open':'')+'><summary>Ý nghĩa & cách đọc chỉ số</summary><p>'+E(trPlain(info.meaning))+'</p><p>'+E(trPlain(info.check))+'</p><small>Thống kê tính theo các bản đo đã chọn, không phải trung bình theo thời gian. Không nội suy dữ liệu thiếu.</small></details></section>';
}
function iotHistory(d){
 const rows=iotRows(d.id,iotRange,iotSource).slice().reverse();
 return '<section class="iot-panel"><div class="iot-panel-head"><div><h2>Lịch sử đo</h2><small>'+rows.length+' bản ghi trong phạm vi · hiển thị 30 gần nhất</small></div><button class="link" data-iotcsv>CSV ↓</button></div>'+(rows.length?'<div class="iot-history">'+rows.slice(0,30).map(r=>'<div class="iot-history-row"><div class="iot-history-time"><strong>'+E(iotStamp(r.at))+'</strong><span class="iot-chip neutral">'+labelSource(r.source)+'</span></div><div class="iot-history-values">'+sensorMetrics.filter(m=>iotFinite(r[m[0]])).map(m=>'<span><small>'+m[1]+'</small><b>'+iotValue(r[m[0]],m[2])+'</b></span>').join('')+'</div></div>').join('')+'</div>':'<div class="empty">Không có bản đo.</div>')+'</section>';
}
function iotLab(){
 const list=db.nutrients.filter(r=>iotLabPlot==='all'||r.plot===iotLabPlot).sort((a,b)=>b.date.localeCompare(a.date)),sample=list.find(r=>r.id===iotSample)||list[0];
 return '<div class="iot-panel"><div class="iot-panel-head"><div><h2>Phân tích mẫu đất</h2><small>Trung lượng và vi lượng · mg/kg</small></div><button class="btn secondary" data-addnutrient>＋ Nhập mẫu</button></div><label class="field">Lô canh tác<select id="iot-lab-plot"><option value="all">Tất cả lô</option>'+db.plots.map(p=>'<option value="'+E(p.id)+'" '+(iotLabPlot===p.id?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select></label>'+(sample?'<label class="field">Phiếu đo<select id="iot-lab-sample">'+list.map(r=>'<option value="'+E(r.id)+'" '+(sample.id===r.id?'selected':'')+'>'+E(fmt(r.date)+' · '+plotName(r.plot))+'</option>').join('')+'</select></label><div class="lab-provenance"><strong>'+E(plotName(sample.plot))+' · '+E(fmt(sample.date))+'</strong><span>'+(sample.method==='lab'?'Phân tích mẫu đất':'Thiết bị đã hiệu chuẩn')+'</span><small>'+E(sample.source)+'</small><button class="link" data-editnutrient="'+E(sample.id)+'">Xem / sửa phiếu ›</button></div>':'<div class="empty">Chưa có phiếu phân tích cho lô này.</div>')+
 [['Trung lượng',nutrientMetrics.slice(0,3)],['Vi lượng',nutrientMetrics.slice(3)]].map(([title,metrics])=>'<h3 class="iot-section-label">'+title+'</h3><div class="iot-lab-grid">'+metrics.map(([k,short,label])=>'<button class="lab-element" data-iotnutrient="'+k+'" '+(!sample?'disabled':'')+'><span class="element-symbol">'+short+'</span><span>'+label+'</span><strong>'+iotValue(sample?.[k])+'</strong><small>'+(iotFinite(sample?.[k])?'mg/kg':'Chưa đo')+'</small></button>').join('')+'</div>').join('')+'<div class="iot-notice"><strong>Diễn giải kết quả</strong><p>Kết quả phụ thuộc phương pháp lấy mẫu và phân tích. Không tự suy ra thiếu/thừa hoặc lượng phân bón từ pH, EC hay một giá trị mg/kg đơn lẻ. Cần ngưỡng tham chiếu phù hợp cây trồng, loại đất và phương pháp phân tích.</p></div></div>';
}
function iotOverview(){
 const d=db.devices.find(d=>d.id===sensorDevice)||db.devices.find(d=>iotRows(d.id).some(r=>iotFinite(r.moisture)))||db.devices[0],alerts=deviceAlerts(),n=db.devices.length;
 return '<section class="iot-fleet-summary"><div class="fleet-icon">'+uiIcon('iot',27)+'</div><div class="grow"><strong>Quan trắc nông trại</strong><small>'+E(db.farm)+' · Chưa kết nối bộ thu dữ liệu</small></div><span class="iot-chip fleet-demo">Mô phỏng</span><div class="fleet-counts"><div><strong>'+n+'</strong><small>Thiết bị</small></div><div><strong>'+db.devices.filter(d=>d.mode==='simulation').length+'</strong><small>Mô phỏng</small></div><div><strong>'+alerts.length+'</strong><small>Cảnh báo</small></div></div></section>'+
 (d?'<div class="iot-panel-head iot-overview-select"><div><h2>Chỉ số cảm biến</h2><small>Giá trị gần nhất theo từng chỉ số</small></div><select id="iot-device-select" aria-label="Chọn trạm quan trắc">'+db.devices.map(x=>'<option value="'+E(x.id)+'" '+(d.id===x.id?'selected':'')+'>'+E(x.name)+'</option>').join('')+'</select></div><div class="iot-measure-grid">'+sensorMetrics.map(m=>iotMetricCard(d,m,iotRows(d.id))).join('')+'</div><button class="iot-open-detail" data-iotdevice="'+E(d.id)+'">Phân tích chi tiết '+E(d.name)+uiIcon('chevron',19)+'</button>'+iotTrend(d):'<div class="iot-panel empty">Chưa có thiết bị. <button class="btn secondary" data-adddevice>Đăng ký thiết bị</button></div>')+
 '<section class="iot-panel"><div class="iot-panel-head"><div><h2>Cảnh báo theo ngưỡng</h2><small>Bản đo gần nhất theo chỉ số · ngưỡng do người dùng đặt</small></div><span class="iot-chip '+(alerts.length?'warning':'neutral')+'">'+alerts.length+'</span></div>'+(alerts.length?alerts.map(a=>'<div class="iot-alert"><strong>'+E(a.name)+'</strong><p>'+E(trPlain(a.text))+'</p><small>'+labelSource(a.source)+' · '+E(iotStamp(a.at))+'</small></div>').join(''):'<div class="iot-safe">Không phát hiện vượt ngưỡng trên các chỉ số có dữ liệu.</div>')+'</section><div class="iot-panel-head"><h2>Trạm quan trắc</h2><button class="link" data-iottab="devices">Tất cả ›</button></div><div class="iot-device-grid">'+db.devices.map(iotDeviceCard).join('')+'</div><button class="iot-lab-link" data-iottab="lab"><span class="station-icon">'+uiIcon('leaf',24)+'</span><div><strong>Đất & dinh dưỡng</strong><small>'+db.nutrients.length+' phiếu phân tích · trung & vi lượng</small></div>'+uiIcon('chevron',20)+'</button>';
}
function iotDeviceDetail(d){
 const rows=iotRows(d.id),r=rows.at(-1);
 return '<div class="iot-detail-top"><button class="link" data-iotback>'+uiIcon('left',18)+' Thiết bị IoT</button><span class="iot-chip neutral">'+(d.mode==='simulation'?'Mô phỏng':'Chờ bộ thu dữ liệu')+'</span></div><div class="iot-detail-title"><span class="station-icon">'+uiIcon('iot',29)+'</span><div><h1>'+E(d.name)+'</h1><p>'+E(d.code)+' · '+E(plotName(d.plot))+'</p></div></div><div class="iot-device-meta"><span><small>Lần ghi gần nhất</small><strong>'+E(trPlain(iotStamp(r?.at)))+'</strong></span><span><small>Kết nối</small><strong>Chưa có bộ thu dữ liệu</strong></span></div><div class="iot-detail-actions"><button class="btn" data-record="'+E(d.id)+'">＋ Nhập chỉ số</button>'+(d.mode==='simulation'?'<button class="btn secondary" data-simulate="'+E(d.id)+'">Mô phỏng đo</button>':'')+'<button class="btn outline" data-editdevice="'+E(d.id)+'">'+uiIcon('settings',18)+' Cấu hình</button></div><div class="iot-panel-head"><h2>Chỉ số gần nhất</h2><small>Chọn để phân tích</small></div><div class="iot-measure-grid">'+sensorMetrics.map(m=>iotMetricCard(d,m,rows)).join('')+'</div>'+iotTrend(d,true)+iotHistory(d);
}
function iotPageV5(){
 const detail=db.devices.find(d=>d.id===iotDetail);
 if(detail)return iotDeviceDetail(detail);
 return heading('Thiết bị IoT','Quan trắc môi trường và mẫu đất','<button class="btn" data-adddevice>'+uiIcon('plus',16)+' Thiết bị</button>')+iotTabs()+(iotTab==='lab'?iotLab():iotTab==='devices'?'<div class="iot-panel-head"><div><h2>Thiết bị đã đăng ký</h2><small>'+db.devices.length+' trạm · dữ liệu theo nông hộ</small></div></div><div class="iot-device-grid">'+(db.devices.length?db.devices.map(iotDeviceCard).join(''):'<div class="iot-panel empty">Chưa có thiết bị.</div>')+'</div>':iotOverview());
}
function iotClick(d){
 if(d.iottab){iotTab=d.iottab;iotDetail='';render();scrollTo(0,0);return true}
 if(d.iotdevice){if(db.devices.some(x=>x.id===d.iotdevice)){iotDetail=d.iotdevice;sensorDevice=d.iotdevice;let rows=iotRows(d.iotdevice);if(!iotStats(rows,sensorMetric))sensorMetric=sensorMetrics.find(m=>iotStats(rows,m[0]))?.[0]||'moisture';render();scrollTo(0,0)}return true}
 if('iotback'in d){iotDetail='';render();scrollTo(0,0);return true}
 if(d.iotmetric){sensorMetric=d.iotmetric;render();return true}
 if(d.iotrange){iotRange=d.iotrange;render();return true}
 if('iotcsv'in d){downloadCsv(iotRows(iotDetail,iotRange,iotSource));return true}
 if(d.iotnutrient){const r=db.nutrients.filter(r=>iotLabPlot==='all'||r.plot===iotLabPlot).sort((a,b)=>b.date.localeCompare(a.date));const s=r.find(r=>r.id===iotSample)||r[0];if(s){const m=nutrientMetrics.find(m=>m[0]===d.iotnutrient);modal(m[1]+' · '+m[2],'<div class="iot-element-detail"><div class="element-symbol">'+m[1]+'</div><strong>'+iotValue(s[m[0]],'mg/kg')+'</strong><p>'+E(plotName(s.plot))+' · '+E(fmt(s.date))+'</p></div><div class="iot-notice"><strong>Thông tin mẫu đo</strong><p>'+E(s.source)+'</p><p>'+ (s.method==='lab'?'Phân tích mẫu đất':'Thiết bị đã hiệu chuẩn')+'</p></div><p class="muted">Chưa có ngưỡng tham chiếu theo cây trồng và phương pháp đo. Không thể kết luận thiếu hoặc thừa từ kết quả này.</p><button class="btn full" data-editnutrient="'+E(s.id)+'">Xem phiếu phân tích</button>')}return true}
 return false;
}
function iotChange(el){
 if(el.id==='iot-device-select'){sensorDevice=el.value;let rows=iotRows(el.value);if(!iotStats(rows,sensorMetric))sensorMetric=sensorMetrics.find(m=>iotStats(rows,m[0]))?.[0]||'moisture'}
 else if(el.id==='iot-source')iotSource=el.value;
 else if(el.id==='iot-lab-plot'){iotLabPlot=el.value;iotSample=''}
 else if(el.id==='iot-lab-sample')iotSample=el.value;
 else return false;
 render();return true;
}
