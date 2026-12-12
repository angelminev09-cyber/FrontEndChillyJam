// ===== Настройки =====
const JAM_START = new Date("2027-02-05T15:00:00");
const JAM_END = new Date("2027-02-07T16:00:00");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Обратно броене =====
(function countdown() {
  const nums = {
    d: document.querySelector('[data-unit="d"]'),
    h: document.querySelector('[data-unit="h"]'),
    m: document.querySelector('[data-unit="m"]'),
    s: document.querySelector('[data-unit="s"]'),
  };
  const caption = document.getElementById("countdown-caption");
  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const now = new Date();
    let target = JAM_START;
    if (now >= JAM_START && now < JAM_END) {
      target = JAM_END;
      caption.textContent = "Джамът тече! Остават";
    } else if (now >= JAM_END) {
      caption.textContent = "Джамът приключи — благодарим на всички!";
      Object.values(nums).forEach((el) => (el.textContent = "00"));
      return;
    }
    const s = Math.floor(Math.max(0, target - now) / 1000);
    nums.d.textContent = pad(Math.floor(s / 86400));
    nums.h.textContent = pad(Math.floor((s % 86400) / 3600));
    nums.m.textContent = pad(Math.floor((s % 3600) / 60));
    nums.s.textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);
})();

// ===== Всеки бутон-чушка завършва с отхапване =====
function bite(btn) {
  return new Promise((resolve) => {
    if (btn.classList.contains("is-bitten")) return resolve();
    btn.classList.add("is-bitten");

    if (!reduceMotion) {
      // трохи от мястото на захапката
      for (let i = 0; i < 14; i++) {
        const c = document.createElement("span");
        c.className = "crumb" + (i % 3 === 0 ? " crumb--seed" : "");
        c.style.left = 28 + Math.random() * 8 + "%";
        c.style.top = 45 + Math.random() * 30 + "%";
        c.style.setProperty("--dx", 20 + Math.random() * 90 + "px");
        c.style.setProperty("--dy", -40 + Math.random() * 90 + "px");
        c.style.setProperty("--rot", Math.random() * 360 + "deg");
        btn.appendChild(c);
        setTimeout(() => c.remove(), 750);
      }
    }
    // колко дълго се вижда отхапаната чушка, преди да продължим
    setTimeout(resolve, reduceMotion ? 300 : 900);
  });
}

document.querySelectorAll("a.chili").forEach((link) => {
  link.addEventListener("click", async (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // отваряне в нов таб — без анимация
    e.preventDefault();
    const href = link.getAttribute("href");
    await bite(link);
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(() => link.classList.remove("is-bitten"), 1500);
    } else {
      window.location.href = href;
    }
  });
});

// Ако потребителят се върне с бутона „Назад", чушката да е цяла
window.addEventListener("pageshow", () => {
  document.querySelectorAll(".chili.is-bitten").forEach((el) => el.classList.remove("is-bitten"));
});

// ===== Прозорец за регистрация =====
// Само фронтенд: тук бекендът ще изпраща данните (виж коментара в submit).
(function registration() {
  const dlg = document.getElementById("reg");
  const forms = [...dlg.querySelectorAll("form")];
  const done = dlg.querySelector(".reg__done");

  function showForm() {
    done.hidden = true;
    forms.forEach((f) => (f.hidden = false));
  }

  // Горещата чушка: отхапване → отваря прозореца
  document.querySelectorAll("[data-open-reg]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await bite(btn);
      showForm();
      dlg.showModal();
      btn.classList.remove("is-bitten");
    })
  );

  // Затваряне: × веднага, чушката „Затвори" — след отхапване
  dlg.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (b.classList.contains("chili")) await bite(b);
      dlg.close();
      b.classList.remove("is-bitten");
    })
  );
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  forms.forEach((form) => {
    form.noValidate = true; // показваме собствени грешки, без балончетата на браузъра
    form.addEventListener("input", (e) => {
      if (e.target.checkValidity()) e.target.classList.remove("is-invalid");
      if (e.target.type === "checkbox") e.target.closest(".check")?.classList.toggle("is-invalid", !e.target.checked);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll("[required]").forEach((el) => {
        const valid = el.checkValidity();
        if (el.type === "checkbox") el.closest(".check")?.classList.toggle("is-invalid", !valid);
        else el.classList.toggle("is-invalid", !valid);
        if (!valid) ok = false;
      });
      if (!ok) {
        form.querySelector(".is-invalid, .check.is-invalid input")?.focus();
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      await bite(btn);

      // TODO (бекенд): изпрати данните, напр.
      // await fetch("/api/register/" + form.id, { method: "POST", body: new FormData(form) });

      form.reset();
      btn.classList.remove("is-bitten");
      forms.forEach((f) => (f.hidden = true));
      done.hidden = false;
    });
  });
})();

