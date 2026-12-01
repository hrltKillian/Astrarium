# ASTRARIUM — Plan de conception et de développement

> _« Break the seals. Hold the sky. »_
> Tower defense roguelite, desktop, avec ouverture de reliquaires (case opening).

## Contexte

Le joueur veut un tower defense desktop mêlant **roguelike**, **case opening** et une **grande variété de styles de jeu**, pour que chacun teste et trouve sa façon de jouer. La stack est HTML/CSS/TS avec Vite. Au départ, il n'y avait ni thème, ni histoire, ni nom. Ce plan fige l'ensemble du jeu (univers, systèmes, contenu, direction artistique, architecture, roadmap) **avant d'écrire la moindre ligne de code**, pour éviter les refontes. Le dossier projet est vide : on part de zéro.

**Première étape d'implémentation :** copier ce document dans le dépôt sous `docs/GDD.md`. Il devient la référence de conception, découpée ensuite par thème (`docs/art-bible.md`, `docs/lore.md`, etc.).

---

## 0. Décisions verrouillées

| Sujet                 | Décision                                                                                                                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom                   | **Astrarium** (le hub porte aussi ce nom)                                                                                                                                                          |
| Genre                 | Tower defense roguelite ; le case opening (reliquaires) est un moyen d'obtenir du contenu, pas le cœur du jeu                                                                                      |
| Plateforme            | Navigateur desktop (itch.io), puis app Electron pour Steam si le jeu plaît                                                                                                                         |
| Stack                 | TypeScript strict + Vite + **PixiJS v8** (monde du jeu) + **Preact** (interface DOM) + Web Audio                                                                                                   |
| Direction artistique  | **Atlas céleste vivant**, avec des **touches de vitrail** pour les moments sacrés. 100 % généré en code                                                                                            |
| Designs               | Chaque tour et chaque ennemi a une silhouette **unique**, avec une **variation** procédurale selon le niveau, la branche, le rang et une graine par instance                                       |
| Audio                 | 100 % généré en code : bruitages synthétisés et musique générative adaptative                                                                                                                      |
| Langues               | Anglais d'abord, français ensuite. Système i18n en place dès le premier jour                                                                                                                       |
| Code / docs           | Code en anglais, documentation en français                                                                                                                                                         |
| **Principes de code** | **KISS, DRY et SRP avant tout** (§14.1). Ils priment sur toute autre considération technique et sont vérifiés automatiquement en CI                                                                |
| Tours et ennemis      | On code d'abord les **archétypes de base** (7 pour les tours, 4 pour les ennemis). Chaque tour ou ennemi en dérive : archétype + données + effets ou traits partagés, sans code dédié (§4.4, §4.8) |
| Run                   | 3 actes, environ 40 à 60 min. Carte-constellation à embranchements avec 4 twists                                                                                                                   |
| Persistance           | Un sanctuaire (carte de tower defense) par acte. Les tours restent pendant l'acte et sont retirées à l'acte suivant                                                                                |
| Placement             | Grille libre autour d'un chemin fixe                                                                                                                                                               |
| Rythme                | Temps réel, pause active (on peut agir en pause), vitesse x1/x2/x3                                                                                                                                 |
| Contrôles             | Tout à la souris (clic gauche : construire et sélectionner, clic droit : déplacer l'avatar), sorts sur raccourcis                                                                                  |
| Progression des tours | Niveaux 1 à 3, puis une branche A ou B au niveau 4, plus une **fusion** des doublons pour monter de rang (★1 à ★3)                                                                                 |
| Reliquaires           | Rituel de descellement animé. Contenu selon la rareté. Obtenus en récompense de combat, dans des nœuds Crypte, chez le marchand et sur certains ennemis pendant le combat                          |
| Méta-progression      | Déblocages de contenu et arbre de talents à bonus modestes                                                                                                                                         |
| Rejouabilité          | Cercles (difficulté cumulative), défi quotidien, mode sans fin, codex                                                                                                                              |
| Narration             | Récit révélé run après run dans le hub, avec une fin normale et une fin cachée                                                                                                                     |
| Démo itch.io          | Acte 1 complet et soigné, avec **Merid** et **Aléa**                                                                                                                                               |
| Développeur           | Temps plein ; quelques petits jeux déjà réalisés                                                                                                                                                   |
| Dépôt                 | `git@github.com:hrltKillian/Astrarium.git`. Public pendant le développement (GitHub Actions illimité), passage en privé une fois le jeu terminé                                                    |
| Licence               | **Tous droits réservés** (fichier `LICENSE` et mention dans le README)                                                                                                                             |
| CI / déploiement      | GitHub Actions : un job `check` exigé par la ruleset de `main`. Déploiement sur itch.io **manuel**, depuis la machine locale                                                                       |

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

- Grille de **24 × 14 cases** (16:9). Un ou plusieurs chemins fixes relient une **Brèche** (point d'apparition) au **Cœur stellaire**.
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
- Vente d'une tour : 70 % remboursés, 100 % si elle a été posée pendant la même pause ou la même vague.

### 4.4 Tours

- Une tour occupe 1 case. Statistiques : dégâts, cadence, portée, type de projectile, statut appliqué, ciblage (Premier, Dernier, Plus fort, Plus faible, Plus proche, plus quelques modes spéciaux).
- **Niveaux :** 1 → 2 → 3 en dépensant de la Lueur. Au niveau 3, on choisit la **branche A ou B**, ce qui donne le niveau 4A ou 4B : une spécialisation forte avec un changement visuel marqué.
- **Rangs ★1 à ★3** par fusion des doublons tirés des reliquaires. Le rang s'applique au **type de tour pour toute la run**. ★2 améliore les statistiques ; ★3 débloque un passif unique, l'**Éveil**, et un halo de vitrail.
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
- **Les ennemis suivent exactement le même modèle** : des archétypes de base, des données et des traits partagés (voir §4.8).
- **On n'écrit du nouveau code que pour un nouvel archétype ou un nouvel effet réellement nécessaire,** jamais pour une tour en particulier. Ajouter une tour revient à ajouter un fichier de données, une recette visuelle et des clés i18n.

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
- **Réactions entre écoles** (démo) :
  - Brûlure + Gelé → **Choc thermique** : gros dégâts bonus, le gel est retiré.
  - Gelé + Électrisé → **Fracture** : l'ennemi éclate et blesse ses voisins.
  - Brûlure + Électrisé → **Embrasement** : explosion de zone.
  - Les autres réactions arrivent avec les écoles suivantes.

**Tours de la démo** (15 tours, plus 2 tours uniques de personnage). Chacune a une silhouette propre :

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
  - Oiseau-Tonnerre : tirs rapides avec beaucoup de critiques.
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
- **Lisibilité :** les couleurs d'école sont réservées aux tours et aux sorts. Les ennemis sont en encre, avec une teinte selon leur affixe.

---

## 5. Structure d'une run

### 5.1 Actes et étoiles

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

2. **Le chemin trace un sigil.** Chaque étoile porte le glyphe d'une des 4 **Maisons célestes** :
   - Couronne : puissance.
   - Serpent : contrôle.
   - Calice : fortune.
   - Œil : sorts et avatar.

   Les étoiles visitées se relient et dessinent un sigil gravé. Au combat de boss, ce sigil donne un **Rite** activable une fois. Son type dépend de la Maison dominante et sa puissance du nombre de glyphes de cette Maison. Si les 4 Maisons sont présentes, on obtient le Rite d'**Harmonie** : plus faible, mais il combine tout.

3. **Jauge de Corruption** (0 à 100, sur toute la run).
   - Elle monte avec les élites, les cryptes interdites, les reliquaires maudits et certains événements. Elle baisse aux Autels et grâce à certaines reliques.
   - **Paliers :**
     - 25 : ennemis +10 % de PV, meilleure chance aux reliquaires.
     - 50 : les ennemis normaux reçoivent des affixes et les Étoiles noires apparaissent.
     - 75 : un mini-boss d'Éclipse peut surgir, et la rareté des reliquaires augmente encore.
     - 100 : **Nuit Noire**, un malus lourd et permanent, mais des reliquaires divins possibles.
   - Visuellement, le ciel s'assombrit et l'encre gagne les bords de l'atlas.
4. **Présages visibles.** Chaque étoile affiche ses familles d'ennemis, son influence sur le terrain, son glyphe de Maison, son type de récompense et ses modificateurs. Les rangées proches sont nettes ; les lointaines sont brouillées (« brouillard du ciel »). Talents et Fortune permettent d'y voir plus clair.

### 5.3 Passage d'un acte au suivant

- Le sanctuaire est vidé de ses tours. Le **Grimoire** (types de tours possédés, rangs, sorts, reliques) est conservé.
- **Reflux :** une partie de la Lueur investie pendant l'acte (environ 50 %) devient la Lueur de départ de l'acte suivant.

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

---

## 7. Astromanciens (personnages jouables)

Chaque personnage a un passif, éventuellement une ressource propre, un avatar (aura et capacité), un Grimoire de départ, une tour unique, un biais dans le contenu des reliquaires et une contrepartie.

### 7.1 Merid, le Méridien (démo, disponible dès le début) : le tacticien du placement

- **Passif, Lignes de constellation :** deux tours alignées (même ligne, colonne ou diagonale, à 4 cases ou moins) sont reliées par un trait d'or. Chaque lien donne +8 % de dégâts et +5 % de portée, avec 3 liens au maximum par tour. Les ennemis qui traversent un trait subissent de légers dégâts.
- **Aura, Compas :** +15 % de cadence pour les tours à 2 cases ou moins de l'avatar.
- **Capacité, Tracé :** par cliquer-glisser, il trace une ligne qui ralentit et blesse pendant 6 s.
- **Tour unique, le Méridien :** un pylône qui n'attaque pas. Il relie toutes les tours de sa ligne et de sa colonne, quelle que soit la distance, et compte comme un lien double.
- **Départ :** Lanterne du Pénitent, Veilleuse de Givre, le Méridien ; sort Pluie d'étoiles.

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

### 7.3 Après la démo (4 personnages de plus ; noms à définir)

- **Sang / risque :** sorts payés avec les PV du Cœur, plus forte quand la Corruption est haute, avatar au corps à corps.
- **Invocations :** moins de tours, mais des créatures-constellations qui bloquent le chemin.
- **Avatar fort :** nombre de tours limité, avatar qui monte en niveau.
- **Vide / chemin :** peut réorienter des segments du chemin, ce qui ajoute une part de labyrinthe.

---

## 8. Reliques, consommables, malédictions

- **Reliques :** effets passifs qui modifient les règles de la run. Environ 20 dans la démo. Exemples :
  - Astrolabe fêlé : +1 choix dans les reliquaires Rares.
  - Sablier inversé : la première vague de chaque combat se joue au ralenti.
  - Dé pipé : les Osselets ne peuvent plus faire 1-1.
  - Dent de Creux : chaque fuite rapporte de la Lueur.
- **Consommables :** des fioles à usage unique en combat, souvent lâchées par les Porteurs. Environ 5 dans la démo.
- **Malédictions :** effets négatifs persistants, retirables chez le Colporteur ou à un Autel.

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
- **Le Mécanisme**, un arbre de rouages : environ 40 nœuds au total, une douzaine dans la démo. Quatre branches :
  - Rempart : Cœur, défense.
  - Arcanes : mana, sorts.
  - Fortune : reliquaires, Éclats.
  - Cartographie : présages, avatar.

  Les bonus restent modestes (+5 à +10 %) et se paient en Poussière d'étoile.

- **Déblocages par jalons :** par exemple « Gagner un combat avec 4 tours de Givre » ajoute la Cloche Gelée aux tirages. Une partie du contenu est verrouillée au départ, ce qui simplifie les premières runs et sert d'onboarding.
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
  - Chemin des ennemis : une **ligne de constellation** (pointillés de lumière stellaire, une étoile à chaque virage), sans bande opaque, pour que l'atlas reste visible et que l'effacement par les Creux se voie.
- **Les Creux :** des corps d'encre noire aux bords qui bouillonnent (bruit procédural), avec des yeux d'étoiles mortes ; pas de détails trop fins (pattes, fumées, gueule), illisibles à la taille du jeu. Ils **effacent** les lignes de l'atlas sous eux et laissent une **traînée d'encre cumulative** : un Creux isolé assombrit à peine la carte, une meute y creuse une cicatrice noire, qui se résorbe avec le temps.
- **Les designs :** chaque tour et chaque ennemi a sa propre silhouette, dans l'univers mais sans se limiter à des instruments : bête, statue, arme-relique, esprit, créature, objet sacré… Chacun est une **recette visuelle** en code qui varie selon :
  - le niveau (plus d'ornements, plus de lumière) ;
  - la branche (une silhouette transformée) ;
  - le rang : ★1 gravure argent ; ★2 gravure or, anneau d'or et étoiles de rang plus grandes ; ★3 traits, halo (rosace) et étoiles de rang **en vitrail** ;
  - une graine par instance (micro-variations).
- **Le vitrail, réservé aux moments sacrés :** rituel des reliquaires, objets divins, introductions des boss, rosace du hub, transitions entre actes.
- **Palette** (jetons nommés) :
  - Nuit indigo, Vélin sombre, Or gravé, Argent, Encre (pour les Creux).
  - Écoles : Brasier ambre et vermillon, Givre bleu glacier, Orage blanc-violet, Sang carmin, Vide violet-noir, Aube rose-or.
- **Animation et « juice » :**
  - Tours : respiration et anneaux en rotation au repos, anticipation avant l'attaque.
  - Impacts : flash, nombres de dégâts, léger tremblement d'écran (désactivable).
  - Morts : les ennemis se dissolvent en gouttes d'encre et en poussières d'étoile.
  - Ralenti sur le coup fatal d'un boss.
- **Accessibilité :** option de réduction des flashs, tremblement d'écran désactivable, rareté lisible sans les couleurs (nombre de sceaux, formes).
- **Outillage :** une **galerie visuelle** de développement pour itérer sur chaque recette en isolation (curseurs pour le niveau, la branche, le rang et la graine).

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
- **Onboarding :** tutoriel intégré à la première run avec Merid, et contenu restreint au départ.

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
  - Les couches (`sim`, `run`, `meta`, `content`, `render`, `ui`, `audio`, `platform`) ont des frontières vérifiées par le lint.
- **Contrôles automatiques dans le job CI `check` :**
  - ESLint : `max-lines` (300 par fichier), `max-lines-per-function` (50), `complexity` (10), `max-depth` (3), `max-params` (3 ; au-delà, on passe un objet), et des règles de frontières entre couches.
  - **jscpd** (détection de copier-coller) : le check échoue au-delà du seuil de duplication.
  - Ces seuils sont réglés dans la config, une fois, au début de P0.
- **Revue humaine :** le modèle de PR contient une checklist explicite KISS, DRY et SRP. Le fichier `CLAUDE.md` à la racine du dépôt reprend ces règles pour que chaque session de développement assistée les applique. Le détail se trouve dans `docs/conventions.md`.

### 14.1 Cinq principes d'architecture

1. **Simulation pure.** `src/sim`, `src/run` et `src/content` n'importent jamais Pixi, Preact, le DOM ni Web Audio. Une règle ESLint de frontières l'impose. C'est ce qui permet les tests, la simulation sans rendu (headless), les replays et un port Electron peu coûteux.
2. **Toute action de jeu est une `Command`** horodatée au tick (clavier, souris et boutons Preact passent tous par la même file). On obtient ainsi déterminisme et replays.
3. **Le contenu, c'est des données typées et des hooks.** Les systèmes ne connaissent aucune relique ni aucun personnage en particulier.
4. **Le rendu et l'audio consomment des `FxEvent`** produits par la simulation. Ils ne modifient jamais l'état de jeu.
5. **Toute API du navigateur passe par `platform/`** (stockage, succès, plein écran), pour préparer Electron et Steam.

### 14.2 Stack et dépendances

- TypeScript strict (avec `noUncheckedIndexedAccess`), Vite, **PixiJS v8**, **pixi-filters** (bloom et rayons de lumière, sur la couche lumineuse uniquement).
- **Preact** et **@preact/signals** pour l'interface DOM, en CSS modules avec des jetons de design (pas de Tailwind).
- **Tone.js** pour la musique générative ; `OfflineAudioContext` pour pré-synthétiser les bruitages.
- **localStorage** pour les sauvegardes (elles pèsent bien moins que le quota ; pas de couche IndexedDB, KISS).
- Outillage : **Tweakpane** (panneau de debug), **Vitest**, ESLint (typescript-eslint strict) et Prettier.

### 14.3 Arborescence

```
src/
  main.ts
  app/        # bootstrap, GameFlow (machine à états), GameBridge (sim → store UI)
  core/       # rng, vec2, TypedEmitter, Pool, ids, FixedLoop
  sim/        # DÉTERMINISTE : world, commands, fxEvents
    systems/    # spawn, movement, targeting, towerAttack, projectiles, status, avatar, spells, waves, economy, leak
    archetypes/
      towers/   # shooter, chain, beam, cone, pulse, artillery, support (un fichier par archétype, réutilisé par toutes les tours)
      enemies/  # walker, flyer, swarm, boss (un fichier par archétype, réutilisé par tous les ennemis)
    actions/    # effets partagés : damage, applyStatus, createZone, chain, knockback, spawn, modifyStats
    traits/     # traits d'ennemis combinables, affixes compris : invisible, phase, split, aura, saboteur, dispel, carrier, spawner, openBreach, inkErase, regen…
    effects/    # stats+modifiers, statuses, reactions, damagePipeline, triggerBus, derived (résonances, liens, auras)
    spatial/    # UniformGrid
    path/       # polylignes, distance au Cœur
  run/        # RunState, constellationGen, nodes, sanctuary, terrainMods, sigils, corruption, reliquaries+pity, merchant, prophecy, grimoire
  meta/       # profile, talents, unlocks, storyFlags, codex, circles, daily
  content/    # towers/ enemies/ spells/ relics/ statuses/ reactions/ characters/ events/ waves/ sigils/ dialogues/ registry.ts
  render/     # PixiRenderer, layers, views/, fx/, shaders/, filters/
    art/        # ArtKit (primitives), bake, towerFrame, inkCreature, motifs, stainedGlass, recipes/
  ui/         # Preact : screens/, hud/, components/, tooltips/, store/ (signals), styles/
  audio/      # AudioService, sfx/ (recettes), music/ (moteur génératif), AudioDirector
  i18n/       # t(), pluriels et nombres via Intl, markup → VNodes, pseudo-locale
  input/      # InputService, bindings (KeyboardEvent.code), contextes
  save/       # enveloppe, schéma vN, migrations/
  platform/   # interface Platform ; web/ maintenant, electron/ plus tard
  dev/        # panneau de debug, overlay de perf, replay (DEV uniquement, import dynamique)
locales/en/*.json   (fr/ plus tard)
tools/gallery/      # galerie visuelle (page Vite séparée, hors build de prod)
tools/sim-runner/   # simulation headless pour l'équilibrage
tests/
docs/               # GDD.md (ce document), art-bible.md, lore.md…
```

### 14.4 Boucle de jeu

- **Simulation à pas fixe de 60 Hz.** Les vitesses x2 et x3 exécutent 2 ou 3 fois plus de ticks par frame ; on n'agrandit jamais le pas de temps. Plafond de 4 à 6 ticks par frame : sur une machine lente, le jeu ralentit au lieu de geler.
- **Pause :** aucun tick n'est simulé, mais le rendu, l'interface et les animations au repos continuent. Les commandes de construction s'appliquent immédiatement.
- **Rendu interpolé** entre la position précédente et la position courante. Pixi est piloté par notre propre boucle (`autoStart: false` puis `app.render()`).
- Les unités de la simulation sont des **cases** (nombres flottants). Résolution logique de rendu : 1920×1080.

### 14.5 Modèle d'entités

- Pas d'ECS générique. On utilise des **pools typés** par sorte d'entité (`Enemy`, `Tower`, `Projectile`, `Zone`, `Avatar`, `Pickup`) : des objets simples stockés dans des tableaux denses (suppression par échange avec le dernier élément), et des systèmes `(world) => void` appelés dans un ordre fixe.
- Les cibles sont référencées par `targetId` et validées à chaque usage (`id === targetId && alive`). Les ids ne sont jamais réutilisés pendant un combat.
- **Séparation clé :**
  - `SanctuaryState` est persistant et sérialisable : plan, tours, niveaux, branches, terrain.
  - `CombatWorld` est transitoire : il est reconstruit à chaque combat, et son résultat est réécrit dans le sanctuaire.

  L'autosave à chaque nœud n'a donc jamais à sérialiser un combat en cours.

- **Ciblage :**
  - Une `UniformGrid` avec des cellules d'une case, reconstruite à chaque tick sans allocation.
  - Chaque ennemi connaît sa `distanceToCore`, ce qui donne directement les modes Premier et Dernier, même avec plusieurs chemins.
  - Les tours ne recherchent une cible qu'à 10–20 Hz, ou dès que leur cible meurt.

### 14.6 Effets, modificateurs et hooks (le cœur de la variété)

- **Stats :** un `StatBlock` porte des modificateurs `{ stat, op: add | increased | more | override, value, sourceId }`.
  - Formule : `(base + Σadd) × (1 + Σincreased) × Π(1 + more)`.
  - Le résultat est mis en cache et recalculé seulement quand un modificateur change.
  - Des sélecteurs permettent de viser un ensemble (par exemple `{ kind: 'tower', school: 'pyre' }`).
- **Statuts :** `defineStatus({ stacking, maxStacks, duration, tickEvery, modifiers, onApply/onTick/onExpire })`.
- **Réactions :** `defineReaction({ requires: ['burn', 'frozen'], consumes, effect })`. Elles sont indexées par paire de statuts, ce qui donne une recherche en O(1).
- **TriggerBus :** un bus d'événements synchrone et typé (`enemyKilled`, `damageDealt`, `statusApplied`, `reactionTriggered`, `waveStart`, `towerPlaced`, `layoutChanged`, `nodeEntered`, `reliquaryOpened`…).
  - Chaque handler a une priorité et un propriétaire ; `removeByOwner` retire tous ceux d'un propriétaire d'un coup.
  - Une profondeur maximale de 8 empêche les chaînes de réactions infinies.
- **Pipeline de dégâts par phases :** base → flat → increased → more → crit → résistances → bouclier → final. Chaque phase accepte des hooks, et un seul `DamageContext` est réutilisé pour éviter les allocations.
- **État dérivé** (résonances, liens de Merid) : recalculé sur `layoutChanged`, jamais à chaque tick. Les auras de l'avatar sont recalculées à environ 10 Hz.
- **Reliques, talents, prophéties et personnages** sont des propriétaires qui enregistrent des hooks et des modificateurs. Leur état (compteurs) est sérialisable ; au chargement, on ré-enregistre les hooks et on réinjecte cet état.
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
- **Une seule racine Preact** (`#ui-root`) par-dessus le canvas, avec `pointer-events` activé seulement sur les panneaux. L'échelle de l'interface suit le letterbox 16:9 via une variable CSS.
- **Le `GameBridge` échantillonne la simulation à 10–15 Hz**, et à chaque événement clé, pour alimenter des signals Preact. L'interface ne lit jamais directement les pools de la simulation. Dans l'autre sens, l'interface envoie des `game.dispatch(command)`, et un refus produit un toast via une clé i18n.

### 14.9 i18n, input, sauvegarde, plateforme

- **i18n :**
  - Un wrapper maison : `t(key, params)` avec des clés typées depuis `en`, `Intl.PluralRules` et `Intl.NumberFormat`, et un markup d'info-bulle (`{dmg:value}`, `{icon:pyre}`).
  - Les info-bulles affichent les **valeurs calculées en direct**.
  - Une **pseudo-locale** de dev, 30 % plus longue, révèle le texte codé en dur et les débordements prévisibles en français.
  - Polices woff2 OFL **auto-hébergées**, couvrant `éèêàçœ`.
- **Input :** `InputService` traduit les touches physiques (`KeyboardEvent.code`) en actions, avec des raccourcis modifiables et un contexte par écran. Le menu contextuel est bloqué sur le canvas, et Espace ne fait pas défiler la page itch.
- **Sauvegarde :**
  - Format : une enveloppe `{ schemaVersion, contentVersion, savedAt, data }`, avec des migrations qui s'enchaînent de version en version.
  - Méta et run sont sauvegardées séparément, chacune en 2 copies tournantes. Le contenu est référencé par id texte.
  - Export et import en JSON.
- **Plateforme :** interface `Platform { storage, achievements, openExternal, setFullscreen, locale }`. L'implémentation web utilise localStorage (via un adaptateur `fromSyncStore` commun avec le stockage mémoire des tests) ; l'implémentation Electron arrivera plus tard (fichiers, Steam Auto-Cloud, succès via `steamworks.js`).

### 14.10 Pipeline d'art procédural

1. **Gravures statiques :** dessinées en Canvas2D sur un `OffscreenCanvas`, puis envoyées à Pixi via une `CanvasSource` (résolution ×2, mipmaps). La cuisson tourne pour l'instant sur le thread principal ; le même code pourra passer dans un **Web Worker** et en atlas quand la quantité de textures le justifiera (KISS). Les hachures par clip, les halos (`shadowBlur`), les dégradés et l'antialiasing des traits fins y sont fiables.
2. **Vecteurs dynamiques :** `Graphics` Pixi v8 pour les lignes de constellation, les portées, le tracé du sigil et l'aperçu de placement.
3. **GPU :** un shader de fond (nébuleuse, étoiles scintillantes, grille céleste qui tourne lentement) rendu à demi-résolution. Le bloom ne s'applique **qu'à la couche lumineuse**. Les ennemis « effacent » le terrain grâce à une `RenderTexture` d'encre persistante, lue par un filtre.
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
5. **Recettes visuelles :** `defineVisual('tower/<id>', { parts, draw(part, { level, branch, rank, school }, kit, rng) })`. Les pièces sont animables séparément (une tête qui vise, un halo qui pulse).
   - **ArtKit** est la bibliothèque de primitives : `engraveStroke` (trait gravé en 3 passes), `hatch`/`crossHatch`, `stipple`, `filigree`, `ornamentRing`, `runeGlyph(seed)`, symétries.
   - **Axes de variation :** le niveau ajoute de la densité et des ornements ; la branche change de motif ; le rang passe de l'argent à l'or puis au prismatique, avec un incrust de vitrail.
   - La cuisson se fait à la demande et passe par un cache. Les variations par instance (teinte, échelle ±3 %, phase d'animation) sont appliquées au runtime, sans recuire.
6. **Vitrail :** rosace en pavage polaire (anneaux de cellules couleur joyau, plombs épais, contre-jour), sans dépendance. Un pavage de Voronoï ne sera ajouté que si un vitrail en silhouette le demande (KISS).
7. **API à vérifier dans la doc v8 avant de s'appuyer dessus :** upload d'un `ImageBitmap`, `cacheAsTexture`, gradient radial de `FillGradient`, version minimale du nouveau `ParticleContainer`, et noms exacts des options de pixi-filters.

### 14.11 Audio

- **Bruitages :** synthétisés **au chargement** dans des `AudioBuffer`, puis simplement rejoués en jeu (variation de hauteur, limite de voix par catégorie). `NullAudio` sert en headless.
- **Musique :** Tone.js. Couches génératives (drone, nappe, cloches, pulsation, percussions) mixées selon une **intensité** de 0 à 1, calculée depuis la pression ennemie, le boss et les fuites, puis lissée. Gammes phrygienne ou éolienne, avec une graine par acte.
- L'`AudioContext` est débloqué au clic « Commencer » de l'écran titre.

### 14.12 Outillage et déploiement

- **Vitest :** RNG, empilement des modificateurs, pipeline de dégâts, réactions, garantie de rareté, invariants de la carte (connexité, boss atteignable), migrations, validation du contenu, et **test de déterminisme** (même graine et mêmes commandes donnent le même hash d'état).
- **Simulation headless** : `vite-node tools/sim-runner/main.ts --waves 1-15 --build builds/x.json --runs 500`, parallélisée sur `worker_threads`. Elle produit en CSV ou JSON les fuites, le DPS par tour, le temps pour tuer et la courbe de Lueur.
- **Panneau de debug** (DEV uniquement) : faire apparaître des ennemis, donner des ressources, sauter une vague, forcer une rareté ou une prophétie, ajouter une relique, afficher portées et grille. Il inclut un **inspecteur « pourquoi cette stat »** et l'export ou le rejeu d'un replay.
- **Overlay de performance :** FPS, ms de simulation par tick, ms de rendu, nombre d'entités et de particules. Une **scène de stress** fixe est rejouée à chaque phase.
- **Déploiement itch.io (manuel) :**
  - Script `npm run deploy:itch`, qui fait `vite build` puis `butler push dist <itch-user>/astrarium:html5 --userversion <version de package.json>`.
  - `butler` est installé sur la machine, et tu te connectes toi-même (`butler login`). Aucune clé itch dans le dépôt ni dans la CI.
  - Config Vite `base: './'`, viewport de 1280×720 avec un bouton plein écran.
  - Un brouillon privé est en ligne dès P0.
- **Électron, plus tard :** pas de CDN, `contextIsolation` avec un preload minimal, `steamworks.js`, Steam Auto-Cloud sur `userData`, overlay Steam à tester tôt. Un **smoke test Electron** est prévu en P3.

### 14.13 Git, GitHub et CI

**État du dépôt :** `hrltKillian/Astrarium` est public et vide. Sa ruleset « main » vise la branche par défaut et contient quatre règles :

- pas de suppression de la branche ;
- pas de force-push ;
- **PR obligatoire** (0 approbation requise) ;
- **status check `check` obligatoire** (GitHub Actions).

Elle est actuellement **désactivée**, et personne ne peut la contourner.

**Amorçage, dans l'ordre :**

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

**Workflow `sim.yml`** (non bloquant, lancé à la main via `workflow_dispatch` et chaque semaine) : exécute la simulation headless d'équilibrage avec beaucoup de runs, et publie les rapports CSV en artefacts. Le dépôt étant public, les minutes Actions sont gratuites : on peut faire tourner de grosses simulations.

**Conventions :**

- Branches `feat/…`, `fix/…`, `chore/…`, `docs/…` et commits au format Conventional Commits.
- Merge en **squash**, une PR par étape cohérente d'une phase de la roadmap.
- Un modèle de PR avec une checklist : tests, scène de stress si le rendu est touché, pseudo-locale si l'interface est touchée.
- Dependabot chaque semaine pour npm et les actions GitHub, avec les mises à jour regroupées.
- Aucun secret dans le dépôt.

**Le jour où le dépôt passe en privé :**

- Les minutes Actions deviennent limitées (2 000 par mois sur le plan gratuit).
- Les rulesets des dépôts privés exigent GitHub Pro.
- Les clones ou forks faits pendant la phase publique ne disparaissent pas. C'est pour ça que le `LICENSE` « tous droits réservés » est posé dès le premier commit.

---

## 15. Roadmap

Les durées sont des estimations pour un développeur à temps plein.

| Phase                    | Durée | Critère de fin                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0 Fondations**        | 2 sem | Amorçage Git et CI (§14.13), puis ruleset activée. Projet Vite/TS/Pixi/Preact, `FixedLoop` (pause, x2, x3), RNG, i18n (une chaîne), input rebindable, déblocage de l'audio, sauvegarde, panneau de debug. Check `check` au vert sur une première PR. **Brouillon privé en ligne sur itch**, via `npm run deploy:itch`.                                                                                                                                                                          |
| **P0.5 Spike d'art**     | 1 sem | Dans la galerie : 1 tour (3 niveaux × 2 branches × 3 rangs) et 1 ennemi d'encre **au niveau de qualité final**. Décision : on continue ou on ajuste la direction artistique.                                                                                                                                                                                                                                                                                                                    |
| **P1 Combat en gris**    | 4 sem | 10 vagues jouables. Archétypes de tours Tireur, Chaîne et Impulsion, archétypes d'ennemis Marcheur et Volant, et effets partagés `damage` et `applyStatus`. Les 3 tours et les 3 ennemis sont de la pure donnée sur ces archétypes. Ciblage, projectiles, avatar au clic droit, 2 sorts, Lueur, Cœur. **Stress test** : 500 ennemis, 1 000 projectiles et 3 000 particules à 60 FPS. 10 vagues simulées en headless en moins d'1 s. Test de déterminisme au vert. Prototype musical de 2 jours. |
| **P2 Profondeur**        | 4 sem | Les 7 archétypes de tours et les 4 archétypes d'ennemis, tous les effets partagés, et le système de traits (affixes compris). Modificateurs, statuts, réactions, résonances, niveaux et branches (en données), rangs, TriggerBus. 3 écoles × 2 tours, **sans aucun code propre à une tour**. **6 reliques « bizarres »** ajoutées sans toucher aux systèmes. Info-bulles avec valeurs en direct.                                                                                                |
| **P3 Boucle de run**     | 5 sem | Carte-constellation, tous les nœuds, sanctuaire persistant, influences de terrain, sigil, Corruption, présages. Reliquaires avec garantie de rareté et rituel v1. Colporteur. Autosave et migrations. **Acte 1 jouable de bout en bout** (contenu provisoire). Smoke test Electron. **Playtest externe n° 1.**                                                                                                                                                                                  |
| **P4 Astromanciens**     | 3 sem | Merid (liens, aura, Tracé, le Méridien) et Aléa (prophéties, Fortune, Osselets, Roue). Les deux se jouent de façon nettement différente, ce que confirment les tests headless.                                                                                                                                                                                                                                                                                                                  |
| **P5 Art complet**       | 4 sem | ArtKit stabilisé, toutes les couches, bloom, encre, vitrail, carte et hub stylisés. Nouveau stress test avec l'art final.                                                                                                                                                                                                                                                                                                                                                                       |
| **P6 Audio**             | 3 sem | Environ 40 bruitages, limite de voix, musique adaptative sur 4 niveaux d'intensité, mixage dans les options.                                                                                                                                                                                                                                                                                                                                                                                    |
| **P7 Contenu**           | 7 sem | 15 tours et 2 tours uniques, 12 ennemis et le Berger d'Encre, 8 sorts, 20 reliques, environ 12 événements, environ 15 prophéties, 5 consommables. Équilibrage avec la simulation headless. **Playtest externe n° 2.**                                                                                                                                                                                                                                                                           |
| **P8 Méta et hub**       | 3 sem | Stations de l'Astrarium, une douzaine de talents du Mécanisme, déblocages par jalons, dialogues à conditions (environ 60 lignes), Atlas.                                                                                                                                                                                                                                                                                                                                                        |
| **P9 Polish de la démo** | 4 sem | Tutoriel, game feel, options (qualité du bloom, densité des particules, réduction des flashs, accessibilité), passe pseudo-locale, correction des bugs, page itch. **Sortie de la démo.**                                                                                                                                                                                                                                                                                                       |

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
