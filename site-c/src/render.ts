/** Build-time HTML renderers. They never ship to the browser. */
import { statSync } from 'node:fs';
import { AGENTS, REPO, ZIP_URL, type AgentEntry } from './data/agents.ts';
import { PROJECTS, type ProjectEntry } from './data/compare.ts';
import { COMING_SOON, STYLES, type StyleEntry } from './data/styles.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const countWord = NUMBER_WORDS[STYLES.length] ?? String(STYLES.length);

const monthLabel = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function card(s: StyleEntry, newest: boolean): string {
  const [w, h] = s.imageSize;
  const img = (src: string, alt: string, cls: string) =>
    `<img class="${cls}" src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  const lighthouse = s.lighthouse === null ? '' : `<div><dt>Lighthouse</dt><dd>${s.lighthouse}</dd></div>`;
  return `<li class="card${newest ? ' card--newest' : ''}" id="${s.slug}">
        <div class="card__top label"><span>${s.code}</span><span>${newest ? 'Newest · ' : ''}${s.level} ${esc(s.levelName)}</span></div>
        <button class="card__media" type="button" aria-pressed="false" aria-label="Show the second frame of ${s.code} ${esc(s.name)}">
          ${img(s.primaryImage, s.primaryAlt, 'card__a')}
          ${img(s.hoverImage, s.hoverAlt, 'card__b')}
          <span class="card__edge" aria-hidden="true"></span>
        </button>
        <div class="card__body">
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.demoSummary)}</p>
          <dl class="card__meta label">
            <div><dt>Demo</dt><dd>${esc(s.demoName)}</dd></div>
            <div><dt>Fits</dt><dd>${esc(s.niche)}</dd></div>
            <div><dt>Mobile</dt><dd>${esc(s.mobileWeight)}</dd></div>
            ${lighthouse}
            <div><dt>Released</dt><dd>${monthLabel(s.releaseDate)}</dd></div>
          </dl>
        </div>
      </li>`;
}

/** Newest style first, then the rest in numbered order, then the empty frame. */
function cards(): string {
  const newest = STYLES[STYLES.length - 1];
  const soon = `<li class="card card--soon">
        <div class="card__top label"><span>${COMING_SOON.code}</span><span>${COMING_SOON.label}</span></div>
        <div class="card__empty" aria-hidden="true"><svg viewBox="0 0 160 100"><use href="#compass"/></svg></div>
        <div class="card__body">
          <h3>${COMING_SOON.prompt}</h3>
          <p>A new style ships every one to two weeks. Tell <a href="${esc(COMING_SOON.ideasUrl)}" target="_blank" rel="noopener noreferrer">@ThomasKanze on X</a> what you want to build with.</p>
        </div>
      </li>`;
  return [card(newest, true), ...STYLES.slice(0, -1).map((s) => card(s, false)), soon].join('\n      ');
}

/** Every painting is authored as one phone WebP source. This adds the AVIF versions in front of the fallbacks. */
const frescoSources = (_: string, name: string) => {
  const phone = 'media="(max-width: 768px)"';
  return `<source ${phone} type="image/avif" srcset="/fresco/${name}-sm.avif"><source ${phone} srcset="/fresco/${name}-sm.webp"><source type="image/avif" srcset="/fresco/${name}.avif">`;
};

/** What a phone downloads for the hero painting, both layers, in KB. */
const heroKb = () =>
  Math.round(['sketch', 'color'].reduce((sum, layer) => sum + statSync(new URL(`../public/fresco/hero-${layer}-xs.avif`, import.meta.url)).size, 0) / 1000);

/** The finished Canopy page from Panel I, so the comparison never drifts from the panel. main.ts copies the other styles. */
function firstAfter(html: string): string {
  const panel = html.match(/id="panel-1"[\s\S]*?<\/figure>/)?.[0] ?? '';
  const art = panel.match(/<picture class="paint__color">[\s\S]*?<\/picture>/)?.[0];
  const site = panel.match(/<div class="site site--canopy"[\s\S]*?(?=\s*<span class="paint__edge")/)?.[0];
  if (!art || !site) throw new Error('Panel I has no finished page to compare.');
  return art + site;
}

const shot = (p: ProjectEntry, side: 'before' | 'after') => {
  const f = `/compare/${p.id}-${side}`;
  const phone = 'media="(max-width: 599px)" width="640" height="960"';
  return `<picture><source ${phone} type="image/avif" srcset="${f}-sm.avif"><source ${phone} srcset="${f}-sm.webp"><source type="image/avif" srcset="${f}.avif"><img src="${f}.webp" width="1200" height="750" alt="${esc(side === 'before' ? p.beforeAlt : p.afterAlt)}" loading="lazy" decoding="async"></picture>`;
};

const projectTabs = () =>
  PROJECTS.map((p) => `<button type="button" data-pair="${p.id}" aria-pressed="false"><span class="label">${esc(p.mode)}</span> ${esc(p.name)}</button>`).join('\n            ');

/** Side by side without JavaScript. With it, main.ts moves a pair into the slider when its tab is picked. */
const projectPairs = () =>
  PROJECTS.map(
    (p) => `<figure class="pair" id="pair-${p.id}" data-after="${esc(p.after)}">
          ${shot(p, 'before')}
          ${shot(p, 'after')}
          <figcaption><strong>${esc(p.name)}, before and after.</strong> ${esc(p.note)} A fictional brand from a real test run of the skill.</figcaption>
        </figure>`,
  ).join('\n        ');

const command = (code: string, what: string) => `<div class="command">
                <code>${esc(code)}</code>
                <button class="btn btn--primary js-only" type="button" data-copy="${esc(what)}" aria-label="Copy ${esc(what)}">Copy</button>
              </div>`;

const plugin = (lines: string[]) => `<div class="agent__alt">
                <p>Prefer a plugin? Type these in Claude Code instead, then call it with <code>/scrollscenes:scrollscenes</code>:</p>
                ${lines.map((l) => `<code>${esc(l)}</code>`).join('\n                ')}
              </div>`;

const agentPanel = (a: AgentEntry) => `<section class="agent" id="agent-${a.id}">
              <h3 class="agent__name">${a.name}</h3>
              <h4><span class="label">1</span> Install it with one line</h4>
              <p>Run this in your project folder. It needs Node.js and git:</p>
              ${command(`npx skills add ${REPO} -a ${a.cli}`, `the ${a.name} install command`)}
              <p class="agent__note">The skill lands in <code>${a.folder}/scrollscenes</code>. Add <code>-g</code> to use it in every project. ${a.check}</p>
              ${a.plugin ? plugin(a.plugin) : ''}
              <h4><span class="label">2</span> Ask for your first page</h4>
              <p>${a.where}</p>
              ${command(`${a.call} Overhaul our landing page. Audit the brand first, then show me the story and the design plan before you write code.`, `the first ${a.name} prompt`)}
            </section>`;

const agentTabs = () => AGENTS.map((a) => `<button type="button" id="tab-${a.id}" data-agent="${a.id}">${a.name}</button>`).join('');

export function renderPage(html: string): string {
  const out = html
    .replace('<!-- COMPARE_AFTER -->', () => firstAfter(html))
    .replace('<!-- COMPARE_TABS -->', projectTabs)
    .replace('<!-- COMPARE_PAIRS -->', projectPairs)
    .replace('%ZIP_URL%', ZIP_URL)
    .replace('<!-- AGENT_TABS -->', agentTabs)
    .replace('<!-- AGENT_PANELS -->', () => AGENTS.map(agentPanel).join('\n            '))
    .replace(/<source media="\(max-width: 768px\)" srcset="\/fresco\/([\w-]+)-sm\.webp 720w">/g, frescoSources)
    .replaceAll('%HERO_KB%', String(heroKb()))
    .replace('<!-- STYLE_CARDS -->', cards)
    .replaceAll('%STYLE_COUNT%', countWord)
    .replaceAll('%STYLE_COUNT_LC%', countWord.toLowerCase())
    .replaceAll('%NEXT_CODE%', COMING_SOON.code);
  return out;
}

/** Refreshes the generated block of public/llms.txt. */
export function renderLlms(text: string): string {
  const list = STYLES.map(
    (s) => `- ${s.code} ${s.name} (${s.level} ${s.levelName}): ${s.kind}. Demo: ${s.demoName}. Mobile: ${s.mobileWeight}. Fits: ${s.niche}.`,
  ).join('\n');
  return text.replace(/(## Styles\n\n)[\s\S]*?(\n\n## )/, (_, a: string, b: string) => `${a}${list}${b}`);
}
