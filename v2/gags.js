// LE SÉLECTIONNEUR — petites scènes comiques entre Dédé et Nina (jamais deux fois la même d'affilée), quand Dédé n'a personne à juger.
// Bulles écrites + bruitages ; aucun effet sur le jeu. Elles s'arrêtent d'elles-mêmes dès qu'un joueur arrive.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.nina || !V2.nina.api || !V2.secrets) return;
  const D = V2.dede, S = V2.secrets, F = V2.nina, A = F.api, N = A.N, { sleep, pick } = V2.vie, snd = V2.snd;
  const G = V2.gags = { dernier: Date.now() - 60000, dernierId: '', enCours: false, actif: true };
  const pas = S.pas, STOP = S.STOP;
  const equipe = m => V2.vie.equipe.forEach(a => { a.mode = m; setTimeout(() => { if (a.mode === m) a.mode = 'trot'; }, 1500); });

  // 1) Nina interviewe Dédé
  async function interview() {
    V2.cam('duo'); D.cesser(); D.mode('idle');
    A.entrer(430, 462, -1); await A.aller(D.x + 52, D.y + 12, 80); N.dir = -1;
    N.parle = true; A.bubble('Dédé, question piège : tu t\'es déjà sélectionné toi-même ?', 3000); await pas(3000); N.parle = false;
    D.mode('lit'); await pas(500); D.mode('scratch'); S.bulle('Chaque matin. Et je me recale à chaque fois.', 3000); D.st.talk = true; await pas(3000); D.st.talk = false;
    snd('rimshot'); V2.public('joie', 1400); await pas(300); snd('rires');
    N.parle = true; A.bubble('Courage, coach.', 1800); D.mode('facepalm'); await pas(2000); N.parle = false;
  }
  // 2) Nina présente « la météo des buts » et glisse
  async function glissade() {
    V2.cam('wide'); D.cesser();
    A.entrer(430, 490, -1); N.parle = true;
    const marche = A.aller(150, 490, 70);
    A.bubble('Et maintenant, la météo des buts : grand soleil sur…', 2800);
    await pas(2300);
    snd('glisse'); N.dest = null; N.bouge = false; N.fall = 1; N.parle = false;
    const peau = V2.mk('div', 'fx', V2.act, `left:${N.x + 6}px;top:${N.y}px;font-size:15px;line-height:1;transform:translate(-50%,-70%);z-index:${Math.round(N.y) - 1}`); peau.textContent = '🍌'; setTimeout(() => peau.remove(), 4200);
    V2.vie.poussiere(N.x, N.y); snd('boing'); D.mode('joy'); await pas(500); snd('rires'); V2.public('joie', 1500);
    D.mode('hips'); S.bulle('Ça, c\'est un tacle !', 2000); await pas(2100);
    N.fall = 0; N.parle = true; A.bubble('Je vais bien !!', 1800); await pas(1900); N.parle = false;
  }
  // 3) Nina emprunte le sifflet
  async function sifflet() {
    V2.cam('duo'); D.cesser(); D.mode('idle');
    A.entrer(430, 462, -1); N.mic = 0; await A.aller(D.x + 50, D.y + 12, 80); N.dir = -1;
    N.parle = true; A.bubble('Prête à siffler ? Passe-moi ça !', 2200); D.mode('shock'); await pas(2200); N.parle = false;
    D.st.talk = true; S.bulle('Pas mon sifflet !', 1800); await pas(1500); D.st.talk = false;
    N.mic = 1; snd('sifflet'); equipe('peur'); await pas(1400);
    D.mode('angry'); S.bulle('NINA !!', 1600); N.parle = true; A.bubble('Quoi ? Hors-jeu.', 1800); snd('rimshot'); await pas(1500);
    N.parle = false; D.mode('hips'); A.aller(430, N.y, 150); D.aller(D.x + 40, D.y + 4, 80); await pas(1600); snd('klaxon');
  }
  // 4) Dédé lance l'entraînement : sifflet, échauffement, jonglage, Nina commente
  async function entrainement() {
    V2.cam('wide'); D.cesser(); D.mode('open'); D.st.talk = true;
    snd('sifflet'); S.bulle('ENTRAÎNEMENT ! Tout le monde s\'échauffe !', 2300); equipe('etire'); await pas(1500); equipe('etire'); await pas(900); D.st.talk = false;
    snd('sifflet'); D.mode('flex'); D.st.talk = true; S.bulle('Maintenant, jonglage !', 1800); equipe('jongle'); await pas(1900); D.st.talk = false;
    A.entrer(430, 490, -1); N.parle = true; A.bubble('Ils s\'entraînent en attendant ton pays 👀', 2600); await A.aller(330, 492, 80); await pas(2500); N.parle = false;
    D.mode('hips'); D.st.talk = true; S.bulle('Les genoux ! Les GENOUX !', 1800); equipe('danse'); snd('rimshot'); await pas(1900); D.st.talk = false;
  }
  const GAGS = { interview, glissade, sifflet, entrainement };
  async function jouer(id) {
    if (G.enCours || F.actif || S.enCours) return;
    G.enCours = true; G.dernier = Date.now(); G.dernierId = id; S.libre(true);
    try { await GAGS[id](); } catch (e) { if (e !== STOP) console.warn(e); }
    finally { A.sortir(); if (D.st.mode !== 'idle') D.mode('idle'); D.st.talk = false; D.cesser(); S.libre(false); V2.cam('wide'); G.enCours = false; if (!V2.vie.occupe) D.aller(180, 446, 70); }
  }
  G.jouer = jouer;
  G.libre = () => libre();
  function libre() { return V2.actif && !document.hidden && !V2.vie.occupe && V2.dedeLibre !== false && !F.actif && !S.enCours && !G.enCours && D.st.mode === 'idle' && !D.st.talk; }
  // une scène toutes les 2 à 3 minutes environ, quand tout est calme
  let prochain = Date.now() + 45000 + Math.random() * 40000;
  setInterval(() => {
    if (!G.actif || Date.now() < prochain || !libre()) return;
    prochain = Date.now() + 110000 + Math.random() * 80000;
    jouer(pick(Object.keys(GAGS).filter(k => k !== G.dernierId)));
  }, 5000);
})();
