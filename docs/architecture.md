# Architecture CIXAM — principes de Clean Architecture

## Contexte et portée

CIXAM est actuellement un site React 19/Vite construit pour un déploiement statique. La Clean Architecture sert ici de guide pour séparer les règles métier de l’interface et des mécanismes de stockage ; elle ne signifie pas qu’il faut ajouter des couches ou des dépendances sans besoin.

Cette documentation distingue :

- **l’existant**, observé dans le dépôt ;
- **la cible**, à appliquer progressivement si les fonctionnalités évoluent.

## État actuel

- `src/main.jsx` démarre React et charge les feuilles de style.
- `src/App.jsx` choisit une page en fonction du chemin courant. Les pages HTML historiques sont chargées depuis `src/pages/` et rendues par `LegacyPage`.
- Les règles de panier, profil et progression sont dans `src/domain/`. Les cas d’utilisation sont assemblés dans `src/application/createCixamServices.js`, sans dépendance au navigateur.
- `src/adapters/storage/createJsonLocalStorageRepository.js` implémente la persistance JSON ; `src/composition/` fournit les implémentations navigateur et les injecte via un contexte React.
- Les modules `src/lib/` ne font plus les accès au stockage : ils relient les services injectés à l’état React.
- La page Contact valide principalement la présence d’une date et d’un horaire, puis prépare un lien `mailto:`. Elle ne transmet ni ne réserve de rendez-vous automatiquement.
- Aucune API HTTP, base de données, authentification serveur ou configuration par variables d’environnement n’est présente.
- `public/_headers` définit des en-têtes de sécurité pour les hébergeurs qui prennent en charge ce format. Les stockages navigateur et les écrans d’administration de démonstration ne sont pas une frontière de sécurité.

## Règle de dépendance

Les dépendances doivent pointer vers les règles métier, jamais l’inverse :

```text
Interface React / routes
          ↓
Cas d’utilisation (application)
          ↓
Modèles et règles métier (domaine)
          ↑
Ports définis par l’application
          ↑
Adaptateurs : stockage navigateur, API HTTP, base de données
```

Le domaine ne connaît ni React, ni `window`, ni HTTP, ni SQL. Les cas d’utilisation dépendent d’interfaces (ports) et les adaptateurs fournissent leurs implémentations. Pour les données distantes, la base de données est normalement accessible depuis le backend, pas directement depuis le navigateur.

## Organisation cible, à adopter au besoin

Pour une fonctionnalité métier nouvelle ou substantielle, une organisation possible est :

```text
src/
  domain/             # Entités, règles et erreurs métier sans dépendance UI
  application/        # Cas d’utilisation et ports (interfaces)
  adapters/
    http/              # Client HTTP et adaptateurs d’API
    storage/           # Adaptateurs localStorage ou IndexedDB
  composition/         # Assemblage des cas d’utilisation et adaptateurs
  components/          # Composants et pages React
  routes/              # Résolution des URL et correspondance page-route
```

Ne pas déplacer tout le code existant uniquement pour correspondre à cette arborescence. Les pages héritées peuvent rester isolées derrière `LegacyPage` pendant leur migration.

## Injection de dépendances

Le point de composition est l’entrée de l’application (`src/main.jsx`). `createBrowserStorageServices` crée les dépôts navigateur et les injecte aux cas d’utilisation ; `CixamServicesProvider` les fournit aux composants React.

- Les composants consomment les services via `useCixamServices` et les hooks de `src/lib/` ; ils ne construisent pas de dépôts.
- Les cas d’utilisation reçoivent des dépôts par paramètre explicite.
- Les tests injectent des dépôts mémoire et l’adaptateur de stockage reçoit explicitement son port `storage` et sa cible d’événements.
- Éviter un conteneur DI global ou une bibliothèque de DI tant que quelques dépendances explicites suffisent.

## Routage

**Aujourd’hui :** `src/App.jsx` lit `window.location.pathname`, utilise `src/pageAliases.js` et un `import.meta.glob` des modèles HTML. Vite génère les points d’entrée de production via `vite.config.js`. Les chemins historiques font partie du comportement à préserver.

**Cible :** conserver une table de routes explicite et centralisée ; faire correspondre chaque route à une page/composant et, si nécessaire, à un cas d’utilisation. Ne pas mettre les règles métier dans la résolution d’URL. Toute migration vers un routeur dédié doit préserver les URL historiques, les accès directs et les entrées statiques, et être décidée séparément.

## Gestion HTTP

Il n’existe pas actuellement de client HTTP dans l’application.

Si une API est introduite :

- placer l’accès réseau dans un adaptateur, derrière un port d’application ;
- centraliser la base URL, les en-têtes communs, le délai d’attente, la sérialisation et la traduction des réponses non réussies en erreurs explicites ;
- typer/valider les réponses reçues : une réponse réseau reste une entrée non fiable ;
- ne pas faire croire à un succès lorsqu’une requête échoue et ne pas journaliser de données personnelles ;
- garder les secrets et les accès à la base côté serveur. Les valeurs `VITE_*` intégrées au bundle sont publiques.

Le formulaire Contact conserve aujourd’hui son comportement `mailto:`. Une réservation effective nécessiterait un endpoint serveur et une confirmation vérifiable côté serveur.

## Sécurité et validation

