/* LuxeLumiere: website mock-up scripts (no libraries, no build step). */

/* ------------------------------------------------------------------
   PLACEHOLDER: FORM_ENDPOINT
   Where the booking enquiry form will send its data in the real build
   (for example a form service or a small serverless function).
   While this is an empty string the form sends nothing anywhere: it only
   checks the fields and shows a confirmation message on the page.
   ------------------------------------------------------------------ */
const FORM_ENDPOINT = ""; // PLACEHOLDER: add the real enquiry endpoint during the build

(function () {
  "use strict";

  /* Mobile navigation */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Header: a soft shadow once the page scrolls */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Gentle fade-in on scroll (skipped when the visitor prefers reduced motion) */
  const reveals = document.querySelectorAll(".reveal");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reveals.length) {
    if (reduced || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* Gallery: filter by occasion */
  const gallery = document.querySelector(".gallery");
  const filterBtns = document.querySelectorAll(".filters button[data-filter]");
  const status = document.getElementById("gallery-status");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      let shown = 0;
      gallery.querySelectorAll(".g-item").forEach(function (item) {
        const match = f === "all" || (item.getAttribute("data-cat") || "").split(" ").indexOf(f) !== -1;
        item.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = "Showing " + shown + (shown === 1 ? " image" : " images") + (f === "all" ? "" : ": " + btn.textContent.trim());
    });
  });

  /* Gallery: lightbox with keyboard support (Esc, left and right arrows, Tab stays inside) */
  if (gallery) {
    const icon = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    const box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Image viewer");
    box.innerHTML =
      '<button type="button" class="lb-btn lb-close" aria-label="Close image viewer">' + icon("M6 6l12 12M18 6L6 18") + '</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous image">' + icon("M15 5l-7 7 7 7") + '</button>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Next image">' + icon("M9 5l7 7-7 7") + '</button>' +
      '<figure><div class="lb-img-wrap"><img alt=""><span class="concept">Concept illustration</span></div><figcaption aria-live="polite"></figcaption></figure>';
    document.body.appendChild(box);
    const img = box.querySelector("img");
    const cap = box.querySelector("figcaption");
    let list = [], index = 0, opener = null;

    const visibleLinks = function () {
      return Array.prototype.filter.call(gallery.querySelectorAll(".g-item a"), function (a) { return !a.closest(".g-item").hidden; });
    };
    const show = function (i) {
      index = (i + list.length) % list.length;
      const a = list[index];
      const thumb = a.querySelector("img");
      const fig = a.closest("figure");
      const title = fig.querySelector("figcaption strong");
      const text = fig.querySelector("figcaption span");
      img.src = a.getAttribute("href");
      img.alt = thumb.getAttribute("alt");
      cap.innerHTML = "";
      if (title) { const s = document.createElement("strong"); s.textContent = title.textContent; cap.appendChild(s); }
      if (text) cap.appendChild(document.createTextNode(text.textContent));
      const c = document.createElement("span"); c.className = "lb-count"; c.textContent = (index + 1) + " of " + list.length; cap.appendChild(c);
    };
    const open = function (a) {
      list = visibleLinks();
      opener = a;
      show(list.indexOf(a));
      box.hidden = false;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(function () { box.classList.add("open"); });
      box.querySelector(".lb-close").focus();
    };
    const close = function () {
      box.classList.remove("open");
      box.hidden = true;
      document.body.style.overflow = "";
      if (opener) opener.focus();
    };
    gallery.addEventListener("click", function (e) {
      const a = e.target.closest(".g-item a");
      if (!a) return;
      e.preventDefault();
      open(a);
    });
    box.querySelector(".lb-close").addEventListener("click", close);
    box.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
    box.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      else if (e.key === "Tab") {
        const f = box.querySelectorAll("button");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* Booking enquiry form (mock-up only) */
  const form = document.getElementById("enquiry-form");
  if (!form) return;

  // Preselect a package or occasion from the link, e.g. booking-enquiry.html?package=signature
  const params = new URLSearchParams(location.search);
  const preset = { package: params.get("package"), occasion: params.get("occasion") };
  Object.keys(preset).forEach(function (key) {
    const value = preset[key];
    const select = form.elements[key];
    if (!value || !select) return;
    Array.prototype.forEach.call(select.options, function (o) {
      if (o.value === value) select.value = value;
    });
  });

  // Event date cannot be in the past
  const date = form.elements["event_date"];
  if (date) date.min = new Date().toISOString().slice(0, 10);

  const rules = {
    name: function (v) { return v.trim().length > 1 || "Please tell us your name."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Please enter a valid email address."; },
    phone: function (v) { return v.replace(/[^\d+]/g, "").length >= 10 || "Please enter a phone or WhatsApp number."; },
    event_date: function (v) { return !!v || "Please choose your event date."; },
    location: function (v) { return v.trim().length > 1 || "Please tell us where your event will be."; },
    occasion: function (v) { return !!v || "Please choose an occasion."; },
  };

  function check(name) {
    const field = form.elements[name];
    const error = document.getElementById(name + "-error");
    const result = rules[name](field.value);
    const ok = result === true;
    field.setAttribute("aria-invalid", ok ? "false" : "true");
    if (error) { error.textContent = ok ? "" : result; error.classList.toggle("show", !ok); }
    return ok;
  }

  Object.keys(rules).forEach(function (name) {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener("blur", function () { if (field.value) check(name); });
    // Clear an error as soon as it is fixed, so the layout doesn't shift under the user's next click.
    ["input", "change"].forEach(function (ev) {
      field.addEventListener(ev, function () { if (field.getAttribute("aria-invalid") === "true") check(name); });
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements["website"] && form.elements["website"].value) return; // spam trap
    let firstBad = null;
    Object.keys(rules).forEach(function (name) { if (!check(name) && !firstBad) firstBad = form.elements[name]; });
    if (firstBad) { firstBad.focus(); return; }

    const data = Object.fromEntries(new FormData(form));
    delete data.website;

    const done = function () {
      const confirm = document.getElementById("enquiry-confirm");
      const first = (data.name || "").trim().split(/\s+/)[0];
      const who = document.getElementById("confirm-name");
      if (who) who.textContent = first ? ", " + first : "";
      form.hidden = true;
      confirm.classList.add("show");
      confirm.focus();
    };

    if (!FORM_ENDPOINT) { done(); return; } // mock-up: nothing is sent

    fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () {
        const err = document.getElementById("form-error");
        err.textContent = "Sorry, your enquiry could not be sent just now. Please try again, or message us on WhatsApp.";
        err.classList.add("show");
      });
  });
})();
