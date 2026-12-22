# Passation Dédé

Dépôt digitalbosszayneb/le-selectionneur-dev, branche codex/dede-selection. La branche inclut deux corrections héritées et l’audit de la copie 4cb0df7. Récupérer avec git fetch origin puis git switch codex/dede-selection et git pull --ff-only. Vérifier le SHA distant. Ne pas mélanger le travail Arena.

Étape initiale terminée. Les huit documents à la racine organisent la reprise. La base associe encore un pays seul à un point, confond nom et identifiant et annonce « connecté » avant réception. Prochaine étape, une seule file pour le pays ou le drapeau, équitable et bornée. S’appuyer sur pays.js, interventions.js, speaker/, voix/, v2/ et canal.js. L’aperçu personnel existant héberge une autre application, ne pas l’écraser.

## File prête
Le module selection/moteur.js a passé les essais de logique. Pays, drapeau et traitement de l’identité y sont centralisés. Suppression des exceptions dans pays.js, jeu.js et repliques.js, ajout de drapeaux/il.svg et retrait de la soucoupe dans evenements.js et repliques2.js. Reste à brancher la scène et le son. Aucun trafic Euler réel.

## Son
selection/micro.js et catalogue prêts. Brancher le rendu, vérifier la parole et les trois rythmes en navigateur. Ne pas utiliser les anciens sketches hors football.