- Les données de `localStorage` sont modifiables par l’utilisateur et accessibles au JavaScript de la page : ne pas y stocker de secrets, jetons de session, données sensibles ou décisions d’autorisation.
- Toute fonctionnalité réelle de compte, paiement ou administration doit être authentifiée et autorisée par le backend à chaque opération. Masquer un écran dans React ne constitue pas un contrôle d’accès.
- Valider les entrées côté interface pour l’ergonomie, puis refaire les contrôles côté serveur avant toute action métier ou persistance. Contrôler aussi les données chargées depuis le réseau ou le stockage local.
- Échapper/assainir les contenus selon leur contexte d’affichage ; ne pas injecter de HTML fourni par un utilisateur. Maintenir une politique CSP adaptée aux scripts/styles utilisés par les pages héritées.
- `public/_headers` s’applique uniquement si l’hébergeur reconnaît ce fichier. Reproduire et vérifier les en-têtes sur l’hébergeur cible, notamment CSP, HSTS et protections contre l’intégration en frame.
- Le paiement doit passer par un fournisseur approprié et une validation serveur des montants et états ; le panier du navigateur n’est jamais une source de vérité.

## Cache

Le dépôt ne configure pas de cache de données applicatif. Le cache actuel est celui du navigateur et de l’hébergeur pour les ressources statiques.

Pour de futures données d’API, définir une stratégie selon leur fraîcheur : durée de vie explicite pour les données de référence, invalidation après écriture et absence de cache partagé pour les réponses privées. Ne jamais utiliser un cache client comme mécanisme d’autorisation ou source de vérité. Les règles de cache HTTP des bundles et des pages doivent être configurées au déploiement.

## Configuration et dépendances externes

- Garder les URL, options de fonctionnalités et paramètres non secrets dans une configuration validée au démarrage.
- Avec Vite, toute variable préfixée par `VITE_` est exposée au client ; n’y placer aucun secret.
- Les secrets (clés privées, chaînes de connexion, identifiants) doivent être conservés dans le gestionnaire de secrets de l’environnement serveur.
- Éviter les valeurs d’environnement implicites ou des valeurs de repli qui masquent une configuration invalide en production.

## Accès aux données et base de données

Il n’y a pas de base de données dans le projet actuel. `localStorage` assure un stockage local de démonstration via l’adaptateur JSON ; les domaines valident les données lues comme celles écrites.

Si des données partagées, comptes ou transactions sont requis :

1. définir les règles métier et les cas d’utilisation indépendamment du schéma de base ;
2. définir des ports de dépôt côté application ;
3. implémenter ces ports côté serveur, dans des adaptateurs de persistance ;
4. contrôler l’authentification, l’autorisation, la validation et les transactions côté serveur ;
5. ajouter migrations, sauvegardes et tests d’intégration adaptés au moteur choisi.

Le navigateur appelle alors l’API ; il n’accède pas directement aux identifiants ni à la base de production.

## Journalisation et débogage

Aucun système de journalisation applicative dédié n’est configuré. Pour le développement, utiliser les outils navigateur et le serveur Vite. Les erreurs visibles à l’utilisateur doivent être compréhensibles, sans exposer de détails internes.

Si le backend est ajouté, structurer les journaux côté serveur avec niveau, horodatage et identifiant de corrélation. Exclure mots de passe, jetons, données personnelles et contenu de formulaire. Centraliser les erreurs inattendues sans les avaler ; les réponses HTTP doivent présenter un message sûr et un identifiant permettant le diagnostic.

Pour déboguer une fonctionnalité, suivre le flux : route → composant → cas d’utilisation → port → adaptateur, puis inspecter l’erreur au niveau où elle survient. Injecter des doubles de ports dans les tests des cas d’utilisation et réserver les tests d’intégration aux adaptateurs réels.

## Évolution recommandée

1. Préserver les URL historiques et extraire progressivement la résolution des routes si le routage évolue.
2. Garder les nouvelles règles métier dans le domaine et leurs opérations dans les cas d’utilisation, sans ajouter de couches aux simples affichages.
3. Si une persistance partagée ou une réservation réelle devient nécessaire, concevoir séparément une API et un backend sécurisés avant d’ajouter une base de données.
4. Ajouter des tests aux nouvelles frontières (routes, stockage, HTTP) et des tests bout en bout pour les parcours critiques.

## Références dans le dépôt

- Démarrage React : [`src/main.jsx`](../src/main.jsx)
- Routage et adaptation des pages historiques : [`src/App.jsx`](../src/App.jsx), [`src/pageAliases.js`](../src/pageAliases.js), [`src/components/LegacyPage.jsx`](../src/components/LegacyPage.jsx)
- Contact et flux `mailto:` : [`src/components/ContactPage.jsx`](../src/components/ContactPage.jsx)
- Règles métier : [`src/domain/cart.js`](../src/domain/cart.js), [`src/domain/profile.js`](../src/domain/profile.js), [`src/domain/learnerProgress.js`](../src/domain/learnerProgress.js)
- Cas d’utilisation : [`src/application/createCixamServices.js`](../src/application/createCixamServices.js)
- Adaptateur de persistance et assemblage : [`src/adapters/storage/createJsonLocalStorageRepository.js`](../src/adapters/storage/createJsonLocalStorageRepository.js), [`src/composition/createCixamServices.js`](../src/composition/createCixamServices.js), [`src/composition/CixamServicesContext.jsx`](../src/composition/CixamServicesContext.jsx)
- En-têtes déployés sur les hébergeurs compatibles : [`public/_headers`](../public/_headers)
- Entrées de pages statiques : [`vite.config.js`](../vite.config.js)
