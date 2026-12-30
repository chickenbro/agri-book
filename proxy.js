import {NextResponse} from 'next/server';
import {getToken} from 'next-auth/jwt';
import policy from './lib/auth-policy.cjs';
const IS_ADMIN=false;
export async function proxy(req){
 const path=req.nextUrl.pathname;
 if(path==='/login'||path.startsWith('/api/auth/'))return NextResponse.next();
 let authorized=false;
 if(policy.authReady(IS_ADMIN))try{const token=await getToken({req,secret:process.env.NEXTAUTH_SECRET,secureCookie:process.env.NEXTAUTH_URL?.startsWith('https://')});authorized=policy.identityAllowed(token,IS_ADMIN)}catch{}
 if(!authorized){
  if(path.startsWith('/api/'))return NextResponse.json({error:'AUTH_REQUIRED'},{status:401,headers:{'Cache-Control':'no-store'}});
  const url=req.nextUrl.clone();url.pathname='/login';url.search='';url.searchParams.set('next',path+req.nextUrl.search);
  const result=NextResponse.redirect(url);result.headers.set('Cache-Control','no-store');return result;
 }
 const result=NextResponse.next();result.headers.set('Cache-Control','private, no-store');return result;
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:js|css|png|jpg|jpeg|svg|webp|ico|woff2|webmanifest|html)$).*)','/api/:path*']};
