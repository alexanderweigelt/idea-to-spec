---
version: alpha
name: {{product}}
colors:
  primary: "{{#RRGGBB}}"
  surface: "{{#RRGGBB}}"
  text: "{{#RRGGBB}}"
  error: "{{#RRGGBB}}"
typography:
  body:
    fontFamily: {{font}}
    fontSize: {{1rem}}
    lineHeight: {{1.5}}
spacing:
  md: {{1rem}}
omitted: [{{sections left out}}]
---
# Design

Owner: UI/UX. Appearance and accessibility, in the design.md format. Behaviour is in [REQUIREMENTS.md](REQUIREMENTS.md).

## Overview
{{character of the product, target devices; leave out sections that stay empty, keep the order}}
## Colors
<!-- From here to Accessibility: every rule under its own short title, at most 120 words. Packages choose rules by title. Name every value of the head in backticks in at least one rule, the script adds it there. -->
### {{Colors in use}}
`text` on `surface`; `primary` {{marks what can be tapped}}; `error` {{only for errors, always with words}}
## Typography
### {{Text sizes}}
`body` {{for everything that is read}}
## Layout
### {{Page}}
`md` {{between blocks and at the edge}}
### {{screen}}
{{from top to bottom, small and large, order of lists, what it shows first and when it is empty}}
## Elevation & Depth
## Shapes
## Motion & Micro-interaction
## Voice & Content Strategy
## Components
### {{component}}
{{states and exact wording: empty, loading, error, success; what makes each appear and disappear}}
## Do's and Don'ts
## Accessibility
### {{Accessibility}}
{{WCAG 2.2 AA, or why it does not apply; what needs special attention here}}
## Catalog
<!-- spec-check:catalog -->
<!-- /spec-check:catalog -->
## Open questions
