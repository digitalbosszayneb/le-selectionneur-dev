# PASSATION — Le Sélectionneur (pour reprendre le projet ailleurs)

> Ce fichier sert à continuer le projet avec n'importe quel assistant de code (Claude, Codex, etc.).
> Donne-lui le lien du dépôt et dis-lui : « Lis PASSATION.md d'abord. »

## 1. Le projet en deux phrases

Jeu pour les **LIVE TikTok**. Coach Dédé, un sélectionneur de foot sévère et drôle, lit le chat :
chaque spectateur écrit **son pays + pourquoi il mérite sa place**, et Dédé tamponne **SÉLECTIONNÉ** ou **RECALÉ**.
Les pays gagnent des points, un match dure quelques minutes, puis la « Coupe du jour ».

- En ligne : https://digitalbosszayneb.github.io/le-selectionneur/ (GitHub Pages, branche `main`).
- Dépôt : `digitalbosszayneb/le-selectionneur`.
- La propriétaire diffuse avec son **iPhone**, l'icône « Sélectionneur » ajoutée à l'écran d'accueil. Elle a aussi une tablette Samsung et un PC très lent.
- Les commentaires TikTok arrivent par **Euler Stream** en WebSocket. La clé se colle dans les réglages du jeu.

## 2. Règles à ne JAMAIS casser

1. **Tous les pays sauf Israël.** Les messages sur Israël sont ignorés en silence.
2. **La Palestine est TOUJOURS sélectionnée**, même avec un gros mot (le mot reste censuré).
   - Le jeu affiche « FREE PALESTINE » à chaque fois.
   - Le speaker dit « Free Palestine ! ». C'est le choix de la propriétaire : « C'est mon jeu, c'est mon live. »
3. **Règle TikTok, après une sanction pour « cadeaux contre promesses trompeuses » :**
   - les cadeaux ne donnent **AUCUN** avantage de jeu (pas de points, pas de passe-droit, pas de VIP) ;
   - on ne promet **rien** contre cadeau, follow ou partage ;
   - un cadeau reçoit seulement un merci et une petite réaction (danse, confettis), jamais annoncée à l'avance ;
   - pas d'« objectif cadeaux » dans le jeu. Elle utilise l'objectif officiel de TikTok, avec le texte neutre « Merci pour votre soutien 💛 ».
4. **Un joueur = un seul pays pour tout le live.** Le premier pays écrit devient son équipe.
   - S'il en écrit un autre, Dédé répond « transfert refusé » et ça ne compte pas.
   - Les points du quiz drapeau vont à son équipe.
