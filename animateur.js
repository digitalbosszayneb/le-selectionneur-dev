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
    'Chaque commentaire avec ton pays, c\'est un point pour ton équipe. Allez !',
    'Qui veut se faire recaler en direct ? Écris ton pays !',
    'Le mercato est ouvert ! Ton pays et ta raison en commentaire !'
  ];
  const OUVERTURE_NINA = [
    'Bienvenue au stade ! Moi, c\'est Nina, et voici Coach Dédé !',
    'C\'est simple, et c\'est gratuit : écris le nom de ton pays dans le chat, et ton pays gagne un point.',
    'Écris aussi pourquoi tu mérites ta place. Si Dédé te sélectionne, ton pays gagne dix points d\'un coup !',
    'À la fin du match, le pays en tête gagne. Et dans les trente dernières secondes, les points comptent double !'
  ];
  // Une réplique de Dédé : celle prévue si elle a sa voix, sinon une autre phrase enregistrée qui explique la même chose
  function dedePour(texte, secours) {
    if (voices([texte]).length) return texte;
    const v = voices(secours || (RP.attente || []));
    return v.length ? v[Math.floor(Math.random() * v.length)] : texte;
  }
  A.intro = function () {
    A.debut = maintenant(); derniereParole = maintenant();
    const sk = [];
    // Une entrée courte et une vraie chute. Le reste des règles arrive au fil du jeu.
    sk.push({m:OUVERTURE_NINA[0]}, {d:dedePour(OUVERTURE_DEDE[0]),ton:'content'});
    sk.push({m:"Sévère ? Hier, t’as recalé ton reflet ! Pour jouer, écris ton pays et dis-nous pourquoi le coach doit te choisir."});
    marquerVus('dede',[OUVERTURE_DEDE[0]]); marquerVus('regle',[REGLES[0]]);
    dernier.regle=A.debut;
    // si un vrai spectateur écrit pendant l'ouverture, elle s'arrête à la prochaine réplique et Dédé passe à lui
    const debut = X.revision();
    return { sketch: sk, arret: () => S.file.length > 0 || X.revision() !== debut || X.accueilDisponible() || S.annonces.length > 0 };
  };

  // ---------- 2) Le spectacle à vide ----------
  const REGLES = [
    'Petit rappel : écris le nom de ton pays dans le chat, et ton pays gagne un point. C\'est gratuit !',
    'Tu veux faire monter ton pays ? Un commentaire avec son nom, et c\'est un point.',
    'Ajoute pourquoi tu mérites ta place. Si Dédé te sélectionne, ton pays gagne dix points d\'un coup !',
    'Tu peux écrire souvent, mais ton pays marque un point toutes les trois secondes au maximum.',
    'Le pays en tête à la fin du match remporte la manche. Alors, tu écris pour qui ?',
    'Dans les trente dernières secondes, c\'est le temps additionnel : tous les points comptent double !',
    'Chaque victoire compte dans la coupe du jour. Le meilleur pays de la journée soulève le trophée !',
    'Tu ne sais pas quoi écrire ? Ton pays, un petit mot sur ton talent, et laisse faire Dédé.',
    'Écris ton pays, que tout le monde voie ton drapeau sur le terrain !',
    'Une fois sélectionné, tu défends un seul pays. Choisis bien !',
    'Dédé te refuse ? Pas de panique : tu peux retenter avec un autre pays après vingt secondes.',
    'Le quiz drapeau est réservé aux joueurs sélectionnés. Entre dans l\'équipe, et tente ta chance !',
    'Tu regardes en silence ? Écris juste ton pays : ça prend deux secondes, et tu fais partie du jeu.',
    'Un quiz gagné, ou un tir au but marqué, et ton pays gagne dix points. Mais d\'abord, il faut être dans l\'équipe !'
  ];
  const BILAN_VIDE = [
    'Le classement est vide pour l\'instant. Le premier pays qui marque prend la tête !',
    'Zéro point au tableau. C\'est le moment idéal pour mettre ton pays devant, non ?',
    'Personne n\'a encore marqué. La couronne attend son pays !'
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
    if (p === p2) return nomPays(c) + ' et ' + nomPays(c2) + ' sont à égalité avec ' + pts(p) + ' ! Un commentaire peut tout changer.';
    return nomPays(c) + ' mène avec ' + pts(p) + ', devant ' + nomPays(c2) + '. L\'écart est de ' + pts(p - p2) + '. Tu peux le rattraper !';
  }
  const lignesDede = () => voices([].concat(RP.attente || [], RP.solo || []));

  // chaque type renvoie une promesse ; jamais deux fois le même d'affilée
  // Nina improvise autour des vraies prises du coach. Les réponses déjà
  // enregistrées restent mot pour mot celles du manifeste.
  const banc = [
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
    [{m:"Là, tu viens de sprinter pour rattraper le camion de glaces."},
     {d:"Entraînement ! Tout le monde s'échauffe !",pose:'flex'},
     {m:"Et le premier qui arrive me prend deux boules pistache."}]
  ].filter(X.sketchOk);
  A.banc=banc;
  const TYPES = {
    vestiaire:async()=>{if(banc.length) await X.jouerSketch(sac('vestiaire',banc),interrompre);},
    regle: async () => {
      await X.speakerineDit(sac('regle', REGLES));
      if (!interrompre() && Math.random() < 0.55) { await pause(350); const l = lignesDede(); if (l.length) await X.dedeDit(sac('dede', l), 'content'); }
    },
    dede: async () => {
      const l = lignesDede(); if (!l.length) return TYPES.regle();
      await X.dedeDit(sac('dede', l), 'content');
      if (!interrompre() && Math.random() < 0.3) { await pause(500); await X.speakerineDit(sac('regle', REGLES)); }
    },
    // Dédé et Nina se répondent, se taquinent, se contredisent (repliques2.js : chamailleries). Seules celles dont toutes les phrases de Dédé ont leur voix passent.
    chamaille: async () => {
      const l = ((RP.chamailleries && RP.chamailleries.sk) || []).filter(X.sketchOk).filter(sk => !X.actifs() || !/personne|vide|tout seul/i.test(sk[0]?.d || "")); if (!l.length) return TYPES.sketch();
      await X.jouerSketch(sac('chamaille', l), interrompre);
    },
    sketch: async () => {
      const l = (RP.sketchs || []).filter(X.sketchOk).filter(sk => !X.actifs() ||
        !sk.some(e => /personne dans le tchat|personne n.écrit|stade vide|joue tout seul/i.test(e.d || e.m)));
      if (!l.length) return TYPES.dede();
      await X.jouerSketch(sac('sketch', l), interrompre);
    },
    gag: async () => {
      const V = window.V2;
      if (!V || !V.gags || !V.actif) return TYPES.sketch();
      const ids = ['interview', 'glissade', 'sifflet', 'entrainement'].filter(k => !INTERDITS.has('gag:' + k) && (V.gags.disponible ? V.gags.disponible(k) : true));
      if (!ids.length) return TYPES.sketch();
      const id = sac('gag', ids);
      const sauvee = V.vie && V.vie.occupe;
      const fin = V.gags.jouer(id);
      // un vrai spectateur arrive : on coupe la scène (elle s'arrête au prochain temps mort)
      const garde = setInterval(() => { if (S.file.length > 0 && V.vie) V.vie.occupe = true; }, 300);
      try { await fin; } finally { clearInterval(garde); if (V.vie && !S.file.length && !sauvee) V.vie.occupe = false; }
    },
    chaos: async () => {
      const sp = window.SPECTACLE;
      if (!sp || !sp.chaos || !sp.chaos(null, { direct: true })) return TYPES.sketch();
      const d = sp.dernierChaos || {};
      await pause(1300); // le temps de voir arriver l'animation, puis Nina (ou Dédé et Nina) en parlent
      if (d.sketch) await X.jouerSketch(d.sketch, interrompre);
      else if (d.ligne) await X.speakerineDit(d.ligne);
      await pause(d.sketch || d.ligne ? 1800 : 6500);
    },
    bilan: async () => {
      await X.speakerineDit(phraseBilan());
      if (!interrompre() && Math.random() < 0.5) { await pause(350); const l = lignesDede(); if (l.length) await X.dedeDit(sac('dede', l), 'content'); }
    },
    passants: async () => {
      const n = nb(); if (n < 1) return TYPES.bilan();
      const qui = n === 1 ? 'une personne regarde' : n + ' personnes regardent';
      await X.speakerineDit('Dans le stade, ' + qui + ' le match, et personne n\'écrit encore. Ton pays dans le chat, ça prend deux secondes !', true);
      if (!interrompre()) { const l = voices(RP.passants || []); if (l.length) { await pause(300); await X.dedeDit(sac('passants', l), Math.random() < 0.6 ? 'crie' : 'fache', true); } }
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
    ajoute('vestiaire',vide?11:5,!!banc.length && m-(dernier.vestiaire||0)>42000);
    ajoute('chamaille', vide ? 9 : 5, ((RP.chamailleries && RP.chamailleries.sk) || []).some(X.sketchOk));
    ajoute('sketch', vide ? 6 : 4, (RP.sketchs || []).some(X.sketchOk));
    ajoute('gag', vide ? 5 : 2.2, !!(V && V.actif && V.gags && V.gags.libre && V.gags.libre() && m - dernier.gag > 100000));
    ajoute('chaos', 1.2, !!(window.SPECTACLE && window.SPECTACLE.chaos) && m - dernier.chaos > 130000);
    ajoute('bilan', 1.6, !vide && m - dernier.bilan > 80000 && m - A.debut > 90000);
    ajoute('passants', 2.4, vide && nb() > 0 && m - dernier.passants > 75000);
    // un rappel des règles au moins toutes les 80 secondes
    if (m - dernier.regle > 100000 && A.dernierType !== 'regle' && !INTERDITS.has('type:regle')) return 'regle';
    // et une petite scène (Dédé / Nina / équipe / stade) au moins toutes les 2 min 30 : on choisit alors entre celles qui sont possibles
    if (m - A.debut > 100000 && m - Math.max(dernier.gag, dernier.chaos) > 150000) {
      const sc = p.filter(x => x[0] === 'gag' || x[0] === 'chaos'); if (sc.length) return sc[Math.floor(Math.random() * sc.length)][0];
    }
    let total = p.reduce((s, x) => s + x[1], 0), r = Math.random() * total;
    for (const [id, w] of p) { r -= w; if (r <= 0) return id; }
    return 'dede';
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
