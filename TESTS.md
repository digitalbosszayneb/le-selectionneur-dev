# Essais

## Référence avant modification • 4cb0df7
- Chromium et WebKit Linux, 17 vérifications de match par moteur, commandes, 3 contrôles de priorité, simulation Euler et rafales de 10, 50, 100 arrivées sous Chromium. Pas de validation matérielle.
- Anomalies reproduites dans les deux moteurs. Maroc, France ou le drapeau belge seuls ne créent pas de dossier. Un message long sans pays peut en créer un. Statut connecté avec zéro événement, pseudo possiblement réduit à un article.
- Dix dossiers complets simultanés sur Chromium, deux traités et sept en attente vers 15 s. L’ancien relevé d’une heure ne vaut pas validation du nouveau jeu.
- À tester avec l’hôte avant diffusion autorisée, son entendu par un second appareil, interruption et reprise Safari, cadrage TikTok, contrôle tablette, vrais lots Euler et panne réseau, modération, arrêt et 60 minutes d’endurance. Ne jamais confondre sortie Web Audio et son reçu côté spectateur.

## Nouveau moteur
Exécuter `node tests/selection.cjs`. Cinq scénarios de logique avec horloge contrôlée. Tous les noms et drapeaux testés avec les deux issues, doublons, 100 candidatures en ordre, avec et sans dons, pause, prolongation, podium, groupe de cadeaux, modération et arrêt. Le test de 100 ne mesure pas le son de 100 candidatures.

## Étape 1 · résultats réels (Chromium Linux, horloge réelle, pas d'iPhone)
- `node tests/selection.cjs` : 5/5 réussis. `tests/interventions.cjs` : 3/3. `tests/direct.cjs` : 6 vérifications réussies puis échec (lecture de `likeurs`/`pts`). `tests/matchs.cjs` : échec après « dix minutes virtuelles » (même cause). `affluence`, `commandes`, `portraits`, `duos` : échecs. Ces tests datent d'avant les changements d'Antigravity : non corrigés, à reprendre.
- Scène d'aperçu (script hors dépôt, 430×932) : candidat en file, fiche « examen » puis verdict, tampon affiché, 10 clips MP3 réellement chargés dont admis/refoule/prénoms, 0 erreur de page, 0 fichier manquant, 2 tirages sélectionné puis recalé. Refait avec le stockage du navigateur bloqué : même résultat.
- Non testé : son entendu sur iPhone (interrupteur de sonnerie), cadre sandbox réel de l'artefact, TikTok par-dessus, voix de Nina.

## Étape 1 ter · résultats réels (Chromium Linux, horloge réelle, pas d'iPhone)
- `node tests/selection.cjs` : 5/5 réussis après les changements.
- File : 5 faux joueurs ajoutés, 4 silhouettes avec pseudo + drapeau affichées, compteur « 3 dans la file », avance de la file à chaque verdict (3 puis 2) ; capture d'écran contrôlée à l'œil. Étiquettes décalées pour ne pas se chevaucher.
- Remerciements : 2 faux cadeaux → 2 cartes (Donut, Rose) avec icône dessinée, la file et la fiche inchangées.
- Voix de Nina : 33 phrases enregistrées avec le vrai Piper pendant des scènes complètes ; rejouées dans l'aperçu construit (3 phrases jouées sur 4 demandées dans le test court, la 4e hors liste = texte seul, moteur reste prêt). 0 erreur de page, 0 fichier manquant.
- Non testé : son sur iPhone (volume, interrupteur de sonnerie, délai du premier son), cadre sandbox réel de l'artefact après cette mise à jour, TikTok par-dessus, vrai flux de cadeaux, mur de remerciements avec 4 cartes + file pleine en même temps.

