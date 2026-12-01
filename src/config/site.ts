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
