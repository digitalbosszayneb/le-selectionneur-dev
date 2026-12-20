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
