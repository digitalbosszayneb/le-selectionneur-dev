// LE SÉLECTIONNEUR — Nina sur le terrain : elle entre avec son micro, interviewe un joueur qui vient d'être sélectionné, puis repart.
// (Nina dans son studio reste la voix du jeu ; ici c'est la même speakerine en pied. Bulles écrites : aucune voix en plus, donc rien ne se chevauche.)
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.vie) return;
  const { mk, im, act, depth } = V2, D = V2.dede, { sleep, rnd, pick } = V2.vie;
  const BASEN = .138;
  const F = V2.nina; F.actif = false; F.dernier = 0; F.proba = window.NINA_TERRAIN === true ? .3 : 0; // 0 : Nina n'entre plus sur le terrain pour interviewer un joueur (elle parle depuis son studio)

  // ---- la marionnette (pieds = origine ; coordonnées du buste de la maquette décalées de (-140,-746)) ----
  const el = mk('div', 'act', act); el.style.visibility = 'hidden'; el.style.zIndex = 400;
  mk('div', 'sh', el, 'left:-40px;top:-8px;width:80px;height:16px');
  const flip = mk('div', '', el, 'left:0;top:0;width:0;height:0');
  const rig = mk('div', '', flip, 'left:0;top:0;width:0;height:0;transform-origin:0 0');
  const piece = (par, name, l, t, w, h, ox, oy, mir) => {
    const wr = mk('div', '', par, `left:${l}px;top:${t}px;width:${w}px;height:${h}px;transform-origin:${ox}px ${oy}px`);
    const i = im(name, wr, `left:0;top:0;width:${w}px;height:${h}px;display:block${mir ? ';transform:scaleX(-1)' : ''}`); return { wr, i };
  };
  const jg = piece(rig, 'n_leg', -84, -252, 84, 252, 42, 8, false);
  const jd = piece(rig, 'n_leg', 0, -252, 84, 252, 42, 8, true);
  const tor = mk('div', '', rig, 'left:0;top:-246px;width:0;height:0;transform-origin:0 0');
  im('n_hairb', tor, 'left:-140px;top:-500px');
  im('n_body', tor, 'left:-140px;top:-316px');
  im('n_hem', tor, 'left:-140px;top:-126px');
  // bras libre (à gauche) et bras du micro (à droite) ; épaules à (34,266) et (246,266) dans le buste
  const bras = (sx, nomAvant, side) => {
    const u = piece(tor, 'n_uarm', sx - 140 - 32, -228 - 18, 64, 150, 32, 18, false);
    const f = piece(u.wr, nomAvant, 4, 128, 56, nomAvant === 'n_farmmic' ? 250 : 180, 28, 12, false);
    return { u: u.wr, f: f.wr };
  };
  const bg = bras(46, 'n_farm', -1), bm = bras(234, 'n_farmmic', 1);
  const head = mk('div', '', tor, 'left:-100px;top:-494px;width:200px;height:230px;transform-origin:100px 200px');
  im('n_head', head, 'left:0;top:0');
  const mc = im('n_m_c', head, 'left:50px;top:148px'), mo = im('n_m_o', head, 'left:50px;top:146px;display:none'), bl = im('n_blink', head, 'left:0;top:0;display:none');
  im('n_front', head, 'left:-40px;top:-8px');

  const N = { x: 430, y: 520, dir: -1, bouge: false, cyc: 0, dest: null, parle: false, mic: 0, vx: 0, ph: 0 };
  F.corps = N;
  let bulle = null;
  const etiq = mk('div', 'nom', act); etiq.textContent = '🎤 NINA · INTERVIEW'; etiq.style.display = 'none';
  const bubble = (txt, ms) => {
    if (bulle) bulle.remove();
    const b = bulle = mk('div', 'bulle2 h n', act); b.textContent = txt;
    setTimeout(() => { if (bulle === b) { b.remove(); bulle = null; } }, ms || 3000);
  };
  const aller = (x, y, v) => new Promise(res => { if (N.dest && N.dest.res) N.dest.res(); N.dest = { x, y, v: v || 70, res }; });

  const lerp = (a, b, k) => a + (b - a) * k;
  const C = { la: 4, lf: 10, ma: 4, mf: 10, ll: 0, rl: 0, tl: 0, by: 0, hd: 0, hy: 0 };
  V2.tick.push((t, dt) => {
    if (!F.actif) return;
    // déplacement
    if (N.dest) {
      const d = N.dest, dx = d.x - N.x, dy = d.y - N.y, n = Math.hypot(dx, dy), v = d.v * Math.max(.6, depth(N.y));
      if (n < 2.5) { const r = d.res; N.dest = null; N.bouge = false; N.vx = 0; if (r) r(); }
      else { const s = Math.min(n, v * dt); N.x += dx / n * s; N.y += dy / n * s; N.vx = dx / n; N.bouge = true; N.cyc += dt * 9; }
    }
    const g = Math.sin(N.cyc), T = { la: 4, lf: 10, ma: 4, mf: 10, ll: 0, rl: 0, tl: 0, by: 0, hd: Math.sin(t * 1.1) * 2, hy: 0 };
    const sg = N.dir;                       // sens vers lequel elle regarde
    if (N.bouge) {
      T.ll = 18 * g; T.rl = -18 * g; T.by = -Math.abs(Math.sin(N.cyc)) * 7; T.la = 6 + 18 * g; T.lf = 16; T.tl = N.vx * 2.4;
      T.ma = -22; T.mf = -72;               // le micro reste levé devant elle
    } else {
      T.by = Math.sin(t * 2) * -1.2;
      if (N.mic) { T.ma = -18; T.mf = -92 - 5 * Math.sin(t * 3); }
      else { T.ma = -4; T.mf = -8; }
      if (N.parle) { T.la = 12 + 10 * Math.sin(t * 3.1); T.lf = 24 + 18 * Math.sin(t * 2.6 + 1); T.hd += 3 * Math.sin(t * 5); }
      else { T.la = 4 + Math.sin(t * 1.3) * 2; T.lf = 10; }
    }
    const k = Math.min(1, dt * 12); for (const q in C) C[q] = lerp(C[q], T[q], k);
    const s = BASEN * depth(N.y);
    el.style.left = N.x + 'px'; el.style.top = N.y + 'px'; el.style.zIndex = Math.round(N.y);
    flip.style.transform = `scaleX(${N.dir})`;
    N._f = (N._f || 0) + ((N.fall || 0) - (N._f || 0)) * Math.min(1, dt * 10);
    rig.style.transform = `scale(${s}) rotate(${N._f * 86 * N.dir}deg)`;
    jg.wr.style.transform = `rotate(${C.ll}deg)`; jd.wr.style.transform = `rotate(${C.rl}deg)`;
    tor.style.transform = `translateY(${C.by}px) rotate(${C.tl}deg)`;
    bg.u.style.transform = `rotate(${C.la}deg)`; bg.f.style.transform = `rotate(${C.lf}deg)`;
    bm.u.style.transform = `rotate(${C.ma}deg)`; bm.f.style.transform = `rotate(${C.mf}deg)`;
    head.style.transform = `rotate(${C.hd}deg)`;
    const open = N.parle && (F.ouverture ?? 0) > .09;
    mc.style.display = open ? 'none' : 'block'; mo.style.display = open ? 'block' : 'none'; bl.style.display = V2.nina.blink ? 'block' : 'none';
    etiq.style.display = F.actif ? '' : 'none';
    if (F.actif) { etiq.style.left = N.x + 'px'; etiq.style.top = (N.y + 3) + 'px'; etiq.style.zIndex = Math.round(N.y) + 1; etiq.style.transform = `translate(-50%,0) scale(${Math.max(.75, depth(N.y) * .82)})`; etiq.style.transformOrigin = '50% 0'; }
    if (bulle) { bulle.style.left = N.x + 'px'; bulle.style.top = (N.y - 740 * s - 8) + 'px'; bulle.style.zIndex = 4000; }
  });

  // ---- l'interview ----
  const QUESTIONS = ['Bravo, tu es sélectionné ! Qu\'est-ce que tu ressens ?', 'Dédé t\'a choisi ! Tu t\'y attendais ?', 'Un mot pour tes supporters ?', 'Alors, ça fait quoi d\'entrer sur le terrain ?'];
  const QUESTION_RAISON = ['Dis-nous : pourquoi ce pays ?', 'Pourquoi as-tu choisi cette équipe ?'];
  let entretien = null;
  V2.repondre = (v,texte) => {
    if (!entretien || v.id !== entretien.id || entretien.rep || !propre(texte)) return;
    if (/https?|www|@|[0-9]{4}/i.test(texte)) return;
    entretien.rep = court(texte,64);
  };
  const FIN = ['Merci à toi ! Bonne chance !', 'Super ! À tout de suite !', 'Merci ! Et on applaudit !'];
  const court = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
  const propre = t => { try { const S = window.SELECTION && window.SELECTION.ctx; return !!t && t.length > 2 && !(S && S.grossier && S.grossier(t)); } catch (x) { return false; } };

  const REACTIONS = ['Voilà qui est clair !', 'Dédé va adorer. Ou pas.', 'Une réponse de champion. Ou presque.', 'Le coach prend des notes. Enfin, il dessine une moustache.', 'Ça, c\'est de la motivation !', 'Merci ! Et on applaudit ce courage !',
    'Franchement, c\'est mieux que ce que Dédé aurait dit.', 'Je transmets au coach. Il fait semblant de comprendre.', 'Direct, simple, efficace. Tout ce que Dédé n\'est pas.', 'Dédé, tu as entendu ? Non, il regarde ses chaussures.', 'Merci pour la franchise. Ça change des excuses du coach.', 'Et voilà : un joueur qui sait pourquoi il est là. Dédé, prends des notes !'];
  // Des réactions qui répondent vraiment à ce qui vient d'être dit, sinon une phrase tirée sans répéter les dernières
  const SUR_MESURE = [
    [/maman|mere|famille|papa|frere|soeur/, 'Les familles, toujours les premières supportrices ! Dédé, lui, n\'a que son sifflet.'],
    [/gardien|gardienne|arret|cage/, 'Un gardien ! Dédé en cherche un depuis qu\'il a recalé la plante verte.'],
    [/vite|cours|rapide|sprint/, 'Rapide, en plus ! Dédé va devoir courir pour suivre.'],
    [/but|marque|tire|penalty|lucarne/, 'Il veut marquer ! Dédé, tu notes, ou tu dessines encore ?'],
    [/danse|celebr|dribl|pont/, 'Du spectacle ! Dédé prépare déjà sa danse. Personne ne l\'a demandé.'],
    [/dormir|sieste|banc|repos/, 'Dormir sur le banc : le plan de carrière du coach aussi.'],
    [/manger|repas|cafe|gouter|pizza|gateau/, 'On parle nourriture ! Dédé vient de lever la tête.']
  ];
  const dernieresReactions = [];
  function reactionPour(rep) {
    const t = String(rep || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const sm = SUR_MESURE.filter(([re, txt]) => re.test(t) && !dernieresReactions.includes(txt));
    const l = sm.length ? sm.map(x => x[1]) : REACTIONS.filter(x => !dernieresReactions.includes(x));
    const r = l[Math.floor(Math.random() * l.length)] || REACTIONS[0];
    dernieresReactions.push(r); if (dernieresReactions.length > 5) dernieresReactions.shift();
    return r;
  }
  const prep = t => { try { const x = window.SELECTION && window.SELECTION.ctx; if (x && x.ninaPrepare) x.ninaPrepare(t); } catch (e) { /* rien */ } };
  async function dire(txt) {
    try {
      return await window.SELECTION.ctx.ninaVoix(txt, t => {
        N.parle = true; bubble(t, 18000);
      });
    } finally {
      N.parle = false;
      if (bulle) { bulle.remove(); bulle = null; }
    }
  }
  const present = e => window.SELECTION.ctx.interviewPossible(e) && window.SELECTION.ctx.estActif(window.SELECTION.spect(e.id));
  async function scene(a, e) {
    F.actif = true; F.dernier = Date.now();
    const studio = V2.nina.studio; studio.classList.add('terrain');
    const raison = court(e && !e.grossier ? e.raison : '', 64), okRaison = propre(raison);
    try {
      V2.cam('duo');
      const q = okRaison && Math.random() < .55 ? pick(QUESTION_RAISON) : pick(QUESTIONS);
      const question = window.SELECTION.ctx.pseudoParle(e.nom,e.id) + ', ' + q;
      prep(question);
      // Nina arrive du côté opposé à la sortie du joueur, micro levé
      const dx = a.x > 180 ? 1 : -1;            // le joueur est-il à droite ou à gauche du centre ?
      const depart = dx > 0 ? -60 : 420, cible = Math.max(24, Math.min(336, a.x - dx * 54));
      N.x = depart; N.y = a.y + 8; N.dir = cible > depart ? 1 : -1; N.mic = 1; N.parle = false; N.dest = null;
      el.style.visibility = '';
      await aller(cible, a.y + 8, 78);
      N.dir = a.x > N.x ? 1 : -1; await sleep(200);
      if (present(e)) {
        a.mode = 'regarde';
        entretien = {id:e.id,rep:''};
        const pose = await dire(question);
        const fin = Date.now()+6000;
        while (pose && !entretien.rep && Date.now()<fin && present(e)) await sleep(200);
        const rep = entretien.rep;
        if (rep && present(e)) {
          a.mode = 'salue'; await dire('Tu nous dis : ' + rep);
          if (present(e)) { a.mode = 'joie'; a.sauter(18, 2); V2.vie.pub.joie(1800); await dire(reactionPour(rep)); }
        } else if (pose && present(e)) await dire('On retourne au match. À toi, Dédé !');
      }
    } catch (err) { /* on nettoie quoi qu'il arrive */ }
    entretien = null;
    // sortie : le joueur court vers la droite, Nina repart du côté d'où elle est venue
    try {
      if (bulle) { bulle.remove(); bulle = null; }
      a.mode = 'trot'; N.mic = 0;
      V2.cam('wide');
      const sortie = a.aller(430, a.y - 20, true, 120);
      await aller(N.x < 180 ? -70 : 430, N.y, 80);
      await sortie;
    } catch (err) { }
    a.detruire(); V2.vie.acteurs.delete(e.n);
    el.style.visibility = 'hidden'; N.dest = null; N.x = 430; N.mic = 0;
    studio.classList.remove('terrain'); F.actif = false; etiq.style.display = 'none';
  }
  V2.parole = () => F.actif && Date.now() - F.dernier < 30000;   // le jeu laisse parler Nina sur le terrain : jamais deux voix en même temps
  V2.entretien = (a, e) => {
    if (F.actif || !present(e) || window.SELECTION.finLive()) return false;
    if (Date.now() - F.dernier < 50000 || Math.random() > F.proba) return false;
    scene(a, e); return true;
  };
  // petites scènes (gags.js) : Nina entre, parle, repart — sans joueur à interviewer
  F.api = {
    N, bubble, aller, dire,
    entrer(x, y, dir) { F.actif = true; F.dernier = Date.now(); V2.nina.studio.classList.add('terrain'); N.x = x; N.y = y; N.dir = dir; N.mic = 1; N.parle = false; N.fall = 0; N.dest = null; el.style.visibility = ''; },
    sortir() { if (bulle) { bulle.remove(); bulle = null; } el.style.visibility = 'hidden'; N.dest = null; N.x = 430; N.mic = 0; N.fall = 0; N.parle = false; V2.nina.studio.classList.remove('terrain'); F.actif = false; etiq.style.display = 'none'; }
  };
  F.forcer = (a, e) => { F.dernier = 0; F.actif = false; scene(a, e || { n: -1, raison: 'Parce que mon pays est le meilleur !' }); };
})();
