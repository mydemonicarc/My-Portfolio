export default function initInteractions() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  initTyping(reduceMotion);
  initGlow(reduceMotion);
  initProgress();
  initActiveNav();
  initSectionTransitions(reduceMotion);
  initMobileMenu();
  initContact();
}

// Typing effect in the hero
function initTyping(reduceMotion) {
  const el = document.getElementById("typed-text");
  if (!el) return;

  // Edit these to whatever you want the hero to cycle through
  const phrases = [
    "AI/ML Developer",
    "Java Programmer",
    "Problem Solver",
  ];

  if (reduceMotion) {
    el.textContent = phrases[0];
    return;
  }

  let p = 0;
  let c = 0;
  let deleting = false;

  const tick = () => {
    const word = phrases[p];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);

    let delay = deleting ? 45 : 90;
    if (!deleting && c === word.length) {
      deleting = true;
      delay = 1600;
    } else if (deleting && c === 0) {
      deleting = false;
      p = (p + 1) % phrases.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  };
  tick();
}

// Soft spotlight that eases after the mouse and fades in/out
function initGlow(reduceMotion) {
  const hero = document.getElementById("hero");
  const canHover = window.matchMedia("(hover: hover)").matches;
  if (!hero || reduceMotion || !canHover) return;

  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let running = false;

  const animate = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    hero.style.setProperty("--mx", `${x}px`);
    hero.style.setProperty("--my", `${y}px`);

    if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) {
      requestAnimationFrame(animate);
    } else {
      running = false;
    }
  };

  hero.addEventListener("mouseenter", (e) => {
    const r = hero.getBoundingClientRect();
    tx = x = e.clientX - r.left;
    ty = y = e.clientY - r.top;
    hero.style.setProperty("--glow", "1");
  });

  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = e.clientX - r.left;
    ty = e.clientY - r.top;
    if (!running) {
      running = true;
      requestAnimationFrame(animate);
    }
  });

  hero.addEventListener("mouseleave", () => {
    hero.style.setProperty("--glow", "0");
  });
}

// Scroll progress bar at the top of the page
function initProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;

  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

// Highlight the nav link of the section you're currently in
function initActiveNav() {
  const navLinks = document.querySelectorAll(".site-nav__links a");
  const sections = document.querySelectorAll("section[id]");
  if (!navLinks.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === `#${id}`
          );
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((s) => observer.observe(s));
}

// Smooth scroll-linked transitions & parallax between sections
function initSectionTransitions(reduceMotion) {
  const hero = document.getElementById("hero");
  const sections = document.querySelectorAll(
    "#about, #projects, #contact"
  );
  const projectCards = document.querySelectorAll(
    "#projects .project-wrapper .row"
  );
  if (reduceMotion) return;

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 1;
    const atBottom =
      window.scrollY + vh >= document.documentElement.scrollHeight - 8;

    if (hero) {
      const heroSpan = Math.max(hero.offsetHeight * 0.85, 1);
      const heroProgress = clamp(window.scrollY / heroSpan, 0, 1);
      hero.style.setProperty("--hero-progress", heroProgress.toFixed(3));
    }

    sections.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const rawReveal = (vh * 0.94 - rect.top) / (vh * 0.45);
      const reveal =
        atBottom && rect.top < vh ? 1 : clamp(rawReveal, 0, 1);
      const seam = clamp(
        1 - Math.abs(rect.top - vh * 0.45) / (vh * 0.55),
        0,
        1
      );
      const center = rect.top + rect.height * 0.5;
      const shift = clamp((vh * 0.5 - center) / vh, -1, 1);

      el.style.setProperty("--reveal", reveal.toFixed(3));
      el.style.setProperty("--seam", seam.toFixed(3));
      el.style.setProperty("--shift", shift.toFixed(3));
    });

    projectCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const rawEnter = (vh * 0.96 - rect.top) / (vh * 0.38);
      const enter = atBottom && rect.top < vh ? 1 : clamp(rawEnter, 0, 1);
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - vh * 0.5) / (vh * 0.55);
      const focus = clamp(1 - dist, 0, 1);
      const shift = clamp((vh * 0.5 - center) / vh, -1, 1);

      card.style.setProperty("--card-enter", enter.toFixed(3));
      card.style.setProperty("--card-focus", focus.toFixed(3));
      card.style.setProperty("--card-shift", shift.toFixed(3));
    });
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();
}

// Hamburger menu for phones
function initMobileMenu() {
  const nav = document.querySelector(".site-nav");
  const btn = nav && nav.querySelector(".site-nav__toggle");
  if (!btn) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector("i").className = open ? "fa fa-times" : "fa fa-bars";
  };

  btn.addEventListener("click", () =>
    setOpen(!nav.classList.contains("is-open"))
  );
  nav
    .querySelectorAll(".site-nav__links a")
    .forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) setOpen(false);
  });
}

// Contact: copy-email button + mailto form
function initContact() {
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    const labelEl = copyBtn.querySelector(".contact-logo__tooltip") || copyBtn;
    const original = labelEl.textContent;
    let timer;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
      } catch (err) {
        // Fallback for browsers without the clipboard API
        const tmp = document.createElement("textarea");
        tmp.value = email;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }

      labelEl.textContent = "Copied!";
      copyBtn.classList.add("is-copied");
      clearTimeout(timer);
      timer = setTimeout(() => {
        labelEl.textContent = original;
        copyBtn.classList.remove("is-copied");
      }, 1800);
    });
  }

  const form = document.getElementById("contact-form");
  const note = document.getElementById("form-note");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name")).trim();
      const from = String(data.get("email")).trim();
      const message = String(data.get("message")).trim();

      const subject = `Portfolio message from ${name}`;
      const body = `${message}\n\n- ${name} (${from})`;

      window.location.href =
        `mailto:${form.dataset.to}` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      if (note) note.textContent = "Opening your email app...";
    });
  }
}