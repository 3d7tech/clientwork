# Mockup feedback

`feedback.json` holds every comment reviewers have left on the Rayman Healthcare Nigeria mockup. The feedback relay updates it automatically each time someone saves, edits or deletes a comment, so it is always the latest list.

## Using it with a coding agent
Point the agent at this folder, for example:

> Read `raymanhealthcareng/feedback/feedback.json`. For every item with `"status": "Open"`, make the requested change to the page named in `page` (and the section in `section`, an element id on that page). Work through `High` priority first. Summarise what you changed per feedback `id`.

## Format
A JSON array, oldest first. Each item looks like this:

```json
{
  "id": "m1abc23xyz",
  "page": "homecare.html",
  "pageTitle": "Homecare",
  "section": "s-faqs",
  "sectionLabel": "FAQs",
  "type": "Content / wording",
  "priority": "High",
  "status": "Open",
  "name": "Reviewer name",
  "comment": "Add more FAQs about cost.",
  "created": "2026-12-02T11:22:00.000Z",
  "updated": ""
}
```

| Field | Meaning |
|---|---|
| `page` | File in `raymanhealthcareng/` the comment is about |
| `section` / `sectionLabel` | Element `id` and its label (`data-fb` attribute) on that page; empty means the whole page |
| `type` | General, Content / wording, Design / layout, Images, Feature request, Bug / broken link, Question |
| `priority` | Low, Medium, High |
| `status` | Open, In progress, Resolved (reviewers update this on the site) |
| `created` / `updated` | ISO timestamps (`updated` is empty if never edited) |

Don't edit this file by hand while reviewers are active; the relay may overwrite your change. To change a comment's status, use the site.
