# Dédé le Sélectionneur

Jeu de football vertical pour une émission interactive animée par Zayneb. La nouvelle direction donne une fiche à chaque candidature recevable. Écris ton pays ou son drapeau, écoute Dédé, découvre son choix.

## Démarrage

Utiliser la [branche de travail](https://github.com/digitalbosszayneb/le-selectionneur-dev/tree/codex/dede-selection). La racine contient aussi les ressources sonores, pays et personnages. Après clonage, depuis la racine, avec Python 3, exécuter `python3 -m http.server 8341 --bind 127.0.0.1`. Ouvrir [le jeu local](http://127.0.0.1:8341/) puis toucher le bouton de démarrage pour autoriser le son. Éviter le mode fichier local pour Piper et les MP3.

La version candidature est en développement. La [page Pages de référence](https://digitalbosszayneb.github.io/le-selectionneur-dev/?live) suit une autre branche et ne constitue pas une preuve de livraison. Les URL privées temporaires sont communiquées dans la conversation. Voir [passation](HANDOVER.md), [plan](ROADMAP.md), [essais](TESTS.md), [voix](AUDIO_INVENTORY.md) et [cadre LIVE](TIKTOK_COMPLIANCE.md).

## Crédits

- Voix du speaker du stade : Piper, voix `fr_FR-siwis-medium` (CC BY 4.0), moteurs ONNX Runtime (MIT), piper-wasm (MIT) et eSpeak NG (GPL-3). Détails et liens vers les sources dans `speaker/LICENCES.txt`.
- Voix de Dédé : enregistrée à l'avance avec Chatterbox (MIT).
