# Mouvement de Boba : plan d'exécution

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Boba marche, court, saute, s'assoit et frappe comme un vrai chat, sans changer ses activités ni les touches.

**Architecture:** On prolonge l'animation calculée existante. Un nouveau module sans dépendance, `allure.js`, contient toutes les lois (vitesses, cadence, dos, omoplates, sauts, réceptions, coups) sous forme de fonctions pures, essayées avec Node. Le jeu les appelle depuis `index.html`, `boba-deplacement.js`, `boba-postures.js`, `boba.js` et `jolt-corps.js`. Un banc d'essai versé au dépôt mesure le jeu lancé, avant et après.

**Tech Stack:** JavaScript sans compilation, three.js 0.180, cannon-es 0.20, Jolt 1.1.2 (wasm), Node 22 et Playwright pour le banc.

**Spec:** `docs/superpowers/specs/2027-01-02-mouvement-design.md`

## Global Constraints

- 4 unités = 1 m, pesanteur du monde 39 u/s², masses en kg, avant du chat = +z.
- Modifier `index.html`, jamais `code/jeu.js` ; le régénérer par `python3 outils/extraire.py`.
- Ne jamais ouvrir `appart.js`, `lumiere.js`, `matieres.js`, `visages.js`, `polices.js`, `palier-matieres.js`, `linge.js`, `maillage.js`.
- Activités, touches et postures gardent leur nom ; les postures actuelles servent de base.
- cannon-es reste l'interface et le secours ; Jolt fait le pas de calcul.
- Une image calme coûte moins de 2 ms au banc.
- La version en ligne n'est pas touchée. Travail et envois sur `claude/upbeat-lovelace-ixjtdw` seulement.

## Review Focus

1. Téléphone lent (images de 1/15 s) : lancée à pleine vitesse, elle ne traverse ni mur ni meuble (tâche 2).
2. Escalier et bords étroits aux nouvelles vitesses : elle monte, descend et reste sur ses appuis (tâche 2).
3. Saut lancé sous une table : la tête ne passe pas à travers le plateau (tâche 5).
4. Le joueur repart au milieu d'une assise : aucune patte ne reste en arrière ni en l'air (tâche 7).
5. Perte d'équilibre à 3 m/s, puis retour debout : ni valeur invalide, ni os déformé (tâche 6).

---

### Task 1 : Banc d'essai et mesure « avant »

**Files:**
- Create: `outils/banc/serveur.js`, `navig.js`, `ess.js`, `photo.js`, `mesures.js`, `package.json`, `LISEZMOI.md`, `essais/*.js`, `reference.json`
- Modify: `.gitignore` (`outils/banc/node_modules`, `outils/banc/img`, `*.log`)

**Interfaces:**
- Produces: `node outils/banc/mesures.js [nom…]` lance au besoin le serveur et les pages, exécute les essais, affiche `mesure | valeur | cible | OK/RATE`, sort en erreur s'il reste un `RATE`. Un essai est un fichier contenant une fonction `a=>({mesure:nombre})` exécutée dans la page. `DEPOT=chemin` sert une autre copie du jeu, `PORTS=9333,9334,9335`.
- Produces: `window.M` (`lib.js`) : `M.p(os)`, `M.seg`, `M.dans(p,r)`, `M.neuf()` (remet Boba debout au sol, touches et plan vidés), `M.cap(yaw)`.

- [ ] **Step 1 :** écrire les essais `marche`, `course`, `vie`, `folie`, `postures`, `assoit`, `sauts`, `libre`, `mur`, `coups`, `cout`, avec les cibles de la fiche dans `mesures.js`.
- [ ] **Step 2 :** les lancer sur la version actuelle. Attendu : les lignes de la fiche ressortent `RATE`, avec des valeurs proches de la colonne « Avant ». Enregistrer dans `reference.json`.
- [ ] **Step 3 :** commit.

### Task 2 : Vitesses, allures, virages, caméra

