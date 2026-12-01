// Progressive enhancement only: every word on the site reads the same with this file blocked.

// The App Store link. Empty until the app is live, so every [data-app-store] element reads
// "Coming to the App Store" and links nowhere. On launch day set it to
// "https://apps.apple.com/us/app/boutiqueiq/id6841141171" and each becomes the link.
var APP_STORE_URL = "";

(function () {
  if (!APP_STORE_URL) return;
  // The store link becomes the one brass action; "Try a question first" steps back to a link.
  Array.prototype.forEach.call(document.querySelectorAll("[data-try-link]"), function (el) {
    el.className = "text-link";
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-app-store]"), function (el) {
    var a = document.createElement("a");
    a.className = "button store store-live";
    a.href = APP_STORE_URL;
    a.textContent = "Get BoutiqueIQ on the App Store";
    el.replaceWith(a);
  });
})();

// Compact menu: close after a choice, a tap outside, or Escape (focus returns to the button).
(function () {
  var menu = document.querySelector(".menu");
  if (!menu) return;
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.removeAttribute("open"); });
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) menu.removeAttribute("open"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.open) { menu.removeAttribute("open"); menu.querySelector("summary").focus(); }
  });
})();

// Header: underline the section in view, and nothing when that section is not in the nav.
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".top-nav a[href^='#']"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main > section"));
  if (!links.length || !window.IntersectionObserver) return;
  var io = new IntersectionObserver(function (entries) {
    var current = null;
    entries.forEach(function (en) { if (en.isIntersecting) current = "#" + en.target.id; });
    if (current === null) return;
    links.forEach(function (a) {
      if (a.getAttribute("href") === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }, { rootMargin: "-45% 0px -54% 0px" });
  sections.forEach(function (el) { io.observe(el); });
})();

// Answer one: the model answer and the ticks stay hidden until asked for. Without this script
// they simply show.
(function () {
  var section = document.querySelector(".try");
  var button = document.querySelector("[data-try-toggle]");
  var status = document.querySelector("[data-try-status]");
  if (!section || !button) return;
  function set(open) {
    section.classList.toggle("is-closed", !open);
    section.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "Hide the model answer" : "Show the model answer";
    if (status) status.textContent = open ? "Model answer shown. All five rubric lines ticked, 11 of 11." : "";
  }
  section.classList.add("is-closed");
  button.setAttribute("aria-expanded", "false");
  button.hidden = false;
  button.addEventListener("click", function () { set(section.classList.contains("is-closed")); });
})();

// How a session goes: on wide screens without scroll-driven CSS, swap the pinned phone's screen
// as each step reaches the middle of the window. Phones and Reduce Motion get the stacked layout.
// ?nosda=1 forces this path in browsers that have scroll-driven CSS, to test it.
(function () {
  var session = document.querySelector(".session");
  if (!session || !window.IntersectionObserver) return;
  var force = /[?&]nosda=1/.test(window.location.search);
  if (force) document.documentElement.classList.add("no-sda");
  if (!force && window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return;
  var wide = window.matchMedia("(min-width: 961px) and (prefers-reduced-motion: no-preference)");
  var steps = Array.prototype.slice.call(session.querySelectorAll(".step"));
  function show(n) {
    session.setAttribute("data-step", String(n));
    steps.forEach(function (st, i) { st.classList.toggle("is-active", i + 1 === n); });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && wide.matches) show(steps.indexOf(en.target) + 1);
    });
  }, { rootMargin: "-48% 0px -48% 0px" });
  steps.forEach(function (s) { io.observe(s); });
  function sync() {
    session.classList.toggle("is-tracking", wide.matches);
    if (!wide.matches) session.removeAttribute("data-step");
    else if (!session.hasAttribute("data-step")) show(1);
  }
  sync();
  if (wide.addEventListener) wide.addEventListener("change", sync);
})();
