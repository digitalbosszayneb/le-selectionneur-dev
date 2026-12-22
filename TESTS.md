# Essais

## Référence avant modification • 4cb0df7
- Chromium et WebKit Linux, 17 vérifications de match par moteur, commandes, 3 contrôles de priorité, simulation Euler et rafales de 10, 50, 100 arrivées sous Chromium. Pas de validation matérielle.
- Anomalies reproduites dans les deux moteurs. Maroc, France ou le drapeau belge seuls ne créent pas de dossier. Un message long sans pays peut en créer un. Statut connecté avec zéro événement, pseudo possiblement réduit à un article.
- Dix dossiers complets simultanés sur Chromium, deux traités et sept en attente vers 15 s. L’ancien relevé d’une heure ne vaut pas validation du nouveau jeu.
- À tester avec l’hôte avant diffusion autorisée, son entendu par un second appareil, interruption et reprise Safari, cadrage TikTok, contrôle tablette, vrais lots Euler et panne réseau, modération, arrêt et 60 minutes d’endurance. Ne jamais confondre sortie Web Audio et son reçu côté spectateur.

## Nouveau moteur
Exécuter `node tests/selection.cjs`. Cinq scénarios de logique avec horloge contrôlée. Tous les noms et drapeaux testés avec les deux issues, doublons, 100 candidatures en ordre, avec et sans dons, pause, prolongation, podium, groupe de cadeaux, modération et arrêt. Le test de 100 ne mesure pas le son de 100 candidatures.

Le contrôle `node tests/voix-selection.cjs` vérifie les chemins et les associations. Les 24 nouvelles prises de Nina ont été décodées par FFmpeg avec un pic non nul inférieur à la pleine échelle. Écoute humaine encore nécessaire.
