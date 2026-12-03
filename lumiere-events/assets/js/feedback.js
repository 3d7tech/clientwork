/* LuxeLumiere mock-up: client feedback widget
   Same approach as the raymanhealthcareng/ mock-up: a floating button opens a panel, comments are
   kept in this browser first, then sent as JSON to a small feedback service (a Cloudflare Worker).

   - Every page gets a "Leave feedback" button (bottom right) unless <body data-feedback-widget="off">.
   - Each comment is saved with the page name and full URL.
   - Comments are sent with fetch POST, body: {"action":"upsert","items":[{...}]} (the Rayman format).
   - If FEEDBACK_API is empty, or the service can't be reached, comments wait in this browser
     (localStorage) and are sent automatically on a later page view once the service is available.
   - This file only ever SENDS comments. Reading them back is private to the site owner and is not
     part of this repository: there is no viewer, list or admin key here.

   window.LumiereFeedback.send({comment, type, name}) is used by feedback.html for general feedback. */

/* ------------------------------------------------------------------
   FEEDBACK_API
   The Cloudflare Worker luxelumiere-api receives comments at /api/feedback.
   The URL is absolute so the GitHub Pages preview can use it as well
   (the Worker allows CORS from both sites).
   ------------------------------------------------------------------ */
const FEEDBACK_API = "https://luxelumiere.co.uk/api/feedback";