5. Humour **sans amalgame** (pas d'immigration, pas de frontières, pas de clichés blessants). Pas de répliques « ringardes ».
6. Solutions **gratuites** uniquement.
7. **Ne jamais mettre de clé API dans le code ou le dépôt.** Les clés (Euler Stream, Claude, ElevenLabs) restent dans le `localStorage` du navigateur.

## 3. Ce qu'elle aime / veut

- Dédé **archi drôle et archi énervé** : il crie, devient rouge, tremble, siffle. Le texte s'affiche toujours.
- La réaction « J'adore les donuts » au cadeau Donut.
- Le **speaker du stade** (voix féminine de synthèse) qui annonce les noms.
- **Pas de répétition**, des réponses adaptées à ce que les gens écrivent.
- Quand il n'y a personne, Dédé **parle tout seul** :
  - il clashe les gens qui passent sans commenter (« Vous passez, vous rentrez pas, je vous vois ! ») ;
  - il se dispute avec la speakerine ;
  - il fait des blagues et rigole.
- Pas trop de bruit de fond : l'ambiance du stade est coupée par défaut.

## 4. Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La page : décor (SVG), styles, réglages, chargement des scripts avec `?v=MMJJHHMM` (anti-cache). |
| `jeu.js` | Tout le moteur du jeu, emballé dans un bloc `{ … }`. Les crochets de test sont exposés sur `window.SELECTION`. |
| `repliques.js` | **Toutes les phrases de Dédé** (`window.REPLIQUES`) : verdicts, thèmes par mots-clés, reparties, attente, cris, merci… `{p}` = pseudo, `{pays}` = pays. |
| `pays.js` | Pays, drapeaux, alias (« Algeria », « dz », « 213 »…), gentilés. |
| `ia.js` | Option : réponses par l'API Claude, si la propriétaire met sa clé dans les réglages. |
| `voix/` | Voix de Dédé pré-enregistrée (MP3) et `voix/voix.js` : la table « phrase → fichier ». |
| `speaker/` | Le speaker du stade : Piper (`fr_FR-siwis-medium`) qui tourne **dans le navigateur** (WASM). |
| `drapeaux/` | Images des drapeaux. |
| `GUIDE.html` | Mode d'emploi pour la propriétaire. |
| `outils/voix/` | **Générateur de la voix de Dédé** (voir section 6). |

## 5. Comment le jeu marche

- **Arrivée d'un message** : `surCommentaire`.
  1. On détecte le pays avec `trouverPays` / `tousLesPays`.
  2. Le message va dans la file d'attente, puis `traiter()` le juge.
  3. `traiter()` : suspense, verdict (`verdictModele`), bulle de Dédé, voix, tampon, puis le speaker (`direMicro`).
- **Message sans pays** : `repartie()` (réponse à un « merci », un « pourquoi », etc.), puis `petitMot()` (salut, rires).
- **Calme, personne** : la boucle d'attente parle toutes les ~12 s et lance un quiz drapeau de temps en temps.
- **Voix de Dédé** :
  - `parler()` et `pretAParler()` cherchent un MP3 qui correspond **exactement** au modèle de phrase (`VOIX_DEDE.phrases`) ;
  - lecture en Web Audio (`chargerClip`, `jouerUnClip`), qui marche sur iPhone ;
  - une phrase sans MP3 s'affiche sans voix. `tirer()` préfère les phrases qui ont une voix.
- **Speaker** : `direMicro(texte, gong, suite, texteAffiché)`. Piper lit n'importe quel texte, les pseudos compris.
- **Mode démo** : réglages, « démo », puis bouton `#son-demo`. De faux joueurs commentent, utile pour tester sans live.
- **Commandes cachées pendant le live** : toucher 3 fois la barre du match, en haut. On peut lancer le dernier match ou terminer.

## 6. Générer de nouvelles phrases avec la voix de Dédé

La voix vient de **Chatterbox multilingue** (MIT), sur CPU. Chaque phrase est vérifiée par Whisper.
Compte 60 à 80 s par phrase sur un CPU correct.

```bash
python3 -m venv venv && ./venv/bin/pip install chatterbox-tts==0.1.7 transformers torchaudio
# 1) Ajouter les nouvelles phrases dans un JSON : [ [id, "texte à dire", ton, "modèle exact de repliques.js"], ... ]
#    ton = content | normal | fache | crie | choc
# 2) Générer (les .wav vont dans outils/voix/pack/, le journal note le score de chaque phrase) :
cd outils/voix && ./venv/bin/python -I gen2.py pack/mes-phrases.json pack
# 3) Ajouter ces lignes à pack/lignes.json, puis construire voix/ (MP3 + voix.js) :
node construire.js
```

- La référence de voix est `outils/voix/ref/fabien.wav` (CC0, Kyutai). Le chemin est dans `gen2.py`, variable `REFS`.
- Les `.wav` ne sont pas dans le dépôt (trop lourds). `construire.js` garde les MP3 déjà présents dans `voix/`.
- **Le texte de `repliques.js` doit être identique au « modèle »**, sinon la phrase n'a pas de voix.
- Écrire « tchat », jamais « chat » : Chatterbox prononce « chat » comme l'animal.

## 7. Mettre en ligne (déployer)

```bash
V=$(date +%m%d%H%M); sed -i -E "s/\?v=[0-9]{8}/?v=$V/g" index.html   # anti-cache
git add -A && git commit -m "…" && git push origin main
# GitHub Pages met 1 à 2 minutes à se mettre à jour.
```

Tester en local : `python3 -m http.server 8766`, puis ouvrir `http://127.0.0.1:8766`.
Pour tester sans live, utiliser le mode démo.

## 8. Fait récemment

- Conformité TikTok : tous les avantages liés aux cadeaux sont retirés.
- Un seul pays par joueur pour tout le live.
- La Palestine est toujours sélectionnée, avec FREE PALESTINE.
- iPhone : plus de zoom au triple tap, son en Web Audio.
- Le speaker ne dit plus le pays deux fois.
- Le texte et la voix démarrent en même temps.
- Dédé plus énervé : cris, coups de colère quand c'est calme.

- Plus de répétition : `auHasard()` garde en mémoire les phrases déjà dites (`DEJA_DIT`). Il choisit d'abord celles jamais dites, puis les plus anciennes.
- « Me remercie pas, remercie ta chance » n'est plus dit après un refus :
  - le verdict compte dès qu'il s'affiche ;
  - la réplique est vérifiée au moment où Dédé la dit (`siJuge`).
- Moments calmes (`momentCalme()` dans `jeu.js`, listes `sketchs`, `passants`, `passantsMicro` et `solo` dans `repliques.js`) :
  - sketchs entre Dédé et la speakerine Josiane ;
  - clash de ceux qui regardent sans écrire (avec le nombre de spectateurs donné par TikTok) ;
  - blagues en solo, coups de colère, quiz.
- Quiz drapeau :
  - Josiane annonce le pays, la lettre de l'indice et le nom du gagnant ;
  - Dédé réagit avec des phrases fixes qui ont sa voix (`quizDebut`, `quizPendant`, `quizIndice`, `quizNon`, `quizBravo`, `quizPersonne`) ;
  - il fait une vanne pendant que les gens cherchent, et une autre après l'indice.

- Noms à la fin :
  - à la fin de chaque match, Josiane annonce le **meilleur joueur** du pays gagnant (celui qui lui a rapporté le plus de points) et remercie le **plus gros supporter** (le plus de likes, 30 au moins) ;
  - l'écran de fin du live montre le champion, le meilleur joueur et le plus gros supporter ;
  - les likes ne donnent **jamais** de points (règle TikTok) : c'est seulement un merci, jamais annoncé à l'avance.
  - Voir `noterJoueur`, `meilleurJoueur`, `noterLikes` et `roiDesLikes`.

- Cadeaux plus drôles, sans rien promettre :
  - plus de phrases par cadeau ;
  - Josiane commente une fois sur deux (`m` dans `REPLIQUES.cadeaux`, `cadeauMicro`) ;
  - Dédé porte certains cadeaux 15 s (`porte` : tete, yeux, bouche ; fonction `porter()`, élément SVG `#acc`).

- Quiz drapeau réservé aux joueurs **sélectionnés** :
  - il n'est lancé que si au moins un joueur sélectionné a écrit dans les 10 dernières minutes (`joueursQuiz`) ;
  - un joueur pas encore sélectionné qui trouve la bonne réponse ne gagne rien, et Dédé lui dit d'écrire d'abord sa candidature (`quizPasEquipe`).

- Plus juste avec les nouveaux :
  - la **première candidature** du live avec une vraie raison est **toujours sélectionnée** (`e.premier`) ;
  - ensuite, quand il y a peu de monde (moins de 3 en file), Dédé sélectionne à 70 % au moins ;
  - le pays n'est fixé qu'**une fois sélectionné** : un recalé peut changer de pays ;
  - un recalé rejoue au bout de 20 s (`delaiRejouer`).

- Version « animée » :
  - **mots magiques** (`REPLIQUES.magie`, `lancerMagie()`) : allô doudou, penalty, carton, VAR, olé, danse, Josiane, le foot a changé, sifflet, but ;
  - **tirs au but** pour tout le monde toutes les 2 min 30 (`lancerTirs()`) : gauche, milieu ou droite, +10 points par but pour son pays ;
  - **une dinguerie pour chaque cadeau** (`dinguerie()`, jamais annoncée) ; la rose : Dédé se dandine ;
  - sélection plus rapide : le speaker ne relit plus la candidature ;
  - langage plus jeune (wesh, frérot, c'est chaud…).

## 9. Idées pour la suite

- Encore plus de sketchs Dédé ↔ speaker, et de réactions aux mots des messages.
- LIVE Match (battle) officiel TikTok : à voir plus tard.
- Petites vidéos TikTok pour faire venir du monde avant les lives.

- Allô doudou : Dédé décroche, dit sa phrase, PUIS chante lui-même « Allô doudou ! » deux fois (clip voix/mg_chant.mp3) sur une petite musique originale de 3,2 s (son doudou, rythme afro) et se dandine. Jamais la vraie chanson (droits d'auteur + détection TikTok). Champ `apres` des annonces : appelé après la phrase de Dédé.
- Langage jeune : Josiane réécrite (repliques.js + annonces de jeu.js). Dédé : 61 nouvelles phrases (outils : scratchpad voix/jeunes_data.py + jeunes_auto.py), mises en ligne par lots de 15 avec leur voix (ids jn1_ à jn4_). Une phrase n'est remplacée que si sa voix est bonne (score Whisper ≥ 0,8).
- Coupe du monde du tchat : chaque commentaire avec un pays (ou d'un joueur qui a déjà un pays) = +1 tout de suite (une fois toutes les 3 s par personne, fonction pousser), pastille nom + drapeau qui monte dans la case du pays, barre avec ballon dans chaque case, BUT ! tous les 20 points (butPays, dans ajouterPoints). Match de 3 min par défaut (l'ancien 5 est lu comme 3). Tirs au but : on écrit 1, 2 ou 3 (cages #cages avec chrono). Mots magiques : toujours actifs mais plus écrits à l'écran (surprise).
- Pays seul (sans raison, moins de 2 mots en plus) : +1 seulement, il ne passe pas devant le coach (jamais recalé pour ça), astuce « ajoute pourquoi ». Exception : la Palestine passe toujours devant le coach (toujours sélectionnée).
- Réécriture jeune n°2 (45 phrases : réponses selon la raison, cadeaux, fin de live, follow) : scratchpad voix/jeunes2_data.py + jeunes2_auto.py, ids jo1_ à jo3_. Prononciation de Dédé : px_auto.py réenregistre les phrases avec tchat/supporter/team (ids px_). Attention : dans un script d'attente, utiliser pgrep -f 'nom[.]py' en liste, sinon il se trouve lui-même.
