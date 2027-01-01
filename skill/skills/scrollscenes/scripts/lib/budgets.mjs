// The weight budgets, shared by weight-check.mjs and directory-flags.mjs. Not a command.
// Budgets per immersion level, in KB (1 KB = 1024 bytes, 1 MB = 1024 KB).
// Keep in sync with the table in references/immersion-levels.md.
export const LEVELS = {
  L1: { mobileBudget: 200, mobileMax: 300, scrollMax: 600, desktopBudget: 500, desktopScrollMax: 1024 },
  L2: { mobileBudget: 200, mobileMax: 500, scrollMax: 1024, desktopBudget: 500, desktopScrollMax: 1536 },
  L3: { mobileBudget: 750, mobileMax: 1024, scrollMax: 2048, desktopBudget: 2048, desktopScrollMax: 4096 },
  L4: { mobileBudget: 1024, mobileMax: 1536, scrollMax: 3072, desktopBudget: 3072, desktopScrollMax: 6144 },
  L5: { mobileBudget: 1024, mobileMax: 1536, scrollMax: 3072, desktopBudget: 3072, desktopScrollMax: 6144 },
};
// Soft cap for fonts on the mobile first load, in KB. A warning, never a hard fail: brand fonts are allowed to win.
export const FONT_CAP = { L1: 120, L2: 120, L3: 200, L4: 200, L5: 200 };
