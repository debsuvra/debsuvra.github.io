import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://debsuvra.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    react(),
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
  vite: {
    plugins: [tailwindcss()],
  },
});
