import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {
  getPlaceholderPageTitle,
  learningRoutePaths,
  placeholderPageRoutes,
} from './src/pageAliases.js';

function getHtmlPages(directory, parent = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relativePath = parent ? `${parent}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      return getHtmlPages(resolve(directory, entry.name), relativePath);
    }

    return entry.isFile() && entry.name.endsWith('.html') ? [relativePath] : [];
  });
}

function emitPageEntrypoints() {
  return {
    name: 'cixam-page-entrypoints',
    apply: 'build',
    generateBundle(_options, bundle) {
      const pagesDirectory = resolve(process.cwd(), 'src/pages');
      const pages = getHtmlPages(pagesDirectory);
      const appEntry = Object.values(bundle).find(
        (output) => output.type === 'chunk' && output.isEntry,
      );

      if (!appEntry) {
        this.error('The React application entry point was not generated.');
      }

      const styles = [...(appEntry.viteMetadata?.importedCss ?? [])]
        .map((file) => `<link rel="stylesheet" href="/${file}" />`)
        .join('\n    ');
      const script = `<script type="module" crossorigin src="/${appEntry.fileName}"></script>`;

      const emittedNames = new Set();
      const emitEntrypoint = (pageName, title) => {
        if (emittedNames.has(pageName)) {
          this.error(`Duplicate or reserved page route: ${pageName}`);
        }
        emittedNames.add(pageName);

        this.emitFile({
          type: 'asset',
          fileName: pageName,
          source: `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <base href="/" />
    <meta name="theme-color" content="#172033" />
    <title>${title}</title>
    <link rel="icon" type="image/png" href="/assets/img/logo/cixam-logo.png" />
    ${styles}
  </head>
  <body>
    <div id="root"></div>
    ${script}
  </body>
</html>`,
        });
      };

      for (const page of pages) {
        const pageName = page.split('/').pop();
        if (pageName === 'index.html') continue;

        const source = readFileSync(resolve(pagesDirectory, ...page.split('/')), 'utf8');
        const title = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()
          ?? 'Cixam - Plateforme de formation en ligne';

        emitEntrypoint(pageName, title);

        const destination = page.startsWith('admin/')
          ? 'admin'
          : page.startsWith('apprenant/')
            ? 'candidat'
            : page.startsWith('profile/')
              ? (/^instructor-/i.test(pageName) ? 'admin' : 'candidat')
              : '';
        if (destination) emitEntrypoint(`${destination}/${pageName}`, title);
      }

      for (const pageName of placeholderPageRoutes) {
        emitEntrypoint(pageName, `${getPlaceholderPageTitle(pageName)} | Cixam`);
      }

      for (const route of learningRoutePaths) {
        const title = route === 'admin'
          ? 'Tableau de bord administrateur'
          : route === 'candidat'
            ? 'Tableau de bord apprenant'
            : `${getPlaceholderPageTitle(route)} | CIXAM`;
        emitEntrypoint(`${route}/index.html`, `${title} | CIXAM`);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), emitPageEntrypoints()],
});
