const footerLinks = [
  { href: '/', label: 'Accueil' },
  { href: '/parcours', label: 'Parcours' },
  { href: '/reviser', label: 'Réviser' },
  { href: '/entrainement', label: 'S’entraîner' },
];

const preparationLinks = [
  { href: '/entrainement?test=true', label: 'Test de niveau gratuit' },
  { href: '/entrainement?mode=exam', label: 'Examen blanc' },
  { href: '/candidat#erreurs', label: 'Mes erreurs à revoir' },
  { href: '/candidat', label: 'Espace apprenant' },
];

const legalLinks = [
  { href: '/mentions-legales.html', label: 'Mentions légales' },
  { href: '/politique-de-confidentialite.html', label: 'Politique de confidentialité' },
  { href: '/plan-du-site.html', label: 'Plan du site' },
  { href: '/declaration-accessibilite.html', label: 'Déclaration d’accessibilité' },
  { href: '/gestion-des-cookies.html', label: 'Gestion des cookies' },
];

export default function SiteFooter() {
  return (
    <footer className="cixam-site-footer">
      <div className="cixam-site-footer__main">
        <div className="cixam-site-footer__brand">
          <a href="/" aria-label="CIXAM — accueil">
            <img src="/assets/img/logo/cixam-logo-yellow-bulb.png" alt="CIXAM" />
          </a>
          <p>Votre préparation à l’examen civique, à votre rythme.</p>
        </div>
        <nav className="cixam-site-footer__navigation" aria-label="Navigation de pied de page">
          <h2>Navigation</h2>
          <ul>
            {footerLinks.map(({ href, label }) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <nav className="cixam-site-footer__preparation" aria-label="Outils de préparation">
          <h2>Préparation</h2>
          <ul>
            {preparationLinks.map(({ href, label }) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="cixam-site-footer__contact">
          <h2>Nous contacter</h2>
          <a href="mailto:cixam@outlook.fr">cixam@outlook.fr</a>
        </div>
      </div>
      <div className="cixam-site-footer__bottom">
        <span>© 2026 CIXAM. Tous droits réservés.</span>
        <a href="mailto:cixam@outlook.fr">Une question ? Écrivez-nous</a>
      </div>
      <nav className="cixam-site-footer__legal" aria-label="Informations complémentaires">
        <ul>
          {legalLinks.map(({ href, label }) => (
            <li key={href}><a href={href}>{label}</a></li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
