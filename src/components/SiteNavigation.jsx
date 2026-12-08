export default function SiteNavigation() {
  return (
    <nav className="tp-main-menu-content cixam-site-navigation" aria-label="Navigation principale">
      <ul>
        <li><a href="/">Accueil</a></li>
        <li><a href="/parcours">Parcours</a></li>
        <li><a href="/reviser">Réviser</a></li>
        <li><a href="/entrainement">S’entraîner</a></li>
        <li><a className="cixam-contact-nav-link" href="/contact.html">Contact</a></li>
      </ul>
    </nav>
  );
}
