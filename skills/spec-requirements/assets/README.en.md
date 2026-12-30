## Reading IDs

Every ID has the form kind-group-number. An assigned ID never changes and is never reused.

| Kind | Meaning |
|---|---|
| FR | requirement |
| DES | design requirement |
| SEC | security requirement |
| AC | acceptance criterion of a requirement |
| ADR | architecture decision |
| OQ | open question |
| WP | work package |

| Status | Meaning |
|---|---|
| draft, proposed | nobody has agreed yet |
| confirmed, accepted | holds |
| superseded | replaced by a newer decision |
| open | package not finished; with `round` somebody has begun |
| review | package waits for acceptance |
| done | package built and accepted by somebody else |
| dropped | package is no longer needed |

| Group | Topic |
|---|---|

## Specification

Read first: [REQUIREMENTS.md](REQUIREMENTS.md) says what gets built and why. To build, take a package from WORK_PACKAGES.md once there are any.

To change something by hand: edit the file of the requirement, then run `node scripts/spec-check.mjs`. It renews every generated part, checks the documents and says what is left to do.

To go on planning, tell your agent "Continue with the specification". It reads the state from the files.

Approvals:
