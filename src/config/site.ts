export const site = {
  name: 'Lab & Forge',
  description: 'Open science and open-source software engineering.',
  github: 'https://github.com/debsuvra',
} as const;

export const concepts = [
  { id: 'two-instruments', name: 'Two Instruments', summary: 'Two branches, each introduced through its own working figure.' },
  { id: 'field-notes', name: 'Field Notes', summary: 'An editorial index with examples alongside the reading paths.' },
  { id: 'shared-workbench', name: 'Shared Workbench', summary: 'One interactive instrument with two computational modes.' },
] as const;

export const branches = {
  science: {
    name: 'Science',
    description: 'Explore physical and mathematical models through interactive experiments, notebooks and foundations.',
  },
  engineering: {
    name: 'Engineering',
    description: 'Explore public software through project guides, technical articles and reproducible benchmarks.',
  },
} as const;

export const personalSites = [
  { name: 'debsuvra.com', href: 'https://www.debsuvra.com/' },
  { name: 'debsuv.ro', href: 'https://debsuv.ro' },
] as const;

export const sections = {
  science: [
    { slug: 'experiments', title: 'Experiments', summary: 'Change a parameter and see how the model responds.' },
    { slug: 'notebooks', title: 'Notebooks', summary: 'Follow the derivation, code and figures behind a calculation.' },
    { slug: 'foundations', title: 'Foundations', summary: 'Explore the mathematics and numerical methods behind the models.' },
  ],
  engineering: [
    { slug: 'projects', title: 'Projects', summary: 'Find public software, build instructions and project architecture.' },
    { slug: 'articles', title: 'Articles', summary: 'Read about implementation choices, debugging and trade-offs.' },
    { slug: 'benchmarks', title: 'Benchmarks', summary: 'Inspect measurement methods, tested configurations and results.' },
  ],
} as const;

export type Branch = keyof typeof branches;
