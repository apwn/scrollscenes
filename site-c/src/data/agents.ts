/** Install tabs in the unlocked gate. Every command and folder here was run or checked against the agent's docs. */
export interface AgentEntry {
  id: string;
  name: string;
  /** Project folder the agent scans for skills. */
  folder: string;
  /** The same folder for every project on this computer. */
  userFolder: string;
  /** Agent name in the skills CLI (npx skills add ... -a <cli>). */
  cli: string;
  /** Where to paste the first prompt. */
  where: string;
  /** How this agent calls a skill by name. */
  call: string;
  /** Where the installed skill shows up. */
  check: string;
  /** Another way in, for agents that have one. */
  plugin?: string[];
}

export const AGENTS: AgentEntry[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    folder: '.claude/skills',
    userFolder: '~/.claude/skills',
    cli: 'claude-code',
    where: 'Start claude in the same folder and paste this:',
    call: '/scrollscenes',
    check: 'Type /skills to see it in the list.',
    plugin: ['/plugin marketplace add apwn/scrollscenes', '/plugin install scrollscenes@scrollscenes'],
  },
  {
    id: 'cursor',
    name: 'Cursor',
    folder: '.agents/skills',
    userFolder: '~/.agents/skills',
    cli: 'cursor',
    where: 'Open the project, then paste this into Agent chat:',
    call: '/scrollscenes',
    check: 'Open Customize, then Skills, to see it in the list.',
  },
  {
    id: 'codex',
    name: 'Codex',
    folder: '.agents/skills',
    userFolder: '~/.agents/skills',
    cli: 'codex',
    where: 'Start codex in the same folder and paste this:',
    call: '$scrollscenes',
    check: 'Type /skills to see it in the list.',
  },
];

/** The GitHub repository the install commands read from. */
export const REPO = 'apwn/scrollscenes';

/** Built with scripts/package-skill.py. A new skill version needs a new tag here and in install.md and llms.txt. */
export const ZIP_URL = `https://github.com/${REPO}/releases/download/v0.3.1/scrollscenes-skill.zip`;
