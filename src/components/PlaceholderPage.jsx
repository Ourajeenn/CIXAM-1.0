import { useEffect } from 'react';
import { getPlaceholderPageTitle } from '../pageAliases.js';
import SiteFooter from './SiteFooter.jsx';

export default function PlaceholderPage({ pageName }) {
  const title = getPlaceholderPageTitle(pageName);

  useEffect(() => {
    document.title = `${title} | Cixam`;
  }, [title]);

  return (
    <>
      <main className="cixam-not-found cixam-placeholder">
        <a className="cixam-placeholder-logo" href="/" aria-label="Cixam — accueil">
          <img src="/assets/img/logo/cixam-logo-yellow-bulb.png" alt="Cixam" />
        </a>
        <p>Cette page est en cours de préparation.</p>
        <h1>{title}</h1>
        <a className="cixam-placeholder-home" href="/">Retour à l’accueil</a>
      </main>
      <SiteFooter />
    </>
  );
}
