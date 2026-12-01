import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://debsuvra.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    react(),
    mdx(),
    sitemap({ filter: (url) => !new URL(url).pathname.startsWith('/404') }),
    {
      name: 'local-homepage-concepts',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command !== 'dev') return;
          injectRoute({
            pattern: '/concepts/[concept]',
            entrypoint: new URL('./src/components/HomepageConcept.astro', import.meta.url),
          });
        },
      },
    },
  ],
  markdown: {
    shikiConfig: { themes: { light: 'github-light-high-contrast', dark: 'github-dark' } },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
