/* Client install and offline shell; no remote synchronization. */
let pendingInstall=null,pwaReady=false,pwaRegistration=null;
function standalone(){return (typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
function pwaSettings(){
 let installed=standalone();
 return '<hr class="separator"><div class="panel-title"><div><h2>Cài đặt ứng dụng trên thiết bị</h2><small class="muted">Ứng dụng Nông Ký · Truy cập nông hộ</small></div><span class="status-pill '+(installed?'good':'neutral')+'">'+(installed?'Đang chạy như ứng dụng':'Trình duyệt')+'</span></div><p class="muted">Cài Nông Ký để truy cập nhanh từ màn hình chính. Dữ liệu nhật ký lưu theo tài khoản trên thiết bị; cần kết nối mạng để xác thực khi mở ứng dụng.</p><div class="row wrap"><button class="btn secondary" data-installpwa>'+(installed?'Thông tin ứng dụng':'＋ Cài Nông Ký')+'</button><span class="pill">'+(pwaReady?'Đã lưu giao diện ngoại tuyến':'Đang chuẩn bị dữ liệu ngoại tuyến')+'</span><span class="pill">'+(navigator.onLine?'Đang kết nối mạng':'Đang ngoại tuyến')+'</span></div><p class="muted">Trên iOS: mở bằng Safari, chọn Chia sẻ → Thêm vào màn hình chính. Trên Android: dùng nút cài đặt hoặc menu trình duyệt.</p>'
}
function pwaHandle(d){
 if(!('installpwa'in d))return false;
 if(standalone()){toast('Nông Ký đang chạy như ứng dụng độc lập.');return true}
 if(pendingInstall){let p=pendingInstall;pendingInstall=null;p.prompt().then(()=>p.userChoice).then(x=>{toast(x.outcome==='accepted'?'Đã chấp nhận cài đặt':'Đã bỏ qua cài đặt');render()}).catch(()=>toast('Mở menu trình duyệt để cài ứng dụng.'));return true}
 modal('Cài Nông Ký trên điện thoại','<div class="install-card"><img src="/icon-192.png" alt=""><div><h3>Nông Ký</h3><small>Nhật ký nhà nông · Ứng dụng Nông Ký</small></div></div><ol class="install-steps"><li>Android / Chrome: mở menu ⋮ → <strong>Cài đặt ứng dụng</strong> hoặc Thêm vào màn hình chính.</li><li>iPhone / Safari: chọn Chia sẻ → <strong>Thêm vào màn hình chính</strong>.</li><li>Mở biểu tượng Nông Ký để truy cập nông hộ đã chọn.</li></ol><div class="notice">Cần kết nối mạng khi mở ứng dụng để kiểm tra phiên đăng nhập. Dữ liệu lưu trên thiết bị theo tài khoản.</div><button class="btn full" data-close>Đã hiểu</button>');return true
}
function setupPwa(){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;if(typeof render==='function')render()});
 window.addEventListener('appinstalled',()=>{pendingInstall=null;toast('Đã cài Nông Ký');render()});
 if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').then(reg=>{pwaRegistration=reg;return navigator.serviceWorker.ready}).then(()=>{pwaReady=true;if(screen==='settings'&&!adminMode)render()}).catch(()=>{pwaReady=false});
}
