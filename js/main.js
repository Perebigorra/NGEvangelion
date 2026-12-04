// NGE · Archivo cronológico — interacciones y animaciones. Sin dependencias.

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v) => Math.min(1, Math.max(0, v));

  // ---------------------------------------------------------------------
  // 1. Portada: dividir "EVANGELION" en letras y lanzar la animación
  // ---------------------------------------------------------------------
  const display = $(".hero__title .display");
  if (display) {
    const text = display.textContent.trim();
    display.setAttribute("aria-label", text);
    display.innerHTML = text.split("").map((c, i) =>
      `<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join("");
  }
  const hero = $(".hero");
  if (hero) requestAnimationFrame(() => hero.classList.add("is-loaded"));

  // ---------------------------------------------------------------------
  // 2. Frases a pantalla completa: dividir en palabras
  // ---------------------------------------------------------------------
  $$(".statement__text").forEach((el) => {
    el.innerHTML = el.innerHTML
      .split(/(<br>|\s+)/)
      .map((t) => (t === "<br>" || /^\s+$/.test(t) || !t) ? t : `<span class="w">${t}</span>`)
      .join("");
  });

  // ---------------------------------------------------------------------
  // 3. Revelado al entrar en pantalla
  // ---------------------------------------------------------------------
  const revealEls = $$(".reveal, .reveal-l, .reveal-r, .stagger, .tl__item, [data-count]");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        if (e.target.hasAttribute("data-count")) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    revealEls.forEach((el) => io.observe(el));
  }

  // Contador numérico (p. ej. 400 %)
  function countUp(el) {
    const end = parseInt(el.getAttribute("data-count"), 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const dur = 1600;
    const t0 = performance.now();
    function tick(t) {
      const k = clamp((t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * eased) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (reduced) $$("[data-count]").forEach((el) => {
    el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || "");
  });

  // ---------------------------------------------------------------------
  // 4. Motor de scroll: escribe --p (0–1) en los elementos con data-progress
  //    "pin":     progreso mientras el bloque está fijado (sticky)
  //    "through": progreso mientras el bloque cruza la pantalla
  // ---------------------------------------------------------------------
  const tracked = $$("[data-progress]");
  const bar = $(".progress__bar");
  const topBtn = $(".top-btn");
  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    if (topBtn) topBtn.classList.toggle("is-visible", window.scrollY > 900);
    if (reduced) return;

    tracked.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const mode = el.getAttribute("data-progress");
      const p = mode === "pin"
        ? clamp(-r.top / Math.max(1, r.height - vh))
        : clamp((vh - r.top) / (r.height + vh));
      el.style.setProperty("--p", p.toFixed(4));

      // Frases: encender palabras según el progreso
      const words = el._words || (el._words = $$(".w", el));
      if (words.length) {
        const n = Math.round(clamp(p * 1.35) * words.length);
        words.forEach((w, i) => w.classList.toggle("on", i < n));
      }
      // Tercer Impacto: mostrar el fotograma que toca
      const frames = el._frames || (el._frames = $$(".impact__frame", el));
      if (frames.length) {
        const idx = Math.min(frames.length - 1, Math.floor(p * frames.length));
        frames.forEach((f, i) => f.classList.toggle("on", i === idx));
      }
    });
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  if (topBtn) topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  // ---------------------------------------------------------------------
  // 5. Navegación: menú móvil y capítulo activo
  // ---------------------------------------------------------------------
  const toggle = $(".nav__toggle");
  const list = $(".nav__list");
  if (toggle && list) {
    toggle.addEventListener("click", () => {
      const open = list.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    list.addEventListener("click", (e) => {
      if (e.target.closest("a")) { list.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }
  const links = $$(".nav__list a");
  const chapters = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && chapters.length) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute("href") === "#" + e.target.id;
          a.classList.toggle("is-active", on);
          on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    chapters.forEach((c) => nio.observe(c));
  }

  // ---------------------------------------------------------------------
  // 6. Demo del Campo AT
  // ---------------------------------------------------------------------
  $$(".atdemo").forEach((demo) => {
    const btn = $(".atdemo__btn", demo);
    const state = $(".atdemo__state", demo);
    btn.addEventListener("click", () => {
      const anti = demo.classList.toggle("is-anti");
      btn.textContent = anti ? "Restaurar el Campo AT" : "Activar el anticampo AT";
      btn.setAttribute("aria-pressed", String(anti));
      state.textContent = anti
        ? "Estado: sin barreras. Los cuerpos vuelven al LCL."
        : "Estado: cada ser conserva su forma y su frontera.";
    });
  });

  // ---------------------------------------------------------------------
  // 6b. Huecos de imagen: marcador visible mientras falte el archivo
  // ---------------------------------------------------------------------
  $$(".shot img").forEach((img) => {
    const fig = img.closest(".shot");
    const miss = () => fig.classList.add("is-missing");
    if (img.complete && img.naturalWidth === 0) miss();
    img.addEventListener("error", miss);
    img.addEventListener("load", () => fig.classList.remove("is-missing"));
  });

  // ---------------------------------------------------------------------
  // 7. Anexos: pestañas y buscador del glosario
  // ---------------------------------------------------------------------
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $("#" + t.getAttribute("aria-controls")).hidden = !on;
      });
    });
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
    });
  });

  const search = $(".glossary__search");
  if (search) {
    const items = $$(".glossary dl > div");
    const groups = $$(".glossary__group");
    const empty = $(".glossary__empty");
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    search.addEventListener("input", () => {
      const q = norm(search.value.trim());
      let visible = 0;
      items.forEach((it) => { const m = !q || norm(it.textContent).includes(q); it.hidden = !m; if (m) visible++; });
      groups.forEach((g) => { g.hidden = !g.querySelector("dl > div:not([hidden])"); });
      if (empty) empty.hidden = visible > 0;
    });
  }
})();
