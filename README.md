# Astrarium

> _Break the seals. Hold the sky._

Tower defense roguelite pour navigateur desktop. Astromancien, tu brises les sceaux des étoiles-reliquaires pour retourner la puissance des dieux déchus contre les Creux, des créatures d'encre qui dévorent le ciel.

- Conception du jeu : [`docs/GDD.md`](docs/GDD.md)
- Conventions de code : [`docs/conventions.md`](docs/conventions.md)
- Page itch.io de la démo et marche à suivre pour la publier : [`docs/itch-page.md`](docs/itch-page.md)

## Démarrer

Prérequis : Node.js (version dans `.nvmrc`).

```bash
npm install
npm run dev
```

## Scripts

| Script                   | Rôle                                                       |
| ------------------------ | ---------------------------------------------------------- |
| `npm run dev`            | Serveur de développement Vite                              |
| `npm run check`          | Typecheck, lint, duplication, tests et build (comme la CI) |
| `npm run test:watch`     | Tests Vitest en continu                                    |
| `npm run format`         | Formatage Prettier                                         |
| `npm run sim`            | Nuits jouées en headless par le pilote automatique         |
| `npm run smoke:electron` | Build puis vérification du démarrage dans Electron         |
| `npm run deploy:itch`    | Build et envoi manuel sur itch.io via butler               |

## Licence

© 2026 Killian Herlant. **Tous droits réservés / All rights reserved.** Ce dépôt est visible publiquement pendant le développement, mais aucune licence n'est accordée : voir [`LICENSE`](LICENSE).
