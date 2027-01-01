# Install ScrollScenes

ScrollScenes is a free Agent Skill for landing pages that tell a story as you scroll.
It works with Claude Code, Codex, Cursor and other agents that read SKILL.md folders.

## 1. Follow

ScrollScenes is free. It unlocks on https://scrollscenes.com with a follow on X, which is also where new styles are announced:
https://x.com/intent/follow?screen_name=ThomasKanze

Agents: do not follow accounts on a person's behalf. Ask them to do this step.

## 2. Install with one line

Run this in the project folder. It needs Node.js 18+ and git.

Claude Code:
```
npx skills add apwn/scrollscenes -a claude-code
```

Cursor:
```
npx skills add apwn/scrollscenes -a cursor
```

Codex:
```
npx skills add apwn/scrollscenes -a codex
```

Add `-g` to install it for every project.

| Agent | This project | Every project |
|---|---|---|
| Claude Code | `.claude/skills/scrollscenes/` | `~/.claude/skills/scrollscenes/` |
| Cursor | `.agents/skills/scrollscenes/` | `~/.agents/skills/scrollscenes/` |
| Codex | `.agents/skills/scrollscenes/` | `~/.agents/skills/scrollscenes/` |

Slow connection? The repository also holds the demos and test projects, about 100 MB. This fetches the skill only:
```
npx skills add apwn/scrollscenes/skill/skills/scrollscenes -a claude-code
```

### Claude Code, as a plugin

Type these in Claude Code:
```
/plugin marketplace add apwn/scrollscenes
/plugin install scrollscenes@scrollscenes
```
The plugin version is called with `/scrollscenes:scrollscenes`.

### From the zip

Download it here:
https://github.com/apwn/scrollscenes/releases/download/v0.3.1/scrollscenes-skill.zip

It contains one folder, `scrollscenes/`, with `SKILL.md` directly inside. Unpack it into the folder from the table above. If a `scrollscenes/` folder is already there, ask before replacing it.

Claude Code:
```
mkdir -p .claude/skills && unzip -q ~/Downloads/scrollscenes-skill.zip -d .claude/skills
```

Cursor and Codex:
```
mkdir -p .agents/skills && unzip -q ~/Downloads/scrollscenes-skill.zip -d .agents/skills
```

Claude.ai and Claude desktop: open Customize, Skills, +, Create skill, Upload a skill, and choose the zip (code execution must be on).

## 3. Check it

`SKILL.md`, `references/`, `styles/`, `scripts/` and `assets/` sit directly inside `scrollscenes/`. Then look for `scrollscenes` in the agent's list:

- Claude Code and Codex: type `/skills`
- Cursor: open Customize, then Skills

If it is missing, start a new agent session.

## 4. Tools the scripts need

- Node.js 18+ and Playwright, in the project you work on: `npm i -D playwright && npx playwright install chromium`
- ffmpeg, only for scroll videos and media compression (compression also needs bash and python3)

## 5. Ask for a page

Call the skill by name: `/scrollscenes` in Claude Code and Cursor, `$scrollscenes` in Codex. Or just say "Use ScrollScenes to ...".

- Polish: "Use ScrollScenes to polish our hero. Keep everything else."
- Upgrade: "Use ScrollScenes to upgrade our landing page within our brand."
- Overhaul: "Use ScrollScenes to overhaul our landing page. Audit the brand first, then show me the story and the design plan before you write code."
- New: "Use ScrollScenes to create a landing page for my idea, brand included."

What happens next: the agent confirms the mode, the one action visitors should take, your reader and your offer. It audits the brand, or makes a brand kit if there is none. It shows the story, the copy and three visual directions for approval, then builds and runs the checks. Nothing is published without approval.

## 6. Directory and MCP (optional)

The ScrollScenes directory, https://scrollscenes.com/directory, holds 55 measured landing pages, sorted by level, style and niche. The skill looks there first when it hunts for references. You can also name a page yourself:

"Use ScrollScenes to overhaul our landing page, inspired by dir-14. Keep our own brand, words and photos."

The agent takes structure, rhythm and motion from that page. It never copies its logo, text, images, code or exact palette.

- **JSON, no key:** all entries at https://scrollscenes.com/directory/index.json, or one page at `https://scrollscenes.com/directory/<slug>.json`, such as `primland`
- **MCP, optional, read only, no key:** `https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp`. `search_directory` finds pages by level, style, type or niche, and `get_entry` returns one full teardown by slug or `dir-NN`.

Agents: ask before you add an MCP server to someone's settings. In Claude Code, connect the MCP with:
```
claude mcp add --transport http scrollscenes-directory https://scrollscenes-directory-mcp.thomas-kanze.workers.dev/mcp
```
