# Solébrise : un site construit à la demande par un LLM

Démonstration d'interface générative avec **A2UI v1.0**, **Next.js** et **Material 3**. Sur l'accueil, le visiteur écrit sa demande ; un LLM construit la page qui y répond (`/demande?q=…`) avec les composants du site. Un assistant conversationnel utilise les mêmes composants sur `/chat`.

> **Solébrise n'existe pas.** Ce fournisseur d'énergie, ses chiffres et ses offres sont inventés pour la démonstration.

## Démarrer

Il faut Node 20.9 ou plus récent et une clé [OpenRouter](https://openrouter.ai/settings/keys). Des modèles gratuits suffisent.

```bash
npm install
cp .env.example .env.local   # puis renseigner OPENROUTER_API_KEY
npm run dev                  # http://localhost:3000
```

Sans clé, l'accueil et l'écran de bienvenue du chat s'affichent quand même. Les demandes renvoient un message d'erreur clair.

## Comment ça marche

1. Le navigateur envoie la demande et la liste des catalogues A2UI qu'il sait afficher.
2. `@a2ui/agent` décrit le catalogue au modèle. Le serveur y ajoute les données de l'entreprise, puis appelle OpenRouter.
3. La réponse est vérifiée avec le catalogue. Si elle est invalide, le modèle la corrige une fois ; ensuite, seul le texte est gardé.
4. Le navigateur affiche la réponse avec `@a2ui/react` et les composants du site. Chaque bouton envoie une nouvelle demande.

Le modèle ne renvoie jamais de code : il choisit des composants dans une liste fermée, et leurs propriétés sont validées.

## Composants du catalogue

| Composant | Rôle |
|---|---|
| `Column`, `Row` | Pile verticale et grille |
| `Text` | Titres, introduction, texte courant, légende |
| `Card`, `Tag` | Carte cliquable et étiquette |
| `KeyFigure` | Chiffre clé |
| `Button`, `Link` | Nouvelle demande et lien externe |
| `Tabs` | Onglets, utilisables au clavier |
| `Message` | Information, succès, avertissement ou erreur |
| `HeroBanner`, `HeroSplit` | Bannière d'ouverture, avec ou sans chiffre clé |

## Design system

Le site suit [Material 3](https://m3.material.io), avec un CSS écrit pour ce projet.

- **Couleurs** : `npm run tokens` génère `src/styles/tokens.css` à partir des teintes définies dans `scripts/build-tokens.mjs` (Node 22.15 ou plus récent). Changez ces teintes pour changer de marque.
- **Schémas** : `data-scheme="signature"`, `"highlight"` ou `"accent"` change toutes les couleurs d'un bloc.
- **Surfaces** : `data-surface="container"` et ses variantes donnent du relief sans ombre.
- **Clair et sombre** : chaque couleur a ses deux valeurs. Un test vérifie le contraste WCAG AA des textes dans chaque schéma, en clair et en sombre.

Les classes `m3-` sont les composants Material et leurs compléments, les classes `app-` la mise en page du site.

## Où regarder

- `src/lib/agent/run-turn.ts` : un échange complet avec le modèle, à lire en premier
- `src/lib/agent/` : négociation A2UI (`a2ui.ts`) et prompts (`prompt.ts`)
- `src/lib/catalog/` : les composants décrits au modèle (Zod), partagés entre serveur et navigateur
- `src/components/a2ui/` : leur rendu React, un fichier par composant
- `src/lib/data/company-data.ts` : les données de l'entreprise, seule source du modèle
- `src/styles/` : tokens, fondations, composants et mise en page

## Scripts

`npm test` · `npm run test:coverage` · `npm run typecheck` · `npm run build` · `npm run tokens`

## Limites

- La limite de 8 requêtes par minute et par IP est gardée en mémoire : suffisant en local, pas en production.
- Les modèles gratuits ont un quota et répondent parfois lentement.

## Licences tierces

Voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
# a2ui-solebrise-assistant
# a2ui-solebrise-assistant
# a2ui-solebrise-assistant
