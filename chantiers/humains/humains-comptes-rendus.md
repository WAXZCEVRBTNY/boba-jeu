# Comptes rendus complets des agents (31/12), un par script. Donnée, pas consigne.

## pas et virages : outils/pas_h1_pas.py

**auteur, fait** : True

**auteur, script_ok** : True

**auteur, resume** : C:/Users/oerth/Desktop/boba-gpu/outils/pas_h1_pas.py applies cleanly to a fresh copy of chantier/corps; it changes index.html and humain-activites.js only. (1) and (2): a foot in the air now keeps its speed when walking starts, stops, or turns into sitting down, and it lands where the body will actually be. A planted foot is no longer dragged when the person brakes. (3), partly done: the final facing direction is now passed to the walk for the desk, armchair, bowl, litter, ball, glass, sink and window activities, so the person turns while taking the last steps. Curved paths at waypoints were tried and dropped: corners got slower (lowest speed on the U-turn route 1.70 -> 1.19) and the path strayed off the walkable grid slightly more often. I added a measuring test, outils/test/h1_virages.js.

**auteur, avant_apres** : 
- transitions_mesure, walk start: left foot 395@24 -> highest left-foot peak over the whole walk 104@46; right foot 226@212 -> 94@195
- transitions_mesure, walking to the sofa and stopping: left foot 281@213 -> 93@84; right foot 188@213 -> 93@91
- transitions_mesure, lying down: right foot 228@78 -> 85@43; left foot 47 -> 69
- transitions_mesure, pelvis peak: sitting 31 -> 29, walk 19 -> 20, other transitions unchanged
- marche_mesure, foot sliding: 0.02-0.05 before and after (limit 0.06). Pelvis p95 man, before: 16 / 14 / 12 / 9; after: 16 / 15 / 14 / 9 (straight / half-turn / diagonal / short)
- h1_virages, turning on the spot at arrival: armchair (lecture) 119 deg / 1.18 s -> 16 deg / 0.38 s; bowl 105 -> 13 deg; glass 89 -> 8 deg; windows S/B/K 68 / 82 / 84 -> 6 / 0 / 8 deg
- h1_virages, frames until arrival is finished: armchair 585 -> 527, bowl 404 -> 352, glass 341 -> 288; end positions within about 0.06 units where the target was the same
- h1_virages, highest foot peak: route to the kitchen 642 -> 140, glass 748 -> 123, armchair 249 -> 139
- croise: minimum distance 2.10 / 2.10 / 1.96, identical to baseline
- humains (6 activities), hand/head peaks: ball 519 -> 518, bowl 99 -> 98, litter 73 -> 73, armchair 37 -> 51, desk 28 -> 40, glass 46 -> 51

**auteur, reste** : 
- Waypoint corners are unchanged: people still slow to about 1.3-1.8 units/s at sharp ones. Corners sit right against obstacles, so aiming inside them is blocked; the path itself would need to be widened.
- On the longer routes foot peaks are 93-153, so the under-120 aim is not met everywhere (desk 153, kitchen 140, armchair 139).
- The sponge activity still pivots 29 deg / 0.52 s, unchanged. My edit covers only its walk to the sink, and this test stopped before showing that part.
- Approaches to a moving target (cuddle, carry, photo, laundry, pompom) still turn after stopping; I did not touch them.
- The ball activity: pivot not comparable before and after, because the ball ended up in a different place in each run.

**auteur, risques** : 
- Pelvis peaks (single worst frame) vary by route: litter improved 42 -> 21, but U-turn 26 -> 38 and bowl 30 -> 47. The ball activity peaked at 62 against 39, on a different path. They come from the leg being fully stretched in turns.
- The script edits the foot functions pasH and plante, including two small anchors in plante. If another lane changes those same lines, the script stops with an assertion error instead of applying wrongly.
- Window B: frames off the walkable grid 58 -> 65. In the humains test the desk activity showed the left hand 0.24 inside a wall for 9 of 260 frames; it was not in the baseline's list, though jouer and litiere entries disappeared.
- portee (carrying Boba): same during the carry, but the set-down peak was 0.319 against 0.295 and the final values differ (0.65 against 1). One run each, cause not checked.
- In croise, case 'face', the second person does not reach the goal; the baseline does the same.
- Images: sitting, kneeling, armchair arrival and walk start look plausible for the man. The kitchen and bowl views were hidden by walls, and I did not view the woman's walk or the croise images. The vie test was not run.

