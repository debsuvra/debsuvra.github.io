import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { constants } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tree = await mkdtemp(join(tmpdir(), 'labforge-content-'));
const paths = {
  experiments: 'science',
  notebooks: 'science',
  foundations: 'science',
  projects: 'engineering',
  articles: 'engineering',
  benchmarks: 'engineering',
};

function build() {
  return spawnSync(process.execPath, [join(tree, 'node_modules/.bin/astro'), 'build'], {
    cwd: tree,
    env: { ...process.env, LABFORGE_GITHUB_OFFLINE: '1' },
    encoding: 'utf8',
  });
}

try {
  for (const path of ['src', 'public', 'astro.config.mjs', 'tsconfig.json', 'package.json']) {
    await cp(path, join(tree, path), { recursive: true });
  }
  // The fixture build needs its own Vite root, including Astro's component imports.
  await cp('node_modules', join(tree, 'node_modules'), {
    recursive: true,
    verbatimSymlinks: true,
    mode: constants.COPYFILE_FICLONE,
    filter: (source) => !source.endsWith('node_modules/.vite'),
  });

  for (const collection of Object.keys(paths)) {
    const fixture = (await readFile(`docs/templates/${collection}.mdx`, 'utf8')).replace('draft: true', 'draft: false');
    const folder = join(tree, 'src/content', collection);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'template-check.mdx'), fixture);
  }

  const privateMarker = 'Private draft acceptance marker';
  const draft = (await readFile('docs/templates/foundations.mdx', 'utf8'))
    .replace('Example foundations title', privateMarker)
    .replace('draft: true\n', '');
  const draftPath = join(tree, 'src/content/foundations/private-draft.mdx');
  await writeFile(draftPath, draft);

  const successful = build();
  assert.equal(successful.status, 0, successful.stderr || successful.stdout);
  for (const [collection, branch] of Object.entries(paths)) {
    const directory = join(tree, 'dist', branch, collection);
    const detail = await readFile(join(directory, 'template-check/index.html'), 'utf8');
    const index = await readFile(join(directory, 'index.html'), 'utf8');
    assert.match(index, /template-check\//);
    assert.doesNotMatch(index, new RegExp(privateMarker));
    if (collection === 'notebooks') {
      assert.match(detail, /<math[ >]/);
      assert.match(detail, /astro-code/);
    }
  }
  await assert.rejects(readFile(join(tree, 'dist/science/foundations/private-draft/index.html')), { code: 'ENOENT' });
  const feed = await readFile(join(tree, 'dist/feed.xml'), 'utf8');
  assert.match(feed, /tensorflow-windows-gpu/);
  assert.doesNotMatch(feed, new RegExp(privateMarker));
  const project = await readFile(join(tree, 'dist/engineering/projects/tensorflow-windows-gpu/index.html'), 'utf8');
  assert.match(project, /<code>r2\.22-win-cuda<\/code>/, 'Render the offline snapshot branch');
  assert.match(project, /GitHub repository metadata checked December 1, 2026\./, 'Render the offline snapshot date');

  const foundation = join(tree, 'src/content/foundations/template-check.mdx');
  const body = await readFile(foundation, 'utf8');
  await writeFile(foundation, body.replace('draft: false', 'draft: false\nrelated: [{collection: foundations, slug: private-draft}]'));
  const broken = build();
  assert.notEqual(broken.status, 0, 'Published references to drafts must fail the build');
  assert.match(broken.stderr + broken.stdout, /Unresolved published relation.*private-draft/);
  console.log('All six templates, MathML, code, offline snapshot, draft exclusion and broken relations verified.');
} finally {
  await rm(tree, { recursive: true, force: true });
}
