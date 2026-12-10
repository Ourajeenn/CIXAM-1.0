# CIXAM

Plateforme de préparation à l’examen civique et site de formation, construits avec React et Vite. Les anciennes pages HTML sont intégrées à React et conservent leurs adresses `.html`.

## Démarrer le projet

- `npm run dev` lance le serveur de développement Vite.
- `npm run build` génère le site optimisé dans `dist/`.
- `npm run preview` sert le build localement pour vérifier le rendu de production.
- `npm test` exécute les tests du domaine et des adaptateurs avec le runner Node.js.

## Pages principales

- `/` : accueil CIXAM.
- `/parcours`, `/reviser`, `/entrainement` : parcours et outils de préparation.
- `/contact.html` : demande de rendez-vous avec choix du sujet, de la date, de l’horaire et des préférences de rappel.
- `/candidat` : tableau de bord apprenant.
- `/candidat/student-profile.html` : profil apprenant.
- `/admin/instructor-dashboard.html` : tableau de bord administrateur.

Le bouton **Contact** est présent dans la navigation du site et ouvre `/contact.html`. Le formulaire prépare un e-mail à envoyer à CIXAM ; il n’enregistre pas de réservation automatiquement. Un créneau est confirmé par l’équipe après réception de la demande.

## Organisation du code

- `src/App.jsx` résout l’URL et sélectionne la page React ou le modèle HTML correspondant.
- `src/components/LegacyPage.jsx` adapte et rend les pages historiques dans React, y compris leurs liens et chemins d’images.
- `src/components/ContactPage.jsx` contient la page de prise de rendez-vous adaptée à CIXAM.
- `src/components/SiteNavigation.jsx` définit la navigation commune.
- `src/pages/apprenant/` contient les pages publiques et l’espace apprenant.
- `src/pages/admin/` contient les pages d’administration.
- `src/pages/profile/` contient les pages de profil et de connexion.
- `src/pages/paiement/` contient le panier, la boutique et les pages de paiement.
- `src/pageAliases.js` liste les anciennes destinations sans modèle source.
- `public/assets/` contient les images, feuilles de style, scripts et polices statiques.
- `vite.config.js` génère les points d’entrée de production, y compris les routes imbriquées sous `/candidat/` et `/admin/`.

## Notes de production

Les chemins d’images des anciennes pages sont convertis en chemins `/assets/...` pour rester valides depuis les URL imbriquées. Le build publie aussi les variantes de profil dans les dossiers `candidat/` et `admin/` afin que l’accès direct aux pages fonctionne sur un hébergement statique.

## Sécurité

- `public/_headers` définit les en-têtes de sécurité utilisés par Netlify, dont la Content Security Policy. Si le site est déployé ailleurs, configurez les mêmes en-têtes auprès de cet hébergeur.
- Les pages historiques ne peuvent charger que leurs scripts depuis `/assets/`. Les gestionnaires d’événements intégrés au HTML et les protocoles dangereux dans les liens sont retirés.
- Le panier, la progression et le profil sont enregistrés dans le stockage local du navigateur. Ces données ne sont ni chiffrées ni protégées contre une modification par l’utilisateur ; elles ne doivent pas servir à l’authentification, à l’autorisation ou au stockage de données confidentielles. Les tableaux de bord de démonstration ne constituent pas une zone d’administration sécurisée.
- Aucun backend ni contrôle d’accès serveur n’est configuré dans ce projet statique. Toute fonctionnalité de compte, paiement ou administration réelle devra être vérifiée et autorisée côté serveur.

## Architecture

La [documentation d’architecture](docs/architecture.md) décrit les principes de Clean Architecture adaptés au projet, distingue les mécanismes existants des évolutions nécessitant un backend, et couvre le routage, l’injection de dépendances, la sécurité, les données et le débogage.
