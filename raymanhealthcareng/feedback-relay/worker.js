/**
 * Rayman Healthcare Nigeria mockup: feedback relay (Cloudflare Worker).
 *
 * Saves reviewer feedback from the mockup site into a JSON file in the GitHub repo,
 * e.g. raymanhealthcareng/feedback/feedback.json, so it can be read by people and coding agents.
 * The GitHub token lives only here (as an encrypted Worker secret), never in the website.
 *
 *   GET  /  -> { ok, items: [...] }       current feedback list
 *   POST /  -> { action: "upsert" | "delete", items: [...] }
 *
 * The only setting you must add (Worker > Settings > Variables and Secrets):
 *   GITHUB_TOKEN  (type: Secret)  fine-grained token, only 3d7tech/clientwork, "Contents: Read and write"
 *
 * Everything else defaults to the values in DEFAULTS below and can be overridden with
 * Worker variables of the same name if the repo, branch or site address changes.
 */
const DEFAULTS = {
  GITHUB_REPO: "3d7tech/clientwork",
  GITHUB_BRANCH: "claude/friendly-cannon-xjhe6e", // the branch GitHub Pages serves
  FEEDBACK_PATH: "raymanhealthcareng/feedback/feedback.json",
  ALLOWED_ORIGINS: "https://3d7tech.github.io",
};

const TYPES = ["General", "Content / wording", "Design / layout", "Images", "Feature request", "Bug / broken link", "Question"];
const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Open", "In progress", "Resolved"];
const MAX_ITEMS = 3000;

export default {
  async fetch(req, rawEnv) {
    const env = { ...DEFAULTS, ...rawEnv };
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "*").split(",").map((s) => s.trim()).filter(Boolean);
    const anyOrigin = allowed.includes("*");
    const cors = {
      "Access-Control-Allow-Origin": anyOrigin ? "*" : (allowed.includes(origin) ? origin : allowed[0] || ""),
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (!env.GITHUB_TOKEN) return reply({ ok: false, error: "GITHUB_TOKEN secret is not set on the Worker" }, 500);

      if (req.method === "GET") {
        const { items } = await readFile(env);
        return reply({ ok: true, items });
      }

      if (req.method === "POST") {
        if (!anyOrigin && !allowed.includes(origin)) return reply({ ok: false, error: "Origin not allowed" }, 403);
        const text = await req.text();
        if (text.length > 200000) return reply({ ok: false, error: "Payload too large" }, 413);
        const body = JSON.parse(text);
        const action = body.action === "delete" ? "delete" : "upsert";
        const incoming = (Array.isArray(body.items) ? body.items : []).slice(0, 200).map(clean).filter(Boolean);
        if (!incoming.length) return reply({ ok: false, error: "No valid items" }, 400);

        // Read-modify-write with retries in case two reviewers save at the same moment.
        for (let attempt = 0; attempt < 4; attempt++) {
          const { items, sha } = await readFile(env);
          const byId = new Map(items.map((x) => [x.id, x]));
          incoming.forEach((it) => {
            if (action === "delete") byId.delete(it.id);
            else {
              const cur = byId.get(it.id);
              if (!cur || (it.updated || it.created) >= (cur.updated || cur.created)) byId.set(it.id, it);
            }
          });
          const next = [...byId.values()].sort((a, b) => (a.created < b.created ? -1 : 1)).slice(-MAX_ITEMS);
          const first = incoming[0];
          const who = (first.name || "Anonymous").replace(/[\r\n]+/g, " ").slice(0, 40);
          const message = `Mockup feedback: ${action === "delete" ? "delete" : "save"} ${incoming.length} comment(s) on ${first.pageTitle || first.page} by ${who}`;
          const res = await writeFile(env, next, sha, message);
          if (res.ok) return reply({ ok: true, count: incoming.length, total: next.length });
          if (res.status !== 409 && res.status !== 422) return reply({ ok: false, error: "GitHub write failed (" + res.status + ")" }, 502);
          await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        }
        return reply({ ok: false, error: "Busy, please retry" }, 503);
      }
      return reply({ ok: false, error: "Method not allowed" }, 405);
    } catch (e) {
      return reply({ ok: false, error: String((e && e.message) || e) }, 500);
    }
  },
};

/* ---------- validation: only known fields, plain strings, sensible lengths ---------- */
function str(v, max) { return typeof v === "string" ? v.replace(/\u0000/g, "").slice(0, max) : ""; }
function pick(v, list, dflt) { return list.includes(v) ? v : dflt; }
function iso(v) { const s = str(v, 40); return /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(s) ? s : ""; }
function clean(x) {
  if (!x || typeof x !== "object") return null;
  const id = str(x.id, 40);
  const page = str(x.page, 80);
  const comment = str(x.comment, 5000).trim();
  if (!/^[a-z0-9]{6,40}$/i.test(id) || !/^[a-z0-9-]+\.html$/i.test(page)) return null;
  return {
    id, page,
    pageTitle: str(x.pageTitle, 80),
    section: str(x.section, 80).replace(/[^a-z0-9-]/gi, ""),
    sectionLabel: str(x.sectionLabel, 120),
    type: pick(x.type, TYPES, "General"),
    priority: pick(x.priority, PRIORITIES, "Medium"),
    status: pick(x.status, STATUSES, "Open"),
    name: str(x.name, 80),
    comment,
    created: iso(x.created) || new Date().toISOString(),
    updated: iso(x.updated),
  };
}

/* ---------- GitHub Contents API ---------- */
function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/contents/${path}`, {
    ...init,
    headers: {
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "rayman-feedback-relay",
      ...(init.headers || {}),
    },
  });
}

async function readFile(env) {
  const ref = env.GITHUB_BRANCH ? `?ref=${encodeURIComponent(env.GITHUB_BRANCH)}` : "";
  const res = await gh(env, env.FEEDBACK_PATH + ref, { headers: { "Cache-Control": "no-cache" } });
  if (res.status === 404) return { items: [], sha: undefined };
  if (res.status === 401) throw new Error("GitHub rejected the token (401): check GITHUB_TOKEN");
  if (res.status === 403) throw new Error("GitHub refused access (403): the token needs Contents read/write on " + env.GITHUB_REPO);
  if (!res.ok) throw new Error("GitHub read failed (" + res.status + ")");
  const data = await res.json();
  const bin = atob((data.content || "").replace(/\n/g, ""));
  const text = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  let items = [];
  try { const parsed = JSON.parse(text || "[]"); items = Array.isArray(parsed) ? parsed : (parsed.items || []); } catch (e) { items = []; }
  return { items, sha: data.sha };
}

async function writeFile(env, items, sha, message) {
  const bytes = new TextEncoder().encode(JSON.stringify(items, null, 2) + "\n");
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const body = { message, content: btoa(bin) };
  if (sha) body.sha = sha;
  if (env.GITHUB_BRANCH) body.branch = env.GITHUB_BRANCH;
  return gh(env, env.FEEDBACK_PATH, { method: "PUT", body: JSON.stringify(body) });
}
