# Architecture

## Introduction and Goals

{{Two or three sentences: what the technology has to achieve above all.}}

## Solution Strategy

{{The structure in a few sentences. A Mermaid diagram only if words are not enough.}}

## Crosscutting Concepts

### ARC-DATA-01 – {{Who maintains which data}}

- Applies to: {{everything or topic names}}
- Source: {{user, given, standard or delegated}}

{{Data: maintained by topic, used by topics. Nobody changes or deletes it before the effects on all of them are clear.}}

## Deployment View

### ARC-RUN-01 – {{Start, test, publish, return}}

- Applies to: everything
- Source: {{...}}

- Start: `{{command}}`
- Test one package: `{{command}}`; all tests: `{{command}}`
- Publish: `node scripts/spec-check.mjs --release && {{command}}`
- Return to the previous version: `{{command}}`, data: {{what happens to it}}

## Risks and Technical Debts

{{What is hard to change later.}}

<!-- Other arc42 sections only if needed: Constraints, Context and Scope, Building Block View, Runtime View, Quality Requirements, Glossary. Decisions are in docs/decisions. Delete this comment. -->

## Open questions
