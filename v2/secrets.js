// LE SÉLECTIONNEUR — animations secrètes déclenchées par des commentaires (gratuites).
// Règles : aucun effet sur le jeu (ni points, ni sélection, ni VIP) ; jamais annoncées à l'avance ; jamais promises en échange d'un cadeau,
// d'un abonnement ou d'un partage ; elles ne se lancent que si Dédé n'a personne à juger. Dialogues synchronisés avec les autres annonces.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.vie) return;
  const { mk, im, act, fxl, depth } = V2, D = V2.dede, { sleep, rnd, pick } = V2.vie;
  const S = V2.secrets = { dernier: 0, enCours: false, cd: {}, actif: true, nbJoues: 0 };
  const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0400-\u04ff\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Error('stop');
  const pas = async ms => { await sleep(ms); if (V2.vie.occupe) throw STOP; };

  const direCoach = t => window.SELECTION.ctx.dedeDit(t,'content');
  // bulle écrite au-dessus de Dédé
  let bd = null, bdT = 0;
  const bulleDede = (txt, ms) => {
    if (bd) bd.remove(); const b = bd = mk('div', 'bulle2 h', act); b.textContent = txt; const my = ++bdT;
    const suivre = () => { if (bd !== b) return; const s = V2.BASE * depth(D.y); b.style.left = D.x + 'px'; b.style.top = (D.y - 830 * s - 6) + 'px'; b.style.zIndex = 4000; requestAnimationFrame(suivre); }; suivre();
    setTimeout(() => { if (bd === b) { b.remove(); bd = null; } }, ms || 2600);
  };
  const libre = on => { V2.dedeLibre = !on; if (!on) D.st.base = null; };

  // objet qui vole (parabole)
  const voler = (elem, x0, y0, x1, y1, dur, arc, sc) => new Promise(res => {
    let t = 0; const f = (tt, dt) => {
      t += dt; const p = Math.min(1, t / dur), x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p, z = 4 * arc * p * (1 - p), s = V2.BASE * depth(y) * sc;
      elem.style.left = x + 'px'; elem.style.top = (y - z) + 'px'; elem.style.zIndex = Math.round(y) + 2; elem.style.transform = `scale(${s}) rotate(${p * 540}deg)`;
      if (p >= 1) { V2.tick.splice(V2.tick.indexOf(f), 1); res(); }
    }; V2.tick.push(f);
  });

  // ---------------------------------------------------------------- Petryk : le lièvre qui ignore tout le monde
  async function petryk() {
    const els = [];
    try {
      libre(true); V2.cam('duo'); D.cesser();
      const lv = mk('div', 'act', act); els.push(lv); lv.style.zIndex = 470;
      mk('div', 'sh', lv, 'left:-30px;top:-6px;width:60px;height:12px');
      const sit = im('lievre', lv, 'left:-60px;top:-132px;width:120px;height:132px'), sau = im('lievre_saut', lv, 'left:-84px;top:-130px;width:168px;height:130px;display:none');
      const H = { x: 450, y: 486, z: 0, dir: -1 };
      const pose = air => { sit.style.display = air ? 'none' : 'block'; sau.style.display = air ? 'block' : 'none'; };
      const draw = () => { const s = V2.BASE * depth(H.y) * 1.05; lv.style.left = H.x + 'px'; lv.style.top = (H.y - H.z) + 'px'; lv.style.zIndex = Math.round(H.y) + 1; lv.style.transform = `scale(${s * -H.dir},${s})`; };
      const loop = () => { draw(); }; V2.tick.push(loop); els.push({ remove() { const i = V2.tick.indexOf(loop); if (i >= 0) V2.tick.splice(i, 1); } });
      const saut = (x1, y1, dur) => new Promise(res => { pose(true); H.dir = x1 > H.x ? 1 : -1; const x0 = H.x, y0 = H.y; let t = 0; const f = (tt, dt) => { t += dt; const p = Math.min(1, t / dur); H.x = x0 + (x1 - x0) * p; H.y = y0 + (y1 - y0) * p; H.z = 4 * 22 * p * (1 - p); if (p >= 1) { V2.tick.splice(V2.tick.indexOf(f), 1); H.z = 0; pose(false); res(); } }; V2.tick.push(f); });
      const marche = async (x1, y1, n) => { const x0 = H.x, y0 = H.y; for (let i = 1; i <= n; i++) { await saut(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .42); await pas(170); } };
      D.mode('open'); await D.aller(200, 446, 60); await direCoach('Petryk ? Petryk !', 2200);
      D.viser(300, 470); await pas(900);
      const entree = marche(300, 490, 4).catch(() => { });      // le lièvre entre à droite
      await pas(1600); D.cesser();
      // Dédé lance le chou
      const chou = mk('div', 'ballon', act); els.push(chou); im('capusta', chou, 'left:-32px;top:-60px;width:64px;height:64px');
      await direCoach('Capusta ! Viens, Petryk !', 2200); D.mode('clap'); await pas(500); D.mode('open');
      await voler(chou, D.x + 8, D.y - 10, 250, 494, .7, 38, 1.7); D.mode('idle');
      await pas(700); await entree;
      await marche(238, 492, 2);                               // il passe devant le chou sans un regard
      await pas(250); H.dir = 1; await pas(1000);              // il s'assoit, de dos à Dédé
      D.mode('shock'); await pas(650); D.mode('shrug'); await direCoach('…Il m\'ignore.', 2400); V2.public('joie', 1500); V2.snd('rires');
      EQUIPEreg('regarde');
      await pas(2300);
      await marche(-60, 480, 8);                               // et il repart, tranquille
      D.mode('idle');
    } catch (e) { if (e !== STOP) throw e; }
    finally { els.forEach(e => e.remove && e.remove()); if (bd) { bd.remove(); bd = null; } D.cesser(); if (D.st.mode !== 'idle') D.mode('idle'); libre(false); V2.cam('wide'); }
  }
  S.bulle = bulleDede; S.libre = libre; S.pas = pas; S.STOP = STOP;
  const EQUIPEreg = m => { V2.vie.equipe.forEach(a => { a.mode = m; setTimeout(() => { if (a.mode === m) a.mode = 'trot'; }, 2400); }); };

  // ---------------------------------------------------------------- « Le football, il a changé »
  let jx = null;
  async function footChange() {
    const billets = [];
    try {
      libre(true); V2.cam('dede'); D.cesser();
      if (!jx) { jx = mk('div', '', V2.jh); jx.id = 'jx'; jx.innerHTML = '<small>CONFÉRENCE DE PRESSE</small><b>« LE FOOTBALL,<br>IL A CHANGÉ »</b>'; }
      D.mode('open'); await D.aller(180, 446, 60);
      for (let i = 0; i < 3; i++) { V2.white.style.transition = 'opacity .06s'; V2.white.style.opacity = .55; await sleep(70); V2.white.style.transition = 'opacity .25s'; V2.white.style.opacity = 0; await sleep(190); }
      jx.classList.add('on'); V2.root.classList.add('chaud'); V2.snd('applaus', 1); D.mode('shrug'); D.st.talk = true; await direCoach('Le football… il a changé.', 2800);
      EQUIPEreg('regarde');
      // pluie de billets
      for (let i = 0; i < 46; i++) setTimeout(() => {
        const x = rnd(10, 350), b = mk('div', 'fx billet', fxl, `left:${x}px;top:-10px;`); b.innerHTML = '<i></i>'; billets.push(b);
        b.animate([{ transform: 'translateY(0) rotate(0) scaleX(1)', opacity: 1 }, { transform: `translateY(${rnd(300, 520)}px) rotate(${rnd(-340, 340)}deg) scaleX(-1)`, opacity: 1, offset: .85 }, { opacity: 0, transform: `translateY(${rnd(520, 560)}px) rotate(${rnd(-340, 340)}deg)` }], { duration: rnd(2300, 3600), easing: 'ease-in' }).onfinish = () => b.remove();
      }, i * 90);
      await pas(3100); D.st.talk = false; D.mode('open');
      await direCoach('Voilà. Je n\'ai rien d\'autre à dire.', 2400);
      await pas(2600); jx.classList.remove('on');
    } catch (e) { if (e !== STOP) throw e; }
    finally { D.st.talk = false; if (jx) jx.classList.remove('on'); billets.forEach(b => b.remove()); V2.root.classList.remove('chaud'); if (bd) { bd.remove(); bd = null; } if (D.st.mode !== 'idle') D.mode('idle'); libre(false); V2.cam('wide'); }
  }

  // ---------------------------------------------------------------- « Papa Frita » : gag de frites (référence neutre, sans contenu sensible)
  async function papaFrita() {
    const frites = [], A = V2.nina.api, N = A.N;
    try {
      libre(true); V2.cam('duo'); D.cesser(); D.mode('open'); D.st.talk = true; await direCoach('Papa Frita ! Qui a faim ?!', 2600);
      V2.snd('klaxon');
      for (let i = 0; i < 26; i++) setTimeout(() => {
        const b = mk('div', 'fx', fxl, `left:${rnd(10, 350)}px;top:-12px;font-size:${rnd(15, 22)}px;line-height:1`); b.textContent = '🍟'; frites.push(b);
        b.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(${rnd(360, 520)}px) rotate(${rnd(-300, 300)}deg)`, opacity: 1, offset: .88 }, { opacity: 0, transform: `translateY(${rnd(520, 560)}px)` }], { duration: rnd(2200, 3400), easing: 'ease-in' }).onfinish = () => b.remove();
      }, i * 110);
      V2.public('joie', 2200); await pas(2600); D.st.talk = false;
      A.entrer(430, 466, -1); await A.aller(D.x + 52, D.y + 12, 90); N.dir = -1; N.mic = 0;
      await A.dire('Je goûte juste. Un peu de sel ?'); V2.snd('miam'); D.mode('shrug'); await pas(2500); N.parle = false;
      D.st.talk = true; await direCoach('Hé ! C\'étaient les miennes !', 2000); D.mode('angry'); await pas(1900);
    } catch (e) { if (e !== STOP) throw e; }
    finally { D.st.talk = false; frites.forEach(b => b.remove()); A.sortir(); if (bd) { bd.remove(); bd = null; } if (D.st.mode !== 'idle') D.mode('idle'); libre(false); V2.cam('wide'); }
  }

  // ---------------------------------------------------------------- le registre (Papa Frita reste éteint tant que sa référence n'est pas confirmée)
  const SECRETS = [
    { id: 'petryk', actif: false, cd: 90000, re: /\bpetr[iy]k\b|\bcapusta\b|\bpetrique\b|петрик|капусточк/, go: petryk },
    { id: 'football', actif: true, cd: 90000, re: /\b(le )?(football|foot) (il )?a change\b|\bil a change\b.*\bfoot/, go: footChange },
    { id: 'papafrita', actif: false, cd: 90000, re: /\bpapa ?frita\b/, go: papaFrita }
  ];
  S.liste = () => SECRETS.map(s => s.id);
  V2.commentaire = function (texte) {
    if (!S.actif || S.enCours || !V2.actif) return;
    const t = norm(texte); if (!t || t.length > 90) return;
    const n = Date.now();
    if (n - S.dernier < 25000) return;
    for (const s of SECRETS) {
      if (!s.actif || !s.go || INTERDITS.has('secret:' + s.id) || !s.re.test(t)) continue;
      if (n - (S.cd[s.id] || 0) < s.cd) return;
      if (V2.vie.occupe || V2.dedeLibre === false || V2.nina.actif || D.st.talk || D.st.mode !== 'idle') return; // jamais pendant un jugement
      S.enCours = true; S.dernier = n; S.cd[s.id] = n; S.nbJoues++;
      s.go().catch(() => { }).finally(() => { S.enCours = false; });
      return;
    }
  };
  S.jouer = id => { const s = SECRETS.find(x => x.id === id); if (!s || !s.go) return; S.enCours = true; s.go().catch(() => { }).finally(() => { S.enCours = false; }); };
})();
