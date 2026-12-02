# Rayman Healthcare NG: website mockup

A clickable mockup of the Rayman Healthcare NG website for client review, built from the client's **Website Content & Copywriting Guide** (developer handover, 2027 launch) and the approved NG logo.

## Pages
Following the guide's navigation: Home · About Us (Why Choose Rayman) · Our Services · Diaspora Care · Hospital to Home · Professional Referrals · Careers · Contact Us (FAQs), plus Privacy, Cookies, Terms, Complaints and Feedback, and `feedback.html` (the feedback hub). Older mockup URLs (`homecare.html`, `join-our-team.html` and so on) redirect to their new pages.

## Brand (from the guide)
- Gold `#DF942A`, white, charcoal `#292929`. A darker gold (`#8F5A0F`) is used for small text on white so it meets accessible contrast.
- Montserrat headings, Carlito body text.
- The supplied logo (`images/logo-rayman-ng.png`) is used unaltered and always on white with clear space, including the white panel in the footer.
- "Care Specialist" for frontline staff. CQC is mentioned only as the UK provider's registration, with no CQC logo and no implied Nigerian accreditation.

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
- Contact details and navigation: `assets/site.js` (`SITE` and `NAV`). Fill in `phone`, `whatsapp` and `email` there once confirmed; the header, footer and WhatsApp button update everywhere.
- Any element with `data-fb="Label"` becomes a section reviewers can pick.
- Yellow **To be confirmed** tags are placeholders.

## Photo credits
The guide's photos are AI-generated "visual references" that the guide says not to publish, so this mockup uses free stock photography under the [Unsplash License](https://unsplash.com/license) and [Pexels License](https://www.pexels.com/license/), chosen to match the guide's art direction. Replace them with approved, consented photography of the real team before launch.

| File | Source |
|---|---|
| hero-home.jpg, homecare.jpg, care-smile.jpg, diaspora-tablet.jpg, meal-support.jpg | Pexels 7551671, 7551681, 7551609, 7551582, 7551594 (Kampus Production) |
| lagos-team.jpg | Pexels 30688593 |
| elder-woman-smiling.jpg | Unsplash UZCqtOcY8b4 (Centre for Ageing Better) |
| dementia.jpg | Unsplash t4pnVANJdI0 (Aliburhan S) |
| overnight-lamp.jpg | Unsplash uPjUjh5Gy0A (Alicia Christin Gerald) |
| nigerian-mother.jpg | Pexels 19370291 (Chinedu Alpha) |
| elder-portrait.jpg | Pexels 30344256 (Megwara Favour) |
| caregiver.jpg | Pexels 5430213 |
| community.jpg | Unsplash (Random Institute) |
| hands.jpg | Pexels 8589764 (Towfiqu Barbhuiya) |
| cta.jpg | Unsplash P1AGAowPnXc (Trương Tuyết Ly) |
| lagos-aerial.jpg | Unsplash 67ruAEYmp4c (Nupo Deyon Daniel) |
| lagos-bridge-night.jpg | Unsplash Ww2j734hEcA (Opeyemi Adisa) |
