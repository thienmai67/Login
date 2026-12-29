// ====== GẮN MÃ GOOGLE CỦA BẠN VÀO ĐÂY ======
const GOOGLE_CLIENT_ID = "DAN_CLIENT_ID_CUA_BAN_VAO_DAY.apps.googleusercontent.com";

const card = document.getElementById('card');

// ====== ANIMATION MỞ TRANG BẰNG GSAP ======
const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
intro
  .from('.card', { y: 70, opacity: 0, scale: 0.96, duration: 0.9 })
  .from('.signin h1', { y: -28, opacity: 0, duration: 0.6 }, '-=0.45')
  .from('.signin p', { y: -16, opacity: 0, duration: 0.5 }, '-=0.35')
  .from('.signin .field', { x: -46, opacity: 0, duration: 0.55, stagger: 0.15 }, '-=0.3')
  .from('#btnSignin', { y: 22, opacity: 0, scale: 0.9, duration: 0.5, ease: 'back.out(1.8)' }, '-=0.25')
  .from('.overlay-right h1, .overlay-right p, #goSignup',
        { y: 30, opacity: 0, duration: 0.55, stagger: 0.12 }, '-=0.55');

// Quầng sáng nền trôi vô hạn
gsap.to('.blob1', { y: 46, x: 30, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
gsap.to('.blob2', { y: -40, x: -26, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' });

// Dải màu tấm trượt chảy
gsap.to('.overlay', { backgroundPosition: '100% 50%', duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });

// ====== TRƯỢT PANEL ĐĂNG NHẬP / ĐĂNG KÝ ======
let busy = false;
function goSignup() {
  if (busy) return; busy = true;
  const tl = gsap.timeline({ defaults: { duration: 0.75, ease: 'power3.inOut' },
                             onComplete: () => busy = false });
  tl.to('.signin', { xPercent: 100 }, 0)
    .to('.overlay-wrap', { xPercent: -100 }, 0)
    .to('.overlay', { xPercent: 50 }, 0)
    .set('.signup', { opacity: 1, zIndex: 5, pointerEvents: 'auto' }, 0.35)
    .fromTo('.signup', { xPercent: 60, opacity: 0 },
            { xPercent: 100, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.35)
    .from('.signup .field', { x: 40, opacity: 0, duration: 0.45, stagger: 0.1, ease: 'power2.out' }, 0.55);
}
function goSignin() {
  if (busy) return; busy = true;
  const tl = gsap.timeline({ defaults: { duration: 0.75, ease: 'power3.inOut' },
                             onComplete: () => busy = false });
  tl.to('.signup', { xPercent: 60, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0)
    .set('.signup', { opacity: 0, zIndex: 1, pointerEvents: 'none' }, 0.45)
    .to('.signin', { xPercent: 0 }, 0.1)
    .to('.overlay-wrap', { xPercent: 0 }, 0.1)
    .to('.overlay', { xPercent: 0 }, 0.1)
    .from('.signin .field', { x: -40, opacity: 0, duration: 0.45, stagger: 0.1, ease: 'power2.out' }, 0.6);
}
document.getElementById('goSignup').onclick = goSignup;
document.getElementById('goSignin').onclick = goSignin;

// Nút bấm nảy khi rê chuột
document.querySelectorAll('button.main, button.ghost').forEach(btn => {
  btn.addEventListener('mouseenter', () => gsap.to(btn, { scale: 1.06, duration: 0.25, ease: 'back.out(2)' }));
  btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.25 }));
  btn.addEventListener('mousedown', () => gsap.to(btn, { scale: 0.95, duration: 0.1 }));
  btn.addEventListener('mouseup', () => gsap.to(btn, { scale: 1.06, duration: 0.2, ease: 'back.out(3)' }));
});

// Mắt hiện/ẩn mật khẩu
document.querySelectorAll('[data-eye]').forEach(btn => {
  btn.onclick = () => {
    const input = document.getElementById(btn.dataset.eye);
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.textContent = input.type === 'password' ? '👁' : '🙈';
    gsap.fromTo(btn, { scale: 0.6, rotate: -20 }, { scale: 1, rotate: 0, duration: 0.35, ease: 'back.out(2.5)' });
  };
});

// Hiện thông báo, sai thì rung thẻ bằng GSAP
function say(id, text, ok) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = 'msg ' + (ok ? 'ok' : 'err');
  gsap.fromTo(el, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
  if (!ok) gsap.fromTo(card, { x: 0 },
    { keyframes: [{x:-9},{x:9},{x:-6},{x:6},{x:-3},{x:0}], duration: 0.45 });
}

// Đăng ký: lưu tạm trên máy (localStorage) để học luồng
document.getElementById('btnSignup').onclick = () => {
  const name = document.getElementById('suName').value.trim();
  const email = document.getElementById('suEmail').value.trim();
  const pass = document.getElementById('suPass').value;
  if (!name || !email || !pass) return say('suMsg', 'Điền đủ họ tên, email và mật khẩu nhé.', false);
  if (pass.length < 6) return say('suMsg', 'Mật khẩu cần ít nhất 6 ký tự.', false);
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.some(u => u.email === email)) return say('suMsg', 'Email này đã đăng ký rồi.', false);
  users.push({ name, email, pass });
  localStorage.setItem('users', JSON.stringify(users));
  say('suMsg', 'Đăng ký thành công! Chuyển sang đăng nhập nhé.', true);
  setTimeout(goSignin, 1000);
};

// Đăng nhập thường
document.getElementById('btnSignin').onclick = () => {
  const email = document.getElementById('siEmail').value.trim();
  const pass = document.getElementById('siPass').value;
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) return say('siMsg', 'Sai email hoặc mật khẩu rồi.', false);
  say('siMsg', 'Xin chào ' + user.name + '! Đăng nhập thành công 🎉', true);
  gsap.fromTo(card, { scale: 1 }, { scale: 1.02, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
};

// Đăng nhập Google
function onGoogle(response) {
  const payload = JSON.parse(atob(response.credential.split('.')[1]));
  say('siMsg', 'Xin chào ' + payload.name + ' (' + payload.email + ')! Đăng nhập Google thành công 🎉', true);
}

window.onload = () => {
  if (GOOGLE_CLIENT_ID.startsWith('DAN_')) {
    document.getElementById('googleBtn').innerHTML =
      '<small style="opacity:.75">Gắn Google Client ID vào script.js để bật nút Google</small>';
    return;
  }
  google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogle });
  google.accounts.id.renderButton(document.getElementById('googleBtn'),
    { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', locale: 'vi' });
};