document.addEventListener("DOMContentLoaded", () => {
  const authCard = document.getElementById("authCard");
  const signUpBtn = document.getElementById("signUpBtn");
  const signInBtn = document.getElementById("signInBtn");
  const mobileTabLogin = document.getElementById("mobileTabLogin");
  const mobileTabRegister = document.getElementById("mobileTabRegister");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const forgotForm = document.getElementById("forgotForm");

  const regPassword = document.getElementById("regPassword");
  const strengthMeter = document.getElementById("strengthMeter");
  const strengthText = document.getElementById("strengthText");

  const forgotModal = document.getElementById("forgotModal");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");
  const closeForgotModal = document.getElementById("closeForgotModal");
  const toastContainer = document.getElementById("toastContainer");

  const STORAGE_KEY = "modern_auth_users_v1";

  /* ==================== 1. CHUYỂN ĐỔI ĐĂNG NHẬP / ĐĂNG KÝ ==================== */
  function setMode(isRegister) {
    authCard.classList.toggle("right-panel-active", isRegister);
    mobileTabLogin.classList.toggle("active", !isRegister);
    mobileTabRegister.classList.toggle("active", isRegister);
    mobileTabLogin.setAttribute("aria-selected", String(!isRegister));
    mobileTabRegister.setAttribute("aria-selected", String(isRegister));

    // Xóa trạng thái lỗi cũ khi chuyển form cho gọn gàng
    clearFormErrors(isRegister ? loginForm : registerForm);
  }

  signUpBtn.addEventListener("click", () => setMode(true));
  signInBtn.addEventListener("click", () => setMode(false));
  mobileTabRegister.addEventListener("click", () => setMode(true));
  mobileTabLogin.addEventListener("click", () => setMode(false));

  /* ==================== 2. HIỆU ỨNG ÁNH SÁNG THEO CHUỘT ==================== */
  authCard.addEventListener("mousemove", (e) => {
    const rect = authCard.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    authCard.style.setProperty("--mouse-x", `${x}px`);
    authCard.style.setProperty("--mouse-y", `${y}px`);
  });

  /* ==================== 3. ẨN / HIỆN MẬT KHẨU ==================== */
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetInput = document.getElementById(btn.dataset.target);
      if (!targetInput) return;
      const isPassword = targetInput.type === "password";
      targetInput.type = isPassword ? "text" : "password";
      btn.classList.toggle("is-visible", isPassword);
      targetInput.focus();
    });
  });

  /* ==================== 4. ĐO ĐỘ MẠNH MẬT KHẨU REAL-TIME ==================== */
  const strengthLabels = [
    "Độ mạnh mật khẩu",
    "Mật khẩu yếu",
    "Trung bình",
    "Khá mạnh",
    "Rất mạnh"
  ];

  function evaluatePasswordStrength(value) {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 6) score++;
    if (value.length >= 10) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
    return Math.min(4, Math.max(1, score));
  }

  regPassword.addEventListener("input", () => {
    const level = evaluatePasswordStrength(regPassword.value);
    strengthMeter.setAttribute("data-level", String(level));
    strengthText.textContent = strengthLabels[level];
    clearFieldError(regPassword);
  });

  /* ==================== 5. VALIDATE & HIỆU ỨNG LỖI ==================== */
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showFieldError(input, message) {
    const group = input.closest(".input-group");
    if (!group) return;
    const msgEl = group.querySelector(".error-msg");
    group.classList.add("error");
    group.classList.remove("shake");
    void group.offsetWidth; // Kích hoạt lại animation rung
    group.classList.add("shake");
    if (msgEl) msgEl.textContent = message;
  }

  function clearFieldError(input) {
    const group = input.closest(".input-group");
    if (!group) return;
    group.classList.remove("error", "shake");
    const msgEl = group.querySelector(".error-msg");
    if (msgEl) msgEl.textContent = "";
  }

  function clearFormErrors(form) {
    form.querySelectorAll("input").forEach((input) => clearFieldError(input));
  }

  // Tự động xóa lỗi ngay khi người dùng gõ lại
  document.querySelectorAll(".input-box input").forEach((input) => {
    input.addEventListener("input", () => clearFieldError(input));
  });

  /* ==================== 6. THÔNG BÁO TOAST ==================== */
  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("hide");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, 3400);
  }

  /* ==================== 7. LƯU & ĐỌC TÀI KHOẢN DEMO (LOCALSTORAGE) ==================== */
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  }

  /* ==================== 8. XỬ LÝ SUBMIT ĐĂNG KÝ ==================== */
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("regName");
    const emailInput = document.getElementById("regEmail");
    const passInput = document.getElementById("regPassword");
    const submitBtn = document.getElementById("registerSubmitBtn");

    let isValid = true;
    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;

    if (name.length < 2) {
      showFieldError(nameInput, "Vui lòng nhập họ tên ít nhất 2 ký tự.");
      isValid = false;
    }

    if (!emailRegex.test(email)) {
      showFieldError(emailInput, "Địa chỉ email không hợp lệ.");
      isValid = false;
    }

    if (password.length < 6) {
      showFieldError(passInput, "Mật khẩu cần tối thiểu 6 ký tự.");
      isValid = false;
    }

    if (!isValid) return;

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
      showFieldError(emailInput, "Email này đã được đăng ký trước đó.");
      return;
    }

    submitBtn.classList.add("loading");
    setTimeout(() => {
      submitBtn.classList.remove("loading");
      saveUser({ name, email, password });

      showToast(`Tạo tài khoản thành công! Chào mừng ${name}.`, "success");
      registerForm.reset();
      strengthMeter.setAttribute("data-level", "0");
      strengthText.textContent = strengthLabels[0];

      // Tự điền sẵn email và trượt mượt sang trang Đăng nhập
      document.getElementById("loginEmail").value = email;
      setMode(false);
    }, 850);
  });

  /* ==================== 9. XỬ LÝ SUBMIT ĐĂNG NHẬP ==================== */
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("loginEmail");
    const passInput = document.getElementById("loginPassword");
    const submitBtn = document.getElementById("loginSubmitBtn");

    let isValid = true;
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;

    if (!emailRegex.test(email)) {
      showFieldError(emailInput, "Vui lòng nhập đúng định dạng email.");
      isValid = false;
    }

    if (!password) {
      showFieldError(passInput, "Vui lòng nhập mật khẩu.");
      isValid = false;
    }

    if (!isValid) return;

    submitBtn.classList.add("loading");
    setTimeout(() => {
      submitBtn.classList.remove("loading");
      const users = getUsers();
      const matchedUser = users.find((u) => u.email === email);

      if (matchedUser && matchedUser.password !== password) {
        showFieldError(passInput, "Mật khẩu chưa chính xác.");
        showToast("Đăng nhập thất bại. Kiểm tra lại mật khẩu.", "error");
        return;
      }

      const displayName = matchedUser ? matchedUser.name : email.split("@")[0];
      showToast(`Đăng nhập thành công! Xin chào, ${displayName}.`, "success");
      passInput.value = "";
    }, 800);
  });

  /* ==================== 10. NÚT ĐĂNG NHẬP MẠNG XÃ HỘI ==================== */
  document.querySelectorAll(".social-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const provider = btn.dataset.provider;
      showToast(`Đang mở cửa sổ xác thực với ${provider}...`, "info");
    });
  });

  /* ==================== 11. MODAL QUÊN MẬT KHẨU ==================== */
  function toggleModal(open) {
    forgotModal.classList.toggle("open", open);
    forgotModal.setAttribute("aria-hidden", String(!open));
    if (open) {
      setTimeout(() => document.getElementById("forgotEmail").focus(), 120);
    } else {
      clearFormErrors(forgotForm);
      forgotForm.reset();
    }
  }

  forgotPasswordLink.addEventListener("click", () => toggleModal(true));
  closeForgotModal.addEventListener("click", () => toggleModal(false));
  forgotModal.addEventListener("click", (e) => {
    if (e.target === forgotModal) toggleModal(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && forgotModal.classList.contains("open")) {
      toggleModal(false);
    }
  });

  forgotForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("forgotEmail");
    const email = emailInput.value.trim();

    if (!emailRegex.test(email)) {
      showFieldError(emailInput, "Vui lòng nhập email hợp lệ.");
      return;
    }

    const btn = forgotForm.querySelector(".primary-btn");
    btn.classList.add("loading");
    setTimeout(() => {
      btn.classList.remove("loading");
      toggleModal(false);
      showToast(`Đã gửi liên kết đặt lại mật khẩu tới ${email}.`, "success");
    }, 800);
  });

  /* ==================== 12. HIỆU ỨNG HẠT SÁNG NỀN (CANVAS) ==================== */
  const canvas = document.getElementById("bgCanvas");
  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (ctx && !prefersReducedMotion) {
    let particles = [];
    const particleCount = 46;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createParticles() {
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        alpha: Math.random() * 0.5 + 0.2
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 180, 252, ${p.alpha})`;
        ctx.fill();

        // Nối dây mờ giữa các hạt gần nhau
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 130) * 0.16})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    createParticles();
    drawParticles();

    window.addEventListener("resize", () => {
      resizeCanvas();
      createParticles();
    });
  }
});