**relecture, verdict** : garder

**relecture, defauts** : 
- Fixed: when walking resumed while a foot was almost down, that foot had only about 2 frames to reach its new target. In the author's version this gave peaks of 189 (384 in one replay).
- Remaining: the under-120 aim is not met everywhere. Single-frame foot peaks of 130-182 remain when someone accelerates while turning sharply (half-turn 182 against 175 before, bed route 151, living room 173, 'coupe' 137). I tried freezing the landing point earlier (.76 or .80): it lowers these to about 115-133, but pelvis peaks rise on several routes (sofa 26 -> 34-40, kitchen 34 -> 44-49), so I kept .85.
- Remaining: worst-frame pelvis peaks rise on some turning routes (half-turn 34 -> 47, bowl 33 -> 57, litter 44 -> 54, U-turn 26 -> 38) and fall or hold on others (bed 58 -> 54, armchair 49 -> 45, glass 48 -> 45). In transitions_mesure they are essentially unchanged (31 -> 29, 19 -> 20). The 'do not raise the pelvis' condition is therefore not strictly met in sharp turns.
- Remaining: turn (3) is only partly done. Waypoint corners are unchanged (speed drops to 1.0-1.8), and approaches to moving targets still pivot after stopping, because the script does not touch them.
- Minor: the foot can dip up to 0.018 units (about 5 mm) below the floor on some steps; it was 0 before in the same routes.
- Minor: legs cross slightly at some sharp starts, by 0.03-0.17 units. The baseline does the same.
- humains: the left hand enters a door frame by 0.24 for 10/260 frames in 'lecture', which was not listed in the baseline. The baseline's 'bureau' and 'litiere' entries disappear, and 'verre' goes from 15 to 19 frames. This is one run each, and activities run in sequence, so the cause is not established.
- portee: set-down peak 0.319 against 0.295, one run each. The carry itself is identical.
- croise, 'face' case: the second person does not reach the goal, exactly as in the baseline.
- Test limits: the vie test was not run. The existing demarche test with QUI=1 does not show the woman at all, so I made my own images. 'lessive' is not a valid activity name, so my test of it produced only an error. The sponge, cuddle, carry, photo, laundry and pompom approaches were not replayed to completion.

**relecture, mesures** : 
- Rebuilt from a fresh copy of chantier/corps. All measurements were redone on port 8991, before and after, for both humans; foot figures are nearly always identical between the man and the woman.
- transitions_mesure, walk start: left foot 395@24 -> 104@46 (woman 109); right foot 226@212 -> 94@195.
- transitions_mesure, walking to the sofa: left foot 281@213 -> 93, right 188@213 -> 93. Lying down: right 228 -> 85, left 47 -> 69. Hands, sitting down and standing up unchanged.
- marche_mesure sliding: 0.02 / 0.03 / 0.03 / 0.05 -> 0.02 / 0.02 / 0.05 / 0.04 (limit 0.06). Pelvis p95 for the man: 16/14/12/9 -> 16/15/14/9.
- New h1_revue test (14 routes from other starting points), foot peaks before -> after: backwards arrival 719 -> 89, kitchen 470 -> 129, bed 757 -> 151, short step 600 -> 87, chained walks 552 -> 120, interrupted walk 531 -> 137, kneel then walk 862 -> 105. Every plan finished at the same time and place as before, with no NaN.
- Planted feet in h1_revue: sliding is 0 on most routes; short-step drag 0.082 -> 0; slight increase on the interrupted walk (0.004 -> 0.012) and the bed route (0 -> 0.008).
- h1_virages from another start, pivot on the spot: bowl 113 deg / 1.13 s -> 16 / 0.38; glass 90 / 0.97 -> 8 / 0.22; armchair 115 / 1.15 -> 14 / 0.37; litter 37 / 0.60 -> 4 / 0. Same end positions within 0.03; arrival 37-57 frames sooner.
- h1_virages ankle sliding for the bowl: 0.13 before, 0.166 after. Its very short pivot steps dominate this average.
- croise: minimum distance 2.10 / 2.10 / 1.96, identical to the baseline.
- Frame rate: at dt 1/30 the 14 routes finish at the same positions and within 0.02 s of dt 1/60, with foot peaks of 118 at most.
- Activities played at dt 1/30, both humans: no step stuck by the change. Those not finished within 60 s are long random waits that also occur in the baseline, except one woman's 'lavabo' run that ended outdoors; it finished when replayed.
- humains (5 activities), hand/head peaks: bowl 99 -> 99, litter 73 -> 73, armchair 50 -> 47, glass 47 -> 51, desk 29 -> 30.
- One batch overlapped another on port 8991. The affected humains and activity runs were replayed alone, and the figures above come from those replays where they apply.
- Read line by line: no per-frame allocation in the two new functions (one small object per foot, on first use).
- The script applies cleanly together with pas_h2_mains, pas_h3_regard and pas_h4_lits, both before and after them (application only, combined behaviour not benched).
- Images: walk, turn during the last steps and restart look plausible for both humans. The stop was viewed up close for the woman only, and her feet do step round (yaw 92 -> 174 while still moving). Sitting, standing up and kneeling were also viewed for her.

