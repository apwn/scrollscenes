# Catch the deploy you can’t roll back
Subline: Halyard is a command-line tool for small engineering teams. Run it in CI: it reads your deploy config, finds the settings that would break a rollback and prints the fix for each.
CTA: Copy install command
check: curl -fsSL https://halyard.dev/install.sh | sh
check: Runs in any CI. Never changes your files.
check: This is signal flag U. It means “You are running into danger.” Halyard says it before you ship.

## Scene 2 - Tension, guide, transformation (screenshot moment)
Headline: v42 would go up, but not come down
Subline: Say checkout fails at 16:40 and you need v41 back. Three settings in this file would stop you.
check: Stuck at line 2. Nothing tells the rollback that v41 is up.
check: 3 settings would break a rollback
check: web has no health check
check: Add a healthcheck, so the rollback knows when v41 is up.
check: migration 0042 can’t be reversed
check: Keep the column in v42. Drop it in a later release.
check: worker pins an image that no longer exists
check: Pin a tag that is still in your registry.
check: No files changed.
check: compose.yaml, an illustrative example
check: Illustrative example.

Control, shown only with JavaScript: Make the first edit / Make the second edit / Make the last edit / Start again
Status after each edit:
- Stuck at line 7. Migration 0042 drops a column that v41 still reads.
- Stuck at line 10. The registry no longer has this worker image.
- Clear. v41 can come back, so v42 can ship.

## Scene 3 - Proof
Headline: Run the check in the CI you already have
Subline: Add two lines to the pipeline, ahead of the deploy step.
check: halyard check
check: Any CI
check: Docker Compose, Kubernetes manifests, plain shell deploy scripts
check: A plain list, with the fix for each setting
check: Nothing. You make the edits.

## Scene 6 - Questions (outside the spine, between 3 and 4)
Headline: Before you install
check: What does Halyard check for?
check: Settings that would break a rollback: missing health checks, migrations that can’t be reversed, and pinned images that no longer exist.
check: Does Halyard change my files?
check: No, never. It reads your deploy config and prints a list. You decide what to edit.
check: Does Halyard run the rollback for me?
check: No. It is a check, not a deploy tool. You keep deploying and rolling back the way you do now.
check: Can I read the install script first?
check: Yes. Print it with curl -fsSL https://halyard.dev/install.sh and read it before you pipe it into a shell.

## Scene 4 - CTA and ending
Headline: Ship when the way down is clear
Subline: Install Halyard, run halyard check on the config you have today, and read the list.
CTA: Copy install command
check: Signal flag C. It means “Yes.”

## Scene 5 - Button states (labels, only with JavaScript)
- Copied (for two seconds; also announced to screen readers)
- If the browser refuses: the command is selected, and the note says: The command is selected. Press Ctrl+C or Cmd+C to copy.
- Without JavaScript the button is a link to the command, which selects in one click
The h1 and first line say what it is and for whom; the sailing idea never replaces a fact.
