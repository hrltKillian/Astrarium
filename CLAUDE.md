# Astrarium — règles du projet

Tower defense roguelite (navigateur desktop, puis Electron/Steam). Conception complète : `docs/GDD.md`. Conventions détaillées : `docs/conventions.md`.

## Priorité absolue : KISS, DRY, SRP

- **KISS** : solution la plus simple pour le besoin actuel ; pas d'abstraction anticipée ; données plutôt que classes ; composition plutôt qu'héritage.
- **DRY** : une seule source de vérité. Tours et ennemis = archétype de base + données + effets/traits partagés (GDD §4.4 et §4.8). Ajouter une tour ou un ennemi ne doit toucher que son fichier de contenu, sa recette visuelle et ses clés i18n.
- **SRP** : un module, une responsabilité. Respecter les couches (`core/sim/run/meta/content` sont pures et déterministes).

## Commandes

- `npm run dev` : serveur de développement
- `npm run check` : équivalent local du job CI `check` (typecheck, lint, jscpd, tests, build)
- `npm run test:watch` : tests en continu
- `npm run format` : formatage Prettier
- `npm run sim -- --nights 10` : joue des Nuits entières en headless avec le pilote automatique
- `npm run smoke:electron` : build puis vérification que le jeu démarre dans Electron
- `npm run deploy:itch` : build et envoi manuel sur itch.io (`ITCH_TARGET=<user>/astrarium`, butler connecté en local)

## Règles de travail

- Code en anglais, documentation et échanges en français.
- Aucun texte affiché codé en dur : passer par l'i18n.
- Dans les couches pures : pas de `Math.random`, `Date.now`, trigonométrie native, DOM ni Pixi (l'ESLint l'impose).
- Tout passe par une branche + PR vers `main` ; le job CI s'appelle exactement `check` (exigé par la ruleset). Ne jamais pousser directement sur `main`.
- Ne jamais committer de secret (clés itch, Steam…).
