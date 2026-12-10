import { useEffect } from 'react';
import SiteFooter from './SiteFooter.jsx';
import SiteNavigation from './SiteNavigation.jsx';

const siteMapGroups = [
  {
    title: 'Découvrir CIXAM',
    links: [
      { href: '/', label: 'Accueil' },
      { href: '/parcours', label: 'Parcours' },
      { href: '/reviser', label: 'Réviser' },
      { href: '/entrainement', label: 'S’entraîner' },
      { href: '/contact.html', label: 'Contact' },
    ],
  },
  {
    title: 'Espace apprenant',
    links: [
      { href: '/candidat', label: 'Tableau de bord apprenant' },
      { href: '/candidat/student-profile.html', label: 'Profil apprenant' },
      { href: '/cart.html', label: 'Panier' },
    ],
  },
  {
    title: 'Informations',
    links: [
      { href: '/mentions-legales.html', label: 'Mentions légales' },
      { href: '/politique-de-confidentialite.html', label: 'Politique de confidentialité' },
      { href: '/plan-du-site.html', label: 'Plan du site' },
      { href: '/declaration-accessibilite.html', label: 'Déclaration d’accessibilité' },
      { href: '/gestion-des-cookies.html', label: 'Gestion des cookies' },
    ],
  },
];

const legalPages = {
  'mentions-legales.html': {
    title: 'Mentions légales',
    introduction: 'Informations relatives à l’éditeur et à l’hébergement du site CIXAM.',
    requiresCompletion: true,
    sections: [
      {
        title: 'Éditeur du site',
        paragraphs: [
          'Nom ou raison sociale : À compléter par l’éditeur.',
          'Forme juridique et capital social : À compléter si applicable.',
          'Adresse du siège social : À compléter.',
          'SIREN / SIRET et registre d’immatriculation : À compléter si applicable.',
          'Adresse de contact connue : cixam@outlook.fr (à confirmer comme contact officiel de l’éditeur).',
        ],
      },
      {
        title: 'Direction de la publication',
        paragraphs: ['Nom du directeur ou de la directrice de publication : À compléter avant publication.'],
      },
      {
        title: 'Hébergement',
        paragraphs: [
          'Nom, raison sociale, adresse et moyen de contact de l’hébergeur : À compléter par l’éditeur.',
        ],
      },
      {
        title: 'Propriété intellectuelle',
        paragraphs: [
          'Les titulaires des droits et les licences applicables aux textes, marques, visuels et autres éléments du site doivent être précisés par l’éditeur avant publication.',
        ],
      },
    ],
  },
  'politique-de-confidentialite.html': {
    title: 'Politique de confidentialité',
    introduction: 'Cette page décrit les données manipulées par la version actuelle du site et les informations restant à confirmer par CIXAM.',
    requiresCompletion: true,
    sections: [
      {
        title: 'Fonctionnement actuel du site',
        paragraphs: [
          'Le site est actuellement statique et ne transmet pas les données du panier, du profil ou de la progression à un serveur CIXAM.',
          'Le navigateur peut conserver localement le panier, les informations de profil (dont la photo choisie) et la progression d’apprentissage. Ces données restent modifiables et supprimables depuis le navigateur utilisé.',
          'Le formulaire de contact prépare un courriel dans l’application de messagerie de votre choix. Il n’envoie ni ne réserve automatiquement une demande. Les informations ne sont transmises à CIXAM que si vous choisissez d’envoyer ce courriel.',
        ],
      },
      {
        title: 'Responsable et finalités',
        paragraphs: [
          'Identité et coordonnées du responsable de traitement : À compléter par l’éditeur.',
          'Finalités, bases légales et catégories de données traitées après réception d’un courriel : À préciser par l’éditeur.',
        ],
      },
      {
        title: 'Destinataires et durées de conservation',
        paragraphs: [
          'Destinataires, sous-traitants, éventuels transferts hors de l’Espace économique européen et durées de conservation : À compléter après vérification des pratiques de CIXAM et de son hébergeur.',
          'Les données enregistrées dans le stockage local restent sur l’appareil jusqu’à leur suppression par l’utilisateur ou par le navigateur ; aucune durée d’effacement automatique n’est configurée dans l’application actuelle.',
        ],
      },
      {
        title: 'Vos droits',
        paragraphs: [
          'Pour toute demande relative à vos données, vous pouvez écrire à cixam@outlook.fr. L’éditeur doit confirmer ce canal, préciser les modalités d’exercice des droits et indiquer les coordonnées de l’autorité de contrôle compétente avant mise en production.',
        ],
      },
    ],
  },
  'plan-du-site.html': {
    title: 'Plan du site',
    introduction: 'Accédez aux principales rubriques de la plateforme CIXAM.',
    sections: siteMapGroups,
  },
  'declaration-accessibilite.html': {
    title: 'Déclaration d’accessibilité',
    introduction: 'État de l’accessibilité numérique du site CIXAM.',
    requiresCompletion: true,
    sections: [
      {
        title: 'État de conformité',
        paragraphs: [
          'Le niveau de conformité du site au Référentiel général d’amélioration de l’accessibilité (RGAA) n’est pas renseigné dans le projet. Un audit doit être réalisé et ses résultats publiés par l’éditeur.',
          'La présente déclaration doit être complétée avec la date de l’audit, le référentiel utilisé, le taux de conformité et les contenus non accessibles identifiés.',
        ],
      },
      {
        title: 'Signaler une difficulté',
        paragraphs: [
          'Si vous ne parvenez pas à accéder à un contenu ou à une fonctionnalité, écrivez à cixam@outlook.fr en indiquant la page concernée et le moyen de navigation utilisé. Ce contact doit être confirmé par l’éditeur avant publication.',
        ],
      },
    ],
  },
  'gestion-des-cookies.html': {
    title: 'Gestion des cookies',
    introduction: 'Informations sur les cookies et les données conservées localement par cette version du site.',
    sections: [
      {
        title: 'Cookies',
        paragraphs: [
          'Aucun outil de mesure d’audience ou de publicité ni gestionnaire de consentement aux cookies n’est configuré dans le code applicatif examiné.',
          'L’hébergeur ou un service ajouté lors du déploiement peut toutefois utiliser ses propres traceurs. L’éditeur doit vérifier la configuration de production et mettre cette page à jour avant d’activer de tels services.',
        ],
      },
      {
        title: 'Stockage local du navigateur',
        paragraphs: [
          'Le panier, le profil et la progression sont enregistrés dans le stockage local du navigateur (localStorage). Ce mécanisme n’est pas un cookie, mais conserve des données sur l’appareil. Vous pouvez les supprimer dans les réglages de données du site de votre navigateur ; cette suppression efface également les informations enregistrées localement par CIXAM.',
        ],
      },
      {
        title: 'Préférences',
        paragraphs: [
          'Cette page ne présente pas de bouton de consentement : aucun cookie optionnel n’est déclaré par l’application actuelle. Si des cookies ou traceurs soumis au consentement sont ajoutés, un dispositif de choix et de retrait devra être mis en place et décrit ici.',
        ],
      },
    ],
  },
};

