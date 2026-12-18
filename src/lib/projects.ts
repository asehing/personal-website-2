// Grid projects (home "Grid" view) and their detail pages (/work/<slug>). Copy from the Figma design; not in the CMS yet.
// A project gets a detail page only when it has `detail`. Figma: Arcania 2300-19542, Soma 2305-25451, SKN/DRP 2305-27793.
export interface Project {
  name: string; slug: string; imgs: string[];
  detail?: { year: string; cover: string; info: { label: string; text: string }[]; shots: string[] };
}

export const PROJECTS: Project[] = [
  {
    name: 'Arcania', slug: 'arcania', imgs: ['arcania-1', 'arcania-2'],
    detail: {
      year: '2026',
      cover: '/_home2/work/arcania/cover.webp',
      info: [
        { label: 'About project', text: 'ARCANIA blends technology and transcendence through Spatial Alchemy, transforming generic spaces for people seeking curated environments. Our AI captures your personality to create a distinctive atmosphere, from concrete monoliths to ethereal voids.' },
        { label: 'The idea', text: 'Beyond Ordinary Spaces.\nWe transform generic environments into extraordinary experiences by merging AI, art, and imagination through Spatial Alchemy.' },
        { label: 'The question', text: 'What If Space Could Reflect Your Imagination?\nWhat if technology could translate your personality and vision into an environment uniquely yours?' },
      ],
      shots: ['01', '02', '03', '04', '05', '06', '07', '08'].map((n) => `/_home2/work/arcania/${n}.webp`),
    },
  },
  {
    name: 'Soma', slug: 'soma', imgs: ['soma-1', 'soma-2'],
    detail: {
      year: '2026',
      cover: '/_home2/work/soma/cover.webp',
      info: [
        { label: 'About project', text: 'SOMA transforms wearable data into meaningful training decisions. By connecting biometric insights with intelligent coaching, SOMA helps runners understand their bodies, optimize recovery, and find the right run for every day.' },
        { label: 'The idea', text: 'Train Smarter. Run With Your Body.\nWe turn complex body signals into clear, actionable guidance, making every run more intentional.' },
        { label: 'The question', text: 'What If Your Body Could Tell You How to Train?\nWhat if your daily readiness, recovery, and performance could guide every step of your running journey?' },
      ],
      shots: Array.from({ length: 10 }, (_, n) => `/_home2/work/soma/${String(n + 1).padStart(2, '0')}.webp`),
    },
  },
  {
    name: 'SKN/DRP', slug: 'skndrp', imgs: ['skndrp-1', 'skndrp-2'],
    detail: {
      year: '2026',
      cover: '/_home2/work/skndrp/cover.webp',
      info: [
        { label: 'About project', text: 'SKN/DRP redefines luxury through genomic curation, merging biological intelligence, scientific precision, and personalized skincare. We transform complex biological data into experiences tailored to individual identity, where technology meets the future of skin health.' },
        { label: 'The idea', text: 'Beyond Skincare. Engineered by Biology.\nSKN/DRP transforms genomic intelligence into a new expression of luxury, merging biological science, precision, and design to create a deeply personalized experience.' },
        { label: 'The question', text: 'What If Luxury Was Written Into Your Biology?\nWhat if skincare could move beyond generic choices and reflect your unique biological identity?' },
      ],
      shots: Array.from({ length: 11 }, (_, n) => `/_home2/work/skndrp/${String(n + 1).padStart(2, '0')}.webp`),
    },
  },
];

export const workHref = (p: Project) => (p.detail ? `/work/${p.slug}` : undefined);