**Files:**
- Create: `allure.js`, `outils/banc/unites.test.js`
- Modify: `index.html` (`<script src="allure.js">` avant `boba-postures.js` ; `curve_`, `walkTo`, `ctrlF`, `leap_`, `derape`, `cogne`, `devant`, `ADH`, `camera`, `chase`), `boba-deplacement.js` (`step`), `boba-postures.js` (`foot`, seuils), `gestes.js`, `jolt-corps.js` (seuils)

**Interfaces:**
- Produces: `ALLURE.vit(sp,ps)` : vitesse demandée par une activité (échelle actuelle) vers vitesse réelle ; 0→0, .62→.7, 1.15→1.75, 1.55→2.3, 2.05→2.6, 2.6→5, 3.4→8, 4.5→11.5, 5.4→12.5 ; inchangée pour `crawl`, `stalk`, `rampe`.
- Produces: `ALLURE.cadence(v)` → `{ga,T,du}` ; `ga` 0 pas, 1 trot (3.4 à 4.6 u/s), 2 galop (7 à 9 u/s) ; `v*T*du` ≤ 1,15 u à toute vitesse.
- Produces: `ALLURE.accel(v,w,glisse)` : accélération permise, u/s² (course 26, marche 8 ; freinage 24, parquet 15).
- Produces: `ALLURE.profil(pts,vmax,{lat,frein,fin})` : vitesse permise en chaque point d'un trajet, courbure et freinage compris.

- [ ] **Step 1 :** essais Node : `vit` croissante et exacte aux points ci-dessus ; `cadence(2.4)` : T 0,62 à 0,70, du 0,6 à 0,68, ga 0 ; `cadence(12)` : T 0,30 à 0,34, du < 0,3, ga 2 ; `profil` d'un angle droit de rayon 1,5 : ≤ 6,5 au sommet, et jamais plus que `sqrt(v²+2·frein·d)` du point suivant. Attendu : échec.
- [ ] **Step 2 :** écrire `allure.js` ; essais Node verts.
- [ ] **Step 3 :** brancher. `walkTo` convertit `sp` puis suit le profil ; la course du joueur vise 12, la marche 2,6 ; les seuils de trot et de galop du code (2.05, 2.5, 2.8, 2.9, 3.3) passent à l'échelle de `cadence`.
- [ ] **Step 4 :** essais au banc : `marche` 0,55 à 0,70 m/s ; `course` pointe 2,7 à 3,2 ; `vie` médiane 0,50 à 0,65 ; `folie` pointe ≥ 2,3 ; caméra à moins de 1,5 m de Boba en course et Boba dans l'image.
- [ ] **Step 5 :** essais des points 1 et 2 de Review Focus : `lent` (dt 1/15, 40 courses vers des murs : aucun point du tronc à plus de 10 cm dans un décor) ; `etages` (descend et remonte un étage en moins de 60 s ; 20 s sur `dossier`, `tvm`, `wc` sans chute hors des essais de déséquilibre).
- [ ] **Step 6 :** commit.

### Task 3 : Appuis et omoplates

**Files:**
- Modify: `allure.js`, `boba-postures.js` (pattes avant et arrière), `boba.js` (`MU.epaule`, `muscles`)

**Interfaces:**
- Produces: `ALLURE.omoplate(charge,dz,tapie)` → `{y,z,haut,recul}` : tête de l'humérus et bord haut de l'omoplate, en unités, dans le repère du poitrail.
- Produces: `S.om={L:{c,y,z,haut,recul},R:{…}}` (charge `c` lissée, 0 en l'air, 1 à l'appui), écrit par `applyPose`, lu par `muscles`.
- Produces: `S.tas` : abaissement du tronc demandé par les pattes posées hors de portée, écrit par les pattes, lu à l'image suivante.

