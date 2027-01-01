# Evals: does the skill make a better page?

`evals.json` holds four fictional briefs, each with what a good run should deliver. This file explains how to compare runs. It is for people who change the skill, not for building a page.

## Build the pages
For one brief, let an agent build it more than once, each time in an empty folder:

| Arm | What the agent gets |
|---|---|
| `baseline` | The brief alone, without the line "Use ScrollScenes" |
| `skill` | The brief with this skill |
| `skill-old` | The brief with the version before your change. This is the arm that tells you if the change helped |

**The skill stops after Step 1** and waits until the reader, the offer, the contents and the objections are confirmed, also when the brief says "Work without check-ins". Check the lines against the brief, correct what is wrong, and answer yes. **Without a brand or a logo (`new-saas`) it stops again in Step 2,** with three font pairings, three logos and a palette. Choose the option it recommends, in every arm that asks, and write down which. An arm that does not ask gets no extra message: that it did not ask is part of the result.

Keep everything else the same: model, tools, permitted images, time limit. Note the model in the config. Then compare the built folders:

```bash
node <skill>/scripts/eval-matrix.mjs baseline=runs/plain/dist skill=runs/skill/dist \
  --brief new-saas --level L2 --cta "Join the waitlist" --demo --blind --out runs/matrix
```

Two URLs work too. The level is the one the brief calls for, and both arms are held to it.

## Several briefs
```json
{
  "briefs": [
    { "id": "new-saas", "level": "L2", "cta": "Join the waitlist",
      "arms": { "baseline": "plain/saas/dist", "skill": "skill/saas/dist" } },
    { "id": "overhaul-hotel", "level": "L4",
      "arms": {
        "baseline": { "target": "plain/hotel/dist", "cta": "Book now" },
        "skill": { "target": "skill/hotel/dist", "cta": "Book your stay", "project": "skill/hotel/scrollscenes" } } }
  ]
}
```
```bash
node <skill>/scripts/eval-matrix.mjs --config runs/matrix.json --demo --blind
```
- Paths are relative to the config file. A brief whose `id` is a name from `evals.json` shows its prompt in the report.
- An arm may name its own button text. Give it, or the CTA checks fail for a reason that says nothing about the page.
- `--only weight,craft` is quick while you work on one thing. `--shots-only` takes pictures only.

## What you get
| File | Use |
|---|---|
| `matrix.md` | One table per brief: gate, failures, weight, LCP, CLS, slowest press, SEO, craft and generic-design findings. The difference from the first arm is in brackets |
| `matrix.json` | The same numbers for a script |
| `gallery.html` | First screen and whole page, desktop and phone, side by side |
| `blind/` and `key.json` | The gallery with A and B in random order, for a reviewer who must not know which is which |
| `<brief>/<arm>/qa/` | The full QA report of each page |

Every arm gets the same checks. A brand sheet, copy file or waiver counts only if every arm of a brief has a `scrollscenes/` folder of its own. The baseline usually has none, and the old page of an upgrade must not be judged by the copy of the new one.

## The blind review
Numbers find slow and broken pages. They do not find dull ones. Give a fresh agent, or a person, only the `blind/` folder and this table. Do not tell them that a skill is being tested. Score each page 1 to 5, with one sentence of evidence from the picture:

| Criterion | 1 | 5 |
|---|---|---|
| **Idea** | Sections in the usual order | One idea holds the page together, and you can name it |
| **Hierarchy** | Everything speaks at once | You know what to read first, second and third |
| **Execution** | Loose spacing, soft images, clumsy crops | Holds up when you zoom in |
| **Specific** | The name could be swapped for a competitor's | Only this brand could have this page |
| **Restraint** | Effects without a job | Nothing you would remove |
| **Clear offer** | You still wonder what it is | What, for whom and what to do, in five seconds |

Then ask: "Which one answers the brief better, and why?" Open `key.json` only after the scores are written down.

A picture shows no motion. Open the real pages for that, or make a `motion-sheet.mjs` of each.

## How far to trust it
- **One pair is an anecdote.** Agents vary from run to run. Build each arm three times before you say that a change helped, and look at the worst run as well as the best.
- LCP and slowest press depend on the machine. `matrix.md` says when it was busy: run it again on a quiet one before you compare them.
- Fewer warnings is not the goal. A plain page with no findings can still lose the blind review, and then the skill has more to learn from the review than from the table.
- Compare with the `expectations` in `evals.json` too. They cover the process, such as an approved plan, which no picture shows.
- Write down what you changed in the skill, the matrix before and after, and the reviewer's sentences. Do not quote a result without its number of runs.
