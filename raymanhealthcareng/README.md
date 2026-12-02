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
| **Feedback service** (on) | Every save, edit, status change and delete is sent to the project's feedback service, a Cloudflare Worker at `https://ryman-feedback.richard3d7.workers.dev`. Reviewers see everyone's comments on each page and on the hub. | ✅ Yes |
| **GitHub Issues** | "GitHub issue" on a comment, or "GitHub issue (list)" on the hub, opens a pre-filled issue in `3d7tech/clientwork`. | Needs a GitHub login |
| **Excel / CSV, JSON files** | Export from any page or the hub (`feedback.html`). The JSON export is the easiest way to hand all feedback to a coding agent. | Manual |

Comments are also kept in each reviewer's browser. If the feedback service can't be reached, they are sent automatically on the reviewer's next visit.

The service only accepts requests from `https://3d7tech.github.io` (and `localhost:8000` / `localhost:8080` for local testing), so comments can only be added from the published mockup. Its address is `FEEDBACK_API` in `assets/feedback.js`.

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
