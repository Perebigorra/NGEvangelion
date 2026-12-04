// NGE · Archivo cronológico — interacciones mínimas, sin dependencias.

(function () {
  "use strict";

  // 1. Barra de progreso de lectura y botón "volver arriba"
  const bar = document.querySelector(".progress__bar");
  const topBtn = document.querySelector(".top-btn");

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (bar) bar.style.width = (ratio * 100).toFixed(2) + "%";
    if (topBtn) topBtn.classList.toggle("is-visible", window.scrollY > 900);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (topBtn) {
    topBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0 });
    });
  }

  // 2. Menú móvil
  const toggle = document.querySelector(".nav__toggle");
  const list = document.querySelector(".nav__list");
  if (toggle && list) {
    toggle.addEventListener("click", function () {
      const open = list.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    list.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        list.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. Resaltar en la navegación el capítulo visible
  const links = Array.from(document.querySelectorAll(".nav__list a"));
  const sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          const active = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  // 4. Filtro del glosario
  const search = document.querySelector(".glossary__search");
  const items = Array.from(document.querySelectorAll(".glossary dl > div"));
  const groups = Array.from(document.querySelectorAll(".glossary__group"));
  const empty = document.querySelector(".glossary__empty");

  function normalize(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  if (search) {
    search.addEventListener("input", function () {
      const q = normalize(search.value.trim());
      let visible = 0;
      items.forEach(function (item) {
        const match = !q || normalize(item.textContent).includes(q);
        item.hidden = !match;
        if (match) visible++;
      });
      groups.forEach(function (g) {
        g.hidden = !g.querySelector("dl > div:not([hidden])");
      });
      if (empty) empty.hidden = visible > 0;
    });
  }
})();
