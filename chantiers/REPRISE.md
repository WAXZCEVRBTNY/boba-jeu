# REPRISE : à lire en premier (écrit le 2 janvier 2027 à 0 h)

Pour l'agent qui reprend, y compris depuis un autre compte Claude. L'utilisateur parle français. Ensuite : `PILOTAGE.md` (règles), fin de `JOURNAL.md`, `notes/memoire/` (mémoire de l'ancien compte, copiée ici).

## Où en est le jeu
- En ligne : version `1798710405-5da5` = `chantier/corps` = `jeu/1798710405-5da5` = `Desktop/Le chat dans la pièce` = dépôt `depot/` (GitHub privé WAXZCEVRBTNY/boba-jeu, commit e6f1d74).
- L'artefact https://claude.ai/artifact/As7CsZiLLxLB8mJwjwyevC (version 1798710506-2474) **appartient à l'ancien compte**. Depuis un autre compte, essayer `get_artifact` ; s'il n'est pas modifiable, demander à l'utilisateur avant d'en créer un nouveau (les invités gardent l'ancien lien). Ne pas toucher au partage.
- Trois chantiers ouverts : A humains (presque prêt), B physique (livré, restes connus), C graphique (à l'essai).

## A. Démarche et gestes des humains : 5 scripts à livrer
Rien n'est encore appliqué à `chantier/corps`. Ordre obligatoire, sur une copie :
```
rm -rf chantier/moi; cp -r chantier/corps chantier/moi
for s in h1_pas h2_mains h3_regard h4_lits h5_raccord; do "$PY" -X utf8 outils/pas_$s.py chantier/moi; done
```
Copies de secours des scripts : `outils/humains_en_cours/`. Détail et mesures : `notes/humains-comptes-rendus.md`.

| Script | Apporte | État |
|---|---|---|
| `pas_h1_pas.py` | pieds sans saut au départ et à l'arrêt, on tourne en faisant les derniers pas | relu, à garder |
| `pas_h2_mains.py` | gestes à vitesse en cloche, vrai lancer de balle, main vers l'assise | relu, à garder |
| `pas_h3_regard.py` | les yeux et la tête vont vers l'objet avant la main, coup d'œil aux autres | relu, à garder |
| `pas_h4_lits.py` | poses couchées différentes et naturelles, pieds hors du canapé | **contrôle contradictoire coupé, un défaut connu** |
| `pas_h5_raccord.py` | fin des rattrapages en une image, freinage, cession du passage en douceur | **auteur coupé en cours de travail, jamais relu** |

Mesuré sur l'ensemble des cinq, le 1er janvier au soir : ils s'appliquent sans conflit ; transitions, marche (glissement des pieds 0,02 à 0,05), croisements (1,97 au moins) et `calin`, `plaid`, `ranger` sans erreur. Avec h1 à h4 seulement : toutes les occupations sans erreur ; lancer de balle 621 -> 42, repas 231 -> 54, lavabo 146 -> 43, premier pas 395 -> 104.

À faire, dans l'ordre :
1. **Pied dans le lit** : occupation `lit`, humain debout, pied gauche enfoncé de 0,55 dans le coffre du lit pendant 50 images. Vient de `pas_h4_lits.py` (absent avec la version en ligne et avec h1 seul). Reproduire : `ess x "window.PARTS=8;window.PART=4;" humains 8991 moi`. Pas vu en lançant `lit` après `calin`, `plaid` et `ranger` : dépend du point de départ. Piste non vérifiée : la garde qui fait glisser le corps le long des meubles.
2. Finir la relecture de h4 : personne bloquée par cette garde (longs trajets, portes ; essais `h4_trajets`, `h4_portes`, `h4_revue`), images des deux personnes couchées, Boba sur elles.
3. Relire h5 : `h5_pics`, `h5_marche`, portée (mains vers 0,044), à 1/30 et 1/60. Si h5 pose problème, livrer h1 à h4 sans lui.
4. Contrôle complet : `humains` (PARTS=8, PART 0 à 7, puis DEB=2 ou 3), `toutes` (PARTS=4), `croise`, `portee`, `fins_hasard`, `vie` (HEURE 9 et 20), secours `window.MOTEUR='cannon'`.
5. Appliquer à `chantier/corps`, livrer (`outils/livrer.py`, voir PILOTAGE), ranger les scripts dans `outils/pas_faits/`, noter au journal.

Ensuite : virages aux angles de mur encore lents, approche d'une cible mobile (câlin, porter, photo, pompom) qui pivote après l'arrêt, main dans le mur de 0,2 par endroits, vêtements et corps plus réalistes (demandé, pas commencé).

## B. Moteur physique (Jolt)
En ligne et contrôlé : objets, corps de Boba (17 os), portée et fins de portée, sauts, dérapages, sursaut, grimpe aux rideaux, rebond. Code : `jolt.js` (passerelle), `jolt-corps.js` (section 8 : `elan`, `suit`), secours cannon-es. `window.SAUTS=0` rend l'ancien saut. Notes : `notes/physique-jolt.md`. cannon-es reste l'interface ; Jolt fait le pas de calcul. Garder les lignes de crédit Jolt et ICT-FaceKit (MIT).
Reste : os de patte avant étiré jusqu'à 30 % une image à la réception ; pattes devant le museau à l'arrivée sur le rideau ; ventre très bas à la réception depuis le haut du rideau ; une main traverse un peu son flanc après la dépose ; « plouf » et sursaut couché encore animés sans Jolt ; collisions de Boba avec couette et corps endormis à revoir après h4.

## C. Optimisation graphique (autre conversation)
Version d'essai complète, rapatriée de l'artefact privé « Le chat dans la pièce · essai » (https://claude.ai/artifact/1QBLxmGpmt6e9prQACbzfq, version 1798842471-2256, ancien compte) dans `chantier/graphique-essai/`. C'est la version en ligne plus `essai-moteur.js`, `essai-panneau.js`, `essai-encodeur.js`, `essai-formes.json` (10 Mo) et un `index.html` modifié (18 endroits environ : `diff chantier/corps/index.html chantier/graphique-essai/index.html`).
Six interrupteurs : image en avance (`av`), poils du dessus vers le dessous (`poi`), images compressées (`tex`), ombres à une mémoire (`omb`), lampes utiles seulement (`lam`), formes à triangles choisis (`for`). Un bouton mesure les images par seconde sur le téléphone, avec puis sans, et copie les résultats.
**Inconnu ici** : les résultats sur le téléphone et la façon dont `essai-formes.json` a été fabriqué ; cette conversation n'a laissé aucune note dans le dossier. Les demander à l'utilisateur. `outils/livrer.py` ne copie que `index.html` et les `.js` : il faudra lui ajouter `essai-formes.json` si ce format est retenu. Puis reprendre dans le jeu seulement les changements qui gagnent, sans le panneau. Les scripts du chantier A touchent `index.html`, `humain-vie.js`, `humain-corps.js`, `humain-activites.js` : livrer A d'abord, puis reporter C dessus.

## D. Mouvement de Boba (branche `claude/upbeat-lovelace-ixjtdw`, pas en ligne)
Fait le 2 janvier 2027 dans une session en ligne, à partir de la version `1798850585-d1f6` : vitesses et allures, appuis des pattes, omoplates, dos, sauts et réceptions, façon de s’asseoir et de se coucher, coups de patte, arrêt contre un mur. Fiche, plan et décisions : `docs/superpowers/`.
Livrer : copier les fichiers du jeu de la branche dans un chantier, essai court, `outils/livrer.py`, puis l’artefact. **`allure.js` est un fichier nouveau**, chargé par `index.html` : sans lui le jeu ne démarre pas. Si la version en ligne a changé, la fusionner d’abord dans la branche.
Banc de mesure : `outils/banc/` (voir son LISEZMOI ; demande Node, donc une session en ligne).

## Essais
`. outils/test/duo.sh` dans Git Bash, puis `ess NOM "window.X=…;" ESSAI PORT DOSSIER` (4 à la fois au plus, un port chacun) ; `"$PY" -X utf8 outils/test/lis.py $SC/j_NOM/rapport.json`. Sur batterie, tout va trois fois moins vite. 4 unités = 1 m.

## À ne pas oublier
- Usine (`demarrer.bat`) et FCC (`nuit_fcc.bat`) : aucun nouveau journal de contrôle depuis le 30/12 à 19 h 11, sans doute arrêtés ; c'est à l'utilisateur de les relancer. Contrôles longs des dernières versions en attente. Garder au moins 2 fiches dans `fcc/taches/` (il y en a 2).
- Voix enregistrées : modèles seulement, rien d'embarqué. Vidéos, photos et enregistrements restent sur ce PC. Visages fictifs, jamais face-3d sur de vraies personnes.
- Circulation des voitures en pause (`TRAFIC=0`) jusqu'à nouvel ordre. Cour : façades, lumière, trois marches et passage restent à faire.
- Graphify : connecter le même compte Graphify au nouveau compte Claude, dépôt `WAXZCEVRBTNY/boba-jeu`. L'index décrit la version en ligne, pas les cinq scripts.