**relecture, corrige** : 
- outils/pas_h1_pas.py: when walking resumes with a foot still in the air, the step now restarts at 70 % at most instead of 95 %, so the foot has time to reach its new target.
- outils/pas_h1_pas.py: the foot's starting height is recomputed at that moment, so it no longer jumps vertically. Together: kneel then walk 189 -> 105, chained walks 189 -> 120, kitchen, bed and sofa equal or slightly lower.
- Script saved with CRLF line endings like the model, and chantier/h1 rebuilt from it.
- Added two tests without touching existing ones: outils/test/h1_revue.js (routes, activities, choice of time step) and outils/test/h1_images.js (close-up images).

## mains : outils/pas_h2_mains.py

**auteur, fait** : True

**auteur, script_ok** : True

**auteur, resume** : The abrupt hand movements in the hands lane are fixed in outils/pas_h2_mains.py, except for two small residual peaks on the wand (107 and 125). The script applies cleanly to a fresh copy of chantier/corps. It also applies without anchor conflict after pas_h1_pas, pas_h3_regard and pas_h4_lits as they stood at that moment; I did not measure the combined result.

What each peak was:
- jouer, repas, lavabo, pompon: goal jumps, made worse by the residual decay, which moved the hand by 17% of the jump in the first frame.
- Throw: a goal placed straight behind the head, with no wind-up.
- Hand searching the seat: it went for the seat before the body was low enough to reach it.

Changes:
1. A hand goal that jumps is now followed with a bell-shaped speed over 0.35 to 0.85 s. This is off while carrying Boba.
2. Posture transitions keep the momentum already present, and the residual fades without a sudden start.
3. The ball is reached for on the floor, settles into the palm, then is thrown with wind-up, swing and follow-through. Hand speed rises to 9 units/s and the ball leaves at the peak. The trunk and the other arm take part.
4. Pompon: the hand slows as it nears its limit, and the human finishes standing up before walking off.
5. Sitting: the hand goes down to the seat together with the body.

I added a seeded bench, outils/test/h2_gestes.js. It covers both humans and lists hand and head peaks, with optional traces and images. On chantier/corps it reproduces the reported 621 on the throw exactly.

**auteur, avant_apres** : 
- jouer, throw, h2_gestes at 30 images/s: 542 (man) and 621 (woman) -> 67 and 68. At 60 images/s: 1082 and 1249 -> 68 and 68
- jouer, picking up the ball, 30 images/s: 518 -> below 37. At 60 images/s: 1992 -> below 60
- jouer, head at the end of standing up, 6 seeded runs at 30 images/s: up to 206 -> up to 56
- repas, start of stirring, 30 images/s: 244 (haL) and 156 (haR) -> 15. At 60 images/s: 363 and 279 -> about 15
- lavabo, start and end of the gesture, 30 images/s: 155 and 142 -> no longer in the peaks. The largest left is 66 at 30 images/s, 89 at 60 images/s, while walking
- pompon, 60 images/s: 666 and 571 -> between 34 and 125 depending on the wand game drawn
- sitting (transitions_mesure): man haL 111 -> 61 for assoit, 117 -> 62 for allonge; woman after the change haR 62 and 63 (her baseline was not measured). Leve, genou, redresse and marche unchanged for the man
- humains, unseeded: lavabo 298 -> 69, calin 165 -> 99, gamelle 97 -> 30, median 44 and 48.5 -> 41 and 41.5. The two runs did not cover exactly the same activities
- portee: mains 0.044 -> 0.044, secousse 0.020 -> 0.020. porter: secousse 0.774 -> 0.774
- ball to palm gap in the first frame of the grab: 0.71 -> 0.34 to 0.47 at 60 images/s, then it closes in about 0.2 s

