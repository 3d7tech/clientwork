# LuxeLumiere: website mock-up (concept)

A static, mobile-friendly mock-up of the LuxeLumiere website (folder kept as `lumiere-events/`) for client approval before the real build. Plain HTML, CSS and JavaScript: no frameworks and no build step. Open `index.html` in a browser, or view it on GitHub Pages after merge at https://3d7tech.github.io/clientwork/lumiere-events/.

## Structure

```
lumiere-events/
├── index.html               Home (full-bleed hero, how it works, occasion cards, why LuxeLumiere, to-scale screen drawing, packages, set-up reassurance, enquiry CTA)
├── about.html               Story, approach, the display and its specs, coverage, "Reviews coming soon"
├── services.html            Occasion rows with images, all services, what every hire includes, add-ons, planners/venues/florists
├── packages.html            Classic, Signature, Prestige, comparison table, inclusions, add-ons and extras
├── gallery.html             Concept images with filter by occasion and a keyboard-friendly lightbox
├── how-it-works.html        Six-step process, venue requirements, content tips
├── faq.html                 Grouped questions (native <details>, no JS needed)
├── booking-enquiry.html     Enquiry form (mock-up only, sends nothing)
├── contact.html             Contact options (placeholders) and trade enquiries
├── terms.html               DRAFT terms of hire
├── privacy.html             DRAFT privacy notice (UK GDPR)
├── cancellation-refund.html DRAFT cancellation and refund policy
├── feedback.html            Plain-English guide to the review, plus a general feedback form
└── assets/
    ├── css/style.css        All styles (brand colours as CSS variables at the top)
    ├── js/site.js           Menu, header, scroll fade-ins, gallery filter and lightbox, enquiry form (FORM_ENDPOINT placeholder)
    ├── js/feedback.js       Client feedback widget (FEEDBACK_API placeholder)
    └── img/*.jpg            Eight AI-generated concept images (max 1600px wide, JPEG ~80), each labelled "Concept illustration"

review-screenshots/          Home page screenshots for the round 2 pull request (not linked from the site; can be deleted after review)
```

The header and footer are repeated in each page, so a navigation change needs making in every `.html` file.

## Brand

- Champagne Gold `#C5A572`, Warm Ivory `#F5F0E7`, Jet Black `#171717`, Soft Taupe `#A89B8C`.
- For accessible contrast, small text on ivory uses a deeper gold `#7A5C2E` and a deeper taupe `#62584D`. The brand gold and taupe are used for decoration, large type and on black.
- Fonts: Cormorant Garamond (headings) and Jost (body) from Google Fonts.

## Placeholders that need real input

| What | Where | Status |
|---|---|---|
| Brand name | Every page, README | **LuxeLumiere**, a working name chosen by the client and still provisional. No trademark search, registration or social handle is claimed |
| Domain | Nowhere on the site yet | `luxelumiere.co.uk` is being bought separately and is **not confirmed**. No web or email address using it is shown |
| WhatsApp number | `https://wa.me/44XXXXXXXXXX` in every page (footer), `booking-enquiry.html`, `contact.html` | Placeholder |
| Instagram, Facebook, TikTok links | `href="#"` in every page footer and on `contact.html` | Placeholder (no handles claimed) |
| Phone number and email address | `contact.html` ("to be confirmed") | Placeholder (no domain claimed) |
| Enquiry form endpoint | `FORM_ENDPOINT` at the top of `assets/js/site.js` | Empty: the form only shows an on-page confirmation and sends nothing |
| Feedback service URL | `FEEDBACK_API` at the top of `assets/js/feedback.js` | Empty: see below |
| Photographs of real installations | Home, gallery, services, packages and about pages | All images are AI-generated concept art, labelled "Concept illustration". The footer and gallery say real photographs will replace them after the first events |
| Package prices | `packages.html` (cards and comparison table), home page teaser, booking form dropdown | **Provisional pricing.** Shown as "from" prices: Classic from £199, Signature from £299, Prestige from £399 (typically £399 to £499) |
| Deposit amount, cancellation periods, refund percentages | `terms.html`, `cancellation-refund.html` (shown as `[X]`, `[Y]`) | Provisional |
| Venue space and setup time | `how-it-works.html`, `faq.html`, `terms.html` (about 1.2m by 0.8m, about an hour) | Estimate until the floor stand is sourced |
| Business name, address and contact details for the policies | `terms.html`, `privacy.html` | To be added |
| Service providers list and retention periods | `privacy.html` | Provisional |
| Reviews | `about.html` ("Reviews coming soon") | No testimonials invented |

The policy pages carry a "Draft for review, not legal advice" banner and must be checked by a qualified adviser before launch. The footer shows `© LuxeLumiere` with no company number. All pages carry `<meta name="robots" content="noindex">` while this is a concept; remove it for the real site.

## Client feedback

This follows the same approach as the `raymanhealthcareng/` mock-up.

- Every page (except `feedback.html`, which has its own form) shows a floating **Leave feedback** button, bottom right. It opens a panel with: comment, optional type (Design, Wording, Pricing, Images, Other), optional name, and **Send feedback**.
- Each comment is saved with the page file name, page title and full URL, plus the time and the reviewer's screen size.
- `feedback.html` explains the review in plain words for the client and has a general feedback form (saved with page `feedback.html` and title "General feedback").
- Comments are sent with `fetch` as a JSON `POST` to the single constant `FEEDBACK_API` in `assets/js/feedback.js`, in the same format as the Rayman Worker:

  ```json
  {"action":"upsert","items":[{"id":"…","site":"lumiere-events","page":"packages.html","pageTitle":"Packages","url":"https://3d7tech.github.io/clientwork/lumiere-events/packages.html","type":"Pricing","name":"Client","comment":"…","created":"2026-12-03T15:04:08.771Z","viewport":"1280x720"}]}
  ```

  The Worker should reply with `{"ok":true}` and allow CORS from `https://3d7tech.github.io`.
- **While `FEEDBACK_API` is empty** the reviewer sees a polite message that the comment is saved in their browser and will be sent once the service is switched on. Comments wait in `localStorage` and are sent automatically on a later page view once `FEEDBACK_API` is set. The same happens if the service can't be reached.
- To switch it on, paste the Cloudflare Worker URL between the quotes in `const FEEDBACK_API = "";`.
- The code only ever sends comments. Viewing them is private to the site owner and is not in this repository: there is no viewer page, list, export or admin key here.

## Imagery and the real product

The eight images in `assets/img/` are AI-generated concept art of a slim, black-bezel vertical screen. They are not photographs of real installations, and the display shape varies a little between them. The real product is one 75-inch 4K commercial display (Samsung QM75C) in portrait: 2160 x 3840, 500 nits, anti-glare, ultra-slim black bezel, on a low-profile detachable floor stand, approximately 168cm high x 96cm wide. No manufacturer logo is shown anywhere. The home page has a to-scale SVG drawing of the screen beside a 170cm guest.

Motion is limited to gentle fade-ins on scroll, soft hover states and a slow shimmer on the gold rule, all switched off for visitors who prefer reduced motion.

## Honesty rules followed

- No image is presented as a real installation. Every image of a display has a visible "Concept illustration" label, and the gallery and footer say so in words.
- No invented testimonials, reviews, bookings, awards, accreditations, insurance, years in business or customer names.
- No claims about trademark, domain or social handle availability.
