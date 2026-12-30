# Story: Halyard

- Promise: a command-line check that tells a small engineering team, before a deploy, what would break its rollback
- Protagonist: the developer about to ship v42 of a small shop
- Stakes: v42 fails at 16:40 and v41 cannot come back, because of three lines in the deploy config
- Turn: `halyard check` reads the same file in CI and names the three lines with a fix for each. True fact behind it: Halyard finds missing health checks, irreversible migrations and pinned images that are gone
- Payoff: the visitor makes the three edits, the flag comes all the way down, and the command to do the same is one button away
- Travelling thread: the deploy's signal flag on its rope. Hero: flag U, "You are running into danger", at the top. Turn: stuck at the first knot, then freed knot by knot. End: down at the cleat, flying flag C, "Yes"
- Screenshot moment: scene 2, on arrival. Dark ground, headline "v42 would go up, but not come down", the red and white flag jammed on a knot beside the config line that causes it, the other two snags marked in red below
- Ending: the same rope from the hero reaches its cleat, with flag C beside the install command

## One-paragraph story
A developer has v42 ready to ship. It would go up without a complaint. If checkout then failed at 16:40, the rollback to v41 would jam in three places, all of them already visible in the file. `halyard check` reads that file in CI and prints the three lines with their fixes. The developer makes the edits, the line runs free, and v42 can ship because v41 can come back.

## Spine
1. Catch the deploy you can’t roll back
2. because: v42 would go up, but not come down
3. so: Run the check in the CI you already have
4. then: Ship when the way down is clear

"Before you install" (questions) sits outside the spine, between 3 and 4.

## Beats to scenes
| Beat | Scene | Headline | Visual |
|---|---|---|---|
| Hook | 1 | Catch the deploy you can’t roll back | Flag U at the top of its rope, install command |
| Tension, guide and transformation | 2 | v42 would go up, but not come down | The rig: deploy file, rope, three knots, printed list, one edit button |
| Proof | 3 | Run the check in the CI you already have | The two real commands and a table of facts |
| Questions | - | Before you install | Plain questions and answers |
| CTA | 4 | Ship when the way down is clear | Flag C at the cleat, install command |

## Questions to answer on the page
- What does Halyard check for?
- Does Halyard change my files?
- Does Halyard run the rollback for me?
- Does it work with Kubernetes, Docker Compose and shell scripts?
- Which CI systems does it run in?
- Can I read the install script before I run it?