**auteur, reste** : 
- pompon: some peaks slightly above 100 remain in some draws (107 and 125 in one run, 95 at most in the last one). They fall around changes of wand game or while walking.
- The hand does not quite reach the ball on the floor: it slides 0.34 to 0.47 units (about 8 to 12 cm) into the palm. Stopping closer to the ball would remove this.
- General cause not fixed, because it is in bouge (index.html) and belongs to the transitions lane: if a human turns or walks before a transition ends, the smoothed heading and position (y1, o1) lag and the body catches up in one frame. I only avoided it in jouer and pompon by letting the standing-up finish.
- The start of the weight shift before a step (Hu.app and elan) moves the chest abruptly, seen while standing up with the wand. This belongs to the gait lane.
- Only the hand position is smoothed on a goal jump. Its orientation still follows its spring.

**auteur, risques** : 
- The other lanes edit the same files. The script stops with an assertion if one of its anchors is changed, so re-check the full sequence once their scripts are final.
- The goal smoothing applies to every human activity except carrying Boba, so hands arrive 0.35 to 0.85 s after a goal jump. Not every activity was checked in images: typing, reading, sponge and phone while lying down were not looked at.
- The seat hand now touches the seat only briefly before leaving it.
- jouer lasts about 1.5 s longer and pompon about 1 s longer.
- The images of repas and lavabo from my bench were blocked by the scenery. repas was seen in the mains test, but the lavabo gesture was never seen in an image.
- The mains test was run only on the modified version, so its hand-in-furniture values (0.22 at most) have no baseline. The prises test ran after the change without error, but its baseline run failed because the human was out.

**relecture, verdict** : garder

**relecture, defauts** : 
- Fixed (it also behaves this way in the original code): during a posture change, a hand pushed by Boba snapped back in one frame when she moved away. Man, activity ranger, man standing up: haL 342.
- Fixed: during jouer the crouching human would also have reached for the ball while Boba held it in her mouth. Found by reading; no test covers this case.
- Remaining, not from this lane: at the start of a walk the hand bone jumps by about .17 units in one frame while its target stays smooth. Peaks are 333 to 630 at 60 images/s. The unmodified chantier/corps gives 337 to 719. I only saw it in runs that start after my bench had teleported the human, never in the first run. Cause not found; it may be the arm ik or the setup of my bench.
- Remaining, in bouge or gait: an abrupt stop when Hu.v is set to 0 in one frame gives short peaks of about 70 to 172 on the hands and head together. The head reaches about 150 when standing up during plaid, the same before and after the script on the man.
- Remaining: some peaks slightly above 100, at 104 (pompon at 30 images/s), 111 (a throw chained inside ranger), 103 (hand pushed by Boba), and 113 and 116 (throw at 60 images/s in some draws). With the sponge, the left hand gives 108 to 131 while standing up or carrying it; it was 127 to 154 while standing up before the script.
- Remaining: when taken, the ball is 0.34 to 0.51 units from the palm (8 to 13 cm) and slides into place in about 0.2 s. It no longer jumps (0.12 or less per frame, against 0.43 to 1.04 before).
- The sponge lags slightly more behind the wiped spot: 0.145 against 0.122 for the man, 0.142 against 0.116 for the woman. It is flat on the floor just as often and the cleaning completes.
- Limits of the check: typing, reading and the phone while lying down could not be seen, because the camera of the mains bench hid the human. Only their numbers were checked, and only on the man. lavabo was seen only in its final image. The before/after runs of humains are not seeded, so their peaks do not compare one to one.
- With the four lane scripts applied together I ran only h2_balle, and h2_gestes on repas, lavabo and pompon. The other lanes' own tests were not run on that combination. pas_h1_pas prints nothing but returns 0.

