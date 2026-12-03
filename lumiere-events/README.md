# LuxeLumiere: website mock-up (concept)

A static, mobile-friendly mock-up of the LuxeLumiere website (folder kept as `lumiere-events/`) for client approval before the real build. Plain HTML, CSS and JavaScript: no frameworks and no build step. Open `index.html` in a browser, or view it on GitHub Pages after merge at https://3d7tech.github.io/clientwork/lumiere-events/.

## Structure

```
lumiere-events/
├── index.html               Home (hero, what we do, occasions, how it works, packages, gallery, why LuxeLumiere, FAQ, enquiry CTA)
├── about.html               Story, approach, the display and its specs, coverage, "Reviews coming soon"
├── services.html            All services, what every hire includes, planners/venues/florists
├── packages.html            Classic, Signature, Prestige, inclusions, additional charges
├── gallery.html             Concept illustrations, each labelled "Concept illustration"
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
    ├── js/site.js           Mobile menu and enquiry form (FORM_ENDPOINT placeholder)
    ├── js/feedback.js       Client feedback widget (FEEDBACK_API placeholder)
    └── img/concept-*.svg    Concept illustrations (vector, no photographs)
```

The header and footer are repeated in each page, so a navigation change needs making in every `.html` file.

## Brand

- Champagne Gold `#C5A572`, Warm Ivory `#F5F0E7`, Jet Black `#171717`, Soft Taupe `#A89B8C`.
- For accessible contrast, small text on ivory uses a deeper gold `#7A5C2E` and a deeper taupe `#62584D`. The brand gold and taupe are used for decoration, large type and on black.
- Fonts: Cormorant Garamond (headings) and Jost (body) from Google Fonts.

## Placeholders that need real input

| What | Where | Status |
|---|---|---|
| Brand name | Every page, README | **LuxeLumiere**, chosen by the client (previously "Lumière Events"). No trademark search or registration is claimed |
| Domain | Nowhere on the site yet | `luxelumiere.co.uk` is being bought separately and is **not confirmed**. No web or email address using it is shown |
| WhatsApp number | `https://wa.me/44XXXXXXXXXX` in every page (footer), `booking-enquiry.html`, `contact.html` | Placeholder |
| Instagram, Facebook, TikTok links | `href="#"` in every page footer and on `contact.html` | Placeholder (no handles claimed) |
| Phone number and email address | `contact.html` ("to be confirmed") | Placeholder (no domain claimed) |
| Enquiry form endpoint | `FORM_ENDPOINT` at the top of `assets/js/site.js` | Empty: the form only shows an on-page confirmation and sends nothing |
| Feedback service URL | `FEEDBACK_API` at the top of `assets/js/feedback.js` | Empty: see below |
| Photographs of real installations | `gallery.html`, home, about and services pages | All images are labelled SVG concept illustrations |
| Package prices | `packages.html`, home page teaser, booking form dropdown | **Provisional pricing.** Shown as "from" prices: Classic from £199, Signature from £299, Prestige from £399 (typically £399 to £499) |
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

## Honesty rules followed

- No photographs are presented as real installations. Every illustration has a visible "Concept illustration" label, and the gallery says so in words.
- No invented testimonials, reviews, bookings, awards, accreditations, insurance, years in business or customer names.
- No claims about trademark, domain or social handle availability.
