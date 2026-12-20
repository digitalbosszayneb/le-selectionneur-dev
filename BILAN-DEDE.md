# Dédé le Sélectionneur 2.0 · Bilan du 20 décembre 2026

Branche locale `codex/dede-stabilite` du seul dépôt `digitalbosszayneb/le-selectionneur-dev`, à partir de `4971093`. Accès en écriture rétabli pour le dépôt de développement après ajout à la sélection du connecteur GitHub. Les versions publiées proviennent de sa branche main. Aucun LIVE, aucun nouveau service payant et aucun changement de barème.

## Avis de spectatrice

Je garderais les personnages, les pays et les manches courtes. L’idée la plus forte est d’écrire une raison de se faire sélectionner, d’entendre son pseudo, puis de voir le coach réagir. La coupe crée une raison de rester pour la revanche. Quand Nina ne dit plus les noms, ce lien personnel se perd. Quand le jeu attend une réponse pendant une bonne partie de la manche sans rien recevoir, il paraît abandonné.

Le format a du potentiel, mais les captures ne me convainquent pas encore sur un LIVE monétisé de plusieurs heures. Les extraits ne mesurent ni la rétention ni les revenus. Pour juger la prochaine répétition, relever le temps entre commentaire et réaction, les accueils réellement entendus, les jeux terminés sans réponse et le nombre de joueuses qui rejouent la manche suivante. Comparer à durée et audience proches. Donner la priorité aux échanges avant d’ajouter des effets.

## Les huit fichiers dans l’ordre du LIVE

Les heures sont celles visibles sur le téléphone. Les secondes sont relatives au début de chaque fichier. Les extraits de 20 h 00 et 20 h 29 recouvrent en partie deux des nouveaux clips. Ils ne constituent donc pas deux pannes supplémentaires.

| Heure et préfixe du fichier | Ce que montre la capture et ce qu’on peut en déduire |
| --- | --- |
| 19 h 59 · 7f5ede | Ouverture, retours entre applications et rappels de règles. La transcription retrouve deux fois de suite la consigne gratuite autour de 7 à 29 s. Un recouvrement dans la capture est possible. L’introduction est désormais plus courte. |
| 20 h 00 · de6ab4 | Même partie du début. La réplique sur le tableau vide est identifiée de 31,5 à 35,6 s. Le texte reste bien plus longtemps à l’écran. La blague sur Nina en attaque fonctionne mieux que les rappels. |
| 20 h 11 · 46a3e3 | Accueils transcrits vers 31 à 46 s, puis tirs sans tentative. Vers 75 à 95 s, candidature marocaine, verdict et interview. C’est la séquence la plus lisible. L’ancien code pouvait attribuer une réponse écrite à un joueur sans message réel. La conférence concurrence ensuite le décompte. |
| 20 h 27 · d4605b | VAR, compteur bloqué à zéro vote puis verdict. L’animation occupe une grande partie de la fin de manche. Victoire de l’Algérie vers 90 s, suivie d’une danse et d’une séance de tirs sans tireur. Un classement visible ne prouve pas qu’un joueur soit encore actif. |
| 20 h 29 · 5af0df | Recouvrement confirmé par les mêmes fichiers de fin de match, de coupe et de tirs. Le compte à rebours recouvre le personnage. Le cadre rétrécit pendant une partie de la capture. L’affichage chez les spectateurs reste inconnu. |
| 20 h 35 · ff1628 | Un tir aboutit et la partie avance. Vers 26 à 30 s, le fichier de Dédé est identifiable. Ensuite sa bulle est tronquée et persiste alors que le jeu a changé d’action. Le quiz reste longtemps sans gagnant. |
| 20 h 43 · 042e38 | Les cages sont encore visibles pendant la victoire du Sénégal vers 48 s. Pendant la conférence, le MP3 d’introduction est identifié vers 96 à 102 s, celui de la réponse vers 139 à 145 s. Les 37 s entre les deux ne sont pas 37 s de silence absolu. |
| 20 h 55 · fe5b52 | Plusieurs accueils visibles n’ont pas d’équivalent intelligible dans la transcription. La piste est faible notamment vers 30 à 38 s. Des fichiers de Dédé sont bien retrouvés vers 51, 81, 114 et 131 s. Le retour sur TikTok à la fin interdit d’attribuer les 6,65 dernières secondes de silence au moteur du jeu. |