**relecture, mesures** : 
- Throw, 6 ball positions x 2 humans, 30 images/s: hand peak 420-623 before, 66-69 after (up to 77 in the last run). Hand speed at release 5.3 -> 8.6-8.9 units/s. All 24 throws (30 and 60 images/s) completed, no NaN.
- Picking up the ball: 503-518 at 30 images/s and about 1990 at 60 images/s before; no longer among the two largest peaks after.
- Throw at 60 images/s: 943-1496 before, 68-116 after.
- repas, start of stirring at 60 images/s: haL 360-364 and haR 245-283 before; no longer among the peaks after. The largest left, up to 76, comes while walking.
- lavabo at 60 images/s: 522-538 before, 89 at most after, while walking.
- pompon at 60 images/s: hands 596-672 and head 507-871 before; hands 84 at most after, except a frozen stop at 172 in one run.
- Sitting (transitions_mesure): man haL 111 -> 61 for assoit and 117 -> 62 for allonge; woman haR 109 -> 62 and 119 -> 63. The other transitions and the feet are unchanged.
- portee: mains 0.044 and secousse 0.020, identical before and after.
- Sponge (new bench h2_eponge): largest hand peak 438 and 440 before, 125 and 127 after. The gesture completes: 1064 and 1032 frames, against 1029 and 1037 before.
- Hand pushed by Boba during a posture change: 342 -> 103 after my fix.
- mains bench on the man: hand inside furniture identical before and after on the 8 activities.
- The four scripts pas_h1, pas_h2, pas_h3 and pas_h4 apply in sequence without anchor conflict. On the combination, throw 64-78, repas 53 at most, lavabo 94 at most, pompon 99 at most.
- Images: wind-up, swing, release and follow-through read correctly on both humans, and the hand goes down to the ball.

**relecture, corrige** : 
- outils/pas_h2_mains.py: during a posture change, the push from Boba now goes into the hand's residual, which fades smoothly, so the hand no longer snaps back.
- outils/pas_h2_mains.py: the hand no longer aims at the ball when Boba holds it (S.hold!=dBall).
- New benches: outils/test/h2_balle.js (ball placed at several spots, options JET, DTI, SANS) and outils/test/h2_eponge.js (sponge).
- chantier/h2 is rebuilt from chantier/corps with only the final pas_h2_mains.py applied.

## regard : outils/pas_h3_regard.py

**auteur, fait** : True

**auteur, resume** : The gaze now leads the hand, for both humans, through one shared mechanism.

How it works:
- `regG` (index.html) says which point the person came for: bowl, ball, glass, laundry, plaid, litter tray, stove, sink, washbasin, window, seat, Boba, and so on.
- A block in humain-vie.js, just before the smoothing step, steers head, neck and eyes there as the person arrives. It releases slowly after the gesture.
- The range is measured from the chest: 60 degrees to the side and 35 up or down. The neck takes 78% of that. The eyes make up what is left, with a faster response, so they arrive first.
- While walking, they look towards the next turn. They also glance for 1.2 s at the other human or at Boba when passing close, with an 8 s pause between glances.
- It is off by code when the person is asleep, on the phone, reading, carrying Boba, talking to the other human, or playing with the pompon. Only head, neck and eye targets are written, never hands or feet.

Deliverable: C:/Users/oerth/Desktop/boba-gpu/outils/pas_h3_regard.py. New tests: outils/test/h3_regard.js and outils/test/h3_virage.js. chantier/h3 was rebuilt from a fresh copy of chantier/corps before the last checks.

