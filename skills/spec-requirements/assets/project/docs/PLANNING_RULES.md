<!-- planning-rules: renewed by spec-requirements; put your own below the end mark -->
# Planning rules

## Start

1. Run `node scripts/spec-check.mjs`; it names the next step. `OUTDATED`: first resolve it. `PLANNING BLOCKED`: pass the reason on and stop; only `spec-requirements` resolves it. The same for a missing document and its skill.
2. Read the overview documents, accepted decisions and the requirements of this stage; what they settle holds. Nothing twice in a conversation, never the script's code.

## Talk

- Use the human's language and the words of their field. Headings, fields and Gherkin keywords stay English.
- Ask as long as an answer noticeably changes the result and only this human can know it. Never ask what they would not miss, nor about limits or files.
- A round: the topics still open and why they matter, most important first, then at most 3 questions, each with 2–4 numbered options, one recommended with a reason. They may leave the rest to you. Save the answers each time.
- Messages are short, clear without documents or IDs, and end with the step (1 Idea, 2 Design and technology, 3 Approval, 4 Packages), what comes next and what you need, even if nothing.
- What harms nobody is up to whoever builds: no rule, assumption or question. `Assumption: …` is for what you infer, and where two people would judge a criterion differently, data gets lost or the result is useless. Confirm them once, at the approval: noticeable ones by name.
- Check each wish: feasibility, cost, setup and upkeep by the human, failures, law, third-party terms, contradictions, a simpler way. Report noticeable effects with a recommendation, dangers at once.
- Only the project lead adds scope, even one display, eases a criterion, loosens a constraint, changes the goal, or weakens or delays what a contract owes. Until they agree to exactly that, the old wording stays, new things go under `Later`.
- "Decide yourself" covers the points just presented, source `delegated`, never the line above. Only if they say so for everything, write `Whole project delegated (source: user).` under `Constraints`; then ask only about the line above and risks to feasibility.

## Write

- Short sentences. The script turns a bare ID into a link with its title.
- One place per statement, in the document of its discipline. In others add only `- OQ-GROUP-01 – question. Recommendation: …`; `spec-review` answers it.
- What the builder must follow stands under `### short title` with exact values and wording.
- After the approval only what changes scope, cost, feasibility or direction goes to `spec-review`.
- Only what this stage needs and what holds now: no code, history, logs. Sources are roles.

## Change

1. Search subject and ID everywhere, say what is affected.
2. What the human asked for is approved. Other consequences keep the requirement `draft` until they agree.
3. Only your discipline is affected: change document and packages yourself. Otherwise `spec-review` resolves just this. Constraint or biggest risk affected: `spec-requirements` first.
4. Something new: recommend now or `Later`, and what must give way.
5. Open packages take over new wording; take removed criteria out of `covers`. A change to finished work is a new package in the current stage.
6. Something built is dropped or postponed: its criterion now demands that it is gone and says what happens to its data. Remove the requirement only when that is built.
7. For a changed rule that something built uses, add a package with the rule in `covers`, the criteria to check again and what happens to existing data.
8. It removes a danger: `urgent: <danger>` in the package head.

## End

Run the script, fix the errors in your documents. Never raise a limit: shorten or split. Name what you decided that the human would notice; one sentence changes it. Go on with the next step in the same conversation until the agent rules are there. Stop only for an answer, a trial, the approval, or a discipline `Users` gives to someone else: name the sentence to begin with.
<!-- /planning-rules -->
