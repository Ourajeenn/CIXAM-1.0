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
      const publicDescriptions = {
        'parcours/index.html': 'Découvrez les parcours de préparation civique proposés par CIXAM et choisissez les thèmes adaptés à votre démarche.',
        'reviser/index.html': 'Révisez les thèmes de l’examen civique avec les fiches CIXAM et retrouvez les notions essentielles.',
        'entrainement/index.html': 'Entraînez-vous à l’examen civique avec des questions à choix multiples et des examens blancs CIXAM.',
        'contact.html': 'Contactez CIXAM pour découvrir la plateforme, préparer l’examen civique ou faire le point sur votre démarche.',
        'faq.html': 'Consultez les réponses aux questions fréquentes sur la préparation et la plateforme CIXAM.',
      };
      const publicTitles = {
        'parcours/index.html': 'Parcours de préparation civique | CIXAM',
        'reviser/index.html': 'Réviser l’examen civique : thèmes et fiches | CIXAM',
        'entrainement/index.html': 'QCM et examen blanc civique | CIXAM',
        'contact.html': 'Contacter CIXAM | Préparation à l’examen civique',
        'faq.html': 'Questions fréquentes | CIXAM',
      };
      const publicRoutes = new Set([
        'parcours/index.html', 'reviser/index.html', 'entrainement/index.html', 'contact.html',
        'faq.html', 'mentions-legales.html', 'politique-de-confidentialite.html',
        'plan-du-site.html', 'declaration-accessibilite.html', 'gestion-des-cookies.html',
      ]);
      const privateRoute = (pageName) => !publicRoutes.has(pageName);
      const emitEntrypoint = (pageName, title) => {
        if (emittedNames.has(pageName)) {
          this.error(`Duplicate or reserved page route: ${pageName}`);
        }
        emittedNames.add(pageName);
        title = publicTitles[pageName] ?? title;
        const description = publicDescriptions[pageName]
          ?? (privateRoute(pageName)
            ? 'Espace personnel CIXAM.'
            : `${title.replace(/\s*\|\s*CIXAM$/i, '')} : découvrez les ressources et outils de préparation à l’examen civique proposés par CIXAM.`);
        const robots = privateRoute(pageName) ? 'noindex,nofollow' : 'index,follow,max-image-preview:large';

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
    <meta name="description" content="${description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" />
    <meta name="robots" content="${robots}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="CIXAM" />
    <meta property="og:title" content="${title.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" />
    <meta property="og:description" content="${description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" />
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
