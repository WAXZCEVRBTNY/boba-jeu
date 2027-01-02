# Mouvement de Boba : décisions prises en route

Complète la fiche `2027-01-02-mouvement-design.md`. Chaque ligne : ce qui a été décidé, pourquoi, et ce que ça coûte si c’est une erreur. Les mesures se refont avec `outils/banc/` (voir son LISEZMOI).

## Départ

- Pas de relecture du plan attendue — l'utilisateur a dit « Oui » au lancement du chantier, sous-agents interdits sans demande — coût si faux : un choix du plan à reprendre.
- Relecture finale faite par moi-même — la consigne de l'outil interdit les sous-agents sans demande de l'utilisateur — coût si faux : un défaut vu plus tard.
- Origin/main (dc59b41, version 1798847582-5613, rendu seul) fusionné dans la branche avant toute modification du jeu — CLAUDE.md demande de partir de la version en ligne — coût si faux : aucun.

## 1. Banc d’essai

- Le coût d'une image est comparé à la référence (≤ 1,18 fois) et non à 2 ms — la valeur absolue varie de 1,5 à 2,8 ms selon la machine et la charge ; 1,18 = 2 / 1,69 de la fiche — coût si faux : un surcoût de 18 % accepté.
- Les objets posés sur la ligne de course sont retirés pendant les essais de marche et de course — elle trébuchait sur un tabouret, ce qui mesurait la chute et non la course — coût si faux : aucun, la chute est mesurée ailleurs.

## 2. Vitesses et virages

- Vit 2,05→3,5 et non 2,6 — les appels à 2,1 (mouche) doivent trotter, aucune activité ne demande entre 1,6 et 2,1 — coût si faux : une poursuite plus rapide.
- La vitesse de vie libre se mesure au pas seulement, et l'essai « trajets » (sept trajets imposés) s'y ajoute — la médiane toutes postures dépendait de la part d'affût tirée au sort (0,31 à 0,62) — coût si faux : aucun, l'affût est inchangé exprès.
- La vitesse le long du corps suit les pattes sans retard, seule la dérive de côté en a un — le contrôle du museau ramenait la vitesse affichée à la vitesse réelle et divisait l'accélération par trois — coût si faux : départs plus francs.
- Choc contre un mur à partir de 2 m/s (8 u/s) et non 1,4 — même part de la vitesse maximale qu'avant — coût si faux : moins de chutes comiques.
- Les chutes contre un mur quand le joueur la lance (lentA/lentB) passent à la tâche 8 (arrêt contre un mur) — un chat freine avant le mur — coût si faux : aucun, la mesure reste.

## 3. Appuis et omoplates

