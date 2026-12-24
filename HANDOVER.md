# Passation Dédé

Dépôt digitalbosszayneb/le-selectionneur-dev, branche codex/dede-selection. La branche inclut deux corrections héritées et l’audit de la copie 4cb0df7. Récupérer avec git fetch origin puis git switch codex/dede-selection et git pull --ff-only. Vérifier le SHA distant. Ne pas mélanger le travail Arena.

Étape initiale terminée. Les huit documents à la racine organisent la reprise. La base associe encore un pays seul à un point, confond nom et identifiant et annonce « connecté » avant réception. Prochaine étape, une seule file pour le pays ou le drapeau, équitable et bornée. S’appuyer sur pays.js, interventions.js, speaker/, voix/, v2/ et canal.js. L’aperçu personnel existant héberge une autre application, ne pas l’écraser.

## File prête
Le module selection/moteur.js a passé les essais de logique. Pays, drapeau et traitement de l’identité y sont centralisés. Suppression des exceptions dans pays.js, jeu.js et repliques.js, ajout de drapeaux/il.svg et retrait de la soucoupe dans evenements.js et repliques2.js. Reste à brancher la scène et le son. Aucun trafic Euler réel.

## Étape 1 · scène d'aperçu (23/12/2026)
Une scène jouable avec le vrai jeu : un faux candidat avance, sa fiche apparaît (avatar générique, drapeau, pseudo, commentaire validé), Dédé parle avec ses vraies voix, un gros tampon SÉLECTIONNÉ ou RECALÉ s'affiche. Modifs : `index.html` (avatar, tampon, `apercu.js`), `jeu.js` (`tamponVerdict`, la fiche garde le commentaire au verdict), `v2/v2.css`, `apercu.js` (n'agit qu'avec `?apercu` ou `window.APERCU`), `outils/apercu/construire.cjs`.
Refaire l'aperçu privé : `node outils/apercu/construire.cjs <dossier>` puis publier ce dossier en artefact privé (jamais sur main ni sur le jeu public).
Pas encore fait : le moteur `selection/moteur.js` tourne en parallèle mais ne pilote pas encore la scène (la file visible est toujours l'ancienne) ; la liste d'attente `#d2-file` est cachée derrière la fiche ; file de petits joueurs près du tunnel ; gag « Allô coach ! » ; photo de profil (avatar générique seulement) ; Nina n'est pas voulue dans l'aperçu (Piper coupé).
Demandes de la spectatrice notées dans ROADMAP.md (inspiration jeu de videur, tableau de remerciements, voix plus jeune et plus clash).

## Étape 1 bis · retours de la spectatrice sur l'aperçu (23/12/2026)
- Constat : Dédé répondait par des phrases génériques (« Je dis oui, mais je te surveille ») et la fiche était petite, en bas, sans photo. La branche avait perdu l'usage de `REPLIQUES.themes` (22 thèmes, 78 phrases déjà voisées) présent sur main.
- Fait : `verdictModele` (jeu.js) reprend les thèmes selon le commentaire (mêmes règles pour tous, le thème ne change que la phrase, et seulement si la phrase a une voix) ; fiche remontée à y=975 (Dédé reste visible, hors zone du chat TikTok), avatar dessiné ou photo de profil (`photoDe`, seulement depuis les serveurs d'images TikTok fournis par TikFinity/Euler, repli sur l'avatar si l'image échoue, désactivable avec `R.photos=false`), « SIGNE PARTICULIER » tiré d'une liste de 20, commentaire sur 2 lignes, bug corrigé (la ligne de boutons « idle » restait affichée à cause de `[hidden]`).
- 13 nouveaux thèmes d'argot (flemme, hess, tenue, chaud, défi, quartier, crush, poste, penalty, humour, nul/débutant, coucou, rap) : 52 phrases SANS voix tant que `gen2.py` (Chatterbox, local, gratuit) n'a pas fini ; le jeu les ignore en attendant (`avecVoix`).
- Reste : voix de ces 52 phrases, élargir encore les thèmes, Nina « cagole » (texte d'abord), file de petits joueurs près du tunnel, gag « Allô coach ! », photo non testée avec un vrai flux TikFinity/Euler (testée avec une fausse URL TikTok).

## Étape 1 ter · file visible, remerciements, voix de Nina dans l'aperçu (23/12/2026)
- Demande : « j'entends pas la voix de Nina… la file avec les gens et leurs noms qui attendent… les cadeaux ne sont toujours pas dedans ».
- **File visible** (`#d2-queue`, jeu.js `majQueue` / `figureSVG`) : à gauche de Dédé, jusqu'à 5 petits joueurs dessinés (maillot numéroté, variés selon le pseudo) qui avancent vers Dédé depuis un tunnel de stade, chacun avec son pseudo et son drapeau, plus « N dans la file ». Pilotée par la vraie file (`majD2File`), même ordre pour tous. Remplace l'affichage de l'ancienne file masquée par v2.
- **Mur de remerciements** (`#d2-merci`, `ajouterMerci`, `ICONES_CADEAU`) : à droite, « MERCI ❤ » + 4 derniers cadeaux REÇUS (icône dessinée par nous, pseudo, nom du cadeau). Branché sur `surCadeauSimple` seulement. **Aucun effet** sur la file, le verdict ou le score ; pas de liste de prix, pas de « envoie X pour obtenir Y ». Disparaît seul après 20 s.
- **Voix de Nina dans l'aperçu** : le modèle Piper (63 Mo) dépasse la limite de l'artefact. Les phrases de Nina sont enregistrées avec le vrai Piper (Chromium, `outils/apercu/nina/`, 33 mp3, 0,5 Mo) puis rejouées par `construire.cjs`, qui remplace seulement `suivant()` de speaker.js dans le dossier d'aperçu. Le code du jeu et le speaker du dépôt ne changent pas. Une phrase non enregistrée reste texte seul. Pour en ajouter : lancer la scène avec le vrai Piper, récupérer `nina-brut.json`, `node outils/apercu/nina-convertir.cjs <fichier>`.
- Aperçu : boutons « Oui », « Non », « 👥 File » (5 faux joueurs), « 🎁 Merci » (faux cadeau, aperçu seulement, jamais dans un vrai live). Aperçu mis à jour en privé (aucune publication).
- Voix des 52 répliques d'argot : génération `gen2.py` relancée (8/52 faites au moment de la sauvegarde) ; à construire avec `construire.js` quand elle est finie.
- Reste : voix des 52 phrases, test sur iPhone réel (son + interrupteur de sonnerie), Nina « cagole » (texte, puis autre voix gratuite à tester), « Allô coach ! », photo avec un vrai flux TikFinity/Euler, mur de remerciements avec un vrai flux de cadeaux.

## Étape 1 quater · éléments de la vidéo de référence (23/12/2026)
- Retour : « je vois aucune file, pas de cadeaux, c'est pas comme sur la vidéo ». Causes : la file n'apparaissait qu'avec des gens en attente (l'aperçu ne jouait qu'un seul candidat) et les cadeaux seulement après un cadeau. L'aperçu démarre maintenant avec 5 faux joueurs, garde la file remplie et affiche deux cadeaux déjà remerciés. Numéro de version des fichiers passé à `2026122302` (cache iPhone).
- **Colonne « REÇUS CE SOIR ❤ »** : une plaque seulement pour un cadeau réellement reçu (nom du cadeau, icône dessinée, ×N reçus, « merci <pseudo> ! »), les 4 plus récents ; invisible tant que rien n'est arrivé (pas de case vide ×0, corrigé après retour de la spectatrice). Ni prix, ni pouvoir (le menu cadeau→pouvoir de la vidéo est volontairement refusé, voir TIKTOK_COMPLIANCE).
- **Compteurs SÉLECTIONNÉS / RECALÉS** (vrais compteurs `J.admis` / `J.refoules`).
- **Vote du chat** (`voteVoulu`, `voter`, `choixVote` dans jeu.js) : Dédé « hésite », le bandeau devient « VOTE ! Écris OUI ou NON », la fiche affiche OUI/NON et un décompte de 12 s. Une voix par personne, gratuit, le candidat ne vote pas pour lui, aucun cadeau n'intervient. Majorité = verdict (la réplique est recalculée avec `verdictModele`), égalité ou aucun vote = Dédé tranche. Déclenchement : environ 1 fiche sur 5, tirée par le même calcul pour tout le monde, seulement si ≥ 3 autres personnes ont écrit dans la dernière minute, file ≤ 2, tempo pas « court ».
- **« Allô coach ! »** (`noterAllo`, `gagAllo`) : un commentaire « Allô coach / Allô Dédé » met une pastille verte avec décompte de 9 s, puis, entre deux fiches (jamais pendant un verdict), gros titre ALLÔ COACH ! + pseudo (+ N autres) et Dédé danse. Gratuit, sans effet sur le jeu, une fois par personne toutes les 30 s.
- Aperçu : boutons « +1 », « Vote » (de faux votants écrivent oui/non par le vrai chemin du jeu), « Allô », « Merci ».
- Volontairement pas repris : l'objectif de likes, les pouvoirs liés aux cadeaux (aucun avantage pour likes/cadeaux/abonnements).
- Reste de la vidéo non fait : fiche en haut de l'écran (ici en bas pour laisser Dédé visible), bulles de photos au-dessus de la tête des joueurs, écran « SOIRÉE N°1 — merci à tous » en fin de partie, voix de Dédé pour les phrases du vote.

## Étape 1 quinquies · la logique doit se voir (23/12/2026)
- Retour : « je comprends rien à la logique du jeu ». Dans la vidéo de référence : la personne qui demande à entrer est celle qu'on voit à côté du videur, puis elle entre ou elle repart. Chez nous la fiche était séparée de la file et personne ne passait.
- Maintenant (`majQueue`, `passageVerdict` dans jeu.js) : la personne examinée prend la 1re place devant Dédé (étiquette dorée, même numéro de maillot que sur la fiche), les autres attendent derrière. Verdict : ✓ SÉLECTIONNÉ = elle marche et entre dans le tunnel ; ✕ RECALÉ = elle secoue la tête et repart. Le gros tampon est réduit pour ne pas cacher ce passage. La suivante avance.
- Aperçu seulement : la liste de pastilles « FILE D'ATTENTE » est masquée (doublon avec la file visible) ; l'écran d'accueil explique les 4 étapes.
- Retour sur le style : elle aime le langage et la voix « jeune, frais » de la vidéo → garder ce ton pour les nouvelles répliques et leurs voix.
- Pas fait : tableau des scores par pays (Match 1) encore affiché, bande TURBO/VÉLO PLUS ; à simplifier si elle le demande.

## Étape 1 sexies · Nina visible et jeune, vannes, feintes, recherche de bugs (23/12/2026)
- Retour : « ça bug, la voix n'est pas celle de la vidéo, appelle-les par leur prénom/pseudo, fais des vannes et des feintes, la speaker sert à quoi ? on voit pas sa tête, elle parle pas comme wesh ».
- **Rôle de Nina** : c'est la seule voix qui peut dire n'importe quel prénom ou pseudo en direct (Dédé n'a que des phrases enregistrées). Elle annonce chaque personne, fait une petite vanne après le verdict, remercie les cadeaux.
- jeu.js : `APPELS_NINA` (5 façons d'annoncer, prénom/pseudo + pays, ton jeune « wesh »), `VANNES_OUI/NON/FEINTE` avec le prénom, choisies par un calcul sur l'identifiant (même personne = même variante, donc enregistrable pour l'aperçu), `lancerVanne` (déclenchée quand Dédé a fini son verdict, seulement si tempo ≠ court). Feinte : environ 1 fiche sur 6, Dédé dit d'abord l'inverse en texte (« Alors toi… recalé ! Non, attends… Je rigole ! ») puis le vrai verdict ; Nina commente. Remerciements de cadeaux : 2 variantes jeunes ajoutées. Règle de style : pas d'insulte, rien sur l'origine, la religion, le physique, jamais sur un mineur.
- speaker.js : prononciation « wesh » → « ouèche », « mdr » → « mort de rire ».
- Avatar de Nina agrandi (88×91 au lieu de 64×66), badge réduit, bulle décalée ; tunnel : étiquette dans le tunnel.
- Aperçu : 24 faux joueurs distincts (plus de pseudos répétés), 18 drapeaux, toutes les phrases de Nina enregistrées avec le vrai Piper (`outils/apercu/nina/`, ~120 fichiers). Anciens retours « ça bug » trouvés par une session de 200 s : drapeaux manquants (404) pour les nouveaux pays, phrases de Nina absentes de la liste (voix muette), pseudo avec suffixe « _1 » prononcé « un ». Corrigés ; session finale : 0 erreur, 0 fichier manquant, 0 blocage, 0 doublon, Nina muette 0 fois.
- **Voix de Dédé / de la vidéo** : non reproductible. Les voix de Dédé sont des clips Chatterbox générés en local (gratuit) ; je ne copie pas la voix d'un autre jeu. Nina reste la voix Piper « siwis » (seule voix française gratuite utilisable ici), donc calme ; le ton « cagole » ne passe que par les mots.
- Reste : voix des 52 phrases d'argot (génération en cours), voix de Dédé pour vannes/feintes (texte seulement), simplifier le tableau des scores (en attente de sa réponse), vraie voix jeune pour Nina (autre modèle gratuit à trouver, pas accessible depuis ce réseau).

## Étape 1 septies · écran épuré, Nina courte, feinte lisible (23/12/2026)
Demandes : masquer « Match 1 », les scores par pays et la bande « TURBO / VÉLO PLUS » dans l'aperçu (sans supprimer le code) ; Nina annonce le pseudo en une phrase courte, sans « wesh » ni commentaire à chaque passage ; gros tampon seulement pour le vrai verdict pendant une feinte ; faire écouter 3 répliques de Dédé et 2 de Nina avant de finir les 52 voix.
- **Aperçu épuré** : `html.apercu #jb{display:none}` (v2/v2.css) cache « Match 1 » et les scores. La bande de pubs est peinte dans l'image `v2/stade.webp` : l'aperçu en reçoit une copie sans la bande (`outils/apercu/effacer-pub.py`, appelé par `construire.cjs`). L'image et le code du jeu public ne sont pas touchés. Les compteurs Sélectionnés / Recalés restent.
- **Nina** : `appelNina(e)` = « Au tour de <pseudo>. <Pays> ! » (une phrase). Les vannes d'après verdict restent dans le code mais sont coupées (`lancerVanne` ne fait rien tant que `R.vannesNina` n'est pas vrai ; pas encore de réglage dans la régie). « wesh » retiré des phrases de remerciement ; la prononciation « ouèche » reste dans speaker.js au cas où.
- **Feinte** : bug trouvé en testant : le texte de la feinte était écrit dans la bulle de Dédé alors qu'elle était cachée (Nina la masque quand elle parle), donc personne ne le voyait. Maintenant on attend la fin de Nina (4 s au plus) puis on affiche la bulle (`bulle()`). Le gros tampon, la carte verdict et le ✓/✕ de passage n'apparaissent qu'au vrai verdict (mesuré : 0 sur 23 relevés pendant la feinte, puis tampon + carte « etat-oui »). `e.feinteForce` (meta.feinte) force une feinte ; la règle réelle est inchangée (environ 1 fiche sur 6, jamais si la file a 3 attentes ou plus). Aperçu : bouton « 🎭 Feinte ».
- **Outils** : `nina-convertir.cjs` numérotait les fichiers d'après le nombre de phrases, ce qui écrasait d'anciens fichiers ; il repart maintenant après le plus grand numéro et n'écrase rien.
- **Écoute** : page privée « Écoute du ton — Dédé et Nina » (3 répliques de Dédé : content, fâché, vanne ; 2 de Nina : annonce, remerciement). Fabrication des 52 voix d'argot : arrêtée à 38/52 (pas relancée) en attendant son avis sur le ton.

## Étape 1 octies · réponses à côté, prononciation, concept (23/12/2026)
Retours après l'écoute : Dédé répondait « le bus a un moteur » à quelqu'un qui avait écrit « plus vite que mon ombre » (pas en adéquation) ; paroles pas assez jeunes, pas d'argot ; Nina disait « coche » pour « coach ». Questions : photo de profil ? but du jeu ? cadeaux ? « il faut un concept ».
- **Adéquation** (jeu.js `citesOk`, `verdictModele`) : une réplique dont le début reprend un mot de la personne (« Rapide ? », « Des lucarnes ? », « Plus vite que le bus ? ») ne joue que si ce mot a été écrit. « bus » ajouté aux mots du thème vitesse. Les répliques qui supposaient un contenu (course, console, « pas de raison ») sont sorties des listes générales et rangées dans leurs thèmes. Test sur 9 commentaires types (pas de « bus » pour « mon ombre »).
- **Thèmes** : on regroupe maintenant toutes les répliques des thèmes touchés (avant, seul le premier thème comptait : les nouvelles répliques d'argot étaient cachées par les anciennes sur flemme, crush, etc.).
- **Argot jamais entendu** : les répliques d'argot n'avaient pas encore de clip dans `voix/` (38 fabriquées dans le dossier de travail, pas construites) ; hors du mode texte, le jeu ne joue que les phrases qui ont un clip. À construire après validation du ton. 28 nouvelles répliques plus jeunes ajoutées aux listes générales (texte seulement tant que les voix ne sont pas construites ; fabrication en cours).
- **Nina** : `coach` → « cotche », `fit` → « fitte », `vibe` → « vaïbe », `corner` → « korneur » (speaker.js). Vérifié par transcription automatique : « coach » était compris « code », avec « cotche » il est compris « coach ». Six phrases réenregistrées.
- **CONCEPT.md** ajouté : principe, but, cadeaux, photo, voix, en version simple.

## Étape 2 · le but du jeu : l'équipe de la soirée (23/12/2026)
Retour : « il n'y a pas de but dans le jeu… je vais peut-être laisser tomber le foot et les pays ». Choix de Zayneb parmi 3 propositions : **L'équipe de la soirée (foot gardé)**.
- Tableau `#d2-equipe` (index.html, v2/v2.css) : « ÉQUIPE N°n · k / 11 », 11 places (photo ou avatar, pseudo, numéro), un ballon qui s'allume à 11. Compteurs Sélectionnés / Recalés déplacés dans l'en-tête du tableau.
- jeu.js : `EQ`, `ajouterEquipe(e)` (appelé 0,9 s après chaque SÉLECTIONNÉ, jamais deux fois la même personne), `coupDEnvoi()` (bannière `#d2-kick`, sifflet, fanfare, confettis, Dédé danse, Nina félicite, puis nouvelle équipe), pause de la file à 11 (porte dans `boucle`). « DERNIÈRE PLACE ! » à 10/11. Aucun effet de pays, cadeau, like.
- `#d2-file` (file équitable détaillée du jeu complet) descendue sous le tableau (top 1772). Les points par pays existent toujours dans le code mais ne sont plus le but.
- Aperçu : bouton « ⚽ 10/11 » (remplit l'équipe avec des faux joueurs d'aperçu et rend le prochain candidat sûr d'être pris), cadre vide du haut effacé, explication de départ mise à jour (5 étapes). 5 phrases de Nina enregistrées pour le coup d'envoi (équipes 1 à 5).
- CONCEPT.md réécrit : but, déroulé, motivation, règles cadeaux (sources dans TIKTOK_COMPLIANCE.md), photo, voix, reste à faire.

## Étape 3 · raison seule + buteur (23/12/2026)
Retour de Zayneb : des gens n'écriront que leur raison (pas de pays), et « une fois sélectionné il n'y a rien derrière ».
- Entrée : `estRaison(texte)` (jeu.js, avant `ajouterFile`) accepte une vraie phrase (≥ 2 mots utiles de 3 lettres ou plus hors bonjour/rire/mots vides, 8 à 160 caractères). Pays seul : toujours accepté. Plus aucune règle ne refuse quelqu'un faute de pays (`Q.sansPays` n'est plus utilisée ; vote et feinte n'exigent plus de pays ; fiche sans « PAYS ? »). Répliques contenant `{pays}` exclues pour une personne sans pays.
- Consignes à l'écran et annonces de Nina : « Dis pourquoi Dédé doit te prendre » (index.html, v2/tableau.js, jeu.js, animateur.js). Les anciennes répliques enregistrées de Dédé (repliques2.js : « Écris ton pays… ») sont inchangées car ce sont des prises audio.
- Après la sélection : `coupDEnvoi()` enchaîne bannière, `tirageButeur()` (case allumée qui ralentit, 1 chance sur n égale pour tous), « BUUUT ! » avec photo + pseudo, Nina « Et le buteur, c'est … ! », dernier buteur gardé dans la case ballon. Durée totale ≈ 9 s, file en pause.
- Aperçu : 3 candidats sans pays (Sam, Jade, Noé), explication de départ mise à jour, 56 phrases de Nina enregistrées (« Au tour de… », buteur pour 27 pseudos réels et 27 faux membres d'équipe).

## Étape 4 · bruits de fin des voix de Dédé (23/12/2026)
Retour de Zayneb : « il y a encore des je heu ho bizarres, des bruits bizarres ».
- Cause mesurée : Chatterbox ajoute souvent un souffle ou un « ho » APRÈS la phrase, parfois aussi fort que la voix (jusqu'à 2 s). Whisper ne le transcrit pas, donc le contrôle automatique ne le voyait pas, et la normalisation du volume l'amplifiait. Sur les 106 clips de l'aperçu : 26 avaient plus de 0,6 s de bruit de fin, 5 entre 0,25 et 0,6 s.
- Correction : coupe à la fin réelle de la voix (dernier mot de Whisper + fin de l'énergie vocale, avec descente naturelle) + fondu de 0,1 s. 26 clips remplacés dans `voix/`, version du script `voix/voix.js?v=2026122304` pour vider le cache du téléphone. Contrôle après coupe : dernier mot attendu toujours transcrit (pour les clips listés dans `voix.js`).
- Les 4 nouvelles voix jeunes de la page d'écoute sont coupées par la même méthode (`outils/voix/nettoyer.py`, qui coupe puis applique le traitement habituel). Outils : `scan2.py` (mesure la queue de bruit), `couper2.py` (coupe + vérifie).
- Pas corrigé : un « heu » AU MILIEU d'une phrase ou un mot mal prononcé par la voix (ex. `th9n_01` « recalé » dit « eucalé ») ; seule une nouvelle fabrication peut le régler. Clips de `voix/` hors aperçu (≈ 1 200 fichiers) non contrôlés.

## Étape 5 · sélection nationale + tirs au but (23/12/2026)
Retour de Zayneb : « les pays servent à quoi ? sans pays, pourquoi un stade de foot ? » puis idée : une fois 11 joueurs sélectionnés (pays + raison), tirs au but, 1/2/3, les perdants éliminés. Elle a dit « construis, on va voir ce que ça donne ; sinon on changera de jeu ». Construit dans l'aperçu uniquement.
- Règle : pays + pourquoi Dédé te choisit (sans pays : « Le Monde » ; une raison seule entre toujours). Consignes à l'écran et annonces de Nina mises à jour.
- jeu.js : `finaleTirs(places)` (état `TF`), `noterFinale`, `majCages`, `coupDEnvoi` (bannière équipe complète → Nina → finale → sacre du champion → nouvelle équipe), tableau des coupes `EQ.coupes` / `majCoupes`, drapeau sur chaque maillot (`drapeauPlace`). Seuls les survivants tirent ; les autres messages suivent le circuit normal. `occupe()` bloque les autres animations pendant la finale.
- Réutilise le décor des cages de l'ancien tir au but collectif (`#cages`, agrandi en mode `.finale`).
- Rythme : 11 s au 1er tour, 8 s ensuite, 5,5 s quand ≤ 3 joueurs ; fin anticipée quand tout le monde a répondu ; 3 duels nuls à deux ⇒ le sort tranche.
- Aperçu : les faux joueurs répondent au hasard (80 %), un panneau 1·2·3 en bas permet de tirer pour le dernier sélectionné ; 4 phrases de Nina enregistrées de plus.
- L'ancien tirage au sort du buteur est remplacé par la finale ; `CONCEPT.md` réécrit.
- **Correction (même jour, demande de Zayneb : « si tu mets pas ton pays, t\'es pas sélectionné… quel monde ? »)** : plus de « Le Monde ». Sans pays = refus automatique (`verdictModele` : `!e.pays` → phrases `sansPays`, déjà enregistrées par Dédé), refus rapide (tempo court : pas de suspense, pas de vote ni de feinte), fiche « PAYS ? ». Un pays seul (sans raison) entre toujours. Tout joueur de l'équipe a donc un pays ; coupes comptées par pays uniquement.
- **Deuxième correction (« il ne faut pas qu'il mette seulement son pays, il faut aussi la raison »)** : pays ET raison obligatoires. `aUneRaison(raison)` + `incomplet(e)` ; `verdictModele` refuse le pays seul avec les phrases `sansRaison` déjà enregistrées par Dédé (seulement celles qui refusent ; les deux qui sélectionnaient sont écartées). Refus rapide (tempo court), note de fiche « Pas de raison, pas de maillot ». Aperçu : Sam (sans pays) et Noé (pays seul) montrent les deux refus ; le bouton ⚽ 10/11 saute ces deux-là.
- **Troisième correction (Nina)** : l'invitation de Nina demande maintenant le pays ET la raison, en 3 formulations, avec un compteur partagé (`window.INVITATION`, 4 min) pour ne pas se répéter (animateur.js). Les lignes de Dédé qui disaient « Écris ton pays ! » seules sont filtrées. Merci : cadeau (existait), nouvel abonné (`follow` et `subscribe` → « Merci pour ton abonnement, X »), likes (`merciLikes`, ≥ 30 likes, 3 min), bienvenue (existait, formulation mise à jour). Les merci ont un niveau de priorité propre (`merci`, dans `interventions.js`) et `boucle()` les dit entre deux fiches même file pleine (un toutes les 20 s) ; avant, tout merci était perdu tant que la file n'était pas vide.
- Aperçu : le bouton « 🎁 Merci » enchaîne cadeau → nouvel abonné → likes. 17 phrases de Nina enregistrées de plus (invitations, merci likes, merci abonnement pour les 5 faux spectateurs, nouvelle phrase d'ouverture).

## Étape 6 · bruits de fin des voix de Dédé, 2e passage (24/12/2026)
- Scan complet des 773 clips de `voix/` (bruit après la fin de la voix, mesuré en énergie + reconnaissance vocale) : 185 clips avaient 0,6 s ou plus de bruit de fin (en plus des 26 déjà nettoyés avant).
- 179 clips coupés (bruit moyen enlevé 1,3 s, jusqu'à 6,2 s), avec fondu de 0,1 s ; 6 laissés tels quels car le dernier mot attendu n'était pas retrouvé après la coupe (jn4_04, d2_ae78d94e, d2_059e4b40, d2_49eaab8d, d2_eb61726a, d2_fdd3e795) — à écouter à la main.
- `voix/voix.js?v=2026122305` (cache de l'iPhone renouvelé). Aucun des 108 clips de l'aperçu n'est concerné (déjà nettoyés avant) : l'aperçu n'a pas changé.
- Outils : `outils/voix/` (scan2.py, couper2.py, nettoyer.py) ; le conteneur redémarre souvent et tue les calculs en arrière-plan : les scripts reprennent là où ils se sont arrêtés (scan3.jsonl, couper3.jsonl).

## Étape 7 · petit public : on garde les gens, l'équipe se remplit (24/12/2026)
Problème (Zayneb) : avec 3-4 personnes dans le live, Dédé recalait et l'équipe de 11 ne se remplissait jamais, donc jamais de tirs au but. Les gens entrent et sortent vite : il faut les garder.
- **Taux de sélection adaptatif** (`tauxEffectif()` dans jeu.js) : le réglage « taux » reste la base (50 %) mais monte vers 90 % quand il y a peu de monde (≤ 3 actifs ou < 15 spectateurs → ~90 % ; 4-8 actifs ou < 40 spectateurs → ~74 % ; foule → le réglage). Même règle pour tous. Un candidat sans pays ou sans raison est toujours refusé (règle inchangée).
- **Coup d'envoi anticipé** (`peuDeMonde()`, `DELAIS_PETIT`) : à partir de 3 sélectionnés, si plus personne n'écrit (file vide, aucune sélection) pendant 60 s, Nina dit « Dernier appel avant les tirs au but : il reste N places ! », puis à 110 s les tirs au but partent avec ceux qui sont là (« Pas assez de monde pour onze, alors c'est tirs au but à quatre ! »). À 2 sélectionnés : 150 s puis 300 s. Aucun faux joueur n'est inventé. Ni cadeau, ni like, ni abonnement n'y change quoi que ce soit.
- **Une raison de rester** : Nina annonce « Plus que sept / cinq / trois places avant les tirs au but ! » et « Dernière place ! » (jalons 4, 6, 8, 10), et le message de bienvenue annonce le nombre de places restantes.
- **Repassage direct** : après un refus pour pays ou raison manquant, le message complet corrigé (pays + raison) passe devant et ignore le délai d'attente (1 fois / 10 min par personne, dans les 2 min qui suivent le refus).
- **Déjà dans l'équipe** : une personne sélectionnée ne repasse pas devant Dédé tant que l'équipe n'est pas partie (message ignoré, elle attend les tirs au but).
- Aperçu : bouton **👤 Petit public** (3 sélectionnés, plus personne, « dernier appel » à 10 s, tirs au but à 25 s) ; 35 nouvelles phrases de Nina enregistrées (nina/n268–n302).
- Limites : les seuils (60 s / 110 s, 90 %, etc.) sont des estimations à régler après un vrai live. Le risque : si la file est vide 110 s dans une salle moyenne, les tirs partent avec 3 personnes (voulu).

## Étape 8 · « Signe particulier » de la fiche tiré du commentaire (24/12/2026)
Problème (Zayneb) : les signes particuliers étaient toujours les mêmes (20 phrases tirées par un hachage de l'identifiant) et sans rapport avec ce que la personne écrit.
- `signePourEntree(e)` (jeu.js) : cherche le sujet du commentaire (gardien, vitesse, but, dribble, défense, famille, équipe/amis, pays/drapeau, victoire, ambiance, passion, autres sports, supplication, nom d'une star → « Se prend pour Messi dans sa cuisine »). 3 à 4 tournures par sujet, et les 10 derniers signes affichés sont évités.
- Rien de reconnu : on cite ses propres mots (« Jure que : « jouer avec vous ce soir… » », 26 caractères max). Sans commentaire : « Un silence de légende », etc. ; sans pays : « Cherche encore son pays ».
- Mémorisé par fiche (`e.signe`) : il ne change pas si la fiche est redessinée. Rien sur l'âge, l'origine, la religion ou le physique.

## Étape 9 · voix jeune de Dédé mise dans le jeu (24/12/2026)
Zayneb a validé le ton de la voix jeune (page d'écoute). 28 nouvelles phrases de Dédé (langage jeune) sont maintenant enregistrées dans le jeu :
- 14 « sélectionné » (`admis_25` à `admis_38`) et 14 « recalé » (`refoule_26` à `refoule_39`), par exemple « Ah ouais, là t'es chaud ! Allez, sélectionné ! » et « J'ai vu mieux au city du quartier. Recalé ! ».
- Leur texte existait déjà dans les listes de verdicts de `jeu.js` (sans voix, donc jamais dites tant que les voix sont prêtes) ; elles ont maintenant leur clip (`voix/*.mp3`) et leur entrée dans `voix/voix.js` (873 phrases au total, `?v=2026122306`).
- Fabrication : voix Chatterbox (scores de contrôle 0,83 à 1,0), puis coupe du bruit de fin et volume normalisé (`outils/voix/nettoyer.py`) ; 2 clips recoupés à la main (`refoule_33`, `refoule_38`) ; `refoule_30` converti avec un filtre simplifié (la chaîne habituelle de ffmpeg se bloquait sur ce fichier).
- Restent pour l'ancien lot d'argot : 14 phrases non refaites (pas demandé).

## Étape 10 · Nina n'est plus coupée au milieu de sa phrase (24/12/2026)
Problème (Zayneb) : Nina disait « Bienvenue, écris… » et s'arrêtait. Cause trouvée par trace : dès qu'un commentaire arrivait (`ajouterFile` → `prioriteJoueur`), `interventions.js` coupait tout de suite toute phrase de Nina de priorité basse, même déjà en train d'être dite (le message de bienvenue de 6,7 s était coupé après 1,4 s).
- `interventions.js` : une phrase DÉJÀ audible (accueil, ambiance, annonce) va jusqu'au bout quand un joueur arrive (on ne dit pas la phrase suivante, 9 s de grâce maximum) ; une phrase pas encore audible est retirée tout de suite ; un verdict ou un merci coupent toujours.
- `jeu.js` : `auMicro` transmet la tâche ; `direMicro` (Nina) et la voix de Dédé la marquent « parle » au moment où le son démarre.
- Test automatisé (`tests/interventions.cjs`, 4 tests) et trace dans l'aperçu : avant, « jouer ERREUR … après 1,44 s » ; après, « jouer OK après 6,68 s ».
- Effet : le premier candidat qui arrive pendant la bienvenue attend la fin de la phrase (jusqu'à ~7 s) avant le « Au tour de… » de Nina.

## Étape 11 · cohérence « pays + raison » dans les répliques (24/12/2026)
- `repliques2.js` (fin du fichier) : on retire des réserves de Dédé et de Nina (attente 34→8, passants 15→10, colères 22→16, sketchs 66→63) les phrases qui parlent du pays sans parler de la raison (« Écris ton pays ! » tout seul). L'animateur les filtrait déjà ; les chemins de secours de `momentCalme` (jeu.js) ne les disent plus non plus. Les phrases de refus (`sansPays`, `sansRaison`) ne sont pas touchées.
- `jeu.js` : consignes affichées à l'écran alignées (« Écris ton pays + pourquoi : Dédé décide ! », « Pays + raison obligatoires pour être sélectionné (+10) », dernière minute : « …ton pays et pourquoi… »).

## Étape 12 · tirs au but : Nina parle file pleine, Dédé gardien réagit (24/12/2026)
- **Bug trouvé et corrigé** : pendant la finale, les annonces de Nina (« équipe complète », « Tirs au but ! », « Dernier duel ! », « Et le buteur, c'est… ») étaient muettes dès que des spectateurs attendaient dans la file (la règle `permis()` de `auMicro` bloque les phrases de bas niveau quand la file n'est pas vide). Mesuré avant correction : 0 phrase dite pendant toute la finale avec 4 personnes en file. Maintenant `ninaFinale()` utilise le niveau « appel » (validité 9 s) : toutes les phrases sont dites.
- **Dédé gardien parle** (`dedeFinale()` dans jeu.js, réserves `REPLIQUES.tirs` dans repliques2.js) : 15 nouvelles phrases enregistrées (`voix/tirs_*.mp3`, voix jeune validée) pour le début (2), un tir arrêté (3), personne n'a marqué (3), tout le monde marque (2), dernier duel (2), champion (3). Dites seulement si le clip existe (jamais de voix de synthèse). Quand Dédé a une phrase pour « personne n'a marqué », elle remplace celle de Nina.
- Écartés après contrôle (mots mal prononcés ou ASR douteuse) : `tirs_arret_02` (« plongeon »), `tirs_duel_00` (« chaud » → « chou »).
- Texte de Nina adapté quand l'équipe est partie à moins de onze : « Tirs au but ! Écrivez un, deux ou trois ! » (1 clip Nina de plus dans l'aperçu).
- Versions des scripts mises à `?v=2026122307` dans index.html (cache de l'iPhone).

## Étape 13 · zone libre pour les commentaires TikTok (24/12/2026)
- **Constat** (capture de l'aperçu avec les zones TikTok superposées, écran 430×932) : à 0 % de marge, le tableau « ÉQUIPE N°… » et la fiche du candidat sont entièrement sous la zone « commentaires TikTok » / « champ de saisie » : les spectateurs ne voient pas leur équipe se remplir. À 28–30 %, la scène rétrécit (≈ 70 % de la taille) mais le tableau passe presque entièrement au-dessus des commentaires.
- **Changement** : en mode diffusion, si la régie n'a jamais choisi de marge, le jeu libère **30 %** du bas (`jeu.js`, `ajuster`). Le choix explicite « Non (jeu en plein écran) » = 0 reste respecté. Le menu de la régie affiche 30 % par défaut. Passer en mode diffusion redimensionne la scène tout de suite. Aperçu et test sur ordinateur : inchangés (plein écran).
- **À régler par Zayneb avec ses yeux** : Régie → « Voir les zones TikTok (1 minute) » sur son iPhone, puis choisir 20 ou 30 % selon ce qui reste lisible.
- Scripts `?v=2026122308`.

## Étape 14 · barre de l'aperçu masquable, test à vide de 8 minutes (24/12/2026)
- **Barre de l'aperçu** (+1, Vote, Allô, Feinte, 10/11, Petit public, Merci) : elle n'existe QUE dans l'aperçu (`?apercu`), jamais dans le vrai jeu. Elle crée de faux spectateurs : à ne jamais montrer dans un vrai live. Nouveau : le bouton 🙈 (coin gauche de la barre) la cache pour partager l'écran ; un **double toucher dans le coin haut-gauche** la ramène (testé au toucher, 0 erreur). `apercu.js?v=2026122309`.
- **Live réel sans aucun spectateur, 8 minutes** (Chromium 430×932, `?live`, WebSocket factice) : voix présente 60 % du temps, plus long silence **13,1 s** (objectif < 20 s), **0 chevauchement** Dédé/Nina, 56 répliques différentes, 0 erreur de page. Aucune équipe n'avance sans candidat (normal).
- Les 20 mini-scènes Dédé/Nina (`chamailleries`) ont toutes leurs clips : elles sont toutes jouables.

## Étape 15 · fin de soirée : « la photo de la soirée » (24/12/2026)
- **Constat** : dans le jeu en équipes, le bouton de fin lançait encore l'ancien « dernier match » (MATCH NUL, écran « FIN DU LIVE » caché derrière la fiche, « Abonne-toi pour le prochain live » dit par Dédé).
- **Nouveau** (jeu.js : `dernierEquipe`, `cloturerSoiree`, `montrerFinSoiree`, `SOIREE`; v2/v2.css `#d2-soiree`) :
  1. Bouton régie / télécommande / appui long sur le chrono → **dernière équipe** (bannière + Dédé + Nina). Après 40 s de dernière chance (tout de suite au 2e appui), tirs au but avec les sélectionnés (≥ 2) ; moins de 2 → fin directe. Limite de sécurité : 120 s (20 s au 2e appui).
  2. À la fin des tirs : **la photo de la soirée** (portraits + drapeaux + prénoms de tous les sélectionnés, champions couronnés, coupes par pays, « MERCI LA TEAM ! », confettis et feux d'artifice répétés) ; la file est vidée ; Dédé (clips `fin_*`) dit merci, Nina cite les champions et remercie les supporters, Dédé commente la photo puis dit au revoir.
  3. « Reprendre le jeu » retire la photo.
- 9 nouveaux clips de Dédé `voix/fin_*.mp3` (dernière équipe ×2, merci ×2, photo ×2, au revoir ×2, soirée vide ×1 — ce dernier est dit quand personne n'a été sélectionné de la soirée) ; 3 phrases de Nina enregistrées pour l'aperçu (`Dernière équipe…`, `…la photo de la soirée…`, `…Merci à tous d'avoir joué !`). Les phrases avec noms (champions, supporters) ne sont dites qu'avec la vraie voix de Nina (Piper), pas dans l'aperçu.
- Aperçu : bouton **🏁 Fin** dans la barre (fait la dernière équipe tout de suite). Barre sur deux lignes.
- Libellés mis à jour (régie, régie à distance). Versions des scripts `?v=2026122310`.
- Rien n'est demandé aux spectateurs : plus de « abonne-toi », aucun cadeau/like/abonnement ne change la photo.


## Étape 16 · contrôle TikTok des paroles et des textes (24/12/2026)
- Balayage des 1 512 répliques et des textes affichés (voir TIKTOK_COMPLIANCE.md) : retirés tous les « Abonne-toi… » (adieux de Dédé de l'ancien mode, passeport de fin, bandeau de fin, ancien panneau « Fin du live ») et « t'es dans le groupe élargi » (un follow ne donne rien). Mesure : plus aucun « abonne » dans le texte de la page à la fin du live.
- « File vide — envoie un pays ou un drapeau ! » devient « écris ton pays et pourquoi ! » ; bandeau de fin « Dernière équipe : écris ton pays + pourquoi ! ».
- GUIDE.html : section « Finir ton live proprement » réécrite pour la dernière équipe et la photo de la soirée.
- Restent : `merciFollowSansPays` (2 phrases voixées) ne demande que le pays, pas la raison (à refaire si on veut un clip de plus) ; les remerciements spontanés (follow, abonnement, cadeau) sont conservés.
- Scripts `?v=2026122311`.

## Étape 17 · remerciements pour un follow (24/12/2026)
- Constat : la réserve `merciFollowSansPays` (pays seul) n'était pas utilisée par le jeu (seule `merciFollow` l'était). Elle est maintenant remplacée par 2 phrases qui demandent le pays ET la raison, sans lier le follow à la sélection : « Merci {p} pour le follow ! Si tu veux jouer, mets ton pays et pourquoi dans le chat ! » et « Merci {p} de nous suivre ! Écris ton pays et pourquoi, et viens tenter ta chance ! » (clips `voix/follow3_00.mp3`, `follow3_01.mp3`, relus par reconnaissance vocale : mots justes, fin non coupée ; une première version disait « écrivez » et a été refaite).
- `surSuivi` : un nouveau follower qui n'a pas encore de pays reçoit l'une de ces deux phrases ou « {p} nous suit, respect ! » ; celui qui a déjà un pays reçoit seulement « {p} nous suit, respect ! ». Aucun point, aucune place, aucun avantage pour un follow (inchangé).
- Mesuré (mode réel, 6 follows simulés) : les deux nouvelles phrases sont dites avec le prénom, 0 erreur. Non écouté par une personne. L'aperçu privé n'a pas été mis à jour pour cette étape (il n'a pas d'événement « follow »).
- Scripts `?v=2026122312`.

## Étape 18 · la nouvelle version est en ligne sur la page de TEST (24/12/2026)
- Sur demande explicite de Zayneb (« l'ancien jeu, je n'en veux plus, je veux la nouvelle version »), `main` du dépôt **dev** (le-selectionneur-dev) a été avancé jusqu'à la branche `codex/dede-selection` (avance rapide, rien n'est perdu). L'ancienne version est gardée dans la branche `sauvegarde-ancienne-version` (= 0688bbb). Pour revenir en arrière : remettre `main` sur cette branche.
- La page de test `https://digitalbosszayneb.github.io/le-selectionneur-dev/` (jeu : `?live`, régie : `regie.html`) montre maintenant la nouvelle version (`jeu.js?v=2026122312`), vérifiée en ligne : fichiers en 200, bouton Démarrer présent, jeu en équipes actif, 0 erreur de page.
- Le dépôt d'ORIGINE (le-selectionneur) n'a pas été touché. Le réglage GitHub Pages n'a pas pu être changé par l'API (refusé par le proxy) : on a donc fait avancer `main` du dépôt dev.
- Nouvelle règle de travail : `main` du dépôt dev suit désormais `codex/dede-selection` quand Zayneb le demande ; toujours garder la sauvegarde, ne jamais toucher au dépôt d'origine sans son accord.

## Étape 19 · Nina reste dans son studio, la régie n'est plus mise en avant (24/12/2026)
- Retour de Zayneb sur la page de test : « Nina va sur le terrain interviewer le coach, ce n'est pas obligé, et elle est toute petite à côté de lui. » + « la régie, je vois pas à quoi elle sert, moi je n'avais pas de régie ».
- Nina n'entre donc plus sur le terrain par défaut : petites scènes (interview de Dédé, sifflet, entraînement) coupées (`v2/gags.js` : `actif` seulement si `window.NINA_TERRAIN === true` ; `animateur.js` : type « gag » coupé), et plus d'interview d'un joueur sélectionné sur le terrain (`v2/nina.js` : `F.proba = 0`). Tout le code reste en place : `window.NINA_TERRAIN = true` (avant le chargement des scripts) remet tout comme avant. Nina parle depuis son studio (voix, bulles, annonces) : rien d'autre ne change.
- Vérifié : 0 entrée de Nina sur le terrain pendant 200 s de live à vide et pendant 200 s d'aperçu ; scène forcée à la main = encore possible avec le drapeau ; tests unitaires 5/5 et 4/4 ; 0 erreur.
- Écran d'accueil : le texte « ou utilise la régie » est retiré ; il ne reste que « maintiens un doigt 2 secondes au centre de l'écran ». La page `regie.html` (télécommande) reste dans le dépôt mais **n'est pas nécessaire** : le jeu se lance seul avec `?live`. On ne la cite plus à Zayneb.
- Versions des scripts passées à `?v=2026122401` (cache iPhone).

## Étape 20 · le jeu remplit tout l'écran du téléphone (24/12/2026)
- Retour de Zayneb : le jeu paraissait petit (bandes sur les côtés, « on voit les contours »). Cause : ma marge par défaut de 30 % en bas (pour les commentaires TikTok) réduisait la scène à ~70 % de la largeur.
- Nouveau comportement par défaut (`ajuster()` dans jeu.js, hors aperçu et tant que rien n'est choisi dans la régie) : la scène occupe 100 % de la largeur (`k = min(largeur/1080, 1,12·hauteur/1920)`) ; sur un téléphone plus haut que 9:16 elle est collée vers le haut (20 % de l'espace libre en haut) et le bas est comblé par la pelouse, dont la couleur a été alignée sur le bas de la scène (`body.haut` → `#1a5324`) pour ne laisser aucun bord visible ; sur un écran plus court (Safari avec barres) on rogne ~2 % haut et bas.
- Contrepartie assumée : le tableau « Équipe n°1 » est plus bas (≈ 64–78 % de la hauteur sur iPhone Pro) et peut être en partie couvert par les commentaires TikTok pour les spectateurs. À vérifier au premier vrai live ; si c'est le cas, la bonne correction est de remonter le tableau dans la mise en page, pas de rétrécir le jeu. Une marge choisie à la main dans la régie (⚙) reste respectée comme avant.
- Vérifié (captures 390×664, 390×844, 430×932) : 100 % de la largeur, aucun bord visible, 0 erreur. Pour le plein écran réel sur iPhone : ouvrir depuis l'icône « Sur l'écran d'accueil » (le manifeste est en `standalone`), pas depuis Safari avec ses barres.
- Versions des scripts : `?v=2026122402`.

## Étape 21 · l'icône de l'écran d'accueil ouvre toujours le VRAI live (24/12/2026)
- `manifest.json` : `start_url` passe de `./` à `./?live`. Sans cela, l'icône « Sur l'écran d'accueil » pouvait ouvrir le jeu sans `?live`, donc en **démo** (faux spectateurs) sur Internet — jamais voulu dans un vrai live. Rappel : sur iPhone, l'application de l'écran d'accueil a son propre stockage, séparé de Safari : le réglage « live retenu » de Safari ne s'y transmet pas, d'où ce changement.
- Si Zayneb a déjà une ancienne icône du jeu : la supprimer puis la rajouter, pour que le nouveau manifeste soit pris.

## Étape 22 · analyse du vrai live de 16 min de Zayneb (24/12/2026) et corrections
- **Ce que montrent les 6 vidéos** (iPhone, icône de l'écran d'accueil, 18h44 → 19h01) : pendant ~15 min la file est vide (personne n'écrit), Dédé et Nina meublent ; le premier vrai commentaire (@lennonjessica3010, Belgique, sans raison) arrive à ~15 min et est RECALÉ à juste titre. Pas de coupure de son (aucun silence ≥ 4 s, niveau moyen −18 dB, pas de saturation).
- **Écarts avec la logique du jeu (corrigés)** : (1) la bande « MATCH 1 · Premier à la fin 🏆 · chrono · Belgique 1 » (scores par pays) était visible dans le vrai live alors que Zayneb l'avait fait masquer dans l'aperçu ; (2) la bande de pubs peinte dans le stade (KEBAB DU COIN / VÉLO PLUS) aussi ; (3) l'ancien mini-jeu « TIRS AU BUT · écris 1, 2 ou 3 » (+10 points par pays) s'est lancé alors que l'équipe était à 0/11, avec le même nom que la vraie finale.
- **Corrections** : `v2/v2.css` cache `#jb` dans tout le jeu en équipes (`body.v2 #jb`) ; `v2/stade.webp` remplacé par la version sans bande de pubs (original conservé : `v2/stade-pub.webp`) ; `jeu.js` : les anciens événements à points (tirs 1-2-3 `lancerTirs`, quiz) sont coupés quand `V2.actif` (`window.ANCIENS_EVENEMENTS = true` les remet). Versions des scripts `?v=2026122403`.
- **Vérifié** : live réel simulé (1 commentaire valide) : `#jb` caché, équipe 1/11, 0 erreur, bande de pubs absente sur la capture. **Non prouvé** : l'ancien mini-jeu ne s'est pas non plus déclenché dans le test témoin (drapeau remis) en 60 s, donc l'absence de tirs 1-2-3 repose sur la lecture du code, pas sur une mesure.
- **Pas corrigé / à vérifier** : bande noire d'environ 6 % tout en bas de l'écran dans l'enregistrement iPhone (zone sous la page, cause non identifiée sans l'appareil) ; la fin des 5 minutes de « match » (fête de coupe, texte « Victoire ! pays, N points ») existe toujours en arrière-plan : à regarder avec un live de plus de 5 minutes avec participants.

## 23. Discussions Dédé/Nina au ton jeune + aperçu du Père Noël (24/12)
- **Constat** (vidéos de son live) : quand la file est vide, les discussions (vestiaire, chamailleries, sketchs, solo, passants) étaient « vieux jeu ». Seules les phrases de verdict/remerciement étaient en argot.
- **Fait** : `repliques-jeunes.js` (chargé avant `animateur.js`) remplace ces banques par 36 sketchs, 14 phrases solo et 6 phrases « passants » au ton jeune (pas de « wallah », pas de moquerie sur une personne). Les anciennes banques restent dans `REPLIQUES.ancien` ; `window.ANCIENNES_REPLIQUES = true` (avant chargement) les rétablit. `animateur.js` : le vestiaire utilise `window.BANC_JEUNE` et ne joue que des phrases qui ont un clip.
- **Voix** : 83 clips Dédé `j3_*` (Chatterbox, contrôle Whisper). 3 retirés après contrôle (`j3_sk_024` coupé en fin, `j3_sk_048` mal prononcé, `j3_solo_03` fin douteuse) → 80 en service, `voix/voix.js` = 979 phrases. Les sketchs/phrases sans clip sont filtrés (34/36 sketchs, 13/14 solo, 6/6 passants jouables).
- **ATTENTION** : ne PAS relancer `outils/voix/construire.js` pour régénérer `voix/voix.js` : sa liste maître (`pack/lignes.json`) ne contient pas ~260 phrases (`d2_*`, `r_*`) ajoutées par d'autres outils, et il retouche/supprime d'anciens MP3 (rogner.py, règle « chat »). On ajoute les nouveaux clips à `voix.js` à la main (script ponctuel), comme ici.
- **Testé (réel)** : tests unitaires 5/5 et 4/4 ; en mode `?live` avec WebSocket factice, 8 scènes forcées (`ANIMATEUR.forcer`) → 12 nouveaux clips demandés, 0 erreur. **Non testé** : écoute humaine des 80 nouveaux clips, live réel TikTok.
- **Père Noël** : `apercu-noel/index.html` = aperçu privé jouable (3D en blocs, fauteuil, file, jugement, clashs). Non branché au jeu. Règle : le viewer n'écrit PAS de pays, seulement pourquoi il a été sage ; même règle pour tous ; cadeaux imaginaires sans lien avec les cadeaux TikTok. Voix du Père Noël : 43 clips Chatterbox `pn_*` en service (`apercu-noel/voix/`, textes dans `noel-textes.js`, correspondance dans `noel-voix.js`), lecture ralentie (curseur, 0,86 par défaut) pour la rendre plus grave ; 4 clips écartés après contrôle Whisper ; les noms de cadeaux ne sont pas lus (une phrase courte « Et voilà ton cadeau ! » puis le nom s'affiche) car la fabrication des phrases longues faisait exploser la mémoire (8 Go) ; la voix du téléphone (synthèse) a été rejetée (trop robotique).

### Père Noël (aperçu privé `apercu-noel/`) – mise à jour
- Voix : les 59 clips ont été ramenés à la même hauteur grave (~100 Hz, mesurée) pour qu'on n'entende plus « deux voix » (certains clips sonnaient proches de Dédé).
- Lecteur : tous les clips sont préchargés/décodés (Web Audio), lecture immédiate ; la bouche suit le volume réel de la voix et ne bouge plus quand il se tait.
- Clashs : détection insulte physique / famille / générique ; il renvoie la balle (jamais sur le physique ou la famille de la personne : il se moque de l'insulte et de lui-même). Une fois sur deux : « ah ok, d'accord » + CADEAU EMPOISONNÉ (cadeau imaginaire du jeu, aucun lien avec les cadeaux TikTok).
- Non vérifié : écoute humaine des clips, test sur iPhone réel, branchement dans le vrai jeu (`?noel`) — à faire après validation du rendu.
- Retour « trop de O » : le « Ho ho ho » a été retiré de 7 phrases (réenregistrées) ; le rire seul ne se joue plus qu'une fois sur quatre après un cadeau.
