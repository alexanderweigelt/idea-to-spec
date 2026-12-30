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
## Typography
## Layout
{{each screen of this stage from top to bottom, small and large, navigation}}
## Elevation & Depth
## Shapes
## Motion & Micro-interaction
## Voice & Content Strategy
## Components
{{each component with its states and wording: empty, loading, error, success}}
## Do's and Don'ts
## Accessibility
{{WCAG 2.2 AA, or why it does not apply; what needs special attention here}}
## Catalog
<!-- spec-check:catalog -->
<!-- /spec-check:catalog -->
## Open questions
