# Le chat dans la pièce : lire le code sans le charger en entier

Dépôt privé, copie du jeu en ligne. La version en ligne fait foi ; `VERSION` dit laquelle est copiée ici.

## Fichiers
- `index.html` : cœur du jeu. `code/jeu.js` : le même code, généré, mêmes numéros de ligne. Modifier `index.html`, jamais `code/jeu.js`.
- Données pures, à ne jamais ouvrir : `appart.js`, `lumiere.js`, `matieres.js`, `visages.js`, `polices.js`, `palier-matieres.js`, `linge.js`, `maillage.js`.

## Chercher, du moins cher au plus cher
1. Où est X, qui l'appelle, que touche un changement : Graphify (`graphify_find`, `graphify_callers`, `graphify_impact`), sur `code/jeu.js` et les autres modules.
2. Lire une définition : `python3 outils/extrait.py index.html NOM [MAX]`.
3. Trouver un texte : `python3 outils/extrait.py index.html -c TEXTE [N]`.
4. Jamais de `cat`, `sed` ou `grep` nu sur `index.html`, `dehors.js` ou `code/jeu.js` : des lignes y dépassent 10 000 caractères.

Graphify décrit le dernier envoi indexé, pas les changements en cours. Une réponse vide ne prouve pas l'absence : vérifier avec `-c`.
`graphify_node` et `query_graph` renvoient les corps entiers : à réserver aux petites fonctions, ou avec `skeleton` et un `budget` bas.

## Après chaque mise à jour du jeu
`bash outils/envoyer.sh DOSSIER VERSION`
