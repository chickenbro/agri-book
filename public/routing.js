/* Shared route adapter. Real Next pages use the Next router; standalone offline shell uses browser history. */
const CLIENT_ROUTES=['home','journal','farm','finance','iot','knowledge','diagnosis','tenants','ai','settings','menu'];
const ADMIN_ROUTES=['overview','tenants','members','fleet','audit','knowledge','governance'];
function safeSegment(v){try{return decodeURIComponent(v)}catch{return ''}}
function clientPath(id){return id==='home'?'/workspace':'/workspace/'+id}
function routePath(kind,path,hash=''){
 const clean=(path||'/').split('?')[0].replace(/\/+$/,'')||'/';
 const legacy=hash.startsWith('#')?hash.slice(1):'';
 if(kind==='admin'){
  const parts=(legacy.startsWith('admin')?legacy:clean).split('/').filter(Boolean);
  const id=parts[0]==='admin'?parts[1]:parts[0];
  return {screen:ADMIN_ROUTES.includes(id)?id:'overview'};
 }
 const parts=(legacy.startsWith('workspace')?legacy:clean).split('/').filter(Boolean);
 const id=parts[0]==='workspace'?parts[1]:parts[0];
 const screen=CLIENT_ROUTES.includes(id)?id:'home';
 return {screen,category:screen==='knowledge'&&parts[2]==='category'?safeSegment(parts[3]||''):'',article:screen==='knowledge'&&parts[2]==='article'?safeSegment(parts[3]||''):''};
}
function routeLegacy(kind,hash){
 if(!hash)return '';
 const r=routePath(kind,'/',hash);
 if(kind==='admin')return hash==='#admin'||hash.startsWith('#admin/')?'/'+r.screen:'';
 if(hash==='#workspace'||hash.startsWith('#workspace/'))return clientPath(r.screen)+(r.article?'/article/'+encodeURIComponent(r.article):r.category?'/category/'+encodeURIComponent(r.category):'');
 return '';
}
function navigatePath(path){
 if(typeof window!=='undefined'&&window.__AGRI_NAVIGATE){window.__AGRI_NAVIGATE(path);return}
 if(typeof history!=='undefined')history.pushState(null,'',path);
}
function externalApp(path){
 const configured=typeof window!=='undefined'&&window.__AGRI_EXTERNAL;
 if(!configured){toast('Chưa cấu hình URL ứng dụng tương ứng.');return false}
 try{const u=new URL(configured);if(!['https:','http:'].includes(u.protocol))throw Error();location.assign(new URL(path,u).href);return true}catch{toast('URL ứng dụng không hợp lệ.');return false}
}
if(typeof module!=='undefined')module.exports={routePath,routeLegacy,clientPath,CLIENT_ROUTES,ADMIN_ROUTES};
