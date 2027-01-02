# Mouvement de Boba : conception

Approuvée le 2 janvier 2027 (approche et conception dans le même message). Copie de travail : la version en ligne n'est pas touchée.

## Intention
Qu'on la prenne pour un vrai chat, dans ses gestes comme dans ses contacts. Le mouvement passe en premier parce qu'il se voit en permanence.

## Ce qu'on verra
- **Au pas** : les omoplates montent et descendent à tour de rôle.
- **En course** : le dos se plie et se détend, et elle traverse le salon en un peu plus d'une seconde.
- **Pour s'asseoir** : ses pattes arrière avancent par petits pas.
- **À la réception** : le corps s'abaisse et les pattes gardent leur longueur.
- **Coup de patte** : la force est réaliste, un objet lourd part moins vite qu'un léger, et le coup peut manquer.
- **Saut libre** : la hauteur dépend de l'élan ; même pesanteur que les objets.
- **Contre un mur** : elle s'arrête au lieu de marcher sur place.

## Cibles, mesurées au même banc avant et après
| Point | Avant | Cible |
|---|---|---|
| Marche en ligne droite (joueur) | 0,49 m/s | 0,55 à 0,70 m/s |
| Course en ligne droite (joueur) | pointe 1,12 m/s | pointe 2,7 à 3,2 m/s |
| Vie libre, vitesse médiane | 0,38 à 0,42 m/s | 0,50 à 0,65 m/s |
| Quart d'heure de folie, pointe | 1,42 m/s | 2,3 m/s et plus |
| Distance bassin-poitrail en course | varie de 2 % | varie de 8 % et plus |
| Même distance, postures ramassées | 98 à 100 % | 95 % et moins |
| Omoplates au pas | immobiles | 1 cm de débattement et plus, gauche et droite en opposition |
| Pied posé, glissement au pas et en course droits | 1,8 et 0,7 cm | pas plus |
| S'asseoir, se coucher : pattes arrière traînées au sol | 13 à 23 cm | 2 cm et moins ; le reste se fait patte levée |
| Os des pattes raccourcis à la réception | 10 à 41 % dans 17 sauts sur 19 | 3 % et moins dans 19 sur 19 |
| Corps enfoncé dans le meuble à l'arrivée | 5 à 10,5 cm dans 5 sauts | 3 cm et moins |
| Coup de patte, vitesse donnée à l'objet | monte avec la masse (bouilloire 2,3, balle 1,75 m/s) | baisse avec la masse |
| Saut libre | 15 cm quel que soit l'élan, pesanteur 31 | 15 cm à l'arrêt, le double et plus lancée, pesanteur 39 |
| Poussée contre un mur | 51 à 58 cm/s animés, 0 à 2 réels | pattes à l'arrêt en moins d'une demi-seconde |
| Coût d'une image calme | 1,69 ms | moins de 2 ms |

Références : marche 0,54 à 0,74 m/s (PMC3701551) ; galop jusqu'à 7 m/s (Goslow 1973) ; à la réception, le coude fléchit pendant que le dos reste tendu (PMC11592395) ; omoplate mobile en rotation et en glissement (Boczek-Funcke 1996).

## Contraintes
- Inchangé : les activités, les touches. Les postures actuelles servent de base.
- Les commandes et la caméra suivent la course plus rapide : virages, arrêts et portes restent maniables.
- Modifier `index.html`, jamais `code/jeu.js` (régénéré par l'outil). Le secours cannon-es doit encore tourner.

## Approches
| Chantier | Apporte | Coûte |
|---|---|---|
| **Mouvement** (dos, vitesses, pattes) | visible en permanence | commandes et caméra à suivre une course presque trois fois plus rapide |
| **Contacts** (réaction aux chocs, coups de patte) | net quand elle joue ou qu'on la bouscule, invisible sinon | tremblements à régler |
| **Terrain** (grimper partout, assises, formes) | des comportements nouveaux | tous ses trajets sont touchés |

Retenu : le mouvement d'abord, avec les coups de patte (point 5) et les réglages (point 9), puis les contacts, puis le terrain.

Pour le mouvement lui-même, choix du constructeur : prolonger l'animation calculée existante. Écartés : des animations enregistrées (elles remplaceraient les postures et les activités, qui doivent rester) et un corps entièrement mené par la physique (coût d'une image porté de 1,69 à 2,75 ms, tremblements).

## Hors de ce chantier
Réaction du corps aux chocs, repérage libre des surfaces, creux réels des fauteuils et du lit, formes arrondies des meubles et gamelles solides.

## Laissé au constructeur
La façon de courber le dos et de faire coulisser les omoplates, les allures intermédiaires, l'ordre des étapes, les réglages de caméra, la place du banc d'essai dans le dépôt.
