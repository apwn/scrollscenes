/**
 * Single source of truth for the ScrollScenes style library.
 *
 * To ship SS-07: put its two WebP stills in public/demos/ and append ONE object
 * to STYLES. The cards, style counts, "coming soon" code and the style list in
 * llms.txt are all rendered from this array at build time (see vite.config.ts).
 */
export type Level = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export interface StyleEntry {
  code: `SS-${string}`;
  slug: string;
  name: string;
  kind: string;
  level: Level;
  levelName: string;
  niche: string;
  demoName: string;
  demoSummary: string;
  /** Measured mobile weight, with its scope when it is not the whole page. */
  mobileWeight: string;
  /** Measured Lighthouse mobile performance, or null when there is no recorded run. */
  lighthouse: number | null;
  palette: string[];
  fonts: string[];
  themeMode: 'light' | 'dark';
  primaryImage: string;
  primaryAlt: string;
  hoverImage: string;
  hoverAlt: string;
  /** Intrinsic size shared by both stills. */
  imageSize: [width: number, height: number];
  storyBeat: string;
  /** YYYY-MM */
  releaseDate: string;
}

export const STYLES: StyleEntry[] = [
  {
    code: 'SS-01',
    slug: 'canopy',
    name: 'Canopy',
    kind: 'Nature cinematic',
    level: 'L4',
    levelName: 'Cinematic',
    niche: 'Hotels, travel and places',
    demoName: 'Casa Bruma',
    demoSummary: 'Walk into a rainforest lodge at dawn and leave by firefly light.',
    mobileWeight: '0.92 MB',
    lighthouse: null,
    palette: ['#1D2A1E', '#F2E45C', '#FFFFFF'],
    fonts: ['Editorial serif', 'Humanist sans'],
    themeMode: 'dark',
    primaryImage: '/demos/ss01-canopy-1.webp',
    primaryAlt: 'Casa Bruma landing page: misty rainforest with the headline Wake up inside the rainforest',
    hoverImage: '/demos/ss01-canopy-2.webp',
    hoverAlt: 'Casa Bruma at night: fireflies and the headline After dark, the forest lights itself',
    imageSize: [720, 450],
    storyBeat: 'Dawn mist to fireflies',
    releaseDate: '2026-12',
  },
  {
    code: 'SS-02',
    slug: 'premiere',
    name: 'Premiere',
    kind: 'Cinematic product story',
    level: 'L3',
    levelName: 'Story',
    niche: 'Products with a hero moment',
    demoName: 'BugOtter Night Watch',
    demoSummary: 'Checkout breaks at 3:12 AM. The otter has a fix ready before breakfast.',
    mobileWeight: '0.33 MB',
    lighthouse: 98,
    palette: ['#15112A', '#6A4CF5', '#FAF7F2'],
    fonts: ['Bricolage Grotesque', 'Inter'],
    themeMode: 'dark',
    primaryImage: '/demos/ss02-premiere-1.webp',
    primaryAlt: 'BugOtter landing page at night: a sleeping otter under the headline Ship it. Go to sleep.',
    hoverImage: '/demos/ss02-premiere-2.webp',
    hoverAlt: 'BugOtter at dawn: the Night Watch receipt beside the headline Tonight, let the otter stay up',
    imageSize: [720, 450],
    storyBeat: 'The break and the overnight fix',
    releaseDate: '2026-12',
  },
  {
    code: 'SS-03',
    slug: 'world',
    name: 'World',
    kind: 'Explorable 2.5D world',
    level: 'L3',
    levelName: 'Story',
    niche: 'Founders and newsletters',
    demoName: 'Jungle Desk',
    demoSummary: 'Go through a window in Costa Rica and explore a working desk.',
    mobileWeight: '0.62 MB',
    lighthouse: null,
    palette: ['#13241C', '#F2C14E', '#FAF6EA'],
    fonts: ['Fraunces', 'Hand script'],
    themeMode: 'light',
    primaryImage: '/demos/ss03-world-1.webp',
    primaryAlt: 'Jungle Desk landing page: a golden, misty jungle valley with a river',
    hoverImage: '/demos/ss03-world-2.webp',
    hoverAlt: 'Jungle Desk notebook scene: a blank page and a green fountain pen on a wooden desk',
    imageSize: [720, 450],
    storyBeat: 'Through the window to the notebook',
    releaseDate: '2026-12',
  },
  {
    code: 'SS-04',
    slug: 'comic',
    name: 'Comic',
    kind: 'Illustrated comic journey',
    level: 'L3',
    levelName: 'Story',
    niche: 'Creators and personal stories',
    demoName: 'jungle.dad',
    demoSummary: 'A founder story told in inked, hand-colored panels.',
    mobileWeight: '0.41 MB',
    lighthouse: null,
    palette: ['#FAF6EA', '#6C7A3F', '#A8622B'],
    fonts: ['Fraunces', 'Brush script'],
    themeMode: 'light',
    primaryImage: '/demos/ss04-comic-1.webp',
    primaryAlt: 'jungle.dad comic panel: a tired founder at a laptop while a sloth peeks over the screen',
    hoverImage: '/demos/ss04-comic-2.webp',
    hoverAlt: 'jungle.dad comic panel: the founder relaxed in a sunlit jungle kitchen',
    imageSize: [720, 405],
    storyBeat: 'Late-night grind to morning coffee',
    releaseDate: '2026-12',
  },
  {
    code: 'SS-05',
    slug: 'light-saas',
    name: 'Light SaaS',
    kind: 'Code-driven product story',
    level: 'L2',
    levelName: 'Lively',
    niche: 'SaaS with personality',
    demoName: 'Serpkin',
    demoSummary: 'Follow one unseen page as it climbs the search results.',
    mobileWeight: '0.45 MB',
    lighthouse: 100,
    palette: ['#070B24', '#7C5CFA', '#FFFFFF'],
    fonts: ['Wide grotesque', 'Geometric sans'],
    themeMode: 'dark',
    primaryImage: '/demos/ss05-light-saas-1.webp',
    primaryAlt: 'Serpkin landing page: a search results list beside the headline Rank higher on Google. Your agent does the work.',
    hoverImage: '/demos/ss05-light-saas-2.webp',
    hoverAlt: 'Serpkin scene: an agent chat beside the headline Watch it climb',
    imageSize: [720, 450],
    storyBeat: 'The page nobody saw',
    releaseDate: '2026-12',
  },
  {
    code: 'SS-06',
    slug: 'fresco',
    name: 'Fresco',
    kind: 'Scroll-painted ceiling',
    level: 'L5',
    levelName: 'Art piece',
    niche: 'Luxury, culture and flagship launches',
    demoName: 'ScrollScenes Ceiling',
    demoSummary: 'This page. One coffee brand, painted in five styles as you scroll.',
    mobileWeight: '0.38 MB panels',
    lighthouse: null,
    palette: ['#F4F1EA', '#171512', '#2B4BFF', '#9E3B2B', '#B88A2E'],
    fonts: ['Cormorant Garamond', 'Geist', 'Geist Mono'],
    themeMode: 'light',
    primaryImage: '/fresco/panel-4-sketch-sm.webp',
    primaryAlt: 'Charcoal underdrawing of a human hand and a mechanical hand about to touch',
    hoverImage: '/fresco/panel-4-color-sm.webp',
    hoverAlt: 'The finished fresco: both hands against a lapis sky with a gold spark between them',
    imageSize: [720, 405],
    storyBeat: 'The spark between two hands',
    releaseDate: '2026-12',
  },
];

/** Derived, so it moves on to the next number whenever a style ships. */
export const COMING_SOON = {
  code: `SS-${String(STYLES.length + 1).padStart(2, '0')}`,
  label: 'Coming soon',
  prompt: 'Which style should come next?',
  ideasUrl: 'https://x.com/intent/post?text=' + encodeURIComponent('@ThomasKanze a ScrollScenes style I would like to see: '),
} as const;
