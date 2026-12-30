import Head from 'next/head';
import {useEffect,useState} from 'react';
import {signIn} from 'next-auth/react';
import {useRouter} from 'next/router';
const admin=false;
const fallback=admin?'/overview':'/workspace';
function safeNext(v){return typeof v==='string'&&v.startsWith('/')&&!v.startsWith('//')&&!v.includes('\\')&&!/[\x00-\x20]/.test(v)&&!v.startsWith('/api/')&&!v.startsWith('/login')?v:fallback}
function GoogleMark(){return <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.65-.35-3.91H24v7.4h11a9.4 9.4 0 0 1-4.08 6.17v5.13h6.61c3.87-3.57 6.08-8.82 6.08-14.79z"/><path fill="#34A853" d="M24 44c5.51 0 10.12-1.83 13.5-4.96l-6.61-5.13c-1.83 1.23-4.18 1.95-6.89 1.95-5.33 0-9.84-3.6-11.45-8.43H5.74v5.29A20.4 20.4 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.55 27.43a12.2 12.2 0 0 1 0-6.86v-5.29H5.74a20.02 20.02 0 0 0 0 17.44l6.81-5.29z"/><path fill="#EA4335" d="M24 12.14c3.01 0 5.72 1.03 7.85 3.07l5.89-5.89C34.1 5.98 29.49 4 24 4A20.4 20.4 0 0 0 5.74 15.28l6.81 5.29c1.61-4.83 6.12-8.43 11.45-8.43z"/></svg>}
function Lock(){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>}
function Arrow(){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}
export default function Login(){
 const router=useRouter();
 const [status,setStatus]=useState(null),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{if(!router.isReady)return;let active=true;setStatus(null);setFailed(false);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);fetch('/api/auth/status',{cache:'no-store',signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(v=>{if(!active)return;setStatus(v);if(v.authenticated)location.replace(safeNext(router.query.next))}).catch(()=>{if(active)setFailed(true)}).finally(()=>clearTimeout(timeout));return()=>{active=false;clearTimeout(timeout);controller.abort()}},[router.isReady,router.query.next,attempt]);
 useEffect(()=>{if(!admin&&"serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").then(r=>r.update()).catch(()=>{})},[]);
 async function login(){if(busy||!status?.configured)return;setBusy(true);try{await signIn('google',{callbackUrl:safeNext(router.query.next)})}catch{setBusy(false);setFailed(true)}}
 const error=router.query.error;
 const unavailable=status&&!status.configured;
 const loading=!status&&!failed;
 return <><Head><title>{admin?'Đăng nhập quản trị':'Đăng nhập'} | Agri-Book</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><meta name="theme-color" content="#174b35"/><link rel="icon" href="/icon.svg"/><link rel="stylesheet" href="/login.css?v=2"/>{!admin&&<link rel="manifest" href="/manifest.webmanifest"/>}</Head>
 <main className={'ag-login '+(admin?'ag-login-admin':'ag-login-client')}>
  <section className="ag-login-content" aria-label="Đăng nhập">
   <header className="ag-login-brand"><img src="/icon.svg" alt="" width="44" height="44"/><div><strong>Agri-Book<span>.</span></strong><small>{admin?'ADMINISTRATION':'NÔNG KÝ'}</small></div></header>
   <div className="ag-login-center">
    <div className="ag-login-heading"><h1>{admin?'Đăng nhập quản trị':'Chào mừng trở lại'}</h1><p>{admin?'Sử dụng tài khoản Google được cấp quyền để truy cập hệ thống quản trị.':'Đăng nhập bằng tài khoản Google để tiếp tục quản lý nông trại của bạn.'}</p></div>
    <button className="ag-google-button" type="button" onClick={login} disabled={busy||!status?.configured||status?.authenticated} aria-busy={busy||loading}><span className="ag-google-logo"><GoogleMark/></span><span>{busy?'Đang chuyển đến Google…':status?.authenticated?'Đang vào hệ thống…':loading?'Đang kiểm tra phiên…':'Tiếp tục với Google'}</span><span className="ag-google-arrow">{busy||loading?<i className="ag-login-spinner"/>:<Arrow/>}</span></button>
    {error&&<div className="ag-login-message ag-login-error" role="alert"><strong>{error==='AccessDenied'?'Không có quyền truy cập':'Đăng nhập không thành công'}</strong><p>{error==='AccessDenied'?'Tài khoản này chưa được cấp quyền. Vui lòng sử dụng tài khoản được phép truy cập.':'Vui lòng thử đăng nhập lại bằng Google.'}</p></div>}
    {failed&&<div className="ag-login-message ag-login-error" role="alert"><strong>Không thể kết nối</strong><p>Kiểm tra kết nối Internet và thử lại.</p><button type="button" onClick={()=>setAttempt(x=>x+1)}>Thử lại</button></div>}
    {unavailable&&<div className="ag-login-message" role="status"><strong>Dịch vụ đăng nhập chưa được kích hoạt</strong><p>Vui lòng liên hệ quản trị viên để hoàn tất cấu hình Google OAuth.</p></div>}
    <div className="ag-login-safe"><Lock/><span>Xác thực qua Google. Agri-Book không lưu mật khẩu Google của bạn.</span></div>
   </div>
   <footer className="ag-login-footer"><span>© {new Date().getFullYear()} Agri-Book</span><span>{admin?'Dành cho quản trị viên':'Không gian quản lý nông hộ'}</span></footer>
  </section>
  <aside className="ag-login-visual" aria-label={admin?'Quản trị nền tảng Agri-Book':'Nông trại cà phê'}>
   {admin?<div className="ag-admin-art" aria-hidden="true"><div className="ag-admin-orbit ag-orbit-1"/><div className="ag-admin-orbit ag-orbit-2"/><div className="ag-admin-orbit ag-orbit-3"/><div className="ag-admin-emblem"><img src="/icon.svg" alt="" width="94" height="94"/></div></div>:<img className="ag-login-farm" src="/farm.jpg" alt="Nông trại cà phê xanh trên đồi Tây Nguyên" fetchPriority="high"/>}
   <div className="ag-visual-copy"><h2>{admin?'Quản trị nền tảng.':'Mỗi ngày, một mùa vụ tốt hơn.'}</h2><p>{admin?'Quản lý nông hộ, thiết bị IoT và vận hành Agri-Book từ một không gian tập trung.':'Nhật ký canh tác, tài chính và theo dõi nông trại trong một ứng dụng.'}</p></div>
  </aside>
 </main></>
}
