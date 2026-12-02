/* Mockup feedback widget - Rayman Healthcare Nigeria
   Saving options:
   1. Project team (automatic, shared): every comment is saved to the project's feedback service
      (a Cloudflare Worker at FEEDBACK_API). GET returns {ok, items}; POST {action:"upsert"|"delete", items}.
   2. GitHub Issues - "GitHub issue" opens a pre-filled issue on GITHUB_REPO (reviewer needs a GitHub login).
   3. Files - export JSON / CSV (opens in Excel), import JSON to merge.
   Comments are always also kept in the reviewer's browser (localStorage) so nothing is lost offline. */
const FEEDBACK_CONFIG = Object.assign({
  FEEDBACK_API: "https://ryman-feedback.richard3d7.workers.dev", // feedback service (allows https://3d7tech.github.io only)
  GITHUB_REPO: "3d7tech/clientwork",    // used by the "GitHub issue" buttons
}, window.RH_FEEDBACK_CONFIG || {}); // optional override, used for testing

(function () {
  const KEY = "rhng-mockup-feedback-v1";
  const NAME_KEY = "rhng-mockup-reviewer";
  const DELETED_KEY = "rhng-mockup-deleted-v1";
  // The feedback service's storage can return a slightly older copy for up to about a minute after
  // a change. For this long after saving or deleting, trust this browser's version instead.
  const GRACE_MS = 3 * 60 * 1000;
  const recentDeletes = () => {
    try {
      const d = JSON.parse(localStorage.getItem(DELETED_KEY) || "{}"), now = Date.now();
      Object.keys(d).forEach((id) => { if (now - d[id] > GRACE_MS) delete d[id]; });
      return d;
    } catch (e) { return {}; }
  };
  const rememberDelete = (id) => { try { const d = recentDeletes(); d[id] = Date.now(); localStorage.setItem(DELETED_KEY, JSON.stringify(d)); } catch (e) {} };
  const C = FEEDBACK_CONFIG;
  let memory = [];
  let storageOK = true;
  const listeners = [];

  const FB = {
    config: C,
    syncStatus: C.FEEDBACK_API ? "connecting" : "off", // off | connecting | ok | error
    onChange(fn) { listeners.push(fn); },
    emit() { listeners.forEach((fn) => { try { fn(); } catch (e) {} }); },

    load() {
      try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
      catch (e) { storageOK = false; return memory; }
    },
    save(list) {
      memory = list;
      try { localStorage.setItem(KEY, JSON.stringify(list)); storageOK = true; }
      catch (e) { storageOK = false; }
    },
    storageOK() { return storageOK; },
    getName() { try { return localStorage.getItem(NAME_KEY) || ""; } catch (e) { return ""; } },
    setName(n) { try { localStorage.setItem(NAME_KEY, n); } catch (e) {} },
    esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
    fmt(ts) { const d = new Date(ts); return isNaN(d) ? String(ts || "") : d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }); },
    uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    stamp() { return new Date().toISOString().slice(0, 10); },
    TYPES: ["General", "Content / wording", "Design / layout", "Images", "Feature request", "Bug / broken link", "Question"],
    PRIORITIES: ["Low", "Medium", "High"],
    STATUSES: ["Open", "In progress", "Resolved"],

    /* ---------- record operations (local + feedback service) ---------- */
    upsert(item) {
      const list = FB.load();
      const next = Object.assign({}, item, { synced: false });
      const i = list.findIndex((x) => x.id === item.id);
      if (i >= 0) list[i] = next; else list.push(next);
      FB.save(list); FB.emit(); FB.push("upsert", [next]);
    },
    remove(id) {
      const list = FB.load(); const item = list.find((x) => x.id === id);
      rememberDelete(id);
      FB.save(list.filter((x) => x.id !== id)); FB.emit();
      if (item && item.synced) FB.push("delete", [item]);
    },
    strip(x) { const { synced, syncedAt, ...rest } = x; return rest; },
    markSynced(ids) {
      const list = FB.load(); let changed = false;
      list.forEach((x) => { if (ids.has(x.id) && !x.synced) { x.synced = true; x.syncedAt = Date.now(); changed = true; } });
      if (changed) FB.save(list);
    },

    /* ---------- sync with the feedback service ---------- */
    push(action, items) {
      if (!C.FEEDBACK_API || !items.length) return Promise.resolve(false);
      FB.syncStatus = "saving"; FB.emit();
      return fetch(C.FEEDBACK_API, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, items: items.map(FB.strip) }) })
        .then((r) => r.json().catch(() => ({})).then((d) => { if (!r.ok || !d.ok) throw new Error(d.error || r.status); }))
        .then(() => { if (action === "upsert") FB.markSynced(new Set(items.map((x) => x.id))); FB.syncStatus = "ok"; FB.emit(); return true; })
        .catch(() => { FB.syncStatus = "error"; FB.emit(); return false; });
    },
    pull() {
      if (!C.FEEDBACK_API) return Promise.resolve(false);
      FB.syncStatus = "connecting"; FB.emit();
      return fetch(C.FEEDBACK_API, { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => {
          if (!data || !data.ok) throw new Error("bad response");
          const deleted = recentDeletes();
          const remote = new Map((data.items || []).filter((x) => !deleted[x.id]).map((x) => [x.id, x]));
          const merged = [];
          const toUpload = [];
          FB.load().forEach((x) => {
            const r = remote.get(x.id);
            if (!r) {
              // Saved earlier but missing now: deleted by someone else, unless it was saved moments ago
              // and the service just hasn't caught up yet.
              if (x.synced && Date.now() - (x.syncedAt || 0) > GRACE_MS) return;
              if (x.synced) { merged.push(x); return; }
              toUpload.push(x); merged.push(x); // never reached the repo yet: keep and upload
            } else if (!x.synced && (x.updated || x.created) > (r.updated || r.created)) {
              toUpload.push(x); merged.push(x); // local edit not uploaded yet
            } else merged.push(Object.assign({}, r, { synced: true }));
            remote.delete(x.id);
          });
          remote.forEach((r) => merged.push(Object.assign({}, r, { synced: true })));
          FB.save(merged);
          FB.syncStatus = "ok"; FB.emit();
          if (toUpload.length) FB.push("upsert", toUpload);
          return true;
        })
        .catch(() => { FB.syncStatus = "error"; FB.emit(); return false; });
    },
    unsyncedCount() { return C.FEEDBACK_API ? FB.load().filter((x) => !x.synced).length : 0; },
    statusLabel() {
      const n = FB.unsyncedCount();
      return {
        off: "Saved in this browser only",
        connecting: "Loading shared feedback…",
        saving: "Saving…",
        ok: n ? `✓ Connected · ${n} comment(s) waiting to send` : "✓ Comments are saved and sent to the project team",
        error: "⚠ Couldn't reach the feedback service. Saved in this browser and will be sent on your next visit.",
      }[FB.syncStatus];
    },

    /* ---------- files ---------- */
    toCSV(list) {
      const cols = ["page", "pageTitle", "sectionLabel", "type", "priority", "status", "name", "comment", "created", "updated", "id"];
      const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
      return [cols.join(",")].concat(list.map((r) => cols.map((c) => q(r[c])).join(","))).join("\r\n");
    },
    download(filename, text, type) {
      const blob = new Blob([text], { type });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    exportJSON(list) { FB.download(`rayman-ng-feedback-${FB.stamp()}.json`, JSON.stringify(list.map(FB.strip), null, 2), "application/json"); },
    exportCSV(list) { FB.download(`rayman-ng-feedback-${FB.stamp()}.csv`, "﻿" + FB.toCSV(list), "text/csv"); },
    importJSON(file, done) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const incoming = JSON.parse(r.result);
          if (!Array.isArray(incoming)) throw new Error("not a list");
          const list = FB.load();
          const byId = new Map(list.map((x) => [x.id, x]));
          const changed = [];
          incoming.forEach((x) => {
            if (!x || !x.id || !x.comment) return;
            const cur = byId.get(x.id);
            if (!cur || (x.updated || x.created) > (cur.updated || cur.created)) { byId.set(x.id, x); changed.push(x); }
          });
          FB.save([...byId.values()].map((x) => changed.includes(x) ? Object.assign({}, x, { synced: false }) : x));
          FB.emit(); FB.push("upsert", changed.map((x) => Object.assign({}, x, { synced: false })));
          done(`Imported ${changed.length} comment${changed.length === 1 ? "" : "s"}.`);
        } catch (e) { done("That file couldn't be read. Please choose a feedback .json export."); }
      };
      r.readAsText(file);
    },

    /* ---------- email & GitHub issues ---------- */
    line(r) { return `[${r.pageTitle}${r.sectionLabel ? " › " + r.sectionLabel : ""}] (${r.type} · ${r.priority} · ${r.status})\n${r.comment}\n— ${r.name || "Anonymous"}, ${FB.fmt(r.created)}`; },
    mailto(list) {
      let body = "Rayman Healthcare Nigeria: mockup feedback\n\n" + list.map((r, i) => `${i + 1}. ${FB.line(r)}`).join("\n\n");
      if (body.length > 1800) body = body.slice(0, 1800) + "\n\n[Truncated - please also attach the exported CSV/JSON file]";
      location.href = "mailto:?subject=" + encodeURIComponent("Rayman Healthcare Nigeria - mockup feedback") + "&body=" + encodeURIComponent(body);
    },
    pageUrl(r) { return new URL(r.page + (r.section ? "#" + r.section : ""), location.href).href; },
    issue(r) {
      const title = `[Mockup feedback] ${r.pageTitle}${r.sectionLabel ? " › " + r.sectionLabel : ""}: ${r.comment.slice(0, 60)}${r.comment.length > 60 ? "…" : ""}`;
      const body = `**Page:** [${r.pageTitle}](${FB.pageUrl(r)})\n**Section:** ${r.sectionLabel || "Whole page"}\n**Type:** ${r.type}\n**Priority:** ${r.priority}\n**Status:** ${r.status}\n**From:** ${r.name || "Anonymous"} · ${FB.fmt(r.created)}\n\n---\n\n${r.comment}\n\n<sub>Feedback id: ${r.id}</sub>`;
      FB.openIssue(title, body);
    },
    issueAll(list) {
      let body = `Feedback collected from the Rayman Healthcare Nigeria mockup (${list.length} comments).\n\n` +
        list.map((r) => `- [ ] **${r.pageTitle}${r.sectionLabel ? " › " + r.sectionLabel : ""}** (${r.type}, ${r.priority}): ${r.comment.replace(/\n+/g, " ")} — _${r.name || "Anonymous"}_`).join("\n");
      if (body.length > 6000) body = body.slice(0, 6000) + "\n\n_Truncated: please attach the exported CSV for the full list._";
      FB.openIssue(`[Mockup feedback] ${list.length} comments · ${FB.stamp()}`, body);
    },
    openIssue(title, body) {
      window.open(`https://github.com/${C.GITHUB_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, "_blank", "noopener");
    },
  };
  window.RHFeedback = FB;

  const CSS = `
  .fb-btn{position:fixed;right:22px;bottom:22px;z-index:9998;background:#292929;color:#fff;border:1px solid rgba(200,146,60,.6);border-radius:40px;padding:13px 20px;font:600 14px/1 Montserrat,system-ui,sans-serif;letter-spacing:.02em;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center;transition:.2s}
  .fb-btn:hover{background:#DF942A;border-color:#DF942A}.fb-count{background:#DF942A;color:#292929;border-radius:20px;padding:3px 8px;font-size:12px}.fb-btn:hover .fb-count{background:#292929;color:#fff}
  .fb-panel{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);background:#fff;z-index:9999;box-shadow:-20px 0 60px rgba(0,0,0,.25);display:flex;flex-direction:column;font:14px/1.5 Montserrat,system-ui,sans-serif;color:#23262b;transform:translateX(105%);visibility:hidden;box-shadow:none;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s .3s}
  .fb-panel.open{transform:none;visibility:visible;box-shadow:-20px 0 60px rgba(0,0,0,.25);transition:transform .3s cubic-bezier(.2,.8,.2,1)}.fb-head{background:#292929;color:#fff;padding:18px 22px;display:flex;justify-content:space-between;align-items:center}
  .fb-head h3{margin:0;color:#fff;font:600 18px Montserrat,system-ui,sans-serif}.fb-head small{display:block;color:#F0B45A;font:600 11px Montserrat,system-ui;letter-spacing:.14em;text-transform:uppercase;margin-top:2px}
  .fb-x{background:none;border:0;color:#fff;font-size:28px;cursor:pointer;line-height:1;opacity:.8}.fb-x:hover{opacity:1}
  .fb-sync{font-size:12px;padding:7px 22px;background:#f6f1e8;color:#6b5634;border-bottom:1px solid #ece3d3}.fb-sync.ok{background:#e9f4ee;color:#0e5a3a}.fb-sync.error{background:#fff3cd;color:#7a5a00}.fb-sync.saving,.fb-sync.connecting{background:#f6f1e8}
  .fb-body{overflow:auto;padding:18px 22px;flex:1}.fb-body label{display:block;font-weight:700;margin:12px 0 5px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#6b6e73}
  .fb-body input,.fb-body select,.fb-body textarea{width:100%;padding:10px 12px;border:1px solid #ddd6cb;border-radius:4px;font:14px Montserrat,system-ui;box-sizing:border-box;background:#fff;color:#23262b}
  .fb-body input:focus,.fb-body select:focus,.fb-body textarea:focus{outline:none;border-color:#DF942A;box-shadow:0 0 0 3px rgba(200,146,60,.15)}
  .fb-body textarea{min-height:100px;resize:vertical}.fb-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .fb-sec{display:flex;gap:8px;align-items:center}.fb-sec select{flex:1}
  .fb-b{border:1px solid #DF942A;background:#DF942A;color:#292929;border-radius:4px;padding:9px 13px;font:700 12px Montserrat,system-ui;letter-spacing:.04em;cursor:pointer;white-space:nowrap;text-decoration:none;display:inline-block}
  .fb-b:hover{background:#C47F1C;border-color:#C47F1C}.fb-b.o{background:#fff;color:#8F5A0F}.fb-b.o:hover{background:#faf3e7}.fb-b.g{border-color:#ddd6cb;background:#f7f4ef;color:#23262b}
  .fb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
  .fb-list h4{font:700 11px Montserrat,system-ui;text-transform:uppercase;letter-spacing:.14em;color:#6b6e73;margin:24px 0 10px;border-top:1px solid #eee;padding-top:18px}
  .fb-item{border:1px solid #ece6dc;border-left:3px solid #DF942A;border-radius:4px;padding:12px 14px;margin-bottom:10px;background:#fdfbf7}
  .fb-item.Resolved{border-left-color:#0e5a3a;opacity:.7}.fb-item.High{border-left-color:#b23a2b}
  .fb-meta{font-size:12px;color:#7a7d82;margin-bottom:4px}.fb-tag{display:inline-block;background:#f1ebe1;border-radius:3px;padding:1px 7px;margin-right:4px;font-size:11px;color:#5a4a33}
  .fb-item p{margin:6px 0 8px;white-space:pre-wrap;font-size:14px}.fb-ctl{display:flex;gap:6px;flex-wrap:wrap}
  .fb-ctl button,.fb-ctl select{font:12px Montserrat,system-ui;padding:4px 9px;border:1px solid #ddd6cb;border-radius:3px;background:#fff;cursor:pointer;width:auto;color:#23262b}
  .fb-ctl button:hover{border-color:#DF942A}
  .fb-msg{font-size:13px;color:#0e5a3a;background:#e9f4ee;border-radius:4px;padding:9px 12px;margin-top:12px;display:none}
  .fb-warn{font-size:12px;color:#7a5a00;background:#fff3cd;border-radius:4px;padding:8px 10px;margin-bottom:8px}
  .fb-foot{border-top:1px solid #eee;padding:14px 22px;display:flex;gap:8px;flex-wrap:wrap;background:#faf8f4}
  body.fb-picking [data-fb]{outline:2px dashed #DF942A;outline-offset:-4px;cursor:crosshair}
  body.fb-picking [data-fb]:hover{outline:3px solid #DF942A;box-shadow:inset 0 0 0 2000px rgba(200,146,60,.08)}
  .fb-pickbar{position:fixed;top:0;left:0;right:0;z-index:10000;background:#DF942A;color:#292929;text-align:center;padding:14px;font:700 14px Montserrat,system-ui;display:none}
  body.fb-picking .fb-pickbar{display:block}
  .fb-pin{position:absolute;top:14px;right:14px;z-index:5;background:#292929;color:#fff;border-radius:14px;padding:4px 10px;font:700 12px Montserrat,system-ui;cursor:pointer;border:1px solid #DF942A}
  .fb-flash{animation:fbflash 1.6s ease}@keyframes fbflash{0%,60%{box-shadow:inset 0 0 0 4px #DF942A}100%{box-shadow:none}}`;

  function init() {
    if (C.FEEDBACK_API) FB.pull();
    window.addEventListener("storage", (e) => { if (e.key === KEY) FB.emit(); });
    if (document.body.dataset.noWidget !== undefined) return; // feedback hub renders its own UI

    const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const pageTitle = document.body.dataset.page || document.title.split("|")[0].trim();

    const sections = [...document.querySelectorAll("[data-fb]")];
    sections.forEach((el, i) => {
      if (!el.id) el.id = "s-" + (el.dataset.fb || "section-" + i).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
    });

    document.body.insertAdjacentHTML("beforeend", `
      <div class="fb-pickbar">Click the section you want to comment on · <u style="cursor:pointer" id="fb-cancel-pick">Cancel</u> (Esc)</div>
      <button class="fb-btn" id="fb-open" aria-haspopup="dialog">💬 Feedback <span class="fb-count" id="fb-count">0</span></button>
      <aside class="fb-panel" id="fb-panel" role="dialog" aria-label="Page feedback">
        <div class="fb-head"><div><small>Feedback on this page</small><h3>${FB.esc(pageTitle)}</h3></div><button class="fb-x" id="fb-close" aria-label="Close">×</button></div>
        <div class="fb-sync" id="fb-sync"></div>
        <div class="fb-body">
          <div class="fb-warn" id="fb-storage" style="display:none">Your browser is blocking local storage. Comments are still sent to the project team, but please export a copy before closing.</div>
          <form id="fb-form">
            <input type="hidden" id="fb-edit-id">
            <label for="fb-name">Your name</label><input id="fb-name" placeholder="e.g. Client / Project manager" autocomplete="name">
            <label for="fb-section">Which part of the page?</label>
            <div class="fb-sec"><select id="fb-section"><option value="">Whole page</option>
              ${sections.map((s) => `<option value="${s.id}">${FB.esc(s.dataset.fb)}</option>`).join("")}</select>
              <button type="button" class="fb-b o" id="fb-pick" title="Click a section on the page">🎯 Pick</button></div>
            <div class="fb-2"><div><label for="fb-type">Type</label><select id="fb-type">${FB.TYPES.map((t) => `<option>${t}</option>`).join("")}</select></div>
              <div><label for="fb-priority">Priority</label><select id="fb-priority">${FB.PRIORITIES.map((t) => `<option${t === "Medium" ? " selected" : ""}>${t}</option>`).join("")}</select></div></div>
            <label for="fb-comment">Comment</label><textarea id="fb-comment" required placeholder="What should change, be added or removed?"></textarea>
            <div class="fb-actions"><button class="fb-b" type="submit" id="fb-save">Save feedback</button>
              <button class="fb-b g" type="button" id="fb-reset" style="display:none">Cancel edit</button></div>
            <div class="fb-msg" id="fb-msg"></div>
          </form>
          <div class="fb-list"><h4>Comments on this page (<span id="fb-n">0</span>)</h4><div id="fb-items"></div></div>
        </div>
        <div class="fb-foot">
          <button class="fb-b o" id="fb-exp-csv" title="Download all feedback as a spreadsheet (opens in Excel)">⬇ Excel / CSV</button>
          <button class="fb-b o" id="fb-exp-json" title="Download all feedback as JSON (can be re-imported)">⬇ JSON</button>
          <button class="fb-b o" id="fb-mail" title="Open an email with all feedback">✉ Email</button>
          <button class="fb-b g" id="fb-imp" title="Merge a JSON export from someone else">⬆ Import</button>
          <a class="fb-b g" href="feedback.html">All feedback →</a>
          <input type="file" id="fb-file" accept=".json,application/json" hidden>
        </div>
      </aside>`);

    const $ = (id) => document.getElementById(id);
    const panel = $("fb-panel");
    $("fb-name").value = FB.getName();

    const msg = (t) => { const m = $("fb-msg"); m.textContent = t; m.style.display = "block"; clearTimeout(msg.t); msg.t = setTimeout(() => (m.style.display = "none"), 4000); };
    const open = () => { panel.classList.add("open"); setTimeout(() => $("fb-comment").focus(), 80); };
    const close = () => panel.classList.remove("open");
    $("fb-open").onclick = () => (panel.classList.contains("open") ? close() : open());
    $("fb-close").onclick = close;

    const pageItems = () => FB.load().filter((x) => x.page === page);

    function render() {
      const items = pageItems().sort((a, b) => (b.created > a.created ? 1 : -1));
      $("fb-count").textContent = items.filter((x) => x.status !== "Resolved").length;
      $("fb-n").textContent = items.length;
      $("fb-storage").style.display = FB.storageOK() ? "none" : "block";
      const sync = $("fb-sync"); sync.textContent = FB.statusLabel(); sync.className = "fb-sync " + FB.syncStatus;
      $("fb-items").innerHTML = items.length ? items.map((r) => `
        <div class="fb-item ${FB.esc(r.status).replace(/\s/g, "")} ${FB.esc(r.priority)}" data-id="${FB.esc(r.id)}">
          <div class="fb-meta"><span class="fb-tag">${FB.esc(r.sectionLabel || "Whole page")}</span><span class="fb-tag">${FB.esc(r.type)}</span><span class="fb-tag">${FB.esc(r.priority)}</span>${C.FEEDBACK_API && !r.synced ? '<span class="fb-tag" title="Will be sent when the feedback service is reachable">not sent yet</span>' : ""}</div>
          <p>${FB.esc(r.comment)}</p>
          <div class="fb-meta">${FB.esc(r.name || "Anonymous")} · ${FB.fmt(r.updated || r.created)}${r.updated ? " (edited)" : ""}</div>
          <div class="fb-ctl">
            <select data-act="status" aria-label="Status">${FB.STATUSES.map((s) => `<option${s === r.status ? " selected" : ""}>${s}</option>`).join("")}</select>
            ${r.section ? '<button data-act="goto">Show</button>' : ""}
            <button data-act="edit">Edit</button><button data-act="issue" title="Open as a GitHub issue">GitHub issue</button><button data-act="del">Delete</button>
          </div></div>`).join("") : '<p style="color:#888">No feedback yet. Be the first to comment on this page.</p>';

      document.querySelectorAll(".fb-pin").forEach((p) => p.remove());
      const counts = {};
      items.forEach((r) => { if (r.section && r.status !== "Resolved") counts[r.section] = (counts[r.section] || 0) + 1; });
      Object.entries(counts).forEach(([id, n]) => {
        const el = document.getElementById(id); if (!el) return;
        const pin = document.createElement("button");
        pin.className = "fb-pin"; pin.textContent = `💬 ${n}`; pin.title = "View feedback on this section";
        pin.onclick = (e) => { e.stopPropagation(); open(); };
        el.appendChild(pin);
      });
    }
    FB.onChange(render);

    function resetForm() {
      $("fb-edit-id").value = ""; $("fb-comment").value = ""; $("fb-section").value = "";
      $("fb-type").selectedIndex = 0; $("fb-priority").value = "Medium";
      $("fb-save").textContent = "Save feedback"; $("fb-reset").style.display = "none";
    }
    $("fb-reset").onclick = resetForm;

    $("fb-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const comment = $("fb-comment").value.trim(); if (!comment) return;
      const name = $("fb-name").value.trim(); FB.setName(name);
      const secSel = $("fb-section");
      const now = new Date().toISOString();
      const editId = $("fb-edit-id").value;
      const existing = editId && FB.load().find((x) => x.id === editId);
      const data = { name, comment, type: $("fb-type").value, priority: $("fb-priority").value,
        section: secSel.value, sectionLabel: secSel.value ? secSel.options[secSel.selectedIndex].text : "" };
      FB.upsert(existing ? Object.assign({}, existing, data, { updated: now })
        : Object.assign({ id: FB.uid(), page, pageTitle, status: "Open", created: now, updated: "" }, data));
      resetForm();
      msg(C.FEEDBACK_API ? "Saved and sent to the project team." : "Saved in this browser. Use Excel/CSV, Email or GitHub issue to share it.");
    });

    $("fb-items").addEventListener("click", (e) => {
      const btn = e.target.closest("button"); if (!btn) return;
      const id = btn.closest(".fb-item").dataset.id;
      const r = FB.load().find((x) => x.id === id); if (!r) return;
      const act = btn.dataset.act;
      if (act === "del") { if (confirm("Delete this comment?")) FB.remove(id); }
      else if (act === "issue") FB.issue(r);
      else if (act === "edit") {
        $("fb-edit-id").value = r.id; $("fb-name").value = r.name; $("fb-comment").value = r.comment;
        $("fb-section").value = r.section || ""; $("fb-type").value = r.type; $("fb-priority").value = r.priority;
        $("fb-save").textContent = "Update feedback"; $("fb-reset").style.display = "inline-block"; $("fb-comment").focus();
      } else if (act === "goto") {
        const el = document.getElementById(r.section);
        if (el) { if (innerWidth < 800) close(); el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.remove("fb-flash"); void el.offsetWidth; el.classList.add("fb-flash"); }
      }
    });
    $("fb-items").addEventListener("change", (e) => {
      if (e.target.dataset.act !== "status") return;
      const r = FB.load().find((x) => x.id === e.target.closest(".fb-item").dataset.id);
      if (r) FB.upsert(Object.assign({}, r, { status: e.target.value, updated: new Date().toISOString() }));
    });

    const stopPick = () => document.body.classList.remove("fb-picking");
    $("fb-pick").onclick = () => { close(); document.body.classList.add("fb-picking"); };
    $("fb-cancel-pick").onclick = () => { stopPick(); open(); };
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (document.body.classList.contains("fb-picking")) { stopPick(); open(); } else close(); } });
    document.addEventListener("click", (e) => {
      if (!document.body.classList.contains("fb-picking")) return;
      const sec = e.target.closest("[data-fb]"); if (!sec) return;
      e.preventDefault(); e.stopPropagation();
      stopPick(); $("fb-section").value = sec.id; open();
    }, true);

    $("fb-exp-json").onclick = () => FB.exportJSON(FB.load());
    $("fb-exp-csv").onclick = () => FB.exportCSV(FB.load());
    $("fb-mail").onclick = () => { const l = FB.load(); if (!l.length) return msg("There is no feedback to email yet."); FB.mailto(l); };
    $("fb-imp").onclick = () => $("fb-file").click();
    $("fb-file").onchange = (e) => { const f = e.target.files[0]; if (f) FB.importJSON(f, msg); e.target.value = ""; };

    if (location.hash === "#feedback") open();
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
