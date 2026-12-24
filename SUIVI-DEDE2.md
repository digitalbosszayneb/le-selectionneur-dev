# SUIVI — Dédé 2.0 (dépôt de développement)

Dépôt de dev : digitalbosszayneb/le-selectionneur-dev. Le jeu public original (digitalbosszayneb/le-selectionneur) n'est JAMAIS modifié sans autorisation.
Point de départ : copie complète de l'original au commit 807da30.
Attribution des commits : « Co-Authored-By: Claude Sonnet 5.5 » + lien de session.

## Règles à garder
- Cadeau / like / follow = AUCUN avantage (points, sélection, VIP, victoire). Jamais de promesse. Réactions de cadeaux spontanées.
- Tous les pays sauf Israël (ignoré en silence). Palestine toujours sélectionnée, « FREE PALESTINE » affiché.
- Mineurs : ne jamais contourner les protections TikTok.
- Aucune clé API ni jeton dans le code (localStorage seulement).
- Gratuit uniquement. Dédé tutoie. Pas de « frérot / wesh » en rafale.
- Une phrase de Dédé n'existe que si son audio existe : le texte dans repliques.js doit être égal au « modèle » de outils/voix/pack/lignes.json.
- Pas de faux spectateurs dans un vrai live (la démo reste séparée).