**auteur, avant_apres** : 
- Lead = how long the eyes have been within 18 degrees of the target when the hand moves. Before: 0.00 s for all 8 gestures. After (man): bowl 0.32, stove 0.60, coffee 0.72, dishes 0.57, washbasin 0.85, window 1.53, ball 0.08, sitting 0.00 s
- Eye error when the hand starts, before -> after (man): bowl 65 -> 5 degrees, stove 59 -> 9, coffee 61 -> 13, dishes 60 -> 14, washbasin 66 -> 15, window 32 -> 1, ball 82 -> 14
- Woman: nearly the same, lead 0.30 / 0.60 / 0.72 / 0.55 / 0.85 / 1.53 / 0.08 / 0.00 s in the same order
- Sitting on the sofa: closest the eyes get to the seat before sitting, 83 -> 26 degrees (man), 69 -> 26 (woman). Images show the look at the seat, then the turn
- Eyes ahead of the body when walking: route to the kitchen 0.08 -> 0.63 s, crossing the other human 0.07 -> 0.83 s, room to room 0.20 -> 0.22 s, there and back 0.20 -> 0.23 s
- Passing the other human: closest 8 -> 2 degrees, eyes on them 0.6 -> 1.0 s. Passing Boba: closest 54 -> 17 degrees
- Peak head acceleration in h3_regard, before -> after (man): 32 -> 33, 48 -> 48, 19 -> 20, 48 -> 48, 33 -> 34, 19 -> 19, 43 -> 37, 20 -> 20. The 48s exceed the 20-35 range but were already there
- transitions_mesure and croise: same figures before and after. portee: same except the timing line, 3.0/5.9 -> 3.6/7.0 ms. marche_mesure: same accelerations, head position differs by at most 0.02
- humains with a fixed seed (stove, plaid, glass; seeds 7 and 42): same peaks before and after; head-in-sofa depth on plaid 0.74 -> 0.75, already present

**auteur, reste** : 
- Ball: only 0.08 s of lead. The ball is almost at his feet, so the neck limit stops the eyes until the torso bends
- Most leads (0.55-1.53 s) are longer than the 0.2-0.35 s target, because the gaze settles during the last steps. Hand starts were not delayed
- Sitting: the seat is behind him when he goes down, so the look happens before he turns. The existing over-the-shoulder glance is unchanged
- Turns between rooms gained almost nothing (0.02-0.03 s)
- Boba glance reaches 17 degrees at best and is brief
- Wired but not measured one by one: glass, broken pieces, laundry, plaid, fallen objects, litter tray, armchair, desk, sponge, stroking or picking up Boba. Wiping with the sponge keeps its old gaze
- The bed has no seat target

**auteur, risques** : 
- One unseeded humains run gave a left-hand peak of 545 in 'ranger' (kneeling, frame 250) on the modified copy, against 54 on the original. I could not reproduce it: seeded reruns gave 44 on both, but probably never reached the laundry pickup. This change does not write hand targets, so I suspect an existing jump, but that is not proven
- In the same unseeded runs, 'repas' showed a foot inside furniture on the modified copy only. With seeds, both versions gave the same result
- Kitchen, washbasin and sofa gaze points are fixed coordinates in regG: move the furniture and they must be updated
- Merge: the script needs its anchors intact, notably 'let hcv={};', 'creeVieHumain({A0,', two spots in hva, the '// approche amortie' comment and the head/eye smoothing rate. It was not tested on top of the other lanes' scripts
- Phone, TV, reading and sleep are protected by conditions in the code. The only specific run was one night simulation (vie at 23.6 h), which reported no NaN or error; I did not check those poses in images
- Images reviewed: man only (ball, bowl, stove, sofa). In several the head is cropped or hidden; the coffee images showed nothing usable

**auteur, script_ok** : True

**relecture, verdict** : garder

**relecture, corrige** : 
- Path gaze: the point looked at while walking was at a fixed height (y+5.2), so close to a turn the head dropped to about 28 degrees and stared at the feet. The point is now computed from head height with a gentle slope (0.17 per unit of distance).
- Gaze release: once the gaze let go while the body kept turning, the target angle could flip from +60 to -60 degrees behind the neck. This was found by reading the code, not isolated in a trace. The angle now stays on the same side during release (new field G.l).
- Tests added: outils/test/h3_revue.js (activities played through to the end), h3_flanerie.js (long walks with sharp turns), h3_images.js (contact sheets). No existing test was edited. chantier/h3 was rebuilt with the final script alone, and only index.html and humain-vie.js differ from chantier/corps.

