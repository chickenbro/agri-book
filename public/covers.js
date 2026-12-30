/* Browser-local durable media store; no upload to a public unauthenticated server. */
const COVER_DEFAULT='/farm.jpg',COVER_DB='agribook-media-v1'+(typeof window!=='undefined'&&window.__AGRI_ACCOUNT?.scope?'-'+window.__AGRI_ACCOUNT.scope:''),COVER_MAX_BYTES=10*1024*1024;
let coverDatabase;
const coverCache=new Map(),coverPending=new Map(),coverFormState=new WeakMap();
function coverKey(kind,id){if(!['farm','blog'].includes(kind)||typeof id!=='string'||!id||id.length>180)throw Error('INVALID_MEDIA_ID');return kind+':'+id}
function coverOpenDB(){
 if(!coverDatabase)coverDatabase=new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined')return reject(Error('STORAGE_UNAVAILABLE'));
  const req=indexedDB.open(COVER_DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('covers'))req.result.createObjectStore('covers',{keyPath:'key'})};
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();coverDatabase=null};resolve(db)};
  req.onerror=()=>reject(req.error||Error('STORAGE_UNAVAILABLE'));req.onblocked=()=>reject(Error('STORAGE_BLOCKED'))
 }).catch(e=>{coverDatabase=null;throw e});
 return coverDatabase;
}
function coverImage(kind,id,cls='',alt=''){
 const key=coverKey(kind,id),url=coverCache.get(key)||COVER_DEFAULT;
 return '<img class="'+E(cls)+'" src="'+E(url)+'" alt="'+E(alt)+'" data-media-key="'+E(key)+'" decoding="async">';
}
function coverApply(key,url){
 if(typeof document==='undefined'||!document.querySelectorAll)return;
 document.querySelectorAll('[data-media-key]').forEach(img=>{if(img.dataset.mediaKey===key&&!img.dataset.coverStaged){img.src=url||COVER_DEFAULT}})
}
async function coverLoad(key){
 if(coverCache.has(key)){coverApply(key,coverCache.get(key));return}
 if(coverPending.has(key))return coverPending.get(key);
 const p=(async()=>{try{
  const db=await coverOpenDB(),rec=await new Promise((resolve,reject)=>{const req=db.transaction('covers','readonly').objectStore('covers').get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
  if(!coverCache.has(key)){const url=rec?.blob instanceof Blob&&['image/jpeg','image/png','image/webp'].includes(rec.blob.type)?URL.createObjectURL(rec.blob):'';coverCache.set(key,url);coverApply(key,url)}
 }catch{coverApply(key,'')}finally{coverPending.delete(key)}})();
 coverPending.set(key,p);return p;
}
function coverHydrate(){
 if(typeof document==='undefined'||!document.querySelectorAll)return;
 document.querySelectorAll('[data-media-key]').forEach(img=>{
  if(!img.dataset.coverStaged){const key=img.dataset.mediaKey;img.onerror=()=>{if(!img.src.endsWith(COVER_DEFAULT))img.src=COVER_DEFAULT};coverLoad(key)}
 });
}
async function coverWrite(key,blob){
 const db=await coverOpenDB();
 await new Promise((resolve,reject)=>{const tx=db.transaction('covers','readwrite');const store=tx.objectStore('covers');if(blob)store.put({key,blob,updatedAt:new Date().toISOString()});else store.delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('STORAGE_ERROR'));tx.onabort=()=>reject(tx.error||Error('STORAGE_ABORTED'))});
 const old=coverCache.get(key);if(old)URL.revokeObjectURL(old);
 const url=blob?URL.createObjectURL(blob):'';coverCache.set(key,url);coverApply(key,url);
}
function coverField(kind,id){
 // The image is keyed by entity ID; unsaved entities use a temporary default.
 return '<div class="cover-field"><div class="cover-field-head"><strong>Ảnh bìa</strong><small>JPG, PNG, WebP · tối đa 10 MB</small></div><div class="cover-preview">'+(id?coverImage(kind,id,'cover-preview-img','Ảnh bìa'):'<img class="cover-preview-img" src="/farm.jpg" alt="Ảnh bìa mặc định">')+'</div><div class="cover-field-actions"><label class="btn outline cover-file-label">Chọn ảnh<input class="cover-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Tải ảnh bìa"></label><button type="button" class="btn outline" data-coverreset>Dùng ảnh mặc định</button></div><small class="cover-status" role="status">Ảnh sẽ được lưu khi nhấn Lưu.</small></div>';
}
function coverStatus(form,message){const el=form?.querySelector('.cover-status');if(el)el.textContent=message}
function coverPreview(form,blob,removed=false){
 const img=form.querySelector('.cover-preview-img'),prev=img?.dataset.tempUrl;if(prev)URL.revokeObjectURL(prev);
 if(!img)return;img.dataset.coverStaged='true';delete img.dataset.tempUrl;
 if(blob){img.dataset.tempUrl=URL.createObjectURL(blob);img.src=img.dataset.tempUrl}else if(removed)img.src=COVER_DEFAULT;
}
async function coverCompress(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>COVER_MAX_BYTES||!file.size)throw Error('INVALID_IMAGE');
 const src=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=src;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error('INVALID_DIMENSIONS');
  // Preserve the uploaded image's ratio. CSS crops only the preview/cover area.
  const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.82));if(!blob||blob.size>1500000)throw Error('ENCODE_FAILED');return blob;
 }finally{URL.revokeObjectURL(src)}
}
function coverReady(form){if(coverFormState.get(form)?.pending){toast('Đang xử lý ảnh, vui lòng chờ.');return false}return true}
async function coverCommit(form,kind,id){
 const state=coverFormState.get(form);if(!state?.changed)return true;
 try{await coverWrite(coverKey(kind,id),state.blob);coverFormState.delete(form);toast(state.blob?'Đã lưu ảnh bìa':'Đã dùng ảnh mặc định');return true}
 catch{toast('Không lưu được ảnh bìa. Kiểm tra dung lượng và thử lại.');return false}
 finally{const img=form.querySelector?.('.cover-preview-img');if(img?.dataset.tempUrl){URL.revokeObjectURL(img.dataset.tempUrl);delete img.dataset.tempUrl}}
}
function coverEntity(kind,id){
 if(kind==='farm')return tenantStore.tenants[id]?.profile?.name;
 if(kind==='blog'&&typeof blogPosts!=='undefined'&&typeof adminMode!=='undefined'&&adminMode)return blogPosts.find(p=>p.id===id)?.vi?.title;
 return null;
}
function coverOnlyModal(kind,id){
 const title=coverEntity(kind,id);if(!title)return;
 modal('Cập nhật ảnh bìa','<form id="cover-only-form" data-kind="'+E(kind)+'" data-id="'+E(id)+'"><p class="cover-entity">'+E(title)+'</p>'+coverField(kind,id)+'<button class="btn full">Lưu ảnh bìa</button></form>');
 coverHydrate();
}
function coverClick(d,button){
 if('coverreset' in d){const form=button.closest('form');if(!form)return true;coverFormState.set(form,{changed:true,pending:false,blob:null});coverPreview(form,null,true);const f=form.querySelector('.cover-file');if(f)f.value='';coverStatus(form,'Sẽ dùng ảnh mặc định sau khi lưu.');return true}
 if(d.coverfarm){coverOnlyModal('farm',d.coverfarm);return true}
 if(d.coverblog){coverOnlyModal('blog',d.coverblog);return true}
 return false;
}
function coverSubmit(form){
 if(form.id!=='cover-only-form')return false;
 if(!coverReady(form)||!coverEntity(form.dataset.kind,form.dataset.id))return true;
 const btn=form.querySelector('button[type="submit"],button.btn.full');if(btn)btn.disabled=true;
 coverCommit(form,form.dataset.kind,form.dataset.id).then(ok=>{if(form.isConnected){if(ok){$('#modal').close();render()}else if(btn)btn.disabled=false}});return true;
}
if(typeof document!=='undefined'){
 document.addEventListener('change',async e=>{
  const input=e.target;if(!input.classList?.contains('cover-file')||!input.files?.[0])return;
  const form=input.closest('form');if(!form)return;const prior=coverFormState.get(form),state={changed:prior?.changed||false,blob:prior?.blob||null,pending:true};
  coverFormState.set(form,state);coverStatus(form,'Đang xử lý ảnh…');
  try{const blob=await coverCompress(input.files[0]);if(!form.isConnected||coverFormState.get(form)!==state)return;state.blob=blob;state.changed=true;state.pending=false;coverPreview(form,blob);coverStatus(form,'Đã sẵn sàng · '+Math.round(blob.size/1024)+' KB. Nhấn Lưu để cập nhật.')}
  catch{if(coverFormState.get(form)!==state)return;state.pending=false;coverStatus(form,'Ảnh không hợp lệ. Chọn JPG, PNG hoặc WebP dưới 10 MB.');input.value='';toast('Không thể xử lý ảnh đã chọn.')}
 });
 document.addEventListener('close',e=>{if(e.target.id==='modal'){for(const img of e.target.querySelectorAll('[data-temp-url]')){URL.revokeObjectURL(img.dataset.tempUrl);delete img.dataset.tempUrl}}},true);
}
if(typeof module!=='undefined')module.exports={coverKey,COVER_DEFAULT,COVER_MAX_BYTES};
