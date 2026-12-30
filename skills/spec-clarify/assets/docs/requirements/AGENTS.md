# Requirements

One file per topic (`receipts.md`), a handful of topics. Each requirement:

```markdown
## FR-RECEIPT-01 – Submit a receipt
A member photographs a receipt, enters amount and purpose and submits it.
- Check: after submitting, the receipt appears in the member's list as "submitted".
- Check: without connection the receipt is kept and sent later.
- Why: members are often on the road (user)
```

- `Check` lines can be answered yes or no by using the product. `Why` only where someone would otherwise ask.
- Quality, security and legal demands are ordinary requirements in the topic they concern.
- `Assumption:` instead of `Why:` marks what the human has not confirmed yet.
- What is deliberately not built: section `# Not included` in `scope.md`, next to goal and users.
- An ID is never reused; the check script names the next free ones. A dropped requirement is deleted.
- `open.md` exists only while questions are open: `- OQ-01 – question. Recommendation: …`. An answered question moves into its requirement and is deleted; planning turns the rest into packages.
