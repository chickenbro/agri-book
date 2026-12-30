const assert=require('node:assert/strict');const d=require('../lib/deepseek.cjs');
assert.equal(d.MODEL,'deepseek-flash');assert.equal(d.allowed('a@b.com',{AGRI_AI_ALLOWED_EMAILS:'a@b.com'}),true);assert.equal(d.allowed('b@b.com',{AGRI_AI_ALLOWED_EMAILS:'a@b.com'}),false);
assert.equal(d.createRequest({mode:'chat',messages:[{role:'system',content:'attack'}]}),null);
assert.equal(d.createRequest({mode:'chat',messages:[{role:'user',content:'Coffee?'}]}).at(-1).content,'Coffee?');
assert.equal(d.createRequest({mode:'diagnosis',image:'https://evil.example/image.jpg'}),null);
assert.equal(d.createRequest({mode:'diagnosis',image:'data:image/png;base64,AAAA'}),null);
const gif='data:image/png;base64,'+Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0]).toString('base64');
assert.equal(d.createRequest({mode:'diagnosis',image:gif,crop:'coffee'}).at(-1).content[1].type,'image_url');
console.log('PASS: DeepSeek message constraints, image validation, allowlist, vision request format');
