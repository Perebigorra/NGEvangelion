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
  const revealEls = $$(".reveal, .reveal-l, .reveal-r, .stagger, .tl__item, .split__aside, [data-count]");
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
        const k = mode === "pin" ? clamp(p * 1.35) : clamp((p - 0.15) * 2.6);
        const n = Math.round(k * words.length);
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

  // ---------------------------------------------------------------------
  // 8. Definiciones al pasar el ratón o tocar (a partir del glosario)
  // ---------------------------------------------------------------------
  (function terms() {
    const defs = {};
    $$(".glossary dl > div").forEach((d) => {
      const dt = $("dt", d), dd = $("dd", d);
      if (dt && dd) defs[dt.textContent.trim().toLowerCase()] = dd.textContent.trim();
    });
    // término visible -> clave del glosario
    const map = {
      "lcl": "lcl", "campo at": "campo at", "campos at": "campo at", "anticampo at": "anticampo at",
      "lanza de longinus": "lanza de longinus", "motor s²": "motor s²", "entry plug": "entry plug",
      "dummy plug": "dummy plug", "berserk": "berserk", "gehirn": "gehirn", "instituto marduk": "instituto marduk",
      "magi": "magi", "geofront": "geofront", "terminal dogma": "terminal dogma", "lilin": "lilin",
      "luna negra": "luna negra", "luna blanca": "luna blanca", "complementación": "complementación"
    };
    const keys = Object.keys(map).filter((k) => defs[map[k]]).sort((a, b) => b.length - a.length);
    if (!keys.length) return;
    const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(?<![\\p{L}\\p{N}])(" + keys.map(esc).join("|") + ")(?![\\p{L}\\p{N}])", "iu");
    const skip = "summary,.rel,.bodysoul thead,h1,h2,h3,h4,.kicker,figcaption,.glossary,table,nav,.tabs,.hero,.statement,.opener,dfn,a,button,.legend,.cast,.tl__mark,.eps__n,.src,.toc,.tip,.note__label";
    const scopeSel = ".sec,.tl__item,.hseq,.impact,.moons,.beach,.closing";
    const used = new Map();
    const walker = document.createTreeWalker($("main"), NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.nodeValue.trim() || n.parentElement.closest(skip)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const scope = node.parentElement.closest(scopeSel) || document.body;
      if (!used.has(scope)) used.set(scope, new Set());
      const seen = used.get(scope);
      let cur = node;
      let guard = 0;
      while (cur && guard++ < 6) {
        const m = re.exec(cur.nodeValue);
        if (!m) break;
        const key = map[m[1].toLowerCase()];
        if (seen.has(key)) {
          // ya definido en este bloque: seguir buscando después
          const rest = cur.splitText(m.index + m[1].length);
          cur = rest; continue;
        }
        seen.add(key);
        const after = cur.splitText(m.index);
        const rest = after.splitText(m[1].length);
        const dfn = document.createElement("dfn");
        dfn.className = "term"; dfn.tabIndex = 0;
        dfn.dataset.def = defs[key];
        dfn.setAttribute("aria-describedby", "tip");
        dfn.textContent = after.nodeValue;
        after.replaceWith(dfn);
        cur = rest;
      }
    });

    const tip = $("#tip");
    let current = null;
    function show(el) {
      current = el;
      tip.innerHTML = "<strong>" + el.textContent + "</strong>" + el.dataset.def;
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
      let y = r.top - h - 10;
      if (y < 64) y = r.bottom + 10;
      tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    function hide() { tip.hidden = true; current = null; }
    document.addEventListener("mouseover", (e) => { const t = e.target.closest(".term"); if (t) show(t); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest(".term")) hide(); });
    document.addEventListener("focusin", (e) => { const t = e.target.closest(".term"); if (t) show(t); });
    document.addEventListener("focusout", (e) => { if (e.target.closest(".term")) hide(); });
    document.addEventListener("click", (e) => {
      const t = e.target.closest(".term");
      if (t) { current === t ? hide() : show(t); } else if (current) hide();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
    window.addEventListener("scroll", () => { if (current) hide(); }, { passive: true });
  })();

  // ---------------------------------------------------------------------
  // 9. Índice lateral del capítulo actual (escritorio ancho)
  // ---------------------------------------------------------------------
  (function toc() {
    const box = $(".toc"), list = $(".toc__list");
    if (!box || !list || !("IntersectionObserver" in window)) return;
    const chaps = ["#origen", "#objetivos", "#conflicto", "#desenlace"].map((id) => $(id)).filter(Boolean);
    let active = null;
    function build(ch) {
      if (ch === active) return;
      active = ch;
      list.innerHTML = "";
      if (!ch) { box.classList.remove("is-on"); return; }
      $$("[data-toc]", ch).forEach((sec) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "#" + sec.id; a.textContent = sec.dataset.toc;
        const acc = getComputedStyle(sec).getPropertyValue("--accent").trim();
        if (acc) li.style.setProperty("--accent", acc);
        li.appendChild(a); list.appendChild(li);
      });
      box.classList.add("is-on");
      mark();
    }
    function mark() {
      if (!active) return;
      const y = window.innerHeight * 0.35;
      let cur = null;
      $$("[data-toc]", active).forEach((sec) => { if (sec.getBoundingClientRect().top <= y) cur = sec; });
      $$("a", list).forEach((a) => a.classList.toggle("is-current", cur && a.getAttribute("href") === "#" + cur.id));
    }
    function check() {
      const y = window.innerHeight * 0.5;
      const ch = chaps.find((c) => { const r = c.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }) || null;
      build(ch); mark();
    }
    let t = false;
    window.addEventListener("scroll", () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; check(); }); } }, { passive: true });
    check();
  })();

  // ---------------------------------------------------------------------
  // 10. Árbol de relaciones: resaltar vínculos de un personaje
  // ---------------------------------------------------------------------
  (function relations() {
    const svg = $(".rel__svg");
    if (!svg) return;
    const edges = $$(".ge", svg).filter((e) => e.dataset.n);
    const nodes = $$(".gn", svg);
    const labels = $(".rel__labels", svg);
    const NS = "http://www.w3.org/2000/svg";
    let pinned = null;
    function clear() {
      svg.classList.remove("is-focus");
      edges.forEach((e) => e.classList.remove("is-on"));
      nodes.forEach((n) => n.classList.remove("is-on", "is-near"));
      labels.innerHTML = "";
    }
    function focus(node) {
      clear();
      const id = node.dataset.id;
      svg.classList.add("is-focus");
      node.classList.add("is-on");
      edges.forEach((e) => {
        const ns = e.dataset.n.split(" ");
        if (!ns.includes(id)) return;
        // en la línea de los padres, solo cuentan Gendo/Yui con Shinji
        e.classList.add("is-on");
        ns.forEach((n) => { if (n !== id) { const o = svg.querySelector(`.gn[data-id="${n}"]`); if (o) o.classList.add("is-near"); } });
        const g = document.createElementNS(NS, "g"); g.setAttribute("class", "gl");
        const t = document.createElementNS(NS, "text");
        t.setAttribute("x", e.dataset.lx); t.setAttribute("y", +e.dataset.ly + 4); t.textContent = e.dataset.label;
        g.appendChild(t); labels.appendChild(g);
        const b = t.getBBox();
        const r = document.createElementNS(NS, "rect");
        r.setAttribute("x", b.x - 6); r.setAttribute("y", b.y - 3); r.setAttribute("width", b.width + 12); r.setAttribute("height", b.height + 6);
        g.insertBefore(r, t);
      });
    }
    nodes.forEach((n) => {
      n.addEventListener("mouseenter", () => { if (!pinned) focus(n); });
      n.addEventListener("mouseleave", () => { if (!pinned) clear(); });
      n.addEventListener("focus", () => focus(n));
      n.addEventListener("blur", () => { if (!pinned) clear(); });
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pinned === n) { pinned = null; clear(); } else { pinned = n; focus(n); }
      });
      n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); n.click(); } });
    });
    document.addEventListener("click", (e) => { if (pinned && !e.target.closest(".rel__svg")) { pinned = null; clear(); } });
  })();
})();