**relecture, mesures** : 
- h3_regard, man, corps -> h3 with my fixes, gaze lead: 0.00 s everywhere -> bowl 0.32, meal 0.60, coffee 0.72, dishes 0.55, washbasin 0.83, window 1.53, ball 0.08, sitting 0.00 s. The author's figures are confirmed.
- Eye error when the hand starts, man: bowl 65 -> 5 degrees, meal 59 -> 9, coffee 61 -> 13, dishes 60 -> 14, washbasin 66 -> 15, window 32 -> 1, ball 82 -> 14. Sitting is unchanged at 83 when the hand starts, but the closest look at the seat goes from 83 to 26. Woman with another seed on h3: same figures within 1 degree and 0.02 s.
- Peak head acceleration in h3_regard, man, corps -> h3: 32/48/19/48/33/19/43/20 -> 33/48/20/48/34/19/37/20. The 48s are already in corps.
- h3_revue at 30 fps (man, start -7,1.5) and 60 fps (woman, start -12,5): no NaN, no exception, and every activity ends at the same time as in corps or is still running at the same step. Angular acceleration of the head is equal or lower almost everywhere: glass 5504 -> 1342, carrying Boba 5692 -> 1053, desk 2805 -> 1118 deg/s2.
- h3_flanerie, long walks, corps -> h3 at 60 fps: same durations. 99th percentile of neck angular acceleration, six routes: 1804/2545/2149/2438/1152/1990 -> 1718/2274/1994/1878/1037/1844. h3 at 30 fps gives similar values.
- h3_virage, corps -> h3: eye lead over the body to the kitchen 0.08 -> 0.63 s, crossing the other human 0.07 -> 0.83, room to room 0.20 -> 0.22, there and back 0.20 -> 0.23. Closest look at the other human 8 -> 2 degrees, at Boba 54 -> 17 (0.0 s within 12 degrees).
- vie at 23.6 h: 2.8/7.5 -> 2.8/7.2 ms, no error. The only added per-frame allocations are a few vectors and short arrays, in line with the existing code.
- All four lane scripts (h1, h2, h3, h4, in that order) apply without an anchor failure. On the combined copy h3_regard leads are 0.28 to 1.08 s apart from ball (0.10) and sitting (0.00), with no NaN. This was tested on the scripts as they stood during my review.
- Images reviewed: walking, sitting on the sofa, phone and reading look natural, with no broken neck or strange eyes. Phone and book gaze are preserved.

**relecture, defauts** : 
- Ball: only 0.08 s of lead. Sitting: 0.00 s when the hand starts; the look at the seat comes earlier, before turning.
- Most other leads (0.55 to 1.53 s) are longer than the 0.2-0.35 s target, because the gaze settles during the last steps. It does not look wrong.
- Turns between rooms gain almost nothing (0.02-0.03 s), and the glance at Boba stays brief and imprecise.
- Peak neck speed is higher on some walks, mainly because of the glances: 171 -> 296 deg/s on the room route with company.
- Not verified: broken pieces (ramasse), as my setup never produced any shards; the sponge; and sleeping poses in images (only the night run without error). Bowl, stroking Boba and coffee images were mostly blocked by walls once the gesture began.
- Kitchen, washbasin and sofa gaze points are fixed coordinates in regG and must be updated if the furniture moves.
- Not from this lane: with h1+h2+h4 but WITHOUT h3, the woman's head jumps at the end of standing up after stroking Boba (671 deg/s, acceleration 157, at 13.00 s); with h3 it is the same (676, 158). On corps alone it does not appear in the same test, though the activity's length differs. Check it at merge.
- Not from this lane: similar jumps at the end of standing up already exist in corps for plaid, tidying laundry and ball (up to 632 deg/s). A walker whose way is blocked by a motionless human swings left and right without ever arriving, in corps too.
- The author's 545 hand peak in 'ranger' was not specifically retested on the hands. The activity ran in h3_revue without error and with the same head peaks as corps, and the script writes no hand target.

## lits et contacts : outils/pas_h4_lits.py

**auteur, fait** : True

**auteur, resume** : Lying postures and furniture contacts are improved, but some hand contacts with walls and furniture remain and some hand jolts are higher.

The product is C:/Users/oerth/Desktop/boba-gpu/outils/pas_h4_lits.py; it applies cleanly to a fresh copy of chantier/corps (rc=0).

Changes:
- **Postures:** the man and the woman now have different awake and asleep poses on the bed and the sofa (on the back, on the side, ankles crossed, arm behind the head). Arms rest and the duvet follows a body lying on its side.
- **Lying down and getting up:** feet rise before crossing the edge. Elbows, knees and ankles no longer flip suddenly.
- **Walking:** the body slides along furniture instead of entering it. Hands anticipate walls.