**Méthode et limites.** J’ai vérifié les pistes vidéo et audio des huit MP4. Images prélevées toutes les cinq ou six secondes, chronologie, niveaux et silences mesurés avec FFmpeg, transcription automatique locale de la piste mixée et comparaison aux fichiers du jeu. Le [relevé de 47 correspondances](tests/constats/reperes-audio.csv) retient les corrélations normalisées d’au moins 0,80 après conversion mono à 3 kHz et différence entre échantillons successifs. Une meilleure occurrence par fichier sonore et par extrait. Positions relatives au son décodé, donc approximatives en cas de coupure de capture. Ce chiffre inclut les recouvrements.

Il n’y a pas eu d’écoute humaine, de séparation parfaite des deux voix ni d’analyse image par image. Une transcription manquante ne suffit pas à prouver un silence. La première capture présente des discontinuités de paquets audio au changement d’application. Le clip de 20 h 27 en présente aussi, plus courtes. Cela ne localise pas les crépitements. Les pics des captures restent sous 0 dBFS, ce qui n’exclut pas une saturation antérieure au mixage. Je n’ai pas identifié de paire cadeau réel et réaction certaine, ou de compteur de likes permettant une validation sur le vrai LIVE. Les essais correspondants sont simulés. Aucun accès aux journaux privés d’Euler, au micro séparé, à la vue du destinataire ou à l’historique de sanction.

## Corrections dans la copie dev

- **Nina** utilise le Piper du jeu dans un Worker récupérable. File limitée avec priorité aux lectures, abandon des calculs bloqués, rotation du moteur, libération des tenseurs et exclusion des échecs du cache. Les arrivées reçues passent par le nettoyage du pseudo et une file avec dédoublonnage, regroupement et expiration. Une rafale ne peut pas garantir un nom par personne. Une absence d’événement ne peut pas être reconstituée.
- **Son**. Les deux voix se partagent la sortie à tour de rôle. Les clips ont un délai de chargement maximal, une tentative de reprise et des prises de secours préchargées. Les sous-titres suivent le démarrage du tampon ou la phrase de secours. La durée est contrôlée avec l’horloge audio. La boucle surveille l’AudioContext toutes les quatre secondes et peut le recréer sans recharger le jeu. Transitions de gain adoucies et sources V2 intégrées au réglage du son. Si iOS refuse la reprise automatique, un toucher sur l’iPhone peut rester nécessaire. Une sortie muette ou un son non retransmis par TikTok n’est pas détectable depuis la page.
- **Présence**. Un commentaire accepté donne 75 secondes d’activité. Ensuite le participant devient inactif, puis ancien à quatre minutes. Ces seuils sont des choix de test. Il garde ses données et son équipe selon les règles existantes. Aucune conclusion de départ. Le total cumulé des vues est ignoré. Un zéro explicite du nombre courant met l’activité en veille jusqu’au prochain commentaire. Entrer, liker ou offrir ne suffit pas à être déclaré joueur.
- **Rythme**. Le jeu écarte les maillots inactifs du terrain et garde le palmarès. Sans participants, pas de tirs, quiz, conférence ou vote. Les figurants d’échauffement sont neutres. La présentation alterne duos et gags. L’interview attend le commentaire de la bonne personne puis rend la main sans inventer sa réponse. Les éventuelles questions de la rédaction sont indiquées comme telles.
- **Lisibilité**. Les cages, le verdict et les questions ont une zone distincte des sous-titres. Les phrases longues peuvent revenir à la ligne. Les anciennes bulles expirent. Le grand chiffre est décalé à côté du coach. Le jeu reporte les nouveaux tirs, quiz, VAR et conférences trop près du coup de sifflet. La régie explique le report. Le délai des questions a été raccourci et une question peut être reçue pendant l’introduction.
- **Continuité**. Le premier point après minuit était susceptible d’être supprimé au moment de la sauvegarde. Le changement de jour se fait maintenant avant le premier événement. Le palmarès quotidien garde sa remise à zéro. Le match en cours et les équipes continuent. La mise à jour avant démarrage préserve le paramètre de diffusion.
- **Régie**. Les anciens sockets sont ignorés, la reconnexion est surveillée et les incidents audio sont remontés. Les réglages privés sont masqués en mode diffusion. La page ne contrôle ni l’heure, ni la batterie, ni le Wi-Fi, ni la fenêtre TikTok ou le sélecteur d’applications d’iOS.

