/* LuxeLumiere design preview: menu, banner, gentle fade-in, enquiry form (mock only, sends nothing). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* Preview banner */
  var banner = document.querySelector(".preview-banner");
  if (banner) {
    try { if (sessionStorage.getItem("ll-preview-banner") === "hidden") banner.hidden = true; } catch (e) {}
    var closeBtn = banner.querySelector("button");
    if (closeBtn) closeBtn.addEventListener("click", function () {
      banner.hidden = true;
      try { sessionStorage.setItem("ll-preview-banner", "hidden"); } catch (e) {}
      var skip = document.querySelector(".skip-link");
      var brand = document.querySelector(".brand");
      if (brand) brand.focus();
      else if (skip) skip.focus();
    });
  }

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var mq = window.matchMedia("(max-width: 1099px)");
  function setMenu(open, returnFocus) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (!open && returnFocus) toggle.focus();
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
    });
    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") === "true" && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    var onChange = function () { if (!mq.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else mq.addListener(onChange);
  }

  /* Gentle fade-in, skipped when reduced motion is requested */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Floating WhatsApp button: shown once the hero is out of view */
  var wa = document.querySelector(".wa-float");
  var hero = document.querySelector(".hero");
  if (wa && hero && "IntersectionObserver" in window) {
    wa.classList.add("is-hidden");
    new IntersectionObserver(function (entries) {
      wa.classList.toggle("is-hidden", entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(hero);
  }

  /* Enquiry form */
  var form = document.getElementById("enquiry-form");
  if (!form) return;
  var occasionSel = form.querySelector("#f-occasion");
  var packageSel = form.querySelector("#f-package");

  function preselect(params) {
    if (params.occasion && occasionSel && occasionSel.querySelector('option[value="' + params.occasion + '"]')) occasionSel.value = params.occasion;
    if (params.package && packageSel && packageSel.querySelector('option[value="' + params.package + '"]')) packageSel.value = params.package;
  }

  // From the URL (works without JS-intercepted clicks too, e.g. links from packages.html)
  try {
    var qs = new URLSearchParams(window.location.search);
    preselect({ occasion: qs.get("occasion"), package: qs.get("package") });
  } catch (e) {}

  // Same-page links carry data attributes: preselect without reloading the page
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-occasion], a[data-package]");
    if (!a) return;
    var url = new URL(a.href, window.location.href);
    if (url.pathname !== window.location.pathname) return;
    e.preventDefault();
    preselect({ occasion: a.getAttribute("data-occasion"), package: a.getAttribute("data-package") });
    var target = document.getElementById("check-availability");
    if (history.replaceState) history.replaceState(null, "", url.search + "#check-availability");
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    var heading = target.querySelector("h2");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  });

  // Event date cannot be in the past
  var dateInput = form.querySelector("#f-date");
  if (dateInput) {
    var t = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    dateInput.min = t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
  }

  var messages = {
    "f-name": "Please enter your name.",
    "f-email": "Please enter your email address.",
    "f-email-format": "Please enter an email address in the format name@example.co.uk.",
    "f-date": "Please choose your event date.",
    "f-date-past": "Please choose a date from today onwards.",
    "f-venue": "Please tell us the venue or town.",
    "f-occasion": "Please choose the occasion.",
    "f-consent": "Please confirm you are happy for us to use your details to reply."
  };

  function fieldError(input) {
    var id = input.id;
    if (input.type === "checkbox") return input.checked ? "" : messages[id];
    var v = (input.value || "").trim();
    if (input.required && !v) return messages[id] || "Please complete this field.";
    if (id === "f-email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return messages["f-email-format"];
    if (id === "f-date" && v && input.min && v < input.min) return messages["f-date-past"];
    return "";
  }

  function show(input, msg) {
    var err = document.getElementById(input.id + "-error");
    if (err) err.textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
  }

  var checked = form.querySelectorAll("[required], #f-email");
  checked.forEach(function (input) {
    var evt = input.type === "checkbox" || input.tagName === "SELECT" ? "change" : "blur";
    input.addEventListener(evt, function () {
      if (input.getAttribute("aria-invalid") === "true" || (input.value && input.type !== "checkbox")) show(input, fieldError(input));
      else if (input.type === "checkbox") show(input, fieldError(input));
    });
  });

  var status = document.getElementById("form-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();               // design preview: never posts anywhere
    var first = null;
    checked.forEach(function (input) {
      var msg = fieldError(input);
      show(input, msg);
      if (msg && !first) first = input;
    });
    if (first) { if (status) status.hidden = true; first.focus(); return; }
    if (status) { status.hidden = false; status.focus(); }
  });
})();
