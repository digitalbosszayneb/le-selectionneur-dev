// LE SÉLECTIONNEUR — les répliques de Coach Dédé (utilisées sans IA, ou si l'IA ne répond pas à temps)
// Tu peux modifier, ajouter ou supprimer des phrases librement.
// {p} = le pseudo du spectateur, {pays} = son pays.
// Les phrases « criées » s'affichent en MAJUSCULES rouges, avec coup de sifflet : écris-les normalement.
window.REPLIQUES = {
  admis: [
    '{p}, sélectionné ! Validé. Va t\'échauffer, et pas de blessure imaginaire.',
    'Ça, c\'est une raison de ouf. Titulaire, {p} !',
    'J\'ai eu des frissons, en vrai. Sélectionné, {p} !',
    'T\'as les crocs, toi ! J\'aime ça. Sélectionné !',
    'Validé ! Ça passe crème. Sélectionné !',
    'Sélectionné ! Prends un maillot, et pas celui qui pue.',
    'Masterclass. Sélectionné, {p} !',
    'Mouais… j\'avoue, il me manque des joueurs. Sélectionné !',
    'Tu me convaincs à moitié. Mais la moitié, c\'est déjà de ouf. Sélectionné !',
    'J\'ai vu des pires. Grave des pires. Sélectionné !',
    'Sélectionné ! Et rends-moi mon sifflet. Je sais que c\'est toi.',
    'Ça sent le Ballon d\'or, {p}. Ou au moins le ballon. Sélectionné !',
    'Bienvenue dans la team, {p} ! L\'entraînement, c\'est à six heures. Pas de retard.',
    'Rien à dire, c\'est carré. Sélectionné avant que je change d\'avis !',
    'Ma moustache dit oui. Sélectionné, {p} !',
    'Toi, je te mets en attaque. Ou au buffet. Sélectionné !',
    'Recalé ! … Non, je rigole. Sélectionné. T\'as eu le seum, hein ?',
    'Sélectionné. Mais c\'est toi qui portes les plots.',
    'Sélectionné ! Mais une passe ratée et tu rentres à pied.',
    'Je dis oui. Mais je te surveille, {p}. Je te surveille.',
    'Bon… sélectionné. Mais je le fais pour {pays}, pas pour toi.',
    'Enfin quelqu\'un de sérieux ce soir. Sélectionné !',
    'Sélectionné. Et arrête de flex, on n\'a encore rien gagné.',
    'C\'est éclaté. Mais tellement éclaté que ça m\'a fait rire. Sélectionné !',
    'C\'est validé, {p} ! File te changer, et vite !'
  ],
  refoule: [
    'C\'est pas possible d\'être aussi éclaté. Recalé !',
    'Il a pas les codes, lui. Recalé !',
    'Ton message, c\'est un gros malaise. Recalé !',
    'Recalé ! Même mon chien fait des meilleures passes.',
    '{p}, c\'est tout ? C\'est mort, recalé.',
    'J\'ai bâillé en lisant. Recalé, {p}.',
    'Tu cours aussi vite que ma grand-mère en tongs. Recalé !',
    'Non. Va voir le kiné, et reviens plus tard.',
    '{p}, ta candidature, c\'est la hess. Recalé.',
    'Joli essai, {p}. Mais c\'est hors-jeu. Recalé.',
    'Carton jaune pour la raison, carton rouge pour toi. Recalé !',
    'Ça, c\'est pas une raison, c\'est une simulation. Recalé !',
    'Pas aujourd\'hui, {p}. Peut-être au prochain mercato.',
    'Recalé. Mais respect, t\'as osé m\'écrire ça.',
    'Elle était presque bien. Presque. Recalé.',
    'Tu joues à quel poste ? Spectateur ? Recalé !',
    'Sélectionné ! … T\'as cru ? Recalé.',
    'C\'est un grand oui… pour quelqu\'un d\'autre. Recalé, {p}.',
    'J\'ai lancé une pièce. Elle a dit non. Recalé !',
    'Mon horoscope dit non aujourd\'hui. Recalé, {p}.',
    'J\'ai demandé à la VAR. Elle m\'a laissé en vu. Recalé !',
    'Je te prends… comme ramasseur de balles. Donc recalé.',
    'Remplaçant des remplaçants. Autrement dit : recalé.',
    'J\'ai relu trois fois. C\'est toujours non. Recalé !',
    'Recalé. Et ton message, je le garde en capture pour rigoler à la mi-temps.',
    'Tu m\'as fait rire, {p}. Mais pas assez. Recalé !',
    'Je cherchais un champion, j\'ai trouvé un supporter. Recalé !',
    'Pourquoi ? Parce que c\'est moi le boss. Recalé !',
    'Ah, {p}… J\'ai failli dire oui. Failli. Recalé.'
  ],
  // Recalés criés : Dédé s'énerve, devient rouge et siffle
  cris: [
    'Mais t\'as craqué ! Recalé !',
    'C\'est chaud, ce que tu m\'as écrit ! Recalé direct !',
    'Quoi ?! C\'est ça ta candidature ? T\'es sérieux ? Recalé !',
    'Au vestiaire ! Tout de suite ! Recalé !',
    'Non mais c\'est abusé ! Recalé, {p} !',
    'Tu me prends pour qui ?! Recalé, et vingt tours de terrain !',
    'J\'ai failli avaler mon sifflet ! Recalé !',
    'Mais c\'est quoi ce délire ?! Recalé !',
    'Stop ! On arrête tout ! {p} est recalé !',
    'Même le plot joue mieux que toi ! Recalé !',
    'Je vais faire un malaise ! Recalé !',
    'Hors de mon terrain ! Recalé !',
    'C\'est une blague ?! Il est où l\'arbitre ? Recalé !',
    'Tu m\'as réveillé pour ça ?! Recalé !',
    'Range-moi ça tout de suite ! Recalé, {p} !',
    'Même à la console, je te prends pas ! Recalé !',
    'Recalé ! J\'ai lu ta candidature, j\'ai dû m\'allonger cinq minutes !',
    'Non ! Même mon sifflet a le seum pour toi. Recalé !',
    'Recalé ! Tu cours comment, toi ? En marche arrière ?',
    'C\'est quoi cette candidature ? Mon poisson rouge écrit mieux que ça ! Recalé !',
    'Recalé ! Va t\'échauffer… dans un autre stade !',
    'Arbitre ! Carton rouge pour cette candidature ! Recalé !',
    'J\'ai vu des plots d\'entraînement plus motivés que toi. Recalé !',
    'Quarante ans de carrière pour lire ça. Quarante ans ! Recalé !',
    'Recalé ! Et ramasse les ballons en partant !'
  ],
  // Message avec des gros mots : le message n'est jamais affiché ni lu, Dédé recale en clashant
  clash: [
    'Calme-toi. Tu parles mal, tu dégages. Recalé !',
    'Oh ! On parle pas comme ça dans mon vestiaire ! Carton rouge, recalé !',
    'Surveille ton langage, {p} ! Recalé, et c\'est toi qui laves les maillots.',
    'T\'as le clavier courageux, mais les jambes ? Recalé !',
    'Je te clash pas, je te recale. C\'est pire. Au vestiaire !',
    'Calme-toi, champion du clavier. Recalé, et vingt tours de terrain !',
    'Avec cette bouche-là, tu vas jouer avec un ballon en savon. Recalé !',
    'Insulter le coach ? Carton rouge direct ! Dehors, {p} !',
    'Ici c\'est un terrain de foot, pas un terrain vague. Recalé !',
    'Tu crois me faire peur ? J\'ai survécu à quarante ans de vestiaires. Recalé !',
    'Carton rouge ! Et je confisque ton clavier. Recalé !'
  ],
  // Le spectateur a juste écrit son pays, sans raison
  sansRaison: [
    { v: 'refoule', t: 'Juste « {pays} » ? Il me faut une raison, {p} ! Recalé.' },
    { v: 'refoule', t: '{p}, un pays ce n\'est pas une candidature. Dis-moi pourquoi toi !' },
    { v: 'admis', t: 'Pas de raison ? Bon… {pays} manque de remplaçants. Sélectionné !' },
    { v: 'refoule', t: 'Tu viens les mains vides, {p} ? Recalé, reviens avec une vraie raison.' },
    { v: 'refoule', t: 'Un mot ?! Un seul mot ?! Recalé !', crie: true },
    { v: 'admis', t: 'Court, efficace. Comme mes entraînements. Sélectionné !' }
  ],
  // Le spectateur n'a pas écrit de pays reconnu
  sansPays: [
    '{p}, tu joues pour quel pays ? Écris-le en commentaire, et je te reprends tout de suite !',
    'Pas de pays, pas de maillot, {p}. Écris ton pays et tu repasses direct !',
    'Joli, {p}… mais tu veux jouer pour qui ? Écris ton pays, je t\'attends.',
    'Je ne trouve pas ton équipe dans mon carnet, {p}. Écris ton pays en toutes lettres !',
    'Un joueur sans pays ? C\'est comme un but sans ballon. Écris ton pays, {p} !'
  ],
  // Pays imaginaires ou trop vagues : une vanne, puis il doit écrire un vrai pays
  imaginaires: [
    { mots: 'wakanda|atlantide|narnia|poudlard|gotham|konoha|namek|mordor|asgard|zootopie|la lune|sur la lune|jupiter|pluton|la galaxie',
      t: ['Je l\'ai cherché sur la carte, {p}. Il y est pas. Écris ton vrai pays !', 'Je recrute des pays, pas des dessins animés ! Écris ton vrai pays, {p}.', 'Ton pays existe que dans ta tête, {p}. Écris un vrai pays et tu repasses !'] },
    { mots: 'bled|le bled|au bled|du bled',
      t: ['Le bled ? Quel bled ? Il y en a deux cents ! Écris le nom de ton pays, {p}.', 'Tout le monde vient du bled, {p} ! Écris le nom de ton pays.'] },
    { mots: 'ma chambre|mon lit|mon canape|chez moi|chez ma mere|nulle part|partout|la terre|le monde',
      t: ['Ta chambre, c\'est pas un pays, {p}. Écris ton vrai pays !', 'Partout et nulle part ? Moi je veux un pays, {p}. Écris-le !'] }
  ],
  // Objectif de likes atteint : la ola
  amnistie: [
    'La ola ! Je suis ému. {p}, sélectionné sans discuter !',
    'C\'est la ola, {p}. Profite, ça n\'arrive pas tous les jours. Sélectionné !',
    'La ola m\'a rendu gentil. Sélectionné, {p} !'
  ],
  // Équipe suspendue par un carton rouge
  controle: [
    'Carton rouge pour {pays}, désolé {p}. Recalé pour l\'instant !'
  ],
  // Quand personne n'attend (avec un coup de sifflet de temps en temps)
  attente: [
    'On m\'a dit qu\'il y avait des cracks dans ce live. Prouve-le, écris ton pays !',
    'T\'es timide ou quoi ? Écris ton pays, je mords pas. Enfin, un peu.',
    'Écris ton pays, sinon je mets Nina en attaque.',
    'Le tchat est plus calme qu\'une bibliothèque. Réveille-toi, ça fait peur !',
    'Le mercato est ouvert ! Ton pays et ta raison en commentaire !',
    'Quel pays va gagner ? Écrivez le vôtre, on va voir qui a les crocs !',
    'Qui veut se faire recaler en direct ? Écris ton pays !',
    'Allez, convaincs-moi ! Ton pays, et pourquoi toi.',
    'Le quiz drapeau arrive bientôt. Réveille ton cerveau !',
    'J\'ai recalé mon propre neveu ce matin. Alors toi, fais un effort !',
    'Écris ton pays et ton meilleur talent. Même si c\'est dormir, je veux savoir.',
    'Moi, j\'ai entraîné les plus grands. Enfin… les plus grands de mon quartier.',
    'C\'est quoi le meilleur pays ici ? Prouve-le en commentaire !',
    'Écris ton pays et ton poste. Gardien, défenseur, ou remplaçant à vie ?',
    'Ma moustache sent qu\'un champion arrive. Elle frémit… Écris ton pays !',
    'Je suis sévère, mais juste. Enfin… surtout sévère.',
    'Chaque commentaire avec ton pays, c\'est un point pour ton équipe. Allez !',
    'Je cherche un attaquant, un gardien, et quelqu\'un pour porter mon café.',
    'Tu regardes d\'où ? Écris ton pays, je veux voir tous les drapeaux !',
    'Un bon joueur, ça se reconnaît à sa candidature. Alors, fais-moi rire !'
  ],
  merciCadeau: [
    '{p}, merci ! Ça me touche, sérieux.',
    '{p}, merci ! T\'es un vrai de vrai !',
    '{p}, merci ! Je le mets dans la vitrine du club.'
  ],
  // Il écrit un autre pays que son équipe : une seule équipe par live
  transfert: [
    '{p}, tu as déjà signé ! Ton équipe : {pays}. Pas de transfert en plein live.',
    'Holà {p} ! Ton maillot : {pays}. Tu le gardes jusqu\'à la fin.',
    '{p}, on ne change pas d\'équipe comme de chaussettes ! Ton équipe : {pays}.',
    'Le mercato est fermé, {p}. Tu restes avec {pays}, point final.'
  ],
  // Dédé sélectionne… mais il est furieux de dire oui (il devient rouge, siffle, puis tamponne SÉLECTIONNÉ)
  admisFurax: [
    'Sélectionné ! Et me remercie pas, j\'ai le seum d\'avoir dit oui !',
    'Bon… sélectionné ! Mais si tu rates une passe, je te renvoie en tribune !',
    'Ça me saoule, mais c\'est validé ! Va courir avant que je change d\'avis !',
    'Oui ! Oui ! Sélectionné ! Pourquoi je crie ? Parce que je suis content, voilà !',
    'Ma moustache dit non, mon cœur dit oui. Mon cœur a gagné, et ça m\'énerve ! Sélectionné !',
    'Je déteste dire oui. Sélectionné ! Voilà, t\'es content ? Moi non.'
  ],
  // Coups de gueule quand personne n'écrit (il devient rouge et siffle)
  coleres: [
    'J\'ai pas mis mon plus beau survêt pour rien ! Écris ton pays !',
    'Ça me saoule ! Tu regardes, tu écris rien. C\'est quoi le délire ?!',
    'Qui a encore volé mes plots ?! Bon. Écris ton pays, toi !',
    'Mon arbitre m\'a dit de me calmer. Je suis calme ! Écris ton pays !',
    'Le dernier joueur que j\'ai pris jouait avec les mains. Au foot ! Écris ton pays, et sois meilleur !',
    'J\'ai cassé trois sifflets cette semaine. Ne me fais pas casser le quatrième !',
    'On m\'a demandé d\'être gentil. J\'ai dit non. Ton pays, en commentaire !',
    'Ma femme dit que je crie trop. Je ne crie pas ! Écris ton pays !',
    'Hier, un joueur m\'a dit qu\'il était fatigué. Fatigué ! Il était remplaçant !',
    'Je veux des champions ! Pas des touristes ! Ton pays, et pourquoi toi !'
  ],
  // Petits messages sans pays : « salut », « mdr »… Dédé répond de temps en temps
  salut: [
    '{p}, bienvenue dans la team ! Écris ton pays et convaincs-moi !',
    '{p} ! Ça va ? Ton pays, ta raison, et je décide.',
    '{p}, tu viens pour jouer ou pour regarder ? Écris ton pays !'
  ],
  rire: [
    'Ça te fait rire, {p} ? Attends de passer devant moi.',
    '{p} rigole… Moi, je rigole jamais pendant le travail.'
  ],
  merciFollowSansPays: [
    'Merci {p} pour le follow ! Écris ton pays en commentaire pour rejoindre la sélection !',
    '{p} nous suit, merci ! Écris ton pays et viens tenter ta chance !'
  ],
  merciFollow: [
    'Merci {p} pour le follow, t\'es dans le groupe élargi !',
    '{p} nous suit, respect !'
  ],

  // Réponses selon les mots écrits par le spectateur.
  // oui = phrases si sélectionné, non = phrases si recalé. b = bonus (+) ou malus (-) de chance.
  themes: [
    { mots: 'coach|dede|moustache|selectionneur', b: 0.1,
      oui: ['Tu me flattes ? … Bon, ça passe. Sélectionné !', 'Ma moustache a rougi. Sélectionné, {p} !'],
      non: ['Tu crois que me lécher les bottes, ça marche ? … Un peu. Mais non. Recalé !', 'Ma moustache, elle se laisse pas acheter. Recalé !'] },
    { mots: 'je sais pas|jsp|aucune idee|pour rien|comme ca|pourquoi pas|pk pas|parce que voila|jsais pas', b: -0.3,
      oui: ['Pas de raison, mais t\'as une bonne tête. Allez, validé !'],
      non: ['Tu sais pas pourquoi ? Moi je sais : recalé !', 'Pourquoi pas ? Parce que c\'est moi qui décide ! Recalé !', 'Tu viens à une sélection sans savoir pourquoi ? C\'est chaud. Recalé !'] },
    { mots: 'meilleur|meilleure|le plus fort|la plus forte|goat|legende|crack|phenomene|le best|imbattable|personne me bat|le roi|la reine|numero 1|n 1', b: -0.1,
      oui: ['Le meilleur ? Prouve-le. Sélectionné, et je te surveille.'],
      non: ['Le meilleur ? Le meilleur à quoi, au canapé ? Recalé !', 'Tu te prends pour une légende ? Moi je te prends pour un remplaçant. Recalé !', 'Imbattable ? Ma grand-mère t\'a mis une masterclass ce matin. Recalé !'] },
    { mots: 'mere|maman|daronne|grand mere|mamie|pere|papa|daron|famille|frere|soeur|cousin|cousine|tante|tata|oncle|tonton',
      oui: ['La famille, c\'est sacré. Sélectionné, {p} ! Passe le bonjour à ta daronne.', 'Si ta mère y croit, moi aussi. Sélectionné !'],
      non: ['Ta daronne dit que t\'es le meilleur ? Toutes les daronnes disent ça. Recalé !', 'J\'ai appelé ta famille. Ils m\'ont dit de te recaler. C\'est mort, {p}.', 'Ton grand frère joue mieux que toi, c\'est lui que je veux. Recalé !'] },
    { mots: 'manger|bouffe|faim|cuisine|cuisiner|repas|pizza|kebab|tacos|burger|gateau|gateaux|poulet|frites|grec|mcdo|sandwich|bonbons|chocolat',
      oui: ['Tu parles de grailler ? Je valide. Sélectionné, et ramène-moi une assiette !', 'Quelqu\'un qui pense au buffet ? Sélectionné, t\'es responsable du goûter !'],
      non: ['Ici on vient pour jouer, pas pour le buffet. Recalé !', 'Tu viens manger ou jouer ? Recalé, la cantine c\'est à côté.', 'Tu me parles de bouffe pendant ma sélection ?! Recalé, et maintenant j\'ai faim !'] },
    { mots: 'amour|mariage|marier|cheri|cherie|copine|copain|crush|fiance|fiancee|epouser|ma femme|mon mari',
      oui: ['L\'amour, ça donne des ailes. Validé, {p} !'],
      non: ['Concentre-toi sur le ballon, pas sur ton crush. Recalé !', 'Ton crush regarde le live ? Alors recalé, ça va le faire rire.', 'L\'amour rend aveugle. Moi je veux des joueurs qui voient le ballon. Recalé !'] },
    { mots: 'gardien|gardienne|goal|cages|arret|arrets|parade|parades|plonger|plongeon',
      oui: ['Un gardien ? En vrai, il m\'en faut un, le mien a peur du ballon. Sélectionné !'],
      non: ['Gardien ? Ta candidature a déjà pris trois buts. Recalé !', 'Tu plonges bien ? Plonge vers la sortie. Recalé !'] },
    { mots: 'defenseur|defense|defendre|arriere|mur|tacle|tacles|tacler|central|lateral',
      oui: ['Un mur en défense ? C\'est carré. Sélectionné, mais tacle pas le coach !'],
      non: ['Un mur ? Un mur en carton, oui. Recalé !', 'Tacler ? Tu vas tacler qui, le buffet ? Recalé !'] },
    { mots: 'attaquant|attaque|buteur|but|buts|marquer|marque|frappe|tir|lucarne|lucarnes|penalty|penaltys|penalties|retourne|retournes|ciseau|coup franc|coups francs|triple|hat trick',
      oui: ['Un buteur ! Sélectionné. Et si tu rates, tu ramasses les ballons.', 'Des lucarnes ? Montre-moi ça. Sélectionné !'],
      non: ['Des buts ? Le seul truc que t\'as cadré, c\'est ton message. Recalé !', 'Tes lucarnes, je les ai vues : dans le parking. Recalé !', 'Penalty les yeux fermés ? Rouvre-les, c\'est recalé.'] },
    { mots: 'dribble|dribbles|dribbler|petit pont|petits ponts|crochet|feinte|feintes|roulette|jongle|jongles|jongler|technique|passe|passes|foot|football|ballon|match|stade',
      oui: ['Un vrai footeux ! Sélectionné, montre-moi ça à l\'entraînement.', 'Des petits ponts ? Fais-en un à l\'arbitre et t\'es capitaine. Sélectionné !'],
      non: ['Tout le monde dit ça. Recalé, prouve-le sur le terrain !', 'Ton dribble, il marche aussi en dehors de la console ? Recalé !', 'Le meilleur du quartier ? Ton quartier, c\'est trois personnes. Recalé !'] },
    { mots: 'rapide|vite|vitesse|sprint|sprinter|courir|cours|fusee|eclair|guepard|endurance|cardio|bus|autobus',
      oui: ['Rapide ? Parfait, tu m\'apporteras mon café. Sélectionné !'],
      non: ['Rapide ? Le seul sprint que t\'as fait, c\'est vers le frigo. Recalé !', 'Plus vite que le bus ? Le bus a un moteur, toi t\'as des excuses. Recalé !', 'Tu cours aussi vite que ma grand-mère en tongs. Recalé !', 'Recalé ! Tu cours comment, toi ? En marche arrière ?'] },
    { mots: 'vacances|plage|soleil|bronzer|piscine|voyage|dormir|sommeil|dodo|sieste|lit|flemme|banc|canape|fatigue|fatiguee', b: -0.2,
      oui: ['Au moins t\'es honnête. Sélectionné… remplaçant du remplaçant.'],
      non: ['Tu veux bronzer pendant que je bosse ? Recalé !', 'Dormir ? Chez moi, on dort après la victoire. Recalé.', 'La flemme ? Moi aussi, j\'ai la flemme de te sélectionner. Recalé !'] },
    { mots: 'travail|boulot|taf|travailler|bosser|sport|muscle|muscles|muscu|salle|entrainement|entrainer|pompes|abdos',
      oui: ['Quelqu\'un qui veut bosser ? Sélectionné tout de suite !', 'Des abdos ? Super, tu porteras les sacs de ballons. Sélectionné !'],
      non: ['Tu fais de la muscu ? Moi aussi : je soulève ma tasse de café. Recalé !', 'Bosseur ? Ton message dit plutôt sieste. Recalé.'] },
    { mots: 'argent|riche|millionnaire|business|thune|crypto|bitcoin|euros|dollars|salaire|payer|paye', b: -0.25,
      oui: ['Tu payes ta tournée ? … Sélectionné. Et c\'est pas de la corruption.'],
      non: ['Tu viens pour l\'argent ? Recalé, ici on joue pour le maillot !', 'Le salaire, c\'est en bonbons. Toujours partant ? Non ? Recalé !'] },
    { mots: 'fifa|ea fc|console|manette|ps4|ps5|xbox|switch|jeu video|jeux video|pro clubs|ultimate team|gamer|en ligne', b: -0.15,
      oui: ['Champion sur console ? Sélectionné… pour l\'équipe e-sport.'],
      non: ['Sur la console t\'es un crack, sur le terrain t\'es un plot. Recalé !', 'La manette, ça compte pas comme entraînement. Recalé !', 'Même à la console, je te prends pas ! Recalé !', 'Ici on joue avec des jambes, pas avec des pouces ! Recalé !'] },
    { mots: 'basket|handball|hand|tennis|rugby|natation|nager|boxe|judo|karate|mma|petanque|ping pong|volley|velo|athletisme',
      oui: ['Un sportif complet ! Sélectionné, mais ici on touche pas le ballon avec les mains.'],
      non: ['C\'est une sélection de foot, pas les Jeux olympiques ! Recalé !', 'Tu t\'es trompé de stade, {p}. Recalé !'] },
    { mots: 'ecole|etudes|etudier|bac|diplome|universite|fac|examen|brevet|devoirs|college|lycee|prof|controle',
      oui: ['Un cerveau dans l\'équipe ? Sélectionné, on en manque.'],
      non: ['Va réviser au lieu de jouer. Recalé, et je préviens ta mère !', 'T\'as un contrôle demain et t\'es en live ?! Recalé, file réviser !'] },
    { mots: 'danser|danse|chanter|chanson|musique|fete|ambiance|celebration|celebrer|chorégraphie|choregraphie',
      oui: ['Il nous faut quelqu\'un pour l\'ambiance au vestiaire. Sélectionné !'],
      non: ['Ici on danse après les buts. Et toi, t\'as jamais marqué. Recalé !'] },
    { mots: 'abonnes|followers|tiktok|influenceur|influenceuse|star|celebre|connu|connue|viral|buzz|abonne',
      oui: ['Une star ? Sélectionné. Mais tu signes des autographes après l\'entraînement.'],
      non: ['Tes abonnés vont pas jouer à ta place. Recalé !', 'Connu ? Moi je te connais pas. Recalé !'] },
    { mots: 'promets|promis|jure|je te jure|sur ma vie|mouiller le maillot|transpirer|tout donner|donner tout|coeur|courage', b: 0.1,
      oui: ['Mouiller le maillot ? C\'est ce que je veux entendre. Sélectionné !', 'Une promesse ? Je la note dans mon carnet. Sélectionné !'],
      non: ['Tu jures ? Tout le monde jure, personne court. Recalé !'] },
    { mots: 'mon chien|mon chat|mon lapin|mon hamster|mon poisson|mon cheval',
      oui: ['Ton animal t\'a coaché ? Il a l\'air bon. Sélectionné !'],
      non: ['Ton animal joue mieux que toi, c\'est lui que je sélectionne. Recalé !'] },
    { mots: 'ans',
      oui: ['L\'âge, c\'est dans la tête. Et un peu dans les genoux. Sélectionné !'],
      non: ['À ton âge, je portais déjà le brassard. Recalé !'] },
    // ---- Répartie « d'aujourd'hui » (ajout du 23/12) : Dédé répond à ce que la personne écrit. Taquineries, jamais d'insulte, jamais sur l'origine, la religion ou le physique. ----
    { mots: 'flemme|fatigue|fatigue|dormir|dodo|sieste|reveil|crevé|creve',
      oui: ["T'as la flemme mais t'es venu ? Ça, c'est du caractère. Sélectionné !", "Fatigué, mais présent. Je respecte. Allez, entre !"],
      non: ["La flemme ? Moi aussi j'ai la flemme de te sélectionner. Recalé !", "Retourne dormir, t'es en PLS. Recalé !"] },
    { mots: 'hess|hesse|galere|galerer|misere|fauche|degoute|degoutee|pas de chance',
      oui: ["La hess, je connais. On va la transformer en victoire. Sélectionné !", "Dans la galère, on se serre les coudes. Allez, entre !"],
      non: ["La hess, c'est pas une compétence. Recalé !", "Tu me racontes ta vie en pleine sélection ? Respect, mais recalé !"] },
    { mots: 'tenue|fit|style|swag|drip|sape|chaussures|baskets|crampons',
      oui: ["La tenue est propre, ça passe. Sélectionné !", "Un bon style, ça se voit même sans ballon. Entre !"],
      non: ["Avec cette tenue, même le vestiaire te refuse. Recalé !", "Beau fit, mais le foot, c'est pas un défilé. Recalé !"] },
    { mots: 'chaud|chaude|ouf|assure|facile|easy|ez|trop fort|trop forte',
      oui: ["T'es chaud ? Montre-moi ça sur le terrain. Sélectionné !", "Facile, tu dis ? J'adore la confiance. Sélectionné, mais ne me déçois pas !"],
      non: ["Chaud ? T'es chaud comme une glace au congélo. Recalé !", "Facile ? Alors prouve-le. Pas aujourd'hui. Recalé !"] },
    { mots: 'defi|defier|parie|pari|1v1|un contre un|affronter|battre',
      oui: ["Un défi ? J'adore. Sélectionné, et on règle ça en mi-temps !", "Tu me défies ? Fais gaffe, j'ai du caractère. Allez, entre !"],
      non: ["Tu me défies ? Dans tes rêves. Recalé !", "Un contre un contre moi ? Même mes plots refusent. Recalé !"] },
    { mots: 'quartier|marseille|paris|lyon|lille|bruxelles|casablanca|alger|tunis|dakar|bordeaux|toulouse|nantes',
      oui: ["Ta ville, je la connais, elle sait jouer. Sélectionné !", "Ça vient d'un bon coin, ça. Entre !"],
      non: ["Ta ville aime le foot, mais toi ? Recalé !", "Faut pas se cacher derrière son quartier. Recalé !"] },
    { mots: 'crush|copine|copain|mon ex|ma meuf|mon mec',
      oui: ["Tu joues pour impressionner ton crush ? Ça marche. Sélectionné !", "L'amour donne des ailes. Sélectionné, mais pas de bêtises !"],
      non: ["Ton crush t'a laissé sur vu, moi je te laisse sur recalé !", "Les histoires de cœur, c'est pas ici. Recalé !"] },
    { mots: 'milieu|ailier|capitaine|remplacant|remplacante|banc|titulaire|numero 10',
      oui: ["Un milieu qui sait ce qu'il veut ? Rare. Sélectionné !", "Capitaine ? Doucement, d'abord on joue. Mais sélectionné !"],
      non: ["Titulaire ? Le banc t'attend, il est confortable. Recalé !", "Capitaine de quoi, de ta chambre ? Recalé !"] },
    { mots: 'penalty|penalties|tir au but|tirs au but|coup franc|corner|hors jeu|arbitre|var',
      oui: ["Un coup franc, c'est mon moment préféré. Sélectionné !", "Tu connais le hors-jeu ? T'es déjà meilleur que la moitié du monde. Entre !"],
      non: ["Tu vises les tribunes ? Moi je vise la sortie. Recalé !", "Tu veux tirer un penalty ? Commence par viser le ballon. Recalé !"] },
    { mots: 'blague|drole|humour|rigole|mdr|ptdr|lol|rire',
      oui: ["Tu me fais rire, c'est déjà un poste. Sélectionné !", "Un humoriste dans le vestiaire, ça détend tout le monde. Entre !"],
      non: ["C'était drôle... dans ta tête. Recalé !", "J'ai pas ri. Mon arbitre non plus. Recalé !"] },
    { mots: 'je suis nul|je suis nulle|pas doue|pas douee|debutant|debutante|jamais joue|aucun talent',
      oui: ["Tu t'avoues nul ? L'honnêteté, ça se récompense. Sélectionné !", "Débutant, mais courageux. Moi, j'aime ça. Entre !"],
      non: ["Tu le dis toi-même, je vais pas te contredire. Recalé !", "Au moins t'es honnête. Mais recalé !"] },
    { mots: 'coucou|bonjour|salut|hello|bjr|wesh',
      oui: ["Un petit coucou et direct dans la sélection ? Je suis trop gentil. Allez, entre !", "Poli en plus ? Ça se fait rare. Sélectionné !"],
      non: ["Tu viens juste dire bonjour ? Bonjour, et au revoir. Recalé !", "Un coucou, c'est pas une raison. Recalé !"] },
    { mots: 'rap|rappeur|rappeuse|dj|concert|musique|freestyle|instru',
      oui: ["Un freestyle dans le vestiaire ? Ça manquait. Sélectionné !", "Tu mets l'ambiance ? Alors tu mets le maillot. Entre !"],
      non: ["Ton freestyle, garde-le pour la douche. Recalé !", "Pas de micro ici, il est à moi. Recalé !"] }
  ],

  // Répartie : quand quelqu'un répond à Dédé après son verdict (ou l'interpelle).
  // pour = seulement après ce verdict ; libre = marche aussi si on parle au coach sans avoir été jugé.
  // crie = Dédé s'énerve ; sifflet = coup de sifflet avant.
  // Quand c'est calme : petits sketchs entre Dédé (voix enregistrée) et la speakerine du stade, Nina (voix de synthèse : elle lit tout).
  // m = Nina au micro ; d = Dédé, avec son ton (content, normal, fache, crie). {n} = nombre de spectateurs.
  sketchs: [
    [{ m: 'Info du stade : toujours personne dans le tchat. C\'est chaud.' }, { d: "Merci Nina, j'avais pas remarqué ! Tu veux une médaille ?", ton: 'fache' }],
    [{ m: 'Coach, en vrai, tu parles tout seul, là.' }, { d: 'Je parle pas tout seul, je parle aux timides ! Ils sont là, ils lisent, ils se cachent !', ton: 'crie' }],
    [{ m: 'Petit rappel : écris ton pays, et pourquoi tu mérites ta place. C\'est tout.' }, { d: "Voilà ! Même Nina a compris, et c'est un micro !", ton: 'fache' }],
    [{ d: 'Nina, combien de candidatures ?', ton: 'normal' }, { m: 'Zéro, coach.' }, { d: 'Zéro ? Même mon poisson rouge a postulé !', ton: 'crie' }],
    [{ m: 'Coach, calme-toi. Tranquille. Respire.' }, { d: 'Je suis calme ! Je suis très, très calme !', ton: 'crie' }],
    [{ d: 'Nina, mets-nous un peu de musique.', ton: 'normal' }, { m: 'Désolée coach, j\'ai que ma voix, moi.' }, { d: "Alors chante ! Non. Chante pas, s'il te plaît.", ton: 'normal' }],
    [{ m: 'Le coach vient de faire tomber son sifflet.' }, { d: 'Nina ! Arrête de raconter ma vie au micro !', ton: 'crie' }],
    [{ m: 'Le coach cherche des joueurs. Même des éclatés, il prend.' }, { d: "Pas des mauvais ! Bon. D'accord, des mauvais. Mais motivés !", ton: 'fache' }],
    [{ d: "Nina, tu crois qu'ils m'aiment ?", ton: 'normal' }, { m: 'Ils ont trop peur de toi, coach.' }, { d: "Parfait. C'est le but.", ton: 'content' }],
    [{ m: 'Point météo : il caille dans ce tchat.' }, { d: 'Écrivez, ça réchauffe ! Un pays, une raison, et il fait trente degrés !', ton: 'fache' }],
    [{ d: 'Nina, dis-leur que je suis gentil.', ton: 'normal' }, { m: 'Le coach est gentil.' }, { d: 'Elle ment très bien, hein ? Écrivez quand même !', ton: 'content' }],
    [{ m: 'On me dit que le coach a graillé tous les donuts du vestiaire.' }, { d: "C'est faux ! J'en ai mangé six. Bon, sept.", ton: 'crie' }],
    [{ m: 'Y en a un qui regarde le live depuis son lit. Je le sais.' }, { d: 'Je te vois sous ta couette ! Sors une main et écris ton pays !', ton: 'crie' }],
    [{ d: 'Nina, fais une annonce qui fait peur.', ton: 'normal' }, { m: 'Alerte : le coach s\'ennuie. Ça va mal finir.' }, { d: 'Voilà. Maintenant, tremblez. Et écrivez.', ton: 'fache' }],
    [{ m: 'Le coach demande du respect. Merci, la team.' }, { d: 'Beaucoup de respect ! Et des commentaires !', ton: 'crie' }],
    [{ d: "Nina, c'est quoi le score ?", ton: 'normal' }, { m: 'Zéro à zéro, coach. Comme le tchat.' }, { d: 'Elle se moque de moi en direct ! Tu es virée !', ton: 'crie' }, { m: 'Coach, je suis un micro. Redescends.' }, { d: 'Alors tu es débranchée !', ton: 'crie' }],
    // Dédé drague Nina (elle le recale à chaque fois)
    [{ d: 'Nina, tu fais quoi après le live ?', ton: 'normal' }, { m: "Je m'éteins, coach." }, { d: 'Ah. Moi, je regarde un match. Tout seul. Comme d\'habitude.', ton: 'normal' }],
    [{ d: "Nina, ta voix, c'est la plus belle du stade.", ton: 'content' }, { m: 'Je suis la seule voix du stade, coach.' }, { d: 'Raison de plus !', ton: 'content' }],
    [{ m: "Le coach s'est recoiffé la moustache pour moi." }, { d: "Nina ! C'était un secret entre nous !", ton: 'crie' }],
    [{ d: 'Nina, si tu étais un pays, tu serais sélectionnée direct.', ton: 'content' }, { m: 'Je suis un haut-parleur, coach.' }, { d: "Personne n'est parfait.", ton: 'normal' }],
    [{ d: 'Nina, un dîner, toi et moi, après le match ?', ton: 'content' }, { m: 'Je mange pas, coach.' }, { d: 'Parfait, ça me coûtera moins cher !', ton: 'content' }],
    [{ m: 'Le coach m\'a écrit un poème. C\'est trop gênant.' }, { d: 'Nina ! Ça devait rester dans le vestiaire !', ton: 'crie' }],
    [{ d: "Nina, tu me trouves comment, aujourd'hui ?", ton: 'normal' }, { m: 'Énervé, coach. Comme hier.' }, { d: 'Énervé, mais beau gosse !', ton: 'content' }],
    // Ils se chambrent
    [{ m: 'Question du tchat : le coach, il a déjà touché un ballon, en vrai ?' }, { d: "Évidemment ! Une fois. J'étais remplaçant.", ton: 'fache' }],
    [{ d: 'Nina, tu parles comme un GPS.', ton: 'fache' }, { m: 'Et toi, coach, tu cries comme une alarme de voiture.' }, { d: 'Elle a répondu ! Elle a osé !', ton: 'crie' }],
    [{ m: 'Stat du jour : le coach a crié quarante-sept fois. Record.' }, { d: 'Quarante-huit ! Tu as raté celle-là !', ton: 'crie' }],
    [{ d: 'Nina, dis un truc drôle.', ton: 'normal' }, { m: 'Ta moustache, coach.' }, { d: 'Pas la moustache ! On touche pas à la moustache !', ton: 'crie' }],
    [{ m: 'Le coach se prend pour le boss des sélectionneurs. On le laisse rêver.' }, { d: "J'ai jamais dit ça ! Je le pense très fort, c'est différent.", ton: 'fache' }],
    [{ d: 'Nina, tu es virée.', ton: 'fache' }, { m: "Encore ? C'est la troisième fois aujourd'hui." }, { d: "Et tu reviens toujours ! C'est ça qui m'énerve !", ton: 'crie' }],
    [{ m: 'Le coach a perdu ses lunettes.' }, { d: 'Je porte pas de lunettes ! Attends. Elles sont où, mes lunettes ?', ton: 'fache' }]
  ],
  // Des gens regardent mais personne n'écrit : Nina compte, Dédé clashe ceux qui passent
  passantsMicro: ["Il y a {n} dans le stade, et zéro commentaire !", 'Coach, {n} nous matent sans rien dire.', '{n} dans les tribunes, et personne écrit. Sérieux ?'],
  passants: [
    'Je te vois ! Tu passes, tu rentres pas, tu dis même pas bonjour. Ok. Ça marche !',
    'Eh toi, là, qui regardes sans rien dire ! Oui, toi ! Écris ton pays !',
    'Tu regardes et tu écris rien ? C\'est un match ici, pas un musée !',
    'Toi qui passes sans commenter, je note ta tête. Un sélectionneur, ça oublie rien !',
    "Tu scrolles, tu t'arrêtes, tu repars ? Reviens ici tout de suite !",
    'Tu me regardes comme à la télé ! Ici, on participe ! Un pays, une raison !',
    'T\'es là, je t\'entends respirer ! Écris !'
  ],
  // Dédé tout seul : il se fait rire, il blague
  solo: [
    'Allô le tchat ? T\'es où ? Je te vois pas, mais je te sens !',
    "Hier, j'ai fait une sélection. J'ai recalé mon reflet. Il avait pas de raison.",
    "Mon sifflet, c'est mon meilleur ami. Lui au moins, il me répond.",
    "Si personne n'écrit dans trente secondes, je sélectionne la plante verte !",
    'Mon équipe est tellement vide que le ballon joue tout seul !',
    "Je m'entraîne. Sélectionné ! Recalé ! Sélectionné ! Ça fait du bien, même dans le vide.",
    'En vrai, je suis le meilleur coach de TikTok. Personne peut dire le contraire.'
  ],
  // Quiz drapeau : Nina annonce (pays, lettre, nom du gagnant), Dédé réagit avec des phrases fixes (toutes avec sa voix)
  quizDebut: [
    'Celui-là, il est facile. Si tu trouves pas, je te recale !',
    'Allez, les cerveaux ! Montre-moi que t\'as pas séché la géographie !',
    "Tu crois qu'ils vont vraiment trouver, Nina ? Moi, j'y crois pas.",
    "Un drapeau, un pays. Ça va, c'est pas sorcier !",
    'Regarde bien ce drapeau. Moi, je sais. Mais je dis rien.',
    'Le premier qui trouve, je l\'aime. Les autres, je les surveille.'
  ],
  // Pendant que les gens cherchent (m = Nina, d = Dédé)
  quizPendant: [
    [{ m: 'Toujours personne. C\'est chaud.' }, { d: "C'est trop facile ! Ceux qui trouvent pas, franchement, retournez à l'école !", ton: 'crie' }],
    [{ d: 'Nina, tu le sais, toi ?', ton: 'normal' }, { m: 'Coach, je suis un micro. Redescends.' }, { d: 'Même le micro hésite moins que toi !', ton: 'fache' }],
    [{ d: 'Je te laisse encore un peu. Mais je souffle fort, hein !', ton: 'fache' }],
    [{ d: 'Tu réfléchis ou tu dors ? Écris un pays, n\'importe lequel !', ton: 'crie' }],
    [{ m: 'Ça avance pas, coach.' }, { d: "Comme mes joueurs à l'entraînement. Allez, trouvez !", ton: 'fache' }],
    [{ d: 'Je vois des gens qui cherchent sur Google ! Je te vois !', ton: 'crie' }]
  ],
  // Bonne réponse au quiz, mais il n'est pas encore sélectionné : pas de points
  quizPasEquipe: [
    "Bonne réponse ! Mais t'es même pas dans l'équipe ! Écris ton pays et pourquoi tu mérites ta place !",
    "Bien vu, mais d'abord ta candidature ! Ton pays, et pourquoi tu mérites ta place !"
  ],
  quizIndice: [
    "Avec l'indice, même mon poisson rouge trouve ! Allez !",
    'Bon, je t\'aide. Mais c\'est la dernière fois !',
    'L\'indice, c\'est cadeau. Si tu trouves pas maintenant, je pleure.'
  ],
  quizNon: [
    'Non ! Regarde mieux ce drapeau !',
    'Raté ! Qui dit mieux ?',
    "Mais non ! T'as regardé avec les yeux fermés ?",
    'Pas du tout ! Cherchez encore !'
  ],
  quizBravo: [
    'Bravo ! Un cerveau dans ce live, enfin !',
    'Trouvé ! Toi, tu as révisé. Respect.',
    'Bien joué ! Tu sais lire un drapeau, toi !',
    'Ah ! Enfin quelqu\'un qui écoutait en cours de géo !'
  ],
  quizPersonne: [
    'Personne ? Franchement. Je suis déçu. Très déçu.',
    'Zéro ! Tout le monde est recalé en géographie !',
    "Même avec l'indice ! J'ai mal à ma moustache.",
    'Bon. Écris ton pays en attendant le prochain quiz. Ça, tu sais faire.'
  ],
  // Mots magiques : n'importe qui écrit le mot, Dédé réagit tout de suite (d = Dédé, voix enregistrée ; m = Nina)
  magie: {
    doudou: { mots: 'allo doudou|alo doudou|allo dudu|doudou', titre: 'Allô doudou !', d: ['Allô ? Doudou ? Je suis en plein match, rappelle-moi plus tard !', 'Allô doudou ? Non, je danse pas ! Bon, vas-y, juste un peu.'], m: ['Le coach dit qu\'il danse pas. Il est en train de danser.', 'Alerte : le coach a reçu un appel de doudou. C\'est la dinguerie.'] },
    penalty: { mots: 'penalty|penalti|peno|pénalty|tir au but', titre: 'Penalty !', d: ['Je frappe… poteau ! C\'est le vent, je te jure !', 'Penalty ! Et… dans les tribunes. Personne a rien vu, ok ?', 'But ! Ah non, c\'était le filet d\'à côté. La honte.'], crie: true },
    carton: { mots: 'carton|carton rouge|carton jaune', titre: 'Carton rouge !', d: ['Carton rouge pour tout le tchat ! Oui, toi aussi !', 'Carton rouge ! Je sais pas pourquoi, mais c\'est mérité !'], crie: true },
    var: { mots: 'var|la var|arbitrage video', titre: 'VAR en cours…', d: ['VAR ! Nina, envoie les images, vite !'], m: ['Décision de la VAR : but refusé. Le ballon était trop rond, dommage.', 'Décision de la VAR : penalty pour le coach. Personne comprend, mais ok.', 'Décision de la VAR : carton jaune pour la moustache du coach. Elle abuse.', 'Décision de la VAR : la caméra a buggé. On saura jamais, tant pis.', 'Décision de la VAR : but valable. Le gardien était parti au grec.', 'Décision de la VAR : hors-jeu de trois kilomètres. C\'est chaud.'] },
    ola: { mots: 'ola|olé|ole|olaa|holà', titre: 'Ola !', m: ['Ola dans les tribunes ! Tout le monde debout, ça vibre !', 'Grosse ola ! Même le coach s\'est levé, c\'est dire.'] },
    danse: { mots: 'danse|danser|dance|danse dede|bouge', titre: 'Danse du vestiaire !', m: ['Le coach danse. C\'est gênant, mais on valide.', 'Alerte gênance : le coach danse en direct.'] },
    josiane: { mots: 'nina|josiane|josi|la speakerine', titre: 'Nina !', m: ['Oui ? Je commente, là. Laisse-moi tranquille.', 'Nina te fait un gros coucou. Le coach, un peu moins.', 'On m\'appelle ? Je suis là, tranquille.'] },
    foot: { mots: 'le football a change|le foot a change|football a change|foot a change', titre: 'Le football a changé…', d: ['Le football a changé… De mon temps, on jouait avec une canette !', 'Le football a changé. Avant, les joueurs avaient des moustaches, eux !'] },
    sifflet: { mots: 'siffle|sifflet|coup de sifflet', titre: 'Coup de sifflet !', d: ['Qui a sifflé, là ? Ici, c\'est moi qui siffle !'], crie: true },
    genant: { mots: 'genant|genante|cringe|malaisant|malaisante|t es genant|c est genant', titre: 'Gênant ?', m: ['Gênant, mais tu es toujours là. Coïncidence ?', 'On nous dit que c\'est gênant. Le coach a noté ton nom.', 'Gênant ? Le coach préfère dire : en avance sur son temps.', 'Le coach est gênant, c\'est officiel. Mais il reste le coach.'] },
    but: { mots: 'but|goal|gooool|goooal|buuut|buuuut', titre: 'BUUUT !', m: ['Quel but ! Dans la lucarne, c\'est une dinguerie !', 'But de ouf ! Le stade est en feu !'] }
  },
  // Tirs au but (tout le monde en même temps)
  tirs: {
    debut: ['Tirs au but ! Je suis dans les cages, personne passe, c\'est mort !'],
    rate: ['J\'ai plongé du mauvais côté… C\'est chaud. On recommence !'],
    arret: ['Arrêt de ouf ! Le mur, c\'est moi !']
  },
  repartie: [
    { mots: 'nul|nulle|naze|guignol|clown|bouffon|boloss|idiot|debile|abruti|con|conne|tg|ta gueule|ferme la|degage|vieux|papy|chauve|incompetent|nullos|honte', libre: true, crie: true, sifflet: true,
      t: ['Nul ? J\'ai entraîné des plots plus vifs que toi. Recalé, deux fois !', 'Vieux, mais sélectionneur. Toi, jeune, mais recalé.', 'Clown ? Le seul cirque ici, c\'est ta candidature !', 'Tu me clashes ? Moi j\'ai un sifflet. Et je m\'en sers !', 'C\'est moi qui ai le micro, {p}. Toi t\'as un clavier.', 'Un mot de plus et je te mets gardien des toilettes !', 'Continue de parler, ça me fait de l\'ambiance.'] },
    { mots: 'pourquoi|pk|pq|pourquoi moi|why', pour: 'refoule',
      t: ['Pourquoi ? Parce que ma moustache a voté contre. Point final.', 'Pourquoi ? Parce que j\'ai dit. Prochaine question.', 'J\'ai revu la VAR, {p}. C\'est toujours non.'] },
    { mots: 'injuste|pas juste|abuse|abuses|arnaque|triche|tricheur|truque|vol|voleur|scandale|rembourse|remboursez|corrompu|pas normal', pour: 'refoule', crie: true, sifflet: true,
      t: ['Tu contestes ? Carton jaune pour réclamation !', 'Les réclamations, c\'est au bureau des pleurs. Il est fermé !', 'Une réclamation de plus et t\'es recalé pour la saison prochaine aussi !', 'Injuste ? La vie est injuste, {p}. Le foot aussi !'] },
    { mots: 'stp|svp|s il te plait|s il vous plait|steuplait|please|pitie|je t en supplie|allez dede|une chance|deuxieme chance|seconde chance', pour: 'refoule',
      t: ['Tu supplies ? Ça me touche. Mais non.', 'Pitié ? Ma moustache ne connaît pas ce mot.', 'Une deuxième chance ? Reviens dans une minute, on verra.', 'Supplie encore, j\'adore. Mais c\'est toujours recalé.'] },
    { mots: 'ouin|snif|pleure|pleurer|triste|degoute|degoutee|deg|mskn|miskine|sniff', re: '[😭😢🥲😿💔]', pour: 'refoule',
      t: ['Pleure pas, {p}, ça mouille la pelouse.', 'Les larmes, c\'est pour la finale. Là, c\'est juste recalé.', 'Snif… Je te donne un mouchoir. Mais pas de maillot.'] },
    { mots: 'mdr|ptdr|lol|xd|haha|hahaha|jpp|mort de rire', re: '[😂🤣]', pour: 'refoule',
      t: ['Tu rigoles ? Moi aussi. Mais toi t\'es recalé.', 'Rigole, rigole… le banc de touche t\'attend.'] },
    { mots: 'merci|trop bien|yes|yess|enfin|je savais|let s go|lets go|youpi|trop content|trop contente|vamos|on y va', pour: 'admis', expr: 'content',
      t: ['De rien. Maintenant, cours ! Tour de terrain !', 'Me remercie pas, remercie ta chance.', 'Dis merci avec tes jambes, {p} !', 'Fais pas le fier, t\'es sélectionné sous surveillance.'] },
    { mots: 'merci', pour: 'refoule', expr: 'content',
      t: ['Tu me remercies alors que je t\'ai recalé ? Respect. Mais toujours non.'] },
    { mots: 'je t aime|t es le meilleur|t es le best|le goat|t es un king|le boss|beau gosse|bg|t es beau|legende', libre: true, expr: 'content',
      t: ['Je sais, je sais. Mais ça change rien.', 'Merci, {p}. Ma moustache te salue.', 'Arrête, tu vas me faire rougir devant tout le monde.'] }
  ]
};

