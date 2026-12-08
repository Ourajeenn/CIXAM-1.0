export const civicsThemes = [
  {
    slug: 'principes',
    anchor: 'principes',
    label: 'Principes et valeurs de la République',
    summary: 'Liberté, égalité, fraternité, laïcité et symboles de la République.',
  },
  {
    slug: 'institutions',
    anchor: 'institutions',
    label: 'Système institutionnel et politique',
    summary: 'Les institutions françaises, leurs rôles et le fonctionnement démocratique.',
  },
  {
    slug: 'droits-devoirs',
    anchor: 'droits-devoirs',
    label: 'Droits et devoirs',
    summary: 'Les libertés, les droits fondamentaux et les responsabilités de chacun.',
  },
  {
    slug: 'histoire-geographie',
    anchor: 'histoire-geographie',
    label: 'Histoire, géographie et culture',
    summary: 'Quelques repères historiques, géographiques et culturels de la France.',
  },
  {
    slug: 'vie-societe',
    anchor: 'vie-societe',
    label: 'Vivre dans la société française',
    summary: 'La vie quotidienne, l’école, le travail et les services publics.',
  },
];

export const civicQuestions = [
  {
    id: 'republique-devise',
    theme: 'principes',
    prompt: 'Quelle est la devise de la République française ?',
    choices: ['Liberté, égalité, fraternité', 'Ordre, travail, progrès', 'Paix, justice, solidarité'],
    answer: 0,
    explanation: 'La devise de la République française est « Liberté, Égalité, Fraternité ». ',
  },
  {
    id: 'laicite',
    theme: 'principes',
    prompt: 'Que garantit le principe de laïcité ?',
    choices: [
      'La liberté de conscience et la neutralité de l’État',
      'L’obligation de pratiquer une religion',
      'La préférence de l’État pour une religion',
    ],
    answer: 0,
    explanation: 'La laïcité protège la liberté de conscience et impose la neutralité de l’État.',
  },
  {
    id: 'vote-lois',
    theme: 'institutions',
    prompt: 'Quelle institution vote les lois en France ?',
    choices: ['Le Parlement', 'Le Conseil municipal', 'La préfecture'],
    answer: 0,
    explanation: 'Le Parlement, composé de l’Assemblée nationale et du Sénat, vote les lois.',
  },
  {
    id: 'gouvernement-premier-ministre',
    theme: 'institutions',
    prompt: 'Qui dirige l’action du Gouvernement ?',
    choices: ['Le Premier ministre', 'Le maire de Paris', 'Le président du Sénat'],
    answer: 0,
    explanation: 'Le Premier ministre dirige l’action du Gouvernement.',
  },
  {
    id: 'egalite-loi',
    theme: 'droits-devoirs',
    prompt: 'Quel principe s’applique aux personnes devant la loi ?',
    choices: ['L’égalité', 'La priorité selon le métier', 'La priorité selon le lieu de naissance'],
    answer: 0,
    explanation: 'La loi garantit l’égalité des personnes et interdit les discriminations.',
  },
  {
    id: 'liberte-expression',
    theme: 'droits-devoirs',
    prompt: 'La liberté d’expression permet-elle de tout dire sans limite ?',
    choices: [
      'Non, elle s’exerce dans le respect de la loi et des droits d’autrui',
      'Oui, dans toutes les situations',
      'Non, elle est réservée aux élus',
    ],
    answer: 0,
    explanation: 'La liberté d’expression est un droit fondamental, encadré par la loi.',
  },
  {
    id: 'fete-nationale',
    theme: 'histoire-geographie',
    prompt: 'À quelle date la fête nationale française est-elle célébrée ?',
    choices: ['Le 14 juillet', 'Le 1er mai', 'Le 11 novembre'],
    answer: 0,
    explanation: 'La fête nationale française est célébrée le 14 juillet.',
  },
  {
    id: 'hymne-national',
    theme: 'histoire-geographie',
    prompt: 'Quel est l’hymne national français ?',
    choices: ['La Marseillaise', 'Le Chant du départ', 'Le Temps des cerises'],
    answer: 0,
    explanation: 'La Marseillaise est l’hymne national de la France.',
  },
  {
    id: 'langue-republique',
    theme: 'vie-societe',
    prompt: 'Quelle est la langue de la République française ?',
    choices: ['Le français', 'Le latin', 'L’anglais'],
    answer: 0,
    explanation: 'La Constitution précise que la langue de la République est le français.',
  },
  {
    id: 'ecole-obligatoire',
    theme: 'vie-societe',
    prompt: 'À partir de quel âge l’instruction est-elle obligatoire en France ?',
    choices: ['3 ans', '6 ans', '10 ans'],
    answer: 0,
    explanation: 'L’instruction est obligatoire pour les enfants de 3 à 16 ans.',
  },
];

export const parcoursOptions = [
  {
    slug: 'carte-sejour-pluriannuelle',
    label: 'Carte de séjour pluriannuelle',
    description: 'Réviser les connaissances civiques utiles à votre démarche de carte de séjour pluriannuelle.',
  },
  {
    slug: 'carte-resident',
    label: 'Carte de résident',
    description: 'Organiser vos révisions en vue d’une demande de carte de résident.',
  },
  {
    slug: 'naturalisation',
    label: 'Naturalisation',
    description: 'Préparer les connaissances civiques liées à une demande de naturalisation.',
  },
];

export function getThemeBySlug(slug) {
  return civicsThemes.find((theme) => theme.slug === slug);
}

export function getQuestionById(id) {
  return civicQuestions.find((question) => question.id === id);
}