(function () {
  "use strict";

  const OUTBOX_KEY = "lumiere-mockup-feedback-outbox-v1";
  const NAME_KEY = "lumiere-mockup-reviewer-name";
  const TYPES = ["Design", "Wording", "Pricing", "Images", "Other"];
  let memoryOutbox = [];

  const read = function (key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  };
  const write = function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  };
  const outbox = function () { return read(OUTBOX_KEY, null) || memoryOutbox; };
  const setOutbox = function (list) { memoryOutbox = list; write(OUTBOX_KEY, list); };
  const uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };

  function pageInfo() {
    const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const title = document.body.getAttribute("data-page") || document.title.split("|")[0].trim();
    return { page: file, pageTitle: title, url: location.href.split("#")[0] };
  }

  function post(items) {
    return fetch(FEEDBACK_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upsert", items: items }),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok || d.ok === false) throw new Error(d.error || "HTTP " + r.status);
        return true;
      });
    });
  }

  /* Send everything waiting in this browser. Resolves "sent", "off" or "error". */
  function flush() {
    const waiting = outbox();
    if (!waiting.length) return Promise.resolve("sent");
    if (!FEEDBACK_API) return Promise.resolve("off");
    return post(waiting).then(function () {
      const sentIds = new Set(waiting.map(function (x) { return x.id; }));
      setOutbox(outbox().filter(function (x) { return !sentIds.has(x.id); }));
      return "sent";
    }).catch(function () { return "error"; });
  }

  /* Save one comment and try to send it. Resolves "sent", "off" or "error". */
  function send(fields) {
    const comment = String(fields.comment || "").trim();
    if (!comment) return Promise.reject(new Error("empty"));
    const name = String(fields.name || "").trim();
    if (name) write(NAME_KEY, name);
    const item = Object.assign({
      id: uid(),
      site: "lumiere-events",
      type: TYPES.indexOf(fields.type) >= 0 ? fields.type : "Not specified",
      name: name || "Anonymous",
      comment: comment.slice(0, 5000),
      created: new Date().toISOString(),
      viewport: window.innerWidth + "x" + window.innerHeight,
    }, pageInfo(), fields.page ? { page: fields.page, pageTitle: fields.pageTitle || fields.page } : {});
    setOutbox(outbox().concat([item]));
    return flush();
  }

  const MESSAGES = {
    sent: "Thank you. Your comment has been sent to the LuxeLumiere team.",
    off: "Thank you. Your comment is saved in this browser. The feedback service is not switched on yet, so it will be sent automatically once it is.",
    error: "Thank you. We could not reach the feedback service just now, so your comment is saved in this browser and will be sent the next time you open a page.",
  };

  window.LumiereFeedback = { send: send, flush: flush, messages: MESSAGES, types: TYPES, savedName: function () { return read(NAME_KEY, ""); } };

  const CSS = `
  .lfb-btn{position:fixed;right:16px;bottom:16px;z-index:900;display:inline-flex;align-items:center;gap:9px;background:#171717;color:#F5F0E7;border:1px solid #C5A572;border-radius:40px;padding:12px 18px;font:400 14px/1 Jost,Arial,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:0 10px 30px rgba(23,23,23,.25);transition:background .2s,color .2s}
  .lfb-btn:hover{background:#C5A572;color:#171717}.lfb-btn svg{width:17px;height:17px}
  .lfb-btn:focus-visible,.lfb-panel :focus-visible{outline:2px solid #171717;outline-offset:2px;box-shadow:0 0 0 5px #C5A572}
  .lfb-panel{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);z-index:1000;background:#FBF8F3;color:#171717;display:flex;flex-direction:column;font:300 16px/1.55 Jost,Arial,sans-serif;transform:translateX(105%);visibility:hidden;transition:transform .3s ease,visibility 0s .3s;border-left:1px solid #DDD2C1}
  .lfb-panel.open{transform:none;visibility:visible;box-shadow:-24px 0 60px rgba(23,23,23,.18);transition:transform .3s ease}
  .lfb-head{background:#171717;color:#F5F0E7;padding:20px 22px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
  .lfb-head h2{margin:0;font:500 26px/1.1 "Cormorant Garamond",Georgia,serif;color:#F5F0E7}.lfb-head p{margin:6px 0 0;font-size:13px;color:#C5A572}
  .lfb-x{background:none;border:1px solid #45413b;color:#F5F0E7;width:38px;height:38px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;flex:none}.lfb-x:hover{border-color:#C5A572}
  .lfb-body{padding:20px 22px;overflow:auto;flex:1}
  .lfb-body label{display:block;font-size:14px;font-weight:400;margin:16px 0 6px}.lfb-body label .o{color:#62584D;font-size:13px}
  .lfb-body input,.lfb-body select,.lfb-body textarea{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #BFB2A0;background:#fff;color:#171717;font:300 15px/1.4 Jost,Arial,sans-serif;border-radius:2px}
  .lfb-body textarea{min-height:140px;resize:vertical}
  .lfb-body input:focus,.lfb-body select:focus,.lfb-body textarea:focus{outline:none;border-color:#171717;box-shadow:0 0 0 3px rgba(197,165,114,.55)}
  .lfb-page{font-size:13px;color:#62584D;background:#F5F0E7;border:1px solid #E4DACB;padding:8px 10px;margin:0}
  .lfb-send{margin-top:18px;width:100%;padding:13px;background:#171717;color:#F5F0E7;border:1px solid #171717;font:400 15px Jost,Arial,sans-serif;letter-spacing:.05em;cursor:pointer;border-radius:2px}
  .lfb-send:hover{background:#C5A572;border-color:#C5A572;color:#171717}.lfb-send[disabled]{opacity:.6;cursor:wait}
  .lfb-msg{margin-top:14px;padding:12px 14px;font-size:14px;border-left:2px solid #C5A572;background:#F5F0E7}.lfb-msg:empty{display:none}
  .lfb-err{color:#8F2D20;font-size:13px;margin-top:6px}.lfb-err:empty{display:none}
  .lfb-foot{padding:14px 22px;border-top:1px solid #E4DACB;font-size:13px;color:#62584D}.lfb-foot a{color:#7A5C2E}
  @media print{.lfb-btn,.lfb-panel{display:none}}`;

  function widget() {
    if (document.body.getAttribute("data-feedback-widget") === "off") return;
    const info = pageInfo();
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    document.body.insertAdjacentHTML("beforeend",
      '<button type="button" class="lfb-btn" id="lfb-open" aria-controls="lfb-panel" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>Leave feedback</button>' +
      '<aside class="lfb-panel" id="lfb-panel" role="dialog" aria-labelledby="lfb-title" aria-hidden="true">' +
        '<div class="lfb-head"><div><h2 id="lfb-title">Leave feedback</h2><p>Tell us what you think of this page</p></div>' +
        '<button type="button" class="lfb-x" id="lfb-close" aria-label="Close feedback panel">&times;</button></div>' +
        '<div class="lfb-body"><form id="lfb-form" novalidate>' +
          '<p class="lfb-page">Page: <strong>' + esc(info.pageTitle) + '</strong></p>' +
          '<label for="lfb-comment">Your comment</label>' +
          '<textarea id="lfb-comment" name="comment" required placeholder="What would you like changed, added or removed?"></textarea>' +
          '<div class="lfb-err" id="lfb-comment-err" role="alert"></div>' +
          '<label for="lfb-type">Type <span class="o">(optional)</span></label>' +
          '<select id="lfb-type" name="type"><option value="">Choose a type</option>' +
            TYPES.map(function (t) { return "<option>" + t + "</option>"; }).join("") + '</select>' +
          '<label for="lfb-name">Your name <span class="o">(optional)</span></label>' +
          '<input id="lfb-name" name="name" autocomplete="name">' +
          '<button type="submit" class="lfb-send" id="lfb-send">Send feedback</button>' +
          '<div class="lfb-msg" id="lfb-msg" role="status" aria-live="polite"></div>' +
        '</form></div>' +
        '<div class="lfb-foot">Your comment is saved with this page&rsquo;s name and address. <a href="feedback.html">How the review works</a></div>' +
      '</aside>');

    const $ = function (id) { return document.getElementById(id); };
    const panel = $("lfb-panel"), openBtn = $("lfb-open");
    $("lfb-name").value = read(NAME_KEY, "");

    function open() {
      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
      setTimeout(function () { $("lfb-comment").focus(); }, 60);
    }
    function close() {
      if (!panel.classList.contains("open")) return;
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      openBtn.focus();
    }
    openBtn.addEventListener("click", function () { panel.classList.contains("open") ? close() : open(); });
    $("lfb-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    $("lfb-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const comment = $("lfb-comment").value.trim();
      $("lfb-comment-err").textContent = comment ? "" : "Please write a comment before sending.";
      if (!comment) { $("lfb-comment").focus(); return; }
      const btn = $("lfb-send");
      btn.disabled = true; btn.textContent = "Sending…"; $("lfb-msg").textContent = "";
      send({ comment: comment, type: $("lfb-type").value, name: $("lfb-name").value }).then(function (status) {
        $("lfb-msg").textContent = MESSAGES[status];
        $("lfb-comment").value = ""; $("lfb-type").value = "";
      }).finally(function () { btn.disabled = false; btn.textContent = "Send feedback"; });
    });

    if (location.hash === "#feedback") open();
  }

  function init() {
    if (FEEDBACK_API && outbox().length) flush(); // send anything saved on an earlier visit
    widget();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
