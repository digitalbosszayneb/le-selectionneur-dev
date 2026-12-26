# Inventaire vocal • référence 4cb0df7

1 321 MP3 décodés, aucun fichier muet ou illisible détecté par mesure. Le manifeste voix/voix.js pointe vers 1 047 fichiers distincts, 845 entrées texte, 35 sons génériques et 167 clips de prénoms pour 341 variantes. Les 274 fichiers hors index restent conservés. g_fache_0 et g_crie_0 sont identiques.

À la reprise, l’extracteur historique indique 836 phrases fixes disponibles et 8 modèles dynamiques avec pays. Les 45 lignes de outils/voix/pack/a-reprendre.csv sont des doutes de diction, pas des fichiers manquants. Aucune dans les 129 textes fixes des quatre groupes principaux de verdicts. Ne pas réparer les prises retirées du programme. Écarter les exigences de justification, les relances culpabilisantes, les sketches sans rapport, les annonces de privilèges et les exceptions par pays.

Réutiliser les MP3 de Dédé et le moteur Piper local de Nina (speaker/LICENCES.txt). Un pseudo inédit ne possède pas forcément de prise de Dédé. Vérifier à l’oreille le débit, les raccords et les noms avant de proposer de nouvelles prises. Aucune synthèse payante autorisée.

## Émission • sélection
Le fichier selection/catalogue.js est produit par node selection/catalogue.cjs à partir du manifeste. 16 admissions, 18 refus, 4 mercis et les 167 clips de prénoms de Dédé sont réutilisés. Ne pas renuméroter le manifeste sans réexaminer les associations. 24 nouvelles réponses de Nina dans selection/nina/ sont produites sur place, avec le modèle SIWIS déjà présent. Sources dans selection/nina.json. En cas de manque, selection/preparer_nina.py avec piper_tts et FFmpeg ne génère que les absents. Aucune clé. Les pseudos inconnus sont réservés au moteur local, à défaut la fiche reste visible. Aucun texte du chat lu intégralement.

### Export du 26 décembre
Le paquet de test emploie 205 fichiers distincts dans voix/ (167 appels pour 341 graphies, 16 sélections, 18 refus, 4 mercis) et 24 MP3 de Nina. Un pseudo sans clip peut être lu par la voix française locale du téléphone. Si elle manque ou tarde, la fiche et le verdict sont conservés. Les prises enregistrées et le moteur Piper sont conservés dans le dépôt.
