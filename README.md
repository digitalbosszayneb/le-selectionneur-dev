# Dédé le Sélectionneur

Jeu de football vertical pour une émission interactive animée par Zayneb. La nouvelle direction donne une fiche à chaque candidature recevable. Écris ton pays ou son drapeau, écoute Dédé, découvre son choix.

## Démarrage

[Ouvrir la démo privée sur iPhone](https://dede-selection-zayneb-terrain.tastyleaf1.chatgpt.site) avec le compte propriétaire. Dans Safari, toucher **Jouer avec le son**. La première fiche est acceptée et la suivante refusée pour comparer les deux scènes. Ensuite le choix est aléatoire. Le bouton **Micro Nina** invite la journaliste à intervenir. Le bouton **Simuler un don** permet de vérifier un remerciement sans influence sur le match. Les données de cet essai sont fictives. Tout reste sur l’appareil.

Utiliser la [branche de travail](https://github.com/digitalbosszayneb/le-selectionneur-dev/tree/codex/dede-candidature-simple). Après clonage, à la racine, exécuter `python3 -m http.server 8341 --bind 127.0.0.1` puis ouvrir [selection.html](http://127.0.0.1:8341/selection.html). La page historique index.html et le jeu de Noël sont distincts. Aucun besoin de démarrer un LIVE pour tester.

### Règles du terrain

- Le pseudo TikTok du commentaire est prioritaire sur le nom du profil. Un seul compte par fiche en cours ou en attente. Le retour est possible 35 secondes après son passage. Les pseudos filtrés restent anonymes.
- Le match démarre à la première candidature. Les chances sont de 50 % pour tous les pays hors scénarios forcés de démonstration. Une fiche jugée apporte 1 point et une sélection 10 de plus. Le barème double pour tout le monde sur les passages engagés dans les 30 dernières secondes du temps normal. Égalité au bout de 5 minutes, puis une minute de prolongation et partage si nécessaire.
- La file montre les rangs et le délai approximatif, jusqu’à 100 en attente. Un don n’a aucun effet sur le résultat, le passage ni les points.

### Développement et régie

La copie autonome se construit avec `node outils/construire-selection.cjs DOSSIER_VIDE`. La démo privée ne contient aucun accès Euler ou télécommande. Le parcours complet est distinct. Utiliser un hébergement HTTPS de test contrôlé pour deux appareils. Dans selection.html?live, ouvrir Réglages avant le partage. Renseigner les paramètres uniquement sur l’appareil de jeu. Toucher Relier la tablette puis recopier le code éphémère dans selection-regie.html sur la tablette. La clé ne doit jamais apparaître dans une URL de page, une capture ou un commit. Fermer les réglages avant toute capture. Un nouveau code remplace le précédent.

Le chrono masque ou restaure les commandes. Un appui de deux secondes au centre coupe le jeu et le son. Il faut toujours arrêter la diffusion séparément dans TikTok. Aucun démarrage automatique de LIVE. Rester disponible pour modérer et interagir.

Voir [passation](HANDOVER.md), [plan](ROADMAP.md), [essais](TESTS.md), [voix](AUDIO_INVENTORY.md) et [cadre LIVE](TIKTOK_COMPLIANCE.md).

## Crédits

- Voix du speaker du stade : Piper, voix `fr_FR-siwis-medium` (CC BY 4.0), moteurs ONNX Runtime (MIT), piper-wasm (MIT) et eSpeak NG (GPL-3). Détails et liens vers les sources dans `speaker/LICENCES.txt`.
- Voix de Dédé : enregistrée à l'avance avec Chatterbox (MIT).
