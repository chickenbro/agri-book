import {getToken} from 'next-auth/jwt';
import {createHash} from 'node:crypto';
import policy from '../../../lib/auth-policy.cjs';
const IS_ADMIN=false;
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'METHOD_NOT_ALLOWED'})}
 const ready=policy.authReady(IS_ADMIN);
 if(!ready)return res.status(200).json({configured:false,authenticated:false});
 try{
  const token=await getToken({req,secret:process.env.NEXTAUTH_SECRET,secureCookie:process.env.NEXTAUTH_URL?.startsWith('https://')});
  if(!policy.identityAllowed(token,IS_ADMIN))return res.status(200).json({configured:true,authenticated:false});
  return res.status(200).json({configured:true,authenticated:true,account:{email:token.email,name:token.name||token.email,scope:createHash('sha256').update(token.googleSub).digest('hex').slice(0,32)}})
 }catch{return res.status(200).json({configured:true,authenticated:false})}
}