// Mots interdits : un message qui en contient est ignoré (jamais affiché ni lu à voix haute).
// Ajoute ou enlève des mots ici (sans accents, en minuscules).
// Gros cadeaux (sans pseudo, pour la voix enregistrée) : waouh (199+), choc (1000+), folie (5000+), puis joie
window.REPLIQUES.waouh = [
  'Waouh ! Ça, c\'est un vrai de vrai !',
  'Oh oh oh ! Doucement, tu vas me faire pleurer !',
  'Ah ouais ?! Là, tu régales ! Tu régales de ouf !',
  'Attends… C\'est pour moi, ça ? Merci champion !',
  'Ça, c\'est la classe ! Gros respect !'
];
window.REPLIQUES.choc = [
  'Quoi ?! Non… non non non ! C\'est pas possible !',
  'Attends, attends, attends… T\'as fait quoi, là ?!',
  'Arrêtez tout ! Arrêtez le match ! Vous avez vu ça ?!',
  'Ma moustache ! Ma moustache vient de s\'envoler !',
  'Je… je… J\'ai plus de mots ! J\'ai plus de mots !',
  'C\'est une dinguerie ! Une dinguerie totale !'
];
window.REPLIQUES.folie = [
  'Je fais un malaise… Je fais un malaise ! Appelle le médecin du club !',
  'Tu viens d\'acheter le club, le stade, et mon sifflet avec !',
  'Non… C\'est pas réel. Pince-moi. Pince-moi fort !',
  'On arrête tout ! On fait une statue à ton nom devant le stade !',
  'Je tombe ! Je tombe ! C\'est trop pour mon cœur !'
];
window.REPLIQUES.joie = [
  'Toi, tu es mon joueur préféré. Pour toujours !',
  'Je pleure ! Je pleure de joie ! Quelqu\'un a un mouchoir ?',
  'Le stade va porter ton nom ! Allez, tout le monde chante !',
  'Je danse ! Même avec mes genoux, je danse !',
  'C\'est un transfert historique ! Historique !',
  'Tout le monde debout ! On applaudit le président !',
  'Ma femme va jamais me croire ! Merci, merci, merci !'
];
// Réaction de Dédé à chaque cadeau, selon son nom (noms anglais de TikTok et noms français).
// emoji : ce qui apparaît au-dessus de Dédé ; mange : il le mange (« MIAM ! »). L'ordre compte : le premier qui correspond gagne.
// Dédé dit le prénom, puis merci, puis sa phrase sur le cadeau
window.REPLIQUES.merciNom = ['Merci beaucoup !', 'Oh, merci !', 'Merci, merci !', 'Merci, ça me touche !'];
window.REPLIQUES.cadeaux = [
  { fr: "l'univers", mots: 'universe|univers', emoji: '🪐', t: ['L\'univers entier ?! Plus rien ne sera jamais pareil !'] },
  { fr: "un lion", mots: 'lion', emoji: '🦁', t: ['Un lion ?! Le roi de la savane signe dans mon équipe !'] },
  { fr: "une galaxie", mots: 'galaxy|galaxie', emoji: '🌌', t: ['Une galaxie ?! Le coach part dans l\'espace !'] },
  { fr: "des feux d'artifice", mots: 'fireworks|feux d artifice|feu d artifice', emoji: '🎆', t: ['Des feux d\'artifice ! Comme une finale de Coupe du monde !'] },
  { fr: "une baleine", mots: 'whale|baleine', emoji: '🐋', t: ['Une baleine ?! Même elle veut jouer gardien !'] },
  { fr: "un jet privé", mots: 'private jet|jet prive|jet|plane|avion', emoji: '✈️', t: ['Un jet privé ! L\'équipe voyage en première classe !'] },
  { fr: "une fusée", mots: 'rocket|fusee', emoji: '🚀', t: ['Une fusée ! Direction la Coupe du monde !'] },
  { fr: "une voiture de sport", mots: 'sports car|car|voiture', emoji: '🏎️', t: ['Une voiture de sport ! C\'est toi qui conduis le bus de l\'équipe !'] },
  { fr: "une moto", mots: 'motorcycle|moto', emoji: '🏍️', t: ['Une moto ! Le coach arrive à l\'entraînement en roue arrière !'] },
  { fr: "un château", mots: 'castle|chateau', emoji: '🏰', t: ['Un château ! Voilà notre nouveau centre d\'entraînement !'] },
  { fr: "un train", mots: 'train', emoji: '🚂', t: ['Un train ! Tout le monde monte, on part en tournée !'] },
  { fr: "un pistolet à billets", mots: 'money gun|pistolet|billets|money', emoji: '💸', t: ['Il pleut des billets ! Le club est riche !'] },
  { fr: "une couronne", mots: 'crown|couronne', emoji: '👑', t: ['Une couronne ! Le roi du live, c\'est toi !'] },
  { fr: "un petit chien", mots: 'corgi|dog|chien', emoji: '🐶', t: ['Un petit chien ! On l\'engage comme mascotte !'] },
  { fr: "un panda", mots: 'panda|bear|ours', emoji: '🐼', t: ['Un panda ! On le met dans les cages, personne ne passera !'] },
  { fr: "un cygne", mots: 'swan|cygne', emoji: '🦢', t: ['Un cygne ! Ça, c\'est de l\'élégance. Comme mon jeu de jambes.'] },
  { fr: "des lunettes de soleil", mots: 'sunglasses|lunettes', emoji: '🕶️', t: ['Des lunettes de soleil ! Le coach est trop stylé maintenant !'] },
  { fr: "des confettis", mots: 'confetti|confettis', emoji: '🎊', t: ['Des confettis ! C\'est la fête au stade !'] },
  { fr: "chapeau et moustache", mots: 'hat and mustache|chapeau|mustache|moustache', emoji: '🥸', t: ['Une moustache ?! Tu veux me piquer mon style ?', 'Chapeau et moustache ! On dirait mon petit frère !'] },
  { fr: "une casquette", mots: 'cap|casquette', emoji: '🧢', t: ['Une casquette ! Plus belle que la mienne, en plus !'] },
  { fr: "des cœurs avec les mains", mots: 'hand hearts|hand heart|coeurs avec les mains', emoji: '🫶', t: ['Des cœurs avec les mains ! Toute l\'équipe t\'aime !'] },
  { fr: "un gros cœur", mots: 'heart me|love you|i love you|je t aime|love', emoji: '💖', t: ['Moi aussi je t\'aime ! Mais je recale quand même les autres.', 'Oh, c\'est trop mignon ! Le coach a un cœur, finalement.'] },
  { fr: "du parfum", mots: 'perfume|parfum', emoji: '🧴', t: ['Du parfum ? Tu insinues que le coach sent le vestiaire ?!'] },
  { fr: "un ballon", mots: 'football|soccer|ballon', emoji: '⚽', t: ['Un ballon ! Enfin quelqu\'un qui pense au foot !'] },
  { fr: "des haltères", mots: 'weights|weight|halteres|dumbbell', emoji: '🏋️', t: ['Des haltères ! Vingt pompes pour tout le monde !'] },
  { fr: "un donut", mots: 'doughnut|donut|donuts|beignet', emoji: '🍩', mange: true, t: ['Un donut ?! J\'adore les donuts !', 'Mmmh, un donut ! Le carburant officiel du coach !', 'Un donut ! Celui-là, je le partage avec personne.'] },
  { fr: "une glace", mots: 'ice cream|glace|cornet', emoji: '🍦', mange: true, t: ['Une glace ! Parfait, j\'ai chaud à force de recaler !', 'Une glace ! Vanille ou chocolat ? Les deux, je prends les deux !'] },
  { fr: "un gâteau", mots: 'cake|gateau', emoji: '🎂', mange: true, t: ['Un gâteau ?! C\'est mon anniversaire ou quoi ?'] },
  { fr: "une pizza", mots: 'pizza', emoji: '🍕', mange: true, t: ['Une pizza ! Le régime du coach attendra demain.'] },
  { fr: "un café", mots: 'coffee|cafe', emoji: '☕', mange: true, t: ['Un café ! Parfait, le coach commençait à s\'endormir.'] },
  { fr: "une rose", mots: 'rose|rosa|roses', emoji: '🌹', t: ['Une rose ? Pour moi ? Arrête, je vais rougir !', 'Une rose ! Ça sent bon dans le vestiaire, ça !', 'Une rose ! Je la mets dans le vestiaire, à côté de mes trophées.'] },
  { fr: "un petit cœur", mots: 'finger heart|coeur avec les doigts|coeur|heart', emoji: '🫰', t: ['Un petit cœur ! Moi aussi je t\'aime bien. Un peu.', 'Un cœur ? Attention, le coach a le cœur fragile !'] },
  { fr: "un GG", mots: 'gg', emoji: '🤝', t: ['GG ! Bien joué à toi aussi !', 'GG ! Ça, c\'est l\'esprit d\'équipe !'] },
  { fr: "un TikTok", mots: 'tiktok', emoji: '🎵', t: ['Le petit TikTok ! Ça fait toujours plaisir !', 'Un TikTok ! Le coach adore les petites attentions.'] }
];
// Plus de phrases par cadeau, Nina qui commente (m, voix de synthèse) et ce que Dédé porte (porte : tete, yeux, bouche).
// Rien n'est promis contre un cadeau : c'est seulement un merci (règle TikTok LIVE).
window.REPLIQUES.cadeauMicro = ['Gros respect à ce supporter, c\'est un vrai !', 'Le stade valide ce cadeau !', 'Le coach fait genre il est pas ému.', 'C\'est la dinguerie dans les tribunes !'];
(() => {
  const plus = {
    'une rose': { porte: 'bouche', t: ['Une rose ! Merci. Mais ça change rien au verdict, hein !', 'Une rose ? Je la garde entre les dents, comme un artiste !', 'Encore une rose ! Mon vestiaire ressemble à un fleuriste !'], m: ['Le coach rougit, la team. C\'est trop mignon.', 'Une rose pour le coach. Le stade est ému.'] },
    'un petit cœur': { t: ['Un petit cœur ! Arrête, je suis un coach sévère, moi !', 'Un cœur ! Bon. Je souris. Mais juste une seconde.'], m: ['Le coach fait genre il est pas ému.'] },
    'un TikTok': { t: ['Un TikTok ! Petit, mais costaud. Comme mon arrière gauche.', 'Merci pour le TikTok ! Je l\'accroche dans le vestiaire.'], m: ['Merci pour ce cadeau, le stade valide !'] },
    'un GG': { t: ['GG ! Mais le match est pas fini, hein !'] },
    'un donut': { t: ['Un donut ! Nina, tu touches pas, il est à moi !', 'Un donut ! Le régime commence demain. Comme d\'habitude.'], m: ['Le coach a pris trois kilos en direct.', 'Je confirme : il ne partagera pas.'] },
    'une glace': { t: ['Une glace ! Le coach fond. Mais de plaisir.'], m: ['Le coach vient de mettre de la glace sur sa moustache.'] },
    'des lunettes de soleil': { porte: 'yeux', t: ['Des lunettes de soleil ! Maintenant, je recale avec style.', 'Avec ces lunettes, je vois même ceux qui écrivent pas !'], m: ['Le coach se prend pour une star de cinéma.'] },
    'une couronne': { porte: 'tete', t: ['Une couronne ! Appelle-moi Sa Majesté Dédé !', 'Une couronne ! Le roi du terrain, c\'est moi. Merci !'], m: ['Faites place, la team : Sa Majesté Dédé premier.'] },
    'chapeau et moustache': { porte: 'tete', emojiPorte: '🎩', t: ['Deux moustaches dans le même live ? Le stade est trop petit !'], m: ['Deux moustaches, un seul stade.'] },
    'une casquette': { t: ['Une casquette ! Je la mets par-dessus l\'autre. Double style !'] },
    'un gros cœur': { t: ['Un gros cœur ! Le coach est ému. Personne ne regarde ?'] },
    'des cœurs avec les mains': { t: ['Des cœurs avec les mains ! Le coach fond comme une glace.'] },
    'du parfum': { t: ['Du parfum ! Nina, c\'est toi qui leur as dit ?'], m: ['J\'ai rien dit, coach. Promis juré.'] },
    'des confettis': { t: ['Des confettis ! Qui va balayer le terrain ? Pas moi !'] },
    'un petit chien': { t: ['Un petit chien ! Il court plus vite que mon attaquant !'] }
  };
  const C = window.REPLIQUES.cadeaux;
  for (const [fr, p] of Object.entries(plus)) {
    const g = C.find(x => x.fr === fr);
    if (!g) continue;
    g.t.push(...(p.t || [])); if (p.m) g.m = p.m; if (p.porte) g.porte = p.porte; if (p.emojiPorte) g.emojiPorte = p.emojiPorte;
  }
  // Cadeaux qui n'avaient pas leur phrase (placés avant les autres : le premier qui correspond gagne)
  C.unshift(
    { fr: 'du feu', mots: 'fire|feu|flamme', emoji: '🔥', t: ['Le feu ! Le stade s\'enflamme !', 'Du feu ! Attention à ma moustache !'] },
    { fr: 'un haut-parleur', mots: 'speaker|mini speaker|haut parleur|enceinte', emoji: '🔊', t: ['Un haut-parleur ? Nina, voilà ta petite sœur !'], m: ['Enfin quelqu\'un qui me comprend.'] },
    { fr: 'un collier', mots: 'necklace|friendship necklace|collier', emoji: '📿', t: ['Un collier de l\'amitié ! On est potes. Mais le verdict, c\'est toujours moi.'] },
    { fr: 'un micro', mots: 'microphone|micro|mic', emoji: '🎤', t: ['Un micro ! Nina, tu as de la concurrence !'], m: ['Je partage pas mon micro. C\'est mort.'] }
  );
})();
window.MOTS_INTERDITS = [
  'pd', 'pede', 'tapette', 'negre', 'negro', 'nigga', 'nigger', 'bougnoul', 'bougnoule',
  'youpin', 'bicot', 'chinetoque', 'sale arabe', 'sale noir', 'sale juif', 'sale blanc', 'sale musulman',
  'nazi', 'hitler', 'terroriste', 'suicide', 'viol', 'violer', 'sexe', 'porn', 'porno', 'nude', 'nudes', 'bite',
  'chatte', 'couilles', 'branler', 'sucer', 'whore', 'kill', 'tuer', 'mort aux', 'genocide',
  'immigre', 'immigres', 'clandestin', 'sans papiers', 'remigration', 'grand remplacement',
  'snap', 'insta', 'onlyfans'
];
// Gros mots : le message n'est jamais affiché ni lu, mais Dédé recale la personne en la clashant (avec un coup de sifflet).
window.MOTS_GROSSIERS = [
  'pute', 'putain de ta', 'salope', 'encule', 'enculer', 'fdp', 'ntm', 'nique', 'niquer', 'batard', 'connard',
  'connasse', 'conasse', 'fuck', 'bitch', 'ta race', 'tamere', 'ta mere la', 'tmr'
];
// Fin du live : dernier match, au revoir, vestiaire fermé, reprise
window.REPLIQUES.finLive = {
  // Les phrases « soir » et « journée » sont choisies selon l'heure (voir leSoir dans jeu.js)
  dernier: ["Attention ! C'est le dernier match de la soirée ! Tout le monde à fond !", "Dernier match ! C'est maintenant ou jamais pour ton pays !", "Attention ! C'est le dernier match de la journée ! Tout le monde à fond !"],
  merci: ['C\'est fini pour ce soir ! Merci à tous, c\'était incroyable !', "Coup de sifflet final de la soirée ! Merci à tous, quel live !", 'C\'est fini pour aujourd\'hui ! Merci à tous, c\'était incroyable !', "Coup de sifflet final de la journée ! Merci à tous, quel live !"],
  attente: ["Ceux qui n'ont pas eu leur tour, on se retrouve au prochain live !"],
  revoir: ['Abonne-toi pour pas rater le prochain match ! Bonne soirée, et à très vite !', 'Le vestiaire ferme ! Abonne-toi, et à très vite pour le prochain live !', 'Abonne-toi pour pas rater le prochain match ! Bonne journée, et à très vite !'],
  ferme: ["Le vestiaire est fermé ! Reviens au prochain live.", "C'est fini pour ce soir ! Garde ta candidature pour le prochain live.", "C'est fini pour aujourd'hui ! Garde ta candidature pour le prochain live."],
  reprise: ['On reprend ! Écris ton pays et pourquoi tu mérites ta place.']
};
