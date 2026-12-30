import {getToken} from 'next-auth/jwt';
import policy from '../../../lib/auth-policy.cjs';
import deepseek from '../../../lib/deepseek.cjs';
export const config={api:{bodyParser:{sizeLimit:'3mb'}},maxDuration:60};
const buckets=new Map();
function take(id){const now=Date.now();for(const [k,v] of buckets)if(v.until<=now)buckets.delete(k);const b=buckets.get(id)||{until:now+60000,count:0};if(b.count>=6||buckets.size>=5000&&!buckets.has(id))return false;b.count++;buckets.set(id,b);return true}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 let token;try{token=await getToken({req,secret:process.env.NEXTAUTH_SECRET,secureCookie:process.env.NEXTAUTH_URL?.startsWith('https://')})}catch{}
 if(!policy.authReady(false)||!policy.identityAllowed(token,false))return res.status(401).json({error:'AUTH_REQUIRED'});
 const configured=!!process.env.DEEPSEEK_API_KEY?.trim(),permitted=deepseek.allowed(token.email);
 if(req.method==='GET')return res.status(200).json({configured,permitted,model:deepseek.MODEL,vision:true});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'METHOD_NOT_ALLOWED'})}
 if(!configured)return res.status(503).json({error:'AI_NOT_CONFIGURED'});
 if(!permitted)return res.status(403).json({error:'AI_ACCESS_DENIED'});
 const origin=req.headers.origin;
 if(origin&&!deepseek.originAllowed(origin,req.headers.host,process.env.NEXTAUTH_URL,process.env.VERCEL==='1'))return res.status(403).json({error:'INVALID_ORIGIN'});
 const messages=deepseek.createRequest(req.body);if(!messages)return res.status(400).json({error:'INVALID_INPUT'});
 if(!take(token.googleSub))return res.status(429).json({error:'RATE_LIMIT'});
 try{
  const response=await fetch('https://api.deepseek.com/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.DEEPSEEK_API_KEY.trim()},body:JSON.stringify({model:deepseek.MODEL,messages,max_tokens:deepseek.tokenLimit(req.body.mode),thinking:{type:'disabled'},stream:false}),signal:AbortSignal.timeout(45000)});
  if(!response.ok){console.warn('DeepSeek upstream rejected request',{status:response.status,mode:req.body.mode});return res.status(response.status===429?429:502).json({error:response.status===401||response.status===403?'PROVIDER_AUTH':response.status===402?'PROVIDER_BALANCE':response.status===429?'RATE_LIMIT':response.status===400||response.status===422?'PROVIDER_BAD_REQUEST':'PROVIDER_ERROR'});}
  const data=await response.json(),answer=data.choices?.[0]?.message?.content;
  if(typeof answer!=='string'||!answer.trim())return res.status(502).json({error:'EMPTY_RESPONSE'});
  return res.status(200).json({answer:answer.trim().slice(0,16000),model:deepseek.MODEL,source:'deepseek'});
 }catch(e){console.warn('DeepSeek upstream unavailable',{name:e?.name});return res.status(502).json({error:e?.name==='TimeoutError'?'PROVIDER_TIMEOUT':'PROVIDER_UNAVAILABLE'})}
}
