import GoogleProvider from 'next-auth/providers/google';
import policy from './auth-policy.cjs';
const {authReady,identityAllowed}=policy;
export const IS_ADMIN=false;
export const configured=()=>authReady(IS_ADMIN);
export const authOptions={
 secret:process.env.NEXTAUTH_SECRET,
 providers:[GoogleProvider({clientId:process.env.GOOGLE_CLIENT_ID||'',clientSecret:process.env.GOOGLE_CLIENT_SECRET||'',authorization:{params:{prompt:'select_account',scope:'openid email profile'}},checks:['pkce','state']})],
 session:{strategy:'jwt',maxAge:10*24*60*60},
 pages:{signIn:'/login',error:'/login'},
 callbacks:{
  async signIn({account,profile}){return account?.provider==='google'&&identityAllowed({googleSub:profile?.sub,emailVerified:profile?.email_verified===true,email:profile?.email},IS_ADMIN)},
  async jwt({token,account,profile}){if(account?.provider==='google'&&profile){token.googleSub=profile.sub;token.emailVerified=profile.email_verified===true;token.email=profile.email}return token},
  async session({session,token}){return identityAllowed(token,IS_ADMIN)?session:{expires:session.expires,user:null}}
 },
};
