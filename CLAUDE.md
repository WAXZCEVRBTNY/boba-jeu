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
3. Modifier la copie de travail (`boba-gpu/chantier/…`), faire un essai court au banc de ce qui a changé.
4. `python outils/livrer.py CHANTIER -m "résumé"` (dans `boba-gpu`) : chargement dans Edge, copies, demande de contrôle à l'usine, commit et envoi de ce dépôt ; puis mettre l'artefact à jour avec la liste affichée. Graphify réindexe seul. (`outils/envoyer.sh` demande Node, absent du PC.)
5. `graph_stats` : l'index est à jour quand `commitSha` est celui de l'envoi. D'ici là, il décrit l'ancienne version.
6. `remember` : une phrase par décision ou piège durable, avec le nom de la fonction. Rien sur ce que le code dit déjà. La note n'est rendue par `recall` qu'une fois acceptée par l'utilisateur sur app.graphify.com ; avant, `recall` avec `profile` `audit`.

Les activités (`lavabo`, `litiere`…) sont des clés de `HA` et de `B`, pas des fonctions : `code/activites.js` en donne une fonction vide par activité (`activite_boba_NOM`, `activite_humain_NOM`) avec sa ligne dans `index.html`, pour que `graphify_find` les trouve.

`recall` : `include_turns:false`, `render:'compact'`, petit `token_budget`, `profile:'audit'`.
