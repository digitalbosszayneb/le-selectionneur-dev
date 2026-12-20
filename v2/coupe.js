// LE SÉLECTIONNEUR — la victoire d'un pays : plein écran sur l'écran géant, joueurs en maillot du vainqueur, remise de la coupe par Dédé,
// feux d'artifice, public en folie, Nina interviewe le capitaine. Aucun point : c'est uniquement la fête de fin de match.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.tableau) return;
  const { mk, act, jh } = V2, D = V2.dede, V = V2.vie, { sleep, rnd, pick } = V;
  const nom = c => (window.SELECTION && SELECTION.ctx && SELECTION.ctx.nomPays && SELECTION.ctx.nomPays(c)) || c;
  const C = V2.cerem = { enCours: false };
  const jv = mk('div', '', jh); jv.id = 'jv';
  const tween = (el, x0, y0, x1, y1, dur, arc) => new Promise(res => { let t = 0; const f = (tt, dt) => { t += dt; const p = Math.min(1, t / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; el.style.left = (x0 + (x1 - x0) * e) + 'px'; el.style.top = (y0 + (y1 - y0) * e - 4 * arc * p * (1 - p)) + 'px'; if (p >= 1) { V2.tick.splice(V2.tick.indexOf(f), 1); res(); } }; V2.tick.push(f); });

  V2.coupe = async function (code, n, mvp, fin) {
    if (V2.finMatch) V2.finMatch();
    const M = window.MUSIQUE; if (M) { M.mode('chaud'); setTimeout(() => M.mode('calme'), 16000); }
    if (V2.tableau.majCoupe) setTimeout(V2.tableau.majCoupe, 400);
    // 1) l'écran géant : victoire
    jv.innerHTML = `<small>${fin ? 'DERNIER MATCH · ' : ''}VICTOIRE</small><div class="vl"><span class="tr">🏆</span><img src="drapeaux/${code}.svg" alt=""><span class="tr">🏆</span></div><b></b><em></em>`;
    jv.querySelector('b').textContent = nom(code).toUpperCase();
    jv.querySelector('em').textContent = (n > 1 ? n + 'e victoire de la journée' : '1re victoire de la journée') + (mvp && mvp.nom ? ' · MVP : ' + mvp.nom : '');
    jv.className = 'on'; setTimeout(() => { jv.className = ''; }, 9000);
    if (C.enCours) return; C.enCours = true;
    const E = V.equipe, libre = !V.occupe, S = V2.secrets, els = [];
    try {
      V.arreterPasses(); E.forEach(a => a.habiller(code));
      V2.snd && V2.snd('coupe');
      V.pub.joie(9000, true); V.pub.drapeaux([code], 11000); V.pub.fumi(9);
      if (libre) { V2.cam('duo'); S.libre(true); D.cesser(); }
      // 2) les cinq joueurs en maillot du pays courent au centre
      const X = [112, 146, 180, 214, 248]; E.forEach((a, i) => { a.mode = 'trot'; a.aller(X[i], 474 + (i % 2) * 12, true, 125); });
      for (let i = 0; i < 5; i++) setTimeout(() => V.eclat(46, ['#ffd23a', '#fff', '#ff4b5c', '#4b9bff', '#6ff0b8'], rnd(50, 310), rnd(110, 250), 130, 1900, 6), 500 + i * 700);
      await sleep(2300);
      E.forEach(a => { a.mode = 'joie'; });
      const cap = E[2];
      // 3) Dédé apporte la coupe et la remet au capitaine
      if (libre) { D.mode('open'); D.aller(cap.x + 40, cap.y + 24, 80); }
      const coupe = mk('div', 'fx', act, `left:${D.x}px;top:${D.y - 60}px;font-size:34px;line-height:1;transform:translate(-50%,-100%);filter:drop-shadow(0 0 10px #ffd23a);z-index:4500`); coupe.textContent = '🏆'; els.push(coupe);
      await sleep(libre ? 1500 : 200);
      await tween(coupe, libre ? D.x : cap.x - 30, libre ? D.y - 70 : cap.y - 80, cap.x, cap.y - 86 * V2.depth(cap.y), .9, 36);
      cap.mode = 'joie'; cap.sauter(22, 6); V2.snd && V2.snd('cri'); V2.secousse(.5);
      if (libre) { D.mode('clap'); D.st.talk = false; S.bulle('Bravo ' + nom(code) + ' !', 2400); }
      V.pub.fumi(5);
      let k = 0; const hold = (t, dt) => { k += dt; coupe.style.left = cap.x + 'px'; coupe.style.top = (cap.y - 86 * V2.depth(cap.y) - Math.abs(Math.sin(k * 5)) * 7) + 'px'; }; V2.tick.push(hold);
      els.push({ remove() { const i = V2.tick.indexOf(hold); if (i >= 0) V2.tick.splice(i, 1); } });
      for (let i = 0; i < 4; i++) setTimeout(() => V.eclat(50, ['#ffd23a', '#fff', '#ff4b5c', '#4b9bff'], cap.x + rnd(-80, 80), cap.y - rnd(100, 220), 150, 2000, 6), i * 800);
      await sleep(3400);
      // 4) Nina interviewe le capitaine
      const A = V2.nina.api, N = A.N;
      if (libre && !V.occupe && !V2.nina.actif) {
        A.entrer(430, cap.y + 10, -1); await A.aller(cap.x + 56, cap.y + 10, 90); N.dir = -1; N.parle = true;
        A.bubble('Capitaine, un mot pour ' + nom(code) + ' ?', 2600); await sleep(2600); N.parle = false;
        cap.dire(pick(['C\'est pour tous nos supporters !', 'Merci à tout le chat, vous êtes incroyables !', 'On l\'a fait ensemble !']), 3000); cap.mode = 'salue'; await sleep(3000);
        A.sortir();
      } else await sleep(1500);
    } catch (e) { console.warn(e); }
    finally {
      els.forEach(e => e.remove && e.remove()); if (V2.nina.api) V2.nina.api.sortir();
      E.forEach(a => { a.mode = 'trot'; }); V.reprise();
      if (libre && V2.dedeLibre === false) { S.libre(false); D.mode('idle'); D.aller(180, 446, 70); }
      V2.cam('wide'); C.enCours = false;
    }
  };
})();
