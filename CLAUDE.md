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

## Déroulé d'une modification
1. `recall` (Graphify) sur la zone visée : décisions et pièges déjà notés.
2. `graphify_find` puis `graphify_impact` sur chaque fonction à changer, avant d'écrire. Vérifier que `VERSION` est la version en ligne ; sinon, partir de la version en ligne.
3. Modifier une copie de `index.html`, contrôler (`node --check`, `#test`, 5 minutes simulées), mettre le jeu en ligne.
4. `bash outils/envoyer.sh DOSSIER VERSION` : contrôle la syntaxe, copie, envoie. Graphify réindexe seul.
5. `graph_stats` : l'index est à jour quand `commitSha` est celui de l'envoi. D'ici là, il décrit l'ancienne version.
6. `remember` : une phrase par décision ou piège durable, avec le nom de la fonction. Rien sur ce que le code dit déjà. La note n'est rendue par `recall` qu'une fois acceptée par l'utilisateur sur app.graphify.com ; avant, `recall` avec `profile` `audit`.

Limite connue : les activités (`lavabo`, `litiere`…) sont des clés de `HA` et de `B`, pas des fonctions. Graphify ne les liste pas : `extrait.py -c`.