function getPageContent(pageName) {
  return legalPages[pageName]
    || (pageName === 'privacy-policy.html' ? legalPages['politique-de-confidentialite.html'] : null);
}

export default function LegalPage({ pageName }) {
  const page = getPageContent(pageName);

  useEffect(() => {
    if (!page) return;
    document.title = `${page.title} | CIXAM`;
    document.documentElement.lang = 'fr';
  }, [page]);

  if (!page) return null;

  return (
    <div className="cixam-contact-page cixam-legal-page">
      <header className="cixam-contact-header">
        <div className="cixam-contact-header__inner">
          <a className="cixam-contact-brand" href="/" aria-label="CIXAM, accueil">
            <img src="/assets/img/logo/cixam-logo-yellow-bulb.png" alt="CIXAM" />
          </a>
          <SiteNavigation />
          <a className="cixam-contact-header__cta" href="/contact.html">Nous contacter</a>
        </div>
      </header>

      <main className="cixam-legal-main">
        <div className="cixam-contact-intro">
          <span>INFORMATIONS CIXAM</span>
          <h1>{page.title}</h1>
          <p>{page.introduction}</p>
        </div>

        {page.requiresCompletion && (
          <aside className="cixam-legal-notice" role="note">
            Cette page contient des informations à compléter ou à vérifier par l’éditeur avant sa publication définitive.
          </aside>
        )}

        <div className="cixam-legal-sections">
          {page.sections.map((section) => (
            <section className="cixam-legal-section" key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.links && (
                <ul>
                  {section.links.map(({ href, label }) => (
                    <li key={href}><a href={href}>{label}</a></li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