- [ ] **Step 1 :** essai `omoplates` : hauteur de la vraie peau (texture `PEAU.tP`) au-dessus de chaque omoplate pendant 3 s de marche. Attendu avant : pas de débattement en opposition. Cible : ≥ 1 cm de chaque côté, corrélation gauche-droite < −0,5.
- [ ] **Step 2 :** séparer le muscle de l'omoplate des muscles du bras (`MU.epaule` mélange les deux et décale le bras gauche avec l'épaule droite), puis brancher `omoplate`.
- [ ] **Step 3 :** patte avant hors de portée : l'épaule coulisse, le poignet roule, puis le tronc descend (`S.tas`) ; jamais de pied décollé de son point d'ancrage.
- [ ] **Step 4 :** essais : `omoplates` vert ; glissement du pied posé ≤ 1,8 cm au pas et ≤ 0,7 cm en course droite. Photo de profil au pas, avant et après.
- [ ] **Step 5 :** commit.

### Task 4 : Dos

**Files:**
- Modify: `allure.js`, `boba-postures.js` (bassin, échine, poitrail), `index.html` (`poses`)

**Interfaces:**
- Produces: `ALLURE.echine(ph,v)` → `{f,h,s,c,dy,dz}` : flexion −0,35 à 1, angles ajoutés au bassin, à l'échine et au poitrail (degrés), et recalage du bassin pour que le poitrail garde sa hauteur.
- Produces: paramètre de posture `ec` (degrés d'arrondi, 0 par défaut, négatif = creux) : ajoute `+ec/2` au bassin, `-ec/3` à l'échine, `-ec/2` au poitrail, avec le même recalage.

- [ ] **Step 1 :** essais Node : à v = 12, l'angle bassin-échine va de −12 à 52 degrés ; à v ≤ 7, zéro. Attendu : échec.
- [ ] **Step 2 :** écrire et brancher `echine` ; `course` : la distance bassin-poitrail varie de 8 % et plus.
- [ ] **Step 3 :** donner un `ec` aux postures ramassées (`loaf`, `tuck`, `curl`, `chin`, `crouch`, `load`, `squat`, `settle`, `absorb`) et un creux à `bow`, `playbow`. `postures` : ≤ 95 % pour les premières. Photo de chacune : ventre au sol, pas de bosse, tête en place.
- [ ] **Step 4 :** commit.

### Task 5 : Pesanteur et sauts libres

**Files:**
- Modify: `allure.js`, `index.html` (`GJ`, `hop`, `pounce`, `leap_`, `rebond`), `boba-deplacement.js` (`S.chu`), `jolt-corps.js` (les deux `31`)

**Interfaces:**
- Produces: `ALLURE.G=39`, seule valeur de pesanteur du chat ; `ALLURE.saut(v)` → `{h,L}` : flèche 0,62 u à l'arrêt, 1,8 u à 12 u/s ; portée = vitesse × durée de vol, 0,75 u au moins.

- [ ] **Step 1 :** essai `libre` : à l'arrêt, au pas, en course. Cibles : pesanteur 39 ± 1 ; 15 cm à l'arrêt, au moins 30 cm lancée.
- [ ] **Step 2 :** brancher ; `hop` et `pounce` deviennent balistiques.
- [ ] **Step 3 :** essai du point 3 de Review Focus : `plafonds`, 30 sauts lancés près de la table, du bureau et du lit : la tête n'entre pas de plus de 2 cm dans un plateau. La flèche se limite à la place libre au-dessus.
- [ ] **Step 4 :** commit.

### Task 6 : Réceptions

**Files:**
- Modify: `allure.js`, `index.html` (`jump`, posture `absorb`), `jolt-corps.js` (`elan`, `suit`, `pose`)

**Interfaces:**
- Produces: `ALLURE.recep(vi)` → `{bas,duree}` : hauteur du bassin au plus bas (0,72 u pour une arrivée à 3 u/s, 0,46 u à 15 u/s) et durée.
- Cause des os déformés : `elan` avance tout le corps d'une image (`SUIT`), puis remonte chaque os de patte séparément (`LEVE`). Remplacer `LEVE` par une vraie articulation : épaule ou hanche avancées avec le tronc, patte posée gardée sur la surface, coude ou genou replacé à longueurs exactes.

- [ ] **Step 1 :** essai `sauts` (19 sauts, 11 meubles) : os raccourcis ou étirés ≤ 3 %, corps dans le meuble ≤ 3 cm, aucune patte qui change de hauteur de plus de 2 cm en une image après la réception. Attendu : échec.
- [ ] **Step 2 :** remplacer `LEVE` ; régler la profondeur selon la vitesse d'arrivée ; la surface d'un coussin est celle qui est affichée enfoncée.
- [ ] **Step 3 :** essai du point 5 de Review Focus : `chute`, 10 pertes d'équilibre à 12 u/s : debout en moins de 6 s, aucune valeur invalide, os à ± 3 % une fois debout.
- [ ] **Step 4 :** commit.

### Task 7 : S'asseoir et se coucher par petits pas

**Files:**
- Modify: `boba-postures.js` (`foot`, hauteur du bassin)

- [ ] **Step 1 :** essai `assoit` : `stand→sit`, `sit→stand`, `walk→sit`, `stand→loaf`, `sit→loaf`, `loaf→stand`, `stand→curl` ; déplacement de chaque patte pendant qu'elle est à moins de 1 cm de sa hauteur posée. Cible ≤ 2 cm. Attendu : échec.
- [ ] **Step 2 :** à l'arrêt, une patte loin de sa place fait un pas levé d'au plus 0,42 u, une patte à la fois avec un léger recouvrement ; le bassin ne descend qu'à mesure que les pattes arrière arrivent. Exclues : postures sur le flanc ou le dos, sous la couette.
- [ ] **Step 3 :** essai du point 4 de Review Focus : `repart`, avancer demandé à 0,1, 0,2, 0,3, 0,4 et 0,5 s du début de l'assise : 1 s plus tard, chaque patte posée à moins de 0,75 u de sa place et aucune bloquée en l'air.
- [ ] **Step 4 :** commit.

### Task 8 : Arrêt contre un mur

**Files:**
- Modify: `boba-deplacement.js` (après les collisions), `index.html` (`ctrlF`)

- [ ] **Step 1 :** essai `mur` : avancer contre un mur, le canapé, une porte, le meuble de télé. Cible : moins d'une demi-seconde après le contact, vitesse animée ≤ 5 cm/s et posture debout ; en biais à 45 degrés, elle longe l'obstacle et la vitesse animée suit la vitesse réelle à 15 % près.
- [ ] **Step 2 :** la vitesse animée suit le déplacement réel après collision ; en course, freinage avant l'obstacle droit devant.
- [ ] **Step 3 :** commit.

### Task 9 : Coups de patte

**Files:**
- Modify: `allure.js`, `index.html` (`swat`, `flurry`, `shove`, `paw_`)

**Interfaces:**
- Produces: `ALLURE.coup(m,vp)` : vitesse donnée à un objet de masse `m` par une patte de 0,2 kg arrivant à `vp`, rebond 0,4 : `1.4*.2*vp/(.2+m)`.

- [ ] **Step 1 :** essais Node : `coup` décroît avec la masse ; à 10 u/s, balle (0,096 kg) 9,5 ± 0,3, bouilloire (1,35 kg) 1,8 ± 0,1.
- [ ] **Step 2 :** essai `coups` : boulette > balle > boîte > bouilloire > tabouret ; une balle qui traverse à 2 m/s est manquée au moins une fois sur cinq et touchée au moins une fois sur cinq ; une balle arrêtée à portée est toujours touchée.
- [ ] **Step 3 :** la patte part vers la place où se trouvait l'objet au début de la détente ; l'élan n'est donné que si la patte touche l'objet, dans la direction du geste. `flurry` et `shove` donnent leur vitesse par la même loi.
- [ ] **Step 4 :** commit.

### Task 10 : Contrôle d'ensemble

- [ ] **Step 1 :** `mesures.js` complet : toutes les lignes `OK`.
- [ ] **Step 2 :** les 141 activités, 20 s chacune, sans erreur de page ni valeur invalide ; 10 minutes de vie libre ; 2 minutes avec `window.MOTEUR='cannon'`.
- [ ] **Step 3 :** photos avant et après : pas, course (dos plié, dos tendu), assise, réception.
- [ ] **Step 4 :** relecture du diff, `python3 outils/extraire.py`, notes durables dans Graphify, commit, envoi de la branche.
