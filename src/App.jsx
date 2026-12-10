import { useEffect, useState } from 'react';
import LearningPage from './components/LearningPage.jsx';
import LegacyPage from './components/LegacyPage.jsx';
import PlaceholderPage from './components/PlaceholderPage.jsx';
import ContactPage from './components/ContactPage.jsx';
import LegalPage from './components/LegalPage.jsx';
import { learningRoutePaths, placeholderPageRoutes } from './pageAliases.js';

const placeholderPageNames = new Set(placeholderPageRoutes);
const learningRoutes = new Set(learningRoutePaths);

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

function getLearningRoute() {
  const route = window.location.pathname.replace(/^\/+|\/+$/g, '');
  return learningRoutes.has(route) ? route : '';
}

export default function App() {
  const learningRoute = getLearningRoute();
  const pageName = learningRoute === 'candidat' ? 'student-dashboard.html' : getPageName();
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

  if (learningRoute && learningRoute !== 'candidat') return <LearningPage route={learningRoute} />;

  if (pageName === 'contact.html') return <ContactPage />;

  if (
    pageName === 'mentions-legales.html'
    || pageName === 'politique-de-confidentialite.html'
    || pageName === 'privacy-policy.html'
    || pageName === 'plan-du-site.html'
    || pageName === 'declaration-accessibilite.html'
    || pageName === 'gestion-des-cookies.html'
  ) {
    return <LegalPage pageName={pageName} />;
  }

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

  return (
    <LegacyPage
      key={window.location.pathname}
      template={template}
      learnerDashboard={learningRoute === 'candidat'}
      pageName={pageName}
    />
  );
}
