/* =========================================================
   SchoolPortal – Global script (shared across pages)
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- Navbar: scrolled state ---------- */
  const navbar = $("#navbar");
  const onScroll = () =>
    navbar && navbar.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Navbar: mobile menu ---------- */
  const toggle = $("#navToggle");
  const nav = $("#nav");
  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle?.addEventListener("click", () =>
    setMenu(toggle.getAttribute("aria-expanded") !== "true"),
  );
  $$(".nav a").forEach((a) =>
    a.addEventListener("click", () => setMenu(false)),
  );
  document.addEventListener(
    "keydown",
    (e) => e.key === "Escape" && setMenu(false),
  );

  /* ---------- Mark current page link ---------- */
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".nav__link").forEach((a) => {
    if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Feature list (tabs with auto-advance) ---------- */
  const items = $$(".feature-list__item");
  const panel = $("#featurePanel");
  if (items.length && panel) {
    const num = $("#featureNum"),
      title = $("#featureTitle"),
      text = $("#featureText");
    let index = 0,
      timer;

    const show = (i) => {
      index = i;
      items.forEach((b, n) => {
        const active = n === i;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panel.classList.add("is-changing");
      setTimeout(() => {
        const d = items[i].dataset;
        num.textContent = d.num;
        title.textContent = d.title;
        text.textContent = d.text;
        panel.classList.remove("is-changing");
      }, 220);
    };

    const start = () => {
      clearInterval(timer);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(() => show((index + 1) % items.length), 5000);
    };

    items.forEach((b, i) =>
      b.addEventListener("click", () => {
        show(i);
        start();
      }),
    );
    start();
  }

  /* ---------- Carousel arrows ---------- */
  const track = $("#lessonsTrack");
  if (track) {
    const step = () =>
      (track.querySelector(".card-media")?.offsetWidth || 300) + 16;
    $("#lessonsPrev")?.addEventListener("click", () =>
      track.scrollBy({ left: -step(), behavior: "smooth" }),
    );
    $("#lessonsNext")?.addEventListener("click", () =>
      track.scrollBy({ left: step(), behavior: "smooth" }),
    );
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight")
        track.scrollBy({ left: step(), behavior: "smooth" });
      if (e.key === "ArrowLeft")
        track.scrollBy({ left: -step(), behavior: "smooth" });
    });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