## Outils voix
- Générateur Chatterbox : hors dépôt (scratchpad de la session, voix/gen2.py + venv). Copie des scripts dans outils/voix/.
- `node construire.js` construit voix/*.mp3 et voix/voix.js. En dev, DEST_VOIX = dossier voix/ du dépôt dev.
- Nina = Piper (speaker/), elle lit n'importe quel texte : pas d'enregistrement à faire.

## Lots
| Lot | Contenu | État |
|---|---|---|
| 1 | Base complète dans le dépôt dev ; Josiane → Nina ; tutoiement partout | FAIT (voix : enregistrement en cours, voir ci-dessous) |
| 2 | Humour Dédé/Nina : ~190 répliques + 64 dialogues, anti-répétition, avatar de Nina | FAIT (voix en cours) |
| 3 | Cadeaux spectaculaires (spectacle.js) : 11 moments, dialogues Dédé/Nina, limites de fréquence | FAIT, testé en démo |
| 4 | Conférence de presse + VAR de la honte (evenements.js) | FAIT, testé en démo (voix en cours) |
| 5 | Chaos du stade : 9 événements courts (poule, gardien endormi, mascotte voleuse, soucoupe, panne, chèvre, ballon, banc, Dédé envahit) | FAIT, testé en démo |
| 6 | Fidélisation (fidelite.js) : habitués reconnus par Nina, classement de la semaine (données réelles seulement) | FAIT, testé |
| 7 | Refonte graphique | À FAIRE |
| 8 | Régie privée + mode diffusion (regie.js) : FAIT, testé. Reste : refonte graphique (lot 7), tests longs en vrai live, finitions | PARTIEL |

## Fichiers du lot 2 à 4
- repliques.js : répliques d'origine corrigées. repliques2.js : nouvelles répliques, dialogues (`sketchs`), `R.spectacle`, `R.conference`, `R.var`.
- spectacle.js : `window.SPECTACLE` (cadeau, jouer, liste…). Appelé par `popCadeau` (jeu.js). Ne touche jamais aux scores.
- evenements.js : conférence de presse + VAR. `SPECTACLE.conference()`, `SPECTACLE.var()`, `SPECTACLE.planifier()` (appelé par la boucle de jeu quand personne n'attend, loin des tirs au but, au plus toutes les ~4,5 min, jamais dans les 170 premières secondes), `SPECTACLE.commentaire()` (reçoit les votes OUI/NON et les questions avec « ? »).
- Dans jeu.js : `window.SELECTION.ctx` (fonctions prêtées aux modules), `o.sketch` dans la boucle d'annonces, hook dans `surCommentaire`.
- Nina (Piper) lit les cas du VAR, les questions et ses répliques : rien à enregistrer. Seul Dédé a besoin d'audio.

## Voix de Dédé : comment reprendre
- Pilote : scratchpad `voix/generer.py` (copie dans outils/voix/generer.py). Paquets de 40 phrases, publication dans le dépôt DEV après chaque paquet. État : `pack/generer-etat.txt`. Relancer : `python3 generer.py "message"` (il reprend là où il s'est arrêté, grâce au journal).
- Compter ce qu'il reste : `node outils/voix/extraire.js > /dev/null` (affiche « sans voix : N »).
- Rythme mesuré : ~35 s par phrase sur 4 cœurs, donc ~3 h 30 pour les ~380 phrases. Les phrases sans voix sont ignorées en direct (le jeu prend celles qui ont une voix) : état toujours jouable.
- Phrases ratées (score Whisper < 0,75) : `pack/rates.json` ; à reformuler ou rallonger puis relancer.

## Notes
- Archive Freecode : non reçue (le zip trouvé est une ancienne copie du dépôt, sans Nina ni mode diffusion).
- extraire.js met en premier les phrases des cadeaux, conférence, VAR et chaos dans la liste à enregistrer.
- Page de test (Pages) du dépôt dev : à activer par la propriétaire (Settings → Pages → main / root). Adresse : https://digitalbosszayneb.github.io/le-selectionneur-dev/

## Journal
- Lot 6 livré (fidelite.js) : habitués (localStorage `selection.habitues`, 400 max) ; classement de la semaine (`selection.semaine`, lundi→dimanche, lu depuis `selection.jour`). Jamais en mode démo. Aucune récompense ni promesse.
- Lot 8 partiel (regie.js) : régie cachée (`?regie`, 5 touches dans le coin haut-gauche, ou Maj+R) avec boutons de test (jeu, scènes, cadeaux, spectacle, chaos, fidélité), interrupteurs (conférence, VAR, chaos, sons, voix de Dédé, Nina), diagnostic (voix prêtes, file, erreurs récentes). Mode diffusion : `?diffusion` ou bouton de la régie (cache ⚙, bloque le zoom, plein écran).
- Lot 5 livré (chaos du stade) : dans evenements.js ; un événement toutes les 2 min 30 à 4 min 30 quand du monde est actif, jamais pendant quiz/tirs/conférence/VAR ; `SPECTACLE.chaos(id)` pour tester.
- Lot 3 livré (cadeaux spectaculaires) : spectacle.js, dialogues, testé en démo sans erreur.
- Lot 4 livré (conférence + VAR) : evenements.js, testé en démo : votes comptés (1 voix par personne), questions filtrées (gros mots, liens, trop court refusés), questions imaginaires clairement étiquetées si personne n'écrit.


## Lot 7 — refonte graphique (intégrée dans le dépôt dev, à tester sur iPhone)
- Maquette 4 validée. Elle est intégrée comme une couche « V2 » (dossier `v2/`) qui OBSERVE le jeu : la logique du jeu n'est pas modifiée.
- Retour à l'ancien décor : ajouter `?v1` à l'adresse. La tablette en paysage garde aussi l'ancien décor.
- Fichiers : `v2/graph.js` (joueurs dessinés au chargement, maillots tirés des drapeaux), `v2/scene.js` (stade, caméra, Dédé articulé, Nina studio, écran géant),
  `v2/vie.js` (équipe qui s'échauffe en permanence, file = vrais joueurs qui courent, Dédé qui se promène, public), `v2/nina.js` (Nina sur le terrain : interviews),
  `v2/secrets.js` (animations secrètes), `v2/v2.css`, images `v2/*.webp`.
- Crochets ajoutés dans jeu.js (tous gardés par `window.V2 &&`) : majFile, sortir, ola, butPays, dessinerGuerre, surCommentaire, popCadeau, quizGagne, lancerTirs, clasher.
- Vie du stade : l'équipe d'échauffement (5 joueurs, maillots = top 5 des pays) fait des passes, jongle, s'étire ; but = caméra, fumigènes, drapeaux, célébration ; public qui saute / hue / ola / fumigènes / drapeaux (aussi par petites touches automatiques).
- Nina sur le terrain : ~30 % des joueurs admis (50 s minimum entre deux), elle entre micro en main, pose une question ; réponse = la raison du joueur (jamais si gros mot). Bulles écrites seulement (pas de voix en plus, rien ne se chevauche).
- Animations secrètes (gratuites, aucun effet sur le jeu, jamais annoncées, jamais promises contre un cadeau/abonnement/partage, seulement quand Dédé n'a personne à juger, 25 s entre deux, 90 s par secret) :
  - « Petryk » / « capusta » : un lièvre ignore Dédé (seul le lièvre et le chou sont utilisés, jamais la voix ni l'image du créateur, qui est mineur).
  - « Le football, il a changé » : conférence de presse parodique, citation sur l'écran géant, pluie de billets.
  - « Papa Frita » : EXISTE dans `secrets.js` mais désactivé (`actif:false`) : référence introuvable, en attente d'explication.
  - Aucune nouvelle voix de Dédé tant que la liste n'est pas validée (bulles écrites seulement).
- Tests faits : démo 70 s sans erreur (médiane 16,7 ms/image), `?v1` et paysage inchangés, Nina/Petryk/football testés en capture.

## Lot 7b — compétition lisible, son vivant, animateur (dépôt dev)
- **Diagnostic « Dédé muet au démarrage en mode réel »** : la phrase d'accueil écrite dans le code (« Bonjour/Bonsoir ! Écris ton pays et pourquoi tu mérites ta place… ») n'avait pas encore d'enregistrement de voix (elle est dans la file de génération). Avec la voix enregistrée active, une phrase sans enregistrement s'affiche en texte seulement : Nina parlait, Dédé restait muet. Ce n'est ni le moteur audio ni la logique du mode réel (testé : AudioContext « running », 541 phrases chargées).
- **animateur.js** (nouveau) : ouverture dialoguée Nina / Dédé dès « Démarrer » (≈ 55 s, 4 phrases de Nina + 4 phrases de Dédé qui ont TOUTES une voix enregistrée ; elle s'arrête si un vrai spectateur écrit). Ensuite, « spectacle à vide » : prises de parole espacées de 15 à 40 s environ, jamais deux fois le même type d'affilée, tirage sans répétition (sacs) : rappel des règles par Nina (14 formulations, tutoiement, toujours gratuit), Dédé seul (phrases enregistrées), sketchs Dédé/Nina, scène comique (interview, glissade, sifflet emprunté, entraînement), événements du stade (chaos), point sur le classement (données réelles uniquement), « il y a N personnes dans le stade » seulement si TikTok donne un vrai nombre. Aucune fausse personne, aucun faux commentaire ni cadeau. Réglage dans `momentCalme()` (jeu.js) : l'animateur est appelé toutes les 3 s ; `ANIMATEUR.actif = false` rend l'ancien comportement.
- **Tableau de compétition permanent** (v2/tableau.js, dans l'écran géant) : mode d'emploi en 4 cases (+1 par commentaire avec ton pays, sélection +10, N°1 en fin de match gagne, 30 dernières secondes ×2), classement animé (5 pays : rang, couronne, drapeau, barre, points, écart), chrono, ligne « coupe du jour », bandeaux nouveau leader / remontada / dépassement, +N exact (jamais de point fictif), compte à rebours 10 → 1, finale en « DERNIÈRE MINUTE ». Les points viennent uniquement de `SELECTION.manche()`.
- **Cérémonie** (v2/coupe.js) : écran de victoire 9 s sur l'écran géant, équipe en maillot du vainqueur, Dédé remet le trophée au capitaine, feux d'artifice, Nina interviewe le capitaine.
- **Son** (v2/son.js) : musique d'ambiance générée dans le navigateur (aucun fichier, libre de droits), 3 intensités selon le match, baisse automatique quand Dédé ou Nina parlent ; public (applaudissements, rires, huées, « oh »), bruitages comiques. Interrupteurs dans la régie (« Musique de fond », « Nina sur le terrain », « Animations secrètes »).
- **Mode réel forcé** : `?live` dans l'adresse (démo coupée) ; `?demo` pour la démo.
- Règles du moteur vérifiées avant l'affichage : +1 par commentaire avec le pays (1 fois / 3 s / personne), sélection +10, quiz +10, tir au but +10, ×2 pendant les 30 dernières secondes, gagnant = plus de points à la fin du match (3 min), coupe du jour = victoires puis points. Cadeaux, likes et abonnements ne donnent aucun point ni avantage.

### Tests faits (navigateur de test, sans vrai téléphone)
- Mode réel, sans aucun spectateur, son activé, 5 min 35 s : ouverture complète, puis ~9 prises de parole variées ; plus long silence de voix ≈ 30 s (pendant une scène visuelle) ; 0 erreur.
- Faux serveur TikFinity local : commentaire → +1 puis sélection +10 ; format Euler Stream (messages groupés) lu ; cadeau, like et suivi → scores inchangés + remerciements spontanés ; « Israël » ignoré ; « Palestine » compté.
- Démo 70 s : 0 erreur, médiane 16,8 ms par image. `?v1` et paysage : ancien décor intact, 0 erreur.
- Pas encore testé : vrai iPhone (iOS peut démarrer l'audio plus lentement), vrai live TikTok.

## Lot 8 — revue « vrai spectateur », mode diffusion iPhone, régie privée à distance (dépôt dev)
### Corrigé après revue (son, scènes, cohérence)
- **Crépitements** : la sortie audio dépassait 0 dB (pic 1,7 = saturation). Mixeur à 5 canaux (voix, Nina, musique, bruitages, public) + limiteur : pic mesuré 0,87, 0 échantillon saturé. Applaudissements, rires, rimshot, cri, coupe, danse refaits (sons plus doux, moins d'aigus). Fondus à l'entrée/sortie de chaque clip de voix (91 mp3 coupés net) et de la voix de Nina.
- **Musique « jeu vidéo »** : nouveau moteur (batterie douce, basse, accords de piano électrique, nappes) à la place des bips carrés. Jugée seulement par mesures (pas à l'oreille) : à écouter.
- **Nina interviewe vraiment** : elle pose la question à voix haute, répète la réponse du joueur à voix haute, puis réagit (réaction adaptée à ce qui a été dit, jamais deux fois la même d'affilée). Plus de scène muette : si sa voix n'est pas prête, la bulle reste le temps de la lecture.
- **Dédé et Nina se répondent** : `repliques2.js` → `chamailleries` (19 mini-scènes, 7 jouables tout de suite, les autres au fur et à mesure que les voix de Dédé sont générées) + 4 scènes animées voisées (interview, glissade, sifflet, entraînement) où ils se répondent. Cadence des prises de parole resserrée.
- **Animations sans raison** : les rafales de foule aléatoires sont remplacées par des réactions APRÈS une phrase (rires/applaudissements). Chaque événement « chaos » est maintenant commenté (dialogue voisé s'il existe, sinon Nina avec sa voix de synthèse).
- **Défauts trouvés à l'œil pendant le test de 10 min (corrigés)** : le chiffre « 1 » du compte à rebours restait collé devant Dédé après chaque match sans vainqueur (jusqu'à 90 s) ; l'étiquette « NINA · INTERVIEW » restait affichée sur la pelouse après chaque scène.
### Mode diffusion iPhone (regie.js, index.html, manifest.json)
- Installation sur l'écran d'accueil (manifest `standalone` + portrait, balises Apple, icône). Le mode est mémorisé dans l'application installée.
- En mode diffusion : plus de roue ⚙, de barre de connexion, de panneau de réglages, de texte d'aide ; zoom (pincement, double toucher), défilement et menu contextuel bloqués ; page figée ; l'écran reste allumé ; la régie locale (5 touches) est désactivée. Sortie : la tablette, ou 7 touches rapides en haut à gauche.
- Zone TikTok : réglage « libérer le bas de l'écran » (0/10/20/30 %), le jeu se range entre la barre du haut (11 %) et la zone libre ; `?zones` ou bouton pour voir où TikTok pose commentaires et boutons (positions approximatives, à vérifier sur ton téléphone).
### Régie privée à distance (canal.js, telecommande.js, regie.html)
- Avant : la régie (regie.js, `?regie`) était LOCALE, sans mot de passe : elle ne commandait aucun autre appareil. Elle reste pour les essais.
- Maintenant : l'iPhone (jeu) et la tablette (regie.html) dialoguent par MQTT sur WebSocket via des courtiers publics gratuits (HiveMQ, EMQX, Mosquitto : repli automatique), sans compte ni serveur à toi. TOUT est chiffré (AES-GCM 256, clé dérivée d'un code secret de 26 caractères tiré au hasard sur l'iPhone, jamais envoyé) ; le sujet du canal dépend aussi du code ; anti-rejeu (horodatage + identifiant unique) ; liste blanche d'ordres ; max 12 ordres/2 s ; la clé Euler Stream et le pseudo ne sont jamais transmis (seulement « clé présente : oui/non »).
- La tablette montre : connexion TikTok/Euler (état, dernier message, compteurs), son (état audio, alertes), fluidité, commentaires reçus et ce que le jeu en a fait, compétition (chrono, scores, coupe), erreurs ; et commande : pause/reprise (le chrono s'arrête aussi), 5 volumes séparés + coupure générale, interrupteurs (voix de Dédé, Nina, musique, bruitages), désactivation d'une animation par une (mémorisée), tirs/quiz/conférence/VAR/dialogue/chaos/bilan, +1 min / finir le match / dernier match / fin du live, reconnexion TikTok, mode diffusion, zone TikTok. L'iPhone répond à chaque ordre (accusé) ; le jeu continue seul si la tablette est absente.
- Test de liaison intégré (page de la tablette : « Tester la liaison Internet ») : dit quels courtiers répondent depuis TON réseau.
### Tests réellement faits
- Test continu de 10 min 50 s en mode réel sans aucun spectateur, son capturé (0 chevauchement Dédé/Nina, pic -1,2 dB, 0 saturé, 0 erreur ; 39 % du temps de parole, plus long silence de voix 31 s) ; il a révélé le « 1 » collé et l'étiquette Nina, corrigés ensuite ; ces correctifs et la cadence resserrée ont été vérifiés seulement par un essai ciblé de 3 min (chaos commenté, chamaille, scène, étiquette cachée), PAS par un second test de 10 min (arrêté pour économiser les crédits) ; test de 8 min avec interactions simulées (faux serveur TikFinity local : commentaires, cadeaux, likes, abonnements, partages, mots secrets, Israël/Palestine).
- Régie à distance : 27 vérifications automatiques de bout en bout (deux navigateurs isolés, courtier MQTT local) : liaison par lien/QR, pause, volumes, interrupteurs, animations désactivées, tirs, reconnexion, mode diffusion, zone TikTok ; courtier ne voit que du chiffré ; ordre rejoué / forgé / autre code : ignorés ; coupure puis retour du courtier : reconnexion automatique.
- Mode diffusion : essai en émulation iPhone 430×932 (roue cachée, pincement et défilement bloqués, page figée, régie locale inactive, sortie par 7 touches).
### Pas pu être testé ici (à vérifier sur tes appareils)
- Les courtiers publics eux-mêmes : mon environnement bloque les WebSocket et les ports ≠ 443. Le test de liaison de la page régie le vérifiera en 10 s sur ta tablette.
- Un vrai iPhone (installation écran d'accueil, audio en arrière-plan, appel/notification), un vrai live TikTok, une vraie clé Euler Stream, la place réelle des commentaires TikTok.
- Les voix de Dédé des nouvelles répliques : générées en continu par l'outil local (≈ 400 restent à faire) ; tant qu'une réplique n'a pas sa voix, elle n'est jamais jouée.

### Reste à faire (pour reprendre plus tard)
1. Refaire un test continu de 10 min en mode réel sans spectateur avec le code final (`node sim.js 660 <url> v2` avec `VIDE=1`, voir scratchpad) : vérifier silences (< 20 s visé), « 1 » collé et étiquette Nina disparus.
2. Laisser le générateur de voix finir (≈ 400 phrases) puis vérifier que les 12 autres chamailleries deviennent jouables.
3. Essai sur les vrais appareils : installation iPhone, liaison tablette (bouton « Tester la liaison Internet »), audio avec appel/notification, zones TikTok réelles, vraie clé Euler Stream.
4. Quand tout est validé : reporter le dépôt dev vers le dépôt d'origine (uniquement sur ton accord).
5. Retirer de l'environnement cloud les 3 hôtes ajoutés pour l'essai (broker.hivemq.com, broker.emqx.io, test.mosquitto.org) : inutiles, le proxy bloque les WebSocket. **Fait le 24/12/2026** (accord de Zayneb) : il ne reste que digitalbosszayneb.github.io et www.eulerstream.com. La télécommande à distance (MQTT) se teste donc sur ses appareils uniquement.

## 20 décembre 2026 · Stabilisation locale

Voir le [bilan des huit clips, des essais et des voix](BILAN-DEDE.md). Branche de travail `codex/dede-stabilite`. Accès GitHub en écriture rétabli pour le dépôt dev. Suivi des enregistrements dans `outils/voix/pack/valides.jsonl`. Barème inchangé.
