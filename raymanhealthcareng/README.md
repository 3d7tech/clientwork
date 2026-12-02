# Rayman Healthcare Nigeria: website mockup

A clickable, premium-styled mockup of a Nigerian version of [raymanhealthcare.co.uk](https://www.raymanhealthcare.co.uk/), for client review before the full site is built.

## Pages
Home, About, Homecare (care packages, FAQs), Dementia Care, Overnight Care, Respite, Families Abroad (for diaspora families), Testimonials, Careers (with application form), Contact, Privacy, Cookies, Terms, and `feedback.html` (the feedback hub).

## Leaving feedback
Every page has a **💬 Feedback** button (bottom right). Reviewers can comment on the whole page, or click **🎯 Pick** and then click a section to attach the comment to it. Each comment has a type, priority and status (Open / In progress / Resolved) and can be edited or deleted.

### Where feedback is saved
| Option | How | Shared automatically? |
|---|---|---|
| **Project repository** (recommended) | Every save, edit, status change and delete is committed to [`feedback/feedback.json`](feedback/feedback.json). Reviewers see everyone's comments, and you can hand the file to a coding agent ([format and agent prompt](feedback/README.md)). | ✅ Yes, once the relay is set up |
| **GitHub Issues** | "GitHub issue" on a comment, or "GitHub issue (list)" on the hub, opens a pre-filled issue in `3d7tech/clientwork`. | Needs a GitHub login |
| **Excel / CSV, JSON files** | Export from any page or the hub. Import JSON files to merge feedback from several reviewers. | Manual |

Comments are always kept in the reviewer's browser too. If the relay can't be reached, they upload automatically on the reviewer's next visit.

### Setting up repository saving (about 5 minutes, one time)
A static site can't write to GitHub on its own: that needs a token, and a token in a public page would let anyone take control of the repo. A small free **Cloudflare Worker** ([`feedback-relay/worker.js`](feedback-relay/worker.js)) holds the token privately and commits comments for the site. The repo, branch (`claude/friendly-cannon-xjhe6e`, which GitHub Pages serves), file path and allowed site are built into the relay, so the token is the only setting to add.

1. **Create a GitHub token.** GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   - Name: `rayman-feedback-relay`. Expiration: e.g. 90 days.
   - Resource owner: **3d7tech**. Repository access: **Only select repositories** → `clientwork`.
   - Permissions → Repository → **Contents: Read and write** (nothing else).
   - Generate, then copy the token (it starts `github_pat_`). If an organisation owner must approve it, approve it under the org's Settings → Personal access tokens → Pending requests.
2. **Create the Worker.** [dash.cloudflare.com](https://dash.cloudflare.com/) (free account) → **Workers & Pages** → **Create** → **Create Worker** (Start with Hello World) → name it `rayman-feedback` → **Deploy** → **Edit code**. Replace all the code with [`feedback-relay/worker.js`](feedback-relay/worker.js) → **Deploy**.
3. **Add the token.** Worker → **Settings** → **Variables and Secrets** → **Add** → Type **Secret**, Name `GITHUB_TOKEN`, Value = the token → **Deploy**.
4. **Check it.** Open the Worker URL (e.g. `https://rayman-feedback.<you>.workers.dev`). You should see `{"ok":true,"items":[]}`. An error message there says what's wrong with the token.
5. **Connect the site.** Paste the Worker URL into `FEEDBACK_API` in `assets/feedback.js`, then commit and push.

Each comment becomes a small commit by the token's owner, so expect frequent "Mockup feedback: …" commits on that branch while reviews are active. Anyone with the mockup link can post comments (they are validated and size-limited), so only share the link with reviewers.

## Editing
- Contact details and navigation: `assets/site.js` (`SITE` and `NAV`). The header and footer are injected from there.
- Design: `assets/style.css`. Cormorant Garamond for headings, Manrope for body text, ink `#15171a` and gold `#c8923c` (evolved from the UK brand amber).
- Any element with `data-fb="Label"` becomes a section reviewers can pick.
- Yellow **TBC** tags are placeholders. The Nigerian testimonials are samples and must be replaced with real reviews before launch.

## Photo credits
Free stock photography under the [Unsplash License](https://unsplash.com/license) and [Pexels License](https://www.pexels.com/license/). Before the live site launches, confirm each licence and consider commissioning photos of the real team.

| File | Source |
|---|---|
| hero-home.jpg, homecare.jpg | Pexels 7551671, 7551681 (Kampus Production) |
| elder-woman-smiling.jpg | Unsplash UZCqtOcY8b4 (Centre for Ageing Better) |
| dementia.jpg | Unsplash t4pnVANJdI0 (Aliburhan S) |
| overnight.jpg | Unsplash F2SrBdv9swk (Jp Valery) |
| overnight-lamp.jpg | Unsplash uPjUjh5Gy0A (Alicia Christin Gerald) |
| respite.jpg | Unsplash m9cBmbOQCmQ (Land O'Lakes, Inc.) |
| nigerian-mother.jpg | Pexels 19370291 (Chinedu Alpha) |
| elder-portrait.jpg | Pexels 30344256 (Megwara Favour) |
| caregiver.jpg | Pexels 5430213 |
| community.jpg | Unsplash (Random Institute) |
| hands.jpg | Pexels 8589764 (Towfiqu Barbhuiya) |
| cta.jpg | Unsplash P1AGAowPnXc (Trương Tuyết Ly) |
| lagos-aerial.jpg | Unsplash 67ruAEYmp4c (Nupo Deyon Daniel) |
| lagos-bridge-night.jpg | Unsplash Ww2j734hEcA (Opeyemi Adisa) |