// ===== Чушки, които от време на време изскачат от преспата =====
(function flyingChilies() {
  if (reduceMotion) return;
  const hero = document.querySelector(".hero");
  const layer = document.querySelector(".hero__flyers");
  // само цели чушки — отхапаните са за анимацията при клик
  const pics = ["ButtonChiliIdle.png", "ButtonChiliHot.png", "PressedChili.png"];
  let heroVisible = true;

  new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);

  function launch() {
    if (!heroVisible || document.hidden) return;
    const W = hero.clientWidth;
    const H = hero.clientHeight;
    const img = document.createElement("img");
    img.className = "flyer";
    img.src = pics[Math.floor(Math.random() * pics.length)];
    img.alt = "";
    layer.appendChild(img);

    const size = img.offsetWidth || 120;
    // изскача от преспата, прави дъга и пада обратно
    const x0 = Math.random() * (W - size);
    const dir = x0 > W / 2 ? -1 : 1;
    const dx = dir * (120 + Math.random() * 260);
    const yGround = H - 110;                          // горе-долу горният ръб на преспата
    const peak = H * (0.35 + Math.random() * 0.3);    // колко високо скача
    const spin = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 360);

    const frames = [];
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      frames.push({
        transform: `translate(${x0 + dx * t}px, ${yGround - peak * 4 * t * (1 - t)}px) rotate(${spin * t}deg)`,
        opacity: t < 0.08 ? t / 0.08 : t > 0.9 ? (1 - t) / 0.1 : 1,
      });
    }
    img.animate(frames, { duration: 2400 + Math.random() * 1200, easing: "linear" }).finished.then(() => img.remove());
  }

  (function loop() {
    launch();
    setTimeout(loop, 2500 + Math.random() * 3500);
  })();
})();

// ===== Карта: без интернет остава нарисуваната =====
if (!navigator.onLine) document.querySelector(".map iframe")?.remove();

// ===== Сняг отгоре, жарава отдолу =====
(function weather() {
  if (reduceMotion) return;
  const cv = document.getElementById("weather");
  const ctx = cv.getContext("2d");
  let W, H, flakes, embers;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = cv.width = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
    const n = Math.round((innerWidth * innerHeight) / 14000);
    flakes = Array.from({ length: n }, () => newFlake(true));
    embers = Array.from({ length: Math.round(n / 4) }, () => newEmber(true));
  }
  function newFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: (1 + Math.random() * 3) * dpr,
      vy: (0.3 + Math.random() * 0.9) * dpr,
      sway: Math.random() * Math.PI * 2,
    };
  }
  function newEmber(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? H - Math.random() * H * 0.35 : H + 10,
      r: (1 + Math.random() * 2) * dpr,
      vy: (0.4 + Math.random() * 0.8) * dpr,
      sway: Math.random() * Math.PI * 2,
    };
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.sway += 0.01;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.4 * dpr;
      if (f.y > H + 10) Object.assign(f, newFlake(false));
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.95)";
      ctx.shadowColor = "rgba(120,170,220,.8)";
      ctx.shadowBlur = 4 * dpr;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    for (const e of embers) {
      e.sway += 0.03;
      e.y -= e.vy;
      e.x += Math.sin(e.sway) * 0.6 * dpr;
      const life = (e.y - H * 0.6) / (H * 0.4); // гасне нагоре
      if (life <= 0) { Object.assign(e, newEmber(false)); continue; }
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${226 + Math.random() * 29 | 0},${70 + Math.random() * 60 | 0},20,${Math.min(1, life) * 0.8})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  frame();
})();
