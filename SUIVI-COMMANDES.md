# Jeu dev · 21 décembre 2026

## Connecter et couper

Sur l’iPhone dans Safari, ouvrir le jeu avec `?live`. Avant tout partage d’écran, utiliser **Configurer Euler Stream** ou la roue en haut à droite. Seul le raccourci du centre présélectionne Euler. Le pseudo et la clé sont à saisir sur l’appareil qui joue. La clé reste enregistrée dans ce navigateur et est utilisée pour la connexion à Euler. Garder l’appareil privé. **Enregistrer et fermer** puis **Démarrer** ouvre la connexion. L’état « configuré » confirme la saisie uniquement. Pour confirmer la réception, vérifier le journal avec un commentaire réel pendant un LIVE autorisé.

Deux options au démarrage

- Avec `?live&partage=1`, la case **Masquer les boutons pendant le jeu** est cochée. La roue et l’arrêt restent accessibles pendant la préparation, puis disparaissent après **Démarrer**. Attendre la disparition de ces boutons avant de partager l’écran. Après l’arrêt, le public voit « Merci d’avoir joué ! ». Une fois le partage terminé, recharger la page pour revenir à l’accueil.
- Avec `?live`, la case est décochée et le bouton rouge **Arrêter** reste à côté de la roue. Ces boutons peuvent apparaître en capture. Le retour à l’accueil est accessible sur l’écran de fin.

Dans les deux cas, **garder un doigt immobile au centre du terrain pendant 2 secondes** coupe le jeu, même sans régie. Un simple toucher ou un balayage ne suffit pas. Sur la tablette reliée, le bouton rouge **Arrêter le jeu et le son** est épinglé en haut. Le geste et le bouton arrêtent le jeu, pas TikTok. Pour couper la diffusion, la terminer dans TikTok. Les fenêtres superposées par TikTok ou iOS peuvent intercepter les gestes. Les scores du jour sont sauvegardés dans le navigateur. Les adieux de Dédé restent une commande distincte. Ne pas ouvrir les réglages pendant le partage.

## Ce qui a été vérifié

- Tests tactiles Chromium du jeu, connexion simulée, clé masquée et isolée par service, arrêt pendant une pause, audio fermé, absence de reconnexion et retour avec le score conservé. Voir `tests/commandes.cjs`.
- Tests locaux sur deux pages avec transport simulé. Commentaire, volume de Nina, coupure audio, reconnexion puis arrêt depuis la régie. Voir `tests/direct.cjs regie activite`.
- Avant cette modification des commandes, le second essai de 30 minutes sous Chromium a relevé 140 interventions de Nina et 152 de Dédé. Aucun incident audio ou chevauchement détecté et deux rotations préventives de Piper. Voir `tests/constats/endurance-30min.csv`. Les changements de commandes ont été vérifiés séparément sur des séquences courtes.
- Le test sur la page publique du lot de voix (65c706d) a comparé 240 MP3 octet par octet, dont les 200 prises du lot, 37 réassociations et trois secours de Nina, avec zéro différence.
- Le masquage a été contrôlé en navigateur tactile simulé, y compris le geste en pause sans liaison et le bouton de la régie après défilement. Les appareils réels, la capture TikTok et le compte Euler de la propriétaire restent à vérifier.

## Voix

Les 92 répliques restantes complètent les 108 du lot initial. Les 200 entrées sont associées dans le manifeste. Le contrôle du jeu entier compte 837 phrases fixes avec voix et 8 modèles dynamiques avec pays hors décompte. Les MP3 précédents sont conservés. Le fichier `outils/voix/pack/manquants.json` suit les absences de fichiers uniquement.

Sur les 108 premières prises réécoutées, 46 ont été laissées telles quelles, 25 corrigées par montage, et 37 restent à améliorer. Sur les 92 suivantes, 32 ont un montage et 4 une prise de remplacement dans l’index. Pour la suite, les 45 points de diction en attente (37 + 8) sont listés dans `outils/voix/pack/a-reprendre.csv`. Les réécouter après correction avant de réassocier les MP3. Les scores de transcription ne suffisent pas. Aucun besoin de régénérer le lot entier.

