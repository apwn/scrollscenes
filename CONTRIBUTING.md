# Contributing

Bug reports and small fixes are welcome as issues and pull requests.

- The skill is in `skill/skills/scrollscenes`. Keep `SKILL.md` short and put detail in `references/`.
- `skill/install.md` and `site-c/public/install.md` must stay identical.
- Site: `cd site-c && npm install && npm run build`. Styles live in `site-c/src/data/styles.ts`.
- Skill zip: `python3 scripts/package-skill.py`.
- Before a pull request, run `claude plugin validate .` and `npx skills add . --list`.
- Do not add secrets, personal data, or images and fonts you may not share.
