# LuxeLumiere: website mock-up (concept)

A static, mobile-friendly mock-up of the LuxeLumiere website (folder kept as `lumiere-events/`) for client approval before the real build. Plain HTML, CSS and JavaScript: no frameworks and no build step. Open `index.html` in a browser, or view it on GitHub Pages after merge at https://3d7tech.github.io/clientwork/lumiere-events/.

## Structure

```
lumiere-events/
├── index.html               Home (wide hero image, how it works, six occasion cards, seating-plan image, why LuxeLumiere, to-scale screen drawing, packages, set-up reassurance, enquiry CTA)
├── about.html               Story, audience, approach, the display and its full specs, coverage, "Reviews coming soon"
├── services.html            Occasion rows with images, all services, what every hire includes, add-ons, planners/venues/florists
├── packages.html            Classic, Signature, Prestige, comparison table, inclusions, add-ons and extras
├── gallery.html             The two concept images (keyboard-friendly lightbox) and ideas by occasion
├── how-it-works.html        Six-step process, venue requirements, content tips
├── faq.html                 Grouped questions (native <details>, no JS needed)
├── booking-enquiry.html     Enquiry form (sent to the luxelumiere-api Worker, which emails the owner)
├── contact.html             Contact options (WhatsApp live, email still to be confirmed) and trade enquiries
├── terms.html               DRAFT terms of hire
├── privacy.html             DRAFT privacy notice (UK GDPR)
├── cancellation-refund.html DRAFT cancellation and refund policy
├── feedback.html            Plain-English guide to the review, plus a general feedback form
└── assets/
    ├── css/style.css        All styles (brand colours as CSS variables at the top)
    ├── js/site.js           Menu, header, scroll fade-ins, gallery lightbox, enquiry form (FORM_ENDPOINT set)
    ├── js/feedback.js       Client feedback widget (FEEDBACK_API set)
    └── img/*.jpg            Two AI-generated concept images (1280px and 1152px wide, progressive JPEG ~72, about 150 KB each), each labelled "Concept illustration"
```

The header and footer are repeated in each page, so a navigation change needs making in every `.html` file.

## Brand

- Champagne Gold `#C5A572`, Warm Ivory `#F5F0E7`, Jet Black `#171717`, Soft Taupe `#A89B8C`.
- For accessible contrast, small text on ivory uses a deeper gold `#7A5C2E` and a deeper taupe `#62584D`. The brand gold and taupe are used for decoration, large type and on black.
- Fonts: Cormorant Garamond (headings) and Jost (body) from Google Fonts.

## Live services

The Cloudflare Worker `luxelumiere-api` handles both endpoints. It is configured in Cloudflare, not in this repository:

- `POST /api/enquiry`: the booking enquiry form. Checks the `website` honeypot, applies a rate limit and emails the enquiry to the owner.
- `POST /api/feedback`: the client feedback widget.

The same Worker serves this folder as static assets on https://luxelumiere.co.uk. All page links are relative, so the folder works from a domain root unchanged and no `CNAME` file is needed. The GitHub Pages preview stays as it is.

## Placeholders that need real input

| What | Where | Status |
|---|---|---|
| Brand name | Every page, README | **LuxeLumiere**, a working name chosen by the client and still provisional. No trademark search, registration or social handle is claimed |
| Domain | `FORM_ENDPOINT` and `FEEDBACK_API` in `assets/js/` | **Set.** The site is served at https://luxelumiere.co.uk (www redirects to the apex). No email address using the domain is shown |
| WhatsApp number | `https://wa.me/447403908526` in every page (footer), `booking-enquiry.html`, `contact.html` | **Set** |
| Instagram, Facebook, TikTok links | `href="#"` in every page footer and on `contact.html` | Placeholder (no handles claimed) |
| Email address | `contact.html` ("to be confirmed") | Placeholder. The phone line on `contact.html` shows the WhatsApp number, labelled for WhatsApp messages only |
| Enquiry form endpoint | `FORM_ENDPOINT` at the top of `assets/js/site.js` | **Set** to `https://luxelumiere.co.uk/api/enquiry` |
| Feedback service URL | `FEEDBACK_API` at the top of `assets/js/feedback.js` | **Set** to `https://luxelumiere.co.uk/api/feedback` |
| Photographs of real installations | Home and gallery pages | Both images are AI-generated concept art, labelled "Concept illustration". The footer and gallery say real photographs will replace them after the first events |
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

  The Worker replies with `{"ok":true}` and allows CORS from `https://luxelumiere.co.uk`, `https://www.luxelumiere.co.uk` and `https://3d7tech.github.io`.
- **While `FEEDBACK_API` is empty** the reviewer sees a polite message that the comment is saved in their browser and will be sent once the service is switched on. Comments wait in `localStorage` and are sent automatically on a later page view once `FEEDBACK_API` is set. The same happens if the service can't be reached.
- `FEEDBACK_API` is now set to `https://luxelumiere.co.uk/api/feedback`, so this fallback only applies if the service can't be reached.
- The code only ever sends comments. Viewing them is private to the site owner and is not in this repository: there is no viewer page, list, export or admin key here.

## Imagery and the real product

Round 3 (decision of 3 December 2026): the site uses **only two images**, both AI-generated concept art, each with a visible "Concept illustration" label and descriptive alt text:

- `venue-welcome-wide.jpg`: the home page hero (also in the gallery).
- `seating-plan.jpg`: the home page "One screen, the whole day" section (also in the gallery).

Every other photo and illustration has been removed. Pages that used to carry images now rely on type, spacing, colour (gold, deep green `#173D2F`, burgundy `#5E1A28`) and the to-scale SVG.

The real product is one 75-inch 4K UHD commercial signage display, model LH75QMCEBGCXEN, used in portrait: 3840 x 2160 (2160 x 3840 upright), 500 nits, VA panel, non-glare, charcoal black frame with an even 13.4mm bezel, 1682.3 x 960.4 x 28.5 mm, 33.4 kg, on a low black floor stand: about 168cm high x 96cm wide. No manufacturer name or logo is shown anywhere on the site. The home page has a to-scale SVG drawing (1 unit = 1cm, screen aspect 1682:960) of the screen beside a 170cm guest.

## Audience

Copy is written for families and communities celebrating together, naming West African (Nigerian, Ghanaian), Caribbean, South Asian and East Asian families, and the occasions they celebrate: weddings and traditional engagements, naming ceremonies, milestone birthdays, funerals and memorials, graduations and community awards. Specific customs are named only as examples, and the copy says we ask families how they do things rather than assume.

Motion is limited to gentle fade-ins on scroll, soft hover states and a slow shimmer on the gold rule, all switched off for visitors who prefer reduced motion.

## Honesty rules followed

- No image is presented as a real installation. Every image of a display has a visible "Concept illustration" label, and the gallery and footer say so in words.
- No invented testimonials, reviews, bookings, awards, accreditations, insurance, years in business or customer names.
- No claims about trademark, domain or social handle availability.
