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