## Étape 1 quater · résultats réels (Chromium Linux, horloge réelle, pas d'iPhone)
- `node tests/selection.cjs` : 5/5. Scène complète sur le dossier d'aperçu construit : file de 4 silhouettes avec pseudo + drapeau dès le départ, 2 plaques de remerciements remplies, compteurs SÉLECTIONNÉS/RECALÉS qui montent (0/1 → 3/1), « Allô coach » : pastille puis gros titre pendant l'attente entre deux fiches, vote : bandeau « VOTE ! », OUI 5 – NON 1 (puis OUI 1 – NON 5 à un autre passage), verdict rendu après le vote ; 0 erreur de page.
- Non testé : iPhone réel (affichage, son), vote avec de vrais spectateurs TikTok, gag avec de vrais commentaires, cohabitation vote + 100 commentaires simultanés, voix de Dédé sur les phrases du vote (texte seul pour l'instant).

## Étape 1 quinquies · résultats réels (Chromium Linux, pas d'iPhone)
- `node tests/selection.cjs` 5/5. Scène 70 s : la personne examinée prend la place dorée devant Dédé (45 relevés), puis marche vers le tunnel avec ✓ (30 relevés) ou repart avec ✕ (4 relevés) ; 0 erreur de page. Capture contrôlée : étiquette dorée + même numéro de maillot que la fiche, ✓ sur la bonne silhouette, tampon réduit.
- Non testé : iPhone, rythme réel avec beaucoup de monde, voix.

## Étape 1 sexies · résultats réels (Chromium Linux, pas d'iPhone)
- `node tests/selection.cjs` 5/5. Session de 200 s sur l'aperçu construit : avant correction, 404 sur les drapeaux (dz, it…), 23 phrases de Nina non enregistrées, pseudo « …_1 » prononcé ; après : 80 phrases de Nina jouées, 0 manquante (hors un cas corrigé ensuite), 0 erreur de page, 0 fichier manquant, 0 blocage de plus de 30 s, 0 doublon dans la file ; contrôle final 70 s : 28 phrases, 0 manquante.
- Non testé : iPhone (taille réelle, son), vannes et feintes avec de vrais spectateurs, prononciation de « ouèche » à l'oreille (je ne peux pas écouter), timbre de Nina.

## Étape 1 septies · résultats réels (Chromium Linux 430×932, pas d'iPhone)
- `node tests/selection.cjs` : 5/5.
- Feinte forcée : 23 relevés pendant « Non, attends… / Je rigole ! » : aucun tampon, aucune carte verdict, aucun ✓/✕ ; ensuite tampon « oui on » et carte « etat-oui ». Bulle de Dédé visible pendant la feinte (opacité 1, visible) après correction (avant : cachée).
- Session finale 100 s sur l'aperçu construit (240 fichiers) en cliquant Feinte, Allô, Vote, Merci, +1 : 0 erreur de page, 0 fichier 404, 0 phrase de Nina non enregistrée, Nina dit une seule phrase courte par passage (5 passages), « wesh » : 0. `#jb` en display none ; bande de pubs absente à l'écran.
- Non testé : iPhone, son réel (je ne peux pas écouter), vrais spectateurs, feinte avec la voix de Dédé (texte seulement), vannes de Nina (coupées).

## Étape 1 octies · résultats réels (Chromium Linux, pas d'iPhone)
- `node tests/selection.cjs` 5/5.
- Adéquation : 9 commentaires × oui/non × 120 tirages. « plus vite que mon ombre » → jamais « le bus » ; « plus vite que le bus » → ligne du bus possible ; « je suis le meilleur » → seulement les lignes « Le meilleur ? » ; aucune erreur de page. Limite : ce test est en mode texte (toutes les lignes) ; en mode voix seules les lignes qui ont un clip jouent.
- Prononciation de Nina (transcription automatique Whisper, pas une oreille humaine) : coach → « code » avant, « coach » après (6 phrases sur 6). « fit » et « vibe » étaient mal compris, corrigés dans la liste mais pas retestés un par un.
- Aperçu reconstruit : 241 fichiers, 0 erreur, Nina 6 passages en une phrase courte, « wesh » 0.
- Non testé : écoute humaine des corrections, photo de profil réelle, cadeaux réels, nouvelles voix jeunes (en cours).

## Étape 2 · équipe de la soirée (Chromium Linux 430×932, pas d'iPhone)
- Aperçu reconstruit (246 fichiers) : départ 1 place, bouton ⚽ 10/11 → 11/11, bannière « ÉQUIPE N°1 COMPLÈTE ! COUP D'ENVOI » affichée, puis équipe n°2 à 0/11 ; 0 doublon de pseudo, 0 erreur de page, 0 fichier manquant.
- Corrigé en testant : l'ancien écran géant `#magie` s'affichait mal dans la mise en page v2 (décalé hors cadre) ; remplacé par `#d2-kick`.
- Non testé : équipes complètes par le jeu seul pendant un long live (taux 50 % ⇒ environ 22 passages par équipe), photo de profil réelle sur les maillots, lisibilité des pseudos sur iPhone (22 px de police dans une scène de 1080 px), recouvrement par l'interface TikTok en bas (le tableau est entre y 1398 et 1750).

## Étape 3 · raison seule + buteur (Chromium Linux 430×932, pas d'iPhone)
- Entrée (réel, jeu local) : « Je suis le meilleur gardien… » → file, pays vide ✔ ; « Sénégal » seul → file ✔ ; « salut tout le monde », « mdr », « ok » → refusés ✔ ; « je cours plus vite que mon ombre » → file ✔.
- Verdicts sans pays (60 tirages) : 0 réplique « pas de pays » ni « ton pays », réponses cohérentes (gardien → réponses de gardien).
- Buteur (aperçu reconstruit) : 10/11 → 11e sélection → bannière → tirage (case allumée) → « BUUUT ! » photo + pseudo → ballon = dernier buteur → équipe n°2 à 0/11, ≈ 9 s, 0 erreur de page, 0 fichier manquant.
- Session de 100 s sur l'aperçu : voir `TESTS.md` ci-dessus (0 erreur, 0 phrase de Nina non enregistrée) ; `node tests/selection.cjs` 5/5.
- Non testé : iPhone, pseudos réels TikTok (noms très longs ou en emojis dits par Nina), photo réelle sur le maillot et en grand pour le buteur, taux de faux positifs de `estRaison` sur un vrai chat (messages qui ne sont pas des candidatures mais passent le filtre).

## Étape 4 · bruits de fin des voix (analyse numérique, pas d'écoute humaine)
- Mesure sur les 106 clips de l'aperçu : voir HANDOVER « Étape 4 ». 26 coupés ; après coupe, spectrogramme et niveau des 4 clips d'essai : fin propre (−39 à −74 dB au dernier instant), phrase entière toujours transcrite.
- Limite : je ne peux pas écouter ; un « heu » au milieu d'une phrase n'est pas détecté. Validation à l'oreille par Zayneb nécessaire.

## Étape 5 · finale de tirs au but (Chromium Linux 430×932, pas d'iPhone)
- Aperçu reconstruit : bouton ⚽ 10/11 → 11e sélection → bannière → 3 à 7 tours selon le hasard (45 s à 90 s mesurées sur 5 passages) → « CHAMPION ! » avec drapeau → coupe ajoutée au tableau → équipe n°2 à 0/11 ; 0 erreur de page, 0 fichier manquant.
- Corrigé en testant : texte de la cage caché par le tunnel (z-index), noms trop petits (21–27 px de scène), bannière du champion qui mordait sur la fiche, en-tête du tableau trop chargé (compteurs ✓/✕ compacts), duels à deux interminables (plafond à 3 nuls).
- Aucune écoute humaine ; voix de Nina de l'aperçu = enregistrements Piper.
- Non testé : vrais joueurs qui écrivent 1/2/3 dans un vrai chat TikTok (latence, messages mal formés), pseudos très longs, photos réelles, durée réelle acceptable pour les autres spectateurs, iPhone.
- **Règle du pays (Chromium Linux)** : 60 verdicts sans pays → 60 refus avec une phrase « pays » ; 60 verdicts avec pays → mélange sélectionné/recalé ; vrai parcours (raison seule dans le chat) : fiche « PAYS ? », RECALÉ en 2 s, équipe inchangée ; pays seul → entre dans la file. 0 erreur de page. Non testé : iPhone, vrai chat.
- **Règle pays + raison (Chromium Linux)** : 12 raisons plausibles acceptées, 9 messages vides de sens refusés (salut, mdr, foot seul, drapeau seul…) ; 60 verdicts pays seul → 60 refus avec une phrase « raison » ; pays + raison → mélange sélectionné/recalé ; vrai parcours (« Allemagne » seul dans le chat) : RECALÉ en 2,3 s avec « Pas de raison, pas de maillot », équipe inchangée ; 0 erreur de page. Non testé : vrai chat, iPhone, seuil « 2 mots » sur de vrais messages TikTok (à régler après un vrai live).
- **Merci de Nina (aperçu reconstruit, Chromium Linux)** : file pleine, appui sur « Merci » ×3 espacés de 26 s → Nina dit « …merci ! Dédé, t'as vu ça ? » (cadeau), « Merci pour ton abonnement, … ! », « Merci pour les likes ! », en plus des « Au tour de… » ; 0 phrase non enregistrée, 0 erreur ; tests `selection` (5/5) et `interventions` (3/3) OK. Avant la correction, aucun des trois merci n'était dit quand la file n'était pas vide. Non testé : la fréquence réelle des invitations sur un live long (la règle des 4 minutes est dans le code mais non mesurée sur 30 minutes), les vrais événements TikTok (abonnement, likes par paquets), iPhone, écoute humaine.

## Étape 6 · coupe des bruits de fin, 2e passage
- Mesuré : 773 clips scannés, 185 avec ≥ 0,6 s de bruit de fin, 179 coupés puis revérifiés par reconnaissance vocale (le dernier mot attendu est toujours présent), 6 non coupés (dernier mot non retrouvé après coupe, souvent à cause de mots mal reconnus par la machine).
- `node tests/selection.cjs` : 5/5 après remplacement des fichiers.
- NON vérifié : aucune écoute humaine (je ne peux pas écouter) ; rien sur iPhone. Si un clip te paraît coupé trop tôt, dis-moi lequel : les originaux sont dans l'historique git.

## Étape 7 · petit public
- Mesuré (aperçu local, Chromium 430×932) : taux = 0,74 avec 0 spectateur actif (échantillon de 400 verdicts : 0,76) et 0,50 avec 24 personnes actives ; après un refus « pas de raison », le message complet de la même personne passe en tête de file (journal : « dans la file ✔ Maroc ») ; avec 3-4 sélectionnés et personne d'autre : « Dernier appel … il reste sept places ! » puis « Pas assez de monde pour onze, alors c'est tirs au but à quatre ! », finale jouée, buteur annoncé, nouvelle équipe n°2 à 0, 0 erreur de page (délais raccourcis à 10 s / 25 s pour le test).
- `node tests/selection.cjs` 5/5, `node tests/interventions.cjs` 3/3.
- NON vérifié : les vrais délais (60 s / 110 s) en live, iPhone, vraies arrivées/départs de spectateurs TikTok, écoute des nouvelles phrases de Nina (enregistrées par Piper, pas écoutées par une personne).

## Étape 8 · signe particulier
- Mesuré (aperçu local) : 14 commentaires types → 14 signes différents et cohérents (gardien, vitesse, famille, pays, star, basket…) ; le même message écrit par 12 personnes donne 11 phrases différentes ; 400 signes générés : 27 phrases distinctes, aucune ne dépasse la largeur de la fiche ; flux réel : la fiche d'un gardien affiche « Arrête tout, sauf de parler » ; 0 erreur de page. `node tests/selection.cjs` 5/5, `node tests/interventions.cjs` 3/3.
- NON vérifié : vrais commentaires TikTok (fautes d'orthographe, langues mixtes, SMS) ; iPhone.

## Étape 9 · voix jeune de Dédé
- Mesuré : 28 clips contrôlés par reconnaissance vocale (dernier mot retrouvé, bruit de fin 0 s après recoupe) ; sur 300 verdicts tirés dans le jeu, 27 des 28 nouvelles phrases sont choisies avec leur voix (la 28e n'est pas sortie dans cet échantillon) ; 0 erreur de page ; `node tests/selection.cjs` 5/5, `node tests/interventions.cjs` 3/3 ; aperçu mis à jour (387 fichiers).
- NON vérifié par une oreille humaine : seuls 4 de ces 28 clips (admis_25, admis_29, refoule_31, refoule_36) ont été écoutés par Zayneb ; `refoule_30` (« vibe ») est mal compris par la machine (« zibes »), à écouter en priorité.

## Étape 10 · phrases de Nina coupées
- Mesuré (aperçu local, Chromium) : avant correction, la bienvenue de 6,68 s était interrompue à 1,41 s par l'arrivée d'un commentaire (`prioriteJoueur`) ; après correction elle va au bout (6,68 s). Session de 100 s (`final.cjs`) : 0 erreur, 0 « wesh ». `node tests/interventions.cjs` 4/4, `node tests/selection.cjs` 5/5.
- NON vérifié : iPhone (la lecture réelle peut être aussi coupée par le système si l'écran se verrouille ou le son est coupé), vrai TikTok.

## Étape 12 · tirs au but, voix
- Mesuré (aperçu local, Chromium, file de 4 spectateurs pendant la finale) : avant, aucune phrase de Nina dite pendant la finale ; après, « Tirs au but ! », « Dernier duel ! », « Et le buteur, c'est … » sont dites, et Dédé réagit (arrêt, duel, tout le monde passe, champion…). 15 clips contrôlés par reconnaissance vocale (0 s de bruit de fin). `node tests/selection.cjs` 5/5, `node tests/interventions.cjs` 4/4, 0 erreur de page.
- NON vérifié : aucune écoute humaine des 15 nouvelles phrases ; la phrase de début de Dédé est dite mais son ordre exact avec celle de Nina varie ; iPhone ; vrais commentaires 1/2/3 d'un live.


## Étape 13 · endurance de l'aperçu (24/12/2026)
- Mesuré (aperçu local, Chromium, 9 minutes, un bouton de l'aperçu toutes les 20 s : +1, vote, allô, feinte, merci, équipe, petit public) : 3 finales complètes enchaînées (équipes n°1, 2, 3), **0 erreur de page**, mémoire stable (11 → 13 Mo), nombre d'éléments de page stable (≈ 1 400–1 570). Les seuls messages console sont des tentatives de connexion WebSocket factices de l'aperçu (sans effet).
- Anciens tests (`matchs`, `direct`, `affluence`, `commandes`, `portraits`, `duos`) : relancés avec le serveur local, toujours en échec ; ils vérifient d'anciennes règles (avant « équipe de la soirée », pays + raison, un seul micro) et doivent être réécrits, pas « réparés ». Le jeu actuel n'est pas concerné. Non fait (coût).
- NON vérifié : endurance sur iPhone, vrai TikTok, plus de 9 minutes.

## Étape 14 · marge TikTok par défaut
- Mesuré (Chromium 430×932, `?live`) : sans choix, mode diffusion → échelle de la scène 0,286 (30 % libérés) ; choix « Non » → 0,398 plein écran ; choix 20 % → 0,335 ; 0 erreur de page. Captures des zones TikTok : tableau d'équipe caché à 0 %, presque dégagé à 28 %.
- NON vérifié : rendu sur le vrai iPhone dans TikTok (les zones dessinées sont une estimation, pas la mesure réelle de l'appli TikTok).

## Étape 15 · live à vide et barre masquable
- Mesuré : 484 s en mode réel sans spectateur → parole 60 %, silences max 13,1 / 9,3 / 8,1 s, chevauchement 0 s, 0 erreur ; barre de l'aperçu : visible → 🙈 cachée → 1 toucher dans le coin ne la ramène pas → double toucher la ramène.
- NON vérifié : iPhone réel, partage d'écran réel (ce que TikTok capte exactement), écoute humaine.

## Étape 16 · fin de soirée
- Mesuré (aperçu local, Chromium 430×932) : bouton 🏁 Fin avec une équipe de 11 → tirs au but (≈ 80 s) → photo de la soirée affichée (11 sélectionnés, champion couronné, drapeau, coupe) → Dédé « Coup de sifflet final… », Nina (clip), Dédé « Regardez-moi cette équipe… », Dédé « Merci d'être venus… » dans cet ordre, file vidée, 0 erreur de page.
- Mesuré (mode réel `?live`, WebSocket factice) : personne de sélectionné → écran « MERCI ! / Merci d'avoir joué ! » ; un seul sélectionné → « 1 équipe · 1 sélectionné » ; « Reprendre le jeu » retire la photo. `tests/selection.cjs` 5/5, `tests/interventions.cjs` 4/4.
- Constaté : la fin n'est prise en compte qu'entre deux phrases (jusqu'à ≈ 10 s après l'appui si Nina parle).
- NON vérifié : écoute humaine des 9 clips (ASR : mots justes, « merci_01 » régénéré car « qu'en soirée ») ; vrais portraits de profil TikTok sur la photo ; plus de 4 équipes ; iPhone ; rendu dans TikTok.


## Étape 17 · fluidité de la photo de la soirée
- Mesuré (Chromium 430×932, photo de 4 équipes = 44 sélectionnés + 4 champions, confettis et feux d'artifice) : processeur normal → médiane 16,7 ms par image (60 images/s), jamais plus de 33 ms ; processeur ralenti 4 fois (simule un vieux PC) → environ 30 images/s pendant l'arrivée de la photo, retour à 60 après quelques secondes ; 0 erreur. La photo tient dans le cadre avec 44 sélectionnés (au-delà de 52 : « +N »).
- Pour les essais : `SELECTION.soiree` (mémoire des équipes) et `SELECTION.montrerFinSoiree()` sont exposés.
- NON vérifié : un vrai vieux PC, un iPhone, de vraies photos de profil (images distantes plus lentes que l'avatar dessiné).

## Père Noël (`noel.html`)
- `node tests/noel-juge.cjs` : classification de 60 commentaires types (60/60).
- Simulation `?live` avec faux WebSocket (Playwright) : file, doublons, masquage, filtrage, ignorés (cadeaux/likes) → OK, 0 erreur. Réel TikTok : non testé.
- `tests/noel-formulaire.cjs` (Playwright, faux WebSocket, serveur local port 8341) : formulaire pseudo/clé (messages d'erreur, enregistrement, réglages du jeu conservés), bas d'écran épuré en live, cadeau → remerciement « 🎁 Merci @Zed ! » sans changer le score → OK, 0 erreur. Vrai live TikTok : non testé.
- `tests/noel-fin.cjs` (Playwright, faux WebSocket) : double-tap sur le Père Noël → file fermée, commentaire tardif ignoré, annonce puis au revoir, rien après ; 2e double-tap = au revoir rapide ; double-tap hors du Père Noël = rien → OK, 0 erreur. Vrai double-tap sur iPhone : non testé.
- `tests/noel-attente.cjs` : file vide pendant 130 s, 11 bulles différentes, 0 erreur (faux WebSocket). Vidéo d'annonce : durée, résolution, calage de la voix vérifiés par analyse du son ; pas écoutée par une personne.

### Père Noël : son coupé par le téléphone (`tests/noel-son.cjs`)
Simulation (Chromium) : démarrage avec voix, `AudioContext` suspendu en plein jeu → pastille « Son coupé » visible, jeu qui continue, son relancé automatiquement (≤ 3 s) ou au toucher, 0 erreur. Non testé sur un vrai iPhone (interruption audio iOS).

Le contrôle `node tests/voix-selection.cjs` vérifie les chemins et les associations. Les 24 nouvelles prises de Nina ont été décodées par FFmpeg avec un pic non nul inférieur à la pleine échelle. Écoute humaine encore nécessaire.

Le 26 décembre après fusion, cinq scénarios de logique réussis et 229 chemins du catalogue présents. Les 38 textes retenus ont leur référence dans le manifeste distant.

## Sélection, 26 décembre 2026
Tests Node du moteur 5/5, dont 100 candidatures et égalité des pays. Inventaire vérifié de 229 MP3 utilisés. Dans tests/scene-selection.cjs, Chromium court et long et WebKit moyen ont tous joué les deux premières fiches, une acceptée puis une refusée, et traité un don, une pause et un arrêt. Le deuxième essai a mesuré des passages complets de 4,5 à 6,2 s en court, 7,1 à 13,7 s en moyen et 11,1 à 14,6 s en long. Le délai varie selon le dialogue. Écran simulé 390 × 844, son contrôlé par démarrages et fins de lecture. Écoute sur iPhone physique et capture TikTok à vérifier.

### Export léger
Les trois scénarios de tests/scene-selection.cjs ont aussi réussi sur le paquet statique. tests/demo-selection.cjs a vérifié sur Chromium qu’une URL avec ?live reste isolée, que Salma est appelée et remerciée sans créer de candidature ni démarrer le chrono, que le drapeau belge place Lina une seule fois et que 100 candidatures simultanées donnent une fiche active et 99 en file. Estimation affichée de 10 min 07 pour tout le groupe. L’arrêt vide la file et coupe la source. Aucun serveur tiers ni WebSocket pendant ce test. Le débit de 100 lectures complètes en temps réel reste à mesurer.

### Deux écrans et reconnexion
Exécuter `node tests/liaison-selection.cjs` avec Playwright, Chromium et le dépôt servi en HTTP sur 127.0.0.1 au port 8351. Deux pages Chromium utilisent le canal réel avec un relais de paquets et une source Euler simulés en mémoire. Le premier essai a échoué lors de l’effacement immédiat du code. Correction appliquée et scénario complet réussi. Socket seule, arrivée et likes sans départ, vrai identifiant fictif préféré au nom, candidature vocalisée, don, pause, retrait d’une fiche, coupure du son et retour, reprise, déconnexion, nouveau socket, doublon rejeté, réaction de Nina et arrêt confirmé sur le deuxième écran. Aucune clé réelle et aucun accès à un LIVE ou à un courtier public.

Le déploiement privé Sites de la seule démo a renvoyé succeeded, contrôlé par une seconde lecture du statut. Aucun essai connecté au compte propriétaire sur son iPhone. La commande d’arrêt ne ferme pas TikTok. Avant utilisation, vérifier la voix avec et sans capture, le comportement au passage en arrière-plan, les pauses humaines, la reconnexion, les salons à forte affluence et une heure sur appareils réels.
