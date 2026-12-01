# Journal de performance

La scène de stress est fixe et rejouée à chaque phase (GDD §14.12, §16). Pour la lancer : `npm run dev`, puis `/tools/gallery/?view=stress`. L'overlay affiche :

- les FPS ;
- les ms de simulation par tick ;
- les ms de rendu (CPU) par frame ;
- le nombre d'ennemis, de projectiles et de particules.

Le même overlay est dans le panneau de debug du jeu, dossier « Performance ».

La simulation headless se lance avec `npm run sim -- --build tools/sim-runner/builds/act1-mixed.json`.

Le navigateur doit être **au premier plan**. Un onglet ou un panneau masqué bride `requestAnimationFrame` (environ 30 images/s même sur une page vide), ce qui fausse les FPS mais pas les temps CPU.

| Date       | Phase | Machine         | Ennemis | Projectiles | Particules | FPS | Sim (ms/tick) | Rendu CPU (ms/frame) | 10 vagues headless | Notes                                                                                              |
| ---------- | ----- | --------------- | ------- | ----------- | ---------- | --- | ------------- | -------------------- | ------------------ | -------------------------------------------------------------------------------------------------- |
| 2026-12-01 | P1    | Apple M4, 16 Go | 500     | ≈ 1 280     | ≈ 3 700    | 60  | 2,2           | 3,2 à 3,7            | 56 ms              | Navigateur intégré (Chromium). Pas de grille spatiale nécessaire : ciblage et collisions linéaires |
