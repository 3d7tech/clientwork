/* Mockup feedback widget.
   - Adds a "Feedback" button to every page.
   - Reviewers can comment on the whole page or pin a comment to a specific section
     (click "Pick a section", then click anywhere on the page).
   - Comments are saved in this browser (localStorage) and can be exported as
     JSON / CSV or emailed, then imported into another browser to merge.
   - feedback.html lists every comment across the whole mockup. */
(function () {
  const KEY = "rhng-mockup-feedback-v1";
  const NAME_KEY = "rhng-mockup-reviewer";
  let memory = [];        // fallback when localStorage is unavailable
  let storageOK = true;

  const FB = {
    load() {
      try { return JSON.parse(localStorage.getItem(KEY) || "[]"); }
      catch (e) { storageOK = false; return memory; }
    },
    save(list) {
      memory = list;
      try { localStorage.setItem(KEY, JSON.stringify(list)); storageOK = true; }
      catch (e) { storageOK = false; }
    },
    getName() { try { return localStorage.getItem(NAME_KEY) || ""; } catch (e) { return ""; } },
    setName(n) { try { localStorage.setItem(NAME_KEY, n); } catch (e) {} },
    esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
    fmt(ts) { try { return new Date(ts).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ts; } },
    uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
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
    stamp() { return new Date().toISOString().slice(0, 10); },
    exportJSON(list) { FB.download(`rayman-ng-feedback-${FB.stamp()}.json`, JSON.stringify(list, null, 2), "application/json"); },
    exportCSV(list) { FB.download(`rayman-ng-feedback-${FB.stamp()}.csv`, "﻿" + FB.toCSV(list), "text/csv"); },
    importJSON(file, done) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const incoming = JSON.parse(r.result);
          if (!Array.isArray(incoming)) throw new Error("not a list");
          const list = FB.load();
          const byId = new Map(list.map((x) => [x.id, x]));
          let added = 0, updated = 0;
          incoming.forEach((x) => {
            if (!x || !x.id || !x.comment) return;
            const cur = byId.get(x.id);
            if (!cur) { byId.set(x.id, x); added++; }
            else if ((x.updated || x.created) > (cur.updated || cur.created)) { byId.set(x.id, x); updated++; }
          });
          FB.save([...byId.values()]);
          done(`Imported: ${added} new, ${updated} updated.`);
        } catch (e) { done("That file couldn't be read. Please choose a feedback .json export."); }
      };
      r.readAsText(file);
    },
    emailText(list) {
      const lines = list.map((r, i) =>
        `${i + 1}. [${r.pageTitle}${r.sectionLabel ? " > " + r.sectionLabel : ""}] (${r.type}, ${r.priority}, ${r.status})\n   ${r.comment}\n   by ${r.name || "Anonymous"}, ${FB.fmt(r.created)}`);
      return "Rayman Healthcare Nigeria: mockup feedback\n\n" + lines.join("\n\n");
    },
    mailto(list) {
      let body = FB.emailText(list);
      if (body.length > 1800) body = body.slice(0, 1800) + "\n\n[Truncated - please also attach the exported JSON/CSV file]";
      location.href = "mailto:?subject=" + encodeURIComponent("Rayman Healthcare Nigeria - mockup feedback") + "&body=" + encodeURIComponent(body);
    },
    TYPES: ["General", "Content / wording", "Design / layout", "Feature request", "Bug / broken link", "Question"],
    PRIORITIES: ["Low", "Medium", "High"],
    STATUSES: ["Open", "In progress", "Resolved"],
  };
  window.RHFeedback = FB;

  const CSS = `
  .fb-btn{position:fixed;right:18px;bottom:18px;z-index:9998;background:#2a2b2d;color:#fff;border:0;border-radius:40px;padding:13px 20px;font:600 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3);display:flex;gap:8px;align-items:center}
  .fb-btn:hover{background:#d88f2e}.fb-count{background:#d88f2e;border-radius:20px;padding:1px 8px;font-size:13px}.fb-btn:hover .fb-count{background:#2a2b2d}
  .fb-panel{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);background:#fff;z-index:9999;box-shadow:-8px 0 30px rgba(0,0,0,.2);display:none;flex-direction:column;font:14px/1.5 system-ui,sans-serif;color:#222}
  .fb-panel.open{display:flex}.fb-head{background:#2a2b2d;color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center}
  .fb-head h3{margin:0;color:#fff;font:600 17px system-ui}.fb-head small{display:block;color:#d88f2e;font-weight:500}
  .fb-x{background:none;border:0;color:#fff;font-size:26px;cursor:pointer;line-height:1}
  .fb-body{overflow:auto;padding:16px 18px;flex:1}.fb-body label{display:block;font-weight:600;margin:10px 0 4px;font-size:13px}
  .fb-body input,.fb-body select,.fb-body textarea{width:100%;padding:9px 10px;border:1px solid #ccc;border-radius:6px;font:14px system-ui;box-sizing:border-box;background:#fff;color:#222}
  .fb-body textarea{min-height:96px;resize:vertical}.fb-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .fb-sec{display:flex;gap:8px;align-items:center}.fb-sec select{flex:1}
  .fb-b{border:1px solid #d88f2e;background:#d88f2e;color:#fff;border-radius:6px;padding:8px 12px;font:600 13px system-ui;cursor:pointer;white-space:nowrap}
  .fb-b.o{background:#fff;color:#a86818}.fb-b.g{border-color:#ccc;background:#f4f4f4;color:#333}.fb-b:disabled{opacity:.5}
  .fb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
  .fb-list h4{font:700 13px system-ui;text-transform:uppercase;letter-spacing:.6px;color:#666;margin:22px 0 8px;border-top:1px solid #eee;padding-top:16px}
  .fb-item{border:1px solid #e6e2dc;border-left:4px solid #d88f2e;border-radius:6px;padding:10px 12px;margin-bottom:10px;background:#fffdf9}
  .fb-item.Resolved{border-left-color:#0f7a4a;opacity:.75}.fb-item.High{border-left-color:#c0392b}
  .fb-meta{font-size:12px;color:#777;margin-bottom:4px}.fb-tag{display:inline-block;background:#f1ece4;border-radius:4px;padding:0 6px;margin-right:4px;font-size:11px;color:#5a4a33}
  .fb-item p{margin:4px 0 8px;white-space:pre-wrap;font-size:14px}.fb-item .fb-ctl{display:flex;gap:6px;flex-wrap:wrap}
  .fb-item .fb-ctl button,.fb-item .fb-ctl select{font:12px system-ui;padding:3px 8px;border:1px solid #ccc;border-radius:4px;background:#fff;cursor:pointer;width:auto}
  .fb-msg{font-size:13px;color:#0b5a36;background:#e5f3ec;border-radius:6px;padding:8px 10px;margin-top:10px;display:none}
  .fb-warn{font-size:12px;color:#7a5a00;background:#fff3cd;border-radius:6px;padding:8px 10px;margin-bottom:8px}
  .fb-foot{border-top:1px solid #eee;padding:12px 18px;display:flex;gap:8px;flex-wrap:wrap;background:#faf9f7}
  body.fb-picking [data-fb]{outline:2px dashed #d88f2e;outline-offset:-2px;cursor:crosshair}
  body.fb-picking [data-fb]:hover{outline:3px solid #d88f2e;background-color:rgba(216,143,46,.07)}
  .fb-pickbar{position:fixed;top:0;left:0;right:0;z-index:10000;background:#d88f2e;color:#fff;text-align:center;padding:12px;font:600 15px system-ui;display:none}
  body.fb-picking .fb-pickbar{display:block}
  .fb-pin{position:absolute;top:8px;right:8px;z-index:5;background:#2a2b2d;color:#fff;border-radius:14px;padding:2px 9px;font:600 12px system-ui;cursor:pointer;border:0}
  .fb-flash{animation:fbflash 1.6s ease}@keyframes fbflash{0%,60%{box-shadow:inset 0 0 0 4px #d88f2e}100%{box-shadow:none}}`;

  function init() {
    // Don't render the side widget on the dedicated feedback overview page.
    if (document.body.dataset.noWidget !== undefined) return;

    const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const pageTitle = document.body.dataset.page || document.title.split("|")[0].trim();

    // Identify commentable sections.
    const sections = [...document.querySelectorAll("[data-fb]")];
    sections.forEach((el, i) => {
      if (!el.id) el.id = "s-" + (el.dataset.fb || "section-" + i).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
    });

    document.body.insertAdjacentHTML("beforeend", `
      <div class="fb-pickbar">Click the section you want to comment on · <u style="cursor:pointer" id="fb-cancel-pick">Cancel</u> (Esc)</div>
      <button class="fb-btn" id="fb-open" aria-haspopup="dialog">💬 Feedback <span class="fb-count" id="fb-count">0</span></button>
      <aside class="fb-panel" id="fb-panel" role="dialog" aria-label="Page feedback">
        <div class="fb-head"><div><h3>Feedback on this page</h3><small>${FB.esc(pageTitle)}</small></div><button class="fb-x" id="fb-close" aria-label="Close">×</button></div>
        <div class="fb-body">
          <div class="fb-warn" id="fb-storage" style="display:none">Your browser is blocking local storage, so comments will be lost when you leave this page. Please export them before closing.</div>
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
            <div class="fb-actions"><button class="fb-b" type="submit" id="fb-save">💾 Save feedback</button>
              <button class="fb-b g" type="button" id="fb-reset" style="display:none">Cancel edit</button></div>
            <div class="fb-msg" id="fb-msg"></div>
          </form>
          <div class="fb-list"><h4>Saved on this page (<span id="fb-n">0</span>)</h4><div id="fb-items"></div></div>
        </div>
        <div class="fb-foot">
          <button class="fb-b o" id="fb-exp-json" title="Download all feedback as JSON (can be re-imported)">⬇ JSON</button>
          <button class="fb-b o" id="fb-exp-csv" title="Download all feedback as a spreadsheet">⬇ CSV</button>
          <button class="fb-b o" id="fb-mail" title="Open an email with all feedback">✉ Email</button>
          <button class="fb-b g" id="fb-imp" title="Merge a JSON export from someone else">⬆ Import</button>
          <a class="fb-b g" href="feedback.html" style="text-decoration:none">All pages →</a>
          <input type="file" id="fb-file" accept=".json,application/json" hidden>
        </div>
      </aside>`);

    const $ = (id) => document.getElementById(id);
    const panel = $("fb-panel");
    $("fb-name").value = FB.getName();

    const msg = (t) => { const m = $("fb-msg"); m.textContent = t; m.style.display = "block"; clearTimeout(msg.t); msg.t = setTimeout(() => (m.style.display = "none"), 3500); };
    const open = () => { panel.classList.add("open"); setTimeout(() => $("fb-comment").focus(), 50); };
    const close = () => panel.classList.remove("open");
    $("fb-open").onclick = () => (panel.classList.contains("open") ? close() : open());
    $("fb-close").onclick = close;

    function pageItems() { return FB.load().filter((x) => x.page === page); }

    function render() {
      const items = pageItems().sort((a, b) => (b.created > a.created ? 1 : -1));
      $("fb-count").textContent = items.filter((x) => x.status !== "Resolved").length;
      $("fb-n").textContent = items.length;
      $("fb-storage").style.display = storageOK ? "none" : "block";
      $("fb-items").innerHTML = items.length ? items.map((r) => `
        <div class="fb-item ${FB.esc(r.status)} ${FB.esc(r.priority)}" data-id="${FB.esc(r.id)}">
          <div class="fb-meta"><span class="fb-tag">${FB.esc(r.sectionLabel || "Whole page")}</span><span class="fb-tag">${FB.esc(r.type)}</span><span class="fb-tag">${FB.esc(r.priority)}</span></div>
          <p>${FB.esc(r.comment)}</p>
          <div class="fb-meta">${FB.esc(r.name || "Anonymous")} · ${FB.fmt(r.updated || r.created)}${r.updated ? " (edited)" : ""}</div>
          <div class="fb-ctl">
            <select data-act="status">${FB.STATUSES.map((s) => `<option${s === r.status ? " selected" : ""}>${s}</option>`).join("")}</select>
            ${r.section ? '<button data-act="goto">Show</button>' : ""}
            <button data-act="edit">Edit</button><button data-act="del">Delete</button>
          </div></div>`).join("") : '<p style="color:#888">No feedback yet. Be the first to comment on this page.</p>';

      // Pins on sections showing open comment counts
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

    function resetForm() {
      $("fb-edit-id").value = ""; $("fb-comment").value = ""; $("fb-section").value = "";
      $("fb-type").selectedIndex = 0; $("fb-priority").value = "Medium";
      $("fb-save").textContent = "💾 Save feedback"; $("fb-reset").style.display = "none";
    }
    $("fb-reset").onclick = resetForm;

    $("fb-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const comment = $("fb-comment").value.trim(); if (!comment) return;
      const name = $("fb-name").value.trim(); FB.setName(name);
      const secSel = $("fb-section");
      const now = new Date().toISOString();
      const list = FB.load();
      const editId = $("fb-edit-id").value;
      const data = { name, comment, type: $("fb-type").value, priority: $("fb-priority").value,
        section: secSel.value, sectionLabel: secSel.value ? secSel.options[secSel.selectedIndex].text : "" };
      if (editId) {
        const r = list.find((x) => x.id === editId); if (r) Object.assign(r, data, { updated: now });
      } else {
        list.push(Object.assign({ id: FB.uid(), page, pageTitle, status: "Open", created: now }, data));
      }
      FB.save(list); resetForm(); render();
      msg(storageOK ? "Saved. Your feedback is stored in this browser. Use Export or Email to send it to the team." : "Saved for this visit only. Please export before leaving.");
    });

    $("fb-items").addEventListener("click", (e) => {
      const btn = e.target.closest("button"); if (!btn) return;
      const id = btn.closest(".fb-item").dataset.id;
      const list = FB.load(); const r = list.find((x) => x.id === id); if (!r) return;
      if (btn.dataset.act === "del") {
        if (confirm("Delete this comment?")) { FB.save(list.filter((x) => x.id !== id)); render(); }
      } else if (btn.dataset.act === "edit") {
        $("fb-edit-id").value = r.id; $("fb-name").value = r.name; $("fb-comment").value = r.comment;
        $("fb-section").value = r.section || ""; $("fb-type").value = r.type; $("fb-priority").value = r.priority;
        $("fb-save").textContent = "💾 Update feedback"; $("fb-reset").style.display = "inline-block"; $("fb-comment").focus();
      } else if (btn.dataset.act === "goto") {
        const el = document.getElementById(r.section);
        if (el) { if (innerWidth < 800) close(); el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.remove("fb-flash"); void el.offsetWidth; el.classList.add("fb-flash"); }
      }
    });
    $("fb-items").addEventListener("change", (e) => {
      if (e.target.dataset.act !== "status") return;
      const id = e.target.closest(".fb-item").dataset.id;
      const list = FB.load(); const r = list.find((x) => x.id === id);
      if (r) { r.status = e.target.value; r.updated = new Date().toISOString(); FB.save(list); render(); }
    });

    // Section picking mode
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
    $("fb-file").onchange = (e) => { const f = e.target.files[0]; if (f) FB.importJSON(f, (t) => { render(); msg(t); }); e.target.value = ""; };

    // Keep multiple tabs in sync
    window.addEventListener("storage", (e) => { if (e.key === KEY) render(); });
    if (location.hash === "#feedback") open();
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