## Cadeaux et règles officielles

Pages officielles francophones consultées le 20 décembre 2026.

- Les [directives de monétisation LIVE](https://www.tiktok.com/live/creators/fr-FR/rules_and_guidance/live_monetization_guidelines) écartent notamment les contenus principalement automatisés sans participation significative du créateur, les promesses trompeuses, la pression émotionnelle et les sollicitations mécaniques répétées. Elles visent aussi les contenus qui présentent uniquement des camps opposés pour demander cadeaux, likes, commentaires ou partages. Garder un véritable jeu animé et éviter les provocations autour des nationalités.
- Les [règles des fonctionnalités LIVE](https://www.tiktok.com/live/creators/fr-FR/live-feature-guidelines) visent les interactions factices et les boucles programmées pour obtenir des cadeaux. Préférer les plaisanteries sur le coach et les objets du terrain. Éviter d’humilier les participantes.
- Les [matchs LIVE natifs](https://support.tiktok.com/fr/live-gifts-wallet/tiktok-live/live-match) sont un dispositif précis de cohébergement où TikTok compte les cadeaux et les likes. Je n’ai trouvé ni autorisation équivalente pour ce jeu externe ni interdiction générale explicite couvrant tous les jeux tiers. Je déconseille d’échanger des cadeaux contre des points. Voir aussi les [conditions des cadeaux](https://support.tiktok.com/fr/live-gifts-wallet/tiktok-live/live-gifts-on-tiktok) et la [politique des articles virtuels dans l’EEE](https://www.tiktok.com/legal/page/eea/virtual-items/fr). Vérifier l’éligibilité du compte, l’âge et les règles locales avant usage.

**Recommandation.** Le spectacle réagit à un cadeau réel, le classement reste indépendant. Aucun point, priorité, nouvelle tentative, sélection, coefficient ou droit de vote en échange d’un don. Pas de loterie, d’objectif de cadeaux dans le jeu, de classement des dépenses ni de promesse affichée. Les likes peuvent lancer une ola. Ils ne changent pas le score. Aucune modification du barème de participation.

**Déjà dans le prototype.** Salut nominatif temporaire, courtes pluies de roses ou de donuts, étincelles, réactions de surprise, remerciements groupés et limite de fréquence. Les effets visuels évitent de concurrencer les actions prioritaires. Un test de cadeau depuis la tablette est réservé à la démo.

**À proposer pour la prochaine répétition.** Sans annoncer de contrepartie, choisir ponctuellement un mini-sketch selon le contexte. Par exemple, Dédé reçoit des pétales et lance « Nina, t’as vu ? Quelqu’un croit en moi ! » Nina répond « Dédé, c’était pour la pelouse. » Autre possibilité, le coach cherche un donut disparu, Nina lui montre sa moustache couverte de sucre. Une salve peut déclencher une fanfare de quelques secondes avec merci groupé. Ces scènes complètes restent des propositions. L’animatrice peut intervenir sur la tablette, reprendre une question réelle, orienter le jeu, modérer et couper le son. Une supervision passive ne garantit pas l’éligibilité. Ne pas laisser un spectacle vide tourner seul pendant des heures.

## Voix et sauvegarde

Les 1 057 MP3 du dépôt initial ont été conservés à l’identique. L’ancien inventaire annonçait 430 manques. Parmi eux 245 avaient déjà été intégrés au manifeste. Le nouvel audit étend le périmètre aux scènes et réparties. Il a aussi permis de réassocier 37 fichiers existants. Sur 845 textes examinés, 637 fixes étaient utilisables avant les nouvelles générations, 8 modèles avec pays sont traités à part et 200 prises de Dédé restaient à produire. Les périmètres diffèrent, ces chiffres ne s’additionnent pas tous.

Le générateur du projet utilise Chatterbox multilingue et la référence originale Fabien. Trois prises de secours de Nina proviennent du Piper local. Chaque prise de Dédé acceptée passe par la transcription, un seuil de ressemblance de 0,85, l’encodage MP3 et un contrôle de durée et de signal. Ce contrôle n’équivaut pas à une validation de diction à l’oreille. Voir la [liste de réécoute et les mots incertains](outils/voix/pack/relecture.csv). La transcription de « Qui a faim ? » est par exemple incertaine. Des noms comme Petryk ont été écartés. Les répliques manquantes ne doivent pas être annoncées comme terminées.

- [À produire ou reprendre](outils/voix/pack/manquants.json) indique dans l’ordre l’identifiant du fichier dans le dossier voix, le texte à prononcer, le ton et le modèle d’origine. Ajouter l’extension .mp3 à l’identifiant.
- [Fichiers, niveaux et textes](outils/voix/pack/controle.csv) recense aussi les anciennes prises non utilisées. [Nouvelles prises acceptées](outils/voix/pack/valides.jsonl) et [modèles de pays](outils/voix/pack/dynamiques.json) sont séparés.
- Pour poursuivre dans le dépôt dev sur la même branche, installer Node, Python, FFmpeg et les dépendances du générateur du projet dont Chatterbox TTS 0.1.7, NumPy et SoundFile. Prévoir les modèles locaux et plusieurs Go de RAM. Les outils de génération servent au développement. Les deux appareils du LIVE n’ont pas à les exécuter.

```sh
node outils/voix/extraire.js > /tmp/dede-restant.json
python3 outils/voix/verifier.py
DEDE_SAUVER=1 python3 outils/voix/generer.py --generer --lot 5
```

Le dernier appel parcourt les répliques absentes par lots de cinq, avec sauvegardes Git locales. Il ne fait aucun envoi à GitHub. Les anciennes prises ne sont pas supprimées. Les WAV rejetés restent dans le dossier de travail. Ne pas utiliser l’ancien script de reconstruction destructive. Une vérification humaine de la prononciation reste nécessaire avant publication.

## Tests et répétition hors LIVE

Sur la machine de développement, servir le dossier à l’adresse de boucle locale. Exécuter les tests avec Playwright installé et Chromium. Les deux premières commandes se lancent dans des terminaux séparés.

```sh
python3 -m http.server 8341 --bind 127.0.0.1
node tests/direct.cjs
SECONDES=195 node tests/endurance.cjs
```

- Chromium local, véritables pages, mixeur, MP3 et moteur Piper. Les tests injectent les événements et simulent Euler et le transport de régie. Vérifications du score, de l’état du terrain, des noms, des sous-titres, des signaux audio, du volume, des commandes et des reconnexions. Parcours de bout en bout avec arrivée, sélection, réponse à l’interview, cadeau et retour au spectacle. Le premier passage a terminé sans secours, le deuxième a utilisé un secours sous charge. Les tests de likes et de gros cadeau ont contrôlé à la fois la réaction et le score.
- Un MP3 manquant, un Worker qui ne répond plus, un contexte suspendu puis fermé ont été testés. Sur WebKit Linux, essais ciblés de présence, son et régie. Un premier délai de régie a expiré sous charge puis le test isolé a réussi.
- Trois heures avec horloge accélérée, 60 manches, scores, trophées et journal borné. Les voix et la cérémonie animée sont désactivées dans ce test. Un essai distinct franchit minuit. En temps réel, un premier essai de huit minutes sous charge avait montré 29 incidents. Après correction de l’horloge, l’essai de 195 secondes sans joueur a donné dix prises de parole par personnage, zéro chevauchement détecté et aucun recours au secours. Cela ne démontre pas plusieurs heures réelles de stabilité.
- **À valider sur matériel.** Aucune diffusion TikTok, connexion Euler réelle ni manipulation physique de l’iPhone 15 Pro Max et de la tablette Samsung. Sur une copie privée installée, configurer hors partage avec `?live&diffusion=0`. Associer la tablette à `regie.html` avec son code privé. Ne jamais montrer ce code, les réglages ou les clés pendant une capture. Revenir sur `?live`. Pour sortir de la diffusion, sept touches en haut à gauche en quatre secondes ou la régie, uniquement hors partage. Vérifier la reprise après interruption audio et coupure réseau, le son effectivement capturé et l’intervention humaine. Pour chaque publication, contrôler le numéro de version des fichiers servis par GitHub Pages.
