# Finding difficulties and trying them out

Earlier plans were consistent and could not be built. Simple words hid a whole craft, and risks were listed without changing anything.

## Look

Play through each core function step by step as it happens on a real day. At each step ask:

- Is there a simple verb ("recognises", "syncs", "imports") for which whole products exist? Would one of them do the job?
- What do we not control: real data, other people's devices and services, browsers? Look up their current limits.
- What if two people do it in the same moment? On a holiday, at a clock change, at month end?
- What if somebody forgets, types nonsense, loses the connection or never reads the message?
- Who joins later, leaves early or comes back? Does what was entered before and after count for them?
- Does what one person does change what others were already told? Play it with five people, not two, and several steps in a row.
- Do two limits exclude each other? Do the arithmetic.
- Could the check pass on clean examples while the real case fails?
- Was it tried before? Read that code on all branches and its defects, and name the cause. An unknown cause is a find.

A find is what could cost a function or overturn finished work. Give each its consequence in the stage: finished product, another way, less scope, early trial or changed promise. Show limits that together leave hardly any way, and which one opens which way when loosened. A smaller difficulty becomes a criterion. Without finds one line is enough, and you do not mention it.

## Try out

Whatever can fail and carries other work is passed under real conditions before anything is planned or built on it. If the whole benefit hangs on it, set Requirements to `waiting – <package ID>` and stop there. If enough benefit remains without it, go on; only what builds on it waits.

Write a package of kind `clarify` from docs/templates/WORK_PACKAGE.md. It needs no approval of the stage, throwaway code is fine.

1. Ask the person for the real conditions: devices, data, place, the hard everyday case.
2. **Passed when** names a clear limit before anybody tries.
3. One trial, not several: first settle on paper what the plan needs from this device, service or server (versions, rights, address, storage, cost), then ask for all of it in one go. Prepare everything an agent can. Check every step against the provider's current instructions, including set-up, devices, cost and access. Only then send the person the steps, in a message of their own.
4. "Does not work" and "could not be set up" are different results. The second is `held`, not failed.
5. Its answer goes to where the decision stands, with the reason.
