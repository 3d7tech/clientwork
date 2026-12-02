# Rayman Healthcare Nigeria: website mockup

A clickable mockup of a Nigerian version of [raymanhealthcare.co.uk](https://www.raymanhealthcare.co.uk/), for client review before the full site is built.

## Pages
Home, About Us, Homecare (with care packages and FAQs), Dementia Care, Overnight Care, Respite at Home, Families Abroad (new, for diaspora families), Testimonials, Join Our Team (with application form), Contact Us, Privacy, Cookies, Terms, plus `feedback.html` (review hub).

## Feedback
Every page has a **💬 Feedback** button (bottom right). Reviewers can:
- comment on the whole page, or click **🎯 Pick** and then click a section to pin a comment to it
- set type, priority and status (Open / In progress / Resolved), and edit or delete comments
- export everything as **JSON** or **CSV**, or **Email** it
- **Import** other reviewers' JSON files to merge feedback (on any page or on `feedback.html`)

Comments are saved in the reviewer's own browser (localStorage). They are **not** shared automatically, so reviewers need to export or email their feedback to the team.

## Editing
- Contact details and navigation live in `assets/site.js` (the `SITE` and `NAV` constants). Header and footer are injected from there.
- Styles: `assets/style.css`. Brand amber `#d88f2e` and charcoal `#2a2b2d` are taken from the UK site.
- Feedback widget: `assets/feedback.js`. Any element with a `data-fb="Label"` attribute becomes a section reviewers can comment on.
- Anything highlighted in yellow (`TBC`) and all image boxes are placeholders. The Nigerian testimonials are samples and must be replaced with real reviews.
