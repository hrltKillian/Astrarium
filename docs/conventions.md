# Conventions de code — Astrarium

Ces règles priment sur toute autre considération technique (GDD §14.0). Une PR qui les enfreint est refusée.

## 1. KISS, DRY, SRP

### KISS — rester simple

- Écrire la solution la plus simple qui répond au besoin **actuel**. Pas d'abstraction, de paramètre ni d'option « pour plus tard ».
- Préférer les **données** aux classes, la **composition** à l'héritage (jamais plus d'un niveau d'héritage).
- Introduire chaque système par étapes : une phase de pipeline ou un type de hook n'apparaît que lorsqu'un contenu réel en a besoin.
- Pas de dépendance npm si quelques lignes suffisent.

### DRY — une seule source de vérité

- Chaque règle de jeu, valeur d'équilibrage, couleur, clé de texte et comportement existe **à un seul endroit**.
- Tours et ennemis = **archétype + données + effets/traits partagés** (GDD §4.4, §4.8). Jamais de code propre à une tour ou à un ennemi.
- Les couleurs viennent de `src/core/tokens.ts` (Pixi les lit directement, le CSS les reçoit en variables `--palette-*`, `--school-*`, `--rarity-*`).
- Une abstraction est créée **dès le deuxième usage réel**, jamais par anticipation.

### SRP — une responsabilité par module

- Un fichier, une fonction : une seule raison de changer.
- Exemples : `targeting` choisit des cibles et ne touche pas aux dégâts ; une recette visuelle dessine et ignore les statistiques ; un écran Preact affiche et envoie des commandes, sans règle de jeu.

## 2. Garde-fous automatiques (job CI `check`)

| Outil                  | Règle                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint                 | `max-lines` 300 par fichier, `max-lines-per-function` 50, `complexity` 10, `max-depth` 3, `max-params` 3 (au-delà : un objet)          |
| ESLint (couches pures) | `core`, `sim`, `run`, `meta`, `content` n'importent ni Pixi, ni Preact, ni `app/render/ui/audio/platform/input`, ni les globals du DOM |
| ESLint (déterminisme)  | Interdits dans les couches pures : `Math.random`, `Date.now`, `performance`, trigonométrie et `exp/log/pow` natifs                     |
| jscpd                  | Échec au-delà de 1 % de duplication (blocs de 50 tokens et plus, tests exclus)                                                         |
| Prettier               | Formatage vérifié                                                                                                                      |
| TypeScript             | `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`                                                                           |
| Vitest                 | Tous les tests doivent passer                                                                                                          |

## 3. Couches

| Couche                                  | Rôle                                                 | Pure ? |
| --------------------------------------- | ---------------------------------------------------- | ------ |
| `core/`                                 | RNG, maths, jetons de design, utilitaires génériques | Oui    |
| `sim/`                                  | Simulation de combat déterministe                    | Oui    |
| `run/`, `meta/`                         | Structure de run, progression méta                   | Oui    |
| `content/`                              | Définitions de contenu (données typées)              | Oui    |
| `render/`                               | Rendu Pixi, recettes visuelles                       | Non    |
| `ui/`                                   | Interface Preact                                     | Non    |
| `audio/`, `input/`, `platform/`, `app/` | Services navigateur et câblage                       | Non    |

Le rendu, l'audio et l'interface **lisent** l'état de la simulation et lui envoient des **commandes** ; ils ne la modifient jamais directement.

## 4. Nommage et langue

- Code (identifiants, noms de fichiers) en **anglais** ; documentation en **français**.
- Fichiers en `camelCase.ts`, composants Preact en `PascalCase.tsx`, styles en `*.module.css`.
- Aucun texte affiché au joueur codé en dur : tout passe par `t('clé')` (i18n). Seuls les outils de développement (`src/dev/`) en sont exemptés.
- Identifiants de contenu en `snake_case` stables (`ember_lantern`), jamais réutilisés.

## 5. Git

- Branches : `feat/…`, `fix/…`, `chore/…`, `docs/…`, `refactor/…`.
- Commits au format **Conventional Commits** (`feat: add shooter archetype`).
- Une PR par étape cohérente ; merge en **squash** ; le job `check` doit être vert.
- Aucun secret dans le dépôt.
