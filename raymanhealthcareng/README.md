# Rayman Healthcare Nigeria: website mockup

A clickable, premium-styled mockup of a Nigerian version of [raymanhealthcare.co.uk](https://www.raymanhealthcare.co.uk/), for client review before the full site is built.

## Pages
Home, About, Homecare (care packages, FAQs), Dementia Care, Overnight Care, Respite, Families Abroad (for diaspora families), Testimonials, Careers (with application form), Contact, Privacy, Cookies, Terms, and `feedback.html` (the feedback hub).

## Leaving feedback
Every page has a **💬 Feedback** button (bottom right). Reviewers can comment on the whole page, or click **🎯 Pick** and then click a section to attach the comment to it. Each comment has a type, priority and status (Open / In progress / Resolved) and can be edited or deleted.

### Where feedback is saved
| Option | How | Shared automatically? |
|---|---|---|
| **Google Sheet** (recommended) | Every save, edit, status change and delete goes to one sheet. All reviewers see everyone's comments. | ✅ Yes, once set up |
| **GitHub Issues** | "GitHub issue" on a comment, or "GitHub issue (list)" on the hub, opens a pre-filled issue in `3d7tech/clientwork`. | Needs a GitHub login |
| **Excel / CSV, JSON files** | Export from any page or the hub. Import JSON files to merge feedback from several reviewers. | Manual |

Comments are always kept in the reviewer's browser too, so nothing is lost if they're offline.

### Connecting the Google Sheet (about 2 minutes, one time)
1. Create a Google Sheet, e.g. "Rayman NG - Mockup Feedback".
2. **Extensions → Apps Script**. Replace the sample code with [`feedback-sheet/Code.gs`](feedback-sheet/Code.gs) and save.
3. **Deploy → New deployment → Web app**. Set *Execute as:* **Me** and *Who has access:* **Anyone**. Deploy, authorise, and copy the **Web app URL** (it ends in `/exec`).
4. In `assets/feedback.js`, paste it into `SHEET_URL`. Optionally paste the sheet's own link into `SHEET_VIEW_URL` so the hub shows an "Open Google Sheet" button. Commit and push.

Note: the web-app URL is visible in the page source, so anyone who has the mockup link could post to the sheet. That's fine for a private review, but don't reuse the sheet for anything sensitive.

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
