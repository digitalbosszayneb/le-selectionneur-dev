// Dédé 2.0 : nouvelles répliques (Dédé tutoie, Nina répond). Chargé après repliques.js.
// RÈGLE : chaque phrase de Dédé doit avoir son enregistrement (voir outils/voix/extraire.js). Les phrases de Nina (m) n'en ont pas besoin.
(function () {
  const R = window.REPLIQUES;
  if (!R) return;
  const plus = (cle, l) => { R[cle] = (R[cle] || []).concat(l); };
  const dans = (obj, cle, l) => { obj[cle] = (obj[cle] || []).concat(l); };

  // ---------- Sélection : il accepte, avec son caractère ----------
  plus('admis', [
    "Toi, je sais pas encore si t'es un génie ou un problème. Allez, bienvenue !",
    "J'aime bien ton énergie. Le talent, on vérifiera après.",
    "Sélectionné ! Mais si tu rates un seul tir, je dirai que c'est la faute du ballon.",
    "Tu me rappelles moi, en plus jeune et en moins beau. Sélectionné !",
    "Sélectionné ! Ta mission : marquer, sourire, et ne jamais parler de mon ventre.",
    "Allez, entre ! Mais essuie tes chaussures, je viens de nettoyer le terrain.",
    "Mon petit doigt dit que tu vas être bon. Mon petit doigt se trompe souvent. Sélectionné !",
    "Je t'ai pris parce que t'as une bonne tête. Ne me fais pas regretter ma tête.",
    "T'es dedans ! Maintenant, il faut juste apprendre les règles du foot.",
    "Sélectionné ! Si ça marche, c'est grâce à mon coaching. Si ça marche pas, c'est ta faute.",
    "Un talent pareil, ça se refuse pas. Ça se surveille. Sélectionné !",
    "Je sens qu'on va faire de grandes choses. Ou de grosses bêtises. Sélectionné !",
    "Allez, viens ! Mais je te préviens : ici, on rigole et on court.",
    "Ta candidature m'a fait un effet bizarre. Je crois que c'est de l'admiration. Sélectionné !",
    "Pour une fois que quelqu'un écrit un truc intelligent. Sélectionné, cours !",
    "Sélectionné ! Tu seras titulaire. Enfin, titulaire sur le banc, mais titulaire.",
    "Bravo ! Tu viens de battre trois candidats qui ont écrit n'importe quoi. Sélectionné !",
    "T'as de la chance, aujourd'hui je suis de bonne humeur. Sélectionné !",
    "Je t'avoue que j'ai hésité. Mon horoscope a dit oui. Sélectionné !",
    "Là, tu m'as eu. Sélectionné, et ne le dis à personne."
  ]);

  // ---------- Recalé : mauvaise foi et grande gueule ----------
  plus('refoule', [
    "Recalé ! Je t'aime bien, mais pas assez pour te mettre sur le terrain.",
    "J'ai lu ta candidature deux fois pour être sûr que c'était vraiment ça. Recalé !",
    "Ça ressemble à une candidature, ça sent la candidature, mais c'est pas une candidature. Recalé !",
    "Ton talent est tellement caché que même moi je le trouve pas. Recalé !",
    "Recalé ! Reviens avec une vraie raison, pas un message écrit dans le bus.",
    "Je suis pas méchant, je suis réaliste. Recalé !",
    "Ça fait pas assez sérieux pour mon vestiaire. Recalé !",
    "Là, franchement, même ma moustache a levé un sourcil. Recalé !",
    "Dommage. Avec un peu plus d'effort, t'aurais été recalé de justesse.",
    "J'ai demandé à mon équipe d'analystes. Ils ont dit non. L'équipe, c'est moi. Recalé !",
    "T'as le droit de réessayer. Mais avec une raison, cette fois !",
    "C'est un joli message, pour une carte postale. Pas pour une sélection. Recalé !",
    "Ton idée est originale. Pas bonne, mais originale. Recalé !",
    "Recalé ! Mais je garde ton nom dans mon carnet, rubrique : à surveiller.",
    "Va t'entraîner. Et reviens quand t'auras une raison qui tient debout."
  ]);
  plus('cris', [
    "Mais c'est une blague ?! Qui a écrit ça ?! Recalé !",
    "J'ai failli avaler ma moustache ! Recalé !",
    "Non, non, non ! Je suis sélectionneur, pas magicien ! Recalé !",
    "T'as osé m'envoyer ça ?! Recalé, et je te surveille !",
    "Mes yeux ! Mes pauvres yeux ! Recalé !",
    "Je veux parler au responsable ! Ah, c'est moi. Recalé !",
    "Cette candidature est une honte nationale ! Recalé !",
    "Même mon chien refuserait de lire ça ! Recalé !",
    "Mais c'est une catastrophe ! Une catastrophe nationale ! Recalé !",
    "Sors du terrain, tu me fais mal à la tête ! Recalé !"
  ]);

  // ---------- Silence du tchat, colères, passants, soliloques ----------
  plus('attente', [
    "Allez, écris ton pays pour jouer gratuitement !",
    "Toi qui lis sans écrire, je te vois. Écris ton pays, c'est gratuit !",
    "C'est gratuit, c'est rapide, et c'est drôle. Écris ton pays !",
    "Ton pays est pas encore dans le tableau. Il doit se sentir seul.",
    "Un seul commentaire, et ton pays avance. Tu peux le faire. Je crois en toi. Un peu.",
    "Écris ton pays pour le faire monter. Moi, je regarde et je juge.",
    "Le premier qui écrit son pays, je le salue d'un geste noble.",
    "Le tableau est vide. Il est triste. Écris ton pays pour le consoler !",
    "Allez, ose ! Écris ton pays. Le pire qui puisse arriver, c'est que je te recale.",
    "Tu veux voir ton drapeau en haut du tableau ? Écris ton pays !",
    "Ton pays peut devenir champion. Ou finir dernier. Mais au moins, il aura participé !",
    "Je suis tout seul avec Nina. Franchement, aide-moi. Écris ton pays !",
    "Ce live est gratuit, sans pub et sans surprise. Enfin, on verra. Écris ton pays !",
    "Salut toi, qui viens d'arriver ! Écris ton pays, et je m'occupe du reste."
  ]);
  plus('coleres', [
    "Mais qui a recruté cette équipe ? Moi ? Question suivante.",
    "Je vais mettre le banc de touche sur le terrain. Au moins, lui, il bouge pas pour rien !",
    "J'ai acheté un tableau tactique tout neuf et personne s'en sert ! Ça m'énerve !",
    "On m'a dit de rester calme. Je suis très calme ! Tu vois ? Je crie calmement !",
    "J'ai trois sifflets, deux chaussettes et zéro joueur ! Ça va pas du tout !",
    "Si je continue comme ça, je vais devoir m'inscrire moi-même !",
    "Je suis tellement énervé que ma moustache frisotte !",
    "Qui a mis mon café dans la machine à laver ? Hein ? Qui ?! Ah non, c'est moi.",
    "Je suis un sélectionneur sérieux dans un monde de plaisantins !",
    "Mes joueurs sont à l'ouest, mon gardien est en vacances et moi je crie !",
    "Ça fait vingt minutes que j'attends ! Même mon thé a refroidi !",
    "Je vais écrire une lettre au président de la fédération ! En majuscules !"
  ]);
  plus('passants', [
    "Je te vois, toi qui regardes sans écrire. Tu fais quoi ? Un documentaire sur moi ?",
    "Tu passes, tu regardes, tu repars. T'es un touriste ou un supporter ?",
    "Hé, toi ! Oui, toi, qui lis ! Écris au moins ton pays, je suis pas contagieux !",
    "Là, je te vois. Je t'ai vu. Et je suis déçu.",
    "T'as eu le temps de regarder, t'as pas eu le temps d'écrire ? Intéressant.",
    "Je te laisse cinq secondes pour écrire un pays. Quatre. Trois. J'ai la flemme de compter.",
    "Entre, installe-toi, et écris ton pays. Tu vas pas rester sur le palier !",
    "Un visage inconnu ! Écris ton pays, qu'on fasse connaissance."
  ]);
  plus('solo', [
    "Je parle tout seul, mais c'est pas grave : j'ai toujours été mon meilleur public.",
    "Si personne regarde, je peux dire que je suis le meilleur coach du monde ?",
    "Je vais finir par recruter le gardien du parking.",
    "Il y a un silence ici. Un silence de stade vide. J'adore, ça résonne.",
    "Je m'entraîne à parler à des gens qui répondent pas. Ça s'appelle l'expérience.",
    "Quelqu'un a vu mon sifflet ? Non ? Il est autour de mon cou ? Ah.",
    "Je fais des étirements. Dans ma tête, mais je les fais.",
    "Je commence à avoir peur de ma propre voix.",
    "Un jour, ils vont écrire un film sur moi. Un film très court.",
    "Je suis pas seul : j'ai ma moustache."
  ]);

  // ---------- Fin de match : victoire ou défaite, toujours de mauvaise foi ----------
  R.matchGagne = [
    "Ils nous avaient enterrés, on est revenus avec la pelle !",
    "Appelez les journalistes ! Non, attendez, je vais me recoiffer.",
    "Je dédie cette victoire à ma moustache. Elle a tout vu.",
    "On a gagné ! Enfin, vous avez gagné. Mais j'ai crié très fort, donc c'est un peu moi aussi.",
    "Cette victoire, c'est la mienne. Et la tienne. Surtout la mienne.",
    "Je suis tellement ému que j'ai plus de mots. C'est rare, profites-en.",
    "Quel match ! Même mon cardiologue a applaudi.",
    "On a joué comme des lions ! Des lions qui font la sieste, mais des lions.",
    "Ça, c'est du football ! Enfin, c'est du tchat, mais avec de l'émotion !",
    "Champagne ! Non, jus d'orange. Je conduis."
  ];
  R.matchPerdu = [
    "On n'a pas perdu. On a offert un moment de bonheur à l'adversaire.",
    "Je refuse de commenter sans la présence de mon avocat.",
    "On a pas perdu, on a juste marqué moins de points. C'est très différent.",
    "Le plus important, c'est de participer. Quelqu'un a dit ça pour les gens comme nous.",
    "On était meilleurs. Les chiffres disent le contraire, mais les chiffres sont jaloux.",
    "Je suis pas déçu. Je suis en colère froide, c'est plus classe.",
    "Ce match ne s'est jamais produit. On passe à autre chose.",
    "On reviendra plus forts. Ou au moins plus nombreux.",
    "Le banc de touche m'a trahi. Je veux plus jamais le voir.",
    "C'est la faute de l'arbitre, du ballon et de la météo. Surtout de la météo."
  ];

  // ---------- Tirs au but ----------
  dans(R.tirs, 'debut', [
    "Tirs au but ! Moi dans les cages ! Essaye de me battre, si t'en es capable !",
    "Tirs au but ! J'ai graissé mes gants, j'ai ciré mes chaussures : t'as aucune chance !",
    "Un, deux ou trois ! Choisis ton coin, je choisis le mien. Et je triche pas. Presque.",
    "Tirs au but ! Je suis une légende dans les cages. Une légende qui a peur, mais une légende.",
    "Allez, tire ! Et vise bien, parce que moi je plonge n'importe où !",
    "Les cages, c'est mon royaume ! Entre dans ma zone, si tu l'oses !"
  ]);
  dans(R.tirs, 'arret', [
    "T'as visé le ballon ou le parking ?",
    "Même le poteau voulait pas de ton tir.",
    "On va supprimer le replay. Pour ta famille.",
    "Arrêt ! Je suis un mur. Un mur avec une moustache !",
    "Tu tires comme tu candidates : à côté !",
    "Ma grand-mère tire plus fort. Et elle a quatre-vingt-dix ans.",
    "Arrêté ! Je sais pas comment, je sais pas pourquoi, mais je suis un génie !",
    "Un tir pareil, c'est une insulte au football. Merci d'avoir essayé quand même.",
    "J'ai arrêté ça les yeux fermés. Je les avais fermés pour pas voir ton tir.",
    "Hop, dans mes gants ! C'est mon métier, pardon.",
    "Ce tir, il va falloir le déclarer comme objet perdu.",
    "Tu avais un but à ta portée, et tu as trouvé le seul endroit où je plonge !",
    "Tes tirs sont tellement prévisibles que mon chien les arrête.",
    "Arrêt de ouf, ça, c'est du lourd. Applaudis-moi, c'est gratuit !"
  ]);
  dans(R.tirs, 'rate', [
    "Quoi ?! Il a marqué ?! C'est le gardien qui est nul ! Ah, c'est moi.",
    "J'ai plongé à gauche, le ballon est allé à droite. C'est le ballon qui a triché !",
    "Mes gants sont à l'envers ! Je jure, mes gants sont à l'envers !",
    "Ça compte pas ! J'avais pas fini de m'échauffer !",
    "Je demande la VAR ! Et un nouveau gardien. Et des vacances.",
    "Même mon voisin aurait arrêté ça, et il joue à la pétanque.",
    "C'était un tir imparable ! Imparable pour un gardien qui regarde ailleurs.",
    "J'étais distrait ! J'ai vu un papillon !",
    "Je suis le meilleur gardien du monde ! Le monde ne le sait pas encore.",
    "Bravo à toi. Mais je note ton nom. Je me vengerai."
  ]);

  // ---------- Dialogues Dédé / Nina (jouent quand c'est calme) ----------
  // Chaque dialogue : étapes {m} = Nina (voix de synthèse), {d, ton} = Dédé (voix enregistrée).
  const S = (...e) => e;
  const d = (t, ton) => ({ d: t, ton: ton || 'normal' });
  const m = t => ({ m: t });
  plus('sketchs', [
    S(d("Aujourd'hui, on va écrire l'histoire !", 'content'), m("Dédé, il y a trois personnes."), d("Trois personnes de qualité !", 'crie')),
    S(d("À son âge, j'aurais marqué les yeux fermés.", 'fache'), m("T'es essoufflé quand tu changes de chaîne."), d("Coupe son micro.", 'crie'), m("T'as même pas les droits administrateur.")),
    S(m("Le coach annonce une nouvelle stratégie."), d("Exactement.", 'normal'), m("Il a oublié l'ancienne.")),
    S(d("Je suis une légende du football.", 'content'), m("Dans quel championnat ?"), d("Question suivante.", 'fache')),
    S(m("Dédé, tu devais surveiller les joueurs."), d("Je surveillais les donuts.", 'normal'), m("On avance bien.")),
    S(d("Nina, ils sont où les supporters ? Ils sont tous partis acheter du pain ?", 'fache'), m("Il est vingt heures, Dédé. La boulangerie est fermée.")),
    S(d("Je vais finir par recruter le gardien du parking.", 'fache'), m("Il a refusé. Il a vu ton dernier match.")),
    S(d("Nina, tu sais ce que j'adore chez moi ? Ma modestie.", 'content'), m("Elle est où ? Je la cherche depuis le début."), d("Elle est cachée. Elle est timide.", 'normal')),
    S(m("Dédé, un spectateur demande si tu as déjà gagné un trophée."), d("J'ai gagné le trophée de la meilleure moustache de mon quartier.", 'content'), m("Tu étais le seul candidat."), d("Un détail administratif !", 'crie')),
    S(d("Nina, mets le replay de mon dernier but.", 'normal'), m("Tu n'as jamais marqué."), d("Alors mets le replay de mon dernier presque-but.", 'fache')),
    S(d("Je viens d'avoir une idée de génie !", 'crie'), m("Elle va durer combien de temps ?"), d("Aucune idée. Je l'ai déjà oubliée.", 'normal')),
    S(m("Dédé, ton pantalon de survêtement est à l'envers."), d("C'est la nouvelle mode, Nina.", 'fache'), m("Dans quel pays ?"), d("Dans le mien !", 'crie')),
    S(d("Nina, j'ai une question. C'est quoi, un hors-jeu ?", 'normal'), m("Tu es sélectionneur depuis quarante ans."), d("Justement, j'ai plus le temps d'apprendre.", 'fache')),
    S(d("Nina, tu me trouves comment aujourd'hui ?", 'content'), m("Fatigué."), d("Dis-moi que je suis beau !", 'crie'), m("Fatigué, mais debout.")),
    S(m("Info du stade : le coach a encore perdu son sifflet."), d("Je l'ai pas perdu, je l'ai rangé dans un endroit sûr.", 'fache'), m("Où ?"), d("Je sais plus.", 'normal')),
    S(d("Nina, fais une annonce solennelle.", 'normal'), m("Mesdames et messieurs, le coach a faim."), d("Solennelle, pas vraie !", 'crie')),
    S(m("Le coach a une déclaration à faire."), d("Je déclare que j'ai rien à déclarer.", 'fache'), m("Il est très en forme aujourd'hui.")),
    S(d("Nina, si je disparais, tu continues le live ?", 'normal'), m("Oui. Et je change le nom en Le Sélectionneuse."), d("Je reviens tout de suite !", 'crie')),
    S(m("Dédé, un spectateur t'a trouvé un surnom."), d("Lequel ? Le Roi ? Le Maître ? Le Boss ?", 'crie'), m("Tonton Plots."), d("Tonton Plots ?! Je prends.", 'content')),
    S(m("Dédé, tu veux un conseil ?"), d("Non.", 'fache'), m("Ne parle pas à l'arbitre."), d("Je parle jamais à l'arbitre. Je lui crie dessus, c'est différent.", 'crie')),
    S(d("Nina, comment on appelle un gardien qui arrête rien ?", 'normal'), m("Un spectateur ?"), d("Non ! Un gardien de la paix !", 'crie'), m("Je vais pas rire."), d("Moi non plus. Je viens de comprendre que c'est nul.", 'fache')),
    S(m("Le coach nous dit qu'il a une tactique secrète."), d("Je la dévoile jamais.", 'fache'), m("Parce qu'il y en a pas."), d("Parce qu'elle est secrète !", 'crie')),
    S(d("Nina, mets-moi de l'ambiance !", 'crie'), m("Ambiance."), d("C'est tout ?", 'fache'), m("Je suis en économie d'énergie.")),
    S(d("Je me sens en pleine forme aujourd'hui.", 'content'), m("Tu t'es assis trois fois depuis le début du live."), d("C'est de la récupération active.", 'fache')),
    S(m("Dédé, ton voisin demande si tu peux arrêter de crier."), d("Dis-lui que je crie pas. J'articule fort.", 'fache')),
    S(m("Nouvelle recrue : une chèvre."), d("Elle a des références ?", 'normal'), m("Elle a mangé le gazon, donc elle connaît le terrain."), d("Sélectionnée !", 'crie')),
    S(d("Nina, il paraît que tu es plus intelligente que moi.", 'fache'), m("Il paraît ?"), d("Non, c'est une question !", 'crie')),
    S(m("Dédé, tu as encore mis ton tableau tactique à l'envers."), d("C'est une tactique à l'envers. Personne s'y attend.", 'fache'), m("Même toi."), d("Surtout moi.", 'normal')),
    S(d("Nina, rappelle-moi pourquoi j'ai accepté ce live ?", 'normal'), m("Pour la gloire."), d("Et il est où, le chèque ?", 'fache'), m("Il y a pas de chèque."), d("Alors il est où, la gloire ?", 'crie')),
    S(d("Je vais faire une déclaration importante.", 'fache'), m("Prends ton temps."), d("J'ai oublié.", 'normal'), m("Classique.")),
    S(m("Le coach dit qu'il lit la presse tous les matins."), d("C'est vrai, je lis les gros titres !", 'content'), m("Ceux de la boulangerie ?"), d("Ceux qui parlent de moi !", 'crie')),
    S(d("Nina, tu me trouves attachant ?", 'normal'), m("Comme un caillou dans la chaussure."), d("Merci !", 'content')),
    S(m("Dédé, tu as dormi cette nuit ?"), d("Non, j'ai révisé la tactique.", 'content'), m("Tu as regardé des vidéos de chats."), d("De la tactique féline !", 'crie')),
    S(d("Nina, est-ce que je suis drôle ?", 'normal'), m("Oui. Surtout quand tu fais pas exprès."), d("Je fais jamais exprès !", 'crie'))
  ]);

  // ---------- Conférence de presse (Dédé répond à côté) et VAR de la honte ----------
  // Dédé : phrases enregistrées (tutoiement). Nina, cas et questions imaginaires : voix de synthèse, aucun enregistrement à faire.
  R.conference = {
    intro: [
      "Mesdames et messieurs, la conférence de presse commence ! Pose ta question, mais sois gentil, je suis très sensible.",
      "Silence dans la salle ! Le coach va parler ! Écris ta question avec un point d'interrogation !",
      "Conférence de presse ! Pose-moi ta question. Je réponds à tout. Enfin, à tout ce qui m'arrange.",
      "Bienvenue à ma conférence de presse ! Pas de questions méchantes, j'ai pas mes lunettes !",
      "Alors ! Qui veut me poser une question ? Allez, écris ça avec un point d'interrogation !"
    ],
    reponses: [
      "Excellente question. Je vais répondre à côté, comme tous les grands coachs.",
      "Je n'ai rien à déclarer. Mais je vais le déclarer quand même, très longuement.",
      "Cette question est très bien. Je la garde précieusement pour ma retraite.",
      "Je vais te répondre par une autre question : pourquoi tu me poses cette question ?",
      "Je ne commente pas. Mais entre nous, j'avais raison depuis le début.",
      "C'est une affaire de tactique. Et la tactique, c'est secret. Même moi, je la connais pas.",
      "Franchement ? Oui. Enfin non. Disons que ça dépend du gazon.",
      "Ça, c'est une question pour mon avocat. Qui est mon cousin. Qui est parti en vacances.",
      "Je suis un coach, pas un magicien. Même si, avec cette équipe, je fais des miracles.",
      "Voilà exactement ce que je disais hier soir à ma moustache.",
      "Question suivante ! Celle-là, je l'ai pas comprise, donc elle est nulle.",
      "Je réponds toujours avec honnêteté. Sauf quand ça m'arrange. Donc là, non.",
      "Écoute, dans le football, il y a des hauts, il y a des bas. Et il y a moi, tout en haut.",
      "Tu poses une très bonne question. D'ailleurs, je vais la mettre sur mon CV.",
      "Je ne répondrai pas. Mais mon silence est très éloquent. Écoute bien, tu vas voir.",
      "Pour répondre à ta question, je vais d'abord parler de moi pendant dix minutes.",
      "C'est faux. Archi faux. Je viens de vérifier. Dans ma tête."
    ],
    fin: [
      "La conférence est terminée ! Pas de photos, sauf de mon bon profil !",
      "Merci à tous ! Je retourne à mes occupations très importantes !",
      "Fin de la conférence ! J'ai été formidable, tout le monde est d'accord.",
      "C'est tout pour aujourd'hui ! Je dois aller bouder dans mon coin."
    ],
    imaginaires: [
      "Coach, pourquoi tant de moustache ?",
      "Coach, est-ce que ton sifflet est assuré ?",
      "Coach, c'est vrai que tu as déjà sélectionné ton propre reflet ?",
      "Coach, que penses-tu de la pelouse ? Et de ta chaise ?",
      "Coach, tu comptes remplacer Nina par un perroquet ?",
      "Coach, quelle est ta tactique secrète ?",
      "Coach, pourquoi tu cries autant ?",
      "Coach, est-ce que tu dors avec ta casquette ?",
      "Coach, c'est quoi ton plat préféré après un match ?"
    ],
    nina: {
      intro: [
        "Mesdames et messieurs, le coach Dédé répond à vos questions. Enfin, il répond à côté. Posez-les en commentaire, avec un point d'interrogation !",
        "Conférence de presse. Écrivez votre question avec un point d'interrogation. Le coach fera semblant de réfléchir.",
        "Les journalistes sont installés, les flashs sont prêts. Il ne manque plus que des questions, et la modestie de Dédé."
      ],
      vide: [
        "Aucune question ? Pas de souci, la rédaction en a prévu quelques-unes. Elles sont entièrement imaginaires.",
        "Personne n'ose ? La rédaction a donc préparé ses propres questions. Entièrement imaginaires, bien sûr."
      ],
      apres: [
        "Il n'a pas répondu à la question.",
        "Magnifique. Zéro rapport avec la question.",
        "Le journaliste est parti en pleurant.",
        "Une réponse de légende. Zéro information.",
        "Merci, Dédé. On a rien appris, mais on a bien ri."
      ],
      fin: [
        "Merci à tous. La conférence est terminée, Dédé peut rendre le micro.",
        "C'est fini. Dédé, tu peux lâcher le micro. Dédé ? Lâche le micro.",
        "Fin de la conférence de presse. Les flashs peuvent se reposer."
      ]
    }
  };
  R.var = {
    cas: [
      "Dédé a-t-il vraiment sorti un joueur parce qu'il chantait mieux que lui ?",
      "Dédé a-t-il sélectionné son cousin sans le dire à personne ?",
      "Dédé a-t-il sifflé la fin du match exprès pour éviter la pluie ?",
      "Dédé a-t-il mangé un donut sur le banc de touche pendant le match ?",
      "Dédé a-t-il compté six fois le même joueur pour avoir l'air organisé ?",
      "Dédé a-t-il fait un grand silence juste pour avoir l'air intelligent ?",
      "Dédé a-t-il reculé la ligne de hors-jeu avec son pied ?",
      "Dédé a-t-il dit « c'est moi le patron » avec les doigts croisés ?",
      "Dédé a-t-il volé la dernière chaise du vestiaire ?",
      "Dédé a-t-il prétendu avoir tout vu alors qu'il regardait son téléphone ?"
    ],
    intro: [
      "Quoi ? Le VAR ? Encore ? C'est un complot contre moi !",
      "Ah non, pas le VAR ! J'ai rien fait ! Enfin, pas beaucoup !",
      "Le VAR de la honte ?! Je demande à voir mon avocat !",
      "Attends, attends ! Avant de regarder, je tiens à dire que je suis innocent !",
      "Le VAR, il connaît rien au football ! Moi, je suis coach !",
      "Je suis très calme. Regarde comme je suis calme. Je suis calme !"
    ],
    contestation: [
      "Ne vote pas contre moi, je t'ai déjà tout donné !",
      "Je suis innocent ! Mon avocat me l'a dit, enfin, mon cousin !",
      "Vote pour moi ! Je suis un homme bien, j'ai une moustache !",
      "Regarde ma tête : est-ce que j'ai une tête de coupable ?",
      "Si tu votes contre moi, je te regarderai avec beaucoup de tristesse !"
    ],
    coupable: [
      "Coupable ?! Mais c'est une honte ! Le VAR est truqué !",
      "Je refuse ce verdict ! Je fais appel devant ma mère !",
      "C'est un scandale ! Je vais écrire une lettre ! Que personne ne lira !",
      "D'accord, j'ai peut-être un petit peu exagéré. Mais très, très peu !",
      "Ce verdict ne vaut rien ! Je le déchire ! Nina, passe-moi ton papier !"
    ],
    innocent: [
      "Innocent ! Je le savais ! Tu vois, Nina, j'avais raison !",
      "Merci ! Justice est rendue ! Et je m'excuse auprès de personne !",
      "Innocent ! Je vais m'offrir un donut pour fêter ça !",
      "Voilà ! Le VAR a parlé ! Maintenant tout le monde me respecte !",
      "Je l'ai toujours dit : un coach honnête, ça se voit tout de suite !"
    ],
    egalite: [
      "Égalité ?! Alors c'est moi qui décide ! Et je suis innocent !",
      "Moitié coupable, moitié innocent ! Je garde la bonne moitié !",
      "Égalité ! Donc personne ne peut rien dire !"
    ],
    vide: [
      "Personne ne vote ? Alors c'est classé ! Innocent par abandon !",
      "Silence total ! Le VAR s'est endormi, et moi, je suis libre !",
      "Pas un vote ! Tu vois ? Même eux, ils m'aiment !"
    ],
    nina: {
      coupable: ["Le coach va faire semblant d'être choqué.", "Je suis rarement d'accord avec le public, mais là, oui.", "Dédé, respire. Ce n'est qu'un jeu."],
      innocent: ["Je ne suis pas d'accord, mais soit.", "Le public a parlé. Le public a tort, mais il a parlé.", "Dédé, ne te vante pas. Trop tard."],
      egalite: ["Moi, j'ai mon avis, mais je le garde pour moi.", "Il faudra recommencer. Dédé adorera ça."],
      vide: ["Même le VAR n'y croit plus.", "Silence dans la salle. Et dans le tchat."]
    }
  };

  // ---------- Chaos du stade (événements courts, non bloquants) ----------
  R.chaos = {
    poule: [
      S(d("Y a une poule sur le terrain ! Qui l'a fait entrer ?!", 'crie'), m("Elle a un billet, Dédé."), d("Elle joue mieux que mon attaquant !", 'fache')),
      S(m("Alerte : une poule traverse la pelouse."), d("Laisse-la passer ! C'est la seule qui sait où elle va !", 'content'))
    ],
    gardien: [
      S(d("Le gardien dort ! Réveille-toi ! On est en plein match !", 'crie'), m("Il dort debout. C'est un professionnel."), d("Dans mon équipe, personne dort, sauf moi !", 'fache'))
    ],
    voleuse: [
      S(d("La mascotte a volé mes donuts ! Au voleur !", 'crie'), m("Elle est plus rapide que ton attaque."), d("C'est un scandale sportif !", 'fache'))
    ],
    soucoupe: [
      S(d("Un OVNI ! Y a un OVNI au-dessus du stade !", 'choc'), m("Ils viennent voir le match."), d("Ils vont s'ennuyer, on a même pas de buteur !", 'fache')),
      S(m("Des extraterrestres viennent d'atterrir."), d("S'ils savent jouer au foot, je les sélectionne !", 'content'))
    ],
    panne: [
      S(d("Qui a éteint la lumière ?! Nina, c'est toi ?!", 'crie'), m("Non, c'est la facture, Dédé."), d("Rallume ! Tout de suite !", 'crie'))
    ],
    chevre: [
      S(d("Un GOAT dans mon stade ! Je veux une photo !", 'content'), m("C'est une chèvre, Dédé."), d("Le plus grand de tous les temps !", 'crie'))
    ],
    ballon: [
      S(d("Où est le ballon ?! Qui a pris le ballon ?!", 'crie'), m("Il est parti. Il en a eu marre."), d("Même le ballon veut plus de moi !", 'choc'))
    ],
    banc: [
      S(m("Le banc de touche vient d'être élu meilleur joueur du match."), d("C'est normal, il bouge pas, il fait pas d'erreurs !", 'content'), m("C'est ta tactique, Dédé ?"), d("C'est ma tactique !", 'crie'))
    ],
    envahit: [
      S(d("Je vais entrer sur le terrain ! Personne m'arrête !", 'crie'), m("L'arbitre non plus ?"), d("Même pas l'arbitre !", 'crie'), m("Il y a pas d'arbitre, Dédé."), d("Alors c'est facile !", 'content'))
    ]
  };

  // ---------- Moments de spectacle des cadeaux (réactions spontanées, jamais annoncées, aucun avantage de jeu) ----------
  R.spectacle = {
    merci: [
      S(d("Merci ! Enfin quelqu'un qui reconnaît mon immense talent !", 'content'), m("C'est surtout ta modestie qui impressionne.")),
      S(d("Un cadeau pour moi ? Je le mérite, mais ça fait plaisir quand même !", 'content'), m("Il l'a dit avec beaucoup d'humilité.")),
      S(d("Merci ! Je suis tellement ému que je vais me moucher dans mon sifflet !", 'content'), m("Dédé, c'est pas hygiénique."))
    ],
    chaise: [
      S(d("Attendez, attendez ! Nina, j'ai besoin de m'asseoir !", 'crie'), m("T'es déjà assis, Dédé."), d("Alors il me faut une deuxième chaise !", 'crie')),
      S(d("Ouh là ! J'ai les jambes en coton ! Où est ma chaise ?", 'choc'), m("Elle est sous toi. Enfin, elle était."), d("Je suis tombé avec élégance, c'est un art !", 'content'))
    ],
    rouge: [
      S(d("Je suis tout rouge ! C'est de l'émotion, pas de la colère ! Enfin, un peu des deux.", 'choc'), m("Tu ressembles à une tomate, coach."), d("Une tomate qui a du succès !", 'content')),
      S(d("Mon visage chauffe ! Quelqu'un ouvre une fenêtre !", 'crie'), m("Il y en a pas, Dédé. C'est un live."))
    ],
    feux: [
      S(d("Des feux d'artifice ! Dans mon stade ! Qui a prévenu les pompiers ?", 'crie'), m("Les pompiers sont déjà là, Dédé. Ils applaudissent.")),
      S(d("Regarde ça, Nina ! C'est beau, hein ? Je pleure, c'est la fumée !", 'content'), m("Il y a pas de fumée."), d("Alors c'est l'émotion !", 'crie'))
    ],
    mascotte: [
      S(d("C'est qui, ça ? Une mascotte ?! Je suis pas au courant !", 'crie'), m("Elle est là pour te remplacer."), d("Elle a pas le niveau !", 'fache')),
      S(d("Une mascotte ! Elle a les papiers pour travailler dans mon stade ?", 'fache'), m("Elle est plus professionnelle que toi."))
    ],
    donuts: [
      S(d("Des donuts ! Il pleut des donuts ! C'est le plus beau jour de ma vie !", 'crie'), m("Dédé, t'es en train de manger le décor."), d("Je suis un homme de goût !", 'content')),
      S(d("Personne touche à mes donuts !", 'crie'), m("Ils appartiennent à personne, Dédé."), d("Ils appartiennent à celui qui les mange le plus vite !", 'content'))
    ],
    lumiere: [
      S(d("Les projecteurs sont devenus fous ! C'est pour moi, j'en suis sûr !", 'content'), m("C'est un court-circuit, Dédé."), d("Un court-circuit de talent !", 'crie')),
      S(d("On se croirait en finale de Coupe du monde ! Nina, mets ma musique d'entrée !", 'crie'), m("Tu en as pas."), d("Alors invente-m'en une !", 'fache'))
    ],
    declaration: [
      S(d("Mesdames, messieurs, j'ai une déclaration à faire. Je suis ému. Très ému. Très très ému.", 'normal'), m("Il a oublié la suite."), d("J'ai pas oublié ! J'ai fait une pause dramatique !", 'crie')),
      S(d("Ce soir, je veux dire une chose très importante. Une chose… Nina, c'était quoi ?", 'normal'), m("Je suis un micro, Dédé. Pas un souffleur."))
    ],
    ola: [
      S(d("La ola ! Tout le monde debout ! Même ceux qui sont assis !", 'crie'), m("Ils sont tous assis, Dédé. C'est un live."), d("Alors tout le monde debout dans sa tête !", 'content'))
    ],
    annonce: [
      S(m("Annonce exceptionnelle : le coach vient de recevoir un cadeau. Il fait semblant d'être modeste."), d("Je fais pas semblant. Je suis humble. Je suis très très humble.", 'content'), m("Il a dit très deux fois. C'est grave.")),
      S(m("Annonce exceptionnelle : le coach a la tête qui enfle. Merci de reculer."), d("C'est ma casquette qui est trop petite !", 'fache'))
    ]
  };
})();
