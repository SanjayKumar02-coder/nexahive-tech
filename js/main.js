(() => {
  document.documentElement.classList.add("js");
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const cfg = window.NEXAHIVE || {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  
  /* page loader (home, first visit only) */
  const loader = $("#loader");
  if (loader) {
    const t0 = performance.now();
    let closed = false;
    const closeLoader = () => {
      if (closed) return; closed = true;
      setTimeout(() => {
        loader.classList.add("hide");
        try { sessionStorage.setItem("nxLoaded", "1"); } catch (e) {}
        setTimeout(() => loader.remove(), 500);
      }, Math.max(0, 700 - (performance.now() - t0)));
    };
    if (document.readyState === "complete") closeLoader(); else addEventListener("load", closeLoader);
    setTimeout(closeLoader, 3000);
  }

  /* navbar */
  const navbar = $("#navbar"), toggle = $("#navToggle"), menu = $("#navMenu");
  const onScroll = () => navbar && navbar.classList.toggle("scrolled", scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  
  /* scroll progress bar */
  const progress = document.createElement("div");
  progress.className = "scroll-progress"; progress.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span"); progress.append(fill); document.body.append(progress);
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  };
  updateProgress(); addEventListener("scroll", updateProgress, { passive: true }); addEventListener("resize", updateProgress);
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.classList.toggle("active", open);
      menu.classList.toggle("active", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!menu.classList.contains("active")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  /* reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".fade-up").forEach((el) => io.observe(el));

  /* animated counters */
  const counters = $$("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target, end = +el.dataset.count, suffix = el.dataset.suffix || "";
        cio.unobserve(el);
        if (reduced) { el.textContent = end + suffix; return; }
        const t0 = performance.now(), dur = 1300;
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased) + (p === 1 ? suffix : "");
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* hero video: load only on wide screens, no reduced-motion, no data-saver */
  const video = $(".hero-video");
  if (video) {
    const saver = navigator.connection && navigator.connection.saveData;
    if (!reduced && !saver && innerWidth > 768) {
      video.src = video.dataset.src;
      video.play().catch(() => {});
    } else video.remove();
  }

  /* projects filter */
  const filters = $$(".filter-btn");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
    btn.classList.add("active"); btn.setAttribute("aria-pressed", "true");
    const f = btn.dataset.filter;
    $$(".portfolio-card").forEach((c) => c.classList.toggle("hidden", !(f === "all" || c.dataset.category.split(" ").includes(f))));
  }));

  /* footer social icons (only filled-in links from config.js) */
  const soc = $("[data-socials]");
  if (soc) {
    const names = { linkedin: "LinkedIn", instagram: "Instagram", github: "GitHub", facebook: "Facebook" };
    Object.entries(cfg.socials || {}).forEach(([k, url]) => {
      if (!url || !names[k]) return;
      const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", names[k]);
      const i = document.createElement("img"); i.src = `images/icons/${k}.svg`; i.alt = ""; a.append(i); soc.append(a);
    });
  }

  /* footer year */
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* contact form */
  const form = $("#contactForm");
  if (form) {
    const status = $("#formStatus");
    const say = (msg, ok) => { status.textContent = msg; status.className = "form-status show " + (ok ? "ok" : "err"); };
    const rules = {
      name: (v) => (v ? "" : "Please enter your name"),
      email: (v) => (!v ? "Please enter your email" : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address"),
      subject: (v) => (v ? "" : "Please add a subject"),
      message: (v) => (v.length >= 10 ? "" : "Tell us a little more (at least 10 characters)")
    };
    const validate = () => {
      let ok = true;
      Object.entries(rules).forEach(([id, rule]) => {
        const input = form.elements[id], msg = rule(input.value.trim());
        $("#" + id + "Error").textContent = msg;
        input.closest(".form-group").classList.toggle("invalid", !!msg);
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (msg) ok = false;
      });
      return ok;
    };
    const data = () => Object.fromEntries(new FormData(form).entries());
    const text = (d) => `Name: ${d.name}\nEmail: ${d.email}\nService: ${d.service || "-"}\n\n${d.message}`;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.className = "form-status";
      if (!validate()) return;
      const d = data();
      if (d.website) return; // honeypot
      if (cfg.formEndpoint) {
        const btn = $("button[type=submit]", form); btn.disabled = true;
        try {
          const r = await fetch(cfg.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
          if (!r.ok) throw new Error();
          say("Thank you! Your message has been sent. We reply within 24 hours.", true); form.reset();
        } catch { say("Could not send right now. Please use WhatsApp or email instead.", false); }
        btn.disabled = false;
      } else {
        location.href = `mailto:${cfg.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(text(d))}`;
        say("Opening your email app with the message ready to send…", true);
      }
    });
    const wa = $("#waBtn");
    if (wa) wa.addEventListener("click", () => {
      if (!validate()) return;
      const d = data();
      window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(d.subject + "\n\n" + text(d))}`, "_blank", "noopener");
    });
  }
})();
