/* Lumière Events: website mock-up scripts (no libraries, no build step). */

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
