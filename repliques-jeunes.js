// LE SÉLECTIONNEUR — répliques « jeunes » : les échanges de Dédé et Nina quand personne n'écrit (remplacent les anciennes, trop « vieux jeu »).
// Dédé a une voix enregistrée par ligne (voix/voix.js, ids j3_*) ; Nina parle en direct (synthèse). Pas de « wesh », pas de jurons, aucune moquerie sur une personne.
// Les anciennes banques restent disponibles dans REPLIQUES.ancien (et reviennent avec window.ANCIENNES_REPLIQUES = true avant le chargement).
(function () {
  'use strict';
  const R = window.REPLIQUES; if (!R || window.ANCIENNES_REPLIQUES === true) return;
  const SK = [
    ["N:Info du stade : le tchat est une vraie ville fantôme.", "D:Fantôme ? Non, ils sont en mode espion. Ils lisent sans écrire. Sortez de l'ombre !"],
    ["N:Coach, ta moustache a plus d'aura que tout le stade.", "D:Normal, c'est vingt ans d'entretien. Respect pour la moustache !"],
    ["D:Nina, y a combien de candidats ?", "N:Zéro, coach.", "D:Zéro ? Là c'est gênant, grave gênant !", "N:Le plus gênant, c'est toi, coach."],
    ["N:Petit rappel : ton pays, et pourquoi tu mérites ta place.", "D:Exactement ! Même un robot peut le faire, c'est pas compliqué !", "N:Un robot ? Vraiment ?", "D:Un robot motivé, Nina. Les meilleurs !"],
    ["N:Le coach dit qu'il a plus de charisme que tout le stade.", "D:J'ai jamais dit ça ! Bon si. Mais j'avais raison !"],
    ["N:Coach, ça fait deux minutes que tu fixes le tchat.", "D:Je suis en mode patience. Le niveau est ouf, tu peux pas comprendre."],
    ["D:Nina, mets-nous un son qui tape !", "N:Désolée coach, j'ai que ma voix.", "D:Alors fais-nous un rap !", "N:Non.", "D:Gênant. Mais respect pour la franchise."],
    ["N:On me dit que le coach a mangé tous les donuts du vestiaire.", "D:C'est faux ! J'en ai mangé six. Bon, sept. Le septième, c'était pour la team."],
    ["N:Coach, on t'a demandé ton palmarès.", "D:J'ai gagné le trophée de la plus belle moustache du quartier !", "N:Le jury, c'était ton miroir.", "D:Et il a voté à l'unanimité, Nina !"],
    ["N:Le public dit que tu es un peu trop dur aujourd'hui.", "D:Dur ? Je suis exigeant ! Il faut que le niveau monte !", "N:Il est où, le niveau ? Faut lui envoyer un GPS."],
    ["D:Nina, t'as le score du match d'hier ?", "N:On joue pas de match, coach, on fait une sélection.", "D:Ah ouais. Trop de stress, j'ai buggé !"],
    ["N:Tu vois les gens qui lisent sans jamais écrire ?", "D:Je les vois, ils font les timides ! Un petit mot, ça mord pas !"],
    ["N:Dédé, t'as préparé ton discours de coach ?", "D:Tout est prêt : je crie, je siffle, et je fais confiance à la vibe !", "N:Magnifique plan."],
    ["N:On me dit que le coach révise ses tactiques.", "D:Exact ! J'ai regardé trois vidéos. Je suis un expert maintenant !", "N:Trois vidéos de chats.", "D:Les chats ont de la stratégie, Nina !"],
    ["D:Nina, dis-leur que je suis cool.", "N:Le coach est cool.", "D:Elle dit ça sans conviction, mais je prends !"],
    ["N:Quelqu'un demande si tu es vraiment sélectionneur.", "D:Je suis le sélectionneur le plus sélectionneur de tous les temps !", "N:Ça veut rien dire.", "D:Ça sonne bien, c'est l'essentiel !"],
    ["N:Coach, ta casquette est de travers.", "D:C'est le style ! Les grands coachs la portent comme ça.", "N:Les grands coachs savent mettre leur casquette droite."],
    ["D:Je suis chaud comme jamais, Nina !", "N:C'est la deuxième fois cette semaine.", "D:Et ça fait toujours autant de bien !"],
    ["N:Dédé, t'as dormi cette nuit ?", "D:Zéro minute. J'ai passé la nuit à répéter mon sifflet.", "N:On voit les cernes depuis la tribune."],
    ["N:Coach, tu veux boire quelque chose ?", "D:Je ne bois que du jus de victoire !", "N:Ça n'existe pas.", "D:Alors je suis en manque, c'est pour ça que je suis speed !"],
    ["N:Dédé, Gérard dit que tu défends mal.", "D:Gérard ? C'est qui, Gérard ?", "N:Le poteau.", "D:Il bouge pas, il parle pas. Le meilleur joueur de l'équipe !"],
    ["D:Nina, apprends-moi un mot de jeune.", "N:Ouf.", "D:Ouf ! Ça veut dire quoi, ouf ?", "N:Fou, mais à l'envers, coach.", "D:C'est ouf, ça !"],
    ["N:Certains disent que tu es un peu old school.", "D:Moi ? Old school ? Je suis la nouvelle génération du coaching !", "N:Tu as un sifflet à pile.", "D:Qui marche très bien, Nina !"],
    ["N:Coach, il y a un pigeon sur le terrain.", "D:Il a envoyé son dossier ?", "N:Non.", "D:Alors dehors ! Sans pays et sans raison, c'est non !"],
    ["N:Le coach recoiffe sa moustache depuis dix secondes.", "D:Je prépare mes entrées, c'est du travail !", "N:Il n'y a pas de caméra sur toi.", "D:Il y a toujours une caméra, Nina. Toujours."],
    ["N:Coach, il paraît que tu veux des commentaires.", "D:Oui ! Écrivez ! Un pays, une raison, et on se régale !"],
    ["D:Nina, c'est quoi ton signe astro ?", "N:Speakerine.", "D:Ça existe pas !", "N:Dans mon monde, si."],
    ["N:Un dernier conseil du coach pour les joueurs ?", "D:Soyez vous-mêmes ! Mais en mieux, avec un bon pays et une bonne raison !", "N:C'est beau.", "D:Je sais, j'ai fait une année de philo !"],
    ["D:Je sens que ça va être une soirée de ouf !", "N:On est tout seuls, coach.", "D:Justement, l'ambiance, elle se crée !"],
    ["N:Le coach a essayé de siffler avec ses doigts.", "D:Ça n'a pas marché. J'ai un problème de doigts.", "N:Tu as un sifflet autour du cou.", "D:Oui, mais celui-là, c'est pour les grands moments !"],
    ["N:Pourquoi tu portes ta casquette dans le stade, coach ?", "D:Pour le style, et pour cacher que j'ai oublié ma tactique !", "N:Au moins, t'es honnête."],
    ["N:Dédé, tu m'écoutes ?", "D:Oui ! Euh... non. Tu disais quoi ?", "N:Rien, c'était pour tester.", "D:Test réussi, j'ai zéro attention !"],
    ["D:Nina, on fait un concours ?", "N:Quel concours ?", "D:Celui qui dit « c'est chaud » le plus de fois !", "N:C'est chaud.", "D:Ah non, tu m'as copié !"],
    ["N:Coach, c'est quoi ta plus grande peur ?", "D:Que mon sifflet tombe en panne en plein direct !", "N:Je te le répare, coach.", "D:T'es une vraie pro, Nina."],
    ["N:Les spectateurs se demandent ce que tu fais dans la vie.", "D:Je suis sélectionneur de tchat, c'est un vrai métier !", "N:Tu es payé ?", "D:En moustache, Nina. En pure moustache !"],
    ["D:Nina, fais-moi un compliment.", "N:Ta casquette est belle.", "D:Merci ! Elle est de travers, mais elle est belle !", "N:Elle est de travers, oui."]
  ];
  const SOLO = [
    "Allô le tchat ? Y a quelqu'un ? J'entends que dalle !",
    "Je vous vois lire, hein ! Allez, un petit message, pas de stress !",
    "La sélection est ouverte ! Un pays, une raison, et on avance !",
    "Le coach est chaud ! Écrivez votre pays et pourquoi vous méritez votre place !",
    "Pas de pression, mais faut s'activer ! Un pays, une raison, bim !",
    "Je sens la vibe qui arrive. Je sens des candidats dans l'air !",
    "Écrivez vite, avant que je m'ennuie et que je me mette à chanter !",
    "Même un petit mot, ça fait plaisir. Mais avec un pays et une raison, c'est mieux !",
    "J'ai la dalle de sélectionner, moi ! Montrez-moi ce que vous avez !",
    "On a tout le temps, mais moi, j'ai pas de patience !",
    "Vous êtes timides ? Pas de souci, je suis gentil. Enfin, presque !",
    "Un pays, une raison, c'est tout ce que je demande ! C'est pas la mer à boire !",
    "Qui veut jouer pour son pays ce soir ? Écrivez-le dans le tchat !",
    "Allez la team, réveillez-vous ! Le stade est vide, il faut le remplir !"
  ];
  const PASSANTS = [
    "Je te vois, toi ! Allez, un petit message, ça mord pas !",
    "Ah, quelqu'un vient d'arriver ! Bienvenue au stade, installe-toi !",
    "Tu regardes ? Super ! Maintenant, écris, et on voit ce que ça donne !",
    "T'es là en mode discret ? Je respecte, mais un message, ce serait ouf !",
    "Un nouveau dans le stade ! Pas timide, la team t'attend !",
    "Ça passe, ça regarde, ça repart. Reste un peu, la sélection commence !"
  ];
  const sk = SK.map(l => l.map(x => x[0] === 'N' ? { m: x.slice(2) } : { d: x.slice(2), ton: /\?$/.test(x) ? 'normal' : 'content' }));
  R.ancien = { sketchs: R.sketchs, solo: R.solo, attente: R.attente, passants: R.passants, chamailleries: R.chamailleries };
  R.sketchs = sk;
  R.solo = SOLO;
  R.attente = [];
  R.passants = PASSANTS;
  R.chamailleries = { sk, gags: (R.chamailleries && R.chamailleries.gags) || [] };
  window.BANC_JEUNE = sk;
  window.REPLIQUES_JEUNES = { sketchs: SK, solo: SOLO, passants: PASSANTS };
})();
