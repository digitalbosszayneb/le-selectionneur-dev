// LE SÉLECTIONNEUR — petites scènes comiques entre Dédé et Nina (jamais deux fois la même d'affilée), quand Dédé n'a personne à juger.
// Bulles écrites + bruitages ; aucun effet sur le jeu. Elles s'arrêtent d'elles-mêmes dès qu'un joueur arrive.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.nina || !V2.nina.api || !V2.secrets) return;
  const D = V2.dede, S = V2.secrets, F = V2.nina, A = F.api, N = A.N, { sleep, pick } = V2.vie, snd = V2.snd;
  // Les petites scènes où Nina entre sur le terrain sont coupées par défaut (Nina parle depuis son studio) ; window.NINA_TERRAIN = true les remet
  const G = V2.gags = { dernier: Date.now() - 60000, dernierId: '', enCours: false, actif: window.NINA_TERRAIN === true };
  const pas = S.pas, STOP = S.STOP;
  const ninaDit = t => A.dire(t);
  async function dedeDit(t, pose) {
    if (pose) D.mode(pose);
    await window.SELECTION.ctx.dedeDit(t, 'content');
    await pas(150);
  }
  const equipe = m => V2.vie.equipe.forEach(a => { a.mode = m; setTimeout(() => { if (a.mode === m) a.mode = 'trot'; }, 1500); });

  // 1) Nina interviewe Dédé
  async function interview() {
    V2.cam('duo'); D.cesser(); D.mode('idle');
    A.entrer(430, 462, -1); await A.aller(D.x + 52, D.y + 12, 80); N.dir = -1;
    await ninaDit('Dédé, question piège : tu t\'es déjà sélectionné toi-même ?');
    D.mode('lit'); await pas(500); await dedeDit('C\'est ma tactique !', 'scratch', 2800);
    snd('rimshot'); V2.public('joie', 1400); await pas(300); snd('rires');
    D.mode('facepalm'); await ninaDit('Courage, coach.');
  }
  // 2) Nina présente « la météo des buts » et glisse (désactivé par défaut)
  async function glissade() {
    V2.cam('wide'); D.cesser();
    A.entrer(430, 490, -1);
    const marche = A.aller(150, 490, 70);
    await ninaDit('Et maintenant, la météo des buts : grand soleil sur…');
    snd('glisse'); N.dest = null; N.bouge = false; N.fall = 1; N.parle = false;
    const peau = V2.mk('div', 'fx', V2.act, `left:${N.x + 6}px;top:${N.y}px;font-size:15px;line-height:1;transform:translate(-50%,-70%);z-index:${Math.round(N.y) - 1}`); peau.textContent = '🍌'; setTimeout(() => peau.remove(), 4200);
    V2.vie.poussiere(N.x, N.y); snd('boing'); D.mode('joy'); await pas(500); snd('rires'); V2.public('joie', 1500);
    await dedeDit('Ça, c\'est un tacle !', 'hips', 2000);
    N.fall = 0; await ninaDit('Je vais très bien, merci de ta sollicitude, coach.');
  }
  // 3) Nina emprunte le sifflet
  async function sifflet() {
    V2.cam('duo'); D.cesser(); D.mode('idle');
    A.entrer(430, 462, -1); N.mic = 0; await A.aller(D.x + 50, D.y + 12, 80); N.dir = -1;
    D.mode('shock'); await ninaDit('Coach, je peux essayer ton sifflet ? Juste une fois.');
    await dedeDit('Pas mon sifflet !', 'shock', 1800);
    N.mic = 1; snd('sifflet'); equipe('peur'); await pas(1400);
    D.mode('angry'); await dedeDit('Nina, rends-moi ça tout de suite !', 'angry', 2200); snd('rimshot'); await ninaDit('Quoi ? Hors-jeu.');
    D.mode('hips'); A.aller(430, N.y, 150); D.aller(D.x + 40, D.y + 4, 80); await pas(1600); snd('klaxon');
  }
  // 4) Dédé lance l'entraînement : sifflet, échauffement, jonglage, Nina commente
  async function entrainement() {
    V2.cam('wide'); D.cesser(); D.mode('open'); snd('sifflet'); equipe('etire');
    await dedeDit('Entraînement ! Tout le monde s\'échauffe !', 'open', 2300); equipe('etire');
    snd('sifflet'); D.mode('flex'); equipe('jongle'); await pas(1600);
    A.entrer(430, 490, -1); const v = A.aller(330, 492, 80); await ninaDit('Ils s\'entraînent pendant que le tchat choisit son pays. Moi, je chronomètre.'); await v;
    D.mode('hips'); equipe('danse'); snd('rimshot'); await dedeDit('Les genoux ! Les genoux, bon sang !', 'hips', 2000);
  }
  const GAGS = { interview, sifflet, entrainement };
  async function jouer(id) {
    if (!GAGS[id] || G.enCours || F.actif || S.enCours || INTERDITS.has('gag:' + id)) return;
    G.enCours = true; G.dernier = Date.now(); G.dernierId = id; S.libre(true);
    try { await GAGS[id](); } catch (e) { if (e !== STOP) console.warn(e); }
    finally { A.sortir(); if (D.st.mode !== 'idle') D.mode('idle'); D.st.talk = false; D.cesser(); S.libre(false); V2.cam('wide'); G.enCours = false; if (!V2.vie.occupe) D.aller(180, 408, 70); }
  }
  G.jouer = jouer;
  G.libre = () => libre();
  G.liste = () => Object.keys(GAGS);
  function libre() { return V2.actif && !document.hidden && !V2.vie.occupe && V2.dedeLibre !== false && !F.actif && !S.enCours && !G.enCours && D.st.mode === 'idle' && !D.st.talk; }
  // une scène toutes les 2 à 3 minutes environ, quand tout est calme
  let prochain = Date.now() + 45000 + Math.random() * 40000;
  setInterval(() => {
    if (!G.actif || Date.now() < prochain || !libre()) return;
    prochain = Date.now() + 110000 + Math.random() * 80000;
    jouer(pick(Object.keys(GAGS).filter(k => k !== G.dernierId)));
  }, 5000);
})();
