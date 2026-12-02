# ASTRARIUM — Plan de conception et de développement

> _« Break the seals. Hold the sky. »_
> Tower defense roguelite, desktop, avec ouverture de reliquaires (case opening).

## Contexte

Le joueur veut un tower defense desktop mêlant **roguelike**, **case opening** et une **grande variété de styles de jeu**, pour que chacun teste et trouve sa façon de jouer. La stack est HTML/CSS/TS avec Vite. Au départ, il n'y avait ni thème, ni histoire, ni nom. Ce plan fige l'ensemble du jeu (univers, systèmes, contenu, direction artistique, architecture, roadmap) **avant d'écrire la moindre ligne de code**, pour éviter les refontes. Le projet est parti d'un dossier vide.

Ce document vit dans le dépôt sous `docs/GDD.md`. C'est la référence de conception. **Version 2.1 (2026-12-01)**. Elle intègre :

- tout ce qui a été décidé ou modifié pendant les phases P0 et P0.5 ;
- le système de projectiles (§4.9) ;
- l'audit KISS/DRY/SRP ;
- les emblèmes d'école en vitrail au rang ★3 et leur animation.

L'historique des écarts par rapport à la v1 est au §19.

---

## 0. Décisions verrouillées

| Sujet                 | Décision                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom                   | **Astrarium** (le hub porte aussi ce nom)                                                                                                                                                                                                                                                                                                                                                          |
| Genre                 | Tower defense roguelite ; le case opening (reliquaires) est un moyen d'obtenir du contenu, pas le cœur du jeu                                                                                                                                                                                                                                                                                      |
| Plateforme            | Navigateur desktop (itch.io), puis app Electron pour Steam si le jeu plaît                                                                                                                                                                                                                                                                                                                         |
| Stack                 | TypeScript strict + Vite + **PixiJS v8** (monde du jeu) + **Preact** (interface DOM) + Web Audio                                                                                                                                                                                                                                                                                                   |
| Direction artistique  | **Atlas céleste vivant**, avec des **touches de vitrail** pour les moments sacrés. 100 % généré en code                                                                                                                                                                                                                                                                                            |
| Designs               | Chaque tour et chaque ennemi a une silhouette **unique**, avec une **variation** procédurale selon le niveau, la branche, le rang et une graine par instance                                                                                                                                                                                                                                       |
| Audio                 | 100 % généré en code : bruitages synthétisés et musique générative adaptative                                                                                                                                                                                                                                                                                                                      |
| Langues               | Anglais d'abord, français ensuite. Système i18n en place dès le premier jour                                                                                                                                                                                                                                                                                                                       |
| Code / docs           | Code en anglais, documentation en français                                                                                                                                                                                                                                                                                                                                                         |
| **Principes de code** | **KISS, DRY et SRP avant tout** (§14.0). Ils priment sur toute autre considération technique et sont vérifiés automatiquement en CI                                                                                                                                                                                                                                                                |
| Tours et ennemis      | On code d'abord les **archétypes de base** (7 pour les tours, 4 pour les ennemis). Chaque tour ou ennemi en dérive : archétype + données + effets ou traits partagés, sans code dédié (§4.4, §4.8)                                                                                                                                                                                                 |
| Run                   | 3 actes, environ 40 à 60 min. Carte-constellation à embranchements avec 4 twists                                                                                                                                                                                                                                                                                                                   |
| Persistance           | Un sanctuaire (carte de tower defense) par acte. Les tours restent pendant l'acte et sont retirées à l'acte suivant                                                                                                                                                                                                                                                                                |
| Placement             | Grille libre autour d'un chemin fixe                                                                                                                                                                                                                                                                                                                                                               |
| Rythme                | Temps réel, pause active (on peut agir en pause), vitesse x1/x2/x3                                                                                                                                                                                                                                                                                                                                 |
| Contrôles             | Tout à la souris (clic gauche : construire et sélectionner, clic droit : déplacer l'avatar), sorts sur raccourcis                                                                                                                                                                                                                                                                                  |
| Progression des tours | Niveaux 1 à 3, puis une branche A ou B au niveau 4, plus une **fusion** des doublons pour monter de rang (★1 à ★3)                                                                                                                                                                                                                                                                                 |
| Reliquaires           | Rituel de descellement animé. Contenu selon la rareté. Obtenus en récompense de combat, dans des nœuds Crypte, chez le marchand et sur certains ennemis pendant le combat                                                                                                                                                                                                                          |
| Méta-progression      | Déblocages de contenu et arbre de talents à bonus modestes                                                                                                                                                                                                                                                                                                                                         |
| Rejouabilité          | Cercles (difficulté cumulative), défi quotidien, mode sans fin, codex                                                                                                                                                                                                                                                                                                                              |
| Narration             | Récit révélé run après run dans le hub, avec une fin normale et une fin cachée                                                                                                                                                                                                                                                                                                                     |
| Démo itch.io          | Acte 1 complet et soigné, avec **Merid** et **Aléa**                                                                                                                                                                                                                                                                                                                                               |
| Développeur           | Temps plein ; quelques petits jeux déjà réalisés                                                                                                                                                                                                                                                                                                                                                   |
| Dépôt                 | `git@github.com:hrltKillian/Astrarium.git`. Public pendant le développement (GitHub Actions illimité), passage en privé une fois le jeu terminé                                                                                                                                                                                                                                                    |
| Licence               | **Tous droits réservés** (fichier `LICENSE` et mention dans le README)                                                                                                                                                                                                                                                                                                                             |
| CI / déploiement      | GitHub Actions : un job `check` exigé par la ruleset de `main` (active). Déploiement sur itch.io **manuel**, depuis la machine locale                                                                                                                                                                                                                                                              |
| Gestion des PR        | **Autonome** (Claude) : une branche et une PR par lot, Auto-fix (CI, conflits, commentaires) et **auto-merge en squash** dès que `check` est vert ; les branches mergées sont supprimées automatiquement                                                                                                                                                                                           |
| Projectiles           | **Pas de tête chercheuse par défaut** : ligne droite. La tête chercheuse est un **type** de projectile parmi d'autres. Visée propre à chaque type, disparition au point visé sauf stat de Persistance, projectile qui évolue avec les améliorations (§4.9)                                                                                                                                         |
| Échelle à l'écran     | Validée : scène logique 1920×1080, cases de 64 px. Une tour fait environ 1 case de large et 2 de haut ; un ennemi s'affiche à l'échelle 1× (§4.1, §11)                                                                                                                                                                                                                                             |
| Chemin des ennemis    | Une **ligne de constellation** seule (pointillés et étoile à chaque virage), sans bande, pour que l'effacement par les Creux se voie (§11)                                                                                                                                                                                                                                                         |
| Animation des tours   | Trois couches : **halo** de rang derrière, **corps** cuit une fois, **lumières animées** devant (flammes, lueur, éclair au tir). Le balancement des lanternes est reporté (§11)                                                                                                                                                                                                                    |
| Emblèmes d'école (★3) | Derrière chaque tour ★3, l'**emblème de son école en vitrail** : flamme, flocon, éclair, goutte, éclipse ou soleil levant. C'est une mandorle plus grande que le personnage, avec des verres en nuances de l'école et un contour en vitrail comme les traits de la tour. Il s'illumine à chaque tir, s'élève au plus une fois par intervalle et flotte doucement entre deux ascensions (§4.4, §11) |

---

## 1. Vision et piliers

**Pitch :** il y a des siècles, des dieux déchus ont été scellés dans les étoiles. Aujourd'hui le ciel s'éteint, et les Creux, des créatures d'encre venues d'entre les étoiles, descendent dévorer les dernières lueurs. Tu es un Astromancien. Pour défendre le ciel, tu dois briser les sceaux des étoiles-reliquaires et retourner contre les Creux la puissance des dieux qu'elles renferment. Reste à savoir ce que tu libères vraiment.

**Piliers** (chaque décision de conception est vérifiée contre eux) :

1. **Le tower defense d'abord** : lisible, tactique et satisfaisant à chaque vague.
2. **Expérimenter** : beaucoup de façons de jouer (Astromanciens, écoles, sorts, avatar, routes) et des synergies à découvrir.
3. **Le frisson du descellement** : l'ouverture d'un reliquaire ponctue la run sans l'interrompre.
4. **Beau à regarder** : un atlas céleste vivant, généré en code, avec beaucoup de « juice ».
5. **Chaque nuit raconte quelque chose** : chaque run fait avancer l'histoire et change le ciel.

---

## 2. Univers et histoire

### 2.1 Le monde

- **Les Déchus** : des dieux vaincus par l'Ordre des Astromanciens, puis fragmentés et scellés dans les étoiles. Chaque étoile est un reliquaire. Chaque Déchu correspond à une **école de magie** :
  - le Soleil Noyé (Brasier)
  - la Lune Pâle (Givre)
  - le Tonnerre Captif (Orage)
  - la Mère Écarlate (Sang)
  - Celui-qui-n'est-pas (Vide)
  - l'Aube Aveugle (Aube)
- **L'Astrarium** : une horloge astronomique colossale qui flotte au-dessus du ciel. C'était le siège de l'Ordre, et son Mécanisme maintient les sceaux. L'Ordre a disparu ; l'Astrarium réveille un nouvel Astromancien.
- **Les Creux** : des créatures d'encre qui effacent la carte du ciel et éteignent les étoiles.
- **Une run = une Nuit** : une tentative pour atteindre le Zénith en traversant 3 constellations (actes).
  - Acte 1 : **le Berger**
  - Acte 2 : **la Couronne Noyée**
  - Acte 3 : **le Zénith**
  - Acte secret : **l'Envers du Ciel**

### 2.2 Récit en couches, révélé run après run

1. **Le devoir** (premières runs) : défendre le ciel, découvrir l'Astrarium et ses habitants.
2. **Les murmures** : les fragments libérés parlent. Le codex laisse entendre que les Déchus n'étaient pas bienveillants.
3. **La vérité sur les Creux** : ce sont les anciens Astromanciens, dissous dans le noir pour garder les sceaux de l'extérieur. Ils n'éteignent pas les étoiles pour les dévorer, mais pour empêcher les dieux de se réveiller. La **Corruption** correspond à l'éveil des Déchus, ce qui explique que les Creux deviennent plus agressifs quand elle monte.
4. **Le choix** (acte secret) : la voix qui guide le joueur depuis le début, celle de l'Horlogère, est un Déchu. Deux fins : **resceller** (le joueur se sacrifie et devient un Creux) ou **libérer** (le ciel renaît, mais sous un nouveau maître).
   - Fin normale : vaincre l'acte 3.
   - Fin cachée : remplir des conditions de déblocage, par exemple gagner avec chaque Astromancien, atteindre 100 de Corruption une fois et réunir certaines entrées du codex.

### 2.3 Personnages du hub

- **L'Horlogère** : automate gardienne de l'Astrarium. Elle sert de tutoriel et gère le Mécanisme (talents). C'est le twist final.
- **Le Cartographe aveugle** : tient l'Atlas (codex, bestiaire, tables de butin). Il « voit » à travers les étoiles.
- **Le Colporteur du Vide** : marchand, présent dans le hub et pendant les runs.
- **Le Captif** : un fragment de Déchu enfermé dans une sphère au cœur de l'Astrarium. Il parle un peu plus à chaque run.
- **Les Astromanciens jouables** : ils dialoguent entre eux.
- **Système de dialogue :** chaque ligne est une donnée avec des conditions (drapeaux, statistiques, dernière cause de mort…), une priorité et une option d'usage unique. Volume visé pour la démo : environ 60 lignes.

### 2.4 Lexique (EN / FR)

| EN            | FR                 | Rôle                                               |
| ------------- | ------------------ | -------------------------------------------------- |
| Astromancer   | Astromancien(ne)   | Personnage jouable                                 |
| The Fallen    | les Déchus         | Dieux scellés, un par école                        |
| The Hollow    | les Creux          | Ennemis                                            |
| Reliquary     | Reliquaire         | « Caisse » à ouvrir                                |
| Star Core     | Cœur stellaire     | Points de vie de la run                            |
| Sanctuary     | Sanctuaire         | Carte de tower defense d'un acte                   |
| Constellation | Constellation      | Carte de nœuds d'un acte                           |
| Omen          | Présage            | Informations affichées sur un nœud                 |
| Sigil         | Sigil              | Tracé formé par le parcours, donne le Rite du boss |
| Corruption    | Corruption         | Jauge risque/récompense de la run                  |
| Glimmer       | Lueur              | Monnaie de combat (construire, améliorer)          |
| Starshards    | Éclats d'étoile    | Monnaie de run (marchand)                          |
| Stardust      | Poussière d'étoile | Monnaie méta (talents)                             |
| Grimoire      | Grimoire           | Ce que l'on possède pendant la run                 |
| Resonance     | Résonance          | Bonus selon le nombre de tours d'une même école    |
| The Mechanism | le Mécanisme       | Arbre de talents                                   |
| Atlas         | Atlas              | Codex                                              |
| Circles       | Cercles            | Niveaux de difficulté cumulatifs                   |

---

## 3. Boucles de jeu

- **Boucle méta :** hub (Astrarium) → choix de l'Astromancien et du Cercle → run → mort ou victoire → Poussière d'étoile, déblocages et nouveaux dialogues → retour au hub.
- **Boucle de run** (par acte) : sur la carte-constellation, on choisit une étoile en lisant les présages. On résout le nœud (combat sur le sanctuaire de l'acte, crypte, marchand…), on récolte les récompenses (reliquaires, Éclats), puis on choisit l'étoile suivante, jusqu'au boss.
- **Boucle de combat :** vagues en temps réel. On gagne de la Lueur, on construit, on améliore et on fusionne. On lance des sorts, on déplace l'avatar, on réagit aux Porteurs.

---

## 4. Combat (tower defense)

### 4.1 Sanctuaire

- Grille de **24 × 14 cases** de **64 px** à la résolution de référence 1920×1080. La carte laisse la place au HUD (haut, bas, droite) ; constantes partagées dans `render/layout.ts`. Un ou plusieurs chemins fixes relient une **Brèche** (point d'apparition) au **Cœur stellaire**.
- Types de cases : constructible, chemin, obstacle (encre, roche), vide.
- Chaque gabarit de sanctuaire contient des **éléments dormants** que les étoiles choisies activent (voir §5.2). Gabarits faits à la main, 3 ou 4 par acte.

### 4.2 Ressources de combat

- **Lueur** : gagnée en tuant des ennemis, en bonus de fin de vague et en appelant une vague en avance. Elle persiste pendant tout l'acte.
- **Mana** : régénération passive et gains sur les kills. Sert aux sorts.
- **Cœur stellaire** : les PV de la run (environ 30). Chaque ennemi qui s'échappe en retire 1 à 5 (davantage pour un boss). À 0, la run est perdue. Il se soigne aux Autels.

### 4.3 Déroulement d'un combat

- Combat normal : 5 à 7 vagues. Élite : 6 à 8 vagues avec un ennemi élite. Boss : un long combat en plusieurs phases.
- Entre deux vagues, un compte à rebours, que l'on peut couper (appel anticipé) contre de la Lueur bonus.
- **Pause active :** construire, améliorer, vendre, fusionner et viser un sort restent possibles pendant la pause. Les sorts lancés en pause s'appliquent à la reprise. Vitesse x1, x2 ou x3.
- Vente d'une tour : 70 % remboursés, 100 % si elle a été posée pendant la même pause ou la même vague (c'est-à-dire tant qu'aucune nouvelle vague n'a commencé depuis qu'elle a été posée).

### 4.4 Tours

- Une tour occupe 1 case. Statistiques : dégâts, cadence, portée, projectile (§4.9), statut appliqué, ciblage (Premier, Dernier, Plus fort, Plus faible, Plus proche, plus quelques modes spéciaux).
- **Portée et ciblage partent du centre de la case.** Le projectile part de la source de lumière de la tour (son _point de tir_), mais c'est purement visuel. Pour placer une tour, seule la case compte.
- **À l'écran :** environ 1 case de large et 2 de haut ; la tour déborde sur la case du dessus, et l'ordre d'affichage suit la position verticale.
- **Niveaux :** 1 → 2 → 3 en dépensant de la Lueur. Au niveau 3, on choisit la **branche A ou B**, ce qui donne le niveau 4A ou 4B : une spécialisation forte avec un changement visuel marqué.
- **Rangs ★1 à ★3** par fusion des doublons tirés des reliquaires. Le rang s'applique au **type de tour pour toute la run**. ★2 améliore les statistiques ; ★3 débloque un passif unique, l'**Éveil**. Le rang se voit sur la tour :
  - ★1 : gravure argent ;
  - ★2 : gravure or, anneau d'or et étoiles de rang plus grandes ;
  - ★3 : traits et étoiles **en vitrail**, et derrière la tour l'**emblème de son école en vitrail** (§11). L'emblème s'illumine à chaque tir et, au plus une fois toutes les quelques secondes, s'élève au-dessus de la tour puis redescend ; entre deux ascensions, il flotte très légèrement de haut en bas (ease in-out), chaque tour à son rythme. Réglages par défaut : `DEFAULT_HALO_MOTION` dans `render/towerHalo.ts`. Ses valeurs ont été réglées à l'œil dans la vue « En jeu » de la galerie : c'est la référence validée.
- **Diversité encouragée :** chaque exemplaire supplémentaire d'un même type coûte 10 % de plus (valeur réglable).

**Archétypes de tours (réutilisation, DRY).** Une tour n'est **jamais** une classe ni un fichier de logique dédié. C'est **un archétype de base, plus des données, plus des effets partagés**. Les 17 tours de la démo reposent sur 7 archétypes :

| Archétype      | Comportement (code écrit une seule fois)                                          | Paramètres (données)                                                       | Tours de la démo                                                                                                                                                                        |
| -------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tireur**     | Tire un projectile sur une cible                                                  | Dégâts, cadence, portée, vitesse, perçage, nombre de projectiles, critique | Lanterne du Pénitent, Veilleuse de Givre, Lancier de Glace (perçage), Oiseau-Tonnerre (cadence et critique), Arc des Tempêtes (portée et critique), Roue des Augures (école changeante) |
| **Chaîne**     | Frappe instantanée qui rebondit d'ennemi en ennemi                                | Nombre de rebonds, atténuation                                             | Paratonnerre Votif                                                                                                                                                                      |
| **Rayon**      | Rayon continu dont les dégâts montent                                             | Vitesse de montée, plafond                                                 | Œil du Soleil Noyé                                                                                                                                                                      |
| **Cône**       | Souffle en cône                                                                   | Angle, portée                                                              | Salamandre Couronnée                                                                                                                                                                    |
| **Impulsion**  | Onde circulaire autour de la tour                                                 | Rayon, période                                                             | Loup de Lune Pâle, Cloche Gelée, Tambour d'Orage                                                                                                                                        |
| **Artillerie** | Tir en cloche vers un point ; impact de zone, avec une zone persistante en option | Rayon d'impact, durée de la zone                                           | Faiseur de Comètes, Encensoir                                                                                                                                                           |
| **Soutien**    | N'attaque pas ; applique des modificateurs aux tours voisines                     | Rayon (ou ligne et colonne), modificateurs                                 | Miroir Boréal, Harpe des Vents, le Méridien                                                                                                                                             |

- **Effets partagés.** Une seule implémentation par effet : `damage`, `applyStatus`, `createZone`, `chain`, `knockback`, `spawn`, `modifyStats`. Ils sont réutilisés à l'identique par les tours (à l'impact), les sorts, les capacités d'avatar, les ennemis, les reliques et les réactions. Exemples : Nova de givre = effet d'Impulsion lancé à un point ; Pluie d'étoiles = plusieurs impacts d'Artillerie ; l'aura de soin du Chantre = la logique de Soutien, appliquée aux ennemis.
- **Niveaux, branches et rangs sont de la donnée :** surcharges de statistiques et effets ajoutés. Exemple : Lancier de Glace, branche B, = l'effet « projectile qui se divise », que l'archétype Tireur sait déjà gérer.
  - **Mise en œuvre (P2)** :
    - `content/progression.ts` donne la progression commune à toutes les tours : coût des niveaux en part du coût de la tour (×0,8 puis ×1,2), coût d'une branche (×1,8), ce que chaque niveau ajoute, remboursement, surcoût de 10 % par exemplaire et bonus des rangs ★2 et ★3 ;
    - chaque tour peut ajouter ses propres `levels` et définit ses deux `branches`. Un stade donne des modificateurs et remplace des champs (archétype, attaque, projectile…) ;
    - `sim/towerStages.ts` calcule la définition effective d'une tour à son stade ; un test vérifie que chaque stade de chaque tour reste une tour valide.
  - Le rang s'applique au type de tour (`world.ranks`). En attendant les fusions de reliquaires (P3), il se règle dans le panneau de debug. L'Éveil du rang ★3 viendra avec le contenu (P7).
  - **Branches des dix tours** (noms anglais dans `en.json`) :
    - Lanterne du Pénitent : A Bûcher sacré (boule de feu en cloche, flaque de feu) / B Ostensoir (lance de lumière perçante, longue portée) ;
    - Veilleuse de Givre : A Givre (éclats qui ralentissent en zone) / B Frisson (éventail de trois) ;
    - Lancier de Glace : A Lance du Nord (perce 6, ralentit deux fois) / B Lance éclatée (se divise en trois) ;
    - Oiseau-Tonnerre : A Nuée d'orage (trois oiseaux) / B Éclair bondissant (rebondit deux fois) ;
    - Paratonnerre Votif : A Tempête (6 rebonds qui faiblissent moins) / B Paratonnerre béni (1 rebond, critiques fréquents) ;
    - Loup de Lune Pâle : A Hurlement glacé (ralentit deux fois) / B Hurlement de meute (plus large, plus fort) ;
    - Harpe des Vents : A Harpe d'orage (+50 % de cadence) / B Harpe lointaine (plus loin, prête aussi de la portée) ;
    - Salamandre Couronnée : A Souffle large (120°) / B Dard de feu (30°, longue portée, double dégâts) ;
    - Œil du Soleil Noyé : A Zénith (plafond 7) / B Regard ardent (monte vite et enflamme) ;
    - Encensoir : A Encens lourd (flaques plus larges et durables) / B Encensoir balancé (plus rapide, explosion plus petite).
- **Les ennemis suivent exactement le même modèle** : des archétypes de base, des données et des traits partagés (voir §4.8).
- **On n'écrit du nouveau code que pour un nouvel archétype ou un nouvel effet réellement nécessaire,** jamais pour une tour en particulier. Ajouter une tour revient à ajouter un fichier de données, une recette visuelle et des clés i18n.
  - Chaque fichier de `content/towers/` (et de `content/enemies/`) s'inscrit tout seul dans le registre (`content/registry.ts`), et chaque recette visuelle par son export par défaut (`render/visuals.ts`).
  - Une tour qui n'a pas encore sa recette s'affiche en obélisque provisoire aux couleurs de son école, jusqu'à P7.
  - Un Soutien ne tire pas : il prête ses modificateurs aux tours qui attaquent dans son rayon, et des fils de constellation montrent ces liens. Exemple : la Harpe des Vents donne +25 % de cadence.
  - L'Artillerie tire comme un Tireur : c'est son projectile en cloche, avec explosion et zone en option, qui fait la différence (un seul code de tir).
  - Le Cône frappe tous les ennemis dans son angle, orienté vers le premier ennemi. Le Rayon reste sur un ennemi et monte en puissance jusqu'à un plafond ; il repart du bas s'il change de cible.
  - **Tours en place après P2.3** :
    - Brasier : Lanterne du Pénitent, Salamandre Couronnée (cône), Œil du Soleil Noyé (rayon), Encensoir (artillerie, flaques de feu) ;
    - Givre : Veilleuse de Givre, Loup de Lune Pâle, Lancier de Glace (perçant) ;
    - Orage : Paratonnerre Votif, Oiseau-Tonnerre (tête chercheuse, critiques), Harpe des Vents (Soutien).

### 4.5 Écoles de magie

Il y a 6 écoles au total, dont 3 dans la démo.

| École               | Déchu               | Rôle                                                                         | Statut appliqué                                 |
| ------------------- | ------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------- |
| **Brasier** (Pyre)  | le Soleil Noyé      | Dégâts de zone                                                               | Brûlure (dégâts dans le temps, cumulable)       |
| **Givre** (Rime)    | la Lune Pâle        | Contrôle                                                                     | Ralenti, puis Gelé ; Fragilisé (+ dégâts subis) |
| **Orage** (Tempest) | le Tonnerre Captif  | Chaînes, critiques                                                           | Électrisé (le prochain coup rebondit)           |
| Sang                | la Mère Écarlate    | Puissance payée en ressources (PV du Cœur, Lueur), croissance avec les kills | Saignement                                      |
| Vide                | Celui-qui-n'est-pas | Dégâts en % des PV, exécution, renvoi en arrière                             | Marqué                                          |
| Aube                | l'Aube Aveugle      | Soutien : buffs, révèle les invisibles, économie, soin du Cœur               | Illuminé                                        |

- **Résonances :** avoir 2, 4 ou 6 tours d'une même école sur la carte donne des bonus par paliers. Par exemple pour le Brasier : à 2, les Brûlures font +20 % ; à 4, les Brûlures se propagent quand l'ennemi meurt ; à 6, les ennemis en feu explosent.
  - **Fait en P2** (`content/resonances.ts`, `sim/resonances.ts`) :
    - les paliers s'additionnent ;
    - un palier peut prêter des modificateurs aux tours de l'école, renforcer un statut (dégâts et modificateurs), ou déclencher un effet de zone quand meurt un ennemi qui porte un statut.

    Le HUD montre chaque école présente avec son nombre de tours et le prochain palier.

  - **Paliers de la démo** :
    - Brasier : 2, Brûlure +20 % ; 4, la Brûlure se propage à la mort ; 6, les ennemis en feu explosent ;
    - Givre : 2, Ralenti +20 % ; 4, +15 % de portée aux tours de Givre ; 6, les ennemis gelés éclatent à leur mort (dégâts et Ralenti autour) ;
    - Orage : 2, +10 % de chance de critique ; 4, +15 % de cadence ; 6, les électrisés meurent dans un éclair (dégâts et Électrisé autour).
- **Réactions entre écoles** (démo) :
  - Brûlure + Gelé → **Choc thermique** : gros dégâts bonus, le gel est retiré.
  - Gelé + Électrisé → **Fracture** : l'ennemi éclate et blesse ses voisins.
  - Brûlure + Électrisé → **Embrasement** : explosion de zone.
  - Les autres réactions arrivent avec les écoles suivantes.
- **Statuts de la démo, depuis P2** (valeurs dans `content/statuses.ts`) :
  - Brûlure : cumulable jusqu'à 5 piles.
  - Ralenti : cumulable ; à 4 piles, l'ennemi est **Gelé**.
  - Gelé : immobile et **fragilisé** (+25 % de dégâts subis). Le Fragilisé est donc fondu dans le Gel tant qu'aucune tour ne l'applique seul.
  - Électrisé : le prochain coup direct saute sur l'ennemi le plus proche, avec 60 % des dégâts.
  - Les réactions retirent leurs statuts avant de frapper : le Choc thermique ne profite donc pas du Fragilisé du Gel qu'il consomme.

**Tours de la démo** (15 tours, plus 2 tours uniques de personnage). Chacune a une silhouette propre :

> **Fait en P7.1** : les quinze tours et les deux tours uniques existent, chacune en données, avec sa recette et ses textes. Les cinq dernières : Cloche Gelée (impulsion qui gèle), Miroir Boréal (soutien qui prête une chance d'**écho** : un tir doublé, nouvelle statistique `echo`), Faiseur de Comètes (artillerie lointaine qui enflamme), Tambour d'Orage (impulsion qui **étourdit**, nouveau statut), Arc des Tempêtes (tireur d'élite à gros critiques).

- **Brasier :**
  - Lanterne du Pénitent : tir simple et Brûlure ; tour de départ.
  - Salamandre Couronnée : cône de flammes à courte portée.
  - Encensoir : laisse des nappes de feu sur le chemin.
  - Œil du Soleil Noyé : rayon continu dont la puissance augmente.
  - Faiseur de Comètes : artillerie lente à longue portée.
- **Givre :**
  - Veilleuse de Givre : ralentit ; tour de départ.
  - Loup de Lune Pâle : hurlement en impulsion qui ralentit autour de lui.
  - Cloche Gelée : gèle une zone à intervalles réguliers.
  - Lancier de Glace : lances qui transpercent plusieurs ennemis en ligne.
  - Miroir Boréal : soutien qui duplique une partie des projectiles des tours voisines.
- **Orage :**
  - Paratonnerre Votif : éclair en chaîne ; tour de départ.
  - Oiseau-Tonnerre : oiseaux de foudre à **tête chercheuse**, tirs rapides avec beaucoup de critiques.
  - Tambour d'Orage : impulsion de zone qui étourdit brièvement.
  - Arc des Tempêtes : tireur d'élite à longue portée et gros critiques.
  - Harpe des Vents : soutien qui augmente la cadence des tours voisines.

### 4.6 Sorts

- Réserve de mana d'environ 100. **4 emplacements** sur des raccourcis à position physique (`KeyboardEvent.code` : Q, W, E, R en QWERTY ↔ A, Z, E, R en AZERTY), modifiables. Chaque sort a un temps de recharge.
- **8 sorts dans la démo :**
  - Pluie d'étoiles : dégâts de zone.
  - Nova de givre : gel de zone.
  - Foudre ciblée : gros dégâts sur une cible, puis chaîne.
  - Comète : impact énorme après un délai.
  - Ligne de sceau : trace une ligne qui ralentit les ennemis qui la franchissent.
  - Rappel stellaire : renvoie un ennemi en arrière sur le chemin.
  - Bénédiction : bonus de dégâts aux tours d'une zone pendant 10 s.
  - Marée de Lueur : convertit du mana en Lueur.
- Un doublon de sort obtenu dans un reliquaire fait monter le sort d'un niveau.
- **Fait en P7.3** : les huit sorts existent, en données. Comète (une zone à retardement : son ombre prévient, puis l'impact), Ligne de sceau (provisoirement un sceau circulaire qui ralentit qui le traverse, pendant 8 s), Rappel stellaire (nouvel effet partagé `knockback` : les marcheurs reculent sur leur chemin), Bénédiction (des modificateurs prêtés quelques secondes aux tours de la zone, `sim/blessings.ts`), Marée de Lueur (du mana changé en Lueur). Les définitions des sorts et de l'avatar ont rejoint `sim/castDefinitions.ts`.

### 4.7 Avatar (l'Astromancien sur la carte)

- Se déplace d'un clic droit (pathfinding A* sur la grille) et attaque seul, faiblement.
- Possède une **aura passive** et une **capacité active** (touche F, modifiable), toutes deux propres au personnage.
- A des PV. S'il est mis K.O., il réapparaît au Cœur après 10 s. Certains ennemis (Briseurs) le prennent pour cible.
- Rôles : renforcer une zone, révéler les ennemis Voilés, achever un Porteur, réagir aux urgences.

### 4.8 Ennemis : les Creux

**Archétypes d'ennemis (même modèle que les tours, DRY).** On code d'abord les archétypes de base ; chaque ennemi en **dérive**, sous la forme **archétype + données + traits partagés**. Aucun ennemi n'a de classe ni de fichier de logique dédié.

| Archétype    | Comportement (code écrit une seule fois)                                                        | Paramètres (données)                                    | Ennemis de la démo qui en dérivent                                                          |
| ------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Marcheur** | Suit le chemin jusqu'au Cœur                                                                    | PV, vitesse, armure, résistances, dégâts au Cœur, butin | Rôdeur, Colosse, Voilé, Spectre, Scindeur, Chantre, Briseur, Éteigneur, Porteur, Mère-encre |
| **Volant**   | Vole en ligne droite vers le Cœur, sans suivre le chemin                                        | Vitesse, hauteur visuelle                               | Corneille d'encre                                                                           |
| **Essaim**   | Groupe de petites unités qui apparaissent ensemble et se déplacent en nuée                      | Taille du groupe, dispersion                            | Essaim d'encre                                                                              |
| **Boss**     | Enchaîne des phases décrites en données : chaque seuil de PV active des traits ou des capacités | Liste des phases                                        | Berger d'Encre                                                                              |

**Traits partagés.** Un trait est une seule implémentation dans `sim/traits/`, combinable sur n'importe quel archétype :

- `invisible` : Voilé
- `phase` : Spectre
- `split` : Scindeur
- `aura` : Chantre, avec **le même code d'aura que les tours de Soutien**, appliqué aux alliés
- `saboteur` : Briseur
- `dispel` : Éteigneur
- `carrier` : Porteur
- `spawner` : Mère-encre, et le Berger en phase 1
- `openBreach` : Berger, phase 2
- `inkErase` : Berger, phase 3

Les traits utilisent les mêmes actions partagées que les tours et les sorts (`damage`, `spawn`, `modifyStats`, `createZone`…).

**Les affixes sont aussi des traits, sans code supplémentaire :**

- Blindé, Hâtif et Résistant à une école = `modifyStats`
- Fantôme = `invisible`, le trait du Voilé
- Explosif à la mort = `damage` de zone à la mort
- Régénérant = soin périodique
- Enragé = `modifyStats` sous un seuil de PV

Un **élite** est un ennemi normal auquel on ajoute des affixes : il n'existe pas de code « élite ». Ajouter un ennemi, c'est ajouter un fichier de données, une recette visuelle et des clés i18n.

**Fait en P2** :

- **Traits** (`sim/traits.ts`) : un comportement par type de trait, qui agit à chaque tick (avec son horloge), à la mort (par le TriggerBus), dans les stats (modificateurs, auras des voisins) et dans les dégâts (immunité, résistance). Traits en place :
  - `modifiers` : Blindé, Hâtif, et Enragé (sous une part de vie) ;
  - `regen` ;
  - `resist` : par école ; les coups portent désormais leur école ;
  - `invisible` : impossible à viser sans une tour ou l'avatar à proximité, mais les zones le touchent ;
  - `phase` ;
  - `split` ;
  - `aura` : modificateurs et soin des voisins ;
  - `spawner` ;
  - `explosive` : réduit au silence les tours autour de lui à sa mort ;
  - `saboteur` : réduit au silence la tour la plus proche à intervalle régulier.
- **Reportés avec leur contenu** : `carrier` (reliquaires, P3), `dispel` (buffs et lignes de Merid, P4), l'attaque de l'avatar par le Briseur (PV de l'avatar), `openBreach` et `inkErase` (Berger d'Encre, P7).
- **Archétypes Essaim et Boss** :
  - un Essaim arrive en groupe, dispersé autour du chemin par le flux aléatoire du combat ; chaque membre garde son écart ;
  - un Boss marche comme un Marcheur et ajoute les traits de ses phases (`phases: [{ below, traits }]`) quand sa vie passe sous chaque seuil.
- **Affixes** en données (`content/affixes.ts`) ; une vague donne des affixes à un groupe pour en faire des élites. À l'écran, un élite est teinté selon ses affixes, un Voilé est presque invisible, un Spectre vacille quand il est immunisé, et une tour réduite au silence s'assombrit.
- **Contenu** : l'Essaim d'encre et le Scindeur s'ajoutent aux vagues de l'acte 1, avec des élites des vagues 6 à 10. Comme les tours, chaque ennemi a son fichier (`content/enemies/<id>.ts`), et chaque recette visuelle s'inscrit par son export par défaut.

> **Fait en P7.2** : les douze Creux et le Berger existent, en données et recettes d'encre. Deux traits de plus : `dispel` (l'Éteigneur prive un moment les tours proches de ce que les autres leur prêtent — soutiens, aura, lignes de Merid — et coupe les lignes) et `carrier` (le Porteur tué laisse un reliquaire commun à la Nuit ; le mini-reliquaire ouvert sur place viendra avec les fioles). Les familles avancées (Voilé, Chantre, Briseur, Spectre, Éteigneur) n'arrivent qu'à partir de la troisième rangée (`laterFamilies`) ; la Mère-encre reste réservée aux élites.

**Les douze ennemis de la démo :**

1. **Rôdeur** : ennemi de base.
2. **Essaim d'encre** : groupe de petits ennemis rapides.
3. **Colosse** : lent, beaucoup de PV, armure.
4. **Voilé** : invisible, sauf près d'une tour, de l'avatar ou dans la zone d'un sort.
5. **Corneille d'encre** : volant, ignore le chemin et va en ligne droite.
6. **Porteur** : transporte un reliquaire et fuit vite. S'il est tué, il lâche le reliquaire.
7. **Chantre** : soigne et protège les ennemis proches.
8. **Scindeur** : se divise en deux à sa mort.
9. **Briseur** : désactive temporairement les tours et attaque l'avatar.
10. **Spectre** : devient périodiquement immunisé aux dégâts.
11. **Éteigneur** : supprime les buffs et coupe les lignes de constellation (contre Merid).
12. **Mère-encre** (élite) : fait apparaître des Essaims.

- **Affixes** (élites et Corruption) : Blindé, Hâtif, Régénérant, Fantôme, Explosif à la mort, Résistant à une école, Enragé.
- **Boss de l'acte 1 : le Berger d'Encre.**
  - Phase 1 : invoque des troupeaux.
  - Phase 2 : ouvre une nouvelle Brèche.
  - Phase 3 : efface des zones du sanctuaire, qui deviennent de l'encre inconstructible et mettent les tours posées dessus hors service.
  - **Fait en P7.6** : la phase 2 (`openBreach`) ouvre une Brèche secondaire dormante du sanctuaire et y appelle des essaims ; la phase 3 (`inkErase`) change en encre le sol de la tour la plus proche (inconstructible, la tour hors service) et presse le pas. La nouvelle Brèche et l'encre restent tracées au sol jusqu'à la fin du combat (`render/combat/groundMarks.ts`).
- **Lisibilité :** les couleurs d'école sont réservées aux tours et aux sorts. Les ennemis sont en encre, avec une teinte selon leur affixe.
- **À l'écran :**
  - les ennemis s'affichent à l'échelle 1× ;
  - ils sont dessinés tournés vers la gauche et retournés en miroir quand ils vont vers la droite ;
  - quand ils montent ou descendent, ils gardent leur dernière orientation horizontale (pas de vues de face ni de dos : elles doubleraient le dessin) ;
  - le design reste simple, sans détails illisibles à cette taille (§11) ;
  - le point d'impact des projectiles (centre du corps) est fourni par la recette visuelle.

### 4.9 Projectiles

**Règle de base : un projectile va tout droit.** La tête chercheuse n'est pas un comportement par défaut, c'est un **type** de projectile parmi d'autres.

- **Déplacements** (chacun codé une seule fois, réutilisé par toutes les tours, sorts et reliques — DRY) :

  | Déplacement                   | Comportement                                                                            | Exemple                                                                |
  | ----------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
  | **Ligne droite** (par défaut) | Part vers un point visé figé au tir et ne dévie plus                                    | Braise de la Lanterne du Pénitent                                      |
  | **Tête chercheuse**           | Suit sa cible jusqu'à l'impact ; si la cible meurt, continue tout droit                 | Oiseaux de foudre de l'Oiseau-Tonnerre ; relique « Braises obstinées » |
  | **En cloche**                 | Retombe sur un point au sol et frappe la zone ; un ennemi rapide peut en sortir à temps | Boule de feu du Bûcher sacré, Faiseur de Comètes                       |
  | **Instantané**                | Pas d'objet qui voyage : l'effet frappe tout de suite                                   | Éclair en chaîne, rayon, cône                                          |

- **Visée, propre à chaque type de projectile** (une donnée) :
  - _actuelle_ : vise l'endroit où se trouve l'ennemi au moment du tir ;
  - _anticipée_ : vise l'endroit où il sera s'il garde son cap (calcul dans `core/intercept.ts`).

  Une visée actuelle avec un projectile lent rate les ennemis rapides. Une visée anticipée rate dans les virages, qui deviennent des zones à couvrir autrement.

- **Raté et Persistance.**
  - Par défaut, un projectile qui manque sa cible **disparaît au point visé** (ou y éclate, selon son type).
  - La **Persistance** est une statistique : c'est la distance que le projectile parcourt encore au-delà du point visé (0 par défaut). Améliorations, reliques ou malédictions peuvent l'augmenter ou la réduire.
  - Un projectile qui persiste peut toucher d'autres ennemis sur sa ligne.
  - La durée des effets laissés au sol (feu, givre) est une statistique séparée.
- **Collision :** un projectile touche le premier ennemi qu'il croise (y compris un autre que sa cible), sauf s'il est perçant.
- **Propriétés combinables :**
  - perçant (traverse N ennemis), division à l'impact, rebond, explosion de zone, zone persistante, tir multiple en éventail ;
  - statistiques : vitesse, taille, Persistance.

  Ce sont des données. Améliorations, reliques, sorts et personnages peuvent en ajouter, par exemple rendre les projectiles d'une école chercheurs ou perçants.

  **Fait en P2** (`sim/systems/projectiles.ts`) :
  - les déplacements ligne droite, tête chercheuse et **en cloche** (rien n'est touché en vol, l'impact a lieu au point visé) ;
  - les propriétés **perçant** (chaque ennemi n'est frappé qu'une fois), **explosion** (rayon) et **zone persistante** (`sim/systems/zones.ts`) ;
  - les **critiques** : une chance et un multiplicateur, statistiques de la tour, tirées dans le flux aléatoire du combat (`world.rng`).

  - **Division**, **rebond** et **tir multiple** sont arrivés en P2 avec les branches qui les utilisent. Leurs angles passent par `core/trig.ts`.
  - Les fragments d'une division volent droit et épargnent l'ennemi d'où ils jaillissent.
  - La Lanterne du Pénitent suit le tableau ci-dessous :
    - niveau 3 : éclate en étincelles, explosion de 0,4 case ;
    - A : boule de feu en cloche, qui laisse une flaque ;
    - B : lance de lumière perçante.

    Les visuels propres à chaque niveau restent pour P5.

- **Le projectile évolue avec la tour :**
  - **Niveaux 1 → 3** : même comportement, visuel plus fort (taille, traînée, gerbe d'étincelles à l'impact).
  - **Branche A ou B** : nouveau type de projectile.
  - **Rang ★3 (Éveil)** : aspect vitrail et effet unique lié au passif d'Éveil.
  - **Reliques, sorts, personnages** : propriétés ajoutées par-dessus.
  - **Fait en P5.2** (`render/projectileView.ts`) : au rendu, un tir suit l'apparence de sa tour : +18 % de taille par niveau, une traînée qui s'allonge aux niveaux 2 et 3, une gerbe d'étincelles plus large à l'impact, et des arcs de vitrail aux couleurs joyau de l'école au rang ★3. Les branches gardent leur propre type de projectile (données des tours).
- **Exemple : la Lanterne du Pénitent.**

  | Stade                    | Projectile                             | Déplacement / visée                | Particularité                                          |
  | ------------------------ | -------------------------------------- | ---------------------------------- | ------------------------------------------------------ |
  | Niveau 1                 | Braise                                 | Ligne droite, anticipée            | Brûlure                                                |
  | Niveau 2                 | Braise ardente                         | Idem                               | Plus grosse, traînée de feu                            |
  | Niveau 3                 | Braise ardente                         | Idem                               | Éclate en étincelles à l'impact (petite zone)          |
  | Branche A — Bûcher sacré | Boule de feu                           | En cloche, anticipée               | Explose et laisse une flaque de feu (zone persistante) |
  | Branche B — Ostensoir    | Lance de lumière                       | Ligne droite très rapide, actuelle | Perçante, longue portée                                |
  | Rang ★3                  | Version vitrail du projectile du stade | —                                  | Effet d'Éveil (défini avec le contenu, P7)             |

---

## 5. Structure d'une run

### 5.1 Actes et étoiles

> **Fait en P3** :
>
> - `run/constellation.ts` génère la carte d'un acte à partir de la graine de la run (flux `map:<acte>`). La première rangée ne contient que des combats, l'avant-dernière des étoiles de repos (Autel ou Colporteur), la dernière l'Étoile-mère seule.
> - Les liens d'une rangée à la suivante ne se croisent jamais. Toute étoile est atteignable, et toute étoile mène au boss (vérifié sur 40 graines).
> - Chaque étoile porte un glyphe de Maison, une influence et ses familles d'ennemis (présages).
> - `run/waves.ts` génère les vagues de chaque étoile (graine de la run et identifiant de l'étoile, pour qu'un rechargement voie les mêmes). Chaque vague dépense un budget de menace qui monte avec la vague et la rangée ; un ennemi coûte sa récompense (`pace` de l'acte).
>   - Un combat compte 5 à 7 vagues.
>   - Une élite en compte 6 à 8, la dernière avec un groupe d'élites (un ou deux affixes de l'acte).
>   - Le boss compte 8 vagues, l'Étoile-mère dans la dernière : un Berger d'Encre provisoire (archétype Boss) appelle des troupeaux, puis des essaims, puis accélère et se soigne.
> - `run/rewards.ts` paie une étoile gagnée (valeurs dans `content/run.ts`, §9) :
>   - combat : 15 à 25 Éclats et parfois un reliquaire commun ;
>   - élite : 40 Éclats, +10 de Corruption et un reliquaire rare ;
>   - boss : 100 Éclats et un reliquaire légendaire.
>     La carte montre le butin du dernier combat.
> - Une **Étoile noire** par acte, ajoutée au bout d'une rangée du milieu : un détour depuis la rangée d'avant vers celle d'après. Cachée et inaccessible sous 50 de Corruption. Ses vagues se battent comme deux rangées plus loin, avec des élites à deux affixes. Elle rapporte 120 Éclats, de la Corruption et un reliquaire légendaire (divin quand les fragments divins existeront, P7).
> - Les étoiles qui ne se combattent pas (`run/visits.ts`) proposent des choix, tous décrits par une même liste d'**effets de run** en données (`run/effects.ts` : Éclats, Corruption, soin du Cœur, reliquaire, malédiction, rang de tour, relique, sort, levée de malédiction). Un choix peut coûter des Éclats. On peut toujours repartir sans rien prendre.
>   - Crypte : reliquaire rare, ou sceau interdit (reliquaire épique, malédiction, +15 de Corruption).
>   - Autel : soigner 10 PV du Cœur, purifier (−15 de Corruption et la plus ancienne malédiction levée) ou méditer (un rang pour une tour du Grimoire).
>   - Présage : une histoire tirée pour l'étoile parmi `content/events.ts` (douze depuis P7.4 ; un choix peut blesser le Cœur, jamais en dessous d'un point).
>   - Colporteur : un reliquaire rare (75 Éclats), une relique et un sort absents du Grimoire (prix selon la rareté), et la levée de chaque malédiction. Son étal est tiré de la graine et de l'étoile ; il reste ouvert jusqu'au départ, et chaque article ne se vend qu'une fois.

Trois actes, plus un acte secret. Chaque acte a une **carte-constellation** (environ 15 étoiles sur 7 rangées) et un **sanctuaire**, choisi au hasard parmi les gabarits de l'acte. Une traversée compte 6 à 8 étoiles.

| Étoile (nœud)  | Contenu                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Étoile mineure | Combat                                                                                                                                     |
| Étoile rouge   | Élite. Reliquaire rare garanti, +Corruption                                                                                                |
| Crypte         | Ouvrir un reliquaire scellé sans risque, **ou** briser un sceau interdit : reliquaire maudit, meilleure rareté, malédiction et +Corruption |
| Colporteur     | Marchand : reliquaires, reliques, sorts, retrait des malédictions                                                                          |
| Présage        | Événement narratif à choix                                                                                                                 |
| Autel          | Repos, au choix : soigner le Cœur, réduire la Corruption ou méditer (amélioration gratuite)                                                |
| Étoile noire   | Cachée ; n'apparaît qu'à partir de 50 de Corruption. Gros risque, récompense divine                                                        |
| Étoile-mère    | Boss                                                                                                                                       |

### 5.2 Les 4 twists de la carte (tous retenus)

1. **Les choix modifient le terrain.** Chaque étoile (sauf le boss) affiche son _Influence_, qui modifie le sanctuaire **jusqu'à la fin de l'acte**. Exemples :
   - Brèche secondaire : nouveau chemin ennemi.
   - Ligne de ley : une rangée de cases donne +20 % de dégâts aux tours posées dessus.
   - Autel de pierre : emplacement spécial qui donne l'effet de rang +1 à la tour posée dessus.
   - Nébuleuse : réduit la portée des tours, mais ralentit les ennemis.
   - Faille d'encre : des cases deviennent inconstructibles.
   - Puits d'étoile : chaque kill dans la zone rapporte de la Lueur bonus.

   Côté technique, les gabarits déclarent des _emplacements dormants_, et chaque influence active un emplacement compatible.

   **Fait en P3** :
   - Le gabarit (`content/sanctuaries.ts`) déclare ses emplacements dormants par influence : des cases, ou pour une brèche les coins de son chemin jusqu'au Cœur. `content/influences.ts` dit ce que fait chaque influence, en données (`TerrainEffect`).
   - En arrivant sur une étoile, la run éveille un emplacement libre de son influence, tiré de la graine et de l'étoile (`run/sanctuary.ts`). Plus d'emplacement libre : rien ne se passe.
   - Effets en place :
     - Brèche secondaire : un second chemin ; les apparitions alternent entre les chemins.
     - Ligne de ley : +20 % de dégâts pour les tours posées dessus.
     - Autel de pierre : la tour posée dessus combat un rang plus haut (★3 au plus), et l'affiche.
     - Nébuleuse : −15 % de portée pour les tours dedans, −20 % de vitesse pour les Creux qui la traversent.
     - Faille d'encre : inconstructible ; une tour déjà posée là est hors service.
     - Puits d'étoile : +3 Lueur par Creux mort dessus.
   - La simulation lit le terrain case par case (`sim/terrain.ts`) ; le rendu le grave sur l'atlas (`render/combat/terrainView.ts`). Le présage de l'étoile décrit son influence.

2. **Le chemin trace un sigil.** Chaque étoile porte le glyphe d'une des 4 **Maisons célestes** :
   - Couronne : puissance.
   - Serpent : contrôle.
   - Calice : fortune.
   - Œil : sorts et avatar.

   Les étoiles visitées se relient et dessinent un sigil gravé (**fait en P5.6** : le glyphe de chaque Maison est gravé sous son étoile, en or une fois visitée, caché dans le brouillard ; les liens parcourus sont tracés en or). Au combat de boss, ce sigil donne un **Rite** activable une fois. Son type dépend de la Maison dominante et sa puissance du nombre de glyphes de cette Maison. Si les 4 Maisons sont présentes, on obtient le Rite d'**Harmonie** : plus faible, mais il combine tout.

   **Fait en P3** (`run/sigil.ts`, `content/rites.ts`, `sim/systems/rite.ts`) : le sigil compte les Maisons des étoiles visitées dans l'acte ; la barre de la run l'affiche. Égalité : la première Maison dans l'ordre Couronne, Serpent, Calice, Œil. Harmonie a la puissance de la Maison la plus rare. Le Rite est une donnée à puissance 1, multipliée par celle du sigil :
   - Couronne : 40 dégâts à chaque Creux de la carte ;
   - Serpent : 2 cumuls de Ralenti à chacun ;
   - Calice : 50 Lueur ;
   - Œil : 30 mana et tous les sorts prêts ;
   - Harmonie : un peu de tout.

   Au combat de boss, un bouton l'invoque une fois (en pause, il agit à la reprise, comme un sort).

3. **Jauge de Corruption** (0 à 100, sur toute la run).
   - Elle monte avec les élites, les cryptes interdites, les reliquaires maudits et certains événements. Elle baisse aux Autels et grâce à certaines reliques.
   - **Paliers :**
     - 25 : ennemis +10 % de PV, meilleure chance aux reliquaires.
     - 50 : les ennemis normaux reçoivent des affixes et les Étoiles noires apparaissent.
     - 75 : un mini-boss d'Éclipse peut surgir, et la rareté des reliquaires augmente encore.
     - 100 : **Nuit Noire**, un malus lourd et permanent, mais des reliquaires divins possibles.
   - Visuellement, le ciel s'assombrit et l'encre gagne les bords de l'atlas.
   - **Fait en P3** (`run/corruption.ts`, paliers en données dans `content/run.ts`, cumulatifs) :
     - 25 : Creux +10 % de PV ; 15 % de chances qu'un reliquaire monte d'une rareté.
     - 50 : à partir de la 3e vague, le premier groupe d'un combat simple porte un affixe ; l'Étoile noire de l'acte apparaît.
     - 75 : 35 % de chances qu'une Éclipse (un Creux à deux affixes, provisoire) surgisse dans la dernière vague ; +15 % de chances de rareté.
     - 100 : Creux +25 % de PV de plus ; un reliquaire peut monter jusqu'au divin.
     - L'encre gagne les bords de la carte à chaque palier. La barre de la run liste les paliers au survol de la Corruption. Le panneau de debug a un bouton « Corruption +25 ».
4. **Présages visibles.** Chaque étoile affiche ses familles d'ennemis, son influence sur le terrain, son glyphe de Maison, son type de récompense et ses modificateurs. Les rangées proches sont nettes ; les lointaines sont brouillées (« brouillard du ciel »). Talents et Fortune permettent d'y voir plus clair.

   **Fait en P3** (`run/omens.ts`) : on lit les présages jusqu'à 2 rangées devant soi ; au-delà, seul le type d'étoile se voit.

### 5.3 Passage d'un acte au suivant

- Le sanctuaire est vidé de ses tours. Le **Grimoire** (types de tours possédés, rangs, sorts, reliques) est conservé.
- **Reflux :** une partie de la Lueur investie pendant l'acte (environ 50 %) devient la Lueur de départ de l'acte suivant.

**Fait en P3** (`run/sanctuary.ts`) : pendant un acte, le sanctuaire garde ses tours (type, case, niveau, branche, Lueur dépensée) et sa Lueur d'un combat à l'autre. Chaque combat est reconstruit à partir de cet état, et son résultat y est réécrit. Les tours conservées ne sont jamais remboursées en totalité. À l'acte suivant : sanctuaire vide, nouveau gabarit, Lueur de départ de la Nuit + 50 % de la Lueur investie dans les tours restantes.

---

## 6. Reliquaires (case opening)

| Rareté              | Couleur / repère    | Sceaux | Contenu                                                |
| ------------------- | ------------------- | ------ | ------------------------------------------------------ |
| Commun              | Argent              | 1      | 1 objet aléatoire                                      |
| Rare                | Azur                | 2      | 1 au choix parmi 2                                     |
| Épique              | Pourpre             | 3      | 1 au choix parmi 3                                     |
| Légendaire          | Or                  | 4      | 1 au choix parmi 3, dont au moins un légendaire        |
| Divin               | Vitrail prismatique | 5      | 1 fragment divin, qui définit la run, au choix parmi 2 |
| _Maudit_ (variante) | Encre et carmin     | Fêlés  | Rareté +1, mais malédiction et Corruption              |

- **Types de reliquaire :** Tour, Sort, Relique, Errant (mixte), Maudit.
- **Doublons :**
  - Tour : fusion, le rang monte d'un cran (au-delà de ★3, le doublon est converti en Éclats).
  - Sort : le sort monte d'un niveau.
  - Relique : impossible, les reliques possédées sont exclues du tirage.
- **Garantie de rareté :** après N ouvertures sans objet Épique ou mieux (environ 8), le suivant est garanti. Les **chances** dépendent de la source, de la Corruption, des talents, d'Aléa et des reliques.
- **Sources :**
  - Récompense de combat (élite et boss garantis).
  - Crypte.
  - Colporteur.
  - **Porteurs en plein combat** : un mini-reliquaire s'ouvre sur place, sans pause, et contient un consommable ou un objet commun ou rare.
- **Rituel de descellement**, en style vitrail :
  1. Le reliquaire lévite et l'écran s'assombrit.
  2. Les sceaux gravés tournent autour de lui et se brisent un à un. Chaque sceau peut faire **monter la couleur de rareté** : c'est là que se crée la tension.
  3. Éclat de lumière, et le vitrail se fracture.
  4. Les objets apparaissent sous forme de cartes ; le joueur choisit.

  Durée : 3 à 5 s. Un clic passe l'animation, et une option « Rituel rapide » existe. Les reliquaires divins ont une animation spéciale.

- **Éthique :** aucun argent réel, jamais. Les tables de butin sont consultables dans l'Atlas.

**Fait en P3** (`run/reliquaries.ts`, table de butin dans `content/loot.ts`) :

- Le contenu est tiré à l'obtention, avec le flux `loot` de la run. Le nombre d'offres suit la rareté (1, 2, 3, 3), dont d'abord une de la rareté du reliquaire. Les reliques possédées sont exclues.
- **Garantie** : après 8 reliquaires sous Épique, le suivant monte à Épique.
- **Doublons** :
  - une tour possédée gagne un rang (fusion) ;
  - au-delà de ★3, et pour un sort possédé, le doublon devient 25 Éclats. Les niveaux de sort viendront avec leur contenu.
- **Rituel v1** (Preact et SVG) :
  - le reliquaire flotte ;
  - ses sceaux se brisent un à un, et son vitrail monte de rareté en rareté jusqu'à la sienne ;
  - un éclat révèle les cartes ;
  - un clic brise tous les sceaux d'un coup.
- Le reliquaire maudit est le sceau interdit de la Crypte : rareté +1, malédiction et Corruption, exprimés en effets de run (§5.1).
- Pas encore là : l'option « Rituel rapide » (P9), les fragments divins (P7) et les mini-reliquaires des Porteurs (P7).

---

## 7. Astromanciens (personnages jouables)

Chaque personnage a un passif, éventuellement une ressource propre, un avatar (aura et capacité), un Grimoire de départ, une tour unique, un biais dans le contenu des reliquaires et une contrepartie.

**Fait en P4.1** :

- Un Astromancien est une donnée (`defineCharacter`, un fichier par personnage dans `content/characters/`) : son avatar (aura, capacité à venir), son passif (porté en combat comme une relique, même `RelicDef`), son Grimoire de départ et son déblocage.
- **Aura** : des modificateurs prêtés aux tours à portée de l'avatar, relus dix fois par seconde ; les statistiques ne sont recalculées que si la liste des tours change. Un anneau doré discret montre sa portée.
- **Choix** : « Commencer la Nuit » ouvre l'écran des Astromanciens. Merid est jouable d'emblée, Aléa après la fin d'une première Nuit (`meta/profile.ts`, profil sauvegardé à part de la run).
- Provisoire jusqu'à P4.2 et P4.3 : sans tour unique, Merid part avec la Lanterne et la Veilleuse ; Aléa avec le Paratonnerre et la Lanterne, et le sort Foudre ciblée. Les deux avatars gardent le dessin de l'Astromancien jusqu'à P5.

### 7.1 Merid, le Méridien (démo, disponible dès le début) : le tacticien du placement

- **Passif, Lignes de constellation :** deux tours alignées (même ligne, colonne ou diagonale, à 4 cases ou moins) sont reliées par un trait d'or. Chaque lien donne +8 % de dégâts et +5 % de portée, avec 3 liens au maximum par tour. Les ennemis qui traversent un trait subissent de légers dégâts.
- **Aura, Compas :** +15 % de cadence pour les tours à 2 cases ou moins de l'avatar.
- **Capacité, Tracé :** par cliquer-glisser, il trace une ligne qui ralentit et blesse pendant 6 s.
- **Tour unique, le Méridien :** un pylône qui n'attaque pas. Il relie toutes les tours de sa ligne et de sa colonne, quelle que soit la distance, et compte comme un lien double.
- **Départ :** Lanterne du Pénitent, Veilleuse de Givre, le Méridien ; sort Pluie d'étoiles.
- **Fait en P4.2** :
  - Les lignes sont un état dérivé du placement (`sim/links.ts`), recalculé sur `layoutChanged` : règles en données sur le personnage (`content/characters/merid.ts`). Les liens possibles sont pris dans l'ordre : ceux du Méridien, puis les plus courts. Un trait d'or relie les tours liées, plus épais pour le Méridien. Toutes les 0,5 s, les Creux sur un trait subissent 2 dégâts.
  - Le Méridien est une tour de soutien sans bonus de voisinage qui relie sa ligne et sa colonne (`linksAcross`). École : l'Aube, sans résonance dans la démo (les écoles sans résonance ne s'affichent pas dans les pastilles). Dessin gris provisoire (P5).
  - Le **Tracé** (touche F, ou son bouton) : une ligne de l'avatar vers le point visé, 5 cases au plus, qui pose des zones (dégâts légers et Ralenti pendant 6 s) ; recharge de 15 s. Plus simple qu'un cliquer-glisser : la ligne part toujours de l'avatar. La capacité est une donnée de l'avatar (`AbilityDef`), réutilisant les zones.

### 7.2 Aléa, l'Augure (démo, débloquée après la première run) : la maîtrise de l'aléatoire

- **Passif, Prophéties :** au début de chaque vague, une prophétie (un objectif) s'affiche.
  - Exemples : « Aucune fuite » ; « Tue 5 ennemis Gelés en 8 s » ; « Abats le Colosse avant la moitié du chemin » ; « Déclenche 3 réactions » ; « Ton avatar tue 3 ennemis ».
  - Réussie, elle rapporte de la Lueur, de la Fortune ou un petit reliquaire.
  - Les **prophéties risquées** (par exemple « Ne construis rien cette vague ») s'acceptent ou se refusent. Elles rapportent plus, mais coûtent une légère malédiction ou des PV du Cœur en cas d'échec.
  - Environ 15 prophéties dans la démo.
- **Ressource, Fortune (0 à 100) :**
  - Gains : prophétie réussie (+10 à +25), résultat Commun dans un reliquaire (+5), ennemi qui s'échappe (+3).
  - Dépenses : relancer le résultat d'un reliquaire (30), voir le contenu d'un reliquaire avant de l'ouvrir (15), relancer le présage d'une étoile (20), choisir l'école de la Roue (10).
- **Aura, Bonne étoile :** +10 % de chance de critique pour les tours proches.
- **Capacité, Osselets** (2d6 sur une zone, recharge de 12 s) :
  - Le total (2 à 12) fixe la puissance de l'explosion.
  - Un **double** déclenche un effet spécial : 1-1 « Œil de serpent » (zone maudite, les ennemis accélèrent), 2-2 gel, 3-3 brûlure, 4-4 Lueur, 5-5 vol de mana, 6-6 jackpot (frappe tout l'écran et donne un mini-reliquaire).
  - On peut payer 10 de Fortune pour relancer un dé.
- **Tour unique, la Roue des Augures :** son école change à chaque vague, au hasard parmi celles du Grimoire, sauf si on paie de la Fortune pour la choisir.
- **Départ :** Paratonnerre Votif, la Roue des Augures ; sort Foudre ciblée.
- **Biais :** plus d'objets liés aux critiques et aux effets aléatoires, et deux fois plus de Porteurs.
- **Contrepartie :** −10 % de dégâts sur ses tours de départ.
- **Fait en P4.3** :
  - **Prophéties** (`sim/prophecies.ts`, `content/prophecies.ts`) : objectifs en données (aucune fuite, tant de victimes, portant un statut ou non, tant de réactions). Tirées à chaque vague par le flux du combat, parmi celles que le Grimoire peut accomplir (les statuts que ses tours, sorts et avatar peuvent infliger). Accomplie, une prophétie paie sa Lueur tout de suite et sa Fortune à la fin du combat ; elle échoue quand la vague suivante commence. Cinq provisoires ; les prophéties risquées viendront avec le contenu (P7). **P7.4** : quinze prophéties (les risquées, à accepter ou refuser, restent à faire).
  - **Fortune** (`run/fortune.ts`) : 0 à 100, pour Aléa seule. Gains : prophéties, +3 par fuite, +5 par objet commun gardé. Dépense : 30 pour tirer de nouveau le contenu d'un reliquaire (bouton dans le rituel). Les autres dépenses (voir un reliquaire, relancer un présage, choisir l'école de la Roue, relancer un dé) viendront plus tard. La sauvegarde passe en version 2 (migration qui ajoute la Fortune).
  - **Osselets** (capacité `dice`) : la somme des deux dés frappe autour du point visé ; un double libère sa rafale (statuts, Lueur, mana, ou toute la carte pour le 6-6). La rafale est la même donnée que le Rite (`sim/burst.ts`). Le mini-reliquaire du 6-6 viendra avec les Porteurs (P7).
  - **Roue des Augures** : tour dont l'école est tirée à chaque vague parmi celles des autres tours du Grimoire (`turns` en données, `sim/turns.ts`), ses tirs brûlant, ralentissant ou électrisant selon l'école.
  - **Contrepartie** : un passif prête −10 % de dégâts aux tours de départ (prêt de modificateurs filtré par type de tour). Le biais de reliquaires (objets de critique, Porteurs) viendra avec le contenu (P7).

### 7.3 Après la démo (4 personnages de plus ; noms à définir)

- **Sang / risque :** sorts payés avec les PV du Cœur, plus forte quand la Corruption est haute, avatar au corps à corps.
- **Invocations :** moins de tours, mais des créatures-constellations qui bloquent le chemin.
- **Avatar fort :** nombre de tours limité, avatar qui monte en niveau.
- **Vide / chemin :** peut réorienter des segments du chemin, ce qui ajoute une part de labyrinthe.

---

## 8. Reliques, consommables, malédictions

- **Fait en P2** (`content/relics/`, une relique par fichier) : six reliques « bizarres », toutes ajoutées **sans toucher aux systèmes**, en passant seulement par le TriggerBus et les effets possédés :
  - Dent de Creux : chaque fuite rapporte 10 Lueur ;
  - Sablier inversé : la première vague avance à moitié vitesse ;
  - Braises obstinées : les tirs droits du Brasier deviennent chercheurs ;
  - Glas : chaque mort ralentit les Creux autour ;
  - Œil du Cartographe : +1 case de portée, −15 % de dégâts ;
  - Lune affamée : toutes les 25 victimes, le Cœur regagne 1 PV.

  En attendant les reliquaires (P3), on les équipe depuis le panneau de debug.

- **Reliques :** effets passifs qui modifient les règles de la run. Environ 20 dans la démo. Exemples :
  - Astrolabe fêlé : +1 choix dans les reliquaires Rares.
  - Sablier inversé : la première vague de chaque combat se joue au ralenti.
  - Dé pipé : les Osselets ne peuvent plus faire 1-1.
  - Dent de Creux : chaque fuite rapporte de la Lueur.
- **Consommables :** des fioles à usage unique en combat, souvent lâchées par les Porteurs. Environ 5 dans la démo.
  - **Fait en P7.5** (`content/vials.ts`, `sim/systems/vials.ts`) : cinq fioles (braises, givre, lumière, étoiles, soin), chacune une rafale sur tous les Creux (la même donnée que le Rite). La Nuit en porte trois au plus, d'un combat à l'autre ; un bouton par fiole dans le panneau de droite. Un Porteur tué laisse une fiole tant qu'un emplacement est libre, sinon un reliquaire commun. Le Colporteur en vend une (30 Éclats). La sauvegarde passe en version 3.
- **Fait en P7.4** : vingt reliques. Celles qui ne font que prêter des modificateurs tiennent en une ligne grâce à deux fabriques (`towerRelic`, `hollowRelic` dans `sim/relics.ts`) : Couronne de braises, Lanterne de givre, Verre d'orage, Compas stellaire, Cœur de verre, Miroir de lune (écho), Voile de deuil, Racine de fer, Bougie noire (deux prêts). Les autres passent par le TriggerBus : Écailles dorées (Lueur à chaque vague), Encrier (mana par victime), Halo brisé (Lueur par réaction), Cloche du pèlerin (première fuite de chaque vague épargnée), Poussière de comète (toutes les 20 victimes, frappe tous les Creux). Les reliques d'effet de run (Astrolabe fêlé, Dé pipé) viendront avec leurs points d'extension.
- **Malédictions :** effets négatifs persistants, retirables chez le Colporteur ou à un Autel.
  - **Fait en P3** (`content/curses/`, une par fichier) : elles se portent en combat comme des reliques (même `defineRelic`, mêmes points d'extension). Trois pour l'instant : Lentille fêlée (−10 % de portée des tours), Ténèbres agitées (Creux +10 % de vitesse), Lourd tribut (chaque fuite coûte 1 PV de plus). La barre de la run les affiche, avec leur effet au survol.

---

## 9. Économie

Valeurs indicatives, toutes stockées dans les données et à équilibrer avec la simulation headless.

- **Lueur :**
  - Départ d'acte : 150, plus le Reflux.
  - Coût d'une tour : 50 à 120 ; chaque amélioration coûte environ ×1,5.
  - Gains : 1 à 10 par kill ; fin de vague : 20 + 5 × n ; bonus d'appel anticipé.
- **Éclats :**
  - Gains : combat 15 à 25, élite 40, boss 100.
  - Prix indicatif : un reliquaire Rare coûte environ 75 chez le Colporteur.
- **Poussière d'étoile :** gagnée en fin de run, selon les actes, les élites et les boss vaincus.

---

## 10. Méta-progression

- **Hub, l'Astrarium :** un seul écran, une horloge astronomique avec une rosace en vitrail. Les stations sont cliquables (le joueur ne s'y déplace pas) :
  - **Observatoire** : lancer une run (Astromancien et Cercle).
  - **Mécanisme** : talents.
  - **Atlas** : codex, bestiaire, tables de butin.
  - **Archives** : journal du récit.
  - **Défi de la Nuit** : défi quotidien.
  - **Options.**
- **Fait en P8.1** : le titre mène à l'Astrarium (`render/hub/astrariumView.ts` : anneaux et heures gravés, rosace de vitrail, anneau d'étoiles et aiguille qui tournent lentement). L'Observatoire commence ou reprend une Nuit ; les Options et le départ vers le titre sont à l'opposé. Chaque fin de Nuit rapporte de la **Poussière d'étoile** (`run/stardust.ts`, barème en données : 5 par combat gagné, 15 par élite, 50 par boss, 30 pour une Nuit gagnée), affichée à l'écran de fin et gardée dans le profil (sauvegarde de run en version 4 : le décompte des combats gagnés).
- **Le Mécanisme**, un arbre de rouages : environ 40 nœuds au total, une douzaine dans la démo. Quatre branches :
  - Rempart : Cœur, défense.
  - Arcanes : mana, sorts.
  - Fortune : reliquaires, Éclats.
  - Cartographie : présages, avatar.

  Les bonus restent modestes (+5 à +10 %) et se paient en Poussière d'étoile.

- **Fait en P8.2** (`meta/talents.ts`, `content/talents.ts`) : douze talents en quatre branches (Rempart : Cœur et Lueur de départ ; Arcanes : mana ; Fortune : prix du Colporteur, garantie des reliquaires, Éclats ; Cartographie : présages, vitesse et aura de l'avatar), chacun demandant le précédent de sa branche, payés en Poussière (40, 90, 140). Un talent est une donnée qui modifie la configuration de la Nuit avant son départ (le mana passe aux règles de chaque combat). La station du Mécanisme les présente par branche.
- **Déblocages par jalons :** par exemple « Gagner un combat avec 4 tours de Givre » ajoute la Cloche Gelée aux tirages. Une partie du contenu est verrouillée au départ, ce qui simplifie les premières runs et sert d'onboarding.
- **Fait en P8.3** (`meta/milestones.ts`, `content/milestones.ts`) : six jalons gardent une partie du butin hors des reliquaires : les dernières tours de chaque école (un combat gagné avec 4 tours de l'école), Comète, Bougie noire et Poussière de comète (une première Nuit terminée), Marée de Lueur et Cloche du pèlerin (une Nuit gagnée), Miroir de lune (une Nuit finie à 50 de Corruption). Un jalon atteint est gardé dans le profil ; la carte et l'écran de fin disent ce qui vient d'entrer dans les reliquaires.
- **Fait en P8.4** (`meta/dialogues.ts`, `content/dialogues/`, `app/hubFlow.ts`) : 53 répliques, une par fichier de personnage, dites par l'Horlogère, le Cartographe aveugle, le Colporteur et le Captif. Chaque réplique est une donnée : conditions (Nuits terminées ou gagnées, issue et Astromancien de la dernière Nuit, jalons, répliques déjà entendues), priorité, usage unique ou non. Chaque personnage a une réplique de repli qu'il peut toujours dire. Le récit avance par couches (§2.2) : le Captif ne dit sa réplique suivante qu'une fois la précédente entendue, et seulement après assez de Nuits. Dans le hub, un repère signale qui a du nouveau à dire ; l'Horlogère parle d'elle-même en entrant quand elle a du nouveau. La station des **Archives** garde les répliques uniques déjà entendues, dans l'ordre où elles ont été dites.
- **Fait en P8.5** (`meta/atlas.ts`, `app/atlasBridge.ts`) : la station de l'**Atlas** a cinq pages : tours, sorts, reliques, Creux et reliquaires. Une entrée s'ouvre la première fois qu'on la rencontre (à la fin de chaque combat : les Creux venus sur le sanctuaire et ce que porte le Grimoire) et reste ouverte de Nuit en Nuit ; fermée, elle ne montre que sa rareté. La page des reliquaires est ouverte dès le départ (§6, éthique) : ce que donne chaque étoile de combat (la rareté de ces reliquaires est désormais une donnée, `rewards.reliquaries`), la garantie de rareté, la montée avec la Corruption, et pour chaque rareté ses sceaux, ses choix et les objets qu'elle peut contenir.
- **Cercles** (après la démo) : environ 15 niveaux cumulatifs (par exemple Cercle 1 : les élites ont +1 affixe ; Cercle 2 : Cœur −5…).
- **Défi quotidien** (après la démo) : la graine dépend de la date UTC ; Astromancien et modificateurs imposés ; score local, puis classement Steam.
- **Mode sans fin** (après la démo) : continuer après le boss final.
- **Atlas :** les entrées se débloquent à la première rencontre et distillent le lore.

---

## 11. Direction artistique : « Atlas céleste vivant, touches de vitrail »

Tout est généré en code, sans aucun fichier image.

- **Le monde :**
  - Fond : nuit indigo, grain de vélin, grille de coordonnées célestes gravée.
  - Tracés : lignes or et argent, hachures de gravure, filigranes.
  - Lumière : douce, celle des étoiles et des dieux (halo, scintillement). Le bloom est réservé aux sources de lumière.
  - Chemin des ennemis : une **ligne de constellation** (pointillés de lumière stellaire, une étoile à chaque virage). Pas de bande opaque, pour que l'atlas reste visible et que l'effacement par les Creux se voie.
- **Les Creux :**
  - des corps d'encre noire aux bords qui bouillonnent (bruit procédural), avec des yeux d'étoiles mortes ;
  - pas de détails trop fins (pattes, piques, fumées, gueule), illisibles à la taille du jeu ;
  - ils **effacent** les lignes de l'atlas sous eux et laissent une **traînée d'encre cumulative** : un Creux isolé assombrit à peine la carte, une meute y creuse une cicatrice noire, qui se résorbe avec le temps. Réglages validés dans l'aperçu : constantes de `render/combat/inkTrail.ts`.
- **Les designs :** chaque tour et chaque ennemi a sa propre silhouette, dans l'univers mais sans se limiter à des instruments : bête, statue, arme-relique, esprit, créature, objet sacré… Chacun est une **recette visuelle** en code qui varie selon :
  - le niveau (plus d'ornements, plus de lumière) ;
  - la branche (une silhouette transformée) ;
  - le rang :
    - ★1 : gravure argent ;
    - ★2 : gravure or, anneau d'or et étoiles de rang plus grandes, cernées avec un halo ;
    - ★3 : traits gravés en vitrail (bandes de couleurs joyau à arêtes nettes), étoiles de rang **pleines en vitrail**, et l'**emblème de l'école en vitrail** derrière la tour ;
    - les étoiles de rang, une par rang sur le socle, restent lisibles sans la couleur ;
  - une graine par instance (micro-variations).
- **Une tour, ce sont trois couches**, de l'arrière vers l'avant :
  - le **halo** de rang, cuit à part : anneau d'or au rang ★2, emblème d'école au rang ★3 (éclat au tir, ascension, flottement) ;
  - le **corps fixe**, cuit une seule fois par état ;
  - les **lumières animées** partagées par toutes les tours : flammes qui crépitent, lueur additive qui vacille, éclair au tir.

  Animer chaque tour image par image coûterait trop de mémoire. Le balancement des lanternes et les braises qui s'élèvent sont **faits en P5.3** : une partie suspendue (la chaîne et la cage de la lanterne) est cuite à part et oscille autour de son crochet, sa flamme avec elle ; quelques braises montent de chaque flamme, dérivent et s'éteignent en boucle (`render/embers.ts`).

- **Emblèmes d'école (rang ★3).**
  - Chaque école a un emblème, découpé en vitrail derrière ses tours ★3 :

    | École   | Emblème                                  |
    | ------- | ---------------------------------------- |
    | Brasier | flamme                                   |
    | Givre   | flocon à six branches                    |
    | Orage   | éclair                                   |
    | Sang    | goutte                                   |
    | Vide    | éclipse (anneau sombre bordé de lumière) |
    | Aube    | soleil levant                            |

  - L'emblème est une **mandorle** plus grande que le personnage : son contour reste visible autour de lui.
  - Ses verres sont des **nuances de la couleur de l'école**, calculées à partir de cette seule couleur.
  - Son **contour est en vitrail**, peint exactement comme les traits ★3 de la tour (même peinture, même cadre) : les bandes de couleur se prolongent de la tour à l'emblème.
  - Chaque emblème est dessiné avec la **première tour de son école** (la flamme existe déjà).
  - **Fait en P5.4** : flocon (Givre), éclair (Orage) et soleil levant (Aube), avec la Veilleuse de Givre, le Paratonnerre Votif et le Méridien.
- **Fait en P5.4 — toutes les tours de la démo ont leur recette** (`render/art/recipes/towers/`), sur un kit commun (`statueKit.ts` : partie pleine ombrée à la gravure, trait, verre, polygones, étoiles) : Veilleuse de Givre (veilleuse voilée levant un cristal), Paratonnerre Votif (tige de fer aux ex-voto), Loup de Lune Pâle (loup assis hurlant à un croissant), Harpe des Vents (lyre sur colonne), Oiseau-Tonnerre (oiseau perché aux ailes en éclairs), Lancier de Glace (chevalier à la lance de glace), Salamandre Couronnée (salamandre couronnée sur un rocher), Encensoir (encensoir suspendu à une potence, qui se balance), Œil du Soleil Noyé (œil-soleil dans une arche), le Méridien (obélisque à sphère armillaire), Roue des Augures (roue de fortune sur chevalet). Les niveaux ajoutent des ornements ; les branches changent un élément de la silhouette. L'atelier de la galerie montre une tour au choix : `?view=atelier&tower=frost_vigil`.
- **Le vitrail, réservé aux moments sacrés :** rituel des reliquaires, objets divins, introductions des boss, rosace du hub, transitions entre actes.
- **Palette** (jetons nommés) :
  - Nuit indigo, Vélin sombre, Or gravé, Argent, Encre (pour les Creux).
  - Écoles : Brasier ambre et vermillon, Givre bleu glacier, Orage blanc-violet, Sang carmin, Vide violet-noir, Aube rose-or.
- **Animation et « juice » :**
  - Tours : lumières vivantes au repos (flammes, lueur), éclair de la source de lumière au tir.
  - Impacts : flash, nombres de dégâts, léger tremblement d'écran (désactivable).
  - Morts : les ennemis se dissolvent en gouttes d'encre et en poussières d'étoile.
  - Ralenti sur le coup fatal d'un boss.
  - **Fait en P9.3** : les coups critiques font monter leur montant au-dessus de l'ennemi (`render/combat/floatingNumbers.ts`, textes bitmap tirés d'une réserve de 48) ; le coup fatal du boss ralentit le temps au quart pendant 1,2 s (`app/combatSession.ts`), simulation comprise. Le tremblement d'écran est fait en P9.1.
- **Accessibilité :** option de réduction des flashs, tremblement d'écran désactivable, rareté lisible sans les couleurs (nombre de sceaux, formes).
- **Outillage :** une **galerie visuelle** de développement, `/tools/gallery/` avec `npm run dev`, hors du build de prod. Elle a deux vues :
  - **En jeu (taille réelle)** : le vrai combat (simulation et scène du jeu) sur le sanctuaire de l'acte 1, avec les zones du HUD. Des tours sont posées d'office, à tous les stades et rangs, en ligne, en colonne et en bloc 2×2 pour juger leurs chevauchements ; les vagues s'enchaînent en boucle ;
  - **Atelier** : tous les états d'une recette (tours, puis chaque Creux et l'avatar), avec zoom (`?view=atelier&zoom=4`) ;
  - **Stress** : la scène de stress fixe avec l'overlay de performance (`?view=stress`, voir §14.12 et `docs/perf-log.md`).

  Des réglages permettent de faire varier la graine, la vitesse du combat (×1 à ×3), le HUD et le mouvement des emblèmes ★3.

---

## 12. Audio (100 % code)

- **Bruitages :** synthétiseur paramétrique avec un preset par événement, une variation aléatoire de hauteur, un limiteur de voix et du ducking.
- **Musique générative :** ambiance céleste sombre (drones, cloches et harmoniques de verre, nappes proches d'un chœur, percussions rares).
  - Des **couches** pilotées par l'intensité : calme, montée, vague, boss.
  - Une gamme et une tonalité par acte.
  - Un motif sonore par sceau brisé pendant le rituel, qui monte avec la rareté.
  - Un thème de boss.
- Tone.js pour la musique et bruitages pré-synthétisés au chargement, derrière un `AudioService` (voir §14.11).

---

## 13. UX et interface

- Résolution minimale 1280×720, format 16:9 avec bandes noires si besoin, mise à l'échelle jusqu'à la 4K.
- **HUD :**
  - En haut : Cœur, Lueur, vague, vitesse.
  - En bas : barre de construction (tours du Grimoire).
  - À droite : sorts et mana.
  - Portrait de l'avatar, et panneau de prophétie pour Aléa.
- **Info-bulles riches :** les mots-clés sont survolables et renvoient au lexique.
  - **Fait en P2** : survoler une tour de la barre de construction, un sort ou une branche ouvre une info-bulle avec la description, l'archétype et les **valeurs en direct**. Pour une tour, ce sont :
    - les dégâts par coup, la cadence, la portée, la chance de critique ;
    - ses propriétés (perçant, en cloche, éventail…) et les statuts qu'elle applique.
  - Les valeurs viennent de la simulation (`sim/summary.ts`), avec tous les modificateurs : niveaux, rang, résonance, reliques. Une tour à construire ou une branche est prévisualisée hors des Soutiens.
  - Dans une description, `{status:burn}` devient un mot-clé survolable qui donne la description du statut.
  - Le panneau de la tour sélectionnée montre ses chiffres réels, Soutiens compris.
- **Contrôles** (tous modifiables) :

  | Action                    | Touche                         |
  | ------------------------- | ------------------------------ |
  | Construire / sélectionner | Clic gauche                    |
  | Déplacer l'avatar         | Clic droit                     |
  | Sorts                     | Q, W, E, R (position physique) |
  | Capacité de l'avatar      | F                              |
  | Pause                     | Espace                         |
  | Vitesse                   | 1, 2, 3                        |
  | Améliorer / vendre        | U / S                          |
  | Annuler                   | Échap                          |

- **Options :** volumes, vitesse du rituel, tremblement d'écran, flashs, langue, raccourcis.
- **Fait en P9.1** (`app/settings.ts`, `render/combat/combatScene.ts`) : les options gèrent les trois volumes, la lueur (bloom coupé, bas ou haut), la densité des étincelles (25 à 100 %), la réduction des flashs (plus pâles et plus petits), le tremblement d'écran et le rituel rapide (sceaux trois fois plus vite). Le tremblement (`render/combat/screenShake.ts`) secoue le sanctuaire sur les coups lourds : fuite, phase et brèche du boss, Rite, explosions, doubles des Osselets ; il s'apaise en temps réel. L'aspect du combat s'applique au combat suivant. La langue et les raccourcis viendront avec la traduction française.
  - **Fait en P6.3** : un écran d'options, depuis le titre, règle les volumes général, de la musique et des bruitages ; chaque réglage s'entend aussitôt et se sauvegarde avec les paramètres. Le reste des options vient avec le polish (P9).
- **Onboarding :** tutoriel intégré à la première run avec Merid, et contenu restreint au départ.
- **Fait en P9.2** (`meta/hints.ts`, `app/hints.ts`) : l'Horlogère donne une courte consigne la première fois que vient chaque moment clé : la carte, le premier combat (construire, la Lueur, appeler la vague), les deux premières vagues (l'avatar au clic droit, la pause active, les sorts ; puis les améliorations et les branches), la première fuite, le premier reliquaire, la première visite et la première Corruption. Une consigne n'est donnée qu'une fois (le profil les garde) ; en combat, elle met la partie en pause, et la fermer la relance. Le contenu restreint au départ, ce sont les jalons de P8.3.

---

## 14. Architecture technique

### 14.0 KISS, DRY, SRP avant tout

Ces trois principes **priment sur tout le reste**, performance comprise, sauf mesure prouvant le contraire. Toute PR qui les enfreint est refusée.

- **KISS (rester simple) :**
  - On écrit la solution la plus simple qui satisfait le besoin **actuel**. Pas de couche d'abstraction ni de paramètre « pour plus tard ».
  - Fonctions courtes et lisibles. On préfère des données à une hiérarchie de classes, et la composition à l'héritage (aucun héritage de plus d'un niveau).
  - Chaque système d'architecture (§14.6) est introduit **par étapes** : on ajoute une phase au pipeline de dégâts, ou un type de hook, seulement quand un contenu réel en a besoin.
  - Pas de dépendance si quelques lignes suffisent.
- **DRY (une seule source de vérité) :**
  - Chaque règle de jeu, valeur d'équilibrage, couleur, clé de texte et comportement existe **à un seul endroit**.
  - Les tours, ennemis, sorts et reliques réutilisent les archétypes et les effets partagés (§4.4).
  - Les jetons de design (palette, rayons, durées d'animation) sont définis une seule fois en TS, et exportés vers les variables CSS au démarrage pour être partagés entre Pixi et l'interface.
  - Une abstraction est créée **dès qu'un deuxième usage réel apparaît**, jamais par anticipation. C'est ainsi que KISS et DRY cohabitent.
- **SRP (une responsabilité par module) :**
  - Un fichier ou une fonction n'a qu'une raison de changer. Par exemple, `targeting.ts` choisit les cibles et ne touche jamais aux dégâts ; une recette visuelle dessine et ne connaît pas les statistiques ; un écran Preact affiche et passe des commandes, sans aucune règle de jeu.
  - Les couches (`core`, `sim`, `run`, `meta`, `content` d'un côté ; `app`, `render`, `ui`, `audio`, `input`, `platform`, `dev` de l'autre) ont des frontières vérifiées par le lint.
- **Contrôles automatiques dans le job CI `check` :**
  - ESLint : taille des fichiers et des fonctions, complexité, profondeur, nombre de paramètres (au-delà, on passe un objet), frontières entre couches et déterminisme des couches pures. Les seuils vivent dans `eslint.config.js`, seule source de vérité.
  - **jscpd** (détection de copier-coller) : le check échoue au-delà du seuil défini dans `.jscpd.json`.
- **Revue humaine :** le modèle de PR contient une checklist explicite KISS, DRY et SRP. Le fichier `CLAUDE.md` à la racine du dépôt reprend ces règles pour que chaque session de développement assistée les applique. Le détail se trouve dans `docs/conventions.md`.

### 14.1 Cinq principes d'architecture

1. **Couches pures.** `src/core`, `src/sim`, `src/run`, `src/meta` et `src/content` n'importent jamais Pixi, Preact, le DOM, Web Audio ni les couches de présentation, et n'utilisent ni hasard global, ni horloge, ni maths approximées (`Math.sin`, `hypot`, `**`…). Une règle ESLint de frontières l'impose. C'est ce qui permet les tests, la simulation sans rendu (headless), les replays et un port Electron peu coûteux.
2. **Toute action de jeu est une `Command`** horodatée au tick (clavier, souris et boutons Preact passent tous par la même file). On obtient ainsi déterminisme et replays.
3. **Le contenu, c'est des données typées et des hooks.** Les systèmes ne connaissent aucune relique ni aucun personnage en particulier.
4. **Le rendu et l'audio consomment des `FxEvent`** produits par la simulation. Ils ne modifient jamais l'état de jeu.
5. **Toute API du navigateur passe par `platform/`** (stockage, succès, plein écran), pour préparer Electron et Steam.

### 14.2 Stack et dépendances

- **TypeScript 6.0.x** strict (avec `noUncheckedIndexedAccess`). TypeScript 7 est exclu tant que typescript-eslint ne le supporte pas (`<6.1`) ; Dependabot est configuré pour ne pas le proposer.
- **Vite 8**, **PixiJS 8.23+**. **pixi-filters** (bloom, rayons de lumière) seulement quand le rendu final en aura besoin (P5).
- **Preact 11** et **@preact/signals** pour l'interface DOM, en CSS modules avec les jetons de design de `core/tokens.ts` (pas de Tailwind). Le JSX passe par le `jsxImportSource` de `tsconfig`, sans `@preact/preset-vite` ni Babel (KISS).
- **Tone.js 15** pour la musique générative, chargé à la demande au premier geste (hors du premier téléchargement) ; les bruitages sont synthétisés directement avec Web Audio.
- **localStorage** pour les sauvegardes (elles pèsent bien moins que le quota ; pas de couche IndexedDB, KISS).
- Outillage : **Tweakpane 4** (avec `@tweakpane/core` pour les types) pour le panneau de debug et la galerie, **Vitest 5**, **ESLint 10** (typescript-eslint strict), Prettier, jscpd.

### 14.3 Arborescence

```
src/
  main.ts       # point d'entrée : jetons CSS, jeu, interface, outils de dev
  app/          # game (câblage, boucle de frame), flow (titre, carte, combat, fin de Nuit), combatSession (monde + scène d'un combat),
                # combatInput (souris → commandes),
                # playerHand (ce que tient le joueur : visée ou tour sélectionnée ; amélioration et vente),
                # settings, loopControls, uiBridge (état → signals) ; plus tard : GameFlow (machine à états)
  core/         # PUR : rng, fixedLoop, tokens, vec2, polyline, intercept (visée anticipée), dispatch (tables de handlers typées), gridPath (A* sur la grille),
                # trig (cosinus déterministe) ;
                # plus tard : TypedEmitter, Pool, ids
  sim/          # PUR et DÉTERMINISTE : world, grid, definitions (types du contenu), commands, fxEvents, hash,
                # spawn, queries (ciblage), damage (pipeline : armure, dégâts subis, décharge ; mana des kills),
                # actions (damage, applyStatus, zone), statuses (piles, durée, transformation), reactions (par paire de statuts),
                # enemyStats (stats des ennemis modifiées par leurs statuts),
                # cooldown (rythme d'attaque partagé par tours et avatar), headless (combat joué depuis un script de commandes),
                # stats (modificateurs, §14.6), towerStats (stats dérivées des tours, recalculées quand la disposition change),
                # towerStages (stade et définition effective d'une tour, rang de son type), towerProgress (amélioration, vente, rang),
                # resonances (paliers d'école), triggers (TriggerBus), layout (layoutChanged : résonances puis stats),
                # traits (traits d'ennemis, affixes et phases de boss), owned (effets possédés : modificateurs globaux,
                # transformations de tours, compteurs), relics (équiper, retirer) ;
                # systems/ : waves, movement (archétypes marcheur, volant), leaks, building, towers, projectiles,
                # avatar (déplacement A*, tir partagé avec le Tireur), spells (mana, temps de recharge, sorts de zone) ;
                # systems/zones (zones persistantes) ; archetypes/towers/ : shooter (et artillery, qui tire pareil
                # avec un projectile en cloche), chain, pulse, cone, beam ; à venir en P2 :
    systems/    # spawn, movement, targeting, towerAttack, projectiles, status, avatar, spells, waves, economy, leak
    archetypes/
      towers/   # shooter, chain, beam, cone, pulse, artillery, support (un fichier par archétype, réutilisé par toutes les tours)
      enemies/  # walker, flyer, swarm, boss (un fichier par archétype, réutilisé par tous les ennemis)
    actions/    # effets partagés : damage, applyStatus, createZone, chain, knockback, spawn, modifyStats
    traits/     # traits d'ennemis combinables, affixes compris : invisible, phase, split, aura, saboteur, dispel, carrier, spawner, openBreach, inkErase, regen…
    effects/    # stats+modifiers, statuses, reactions, damagePipeline, triggerBus, derived (résonances, liens, auras)
    spatial/    # UniformGrid (le chemin, lui, utilise core/polyline)
  run/          # PUR (P3) : definitions (actes, Grimoire, récompenses), constellation (génération de la carte), runState (Nuit,
                # déplacements), combatSetup (combat d'une étoile), waves (vagues d'une étoile), rewards (butin),
                # reliquaries (contenu, garantie, fusions) ;
                # à venir : nodes, sanctuary, terrainMods, sigils, corruption, reliquaries+pity, merchant, prophecy
  meta/         # (P8) profile, talents, unlocks, storyFlags, codex, circles, daily
  content/      # PUR, données seules : towers/, enemies/ et relics/ (un fichier chacun, inscrit tout seul via registry.ts), affixes,
                # acts/ (constellations des actes), run (Grimoire de départ),
                # progression, statuses, reactions, resonances, avatars, spells,
                # sanctuaries, waves, combat ; plus tard : towers/ spells/ relics/ statuses/ characters/ events/ dialogues/
  render/       # createRenderer, layout (1920×1080, cases de 64 px, HUD, placement au sol), atlasBackground, constellationPath,
                # towerView (corps + lumières), towerHalo (halo de rang animé), creatureView (Creux animés),
                # avatarView, projectileView, visuals (id de visuel du contenu → recette ; obélisque provisoire pour une tour
                # sans recette propre), effects (halo, flammes), flicker ;
                # plus tard : layers, shaders/, filters/
    map/        # constellationView (carte de l'acte, étoiles cliquables)
    combat/     # combatScene (assemblage, FxEvent → effets), sanctuaryGround (terrain, chemin, Brèche, Cœur),
                # entityViews + viewPool (une vue par entité simulée, interpolée), combatFx (éclats, chaînes, ondes), inkTrail,
                # particles (étincelles et poussière d'étoile : un ParticleContainer, pool fixe en anneau),
                # supportLinks (fils de constellation entre un Soutien et les tours qu'il renforce), fxHandlers (événement → effet),
                # aimPreview (aperçu de visée), beams (rayons), zoneViews (zones au sol)
    art/        # artKit (gravure, hachures, shadeVolume, halo, étoiles), visual, bake, textureCache,
                # towerFrame (socle, lumières), towerRank (métal, halo, étoiles de rang), inkCreature,
                # motifs, stainedGlass, emblems, voronoi, noise, geometry
      recipes/  # towers/ (penitentLantern, penitentLanternHead, penitentLanternShape ; greyboxTower, provisoire jusqu'en P7),
                # enemies/ (prowler, colossus, inkCrow), avatars/ (astromancer, provisoire jusqu'en P4), fx
  ui/           # Preact : App, hud/ (TopBar, ResonanceChips, BuildBar, SpellPanel, SelectionPanel, AimButton, Tooltip, RichText, Facts, Toast,
                # OutcomeOverlay, LoopIndicator), store (signals, UiActions),
                # applyCssTokens (jetons et zones du HUD en variables CSS), styles/ ; plus tard : screens/, components/, tooltips/
  audio/        # audioService (contexte, bruitages, musique), sfx (recettes), intensity (directeur d'intensité du combat),
                # music/ : theme (mode et tonique par acte), layers (mixage selon l'intensité), generativeMusic (Tone.js)
  i18n/         # i18n.ts (t(), nombres via Intl, pseudo-locale de dev), locales/en.json (fr plus tard) ; plus tard : pluriels
  input/        # bindings (actions ↔ touches physiques : pause, vitesses, Échap, sorts Q W E R), keyboard (écoute du clavier) ; plus tard : contextes par écran
  save/         # saveSlot (enveloppe versionnée, migrations, copie de secours)
  platform/     # storage (interface + mémoire), web/localStorageBackend ; electron/ plus tard
  dev/          # debugPanel (DEV uniquement, import dynamique), perfMonitor (overlay de performance) ; plus tard : replay
tools/gallery/    # galerie visuelle (page Vite séparée, hors build de prod) : vues « En jeu », « Atelier » et « Stress »
tools/sim-runner/ # simulation headless pour l'équilibrage : main (CLI vite-node), report (CSV par vague), builds/ (scripts JSON)
docs/             # GDD.md (ce document), conventions.md, perf-log.md ; plus tard : art-bible.md, lore.md…
```

Les tests (`*.test.ts`) sont placés à côté du module qu'ils testent.

### 14.4 Boucle de jeu

- **Simulation à pas fixe de 60 Hz.** Les vitesses x2 et x3 exécutent 2 ou 3 fois plus de ticks par frame ; on n'agrandit jamais le pas de temps. Plafond de 4 à 6 ticks par frame : sur une machine lente, le jeu ralentit au lieu de geler.
- **Pause :** aucun tick n'est simulé, mais le rendu, l'interface et les animations au repos continuent. Les commandes de construction s'appliquent immédiatement.
- **Rendu interpolé** entre la position précédente et la position courante. Le ticker de Pixi fournit les frames : à chaque frame, `FixedLoop` décide combien de ticks simuler, puis Pixi dessine (pas de boucle `requestAnimationFrame` maison, KISS).
- Les unités de la simulation sont des **cases** (nombres flottants). Résolution logique de rendu : 1920×1080.

### 14.5 Modèle d'entités

- Pas d'ECS générique. On utilise des **pools typés** par sorte d'entité (`Enemy`, `Tower`, `Projectile`, `Zone`, `Avatar`, `Pickup`) : des objets simples stockés dans des tableaux denses (suppression par échange avec le dernier élément), et des systèmes `(world) => void` appelés dans un ordre fixe.
- Les cibles sont référencées par `targetId` et validées à chaque usage (`id === targetId && alive`). Les ids ne sont jamais réutilisés pendant un combat.
- **Séparation clé :**
  - `SanctuaryState` est persistant et sérialisable : plan, tours, niveaux, branches, terrain.
  - `CombatWorld` est transitoire : il est reconstruit à chaque combat, et son résultat est réécrit dans le sanctuaire.

  L'autosave à chaque nœud n'a donc jamais à sérialiser un combat en cours.

- **Ciblage :**
  - Une `UniformGrid` avec des cellules d'une case, reconstruite à chaque tick sans allocation, **le jour où la scène de stress l'exige** : en P1, les recherches linéaires suffisent (voir `docs/perf-log.md`).
  - Chaque ennemi connaît sa `distanceToCore`, ce qui donne directement les modes Premier et Dernier, même avec plusieurs chemins.
  - Les tours ne recherchent une cible qu'à 10–20 Hz, ou dès que leur cible meurt.

### 14.6 Effets, modificateurs et hooks (le cœur de la variété)

- **Stats :** des modificateurs `{ stat, op: add | increased | more | override, value }` (`sim/stats.ts`).
  - Formule : `(base + Σadd) × (1 + Σincreased) × Π(1 + more)` ; un `override` remplace tout.
  - Le résultat est mis en cache et recalculé seulement quand un modificateur change : les stats des tours (`range`, `damage`, `attackSpeed`) sont dérivées dans `sim/towerStats.ts` à chaque changement de disposition. Depuis P2, leurs modificateurs viennent des Soutiens à portée ; résonances, niveaux et reliques s'y ajouteront.
  - La provenance (`sourceId`) et les sélecteurs (par exemple `{ kind: 'tower', school: 'pyre' }`) viendront avec les reliques et l'inspecteur « pourquoi cette stat ».
- **Statuts** (`content/statuses.ts`), en pure donnée : `defineStatus({ school, duration, maxStacks, modifiers, damagePerSecond, becomes, discharge })`.
  - Chaque application ajoute une pile, jusqu'au maximum, et relance la durée.
  - Les modificateurs `add` et `increased` sont multipliés par le nombre de piles.
  - `becomes` : une fois au maximum de piles, le statut devient un autre (Ralenti devient Gelé).
  - `discharge` : le prochain coup direct saute sur l'ennemi voisin, puis le statut s'arrête (Électrisé).
  - Des hooks `onApply`, `onTick` ou `onExpire` viendront seulement si un statut ne s'exprime pas en données.
- **Réactions** (`content/reactions.ts`) : `defineReaction({ requires: ['burn', 'frozen'], consumes, actions, radius })`.
  - Elles sont indexées par paire de statuts, ce qui donne une recherche en O(1).
  - Une réaction retire ses statuts **avant** de frapper, et en retire toujours au moins un (vérifié par un test). Une chaîne de réactions finit donc forcément.
- **TriggerBus :** un bus d'événements synchrone et typé (`enemyKilled`, `damageDealt`, `statusApplied`, `reactionTriggered`, `waveStart`, `towerPlaced`, `layoutChanged`, `nodeEntered`, `reliquaryOpened`…).
  - Fait en P2 dans `sim/triggers.ts` : hooks par type d'événement, triés par priorité, `removeByOwner`, profondeur maximale de 8.
  - Types en place : `enemyKilled` (résonances, traits de mort, reliques), `enemyLeaked` et `waveStarted` (reliques). Les autres types arrivent avec le contenu qui les écoute.
  - `layoutChanged` est un appel direct (`sim/layout.ts`) tant qu'aucun hook ne l'écoute.
  - Chaque handler a une priorité et un propriétaire ; `removeByOwner` retire tous ceux d'un propriétaire d'un coup.
  - Une profondeur maximale de 8 empêche les chaînes de réactions infinies.
- **Pipeline de dégâts par phases :** base → flat → increased → more → crit → résistances → bouclier → final. Chaque phase accepte des hooks, et un seul `DamageContext` est réutilisé pour éviter les allocations.
  - Les phases arrivent avec le contenu qui les utilise (`sim/damage.ts`). Aujourd'hui :
    - les dégâts de la tour (stat `damage`) ;
    - l'armure, pour les coups directs, sans descendre sous 1 ;
    - les dégâts subis de la cible (Gelé) ;
    - puis la décharge (Électrisé).
  - Les dégâts dans le temps ignorent l'armure.
- **État dérivé** (résonances, liens de Merid) : recalculé sur `layoutChanged`, jamais à chaque tick. Les auras de l'avatar sont recalculées à environ 10 Hz.
- **Reliques, talents, prophéties et personnages** sont des propriétaires qui enregistrent des hooks et des modificateurs. Leur état (compteurs) est sérialisable ; au chargement, on ré-enregistre les hooks et on réinjecte cet état.
  - Fait en P2 : `sim/owned.ts`. Un propriétaire peut :
    - accrocher des hooks au TriggerBus ;
    - prêter des modificateurs aux tours (toutes, ou celles d'une école) ou à tous les ennemis ;
    - transformer la définition des tours (après leurs stades) ;
    - tenir des compteurs (des nombres simples).
  - `releaseOwner` retire tout ce qu'un propriétaire a accroché.
  - Une relique est `{ id, equip(world) }` (`sim/relics.ts` : `equipRelic`, `unequipRelic`).
- **Projectiles** (§4.9) : un système `projectiles` dans `sim/systems/` gère les déplacements (ligne droite, tête chercheuse, en cloche) et la collision au premier ennemi croisé.
  - Chaque tour décrit son projectile **par stade**, en données : `{ motion, aim: 'current' | 'lead', speed, persistence, pierce, onHit: actions[], visual }`. Niveaux, branche et rang ★3 surchargent seulement les champs qui changent.
  - Les propriétés ajoutées par reliques et sorts sont des modificateurs sur ces champs.
  - La visée anticipée est calculée par `core/intercept.ts` (testé), qui n'utilise que `sqrt` pour rester déterministe.
- **Contenu :** des fonctions `defineTower`, `defineEnemy`, `defineSpell`, `defineRelic`, `defineCharacter`, `defineTerrainMod`, `defineSigil` et `defineEvent`, typées avec `satisfies`. Elles ne contiennent **aucun texte** : les clés i18n sont dérivées de l'id. Un test `content.validate` vérifie l'unicité des ids, la présence des clés i18n, l'existence des recettes visuelles et sonores, et la cohérence des réactions.

### 14.7 Aléatoire déterministe

- PRNG `sfc32` avec un état sérialisable. Chaque flux est dérivé de la graine de run (`fork(seed, name)`) :
  - `map`, `loot`, `shop`, `events` ;
  - `combat:<acte>:<nœud>` ;
  - `dice`, `crit`, `spawn`, dérivés du flux de combat ;
  - `cosmetic` (rendu uniquement).
- **Le contenu d'un reliquaire est tiré au moment où on l'obtient**, pas à l'ouverture. Cela rend possible la vision d'Aléa, et le butin ne décale jamais l'aléatoire du combat.
- Défi quotidien : graine = `hash('daily:' + dateUTC)`. Un rapport de bug contient `{ version, contentHash, seed, état au début du combat, commandes[] }`.
- Interdits dans `sim/` et `run/` (règle de lint) : `Math.random`, `Date.now`, `performance`, et la trigonométrie native (ses résultats peuvent varier d'un navigateur à l'autre ; on utilise des tables ou des approximations).

### 14.8 Flux de scènes et pont Pixi ↔ Preact

- **Machine à états écrite à la main :** `Boot → Title → Hub → CharacterSelect → Run{ Constellation ⇄ Node(Combat|Elite|Crypt|Merchant|Event|Altar|Boss) → ActTransition } → RunEnd → Hub`. Les sous-états du combat sont `Build`, `Wave`, `Cleared`, `Victory` et `Defeat`.
  - **Fait en P3** (`app/flow.ts`) : Titre → Nuit (carte-constellation ⇄ combat d'une étoile) → fin de la Nuit → Titre. Le Hub (P8) et le choix du personnage (P4) viendront s'insérer.
  - Le combat d'une étoile est construit par `run/combatSetup.ts` : le contenu de l'acte réduit au Grimoire (ses tours et leurs rangs, ses sorts, ses reliques), avec le Cœur stellaire tel que la run l'a laissé.
  - La carte (`render/map/constellationView.ts`) montre les étoiles par type : celles déjà visitées brillent, les atteignables pulsent. Survoler une étoile affiche son présage : type, Maison, influence, familles de Creux.
- **Une seule racine Preact** (`#ui-root`) par-dessus le canvas, avec `pointer-events` activé seulement sur les panneaux. L'échelle de l'interface suit le letterbox 16:9 via une variable CSS.
- **Le pont `app/uiBridge.ts` publie l'état du jeu dans des signals Preact** : des valeurs primitives à chaque frame (un signal ne redessine ses lecteurs que si sa valeur change, ce qui rend inutile un échantillonnage à 10–15 Hz), et les refus de commande à chaque tick, sous forme de toast via une clé i18n. L'interface ne lit jamais directement les pools de la simulation. Dans l'autre sens, elle appelle des `UiActions` (appeler la vague, choisir une tour, rejouer), que l'app traduit en commandes.

### 14.9 i18n, input, sauvegarde, plateforme

- **i18n :**
  - Un wrapper maison (`i18n/i18n.ts`) : `t(key, params)` avec des clés typées depuis `locales/en.json`, et les nombres formatés par `Intl.NumberFormat`. Les pluriels (`Intl.PluralRules`) et le markup d'info-bulle (`{dmg:value}`, `{icon:pyre}`) viendront avec leur premier usage.
  - Les info-bulles affichent les **valeurs calculées en direct**.
  - Le markup de mots-clés est en place depuis P2 (`{status:id}`). Les textes de contenu ont leurs clés `<type>.<id>.name` et `.description`, vérifiées par les tests.
  - Une **pseudo-locale** de dev, 30 % plus longue, révèle le texte codé en dur et les débordements prévisibles en français.
  - **Fait en P9.4** : `?locale=pseudo` (dev seulement) accentue chaque texte, l'allonge d'un tiers et le met entre ⟦ ⟧ ; les marqueurs `{…}` restent intacts. La passe a parcouru le titre, le hub et ses stations, le choix du personnage, la carte et ses présages, le HUD de combat, les info-bulles et le panneau de sélection : aucun texte en dur (le code de l'interface n'en contient pas non plus). Seul débordement trouvé : la description d'un personnage ; les mots longs passent désormais à la ligne partout (`overflow-wrap`).
  - Polices woff2 OFL **auto-hébergées**, couvrant `éèêàçœ`.
- **Input :** `input/bindings.ts` associe les actions aux touches physiques (`KeyboardEvent.code`, raccourcis modifiables) et `input/keyboard.ts` écoute le clavier. Les contextes par écran viendront avec les écrans. Le menu contextuel est bloqué sur le canvas, et Espace ne fait pas défiler la page itch.
- **Sauvegarde :**
  - Format : une enveloppe `{ schemaVersion, data }` (version entière ≥ 1), avec des migrations qui s'enchaînent de version en version. `contentVersion` et `savedAt` seront ajoutés avec leur premier usage (rapports de bug).
  - Robustesse : une sauvegarde illisible ou venant d'une version plus récente est ignorée (valeurs par défaut) ; si le stockage est bloqué (iframe, navigation privée), le jeu tourne sans persistance.
  - Méta et run sont sauvegardées séparément, chacune en 2 copies tournantes. Le contenu est référencé par id texte.
  - Export et import en JSON.
  - **Fait en P3** (`run/save.ts`, `app/nightSave.ts`) : la Nuit est sauvegardée à chaque étape du flux (carte, visite, début de combat, achat chez le Colporteur) et effacée à sa fin. Le contenu n'est pas sauvegardé : la sauvegarde le nomme par id, et une sauvegarde qu'il ne reconnaît plus est ignorée. Un rechargement en plein combat relance le combat de l'étoile depuis le sanctuaire tel qu'il était ; une visite rouverte garde ses achats. L'écran titre propose « Reprendre la Nuit ». Une sauvegarde de version 1 sert de fixture (`app/fixtures/night-v1.json`) : chaque migration future devra la charger.
- **Plateforme :** interface `Platform { storage, achievements, openExternal, setFullscreen, locale }`. L'implémentation web utilise localStorage (via un adaptateur `fromSyncStore` commun avec le stockage mémoire des tests) ; l'implémentation Electron arrivera plus tard (fichiers, Steam Auto-Cloud, succès via `steamworks.js`).

### 14.10 Pipeline d'art procédural

1. **Gravures statiques :** dessinées en Canvas2D sur un `OffscreenCanvas`, puis envoyées à Pixi via une `CanvasSource` (résolution ×2, mipmaps).
   - La cuisson tourne pour l'instant sur le thread principal. Le même code pourra passer dans un **Web Worker**, et en atlas, quand la quantité de textures le justifiera (KISS).
   - Un **cache** (`bakeCached`) ne cuit qu'une fois chaque couple recette + paramètres : les tours et les Creux identiques partagent leurs textures. La graine d'apparence fait partie de la clé : en P1, chaque instance tirera sa graine parmi quelques variantes par état, pour que les textures restent partagées.
   - Les hachures par clip, les halos, les dégradés et l'antialiasing des traits fins y sont fiables.
2. **Vecteurs dynamiques :** `Graphics` Pixi v8 pour le chemin en ligne de constellation (`render/constellationPath.ts`, géométrie dans `core/polyline.ts`), les lignes de constellation de Merid, les portées, le tracé du sigil et l'aperçu de placement.
3. **GPU :** un shader de fond (nébuleuse, étoiles scintillantes, grille céleste qui tourne lentement) rendu à demi-résolution. Le bloom ne s'applique **qu'à la couche lumineuse**. Les ennemis « effacent » le terrain :
   - chacun porte une tache d'effacement cuite sous lui ;
   - la **traînée cumulative** est faite de tampons d'encre très légers qui s'additionnent et s'estompent (validée dans l'aperçu avec des sprites).

   Si le nombre de tampons coûte trop cher, on passera à une `RenderTexture` d'encre persistante, lue par un filtre (à mesurer avec la scène de stress).

   **Fait en P5.1** (`render/combat/lightLayer.ts`, pixi-filters) : les rayons, étincelles, éclats et anneaux forment la couche lumineuse, seule à recevoir le bloom, à demi-résolution sur une zone fixe. Réglage doux (seuil haut, faible intensité) pour rester une lueur d'étoile, jamais un néon. Les flammes et halos des tours gardent leur lueur pré-cuite.

4. **Couches de rendu**, dans l'ordre :
   1. fond
   2. terrain gravé
   3. encre
   4. chemins et lignes de ley
   5. effets au sol
   6. tours
   7. ennemis
   8. projectiles
   9. particules (`ParticleContainer`)
   10. lumière (bloom)
   11. overlays
   12. textes flottants (`BitmapText`)
5. **Recettes visuelles :** `defineVisual({ id, frame, draw(ctx, params) })`. Le cadre (`frame`) donne la taille logique et le point d'ancrage au sol.
   - **ArtKit** (`render/art/artKit.ts`) est la bibliothèque de primitives :
     - `engrave` : trait gravé en 3 passes, avec une peinture de remplacement possible (vitrail) ;
     - `hatch` ;
     - `shadeVolume` : hachures claires côté lumière, encre dans l'ombre ;
     - `glow`, `sparkle`, chemins de base.
   - On ajoute des primitives au fil des besoins réels (KISS).
   - **Pièces partagées (DRY)** :
     - `towerFrame` : socle qui grandit avec le niveau, et assemblage `defineTowerVisual` ;
     - `towerRank` : métal, halo et étoiles de rang, palette joyau commune ;
     - `inkCreature` : corps d'encre, tache d'effacement, yeux ;
     - `motifs` : flamme, soleil rayonnant, braises ;
     - `recipes/fx` : images de flamme, halo, tache d'encre.

     Une tour ne peint que son corps ; un Creux ne définit que sa forme.

   - **Tours = corps + lumières.** Une recette de tour déclare ses **lumières** (`TowerLight` : centre, rayon de lueur, flamme éventuelle). `render/towerView.ts` assemble :
     - le corps cuit ;
     - les flammes animées (images partagées, `FLAME_FRAME_COUNT`) ;
     - la lueur additive qui vacille ;
     - l'éclair au tir.

     Il expose le **point de tir** (première lumière).

   - **Axes de variation :** le niveau ajoute de la densité et des ornements ; la branche change de motif ; le rang passe de l'argent à l'or, puis aux traits, aux étoiles et à l'emblème d'école en vitrail.
   - **Créatures animées :** `INK_FRAME_COUNT` images cuites par graine, assemblées par `render/creatureView.ts` (miroir gauche/droite, hauteur d'impact fournie par la recette) (contour qui bouillonne en boucle parfaite grâce au bruit périodique de `noise.ts`).
6. **Vitrail :**
   - **emblèmes d'école** : silhouette (`art/emblems.ts`) découpée en pièces irrégulières par un pavage de Voronoï maison (`art/voronoi.ts`, testé, sans dépendance), verres en nuances de l'école (`mixColor`), plombs, filet d'or et contre-jour ;
   - étoiles de vitrail à facettes ;
   - traits en bandes joyau à arêtes nettes (`stainedGlassPaint`).

   Le **halo** (anneau ★2, emblème ★3) est cuit à part du corps (`towerHalo`) et animé par `render/towerHalo.ts`.

7. **API à vérifier dans la doc v8 avant de s'appuyer dessus :** upload d'un `ImageBitmap`, `cacheAsTexture`, gradient radial de `FillGradient`, version minimale du nouveau `ParticleContainer`, et noms exacts des options de pixi-filters.

### 14.11 Audio

- **Bruitages :** synthétisés **au chargement** dans des `AudioBuffer`, puis simplement rejoués en jeu (variation de hauteur, limite de voix par catégorie). `NullAudio` sert en headless.
  - **Fait en P6.1** (`audio/synth.ts`, `audio/sounds.ts`, `audio/voices.ts`, `audio/fxSounds.ts`) : un synthétiseur paramétrique (voix sinus, triangle, carré, dent de scie ou bruit, enveloppe, glissement de hauteur, filtre) rend une trentaine de bruitages en données dans des tampons au déverrouillage de l'audio. Chacun a une catégorie (tir, impact, mort, magie, événement, interface) avec sa limite de voix, et une variation de hauteur. L'audio n'écoute que les événements de la simulation : tir selon l'école de la tour (lumière stellaire pour l'avatar), impacts, morts, fuites, vagues, constructions, chaînes, ondes, souffles, sorts, réactions, Rite, capacités, dés, prophéties, refus. Bruitages et musique ont chacun leur bus de volume.
- **Musique :** Tone.js. Couches génératives (drone, nappe, cloches, pulsation, percussions) mixées selon une **intensité** de 0 à 1, calculée depuis la pression ennemie, le boss et les fuites, puis lissée. Gammes phrygienne ou éolienne, avec une graine par acte.
  - **Fait en P6.2** : quatre niveaux d'intensité (calme hors combat, montée entre les vagues, vague selon la pression, boss qui fait jouer toutes les couches dès qu'un boss est sur le terrain), plus le sursaut des fuites. Pendant le rituel, chaque sceau brisé sonne un ton plus haut que le précédent, puis un accord ouvre le reliquaire.
  - **Prototype P1** :
    - l'intensité vient de `audio/intensity.ts` : un plancher selon la phase (entre deux vagues, pendant une vague, combat fini), plus la pression des ennemis pondérés par leur proximité du Cœur, plus un sursaut quand le Cœur est touché ; le tout est lissé sur environ 2 s ;
    - chaque couche entre à son seuil (`audio/music/layers.ts`) ;
    - les notes des cloches viennent du flux aléatoire du thème, donc un acte sonne toujours de la même façon ;
    - la courbe d'intensité est visible dans le panneau de debug.
  - Le boss et l'écran titre viendront avec leur phase.
- L'`AudioContext` est débloqué au clic « Commencer » de l'écran titre.

### 14.12 Outillage et déploiement

- **Vitest :** RNG, empilement des modificateurs, pipeline de dégâts, réactions, garantie de rareté, invariants de la carte (connexité, boss atteignable), migrations, validation du contenu, et **test de déterminisme** (même graine et mêmes commandes donnent le même hash d'état).
- **Simulation headless** : `npm run sim -- --build tools/sim-runner/builds/x.json --out report/x.csv` (vite-node). Un build est un script de commandes datées au tick (`sim/headless.ts`), le même format que les tests de déterminisme.
  - Le rapport donne, vague par vague, la Lueur et le Cœur au départ, puis les kills et les fuites : c'est la courbe de Lueur. Les 10 vagues de l'acte 1 se simulent en environ 60 ms.
  - À venir avec leur premier usage : le DPS par tour et le temps pour tuer (attribution des dégâts), plusieurs parties par build et `worker_threads` (quand la simulation aura de l'aléatoire), le choix des vagues.
- **Panneau de debug** (DEV uniquement) : faire apparaître des ennemis, donner des ressources, sauter une vague, forcer une rareté ou une prophétie, ajouter une relique, afficher portées et grille. Il inclut un **inspecteur « pourquoi cette stat »** et l'export ou le rejeu d'un replay.
- **Overlay de performance** (`dev/perfMonitor.ts`) : FPS, ms de simulation par tick, ms de rendu, nombre d'entités et de particules. Il est dans le panneau de debug du jeu et dans la vue « Stress » de la galerie. Cette **scène de stress** fixe est rejouée à chaque phase : les ennemis ne meurent pas et sont répartis sur un long chemin en lacets, sous des rangées de tours qui tirent très vite. Les chiffres vont dans `docs/perf-log.md`.
- **Galerie visuelle** (`tools/gallery/`, voir §11) : elle utilise les mêmes modules que le jeu (la session de combat, la scène, les vues, les recettes). Ce qu'on y valide est donc fidèle au rendu en jeu.
  - Depuis P1, sa vue « En jeu » fait tourner la vraie simulation : il ne reste plus de logique de démonstration dans `tools/`.
  - Seul ajout propre à la galerie : l'apparence des tours posées d'office (stade, rang), en attendant que la simulation gère niveaux et rangs (P2).
- **Déploiement itch.io (manuel) :**
  - Script `npm run deploy:itch`, qui fait `vite build` puis `butler push dist <itch-user>/astrarium:html5 --userversion <version de package.json>`.
  - `butler` est installé sur la machine, et tu te connectes toi-même (`butler login`). Aucune clé itch dans le dépôt ni dans la CI.
  - Config Vite `base: './'`, viewport de 1280×720 avec un bouton plein écran.
  - Un brouillon privé est en ligne dès P0.
- **Électron, plus tard :** pas de CDN, `contextIsolation` avec un preload minimal, `steamworks.js`, Steam Auto-Cloud sur `userData`, overlay Steam à tester tôt. **Fait en P3** : `electron/main.cjs` ouvre le build (`dist/`) dans une fenêtre verrouillée (sans Node dans la page, contexte isolé, sandbox) ; `npm run electron` lance le jeu, `npm run smoke:electron` vérifie que l'écran titre s'affiche sans erreur, puis quitte. Le preload viendra avec son premier usage (KISS). La CI ne télécharge pas le binaire d'Electron.

### 14.13 Git, GitHub et CI

**État du dépôt :** `hrltKillian/Astrarium` est public. Sa ruleset « main » vise la branche par défaut et contient quatre règles :

- pas de suppression de la branche ;
- pas de force-push ;
- **PR obligatoire** (0 approbation requise) ;
- **status check `check` obligatoire** (GitHub Actions).

Elle est **active** depuis l'amorçage, et personne ne peut la contourner. Réglages du dépôt : **auto-merge autorisé** et **suppression automatique des branches mergées**.

**Gestion des PR (autonome, demandée explicitement) :**

1. Une branche et une PR par lot de travail.
2. Claude active l'**Auto-fix** (réveil sur échec de CI, conflit ou commentaire de revue) et l'**auto-merge en squash**.
3. GitHub merge dès que `check` est vert.
4. Pas de demande « je merge ? » ; jamais de push direct sur `main`.

**Amorçage (fait), dans l'ordre :**

1. En local : `git init -b main`, puis `git remote add origin git@github.com:hrltKillian/Astrarium.git`.
2. **Commit d'amorçage** directement sur `main`. C'est possible parce que la ruleset est désactivée, et indispensable : avec le check obligatoire, `main` ne pourrait pas être créée. Contenu :
   - `README.md` (pitch, comment lancer le projet, mention « All rights reserved ») ;
   - `LICENSE` (tous droits réservés) ;
   - `.gitignore`, `.nvmrc` (Node LTS courante), `.editorconfig` ;
   - `docs/GDD.md` (ce document) ;
   - `docs/conventions.md` (KISS, DRY, SRP, nommage, structure) ;
   - `CLAUDE.md` (règles du projet et commandes, pour les sessions assistées) ;
   - `.github/pull_request_template.md` (checklist incluant KISS, DRY et SRP) ;
   - le squelette Vite/TS de P0 ;
   - `.github/workflows/ci.yml`.
3. **Tu passes la ruleset en « Active »** : Settings → Rules → Rulesets → main → Enforcement status.
4. À partir de là, **tout passe par une branche et une PR**, avec le check `check` au vert. Pas d'approbation exigée, donc tu peux merger toi-même.

**Workflow `ci.yml` :**

- Déclencheurs : `pull_request` et `push` sur `main`, avec `concurrency` pour annuler les runs obsolètes.
- **Un job dont l'id est exactement `check`** (sans `name:` différent : c'est ce nom que la ruleset attend). Étapes :
  - checkout ;
  - setup-node avec `.nvmrc` et le cache npm ;
  - `npm ci` ;
  - `npm run typecheck` (`tsc --noEmit`) ;
  - `npm run lint` (y compris les règles de complexité et de frontières, voir §14.0) ;
  - `npm run dup` (jscpd, échoue au-delà du seuil de duplication) ;
  - `npm run test` (Vitest, qui inclut la validation du contenu, le test de déterminisme et les migrations de sauvegarde) ;
  - `npm run build`.
- `dist/` est publié comme artefact de la PR, pour tester un build sans rien construire en local.

**Workflow `sim.yml`** (non bloquant, lancé à la main via `workflow_dispatch` et chaque lundi) : exécute la simulation headless pour chaque build de `tools/sim-runner/builds/` et publie les rapports CSV en artefacts. Le dépôt étant public, les minutes Actions sont gratuites : on peut faire tourner de grosses simulations.

**Conventions :**

- Branches `feat/…`, `fix/…`, `chore/…`, `docs/…` et commits au format Conventional Commits.
- Merge en **squash**, une PR par étape cohérente d'une phase de la roadmap.
- Un modèle de PR avec une checklist : tests, scène de stress si le rendu est touché, pseudo-locale si l'interface est touchée.
- Dependabot chaque semaine pour npm et les actions GitHub, avec les mises à jour regroupées. TypeScript est bloqué sous 6.1 tant que typescript-eslint ne supporte pas mieux.
- Aucun secret dans le dépôt.

**Le jour où le dépôt passe en privé :**

- Les minutes Actions deviennent limitées (2 000 par mois sur le plan gratuit).
- Les rulesets des dépôts privés exigent GitHub Pro.
- Les clones ou forks faits pendant la phase publique ne disparaissent pas. C'est pour ça que le `LICENSE` « tous droits réservés » est posé dès le premier commit.

---

## 15. Roadmap

Les durées sont des estimations pour un développeur à temps plein.

| Phase                       | Durée               | Critère de fin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **P0 Fondations** ✅        | fait (PR #2)        | Amorçage Git et CI, ruleset activée. Projet Vite/TS/Pixi/Preact, `FixedLoop` (pause, x2, x3), RNG à flux nommés, i18n typée, input rebindable, déblocage de l'audio, sauvegarde versionnée avec copie de secours, panneau de debug. Reste à faire par toi : **brouillon privé sur itch** via `npm run deploy:itch`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **P0.5 Spike d'art** ✅     | fait (PR #3 à #11)  | Lanterne du Pénitent (15 états) et Rôdeur validés **à taille réelle** dans la galerie, après plusieurs passes de retours. En plus du prévu, et en avance sur P5 : mise en page du jeu (`render/layout.ts`), tours en trois couches (halo, corps, lumières : `TowerView`, `towerHalo`), emblème d'école en vitrail ★3 animé (flamme du Brasier), Creux animés (`creatureView`), chemin en ligne de constellation, traînée d'encre cumulative, tirs en ligne droite avec visée anticipée dans l'aperçu. **Audit KISS/DRY/SRP** du code (PR #8).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **P1 Combat en gris** ✅    | fait (PR #13 à #18) | 10 vagues jouables. Archétypes de tours Tireur, Chaîne et Impulsion, archétypes d'ennemis Marcheur et Volant, et effets partagés `damage` et `applyStatus`. Les 3 tours et les 3 ennemis sont de la pure donnée sur ces archétypes. Ciblage depuis le centre de la case. **Projectiles en ligne droite (visée actuelle ou anticipée, Persistance, collision au premier ennemi) et tête chercheuse comme type à part** (§4.9). Avatar au clic droit, 2 sorts, Lueur, Cœur. Le combat réutilise les modules déjà validés : `TowerView`, `creatureView`, `effects`, `layout`, `constellationPath`, `core/polyline` et `core/intercept`. Les démonstrations de la galerie (marche, tirs, traînée) sont alors remplacées par la simulation. **Stress test** : 500 ennemis, 1 000 projectiles et 3 000 particules à 60 FPS. 10 vagues simulées en headless en moins d'1 s. Test de déterminisme au vert. Prototype musical de 2 jours. **Résultats** : 10 vagues headless en ≈ 60 ms ; stress à 60 FPS (500 ennemis, ≈ 1 280 projectiles, ≈ 3 700 particules, 2,2 ms par tick, voir `docs/perf-log.md`) ; musique générative en 5 couches sur Tone.js. |
| **P2 Profondeur** ✅        | fait (PR #19 à #26) | Les 7 archétypes de tours et les 4 archétypes d'ennemis, tous les effets partagés, et le système de traits (affixes compris). **Tous les déplacements et propriétés de projectiles**, et un projectile par stade (niveaux, branches, rang ★3) en données. Modificateurs, statuts, réactions, résonances, niveaux et branches (en données), rangs, TriggerBus. 3 écoles × 2 tours, **sans aucun code propre à une tour**. **6 reliques « bizarres »** ajoutées sans toucher aux systèmes. Info-bulles avec valeurs en direct. **Résultat** : 10 tours sur les 7 archétypes, chacune avec deux branches ; 5 Creux (Essaim et Scindeur en plus) ; 10 traits ; 9 affixes ; résonances des 3 écoles ; 6 reliques. Reportés avec leur contenu, comme prévu : Éveil ★3 (P7), traits `carrier`, `dispel`, `openBreach` et `inkErase`, visuels par niveau (P5).                                                                                                                                                                                                                                                                                           |
| **P3 Boucle de run** ✅     | fait (PR #27 à #34) | Carte-constellation, tous les nœuds, sanctuaire persistant, influences de terrain, sigil, Corruption, présages. Reliquaires avec garantie de rareté et rituel v1. Colporteur. Autosave et migrations. **Acte 1 jouable de bout en bout** (contenu provisoire) : un pilote automatique headless gagne l'acte (`npm run sim -- --nights 10`, test `tools/sim-runner/night.test.ts`). Smoke test Electron. Reste à faire par toi : **playtest externe n° 1.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **P4 Astromanciens** ✅     | fait (PR #35 à #38) | Merid (liens, aura, Tracé, le Méridien) et Aléa (prophéties, Fortune, Osselets, Roue). Les deux se jouent de façon nettement différente, ce que confirment les tests headless : `npm run sim -- --nights 10 --character alea` ; test `tools/sim-runner/night.test.ts` (Merid gagne par ses lignes, Aléa par ses prophéties et sa Fortune). Choix de l'Astromancien, Aléa débloquée après une première Nuit.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **P5 Art complet** ✅       | fait (PR #39 à #43) | Couche lumineuse avec bloom doux, projectiles qui grandissent avec leur tour (traînée, gerbe, liseré vitrail ★3), balancement des lanternes et braises, une recette par tour de la démo (kit de statues commun), emblèmes vitrail du Givre, de l'Orage et de l'Aube, glyphes des Maisons sur la carte. Les six Creux de la démo avaient déjà leur recette. Reste pour plus tard : le hub (P8), les emblèmes du Sang et du Vide, la traînée d'encre en `RenderTexture` (pas nécessaire au stress test).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **P6 Audio** ✅             | fait (PR #44 à #46) | Une trentaine de bruitages synthétisés en données (rendus une fois, variation de hauteur, limite de voix par catégorie), musique générative sur quatre niveaux d'intensité (calme, montée, vague, boss), motif montant des sceaux du rituel, volumes général, musique et bruitages dans les options. Le thème propre au boss et un ducking pourront venir au polish (P9).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **P7 Contenu** ✅           | fait (PR #47 à #52) | 15 tours et 2 tours uniques, 12 ennemis et le Berger d'Encre complet, 8 sorts, 20 reliques, 12 Présages, 15 prophéties, 5 fioles. Équilibrage headless : le pilote simple gagne l'acte 1 environ 9 fois sur 10, avec Merid comme avec Aléa (chaque combat a sa propre graine depuis l'audit). Restent pour plus tard : prophéties risquées, reliques d'effet de run (Astrolabe fêlé, Dé pipé), effets d'Éveil (★3), biais d'Aléa. Reste à faire par toi : **playtest externe n° 2.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **P8 Méta et hub** ✅       | fait (PR #53 à #57) | Astrarium et Poussière d'étoile, douze talents du Mécanisme, six jalons qui débloquent du butin, 53 répliques à conditions et les Archives, l'Atlas (codex à la première rencontre et tables de butin).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **P9 Polish de la démo** ✅ | fait (PR #58 à #62) | Options d'affichage et d'accessibilité (lueur, étincelles, flashs, tremblement, rituel rapide), tutoriel de l'Horlogère, chiffres des critiques et ralenti du boss, passe pseudo-locale, correctifs, texte de la page itch (`docs/itch-page.md`), version 0.1.0. Reste à faire par toi : publier avec `npm run deploy:itch`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

**Total : environ 40 semaines, soit 11 à 12 mois avec 20 % de marge.**

**Après la démo** (si l'accueil est bon) :

- Retours et refactor : environ 1 mois.
- Actes 2 et 3 (sanctuaires, familles d'ennemis, 2 boss et le boss final) : 3 à 4 mois.
- Écoles Sang, Vide et Aube : 2 à 3 mois, en parallèle.
- Quatre Astromanciens supplémentaires : environ 1 mois chacun.
- Cercles, défi quotidien et mode sans fin : environ 1,5 mois.
- Histoire complète et fin cachée : au fil de l'eau.
- Traduction française : 3 à 4 semaines.
- **Electron et Steam** (succès, Auto-Cloud, page Steam, démo pour le Next Fest) : 1 à 1,5 mois.

**Liste de coupes** (prévue dès maintenant si le planning dérape) :

- 12 reliques au lieu de 20.
- 12 tours au lieu de 15.
- Le vitrail limité au rituel et au boss.
- Le rang affiché en overlay (halo, incrust) plutôt qu'avec un redessin complet de la tour.
- Le hub avec 3 stations seulement.
- Une seule réaction par paire d'écoles.

---

## 16. Vérification

- **À chaque PR :** le job GitHub Actions `check` (typecheck, lint avec règles de complexité et de frontières, jscpd, tests, build) doit être au vert avant le merge. La ruleset l'impose. La checklist KISS, DRY et SRP du modèle de PR doit être cochée.
- **Projectiles :**
  - tests unitaires de la visée anticipée (point d'interception), de la Persistance (disparition au point visé quand elle vaut 0) et de la collision au premier ennemi croisé ;
  - le test de déterminisme couvre les tirs ;
  - vérification visuelle dans la galerie : ligne droite, ratés dans les virages, tête chercheuse seulement pour les projectiles de ce type.
- **Test de réutilisation :** ajouter une nouvelle tour ou un nouvel ennemi dans un archétype existant, avec des traits existants, ne doit toucher **que** `content/towers/<id>.ts` ou `content/enemies/<id>.ts`, une recette visuelle et des clés i18n. Si un autre fichier doit changer, c'est un signal d'alerte DRY ou SRP à corriger.
- **À chaque phase :**
  - `npm run dev` pour jouer, `npm run test` (Vitest), `npm run lint`.
  - Rejouer la **scène de stress** et noter les FPS et les ms de simulation dans `docs/perf-log.md`.
  - Déployer sur itch en brouillon privé.
- **Déterminisme :** un test CI rejoue des commandes enregistrées et compare le hash d'état. Les replays exportés depuis le panneau de debug servent de tests de non-régression.
- **Équilibrage :** la simulation headless fait tourner des builds types (Brasier pur, contrôle Givre, Orage critique, Merid en lignes, Aléa en Fortune) et produit des rapports CSV. Cible : aucun build dominant de plus de 20 % de taux de victoire au même niveau de Corruption.
- **Art :** chaque recette est validée dans la galerie, dans tous ses états, avant intégration.
- **Interface et i18n :** passe en pseudo-locale (aucun texte en dur, aucun débordement). Vérification en 1280×720 et en 2560×1440.
- **Sauvegardes :** des fixtures de sauvegardes anciennes doivent migrer sans perte. On teste l'export et l'import JSON.
- **Playtests externes** à la fin de P3 et de P7, avec un formulaire de retours. On observe ce que les joueurs choisissent et ce qu'ils ne comprennent pas.

## 17. Principaux risques et parades

1. **Qualité et coût de l'art en code.**
   - Spike dès la semaine 3, ArtKit réutilisable, galerie.
   - Budget de 1 à 2 jours par tour, avec la liste de coupes en repli.
2. **Performances GPU** (puces intégrées, écrans Retina).
   - Résolution limitée à `min(dpr, 1.5)`, bloom à demi-résolution sur une seule couche, glow pré-cuit.
   - Préréglages de qualité, zéro allocation par frame, scène de stress dès P1.
3. **Système de hooks qui tourne au spaghetti.**
   - Phases et priorités explicites, profondeur maximale.
   - Reliques « bizarres » écrites tôt, inspecteur de stats.
4. **Dérive du déterminisme.**
   - Règles de lint, hash d'état en CI, replays.
5. **Dérive du périmètre en solo.**
   - Liste de coupes, critères de fin par phase.
   - Rien de post-démo avant la sortie de la démo.
6. **Musique générative monotone ou trop coûteuse.**
   - Prototype dès P1, bruitages pré-cuits, limite de voix.
7. **Sauvegardes cassées après une mise à jour.**
   - Migrations testées, ids stables.
8. **Port Electron et Steam.**
   - Abstraction `Platform` dès le premier jour, smoke test en P3.

## 18. Restant à définir pendant la production

Ces points ne bloquent pas le démarrage :

- Les noms anglais des tours, sorts et reliques.
- Les noms des Déchus.
- Les noms des 4 Astromanciens post-démo.
- Les valeurs d'équilibrage finales.
- Le texte des dialogues.
- La liste détaillée des Cercles.
- Les fonctionnalités Steam.
- Les effets d'Éveil (rang ★3) de chaque tour et de son projectile.
- Les emblèmes en vitrail du Sang (goutte) et du Vide (éclipse), avec la première tour de chacune. Flocon, éclair et soleil levant sont faits (P5.4).
- Le projectile de chaque stade pour les 14 autres tours de la démo (sur le modèle du §4.9).
- Des vues de face et de dos pour les Creux : écartées pour l'instant (dessin doublé), à reconsidérer si le miroir gauche/droite ne suffit pas.

---

## 19. Historique des écarts par rapport à la v1 du plan

| Sujet                           | v1 (plan initial)                                                             | v2 (décision actuelle)                                                                                                                                                                                                                                                                                                                                      | Raison                                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Sauvegardes                     | IndexedDB via idb-keyval                                                      | localStorage, derrière l'adaptateur `fromSyncStore`                                                                                                                                                                                                                                                                                                         | Sauvegardes très légères (KISS)                                                                   |
| TypeScript                      | « TS strict » (dernière version)                                              | TS 6.0.x, TS 7 bloqué dans Dependabot                                                                                                                                                                                                                                                                                                                       | typescript-eslint ne supporte pas TS 7                                                            |
| Preact + Vite                   | `@preact/preset-vite`                                                         | JSX natif via `jsxImportSource`                                                                                                                                                                                                                                                                                                                             | Pas de Babel ni de dépendance de plus (KISS)                                                      |
| Cuisson des textures            | Web Worker + atlas `ImageBitmap`                                              | `OffscreenCanvas` sur le thread principal, `CanvasSource`, cache `bakeCached`                                                                                                                                                                                                                                                                               | Suffisant pour l'instant ; même code portable en Worker (KISS)                                    |
| Vitrail                         | Voronoï avec d3-delaunay                                                      | Voronoï maison découpé selon l'emblème de l'école, étoiles à facettes, traits en bandes joyau                                                                                                                                                                                                                                                               | Sans dépendance (KISS) ; la forme dit l'école                                                     |
| Recettes visuelles              | `parts` animables par pièce                                                   | Corps cuit + `TowerLight` animées (`TowerView`)                                                                                                                                                                                                                                                                                                             | Animation sans multiplier les textures                                                            |
| Rangs                           | ★3 : halo de vitrail                                                          | ★2 : or, anneau, étoiles plus grandes ; ★3 : traits et étoiles pleines en vitrail, emblème d'école en vitrail (mandorle, contour en vitrail) qui s'illumine au tir, s'élève périodiquement et flotte doucement entre deux ascensions ; frise du socle retirée                                                                                               | Retours de direction artistique                                                                   |
| Creux                           | Bords effilochés                                                              | Corps d'encre simple et yeux ; plus de pattes, piques, fumées ni gueule ; échelle 1×                                                                                                                                                                                                                                                                        | Illisible à la taille du jeu                                                                      |
| Effacement de la carte          | `RenderTexture` d'encre                                                       | Tache sous chaque Creux, plus une traînée cumulative en tampons (réglages dans `render/combat/inkTrail.ts`)                                                                                                                                                                                                                                                 | Validé visuellement ; RenderTexture seulement si la perf l'exige                                  |
| Chemin                          | Non spécifié (bande dans l'aperçu v1)                                         | Ligne de constellation seule                                                                                                                                                                                                                                                                                                                                | Laisse voir l'effacement par les Creux                                                            |
| Projectiles                     | « type de projectile » sans détail                                            | Ligne droite par défaut, tête chercheuse comme type, visée par type, Persistance, évolution par stade (§4.9)                                                                                                                                                                                                                                                | Précision demandée                                                                                |
| Animation des tours             | Respiration, anneaux en rotation                                              | Trois couches (halo, corps, lumières) ; flammes, lueur et éclair au tir ; balancement reporté en P5                                                                                                                                                                                                                                                         | Priorités du spike                                                                                |
| Halo du rang ★3                 | Halo de vitrail fixe                                                          | Emblème d'école animé : éclat à chaque tir, ascension au plus une fois par intervalle, flottement ease in-out entre deux ascensions ; valeurs réglées par l'utilisateur dans la galerie (`DEFAULT_HALO_MOTION`)                                                                                                                                             | Voir l'emblème même caché par la tour, sans agiter l'écran ; mélange de deux propositions demandé |
| Mise en page                    | Résolution logique 1920×1080                                                  | + grille de cases de 64 px, zones HUD fixées (`render/layout.ts`) ; tour ≈ 1×2 cases                                                                                                                                                                                                                                                                        | Validé à taille réelle                                                                            |
| Gestion des PR                  | Merge manuel par l'utilisateur                                                | Autonome : Auto-fix + auto-merge en squash, suppression des branches                                                                                                                                                                                                                                                                                        | Demande explicite                                                                                 |
| Galerie                         | Une page d'atelier                                                            | Vues « En jeu (taille réelle) » et « Atelier », paramètres d'URL                                                                                                                                                                                                                                                                                            | Juger l'art en situation                                                                          |
| Audit KISS/DRY/SRP (v2)         | —                                                                             | Géométrie pure dans `core` (`vec2`, `polyline`, `intercept`) ; Creux animés et effets partagés dans `render` (`creatureView`, `effects`, placement `standAt`) ; lint des couches pures renforcé (chemins relatifs, maths approximées, `**`) ; démarrage robuste si le stockage est bloqué ; la doc renvoie aux constantes au lieu de recopier leurs valeurs | Respect des principes du §14.0                                                                    |
| Pont simulation → interface     | Échantillonnage de la simulation à 10–15 Hz                                   | Valeurs primitives publiées à chaque frame ; les signals ne redessinent que ce qui change                                                                                                                                                                                                                                                                   | Plus simple, même coût (KISS)                                                                     |
| Simulation headless             | `--runs 500` sur `worker_threads`, DPS par tour                               | Une partie par build (pas encore d'aléatoire), rapport par vague (courbe de Lueur, kills, fuites)                                                                                                                                                                                                                                                           | KISS : le reste vient avec son premier usage                                                      |
| Grille spatiale (`UniformGrid`) | Prévue dès P1 pour le ciblage                                                 | Reportée : 2,2 ms par tick à 500 ennemis et 1 280 projectiles avec des recherches linéaires                                                                                                                                                                                                                                                                 | KISS, mesuré dans `docs/perf-log.md`                                                              |
| Statuts                         | `defineStatus` avec des hooks `onApply`/`onTick`/`onExpire`, Fragilisé à part | Statuts en pure donnée (piles, modificateurs, dégâts par seconde, transformation, décharge) ; Fragilisé fondu dans Gelé                                                                                                                                                                                                                                     | KISS : un hook viendra quand un statut ne s'exprimera pas en données                              |
