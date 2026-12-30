/* Client-side table paging. The underlying datasets remain available for reports and exports. */
const TABLE_PAGE_SIZE=10;
function paginateTables(){
 if(typeof document==='undefined'||!document.querySelectorAll)return;
 document.querySelectorAll('table').forEach(table=>{
  if(table.dataset.paged==='1'||!table.tBodies?.length)return;
  const rows=Array.from(table.tBodies).flatMap(b=>Array.from(b.rows));if(!rows.length||rows.length===1&&rows[0].cells[0]?.colSpan>1)return;
  table.dataset.paged='1';let size=TABLE_PAGE_SIZE,page=1;
  const nav=document.createElement('div');nav.className='table-pagination';nav.setAttribute('role','navigation');nav.setAttribute('aria-label','Phân trang bảng');
  const info=document.createElement('span');info.className='pagination-info';
  const controls=document.createElement('div');controls.className='pagination-controls';
  const sel=document.createElement('select');sel.setAttribute('aria-label','Số dòng mỗi trang');[10,25,50].forEach(n=>{let o=document.createElement('option');o.value=n;o.textContent=n+' / trang';sel.append(o)});
  const button=(label,aria)=>{const b=document.createElement('button');b.type='button';b.className='pagination-btn';b.textContent=label;b.setAttribute('aria-label',aria);return b};
  const prev=button('‹','Trang trước'),next=button('›','Trang sau'),number=document.createElement('span');number.className='pagination-number';
  function update(){const total=Math.max(1,Math.ceil(rows.length/size));page=Math.min(Math.max(1,page),total);const start=(page-1)*size;rows.forEach((r,i)=>{r.hidden=i<start||i>=start+size});info.textContent=(start+1)+'–'+Math.min(start+size,rows.length)+' / '+rows.length+' dòng';number.textContent=page+' / '+total;prev.disabled=page===1;next.disabled=page===total}
  prev.onclick=()=>{page--;update()};next.onclick=()=>{page++;update()};sel.onchange=()=>{size=Number(sel.value);page=1;update()};
  controls.append(sel,prev,number,next);nav.append(info,controls);const wrap=table.closest('.table-wrap');(wrap||table).insertAdjacentElement('afterend',nav);update()
 });
}
if(typeof module!=='undefined')module.exports={TABLE_PAGE_SIZE};

/* Calendar periods: the chosen date anchors day, trailing 7 days, calendar month and year. */
function datePeriod(mode,anchor){
 const d=new Date(anchor+'T12:00:00Z'),iso=x=>x.toISOString().slice(0,10);
 if(mode==='7'){d.setUTCDate(d.getUTCDate()-6);return [iso(d),anchor]}
 if(mode==='month')return [anchor.slice(0,7)+'-01',iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0,12)))];
 if(mode==='year')return [anchor.slice(0,4)+'-01-01',anchor.slice(0,4)+'-12-31'];
 return [anchor,anchor];
}
function inDatePeriod(date,mode,anchor){const [from,to]=datePeriod(mode,anchor);return date>=from&&date<=to}
function periodButtons(key,value){return '<div class="period-tabs" role="group" aria-label="Khoảng thời gian">'+[['day','Ngày','Day'],['7','7 ngày','7 days'],['month','Tháng','Month'],['year','Năm','Year']].map(([id,vi,en])=>'<button type="button" data-'+key+'="'+id+'" class="'+(value===id?'active':'')+'" aria-pressed="'+(value===id)+'">'+(locale==='en'?en:vi)+'</button>').join('')+'</div>'}
if(typeof module!=='undefined')Object.assign(module.exports,{datePeriod,inDatePeriod});
