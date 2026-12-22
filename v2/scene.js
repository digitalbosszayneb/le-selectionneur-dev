// LE SÉLECTIONNEUR — nouveau décor (noyau) : stade, caméra, Dédé articulé, Nina, écran géant.
// Principe : on ne touche pas à la logique du jeu. Ce module OBSERVE le jeu (classes de #coach, #micro, #passeport…)
// et l'affiche avec les nouveaux personnages. Pour revenir à l'ancien décor : ajouter ?v1 à l'adresse.
(function () {
  'use strict';
  if (/[?&]v1\b/.test(location.search)) return;
  const sc = document.getElementById('scene');
  if (!sc) return;
  const $ = id => document.getElementById(id);
  const U = 'v2/';
  const mk = (tag, cls, par, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (par) par.appendChild(e); return e; };
  const im = (name, par, css) => { const e = mk('img', '', par, css); e.src = name.includes('/') || name.startsWith('blob:') || name.startsWith('data:') ? name : U + name + '.webp'; e.draggable = false; e.alt = ''; return e; };
  const V2 = window.V2 = { actif: false, M: {} };

  // ---------- structure ----------
  const root = mk('div', '', null); root.id = 'v2';
  sc.insertBefore(root, $('decor') ? $('decor').nextSibling : sc.firstChild);
  const bgL = mk('div', 'L', root); bgL.id = 'v2bg';
  im('stade', bgL, 'position:absolute;left:-10px;top:-12px;width:380px;height:676px;display:block').id = 'v2img';
  const beams = mk('div', '', bgL, 'position:absolute;inset:0'); beams.id = 'v2beams'; mk('i', 'b1', beams); mk('i', 'b2', beams);
  // seconde couche de foule (même image, rognée sur les gradins) : elle saute quand le public s'enflamme
  const foule2 = mk('div', '', bgL, 'position:absolute;left:0;top:56px;width:360px;height:244px;overflow:hidden;pointer-events:none;opacity:0'); foule2.id = 'v2foule';
  im('stade', foule2, 'position:absolute;left:-10px;top:-68px;width:380px;height:676px');
  const flashes = mk('div', '', bgL, 'position:absolute;left:0;top:96px;width:360px;height:200px;pointer-events:none');
  for (let i = 0; i < 22; i++) mk('i', 'fl', flashes, `left:${8 + Math.random() * 340}px;top:${Math.random() * 186}px;animation-delay:${-Math.random() * 5}s;animation-duration:${2.2 + Math.random() * 4}s`);
  const drapeaux = mk('div', '', bgL, 'position:absolute;left:0;top:96px;width:360px;height:210px;pointer-events:none'); drapeaux.id = 'v2flags';
  const fumee = mk('div', '', bgL, 'position:absolute;left:0;top:150px;width:360px;height:160px;pointer-events:none;overflow:hidden'); fumee.id = 'v2smoke';
  const ola = mk('div', '', bgL, 'position:absolute;left:0;top:112px;width:360px;height:182px;overflow:hidden;pointer-events:none;opacity:0;mix-blend-mode:screen'); ola.id = 'v2ola'; mk('i', '', ola);

  const fgL = mk('div', 'L', root); fgL.id = 'v2fg';
  const act = mk('div', '', fgL, 'position:absolute;inset:0'); act.id = 'v2act';
  const fxl = mk('div', '', fgL, 'position:absolute;inset:0;z-index:5000;pointer-events:none'); fxl.id = 'v2fx';
  const vig = mk('div', '', root); vig.id = 'v2vig';
  const white = mk('div', '', root); white.id = 'v2white';

  // logo
  const logo = mk('div', '', root); logo.id = 'v2logo'; logo.innerHTML = '<span class="dot"></span><small>LIVE</small>LE SÉLECTIONNEUR';
  // Nina : fenêtre « studio » (buste en couches)
  const nin = mk('div', '', root); nin.id = 'v2nina';
  const nb = mk('div', '', nin); nb.id = 'v2ninab';
  const N = {};
  N.hb = im('n_hairb', nb, 'left:0;top:0');
  N.body = im('n_body', nb, 'left:0;top:184px');
  N.head = mk('div', '', nb, 'position:absolute;left:40px;top:6px;width:200px;height:230px;transform-origin:100px 200px');
  N.hd = im('n_head', N.head, 'left:0;top:0');
  N.mc = im('n_m_c', N.head, 'left:50px;top:148px');
  N.mo = im('n_m_o', N.head, 'left:50px;top:146px;display:none');
  N.bl = im('n_blink', N.head, 'left:0;top:0;display:none');
  N.fr = im('n_front', N.head, 'left:-40px;top:-8px');
  const tag = mk('div', '', nin); tag.id = 'v2ntag'; tag.innerHTML = '<span>NINA</span><i>EN DIRECT</i>';
  V2.nina = { studio: nin, parle: false };

  // écran géant : conteneur dans l'espace du jeu (px de la scène), synchronisé avec la caméra
  const jh = mk('div', '', sc); jh.id = 'jh';
  sc.insertBefore(jh, root.nextSibling);
  const jt = mk('div', '', jh); jt.id = 'jt'; jt.innerHTML = '<div class="tt">À QUI LE TOUR ? <span>ÉCRIS TON PAYS 👇</span></div>';
  mk('div', '', jh).id = 'jled';
  jh.appendChild($('guerre'));
  jh.appendChild($('passeport'));
  jh.appendChild($('magie'));

  // ---------- caméra : le décor bouge moins que les personnages (profondeur) ----------
  const CAM = { z: 1, fx: 180, fy: 320, cy: 320 }, CT = { z: 1, fx: 180, fy: 320, cy: 320 }, CV = { z: 0, fx: 0, fy: 0, cy: 0 };
  let shake = 0;
  const CAMS = { wide: { z: 1, fx: 180, fy: 320, cy: 320 }, dede: { z: 1.12, fx: 180, fy: 300, cy: 315 }, screen: { z: 1.05, fx: 180, fy: 260, cy: 290 }, players: { z: 1.06, fx: 180, fy: 340, cy: 325 }, duo: { z: 1.08, fx: 184, fy: 315, cy: 320 } };
  function camFrame(dt) {
    for (const k of ['z', 'fx', 'fy', 'cy']) { CV[k] += ((CT[k] - CAM[k]) * 70 - CV[k] * 14) * dt; CAM[k] += CV[k] * dt; }
    let sx = 0, sy = 0;
    if (shake > 0) { shake = Math.max(0, shake - dt * 1.6); sx = (Math.random() - .5) * 8 * shake; sy = (Math.random() - .5) * 6 * shake; }
    const z = CAM.z, zb = 1 + (z - 1) * .22;
    const bx = 180 + sx * .5 + (180 - CAM.fx) * .12, by = 320 + sy * .5 + (CAM.cy - CAM.fy) * .22;
    fgL.style.transform = `translate(${180 + sx}px,${CAM.cy + sy}px) scale(${z}) translate(${-CAM.fx}px,${-CAM.fy}px)`;
    bgL.style.transform = `translate(${bx}px,${by}px) scale(${zb}) translate(-180px,-320px)`;
    // Les zooms déplacent les acteurs et la tribune. Le cadre des scores
    // reste ancré sous les consignes, même pendant un but ou une secousse.
  }
  V2.cam = n => Object.assign(CT, CAMS[n] || CAMS.wide);
  V2.secousse = n => { shake = Math.max(shake, n); };

  // ---------- Dédé : marionnette articulée (héros central 9:16) ----------
  const heroGlow = mk('div', '', act, 'position:absolute;left:180px;top:315px;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,rgba(255,220,100,.24) 0%,rgba(60,150,255,.16) 45%,transparent 72%);pointer-events:none;z-index:200');
  V2.heroGlow = heroGlow;
  const dw = mk('div', '', act, 'position:absolute;left:180px;top:408px;width:0;height:0;z-index:458');
  const ombre = mk('div', '', dw, 'position:absolute;left:0;top:0;width:0;height:0');
  mk('div', 'sh', ombre, 'left:-68px;top:-11px;width:136px;height:22px');
  mk('div', 'sh', ombre, 'left:-10px;top:-5px;width:130px;height:14px;transform:rotate(8deg);opacity:.45;transform-origin:0 50%');
  mk('div', 'sh', ombre, 'left:-120px;top:-5px;width:130px;height:14px;transform:rotate(-8deg);opacity:.45;transform-origin:100% 50%');
  const rig = mk('div', 'rig', dw);
  ombre.style.transformOrigin = '0 0';
  const R = {};
  const part = (par, cls, l, t, w, h, ox, oy) => mk('div', 'rg ' + (cls || ''), par, `left:${l}px;top:${t}px;width:${w}px;height:${h}px;transform-origin:${ox}px ${oy}px`);
  const leg = side => { const th = part(rig, '', side * 60 - 62, -326, 124, 150, 62, 10); im('d_thigh', th); const sh = part(th, '', -5, 118, 134, 196, 67, 10); im('d_shin', sh); return { th, sh }; };
  R.ll = leg(-1); R.rl = leg(1);
  im('d_pelv', part(rig, '', -145, -380, 290, 130, 145, 40));
  const tor = part(rig, '', -160, -680, 320, 330, 160, 330); R.tor = tor; im('d_torso', tor);
  const hw = mk('div', 'hdw', tor, 'left:160px;top:52px'); R.hw = hw;
  const hd = mk('div', 'hd', hw);
  R.dhead = im('d_head', hd); R.dhead.id = 'dhead';
  R.mouth = {}; ['closed', 'talkA', 'talkB', 'shout', 'smile', 'o'].forEach(k => { const e = im('d_m_' + k, hd, 'left:80px;top:226px'); e.className = 'v'; R.mouth[k] = e; });
  im('d_mous', hd, 'left:50px;top:196px');
  R.eyes = {}; ['neutral', 'angry', 'joy', 'shock', 'squint', 'blink'].forEach(k => { const e = im('d_e_' + k, hd, 'left:30px;top:68px'); e.className = 'v'; R.eyes[k] = e; });
  R.cap = part(hd, '', -10, -118, 300, 250, 150, 205); im('d_cap', R.cap);
  R.wh = mk('div', '', hd, 'position:absolute;left:116px;top:252px;width:60px;height:36px;opacity:0;transform:scale(.3);transition:.15s;transform-origin:30px 18px');
  R.wh.innerHTML = '<div style="position:absolute;left:0;top:6px;width:44px;height:26px;border-radius:13px 6px 6px 13px;background:linear-gradient(180deg,#fff1a8,#e6b422 55%,#8a5a08);box-shadow:0 3px 6px #0008"></div><div style="position:absolute;left:30px;top:0;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff1a8,#d49a14 60%,#7a4a06);box-shadow:0 3px 6px #0008"></div><div style="position:absolute;left:40px;top:10px;width:9px;height:9px;border-radius:50%;background:#2a1a02"></div>';
  const arm = side => {
    const u = part(tor, '', 160 + side * 96 - 48, 78, 96, 160, 48, 14); im('d_uarm', u);
    const f = part(u, '', 4, 126, 88, 170, 44, 14); im('d_farm', f);
    const h = part(f, '', 0, 148, 88, 128, 44, 8);
    const hv = {}; ['open', 'fist', 'point'].forEach(k => { const e = im('d_h_' + k, h); e.className = 'v'; if (side < 0) e.style.transform = 'scaleX(-1)'; hv[k] = e; });
    return { u, f, h, hv };
  };
  R.al = arm(-1); R.ar = arm(1);

  const D = V2.dede = { x: 180, y: 408, vx: 0, vy: 0, dest: null, bouge: false, phase: 0, face: 1 };
  // Dédé est la star centrale : visage, sourcils, moustache et gestes parfaitement visibles sur TikTok 9:16.
  const BASE = .255;
  const depth = y => Math.max(.35, (y - 200) / 208);
  V2.depth = depth;
  const CH = ['by', 'br', 'sq', 'tr', 'hd', 'hy', 'cp', 'lu', 'lf', 'lh', 'ru', 'rf', 'rh', 'ltr', 'lts', 'lsr', 'lss', 'rtr', 'rts', 'rsr', 'rss', 'sx'];
  const REST = { by: 0, br: 0, sq: 1, tr: 0, hd: 0, hy: 0, cp: 0, lu: 7, lf: 9, lh: 0, ru: 7, rf: 9, rh: 0, ltr: 3, lts: 1, lsr: 0, lss: 1, rtr: 3, rts: 1, rsr: 0, rss: 1, sx: 1 };
  const X = {}, Vv = {}; CH.forEach(k => { X[k] = REST[k]; Vv[k] = 0; });
  const ST = D.st = { mode: 'idle', eyes: 'neutral', mouth: 'closed', hl: 'open', hr: 'open', talk: false, whistle: false, blink: 0, fallDir: -1 };
  const K = { by: 260, br: 60, sq: 180, tr: 90, hd: 130, hy: 130, cp: 120 };
  const POSE = {
    idle: {}, shock: { lu: 40, ru: 40, lf: 60, rf: 60 }, angry: { ru: 170, rf: -35, lu: 40, lf: 20 }, dance: {}, joy: { lu: 158, lf: -18, ru: 158, rf: -18 },
    whistle: { ru: 150, rf: -25, lu: 35, lf: 15 }, shrug: { lu: 62, lf: 70, ru: 62, rf: 70 }, clap: { lu: 36, lf: 112, ru: 36, rf: 112 },
    ear: { ru: 70, rf: 140, lu: 12, lf: 12 }, open: { lu: 68, lf: 34, ru: 68, rf: 34 }, slip: {}, fallen: { lu: 96, lf: 20, ru: 96, rf: 20 }, lit: { lu: 20, lf: 70, ru: 14, rf: 12 },
    // poses ajoutées pour varier les réactions
    cross: { lu: 44, lf: 128, ru: 44, rf: 128 }, scratch: { ru: 152, rf: 128, lu: 12, lf: 14 }, facepalm: { ru: 162, rf: 150, lu: 14, lf: 16 },
    flex: { lu: 92, lf: 108, ru: 92, rf: 108 }, hips: { lu: 40, lf: -52, ru: 40, rf: -52 }
  };
  const EYES = { idle: 'neutral', angry: 'angry', dance: 'joy', joy: 'joy', whistle: 'squint', shrug: 'squint', clap: 'joy', ear: 'squint', open: 'neutral', fallen: 'shock', shock: 'shock', slip: 'shock', lit: 'squint', cross: 'angry', scratch: 'squint', facepalm: 'squint', flex: 'joy', hips: 'neutral' };
  const HANDS = { angry: ['fist', 'fist'], whistle: ['point', 'fist'] };
  let aim = null; // bras tendu vers quelqu'un : { side: ±1, ang }
  D.viser = (cx, cy) => { // pointe du doigt vers un point (unités)
    const dx = cx - D.x, dy = Math.max(30, cy - (D.y - 605 * BASE * depth(D.y)));
    aim = { side: dx >= 0 ? 1 : -1, ang: Math.min(110, Math.atan2(Math.abs(dx), dy) * 180 / Math.PI + 10) };
  };
  D.cesser = () => { aim = null; };
  D.mode = (m, o) => {
    o = o || {}; ST.mode = m; ST.eyes = o.eyes || EYES[m] || 'neutral';
    ST.mouth = o.mouth || (m === 'angry' ? 'shout' : /joy|dance|clap|open|flex/.test(m) ? 'smile' : m === 'whistle' || m === 'shock' || m === 'slip' ? 'o' : 'closed');
    const h = HANDS[m] || ['open', 'open']; ST.hl = h[0]; ST.hr = h[1]; ST.whistle = m === 'whistle';
    root.classList.toggle('hot', m === 'angry');
  };
  // Une réaction du partenaire écoute l'autre voix. Une action de jeu garde la priorité.
  let intention = null;
  V2.replique = (ligne, fin) => {
    intention = ligne ? { ligne, fin, debut:performance.now() } : null;
    nin.dataset.jeu = ligne ? (ligne.nina || (fin ? 'sourire' : 'ecoute')) : '';
    if (V2.dedeLibre !== false) {
      if (ligne?.pose && POSE[ligne.pose]) D.mode(ligne.pose);
      if (!ligne) { ST.base = null; mapCoach(); }
    }
  };
  const niveau = (piste, t) => window.SELECTION?.niveauVoix?.(piste) ?? (Math.floor(t*9)%3 ? .55 : 0);
  function targets(t) {
    const T = {}, m = ST.mode, P = POSE[m] || {};
    for (const k of CH) T[k] = P[k] != null ? P[k] : REST[k];
    const sp = ST.talk, w = t;
    T.sq = 1 + Math.sin(t * 2.1) * .008; T.hd += Math.sin(t * .9) * 2.2; T.hy = Math.sin(t * 2.1) * -1.2;
    if (m === 'idle' && !sp) { T.lu += Math.sin(t * 1.1) * 3; T.ru += Math.sin(t * 1.1 + 1) * 3; }
    if (sp && (m === 'idle' || m === 'open' || m === 'shrug' || m === 'lit')) {
      T.lu += 22 + 18 * Math.sin(t * 2.6); T.lf += 34 * Math.sin(t * 3.1 + 1) + 22; T.ru += 20 + 16 * Math.sin(t * 2.2 + 2); T.rf += 30 * Math.sin(t * 2.9) + 18; T.hd += 4 * Math.sin(t * 5); T.tr = 2 * Math.sin(t * 1.7);
    }
    if (m === 'angry') { const s = Math.sin(t * 22); T.ru += 10 * s; T.rf += 8 * s; T.lu += 6 * s; T.by = -Math.abs(Math.sin(t * 8)) * 5; T.sx = 1 + .03 * Math.abs(s); T.hd += 4 * s; T.cp = 7 * s; T.ltr = 6 + 9 * Math.max(0, Math.sin(t * 8)); T.rtr = 6 + 9 * Math.max(0, -Math.sin(t * 8)); }
    if (m === 'dance') { const s = Math.sin(t * 7), c = Math.cos(t * 7); T.lu = 70 + 52 * s; T.lf = -30 + 34 * c; T.ru = 70 - 52 * s; T.rf = -30 - 34 * c; T.by = -Math.abs(s) * 26; T.br = 5 * s; T.tr = 4 * c; T.hd = 8 * c; T.sq = 1 - .05 * Math.abs(c); T.ltr = 10 + 14 * s; T.rtr = 10 - 14 * s; T.lts = 1 - .16 * Math.max(0, s); T.rts = 1 - .16 * Math.max(0, -s); T.cp = 5 * c; T.hy = 3 * s; }
    if (m === 'joy') { const s = Math.sin(t * 9); T.by = -Math.abs(s) * 70; T.sq = 1 + .1 * Math.cos(t * 18); T.lu = 158 + 10 * s; T.ru = 158 - 10 * s; T.ltr = 9; T.rtr = 9; T.lts = .82 + .16 * Math.abs(s); T.rts = T.lts; T.hd = 5 * Math.sin(t * 4.5); }
    if (m === 'clap') { const s = Math.abs(Math.sin(t * 10)); T.lf = 112 - 24 * s; T.rf = 112 - 24 * s; T.lu = 36 + 8 * s; T.ru = 36 + 8 * s; T.by = -Math.abs(Math.sin(t * 5)) * 4; }
    if (m === 'whistle') { T.ru = 150; T.hd = -3; T.by = -Math.abs(Math.sin(t * 14)) * 2.4; }
    if (m === 'ear') T.hd = 8;
    if (m === 'slip') { T.by = -70; T.br = ST.fallDir * 30; T.lu = 125; T.ru = 125; T.ltr = 26; T.rtr = 26; }
    if (m === 'fallen') { T.br = ST.fallDir * 88; T.by = 222; T.hd = ST.fallDir * -6; }
    if (D.bouge && (m === 'idle' || m === 'open' || m === 'lit')) { // il marche : jambes qui alternent, bras qui balancent
      const g = Math.sin(D.phase), g2 = Math.sin(D.phase + Math.PI);
      T.ltr = 5 + 20 * g; T.rtr = 5 + 20 * g2; T.lts = 1 - .1 * Math.max(0, g); T.rts = 1 - .1 * Math.max(0, g2);
      T.lsr = -10 * Math.max(0, g2); T.rsr = -10 * Math.max(0, g);
      T.by = -Math.abs(Math.sin(D.phase)) * 9; T.tr = D.vx * 2.5; T.hd += D.vx * 1.5; T.br = D.vx * 2;
      if (!sp) { T.lu = 12 + 26 * g2; T.ru = 12 + 26 * g; T.lf = 20; T.rf = 20; }
    }
    if (intention && !D.bouge && !aim && V2.dedeLibre !== false && !ST.whistle) {
      const age = (performance.now()-intention.debut)/1000;
      const accent = Math.sin(Math.min(Math.PI, age*7));
      if (intention.ligne.m) {
        const doute = intention.fin || intention.ligne.pose === 'cross';
        T.hd -= (doute ? 10 : 6) + 4*accent;
        T.tr -= 3 + accent;
        T.cp += 8*accent;
        T.lu = doute ? 46 : 74; T.lf = doute ? 126 : 120;
        T.ru = doute ? 46 : 18; T.rf = doute ? 126 : 16;
      } else if (sp) {
        T.cp -= 9*accent; T.hd += 6*accent;
        T.by -= 7*accent;
      }
    }
    if (aim) {
      const sd = aim.side, k = sd > 0 ? ['ru', 'rf'] : ['lu', 'lf'], o = sd > 0 ? ['lu', 'lf'] : ['ru', 'rf'];
      T[k[0]] = aim.ang; T[k[1]] = 4 + 3 * Math.sin(t * 3); T[o[0]] = 12; T[o[1]] = 14; T.hd += sd * 5;
    }
    return T;
  }
  const show = (g, key) => { for (const k in g) g[k].classList.toggle('on', k === key); };
  function dedeFrame(t, dt) {
    // déplacement
    if (D.dest) {
      const dx = D.dest.x - D.x, dy = D.dest.y - D.y, d = Math.hypot(dx, dy), v = (D.dest.v || 70) * Math.max(.6, depth(D.y));
      if (d < 3) { const r = D.dest.res; D.dest = null; D.bouge = false; D.vx = 0; if (r) r(); }
      else { const s = Math.min(d, v * dt); D.x += dx / d * s; D.y += dy / d * s; D.vx = Math.max(-1, Math.min(1, dx / d)); D.bouge = true; D.phase += dt * 9.5; }
    }
    const T = targets(t);
    for (const k of CH) { const Kk = K[k] || 170, Dm = 2 * Math.sqrt(Kk) * .62; Vv[k] += ((T[k] - X[k]) * Kk - Vv[k] * Dm) * dt; X[k] += Vv[k] * dt; }
    const s = BASE * depth(D.y);
    dw.style.left = D.x + 'px'; dw.style.top = D.y + 'px'; dw.style.zIndex = Math.round(D.y);
    rig.style.transform = `scale(${s}) translate(0,${X.by - 330}px) rotate(${X.br}deg) translate(0,330px) scale(${X.sx},${X.sq})`;
    tor.style.transform = `rotate(${X.tr}deg)`;
    R.hw.style.transform = `translateY(${X.hy}px) rotate(${X.hd}deg)`; R.cap.style.transform = `rotate(${X.cp}deg)`;
    R.al.u.style.transform = `rotate(${X.lu}deg)`; R.al.f.style.transform = `rotate(${X.lf}deg)`; R.al.h.style.transform = `rotate(${X.lh}deg)`;
    R.ar.u.style.transform = `rotate(${-X.ru}deg)`; R.ar.f.style.transform = `rotate(${-X.rf}deg)`; R.ar.h.style.transform = `rotate(${-X.rh}deg)`;
    R.ll.th.style.transform = `rotate(${X.ltr}deg) scaleY(${X.lts})`; R.ll.sh.style.transform = `rotate(${X.lsr}deg) scaleY(${X.lss})`;
    R.rl.th.style.transform = `rotate(${-X.rtr}deg) scaleY(${X.rts})`; R.rl.sh.style.transform = `rotate(${-X.rsr}deg) scaleY(${X.rss})`;
    let ey = ST.eyes;
    if (intention?.ligne.m && V2.dedeLibre !== false) ey = intention.fin ? 'shock' : 'squint';
    if (ST.blink > 0 && (ey === 'neutral' || ey === 'angry')) ey = 'blink'; show(R.eyes, ey);
    let mo = ST.mouth;
    if (ST.talk) {
      const a = niveau('voix', t);
      mo = a < .09 ? 'closed' : a < .38 ? 'talkB' : a > .76 && ST.mode === 'angry' ? 'shout' : 'talkA';
    } else if (intention?.ligne.m && V2.dedeLibre !== false) mo = intention.fin ? 'o' : 'closed';
    show(R.mouth, mo); R.wh.style.opacity = ST.whistle ? 1 : 0; R.wh.style.transform = ST.whistle ? 'scale(1)' : 'scale(.3)';
    show(R.al.hv, aim && aim.side < 0 ? 'point' : ST.hl); show(R.ar.hv, aim && aim.side > 0 ? 'point' : ST.hr);
    ombre.style.transform = 'scale(' + (.61 * depth(D.y)) + ')';
    ombre.style.opacity = 1 - Math.min(.5, -X.by / 160);
  }
  D.aller = (x, y, v) => new Promise(res => { if (D.dest && D.dest.res) D.dest.res(); D.dest = { x, y, v, res }; });
  D.pos = () => ({ x: D.x, y: D.y });
  (function bl() { ST.blink = 1; setTimeout(() => { ST.blink = 0; setTimeout(bl, 2200 + Math.random() * 3200); }, 130); })();

  // ---------- Nina (studio) ----------
  function ninaFrame(t) {
    const s = Math.sin(t * .9);
    nb.style.transform = `scale(.36) rotate(${s * .6}deg)`;
    const a = V2.nina.ouverture = (V2.nina.parle || V2.nina.corps?.parle) ? niveau('nina', t) : 0;
    const age = intention ? (performance.now()-intention.debut)/1000 : 0;
    const ecoute = intention?.ligne.d ? Math.min(1,age*3) : 0;
    const sceptique = nin.dataset.jeu === 'doute';
    const inflexion = (sceptique ? -7 : 5)*ecoute + (sceptique ? -2 : 2)*a;
    const hoche = Math.sin(Math.min(Math.PI*2,age*8)) * (intention?.fin ? 5 : 2);
    N.head.style.transform = `translateY(${hoche - 2*a}px) rotate(${Math.sin(t*1.1)*1.8 + inflexion}deg)`;
    N.mo.style.transformOrigin = 'center 14px';
    N.mo.style.transform = 'scaleY(' + (.55 + .52*a) + ')';
    N.hb.style.transform = `rotate(${Math.sin(t * .8 + 1) * 1.6}deg)`; N.hb.style.transformOrigin = '140px 40px';
    const open = V2.nina.parle && a > .09;
    N.mc.style.display = open ? 'none' : 'block'; N.mo.style.display = open ? 'block' : 'none'; N.bl.style.display = V2.nina.blink ? 'block' : 'none';
  }
  (function nbk() { V2.nina.blink = 1; setTimeout(() => { V2.nina.blink = 0; setTimeout(nbk, 2600 + Math.random() * 3000); }, 120); })();

  // ---------- le jeu pilote le décor (observation, rien n'est modifié dans jeu.js) ----------
  const coach = $('coach');
  const mapCoach = () => {
    if (!coach) return;
    const c = coach.classList, has = k => c.contains(k);
    ST.talk = has('parle');
    if (V2.dedeLibre === false) return; // une scène du décor (chute, entretien…) garde la main
    let m = 'idle';
    if (intention?.ligne.pose && POSE[intention.ligne.pose] && !has('malaise') && !has('siffle')) {
      D.mode(intention.ligne.pose); return;
    }
    if (has('malaise')) { if (ST.mode !== 'fallen' && ST.mode !== 'slip') { ST.fallDir = Math.random() < .5 ? -1 : 1; D.mode('slip'); setTimeout(() => { if (has('malaise')) { D.mode('fallen'); shake = 1; if (V2.vie) V2.vie.poussiere(D.x, D.y); } }, 450); } return; }
    if (has('siffle')) m = 'whistle'; else if (has('crie')) m = 'angry'; else if (has('fache')) m = 'angry'; else if (has('danse') || has('fesses')) m = 'dance';
    else if (has('joie')) m = 'joy'; else if (has('choc')) m = 'shock'; else if (has('content')) m = 'open'; else if (has('lit')) m = 'lit';
    // un même événement ne donne pas toujours la même réaction : on tire une variante, une fois par changement d'état
    const base = m + (has('fache') ? 'F' : '');
    if (base !== ST.base || (m === 'idle' && (ST.mode === 'fallen' || ST.mode === 'slip'))) {
      ST.base = base;
      const VAR = { open: ['open', 'open', 'clap', 'flex', 'hips'], shock: ['shock', 'shock', 'facepalm', 'scratch'], lit: ['lit', 'lit', 'scratch', 'cross', 'hips'], joy: ['joy', 'joy', 'flex', 'dance'], whistle: ['whistle'] };
      let mm = m; if (VAR[m]) mm = VAR[m][Math.random() * VAR[m].length | 0];
      if (m === 'angry' && has('fache') && !has('crie') && Math.random() < .4) mm = 'cross';
      D.mode(mm, m === 'angry' && has('fache') && !has('crie') && mm === 'angry' ? { mouth: 'closed' } : {});
      if (m === 'angry' && V2.vie) V2.vie.fumee(D); if (m === 'angry' && has('crie') && V2.vie && V2.vie.peurFile) V2.vie.peurFile();
      if (m === 'whistle') { V2.cam('dede'); }
    }
  };
  if (coach) new MutationObserver(mapCoach).observe(coach, { attributes: true, attributeFilter: ['class'] });
  const micro = $('micro');
  if (micro) new MutationObserver(() => { const on = micro.classList.contains('on'); V2.nina.parle = on; nin.classList.toggle('parle-actif', on); }).observe(micro, { attributes: true, attributeFilter: ['class'] });
  const pass = $('passeport');
  const majJumbo = () => { jh.dataset.m = pass.classList.contains('vide') ? 'idle' : 'pass'; };
  if (pass) new MutationObserver(majJumbo).observe(pass, { attributes: true, attributeFilter: ['class'] });
  majJumbo();

  // ---------- activation selon l'orientation (la tablette en paysage garde l'ancien décor) ----------
  const maj = () => { const ok = !document.body.classList.contains('paysage'); V2.actif = ok; document.body.classList.toggle('v2', ok); };
  new MutationObserver(maj).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  maj();

  // ---------- boucle ----------
  let last = performance.now(); const T0 = last;
  V2.tick = []; // modules supplémentaires (vie.js)
  function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000), t = (now - T0) / 1000; last = now;
    if (V2.actif && !document.hidden) {
      dedeFrame(t, dt); ninaFrame(t); camFrame(dt);
      for (const f of V2.tick) f(t, dt);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  Object.assign(V2, { mk, im, act, fxl, bgL, fgL, root, vig, white, jh, CAM, N, depth, BASE, ola, foule2, drapeaux, fumee, sc });
})();
