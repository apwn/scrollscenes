/** Before/after pairs in #compare that come from real test runs of the skill. All three brands are fictional. */
export interface ProjectEntry {
  /** File name stem in public/compare/. */
  id: string;
  name: string;
  mode: string;
  /** Shown after "After · ". */
  after: string;
  note: string;
  beforeAlt: string;
  afterAlt: string;
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'underbrook',
    name: 'Underbrook',
    mode: 'Upgrade',
    after: 'SS-03 World',
    note: 'A newsletter about buried streams. The skill kept its colors and fonts, and drew the street above the water.',
    beforeAlt: 'The old Underbrook page: a centered headline, a button and three plain text boxes',
    afterAlt: 'The new Underbrook page: the headline "The stream is still down there" above a drawn street with a listener and a dark stream below',
  },
  {
    id: 'duesere',
    name: 'Hotel Duesere',
    mode: 'Overhaul',
    after: 'SS-01 Canopy',
    note: 'A lake hotel with a dated site. The skill kept the name, the yellow house and the true story of its two sunsets.',
    beforeAlt: 'The old Hotel Duesere site: a narrow column with a slideshow, a menu bar and boxed sidebars',
    afterAlt: 'The new Hotel Duesere page: the headline "Where the sun sets twice" over a golden sky, a mountain with a hole in it and the yellow hotel on the lake',
  },
  {
    id: 'pullwick',
    name: 'Pullwick',
    mode: 'Polish',
    after: 'Hero polish',
    note: 'A ceiling clothes airer. The skill changed the hero only, and the red cord now hoists the washing.',
    beforeAlt: 'The old Pullwick hero: the headline beside a simple drawing of four wooden slats',
    afterAlt: 'The new Pullwick hero: the same headline beside a loaded airer on a red cord, with a cat in the laundry basket',
  },
];