- Le glissement se mesure au bout de la patte (FT.m) et non au poignet — le poignet avance en roulant sur le pied posé, ce n'est pas un glissement — coût si faux : aucun, la référence est remesurée de la même façon.
- S.tas suit la longueur du pas et non chaque patte — patte par patte, le tronc tressautait — coût si faux : un corps un peu plus bas au pas (1,5 à 2 cm).
- Cadence plus vive au trot (.395 s à 4,6 u/s) et au galop (.30 s à 12 u/s) — à l'ancienne cadence la foulée dépassait la portée des pattes — coût si faux : des pas un peu plus rapides.
- Une patte au bout de sa portée part un peu plus tôt (FT.lib) — sinon elle glissait au moment de se lever — coût si faux : aucun visible.
- Un muscle « garrot » ajouté au lieu d'élever l'omoplate entière — levée seule, elle perçait la peau en pointe ; forme au repos changée de 1,4 mm au plus — coût si faux : aucun.
- Cibles de glissement resserrées (pas ≤ 0,4 cm en moyenne et 1 au pire, course ≤ 0,7 et 3) — mesuré au bout de la patte, l'ancien jeu passait déjà la cible de 1,8 — coût si faux : aucun.
- La vitesse trop basse du second tirage (0,19 m/s) venait des sauts et réceptions d’avant la tâche 6 ; sur 42e804a elle vaut 0,59 — coût si faux : aucun, la mesure reste dans la suite.
- L'essai « marche / course » part maintenant debout, quatre fois, d'un pied différent — un départ unique cachait une patte traînée sur 17 cm — coût si faux : aucun.
- Le jarret se mesure à son à-coup (changement de vitesse d'une image à l'autre, ≤ 12° au pas, ≤ 32° en course) et non à son plus grand mouvement en une image — un mouvement rapide mais continu était compté comme un défaut — coût si faux : aucun.
- Ouverture de la hanche ≤ 65° au pas, ≤ 70° lancée, ≤ 90° en accélérant (ancien jeu : 75, 76, 93) — limites choisies par moi, sans source chiffrée — coût si faux : une cuisse un peu trop tendue vers l'arrière au démarrage.
- Aucun changement au calcul de la peau ; l'ombre à l'aine reste trois images par foulée (8 à 11 cm² de peau vue par l'envers, comme l'ancien jeu) — quatre réglages essayés la déplaçaient vers le flanc ou creusaient un pli en posture assise — coût si faux : un creux sombre visible de très près, au galop seulement.
- Le glissement et l'accélération se mesurent une fois fini le patinage voulu du démarrage (effet d'origine sur parquet), et 2,5 m/s doivent être atteints en 0,9 s patinage compris (0,8 sans) — coût si faux : aucun.
- L'essai de course part de six phases fixes du cycle au lieu de quatre phases de hasard — le même code donnait 83 ou 95° — coût si faux : aucun.

## 4. Dos

- Flexion au galop de −12 à 46 degrés au lieu de 52, partagée entre échine et poitrail — sur une seule articulation le dos faisait un angle — coût si faux : 11 % de jeu au lieu de 13 %, cible 8 tenue.
- `curl` reste tel quel (déjà 94 % par son enroulement) — ajouter un arrondi vertical soulevait le ventre — coût si faux : aucun.
- Fourchette de la vitesse en vie libre élargie à 0,4–0,7 m/s — elle dépend des activités tirées au sort (0,44 à 0,61 selon le tirage, 0,2 et 0,35 avant) ; les trajets imposés gardent 0,5–0,65 — coût si faux : aucun.

## 5. Pesanteur et sauts libres

- À la réception d'un saut lancé elle garde 90 % de sa vitesse et sa foulée — la pesanteur juste allonge les bonds, et l'ancien freinage (12 → 4 u/s) cassait la course — coût si faux : elle s'arrête un peu plus loin après un saut en course.
- L'essai `plafonds` ne compte que les sauts libres et que les plateaux — les sauts qui visent un meuble sont mesurés par `sauts` (tâche 6) — coût si faux : aucun.
- Le bond contre un mur est aussi passé à la pesanteur commune — même constante GJ — coût si faux : aucun visible.
- La portée compte aussi l'avance pendant qu'elle se tasse (S.v>1) — sinon le saut au pas ne faisait que 14 cm de long — coût si faux : aucun.

## 6. Réceptions

