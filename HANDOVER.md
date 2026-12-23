# Passation Dédé

Dépôt digitalbosszayneb/le-selectionneur-dev, branche codex/dede-selection. La branche inclut deux corrections héritées et l’audit de la copie 4cb0df7. Récupérer avec git fetch origin puis git switch codex/dede-selection et git pull --ff-only. Vérifier le SHA distant. Ne pas mélanger le travail Arena.

Étape initiale terminée. Les huit documents à la racine organisent la reprise. La base associe encore un pays seul à un point, confond nom et identifiant et annonce « connecté » avant réception. Prochaine étape, une seule file pour le pays ou le drapeau, équitable et bornée. S’appuyer sur pays.js, interventions.js, speaker/, voix/, v2/ et canal.js. L’aperçu personnel existant héberge une autre application, ne pas l’écraser.

## File prête
Le module selection/moteur.js a passé les essais de logique. Pays, drapeau et traitement de l’identité y sont centralisés. Suppression des exceptions dans pays.js, jeu.js et repliques.js, ajout de drapeaux/il.svg et retrait de la soucoupe dans evenements.js et repliques2.js. Reste à brancher la scène et le son. Aucun trafic Euler réel.

## Étape 1 · scène d'aperçu (23/12/2026)
Une scène jouable avec le vrai jeu : un faux candidat avance, sa fiche apparaît (avatar générique, drapeau, pseudo, commentaire validé), Dédé parle avec ses vraies voix, un gros tampon SÉLECTIONNÉ ou RECALÉ s'affiche. Modifs : `index.html` (avatar, tampon, `apercu.js`), `jeu.js` (`tamponVerdict`, la fiche garde le commentaire au verdict), `v2/v2.css`, `apercu.js` (n'agit qu'avec `?apercu` ou `window.APERCU`), `outils/apercu/construire.cjs`.
Refaire l'aperçu privé : `node outils/apercu/construire.cjs <dossier>` puis publier ce dossier en artefact privé (jamais sur main ni sur le jeu public).
Pas encore fait : le moteur `selection/moteur.js` tourne en parallèle mais ne pilote pas encore la scène (la file visible est toujours l'ancienne) ; la liste d'attente `#d2-file` est cachée derrière la fiche ; file de petits joueurs près du tunnel ; gag « Allô coach ! » ; photo de profil (avatar générique seulement) ; Nina n'est pas voulue dans l'aperçu (Piper coupé).
Demandes de la spectatrice notées dans ROADMAP.md (inspiration jeu de videur, tableau de remerciements, voix plus jeune et plus clash).
