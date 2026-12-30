# Architecture

Owner: software architect. Structure, technology and operation, after arc42. Goals and quality requirements are in [REQUIREMENTS.md](REQUIREMENTS.md).

## 2. Constraints
{{technical constraints only; leave out every section that stays empty, keep the numbers}}
## 3. Context and Scope
{{users, external systems, what is exchanged}}
## 4. Solution Strategy
{{the approach in a few sentences}}
## 5. Building Block View
<!-- Sections 5 to 8: every rule under its own short title, at most 120 words. Packages choose rules by title. -->
### {{Parts}}
{{parts and what each is responsible for; Mermaid only if text is not enough}}
## 6. Runtime View
### {{flow, only if it is not obvious}}
{{who does what in which order, also when a step fails}}
## 7. Deployment View
### {{Start locally}}
{{commands}}
### {{Publishing}}
{{where it runs, how it gets there and back, configuration, backup; an automatic publication begins with `node scripts/spec-check.mjs --release` and stops if that fails}}
## 8. Crosscutting Concepts
### {{Data}}
{{fields, limits, what counts as equal}}
### {{Errors}}
{{what happens on screen and in storage, until when}}
### {{Tests}}
{{how the acceptance criteria are tested; later one line per trap found while building}}
## 9. Architecture Decisions
<!-- spec-check:decisions -->
<!-- /spec-check:decisions -->
## 11. Risks and Technical Debt
{{known weaknesses, and what a later stage would find hard to change}}
## Open questions
