# Jeu dev · 21 décembre 2026

## Connecter et couper

Sur l’iPhone dans Safari, ouvrir le jeu avec `?live`. Avant tout partage d’écran, utiliser **Configurer Euler Stream** ou la roue en haut à droite. Seul le raccourci du centre présélectionne Euler. Le pseudo et la clé sont à saisir sur l’appareil qui joue. La clé reste enregistrée dans ce navigateur et est utilisée pour la connexion à Euler. Garder l’appareil privé. **Enregistrer et fermer** puis **Démarrer** ouvre la connexion. L’état « configuré » confirme la saisie uniquement. Pour confirmer la réception, vérifier le journal avec un commentaire réel pendant un LIVE autorisé.

Le bouton rouge **Arrêter** reste visible à côté de la roue et peut donc apparaître à l’écran partagé. La commande équivalente de la régie reliée est **Arrêter le jeu et le son**. Elle ne remplace pas l’arrêt dans TikTok. Si la tablette est déconnectée, utiliser le bouton de l’iPhone. Pour reprendre après l’arrêt, revenir à l’accueil. Les scores du jour sont sauvegardés dans le navigateur. Les adieux de Dédé restent une commande distincte. Ne pas ouvrir les réglages pendant le partage.

## Ce qui a été vérifié

- Tests tactiles Chromium du jeu, connexion simulée, clé masquée et isolée par service, arrêt pendant une pause, audio fermé, absence de reconnexion et retour avec le score conservé. Voir `tests/commandes.cjs`.
- Tests locaux sur deux pages avec transport simulé. Commentaire, volume de Nina, coupure audio, reconnexion puis arrêt depuis la régie. Voir `tests/direct.cjs regie activite`.
- Avant cette modification des commandes, le second essai de 30 minutes sous Chromium a relevé 140 interventions de Nina et 152 de Dédé. Aucun incident audio ou chevauchement détecté et deux rotations préventives de Piper. Voir `tests/constats/endurance-30min.csv`. Les changements de commandes ont été vérifiés séparément sur des séquences courtes.
- Les appareils réels, la capture TikTok et le compte Euler de la propriétaire restent à vérifier.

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
