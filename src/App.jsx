import { useEffect, useState } from 'react';
import LegacyPage from './components/LegacyPage.jsx';
import PlaceholderPage from './components/PlaceholderPage.jsx';
import { placeholderPageRoutes } from './pageAliases.js';

const placeholderPageNames = new Set(placeholderPageRoutes);

const pageTemplates = import.meta.glob('./pages/**/*.html', {
  query: '?raw',
  import: 'default',
});
const templatesByFileName = new Map(
  Object.entries(pageTemplates).map(([path, loadTemplate]) => [
    path.split('/').pop(),
    loadTemplate,
  ]),
);

function getPageName() {
  const lastPathPart = decodeURIComponent(window.location.pathname.split('/').pop() || '');
  return lastPathPart || 'index.html';
}

export default function App() {
  const pageName = getPageName();
  const loadTemplate = templatesByFileName.get(pageName);
  const [template, setTemplate] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!loadTemplate) return;

    loadTemplate()
      .then(setTemplate)
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : String(error));
      });
  }, [loadTemplate]);

  if (loadError) {
    return <main className="cixam-not-found" role="alert">Impossible de charger cette page : {loadError}</main>;
  }

  if (!loadTemplate) {
    if (placeholderPageNames.has(pageName)) {
      return <PlaceholderPage pageName={pageName} />;
    }

    return (
      <main className="cixam-not-found">
        <h1>Page introuvable</h1>
        <a href="/">Retour à l’accueil</a>
      </main>
    );
  }

  if (!template) return <main className="cixam-not-found" aria-live="polite">Chargement…</main>;

  return <LegacyPage key={window.location.pathname} template={template} />;
}
