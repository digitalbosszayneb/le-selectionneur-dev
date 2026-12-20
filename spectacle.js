// Dédé 2.0 — moments de spectacle (cadeaux, et plus tard conférence de presse, VAR, chaos du stade).
// RÈGLES TikTok : ce sont des réactions SPONTANÉES. Rien n'est annoncé ni promis à l'avance, et aucun cadeau
// ne donne de points, de sélection, de passe-droit ni de victoire. Ce module ne touche jamais aux scores.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const X = () => (window.SELECTION && window.SELECTION.ctx) || null;
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const COUL = ['#ffd23f', '#ff4d6d', '#4dd2ff', '#7dff6b', '#ff9f1c', '#c77dff', '#ffffff'];
  // Animations désactivées depuis la régie (cadeau:merci, chaos:poule, gag:glissade, secret:petryk, type:chamaille…). Mémorisé dans ce navigateur.
  if (!window.INTERDITS) {
    window.INTERDITS = new Set();
    try { JSON.parse(localStorage.getItem('selection.interdits') || '[]').forEach(i => window.INTERDITS.add(String(i))); } catch (e) { /* rien */ }
  }
  const dernierParMoment = {};
  let dernierGlobal = 0;
  const couche = () => $('spectacle');
  const nettoyer = (el, ms) => setTimeout(() => el.remove(), ms);
  const sensible = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Effets visuels ----------
  function feux(salves) {
    const c = couche(); if (!c) return;
    for (let s = 0; s < (salves || 5); s++) setTimeout(() => {
      const x = 160 + Math.random() * 760, y = 330 + Math.random() * 520, coul = hasard(COUL), n = 16;
      for (let i = 0; i < n; i++) {
        const p = document.createElement('div');
        p.className = 'sp-p'; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = i % 3 ? coul : '#fff';
        c.appendChild(p);
        const a = i / n * Math.PI * 2, d = 170 + Math.random() * 130;
        const dur = 1300 + Math.random() * 500;
        p.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 70}px)` }],
          { duration: dur, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
        p.animate([{ opacity: 1, scale: '1.3' }, { opacity: 1, scale: '1', offset: .55 }, { opacity: 0, scale: '.3' }], { duration: dur, easing: 'linear', fill: 'forwards' });
        nettoyer(p, 2000);
      }
    }, s * 380);
  }
  function pluie(emoji, n, ms) {
    const c = couche(); if (!c) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div');
      e.className = 'sp-emo'; e.textContent = emoji; e.style.left = (Math.random() * 980) + 'px'; e.style.top = '-140px'; e.style.fontSize = (70 + Math.random() * 70) + 'px';
      c.appendChild(e);
      const dur = (ms || 3200) + Math.random() * 1200;
      e.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: `translateY(2100px) rotate(${(Math.random() - .5) * 720}deg)`, opacity: 1 }],
        { duration: dur, delay: Math.random() * 1400, easing: 'cubic-bezier(.3,0,.8,1)', fill: 'forwards' });
      nettoyer(e, dur + 1700);
    }
  }
  function faisceaux() {
    const c = couche(); if (!c) return;
    for (let i = 0; i < 5; i++) {
      const b = document.createElement('div');
      b.className = 'sp-beam'; b.style.left = (80 + i * 220) + 'px'; b.style.background = `linear-gradient(${COUL[i]}cc,${COUL[i]}00)`;
      c.appendChild(b);
      b.animate([{ transform: `rotate(${-35 + i * 4}deg)`, opacity: 0 }, { opacity: .9, offset: .2 }, { transform: `rotate(${35 - i * 4}deg)`, opacity: .9, offset: .8 }, { opacity: 0 }],
        { duration: 4200, easing: 'ease-in-out', fill: 'forwards' });
      nettoyer(b, 4400);
    }
    const f = $('flash'); if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  }
  function mascotte() {
    const c = couche(); if (!c) return;
    const e = document.createElement('div');
    e.className = 'sp-emo'; e.textContent = hasard(['🦁', '🐻', '🦄', '🐯']); e.style.top = '1480px'; e.style.left = '0'; e.style.fontSize = '230px';
    c.appendChild(e);
    e.animate([{ transform: 'translate(-300px,0) rotate(-8deg)' }, { transform: 'translate(250px,-90px) rotate(8deg)', offset: .25 }, { transform: 'translate(560px,0) rotate(-8deg)', offset: .5 },
      { transform: 'translate(820px,-90px) rotate(8deg)', offset: .75 }, { transform: 'translate(1350px,0) rotate(0)' }], { duration: 4200, easing: 'ease-in-out', fill: 'forwards' });
    nettoyer(e, 4400);
  }
  function drame() {
    const c = couche(); if (!c) return;
    const d = document.createElement('div');
    d.className = 'sp-drame'; c.appendChild(d);
    d.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 5000, fill: 'forwards' });
    nettoyer(d, 5200);
  }
  function chaise() {
    const x = X(); if (!x) return;
    x.expression('malaise'); x.son('choc');
    setTimeout(() => x.expression('content'), 3000);
  }
  function rouge() {
    const x = X(), c = $('coach'); if (!x || !c) return;
    x.expression('choc'); c.classList.add('rougit');
    setTimeout(() => { c.classList.remove('rougit'); x.expression('content'); }, 3600);
  }

  // ---------- Les moments : niveaux de cadeau (0 petit, 1 moyen, 2 énorme), délai avant de le rejouer, poids ----------
  const MOMENTS = {
    merci: { niv: [0, 1, 2], cd: 4000, poids: 5, jouer: (v) => { const x = X(); x.grandEcran('🙏', 'MERCI ' + String(v.nom || '').toUpperCase().slice(0, 14), 'merci', 2800); x.confettis(25); } },
    donuts: { niv: [0, 1, 2], cd: 45000, poids: 2, jouer: () => { pluie('🍩', 16, 3000); X().son('cadeau'); } },
    danse: { niv: [0, 1], cd: 30000, poids: 2, jouer: () => X().danser() },
    rouge: { niv: [0, 1, 2], cd: 50000, poids: 2, jouer: rouge },
    annonce: { niv: [0, 1, 2], cd: 60000, poids: 2, jouer: () => { X().grandEcran('📢', 'ANNONCE EXCEPTIONNELLE', 'var', 2800); X().son('roulement'); } },
    feux: { niv: [1, 2], cd: 55000, poids: 3, jouer: () => { feux(6); X().son('fanfare'); } },
    lumiere: { niv: [1, 2], cd: 55000, poids: 2, jouer: () => { faisceaux(); X().son('foule'); } },
    mascotte: { niv: [1, 2], cd: 70000, poids: 2, jouer: () => { mascotte(); X().son('foule'); } },
    chaise: { niv: [1, 2], cd: 70000, poids: 3, jouer: chaise },
    declaration: { niv: [1, 2], cd: 90000, poids: 2, jouer: () => { drame(); X().son('roulement'); } },
    ola: { niv: [1, 2], cd: 50000, poids: 2, jouer: () => { X().ola(); X().confettis(40); X().son('foule'); } }
  };
  const niveauDe = d => d >= 199 ? 2 : d >= 10 ? 1 : 0;

  function dialogue(id) {
    const x = X(), S = (window.REPLIQUES || {}).spectacle;
    if (!x || !S || !S[id] || !S[id].length) return;
    const ok = S[id].filter(x.sketchOk);
    if (ok.length) x.annonces.splice(1, 0, { sketch: hasard(ok), expire: Date.now() + 40000 });
  }

  // Un seul salut par série. Jamais de tarif, de promesse ou de montant à l'écran.
  const recus = new Map();
  let dernierSalut = 0;
  function salut(info) {
    const v = info.v, t = Date.now(), c = couche();
    if (!v || !c || !v.id || v.id === 'anonyme' || INTERDITS.has('cadeau:merci')) return;
    if (t - dernierSalut < 3500 || t - (recus.get(v.id) || 0) < 12000) return;
    dernierSalut = t; recus.set(v.id,t);
    if (recus.size > 200) recus.delete(recus.keys().next().value);
    const el = document.createElement('div');
    el.className='salut-donateur';
    el.textContent = (info.g?.emoji || '🎁') + '  Merci ' + String(v.nom).slice(0,20) + ' !';
    c.appendChild(el);
    if (!sensible()) {
      el.animate([{transform:'translateY(16px)',opacity:0},{transform:'translateY(-5px)',opacity:1,offset:.12},
        {transform:'translateY(0)',opacity:1,offset:.20},{opacity:1,offset:.85},{opacity:0}],{duration:3200,fill:'forwards'});
      if (!X().occupe() && !window.V2?.cerem?.enCours) {
        const r = info.g?.emoji;
        if (r==='🌹' && !INTERDITS.has('cadeau:petales')) pluie('🌹',7,1800);
        else if (r==='🍩' && !INTERDITS.has('cadeau:donuts')) pluie('🍩',7,1800);
        else if (window.V2?.vie) V2.vie.eclat(16,['#ffdf67','#fff','#6ff0b8'],183,502,58,900,4);
      }
    }
    nettoyer(el,3300);
  }
  // Un cadeau vient d'arriver : joue (peut-être) un moment. Renvoie true s'il a joué quelque chose.
  function cadeau(info) {
    const x = X(); if (!x || !info) return false;
    salut(info);
    if (x.occupe() || window.V2?.cerem?.enCours) return true;
    const niv = niveauDe(info.diamants || 1), maintenant = Date.now();
    if (sensible()) return true;
    if (niv < 2 && maintenant - dernierGlobal < 9000) return false;
    if (niv === 2 && maintenant - dernierGlobal < 4000) return false;
    if (info.g?.emoji === '🌹' || info.g?.emoji === '🍩') return false;
    if (Math.random() > [0.35, 0.7, 1][niv]) return false;
    const cand = Object.entries(MOMENTS).filter(([id, m]) => m.niv.includes(niv) && maintenant - (dernierParMoment[id] || 0) > m.cd && !INTERDITS.has('cadeau:' + id));
    if (!cand.length) return false;
    let tirage = Math.random() * cand.reduce((a, [, m]) => a + m.poids, 0), choix = cand[0];
    for (const c of cand) { tirage -= c[1].poids; if (tirage <= 0) { choix = c; break; } }
    return jouer(choix[0], info.v, niv);
  }
  // Joue un moment précis (régie privée, tests) ou celui choisi par cadeau()
  function jouer(id, v, niv) {
    if (v?.nom === 'Test' && !v.id && !X()?.demo) return false;
    const x = X(), m = MOMENTS[id]; if (!x || !m || INTERDITS.has('cadeau:' + id)) return false;
    const maintenant = Date.now();
    dernierGlobal = maintenant; dernierParMoment[id] = maintenant;
    try { m.jouer(v || { nom: 'Test' }); } catch (e) { console.warn('spectacle', id, e); return false; }
    // Le dialogue Dédé / Nina vient juste après le merci (plus souvent pour les gros cadeaux)
    if (x.annonces.length < 4 && Math.random() < [0.4, 0.75, 1][niv == null ? 1 : niv]) dialogue(id);
    return true;
  }
  window.SPECTACLE = { cadeau, jouer, liste: () => [...Object.keys(MOMENTS),'petales'], feux, pluie, faisceaux, mascotte, drame };
})();