Inventaire des séquences dont les répliques fixes de Dédé disposent d’un fichier associé, anciennes et nouvelles confondues.

| Famille | Séquences |
| --- | ---: |
| Sketchs | 66 |
| Chamailleries | 20 |
| Réactions aux cadeaux | 20 |
| Scènes du stade | 11 |
| Quiz | 6 |
| Gags animés | 4 |

Ces chiffres mesurent la couverture des fichiers de Dédé. Ils ne valident pas chaque enchaînement en conditions réelles.

## 21 décembre — Candidatures et arrivées en nombre

Le micro de Nina et Dédé est commun. Dans l'ordre de priorité viennent le verdict de Dédé, l'appel du joueur, les annonces, les échanges d'ambiance et les accueils. La file accepte au plus 12 interventions en attente. À priorité égale, la plus ancienne passe en premier. Une candidature coupe l'accueil, y compris les retours d'écho. La synthèse de Nina peut finir en arrière-plan sans pouvoir réactiver le son ou les sous-titres de cette annonce. Un verdict en cours reste prioritaire sur l'appel suivant.

Le jeu réserve les bonjours individuels aux moments libres. Il attend au moins 850 ms pour regrouper les arrivées, espace les débuts d'accueil d'au moins 9 secondes et abandonne les arrivées en attente à 15 secondes. Il garde au maximum 128 arrivées et évite de répéter le même pseudo pendant 15 minutes. Un commentaire du joueur retire son accueil en attente. Un spectateur arrivé pendant une longue série de sélections peut donc ne pas être salué à voix haute. Le délai des sélections et l'inscription des points sont indépendants du lecteur audio. Un événement jouable déjà commencé conserve son déroulement.

### Durée du match

Avant de partager l'écran, ouvrir la roue puis **Jeu** et **Durée du match en minutes**. Par défaut, 5 minutes en mode LIVE, avec les points doublés pendant les 30 dernières secondes. Une ancienne valeur de 3 minutes est passée à 5 une seule fois car l'ancien jeu enregistrait aussi son réglage par défaut. On peut à nouveau choisir 3 minutes, ou une durée de 1 à 30 minutes. Le mode démo reste accéléré.

Changer de durée conserve les points et le temps déjà joué, avec au moins 30 secondes restantes. Pendant le temps additionnel, le changement attend le prochain match. La coupe, le classement, le barème et les règles concernant les cadeaux restent identiques.

### Vérification reproductible

Dans un environnement avec Node, Playwright et Chromium, lancer un serveur local à la racine du jeu avec `python3 -m http.server 8341 --bind 127.0.0.1`, puis dans un second terminal exécuter les tests ci-dessous. Aucun identifiant réel. Tests de navigateur en local, avec événements injectés, sans diffusion.

- `node tests/interventions.cjs` vérifie les priorités, l'ordre, les délais, l'annulation et les erreurs.
- `node tests/affluence.cjs` et `WEBKIT=1 node tests/affluence.cjs` vérifient les tampons audio, les scores et les sous-titres pendant trois vagues de 10, 50 et 100 arrivées. Le test retarde ensuite un accueil, bloque la synthèse puis contrôle le verdict et les points. Il mesure le signal numérique et les lectures simultanées. La restitution physique sur iPhone reste à tester.
- `node tests/direct.cjs reglages duree` vérifie les changements de durée et 60 matchs avec une horloge accélérée. La simulation de cinq heures porte sur le jeu et les scores. Elle ne mesure pas cinq heures de lecture audio.
- `node tests/direct.cjs parcours enchainement audio` couvre les interviews, le retour aux candidatures, les voix de secours et la reprise de Piper.
