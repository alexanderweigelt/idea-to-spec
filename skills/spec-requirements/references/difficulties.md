# Finding difficulties

Play through each core function step by step as it happens on a real day, with five people, not two, and several steps in a row. At each step ask:

- Is there a simple verb ("recognises", "syncs", "imports") for which whole products exist? Would one of them do the job?
- What do we not control: real data, other people's devices and services, browsers? Look up their current limits.
- What if somebody forgets, types nonsense or never reads the message?
- Which of the seven "Cases" in docs/templates/TOPIC.md does the most severe harm here?
- Do two limits exclude each other? Do the arithmetic.
- Could the check pass on clean examples while the real case fails?
- Was it tried before? Read that code on all branches and its defects, and name the cause. An unknown cause is a find.

**A find** is what could cost a function, overturn finished work or do severe harm. Give each its consequence in the stage: finished product, another way, less scope, early trial or changed promise. If limits together leave hardly any way, show which one opens which way when loosened. A smaller difficulty becomes a criterion. Without finds one line is enough, and you do not mention it.

**What can fail and carries other work** is passed under real conditions before anything is planned or built on it. Write a package from docs/templates/CLARIFY.md; it needs no approval of the stage, throwaway code is fine. If the whole benefit hangs on it, set Requirements to `waiting – <package ID>` and stop there. Otherwise go on; only what builds on it waits.
