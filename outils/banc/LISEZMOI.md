# Banc d'essai

Charge le jeu en mode essai dans un navigateur sans écran et mesure Boba : vitesses, appuis, dos, sauts, coups de patte, coût.

Il faut Node 22 et Playwright avec Chromium (déjà là dans les sessions en ligne ; Node est absent du PC). Une fois : `npm install --prefix outils/banc`.

- `node outils/banc/mesures.js` : tous les essais, sur trois pages à la fois (`PAGES=3`). Compare aux cibles et à `reference.json` (le jeu avant le chantier Mouvement). Le plus long est le tour des 141 activités (`activitesA`, `B`, `C`).
- `node outils/banc/mesures.js marche course --detail` : quelques essais seulement, avec leur détail. `DEPOT=/chemin` mesure une autre copie du jeu.
- `node --test outils/banc/` : les lois de mouvement de `allure.js`, sans navigateur.
- `PORT=9333 node outils/banc/navig.js` laisse une page ouverte ; `ess.js` y joue un essai, `photo.js` y prend une photo, `planche.js` y tire une suite d'images (`"nu":1` : elle seule sur un sol quadrillé tous les 25 cm, bien plus rapide). Recharger la page après un changement du jeu : la relancer.

Un essai est un fichier de `essais/` qui contient une fonction exécutée dans la page et rend `{mesure: nombre}` ; ses cibles sont dans `mesures.js`. Une clé qui commence par `_` est un détail, affiché avec `--detail`. Les aides (`window.M`) sont dans `essais/lib.js`.

Les essais de mouvement font sortir les deux personnes (`M.seule`), qui lui couperaient la route au hasard ; `gens`, `vie`, `folie` et les activités les gardent. Une mesure tirée au sort se rejoue sur plusieurs graines avant d'accuser le jeu : rejouer aussi l'ancien (`DEPOT=…`) pour comparer.