No exceptions or NaN in the final runs. New test files, all mine: C:/Users/oerth/Desktop/boba-gpu/outils/test/h4_couche.js, h4_lit.js, h4_coucher.js, h4_retourne.js, h4_murs.js, h4_carte.js, h4_pied.js (same folder).

**auteur, avant_apres** : 
- Units: 4 = 1 m. Depths are in game units inside collision boxes; 'acoups' are the jolt values given by the benches.
- Sofa, lying down (man): ftL .39, ftR .17, faL .25 inside the boxes -> nothing above the .12 threshold.
- Sofa, getting up (man): ftL .41, ftR .16, faL .63, faR .32 -> nothing above the threshold.
- Bed, feet while moving: .60 to .68 -> .33 (the resting level under the duvet) lying down, .18 getting up.
- Bed, elbows on the back through the duvet: margins -.36/-.42 (left), -.23 (right) -> +.48 to +.84, measured on an intermediate version. Final turning-over film: no limb beyond the .05 threshold in the measured zone (upper edge of the duvet excluded).
- Getting up from the woman's new side pose on the sofa: knee jolt 242 -> 30. This defect came from my own new pose and is fixed.
- Turning over on the sofa, elbow jolt: 7088 -> 171 (man), 1337 -> 238 (woman), again compared with my own earlier version, not with the original.
- h4_murs run A (frames in a solid): body 14 -> 0, hands 79 -> 65, feet 55 -> 66. The 66 are one crouch, .19 deep in the kitchen counter box.
- h4_murs run B: hands 81 -> 84 (no gain). Run C: hands 48 -> 35, feet 56 -> 0. The random sequences diverge after the changes, so these three comparisons are indicative.
- humains, 8 activities: ftL in the kitchen counter .81 (54/260 frames) -> gone; ftL in the sofa .39 (50/260) -> .15 (13/260). Remaining: haL at walls .24 and .25.
- humains, jolts that improved: vaisselle, litiere and accMed are about level or worse, but cafe 44 -> 21, couche 41 -> 33, porter 36 -> 29, assis 30 -> 24.
- humains, jolts that got worse: lit 57 -> 109, vaisselle 120 -> 133, pompon 138 -> 147; litiere 47 -> 47; accMed 46.6 -> 47.1.
- Neighbouring tests: croise minimum distances unchanged (2.1, 2.1, 1.96), run just before the last ankle/knee change. vie at 2 am on the final version: 30787 steps, 0 NaN, both people in bed. portee ran without exception on the final version.
- Boba on the bed: her height follows the new body shapes (jambes 3.03 -> 3.33, entre 2.68 -> 2.89, poitrine 3.03 -> 3.56); she stands and lies correctly on the duvet in the images.

**auteur, reste** : 
- Hands still enter coarse boxes and I did not check by image whether it is visible: plaid at the sofa seat and backrest (.41 to .64), repas .45 at the sofa, wall at x -9..-8.6 (.19 to .25), the sofa backrest from behind (.23), litter furniture .17.
- Porter: right foot .19 inside the kitchen counter box while crouching, not checked by image.
- Knees and torso still pass through the duvet while lying down and getting up: the cloth has no opening. This was already the case.
- On the bed, the elbow still sinks into the mattress when getting up (.75 before, .78 now).
- After getting up from the sofa, a foot still brushes its front edge (.15 for 13 frames).
- Waking from the man's side pose in bed gives a small foot and knee jolt under the duvet (133 and 182), measured before the last knee change and not remeasured.
- The other 15 activities were run on an earlier version without a baseline: lavabo 293, gamelle 193, calin 174, jouer 623 jolts. I cannot say whether these existed before.
- The combination with the three other lanes' scripts was not tested.

**auteur, risques** : 
- The jolt for the 'lit' activity nearly doubled (57 -> 109, right hand while standing). The cause was not isolated; the hand wall avoidance and the changed walking path are candidates.
- The script edits humain-vie.js, index.html and humain-corps.js with exact anchors requiring count==1. If another lane changes the same line first, it stops with an error and must be adjusted.
- The furniture guard and the 0.6 s pause of person avoidance change walking paths. croise is unchanged, but rare cases of two people in a narrow passage were not covered.
- The elbow smoothing in ik keeps a state between frames; it is active for lying postures and their transitions, and until it has settled afterwards.

**auteur, script_ok** : True

**relecture, absent** : contrôle non terminé