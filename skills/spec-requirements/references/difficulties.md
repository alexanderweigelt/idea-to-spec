# Finding difficulties

Play through the whole project once, from the first use until long after the last, step by step as it happens on real days, with five people, not two. At each step ask:

- Is there a simple verb ("recognises", "syncs", "imports") for which whole products exist? Would one of them do the job?
- What do we not control: real data, other people's devices and services, browsers? Look up their current limits.
- What if somebody forgets, types nonsense or never reads the message?
- Which of the seven "Cases" in docs/templates/TOPIC.md could do severe harm here? Try each.
- Do two limits exclude each other? Do the arithmetic.
- Could the check pass on clean examples while the real case fails?
- Was it tried before? Read that code on all branches and its defects, and name the cause. An unknown cause is a find.

**A find** is what could cost a function, overturn finished work or do severe harm. If it touches this stage or what is settled now (goal, constraints, money, dates), its consequence comes now: finished product, another way, early trial, and only then less scope or a smaller promise. Any other severe one is a `Severe:` line at its function under "Later": what happens to whom, without solution or question. If hardly any way is left, show which limit opens which way when loosened. A smaller difficulty becomes a criterion.

**What can fail and carries other work** is passed under real conditions before anything is planned or built on it. Write a package from docs/templates/CLARIFY.md; it needs no approval. If the whole benefit hangs on it, set Requirements to `waiting – <package ID>` and stop there. Otherwise go on; only what builds on it waits.
