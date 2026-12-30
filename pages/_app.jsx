import Head from "next/head";
import {useRouter} from "next/router";
import {useEffect} from "react";
import {signOut} from "next-auth/react";
import RoutePage from "../components/RoutePage";
const KIND = "client";
const VERSION = "0.16.2";
const scripts = ["routing","mock-store","auth-ui","pagination","covers","i18n","platform","knowledge","client-core","pwa","ux","iot","notifications","diagnosis","history","simulation","operations","finance","ai-live","app"];
let bootPromise;
function boot(){
  if(!bootPromise) bootPromise = scripts.reduce((chain,name)=>chain.then(()=>new Promise((resolve,reject)=>{
    const script=document.createElement("script");script.src="/"+name+".js?v="+VERSION;script.onload=resolve;script.onerror=()=>reject(new Error("Cannot load "+name));document.body.appendChild(script);
  })),Promise.resolve());
  return bootPromise;
}
export default function MyApp({Component,pageProps}){
 const router=useRouter();
 useEffect(()=>{
   if(!router.isReady||router.pathname==="/login")return;
   let active=true;
   window.__AGRI_KIND=KIND;
   window.__AGRI_EXTERNAL=KIND==="client"?process.env.NEXT_PUBLIC_ADMIN_URL:process.env.NEXT_PUBLIC_CLIENT_URL;
   window.__AGRI_NAVIGATE=(href,replace=false)=>{
     if(!navigator.onLine){location[replace?"replace":"assign"](href);return;}
     const action=replace?router.replace(href):router.push(href);
     action.catch(error=>{if(!error.cancelled)location[replace?"replace":"assign"](href)});
   };
   const progress=on=>document.getElementById("route-progress")?.classList.toggle("active",on);
   const start=()=>progress(true);
   const stop=()=>progress(false);
   const sync=()=>{stop();window.__AGRI_SYNC?.()};
   router.events.on("routeChangeStart",start);router.events.on("routeChangeError",stop);
   fetch('/api/auth/status',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('session');const s=await r.json();if(!s.authenticated){location.replace('/login?next='+encodeURIComponent(location.pathname+location.search));return false}if(!active)return false;window.__AGRI_ACCOUNT=s.account;window.__AGRI_LOGOUT=()=>{document.getElementById('app').innerHTML='';signOut({callbackUrl:'/login'}).catch(()=>location.replace('/login'))};await boot();return true}).then(ok=>{if(!active||!ok)return;const legacy=window.__AGRI_LEGACY?.();if(legacy&&legacy!==location.pathname)window.__AGRI_NAVIGATE(legacy,true);else sync();}).catch(error=>{if(active){const root=document.getElementById("app");if(root)root.textContent="Không thể tải Nông Ký. Vui lòng tải lại trang.";console.error(error)}});
   router.events.on("routeChangeComplete",sync);router.events.on("hashChangeComplete",sync);
   return ()=>{active=false;router.events.off("routeChangeComplete",sync);router.events.off("hashChangeComplete",sync);router.events.off("routeChangeStart",start);router.events.off("routeChangeError",stop);stop()};
 },[router.isReady,router.events,router.pathname==="/login"]);
 if(router.pathname==="/login")return <Component {...pageProps}/>;
 return <><Head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/><meta name="theme-color" content="#174f39"/><link rel="icon" href="/icon.svg"/>{KIND==="client"&&<><link rel="manifest" href="/manifest.webmanifest"/><link rel="apple-touch-icon" href="/icon-192.png"/></>}</Head><Component {...pageProps}/><div id="route-progress" aria-hidden="true"/><div id="app"><div className="app-boot"><img src="/icon.svg" alt="Nông Ký"/><strong>Nông Ký</strong><div aria-hidden="true"/></div><noscript>Nông Ký yêu cầu JavaScript.</noscript></div><dialog id="modal"/><div id="toast" role="status"/></>
}
