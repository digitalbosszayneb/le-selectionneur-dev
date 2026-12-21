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
