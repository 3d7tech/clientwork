# LuxeLumiere homepage redesign: design mock-up for approval

A static preview of a redesigned LuxeLumiere homepage, for Richard’s approval before any change is made to the live site. It is separate from `lumiere-events/` (the live site at luxelumiere.co.uk), which is untouched.

- Plain HTML, one CSS file and one small JS file. No framework, no build step.
- Every page carries `<meta name="robots" content="noindex">` and a “Design preview, not the live site” banner.
- The enquiry form validates in the browser and then shows “This is a design preview. Nothing has been sent.” It does not post anywhere.

## Files

```
luxelumiere-mockup/
├── index.html      Homepage: header, hero, the display (to-scale drawing), experiences, what it can show,
│                   packages and comparison table, benefits, how it works, gallery, FAQs, about, enquiry, footer
├── packages.html   Fuller packages page: cards, the same comparison table, optional extras
└── assets/
    ├── css/style.css
    ├── js/site.js   Menu, preview banner, gentle fade-in, occasion/package pre-selection, mock form
    └── img/
        ├── luxelumiere-logo.png              Original approved logo (1254 x 1254, solid black background)
        ├── luxelumiere-logo-600.png          Web copy of the full logo, 600 px, solid black (used for sharing/structured data)
        ├── luxelumiere-logo-lockup.png       Monogram and wordmark, 600 px, black background converted to transparency (footer)
        ├── luxelumiere-logo-lockup-300.png   Same, 300 px (header)
        ├── venue-welcome-wide.jpg            AI concept illustration, copied from lumiere-events
        └── seating-plan.jpg                  AI concept illustration, copied from lumiere-events
```

The logo PNG has a solid black background, so the header and footer versions are cropped to the monogram and wordmark and the black has been converted to transparency so they sit cleanly on the site’s #121212. The tagline is set as real text beside and under it rather than taken from the image.

## What is placeholder

- Anything shown as `[value]` with a dashed “for approval” tag.
- Experience cards without a concept image use a styled frame reading “Photograph coming soon”.
- “Product video coming soon” slot in the display section.
- Gallery: two concept illustrations only, clearly labelled. No testimonials, reviews, client names, ratings or booking counts.
- Footer links to Contact, Terms of hire, Privacy notice and Cancellation point to `#`; social icons point to `#`.
- JSON-LD business data: email and town are placeholders.

## Open decisions

1. Prices (currently from £199 / £299 / £399) and whether they stay “from” prices
2. Hire durations per package
3. Photograph allowances (and video in Prestige)
4. Number of content changes before the event, and the same-day change fee
5. Included delivery radius per package and the extended delivery rate
6. Floral styling: add-on or included, and its price
7. Additional hour rate
8. Optional extras list, including whether a second display is offered
9. Deposit and cancellation terms
10. Space and power requirements, recommended booking notice, outdoor use
11. Business email address
12. Social media links
13. Enquiry system for the full build (reuse the existing Worker or another)
14. Analytics (if any) and cookie approach
15. Final logo files (vector or transparent PNG from the designer)
16. Real photography and a product video once the first events have taken place
17. Owner introduction and photograph for the About section
