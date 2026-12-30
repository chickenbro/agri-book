const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {routePath,routeLegacy,clientPath,CLIENT_ROUTES,ADMIN_ROUTES}=require('../public/routing.js');
assert.equal(routePath('client','/workspace/journal').screen,'journal');
assert.equal(routePath('client','/workspace/knowledge/article/robusta-pruning').article,'robusta-pruning');
assert.equal(routePath('client','/workspace/knowledge/category/soil').category,'soil');
assert.equal(routeLegacy('client','#workspace/knowledge/category/soil'),'/workspace/knowledge/category/soil');
assert.equal(routePath('admin','/fleet').screen,'fleet');
assert.equal(routeLegacy('admin','#admin/members'),'/members');
assert.equal(routePath('client','/unknown').screen,'home');
assert.equal(routePath('admin','/invalid').screen,'overview');
const kind="client",base=path.resolve(__dirname,'../pages');
for(const id of kind==='client'?CLIENT_ROUTES:ADMIN_ROUTES){const route=kind==='client'?clientPath(id):'/'+id;assert.ok(fs.existsSync(path.join(base,route,'index.jsx')),route)}
if(kind==='client'){assert.ok(!fs.existsSync(path.join(__dirname,'../public/admin.js')));assert.ok(!fs.readFileSync(path.join(__dirname,'../public/knowledge.js'),'utf8').includes('function adminKnowledge('));for(const type of ['article','category'])assert.ok(fs.existsSync(path.join(base,'workspace/knowledge',type,'[id].jsx')))}
console.log('PASS: native page route inventory, dynamic routes, legacy URLs and separation');

if(process.argv.includes('--built')){
 const manifest=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../.next/server/pages-manifest.json'),'utf8'));
 for(const route of ['/', '/login', ...CLIENT_ROUTES.map(clientPath), '/workspace/knowledge/article/[id]', '/workspace/knowledge/category/[id]', '/api/ai', '/api/auth/status'])assert.ok(manifest[route], 'Missing built route: '+route);
 console.log('PASS: compiled Next.js route manifest includes all workspace pages and AI API');
}