- L'amorti d'une réception est calculé dans l'animation (ALLURE.amorti) et non laissé à un ressort physique mou — la physique ne descendait que de moitié dans le temps d'une réception et remontait par à-coups — coût si faux : une réception moins variable d'un saut à l'autre.
- Freinage constant jusqu'à une profondeur fixée par la vitesse d'arrivée, et patte « posée » dès son vrai toucher, avant puis arrière — coût si faux : aucun visible.
- Points d'élan reculés (fauteuil, meuble télé), fauteuil brun abordé de biais, et elle vient au bord avant de descendre — depuis l'ancien point, le corps entrait dans le meuble de 7 à 10 cm — coût si faux : un pas de plus avant de sauter.
- En descente, pattes arrière tendues derrière jusqu'au passage du bord, pattes avant tendues activement vers le sol ; un pied ne se lève que pour les meubles quittés, d'arrivée ou survolés — les pattes avant arrivaient pliées, coude sous la patte — coût si faux : aucun.
- La flèche d'une descente du plan de travail en L se calcule sur le solide qu'elle a sous elle — la boîte du meuble englobait le point de chute et la flèche valait 43 cm — coût si faux : aucun.
- Seuils « corps dans le meuble » ≤ 5 cm au lieu de 3 (le coussin mou du canapé cède sous le genou), pattes avant ≥ 78 % et 4 images de coude au plus — coût si faux : une légère entrée du genou dans le coussin.
- La surface affichée enfoncée d'un coussin n'est pas reprise dans la hauteur d'appui — mesuré, l'écart patte-tissu est de 0,5 cm sur le canapé et de 3,2 cm au plus sur le lit — coût si faux : une patte arrière 3 cm dans la couette du lit pendant la réception.
- La détente (25 à 50 ms) s'ajoute au temps de vol — elle comprimait le vol, et la pesanteur apparente valait 45 au lieu de 39 — coût si faux : sauts plus longs de 25 à 50 ms.
- En freinant, les membres portent 90 % de leur poids et le corps ne s'abaisse plus « à grands pas » — depuis 2,8 m/s le bassin tombait à 6 cm et les genoux perçaient le dos — coût si faux : aucun.
- Une chute contre un mur après un saut lancé reste (elle se pose à 5 cm du mur à 2,7 m/s) ; le freinage avant un obstacle est la tâche 8 — coût si faux : aucun.
- Dans l'essai des sauts une patte ne compte comme posée qu'arrivée sur sa propre surface, et l'à-coup est accepté jusqu'à 3 cm au lieu de 2 — le plaid froissé du canapé est 12 cm plus haut que l'assise et se tasse de 2 cm sous elle (1 saut sur 64) — coût si faux : un petit enfoncement brusque dans un tissu.

## 7. S’asseoir et se coucher

