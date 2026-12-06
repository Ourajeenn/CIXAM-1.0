# Cixam

Plateforme de préparation à l’examen civique et site de formation Cixam, construit avec React et Vite. Les pages HTML d’origine sont organisées par espace et conservent leurs URLs `.html`.

## Architecture

- `src/App.jsx` résout l’URL et sélectionne le modèle HTML correspondant.
- `src/components/LegacyPage.jsx` rend chaque page dans React et charge ses styles/scripts historiques.
- `src/pages/apprenant/` contient les pages publiques et l’espace apprenant.
- `src/pages/admin/` contient les pages d’administration.
- `src/pages/profile/` contient les pages de profil et de connexion.
- `src/pages/paiement/` contient le panier, la boutique et les pages de paiement.
- `src/pageAliases.js` liste les anciennes destinations sans modèle source; elles affichent une page Cixam « en préparation » au lieu d’une erreur 404.
- `public/assets/` contient les images, feuilles de style, scripts et polices statiques.
- `vite.config.js` génère un point d’entrée de production pour chaque page et chaque destination de `src/pageAliases.js`.
- `src/pages/apprenant/index.html` est la page d’accueil.

## Commandes

- `npm run dev` démarre le serveur de développement Vite.
- `npm run build` génère le site optimisé dans `dist/`.
- `npm run preview` sert la version générée pour vérification.
