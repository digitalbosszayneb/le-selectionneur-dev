# Concept — LE SÉLECTIONNEUR (version « sélection nationale + tirs au but »)

**En une phrase** : tu écris ton **pays** et **pourquoi Dédé doit te choisir**. **Il faut les deux : sans pays, ou avec le pays seul, tu n'es jamais sélectionné** (Dédé te dit ce qui manque). Avec un pays et une raison, il dit SÉLECTIONNÉ ou RECALÉ. Quand 11 joueurs sont sélectionnés, ils jouent les **tirs au but** entre eux ; le dernier en jeu gagne la **coupe pour son pays**. Puis une nouvelle équipe commence.

## La logique (pourquoi chaque élément existe)
- **Le pays** : obligatoire. C'est l'équipe pour laquelle tu joues ; il s'affiche en petit drapeau sur ton maillot. **Pas de pays, pas de maillot** : un message sans pays (même avec une belle raison) passe devant Dédé, qui refuse en 2 secondes avec une phrase « écris ton pays » ; la personne peut revenir avec son pays. Même règle pour tous les pays, sans exception.
- **La raison** : obligatoire aussi. C'est le « pourquoi » que Dédé juge, et il répond à ce que tu as écrit (jamais à côté). Le pays seul (« Maroc ») est refusé en 2 secondes : « Il me faut une raison ! ». Une raison = au moins 2 mots dont un vrai (« pour le foot », « je dribble comme Messi » passent ; « salut », « mdr », « foot » tout seul non).
- **Dédé (sélectionneur)** : dit SÉLECTIONNÉ ou RECALÉ. Parfois le chat vote, parfois il fait une feinte ou un « Allô coach ».
- **L'équipe de la soirée** : 11 maillots (pseudo, photo, drapeau). Chaque sélectionné en prend un. « DERNIÈRE PLACE ! » à 10 sur 11.
- **Les tirs au but (le but du jeu)** : les 11 écrivent chacun **1, 2 ou 3** (gauche, milieu, droite). Dédé, le gardien, plonge au hasard : même côté = arrêté et éliminé ; sinon le joueur reste. On recommence avec les survivants jusqu'à un seul (si personne ne marque, on rejoue ; après 3 duels à deux nuls, le sort tranche). Sans réponse à temps, le tir est tiré au hasard : le jeu ne reste jamais bloqué.
- **La coupe** : le dernier joueur gagne la coupe **pour son pays**. Un petit tableau 🏆 garde les coupes gagnées ce soir par pays. Il n'y a **aucun point par pays** : seulement des coupes.
- Durée d'une finale : environ 45 s à 1 min 30 (selon le hasard) ; la file continue de se remplir pendant ce temps, les autres spectateurs écrivent et passent juste après.

## Ce qui n'a aucun effet (règles du projet)
- **Les cadeaux, likes, abonnements** : ni sur la file, ni sur le verdict, ni sur les tirs, ni sur la coupe. Pas de promesse, pas de sollicitation. Quand un cadeau arrive : une plaque (« REÇUS CE SOIR ») et un merci de Nina avec le pseudo.
- Le plongeon du gardien est un tirage au hasard égal ; ni le pays, ni l'ordre d'arrivée, ni le pseudo n'y changent rien.
- TikTok signale un risque de démonétisation pour les émissions presque entièrement automatiques ou qui sollicitent mécaniquement : l'animatrice doit être présente et réagir ; voix de synthèse à étiqueter ; ne pas lire les messages bruts. Voir TIKTOK_COMPLIANCE.md.

## Photo de profil
Prise dans les données TikTok du commentaire (fiche, maillot, champion). Sinon avatar dessiné. Dans l'aperçu privé les spectateurs sont fictifs : avatars dessinés. À tester en vrai live.

## Les voix
- **Dédé** : phrases enregistrées (voix fabriquée en local, gratuite). Il ne peut pas dire un pseudo.
- **Nina** : voix Piper, la seule voix française gratuite ; elle annonce chaque candidat, le début des tirs au but et le champion (« Et le buteur, c'est … ! »).

## Pas encore fait / à tester
- iPhone et vrai live TikTok : photo, cadeaux, vote, finale (est-ce que les 11 répondent vite ? 1 à 2 minutes sont-elles acceptables ?).
- Équilibre : taux de sélection (50 % par défaut) ; rivalité entre fans d'un même pays (modération).
- Voix de Dédé pour les tirs au but (aujourd'hui : texte et animations, Nina parle) ; cérémonie complète de la coupe (`v2/coupe.js`, non branchée sur cette finale).
- Écran de fin de soirée (récapitulatif des coupes).

## Ce que dit Nina (la speakerine)
- **Invitation** : « Écris ton pays, et dis-nous pourquoi tu veux être sélectionné » (3 formulations). Dite **de temps en temps seulement** : jamais deux invitations en moins de 4 minutes (Nina, Dédé et l'accueil partagent le même compteur). Dédé ne dit plus « Écris ton pays ! » tout seul : il ne parle du pays que s'il demande aussi la raison.
- **Merci pour un cadeau** (spontané, par le prénom) ; Dédé peut avoir de grosses réactions, **et c'est tout** : aucun effet sur le jeu.
- **Merci pour un nouvel abonné** (« Merci pour ton abonnement, … ») et **merci pour les likes** (seulement s'il y en a eu : au moins 30 depuis le dernier merci, et au plus un toutes les 3 minutes). Aucune promesse, aucune demande.
- **Bienvenue** aux personnes qui viennent d'arriver (par leur nom si une seule, sinon « Bienvenue dans le stade »).
- Les merci passent **entre deux fiches même quand la file est pleine** (au plus un toutes les 20 s) ; avant, ils étaient perdus quand la file ne se vidait pas.

## La fin de soirée : « la photo de la soirée »
- Le bouton de la régie (ou l'appui long sur le chrono) lance la **dernière équipe** : Dédé et Nina l'annoncent (« écris ton pays et pourquoi, dernière chance ! »). Au bout de 40 s (ou tout de suite au 2e appui), les tirs au but partent avec ceux qui sont sélectionnés (au moins deux), sinon la soirée se termine directement.
- Ensuite arrive **la photo de la soirée** : tous les sélectionnés de la soirée sur une grande photo d'équipe (photo de profil, drapeau, prénom), les champions avec leur coupe, les coupes gagnées par pays, confettis et feux d'artifice. Dédé remercie, Nina cite les champions, puis au revoir.
- Pourquoi : c'est une vraie raison de rester jusqu'au bout (« je vais être sur la photo »), sans rien demander à personne. Ni cadeau, ni like, ni abonnement ne change qui est sur la photo : tous les sélectionnés y sont, dans l'ordre d'arrivée (au-delà de 52, « +N »).
- Aucun appel à s'abonner ni à offrir quoi que ce soit dans les paroles ni à l'écran (l'ancien écran « Abonne-toi » n'est plus utilisé dans le jeu en équipes).

