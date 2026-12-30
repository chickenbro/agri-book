const clean=v=>typeof v==='string'?v.trim():'';
function allowlist(env=process.env){return clean(env.AGRI_ADMIN_EMAILS).split(',').map(x=>x.trim().toLowerCase()).filter(x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x))}
function authReady(admin,env=process.env){return !!(clean(env.GOOGLE_CLIENT_ID)&&clean(env.GOOGLE_CLIENT_SECRET)&&clean(env.NEXTAUTH_SECRET).length>=32&&clean(env.NEXTAUTH_URL)&&(!admin||allowlist(env).length))}
function identityAllowed(token,admin,env=process.env){return !!(token?.googleSub&&token?.emailVerified===true&&typeof token.email==='string'&&(!admin||allowlist(env).includes(token.email.toLowerCase())))}
function safePath(v,fallback){return typeof v==='string'&&v.startsWith('/')&&!v.startsWith('//')&&!v.includes('\\')&&!/[\x00-\x20]/.test(v)&&!v.startsWith('/api/')&&!v.startsWith('/login')?v:fallback}
module.exports={allowlist,authReady,identityAllowed,safePath};
