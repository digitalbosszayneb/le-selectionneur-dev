// LE SÉLECTIONNEUR — l'animateur du live.
// 1) L'ouverture : dès que le son est activé, Nina et Dédé se présentent, expliquent le jeu (gratuit) et lancent le match.
// 2) Quand personne n'écrit encore : un petit spectacle à rythme naturel (Dédé seul, Nina qui rappelle les règles, sketchs,
//    scènes comiques, entraînement, point sur le classement). Jamais de faux spectateur, de faux commentaire ni de faux cadeau :
//    seuls Dédé, Nina, l'équipe et le stade s'animent. Dès qu'un vrai spectateur écrit, tout s'arrête et Dédé le prend en charge.
(function () {
  'use strict';
  const S = window.SELECTION, RP = window.REPLIQUES;
  if (!S || !S.ctx || !RP) return;
  const X = S.ctx;
  const A = window.ANIMATEUR = { debut: 0, dernierType: '', n: 0, journal: [], actif: true };
  if (window.V2 && V2.gags) V2.gags.actif = false; // c'est l'animateur qui lance les scènes, au bon moment
  const maintenant = () => Date.now();
  const dernier = { regle: 0, gag: 0, chaos: 0, bilan: 0, passants: 0, dede: 0, sketch: 0, train: 0 };
  let derniereParole = maintenant(), cible = 0;

  // ---------- Tirages sans répétition : on vide le sac avant de recommencer ----------
  const sacs = {};
  function sac(nom, liste, dejaVus) {
    let s = sacs[nom];
    if (!s) s = sacs[nom] = { reste: [], dernier: null, vus: new Set(dejaVus || []) };
    s.reste = s.reste.filter(x => liste.includes(x));
    if (!s.reste.length) {
      s.reste = liste.filter(x => !s.vus.has(x));
      if (!s.reste.length) { s.vus.clear(); s.reste = liste.slice(); }
      for (let i = s.reste.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s.reste[i], s.reste[j]] = [s.reste[j], s.reste[i]]; }
      if (s.reste.length > 1 && s.reste[s.reste.length - 1] === s.dernier) s.reste.unshift(s.reste.pop());
    }
    const x = s.reste.pop(); s.dernier = x; s.vus.add(x);
    return x;
  }
  // ---------- Invitation « ton pays + pourquoi tu veux être sélectionné » ----------
  // Dite de temps en temps seulement : jamais deux fois en moins de 4 minutes (Nina, Dédé et l'accueil partagent le même compteur).
  const INVITATIONS = [
    'Écris ton pays, et dis-nous pourquoi tu veux être sélectionné !',
    'Écris ton pays, et pourquoi tu veux faire partie de l\'équipe !',
    'Ton pays, et pourquoi tu veux être sélectionné : écris-les dans le chat !'
  ];
  const PAUSE_INVITATION = 240000;
  const invitationLibre = () => maintenant() - (window.DERNIERE_INVITATION || 0) > PAUSE_INVITATION;
  const prendreInvitation = () => { window.DERNIERE_INVITATION = maintenant(); return sac('invit', INVITATIONS); };
  window.INVITATION = { libre: invitationLibre, prendre: prendreInvitation };
  // Une phrase de Dédé ou de Nina qui parle du pays n'est utilisable que si elle demande AUSSI la raison (le pays seul ne suffit plus)
  const parlePays = x => /\bpays\b|drapeau/i.test(x);
  const demandeRaison = x => /raison|pourquoi/i.test(x);
  const marquerVus = (nom, liste) => { const s = sacs[nom] || (sacs[nom] = { reste: [], dernier: null, vus: new Set() }); liste.forEach(x => s.vus.add(x)); };
  const voices = l => (X.avecVoix(l) || []).filter(Boolean);
  const nb = () => (S.nbSpect ? S.nbSpect() : 0);
  const occupe = () => !!(X.occupe && X.occupe());
  let depart = 0;
  const interrompre = () => S.file.length > 0 || S.annonces.length > 0 || occupe() || depart !== X.revision() || X.accueilDisponible();
  const pause = ms => new Promise(r => setTimeout(r, ms));

  // ---------- Qui parle ? (pour mesurer les silences, tout compris) ----------
  function surveiller() {
    const c = document.getElementById('coach'), m = document.getElementById('micro');
    const maj = () => { if ((c && c.classList.contains('parle')) || (m && m.classList.contains('on'))) derniereParole = maintenant(); };
    try {
      const o = new MutationObserver(maj);
      [c, m].forEach(e => e && o.observe(e, { attributes: true, attributeFilter: ['class'] }));
    } catch (e) { /* pas grave */ }
    // Dédé se détend quand il a fini de parler et que personne ne l'attend (sinon il garde la pose de sa dernière phrase)
    const detendre = () => {
      if (!c || c.classList.contains('parle') || maintenant() - derniereParole < 3000) return;
      if (!(c.classList.contains('content') || c.classList.contains('fache'))) return;
      if (S.file.length || S.annonces.length || occupe()) return;
      c.classList.remove('content', 'fache');
    };
    setInterval(() => { maj(); detendre(); }, 700);
  }
  surveiller();

  // ---------- 1) L'ouverture ----------
  const OUVERTURE_DEDE = [
    'Je suis sévère, mais juste. Enfin… surtout sévère.',
    'Allez, convaincs-moi ! Ton pays, et pourquoi toi.',
    'Je veux des champions ! Pas des touristes ! Ton pays, et pourquoi toi !'
  ];
  const OUVERTURE_NINA = [
    'Bienvenue ! Écris ton pays, et dis-nous pourquoi tu veux être sélectionné : Dédé examine ta fiche tout de suite !',
    'C\'est simple et gratuit : ton pays, ta raison, un peu de suspense, et le verdict !',
    'Sélectionné ou recalé ? Même règle pour tous les pays, sans exception.',
    'Les cadeaux restent spontanés et ne changent jamais une sélection.'
  ];
  // Une réplique de Dédé : celle prévue si elle a sa voix, sinon une autre phrase enregistrée qui explique la même chose
  function dedePour(texte, secours) {
    if (voices([texte]).length) return texte;
    const v = voices(secours || (RP.attente || [])).filter(x => !parlePays(x) || demandeRaison(x));
    return v.length ? v[Math.floor(Math.random() * v.length)] : texte;
  }
  A.intro = function () {
    A.debut = maintenant(); derniereParole = maintenant();
    const sk = [];
    // Entrée courte, naturelle et drôle entre Nina et Dédé.
    window.DERNIERE_INVITATION = maintenant();
    sk.push({m:OUVERTURE_NINA[0]}, {d:dedePour(OUVERTURE_DEDE[0]),ton:'content'});
    sk.push({m:"Bon courage à tous… il a déjà son sifflet à la main."});
    marquerVus('dede',[OUVERTURE_DEDE[0]]);
    dernier.regle=A.debut;
    const debut = X.revision();
    return { sketch: sk, arret: () => S.file.length > 0 || X.revision() !== debut || X.accueilDisponible() || S.annonces.length > 0 };
  };

  // ---------- 2) Le spectacle à vide ----------
  const REGLES = [
    'C\'est gratuit et rapide : un pays, une raison, puis verdict sélectionné ou recalé !',
    'Tout le monde a les mêmes chances, quel que soit le pays ou le drapeau.',
    'La file d\'attente est visible à l\'écran : une place par personne à la fois.',
    'Après ton passage, laisse un petit tour aux autres avant de repasser.',
    'Aucun cadeau n\'influence Dédé. Ici, c\'est son humeur et son sifflet !',
    'Sélectionné ? Bravo, tu prends un maillot dans l\'équipe de la soirée.',
    'Recalé ? Pas grave, tu pourras retenter après la file.'
  ];
  const BILAN_VIDE = [
    'Le classement est vide pour l\'instant. Le premier pays qui marque prend la tête !',
    'Zéro point au tableau. Qui envoie son drapeau en premier ?',
    'Personne n\'a encore marqué. Dédé attend le premier candidat !'
  ];
  const nomPays = c => String((X.nomPays && X.nomPays(c)) || c);
  const pts = n => n + (n > 1 ? ' points' : ' point');
  function leClassement() {
    const m = S.manche && S.manche(); if (!m) return [];
    return Object.entries(m.scores || {}).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]);
  }
  function phraseBilan() {
    const t = leClassement();
    if (!t.length) return sac('bilanVide', BILAN_VIDE);
    const [c, p] = t[0];
    if (t.length === 1) return nomPays(c) + ' est en tête avec ' + pts(p) + ' et personne derrière. Qui lui prend la place ?';
    const [c2, p2] = t[1];
    if (p === p2) return nomPays(c) + ' et ' + nomPays(c2) + ' sont à égalité avec ' + pts(p) + ' ! Un drapeau peut tout changer.';
    return nomPays(c) + ' mène avec ' + pts(p) + ', devant ' + nomPays(c2) + '. L\'écart est de ' + pts(p - p2) + '.';
  }
  // Dédé ne parle du pays que s'il demande aussi la raison, et pas plus d'une invitation toutes les 4 minutes
  const lignesDede = () => voices([].concat(RP.attente || [], RP.solo || []).filter(x => !parlePays(x) || (demandeRaison(x) && invitationLibre())));
  const dedeLigne = l => { const t = sac('dede', l); if (parlePays(t)) window.DERNIERE_INVITATION = maintenant(); return t; };

  // Nina et Dédé se parlent comme deux complices de longue date autour du football.
  // Les réponses de Dédé correspondent mot pour mot aux MP3 existants de voix/.
  const banc = (window.BANC_JEUNE || [
    [{m:"Dédé, t’as mis le gardien à l’avant et l’attaquant dans les buts.",nina:'doute'},
     {d:"C'est une tactique à l'envers. Personne s'y attend.",pose:'open'},
     {m:"Ah si. Le tableau est à l’envers aussi. Tiens, je te le tourne."}],
    [{m:"Coach, on a demandé ton palmarès. T’as quoi à montrer ?",nina:'doute'},
     {d:"J'ai gagné le trophée de la meilleure moustache de mon quartier.",pose:'flex'},
     {m:"J’ai vérifié, le jury c’était toi, ton miroir et ta tondeuse."}],
    [{d:"Nina, j'ai une question. C'est quoi, un hors-jeu ?",pose:'scratch'},
     {m:"Attends, t’as vraiment passé ton diplôme de coach ?"},
     {d:"C'est ma tactique !",pose:'cross'},
     {m:"Le doute. Ta plus belle feinte depuis le début de la saison."}],
    [{m:"Le banc veut te parler. Apparemment tu changes jamais les remplaçants."},
     {d:"Le banc de touche m'a trahi. Je veux plus jamais le voir.",pose:'angry'},
     {m:"Je lui dis quoi ? Qu’il est suspendu pour deux matchs ?"}],
    [{d:"J'ai acheté un tableau tactique tout neuf et personne s'en sert ! Ça m'énerve !",pose:'angry'},
     {m:"T’as dessiné un cœur, trois frites et ton numéro de téléphone."},
     {d:"C'est ma tactique !",pose:'shrug'},
     {m:"Ah, excuse-moi. Le fameux quatre, quatre, sauce algérienne."}],
    [{m:"La vidéo de ton plongeon tourne partout. Tu veux qu’on la repasse ?"},
     {d:"J'ai plongé à gauche, le ballon est allé à droite. C'est le ballon qui a triché !",pose:'open'},
     {m:"On vient de revoir les images. Il est même pas parti, le ballon."}],
    [{d:"Nina, rends-moi mon sifflet !",pose:'angry'},
     {m:"Regarde autour de ton cou. Doucement, là, juste en dessous de la moustache."},
     {d:"Quelqu'un a vu mon sifflet ? Non ? Il est autour de mon cou ? Ah.",pose:'scratch'},
     {m:"On va lui mettre un traceur. Au coach, hein."}],
    [{m:"Avoue, tu recales les gens juste pour le plaisir d'utiliser ton tampon."},
     {d:"J'ai jamais dit ça ! Je le pense très fort, c'est différent.",pose:'cross'},
     {m:"Dix ans qu'on travaille ensemble, et t'es toujours d'une mauvaise foi olympique."}],
    [{m:"Dédé, tu devrais peut-être mettre tes lunettes pour lire les drapeaux."},
     {d:"Je porte pas de lunettes ! Attends. Elles sont où, mes lunettes ?",pose:'scratch'},
     {m:"Sur ton front, coach. Juste au-dessus de ton air sérieux."}],
    [{m:"Le public dit que tu es un peu trop dur aujourd'hui."},
     {d:"Et tu reviens toujours ! C'est ça qui m'énerve !",pose:'angry'},
     {m:"Parce que quelqu'un doit bien te surveiller, Dédé."}]
  ]).filter(X.sketchOk);
  A.banc=banc;
  const TYPES = {
    vestiaire:async()=>{const b=banc.filter(X.sketchOk); if(b.length) await X.jouerSketch(sac('vestiaire',b),interrompre);},
    regle: async () => {
      await X.speakerineDit(invitationLibre() ? prendreInvitation() : sac('regle', REGLES));
      if (!interrompre() && Math.random() < 0.55) { await pause(350); const l = lignesDede(); if (l.length) await X.dedeDit(dedeLigne(l), 'content'); }
    },
    dede: async () => {
      const l = lignesDede(); if (!l.length) return TYPES.regle();
      await X.dedeDit(dedeLigne(l), 'content');
      if (!interrompre() && Math.random() < 0.3) { await pause(500); await X.speakerineDit(sac('regle', REGLES)); }
    },
    // Dédé et Nina se répondent, se taquinent, se contredisent (repliques2.js : chamailleries).
    chamaille: async () => {
      const l = ((RP.chamailleries && RP.chamailleries.sk) || []).filter(X.sketchOk).filter(sk => !X.actifs() || !/personne|vide|tout seul/i.test(sk[0]?.d || "")); if (!l.length) return TYPES.vestiaire();
      await X.jouerSketch(sac('chamaille', l), interrompre);
    },
    sketch: async () => {
      const l = (RP.sketchs || []).filter(X.sketchOk).filter(sk =>
        !sk.some(e => /une raison|pourquoi|poules?|chèvres?|renarde|soucoupe|ovni/i.test(e.d || e.m)) &&
        (!X.actifs() || !sk.some(e => /personne dans le tchat|personne n.écrit|stade vide|joue tout seul/i.test(e.d || e.m))));
      if (!l.length) return TYPES.vestiaire();
      await X.jouerSketch(sac('sketch', l), interrompre);
    },
    gag: async () => {
      const V = window.V2;
      if (!V || !V.gags || !V.actif) return TYPES.vestiaire();
      const ids = ['interview', 'sifflet', 'entrainement'].filter(k => !INTERDITS.has('gag:' + k) && (V.gags.disponible ? V.gags.disponible(k) : true));
      if (!ids.length) return TYPES.vestiaire();
      const id = sac('gag', ids);
      const sauvee = V.vie && V.vie.occupe;
      const fin = V.gags.jouer(id);
      const garde = setInterval(() => { if (S.file.length > 0 && V.vie) V.vie.occupe = true; }, 300);
      try { await fin; } finally { clearInterval(garde); if (V.vie && !S.file.length && !sauvee) V.vie.occupe = false; }
    },
    bilan: async () => {
      await X.speakerineDit(phraseBilan());
      if (!interrompre() && Math.random() < 0.5) { await pause(350); const l = lignesDede(); if (l.length) await X.dedeDit(sac('dede', l), 'content'); }
    },
    passants: async () => {
      const n = nb(); if (n < 1) return TYPES.bilan();
      const qui = n === 1 ? 'une personne regarde' : n + ' personnes regardent';
      await X.speakerineDit('Dans le stade, ' + qui + ' la sélection.' + (invitationLibre() ? ' ' + prendreInvitation() : ''), true);
      if (!interrompre()) { const l = voices((RP.passants || []).filter(x => !/raison/i.test(x))); if (l.length) { await pause(300); await X.dedeDit(sac('passants', l), Math.random() < 0.5 ? 'fache' : 'content', false); } }
    }
  };

  function choisirType() {
    if (A.forcer) { const f = A.forcer; A.forcer = ''; if (TYPES[f]) return f; } // demandé depuis la régie à distance
    const m = maintenant(), p = [];
    const ajoute = (id, poids, ok = true) => { if (ok && id !== A.dernierType && poids > 0 && !INTERDITS.has('type:' + id)) p.push([id, poids]); };
    const V = window.V2;
    const vide = !X.actifs();
    ajoute('regle', m - dernier.regle > 55000 ? 4 : 1, m - dernier.regle > 35000);
    ajoute('dede', 3);
    ajoute('vestiaire',vide?12:6,!!banc.length && m-(dernier.vestiaire||0)>35000);
    ajoute('chamaille', vide ? 9 : 5, ((RP.chamailleries && RP.chamailleries.sk) || []).some(X.sketchOk));
    ajoute('sketch', vide ? 5 : 3, (RP.sketchs || []).some(X.sketchOk));
    // Nina reste dans son studio : les petites scènes où elle entre sur le terrain (interview de Dédé, sifflet, entraînement) sont coupées sauf si window.NINA_TERRAIN = true
    ajoute('gag', vide ? 4 : 2, window.NINA_TERRAIN === true && !!(V && V.actif && V.gags && V.gags.libre && V.gags.libre() && m - dernier.gag > 110000));
    ajoute('bilan', 1.6, !vide && m - dernier.bilan > 80000 && m - A.debut > 90000);
    ajoute('passants', 2.0, vide && nb() > 0 && m - dernier.passants > 75000);
    if (m - dernier.regle > 100000 && A.dernierType !== 'regle' && !INTERDITS.has('type:regle')) return 'regle';
    let total = p.reduce((s, x) => s + x[1], 0), r = Math.random() * total;
    for (const [id, w] of p) { r -= w; if (r <= 0) return id; }
    return 'vestiaire';
  }

  // Écart voulu entre deux prises de parole : plus serré au début, plus calme ensuite
  const ecart = () => { if (!X.actifs()) return 1800 + Math.random()*2200; const t = maintenant() - A.debut; return t < 180000 ? 3500 + Math.random() * 4000 : 6500 + Math.random() * 8000; };

  // Appelé par momentCalme() (toutes les ~10 s quand personne n'écrit). Renvoie false si on laisse faire l'ancien comportement.
  A.calme = async function () {
    if (!A.actif) return false;
    if (S.finLive && S.finLive() !== 0) return true;
    depart = X.revision();
    if (occupe() || interrompre()) return true;
    if (!A.debut) A.debut = maintenant();
    if (!cible) cible = ecart();
    if (maintenant() - derniereParole < cible) return true; // un silence naturel : on laisse respirer
    const id = banc.length && !A.n && !X.actifs() ? 'vestiaire' : choisirType();
    A.dernierType = id; A.n++; dernier[id] = maintenant();
    A.journal.push([Math.round((maintenant() - A.debut) / 1000), id]);
    if (A.journal.length>100) A.journal.shift();
    try { await TYPES[id](); } catch (e) { if (!(e && e.message === 'stop')) console.warn('animateur', id, e); }
    derniereParole = maintenant(); cible = ecart();
    return true;
  };
})();