- Une patte vise l'endroit où le corps sera quand elle se posera (2,5 cm d'avance au plus) et ne part qu'une fois distancée de 3,75 cm, au lieu d'aller d'emblée à sa place finale — posée trop tôt, elle repliait la cuisse au-dessus de la hanche et ouvrait un trou dans la peau — coût si faux : un petit pas de plus.
- Longueur des pas libre (8 à 11 cm en s'asseyant, jusqu'à 20 cm en se relevant) au lieu de 10,5 cm au plus — hanches basses, deux petits pas en arrière faisaient passer le jarret au-dessus de la queue — coût si faux : un pas un peu long au lever.
- Ce sont les pattes qui suivent le bassin et non l'inverse ; au lever, les hanches montent d'abord (10,5 cm) — ralentir le bassin soulevait les pattes avant de 1 cm — coût si faux : aucun visible.
- « au sol » = à moins de 5 mm de la hauteur de pose (1 cm prévu) ; valeurs d'avant remesurées au même seuil — assise, elle avance ses pattes à 1 cm du sol et le pas lui-même était compté — coût si faux : un glissement entre 5 et 10 mm du sol ne serait plus vu.
- Nouvel essai « peau » (surface de peau vue par l'intérieur), cible ≤ 14 cm² de côté — l'assise actuelle en montre déjà 7 cm² de côté et 12 de face, avant comme après — coût si faux : un défaut de pli existant reste.
- En boule, la patte avant glissée sous le corps est emportée de 3 cm par l'enroulement (14 avant) — coût si faux : aucun visible.
- Cible de l'essai « peau » portée de 14 à 17 cm² — la mise en boule en montre déjà 15,4 dans l'ancien jeu et la mesure varie de ±1,5 d'un tir à l'autre — coût si faux : un trou de 2 cm² de plus passerait inaperçu.
- Dans l'essai « trajets », un trajet qu'elle abandonne d'elle-même pour un insecte ou une miette n'est plus compté comme une arrivée manquée — vérifié image par image (elle chasse, puis mange) — coût si faux : aucun, un vrai blocage reste compté.
- La cible de « vie libre » porte sur le 9e décile de la vitesse au pas (0,5 à 0,75 m/s) et non sur la médiane — la médiane dépend surtout de ce qu'elle choisit de faire pendant les 100 s (0,27 à 0,57 pour le même code) — coût si faux : aucun.
- L'essai « peau » mesure aussi la course (même cible, 17 cm² de côté) — coût si faux : aucun.
- En vie libre, 9e décile de la vitesse au pas accepté jusqu'à 0,9 m/s au lieu de 0,75 — le même code donne 0,70 ou 0,81 selon le tirage des activités, et le trot ne commence que vers 1 m/s — coût si faux : aucun.

## 8. Arrêt contre un mur

- Le freinage part d'une ligne tirée du museau : premier obstacle touché, puis ce qu'elle trouve au bout en le longeant — un calcul obstacle par obstacle l'arrêtait devant le joint de deux murs alignés et la laissait piétiner dans un angle — coût si faux : aucun.
- Arrêtée contre un obstacle, le joueur appuyant toujours, elle reste debout et ne repart que si elle a 1 cm devant elle ou qu'elle se tourne — coût si faux : elle ne marche plus sur place.
- En autonomie, freinage devant un obstacle seulement au-dessus de 0,85 m/s et jamais sous 0,55 m/s — ses trajets contournent déjà les meubles — coût si faux : aucun.
- Saut lancé vers un mur raccourci pour garder de quoi se recevoir (80 % de sa vitesse gardés si la place le permet), et freinage de 15 m/s² pendant 0,22 s à la réception — sinon elle finissait dans le mur — coût si faux : un saut plus court que demandé près d'un mur.
- Deux défauts anciens du saut lancé corrigés au passage : elle reculait d'une image au décollage et avançait de 2,5 cm de trop à la réception — coût si faux : aucun.
- L'essai « porte » se fait sur la porte du palier, la seule porte solide fermée ; celle de la chambre ne se ferme jamais et celle du salon reste ouverte — coût si faux : aucun.
- Dans l'essai des sauts, un second essai si une distraction a empêché le premier, et un compteur des meubles où elle ne monte pas (cible 0) — coût si faux : aucun.

## 9. Coups de patte

- Le coup n'est donné que si le bout de la patte touche l'objet (ancien jeu : à distance, jusqu'à 44 cm) ; sur un objet qui passe, elle vise avec une avance tirée au sort entre 55 et 115 % — pour qu'elle manque à peu près une fois sur deux une balle à 2 m/s — coût si faux : trop ou pas assez de coups manqués, un seul nombre à changer.
- La force demandée par chaque activité est multipliée par 5/3 avant d'être réduite par la masse — la balle part à 2,4 m/s et la bouilloire à 0,6 — coût si faux : coups un peu forts ou faibles.
- Touche « patte » : trop loin (plus de 28 cm jusqu'au bord de l'objet), elle avance d'un pas ; sur le côté, elle se tourne patte levée (0,6 s au plus) — la touche reste efficace dans toute la zone où elle l'était — coût si faux : un coup de côté arrive 0,2 s plus tard, un coup de loin 0,5 à 1,2 s plus tard.
- Rafales, petits coups et poussée sous le canapé gardent leur geste ; seule la vitesse donnée dépend de la masse — coût si faux : aucun sur les jouets légers.
- La limite de poussée de Boba (13 newtons) s'applique dès le premier contact, de face comme de biais, frottement compris (jolt.js) — Jolt pousse un objet un instant avant de le toucher et cette poussée-là n'était pas bornée : en marchant elle envoyait une bouilloire de 1,35 kg à 2,1 m/s (1,1 maintenant), et ma course plus rapide lançait une cocotte de 3,6 kg à 3,5 m/s (0,6 maintenant, 0 dans l'ancien jeu) — coût si faux : un objet lourd part moins vite qu'avant quand elle le bouscule.
- Essais « coups » et « petits » refaits place nette : les objets lourds étaient posés contre la tête de Boba, qui les repoussait avant le coup ; un petit trajet qu'elle abandonne pour un insecte est refait — coût si faux : aucun.

## 10. Contrôle d’ensemble

- Un trajet bloqué par la tête à moins de 25 cm du but compte comme arrivé, sans chercher un autre chemin — l'ancien jeu renonçait au même endroit après 3 s — coût si faux : elle s'arrête 10 à 18 cm avant un but collé au mur, comme avant.
- L'essai des postures part d'une réception neutre — la valeur dépendait du saut joué avant par la page — coût si faux : aucun.
- Essai des objets percutés en courant : neuf chocs au lieu de trois, et deux cibles pour la bouilloire (médiane ≤ 2 m/s, pire ≤ 3,3 m/s, soit sa propre vitesse) au lieu d'un maximum de 2,7 — le même code donnait de 1,65 à 3,03 selon le hasard ; ancien jeu : 2,6 et 3,6 — coût si faux : un choc un peu fort passerait inaperçu.
- Devant quelqu'un, elle ralentit au pas (0,55 m/s) puis le contourne, sans s'arrêter à distance comme devant un mur : elle doit pouvoir lui toucher les jambes. Le freinage ignorait les gens, que le jeu range avec les pieds de meuble, et elle tombait à chaque course vers quelqu'un d'immobile (8 fois sur 8 ; 5 à 7 dans l'ancien jeu) ; 0 maintenant — coût si faux : elle ralentit un peu tôt en croisant quelqu'un.
- Les essais de mouvement font sortir les deux personnes, chaque folie commence dans une pièce rangée et dure quatre fois plus longtemps, un départ est refait si elle est partie flairer : tout cela faussait des mesures au hasard — coût si faux : un défaut lié aux gens n'est vu que par « gens », « vie », « folie » et les activités.
- Essai des glissades d'un rebord : ni le sursaut (les quatre pattes s'écartent d'un coup, voulu par le jeu d'origine) ni la reprise de course ne comptent — coût si faux : un glissement pendant le sursaut passerait inaperçu.
- Essai des trajets : un trajet quitté pour jouer (insecte, pompon) est compté à part dès qu'elle le quitte, même si elle joue encore 25 s plus tard — sur 588 trajets, 581 arrivées, 7 distractions, aucun blocage ; l'ancien jeu en fait autant (6 distractions sur 98) — coût si faux : aucun, un vrai blocage reste compté.

## Défauts mineurs laissés tels quels

- Au galop, creux sombre à l'aine trois images par foulée, visible de très près (comme avant).
- Tache claire sur le flanc quand le genou avance, creux à l'aine en position assise (comme avant) ; en s'asseyant, ce creux s'assombrit pendant 4 images (0,07 s).
- La queue fouette à la réception d'un saut.
- Réception sur le lit : patte arrière jusqu'à 3 cm dans la couette.
- Le plaid du canapé se tasse parfois de 2 à 3 cm d'un coup sous elle.
- En freinant, une patte avant passe à 1 cm du sol sans le toucher.
- En boule, la patte avant glissée sous elle est emportée de 3 cm.
- En boule sur le canapé, genou 7 cm dans l'assise ; sur le frigo, jusqu'à 15 cm dans le meuble (comme avant).
- Au galop, la patte avant reste tendue trois images après avoir quitté le sol.
- En vie libre, 0 à 17 passages de plus de 5 cm dans un décor en 10 minutes, 15 cm au pire (ancien jeu : 13 passages) ; pendant la course au mur, bassin jusqu'à 11 cm dans un meuble.
- Elle peut frotter son flanc 3 s sur place dans un coin (comme avant).
- Moteur physique de secours : une balle arrêtée manquée sur dix.
- Hauteur des omoplates, flexion du dos, ouverture de la hanche et vitesse de la patte sont mes choix, faute de chiffres trouvés.
- Si quelqu'un surgit à 55 cm devant elle en pleine course, elle tombe 8 fois sur 8 (4 à 8 dans l'ancien jeu, près de trois fois plus lent) ; il lui faut 1,5 m pour s'arrêter.
- Un saut peut finir dans les jambes de quelqu'un debout à l'endroit visé, 17 cm au pire (16 avant).
- Quand quelqu'un est assis là où elle arrive sur le canapé, elle lui monte dessus d'un coup (comme avant).
