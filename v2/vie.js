// LE SÉLECTIONNEUR — un stade vivant : joueurs articulés qui courent, jonglent, s'échauffent, célèbrent ;
// Dédé qui se déplace ; public qui réagit ; animations secrètes déclenchées par des commentaires (gratuits).
(function () {
  'use strict';
  const V2 = window.V2, G = window.V2G;
  if (!V2 || !G) return;
  const { mk, im, act, fxl, depth } = V2, D = V2.dede, $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const BASE = .394;
  // bruitages du public et gags : passent par le jeu (respectent « Sons » des réglages) ; jamais deux fois le même en moins d'une seconde
  const dernierSon = {};
  const snd = (nom, a) => { try { const n = Date.now(); if (n - (dernierSon[nom] || 0) < 1000) return; dernierSon[nom] = n; const x = window.SELECTION && window.SELECTION.ctx; if (x && x.son) x.son(nom, a); } catch (e) { /* rien */ } };
  V2.snd = snd;

  // ---------------------------------------------------------------- joueurs articulés
  const FACE = { n: 'tn', j: 'tj', t: 'tt' };
  class Acteur {
    constructor(o) {
      this.o = o; this.x = o.x; this.y = o.y; this.vxs = 0; this.mode = 'idle'; this.ph = Math.random() * 6.28; this.cyc = 0; this.dest = null; this.run = true;
      this.kickT = 0; this.sel = false; this.pret = false; this.exiting = false; this.hopT = null;
      this.c = { by: 0, lean: 0, sq: 1, ll: 3, rl: 3, lls: 1, rls: 1, la: 10, ra: 10, hd: 0, tl: 0 };
      const el = this.el = mk('div', 'act', act); el.style.visibility = 'hidden';
      mk('div', 'sh', el, 'left:-27px;top:-6px;width:54px;height:12px');
      const m = this.m = mk('div', 'm', el);
      const jam = (side) => { const w = mk('div', '', m, `left:${side < 0 ? -30 : -6}px;top:-102px;width:36px;height:106px;transform-origin:18px 4px`); const i = mk('img', 'p', w, 'left:0;top:0;width:36px;height:106px' + (side > 0 ? ';transform:scaleX(-1)' : '')); return { w, i }; };
      this.jl = jam(-1); this.jr = jam(1);
      const t = this.t = mk('div', '', m, 'left:-38px;top:-194px;width:76px;height:126px;transform-origin:38px 122px');
      this.ti = mk('img', 'p', t, 'left:0;top:0;width:76px;height:126px');
      const h = this.h = mk('div', '', t, 'left:4px;top:-64px;width:68px;height:80px;transform-origin:34px 70px');
      this.hi = {}; for (const k of ['n', 'j', 't']) { this.hi[k] = mk('img', 'p v', h, 'left:0;top:0;width:68px;height:80px'); }
      const bras = (side) => { const w = mk('div', '', t, `left:${side < 0 ? -10 : 50}px;top:2px;width:36px;height:90px;transform-origin:18px 12px`); const i = mk('img', 'p', w, 'left:0;top:0;width:36px;height:90px' + (side > 0 ? ';transform:scaleX(-1)' : '')); return { w, i }; };
      this.bl = bras(-1); this.br = bras(1);
      mk('div', 'ring', el, 'top:-5px');
      if (o.nom) { const n = this.nom = mk('div', 'nom', act); n.innerHTML = (o.pays ? `<img src="drapeaux/${o.pays}.svg" alt="">` : '') + '<span></span>'; n.lastChild.textContent = (o.vip ? '👑 ' : '') + o.nom; }
      this.face = 'n';
      this.charger();
    }
    async charger() {
      const avant = this.o.pays;
      const o = this.o, h = hash(o.id || o.nom || Math.random());
      const p = await G.pieces({ peau: G.PEAUX[h % 6], cheveux: G.CHEVEUX[(h >> 5) % 6], style: (h >> 3) % 6, barbe: ((h >> 9) % 3) === 0, pays: o.pays || '', num: o.num || ((h % 23) + 1) });
      if (this.o.pays !== avant) return;
      this.p = p; this.jl.i.src = this.jr.i.src = p.ja; this.ti.src = p.to; this.bl.i.src = this.br.i.src = p.br;
      for (const k of ['n', 'j', 't']) this.hi[k].src = p[FACE[k]];
      this.pret = true; this.el.style.visibility = '';
    }
    habiller(pays) { if (pays === this.o.pays) return; this.o.pays = pays; this.pret = false; this.charger(); if (this.nom) { const im2 = this.nom.querySelector('img'); if (im2) im2.src = 'drapeaux/' + pays + '.svg'; else this.nom.insertAdjacentHTML('afterbegin', `<img src="drapeaux/${pays}.svg" alt="">`); } }
    aller(x, y, run, v) { return new Promise(res => { if (this.dest && this.dest.res) this.dest.res(); this.dest = { x, y, v: v || (run ? 95 : 48), res }; this.run = run !== false; }); }
    sauter(h, n) { this.hopT = performance.now() / 1000; this.hopH = h || 18; this.hopN = n || 3; }
    kick() { this.kickT = .38; }
    // cibles de pose selon l'activité
    cibles(t) {
      const c = this.c, T = { by: 0, lean: 0, sq: 1 + Math.sin(t * 2 + this.ph) * .012, ll: 3, rl: 3, lls: 1, rls: 1, la: 10 + Math.sin(t + this.ph) * 3, ra: 10 + Math.sin(t + this.ph + 1) * 3, hd: Math.sin(t * .8 + this.ph) * 2, tl: 0 };
      let face = 'n';
      const mv = !!this.dest, g = Math.sin(this.cyc), g2 = -g;
      const m = this.mode;
      if (mv) {
        const a = this.run ? 1 : .55;
        T.ll = 6 + 16 * a * g; T.rl = 6 + 16 * a * g2; T.lls = 1 - .22 * a * Math.max(0, g); T.rls = 1 - .22 * a * Math.max(0, g2);
        T.la = 18 + 42 * a * g2; T.ra = 18 + 42 * a * g; T.by = -Math.abs(Math.sin(this.cyc)) * (this.run ? 8 : 4); T.lean = this.vxs * (this.run ? 7 : 3); T.tl = this.vxs * 2.5;
        if (m === 'tristesse') { T.la = 6; T.ra = 6; T.hd = 10; face = 't'; T.by = -1; T.tl = 4; T.lean *= .3; }
        if (m === 'joie') { face = 'j'; T.la = 150 + 20 * g; T.ra = 150 - 20 * g; T.by -= 6; }
      } else {
        switch (m) {
          case 'trot': { const s = Math.sin(t * 9 + this.ph), s2 = -s; T.ll = 5 + 9 * s; T.rl = 5 + 9 * s2; T.lls = 1 - .2 * Math.max(0, s); T.rls = 1 - .2 * Math.max(0, s2); T.la = 30 + 30 * s2; T.ra = 30 + 30 * s; T.by = -Math.abs(Math.sin(t * 9 + this.ph)) * 6; break; }
          case 'etire': { const s = Math.sin(t * 1.6 + this.ph); T.la = 100 + 70 * Math.max(0, s); T.ra = 100 + 70 * Math.max(0, -s); T.tl = -s * 14; T.lean = -s * 5; T.ll = 7; T.rl = 7; T.by = 0; break; }
          case 'jongle': { const f = ((t + this.ph) % .55) / .55; T.la = 34; T.ra = 34; T.rl = 3 + (f < .18 ? 30 * Math.sin(Math.PI * f / .18) : 0); T.rls = 1 - (f < .18 ? .18 * Math.sin(Math.PI * f / .18) : 0); T.by = -Math.abs(Math.sin(Math.PI * f)) * 2; T.hd = Math.sin(t * 2) * 5; break; }
          case 'joie': { const s = Math.sin(t * 9 + this.ph); T.by = -Math.abs(s) * 16; T.la = 160 + 10 * s; T.ra = 160 - 10 * s; T.ll = 8; T.rl = 8; T.lls = .88 + .1 * Math.abs(s); T.rls = T.lls; face = 'j'; T.sq = 1 + .05 * Math.cos(t * 18 + this.ph); break; }
          case 'tristesse': T.la = 6; T.ra = 6; T.hd = 9; T.tl = 5; face = 't'; T.sq = .975 + Math.sin(t * 1.4 + this.ph) * .006; break;
          case 'peur': T.la = 135; T.ra = 135; T.hd = Math.sin(t * 30) * 3; face = 't'; T.by = Math.sin(t * 26) * -1.5; break;
          case 'salue': T.ra = 140 + 20 * Math.sin(t * 8); T.la = 8; face = 'j'; break;
          case 'applaudit': { const s = Math.abs(Math.sin(t * 10)); T.la = 40 + 8 * s; T.ra = 40 + 8 * s; T.by = -Math.abs(Math.sin(t * 5)) * 2; face = 'j'; break; }
          case 'danse': { const s = Math.sin(t * 7 + this.ph), cc = Math.cos(t * 7 + this.ph); T.la = 90 + 60 * s; T.ra = 90 - 60 * s; T.by = -Math.abs(s) * 10; T.tl = 6 * cc; T.ll = 10 + 12 * s; T.rl = 10 - 12 * s; face = 'j'; break; }
          case 'glisse': T.la = 100; T.ra = 100; T.lean = 0; T.sq = .72; T.tl = 0; T.ll = 25; T.rl = 25; T.lls = .8; T.rls = .8; face = 'j'; break;
          case 'regarde': T.hd = Math.sin(t * 1.2 + this.ph) * 10; break;
          default: break;
        }
      }
      if (this.kickT > 0) { const k = Math.sin(Math.PI * (1 - this.kickT / .38)); T.rl = 3 + 42 * k; T.rls = 1 - .22 * k; T.la = 55 * k + 10; T.tl = -4 * k; }
      if (this.hopT != null) {
        const e = performance.now() / 1000 - this.hopT, per = .36;
        if (e < per * this.hopN) { const f = (e % per) / per, s = Math.sin(Math.PI * f); T.by = -this.hopH * s; T.sq = 1 + .08 * Math.cos(2 * Math.PI * f) * (1 - s); T.la = 160; T.ra = 160; face = 'j'; } else this.hopT = null;
      }
      T.face = face; return T;
    }
    maj(t, dt) {
      if (!this.pret) return;
      if (this.kickT > 0) this.kickT -= dt;
      let vit = 0;
      if (this.dest) {
        const d = this.dest, dx = d.x - this.x, dy = d.y - this.y, n = Math.hypot(dx, dy), v = d.v * Math.max(.6, depth(this.y));
        if (n < 2.5) { const r = d.res; this.dest = null; this.vxs = 0; if (r) r(); }
        else { const s = Math.min(n, v * dt); this.x += dx / n * s; this.y += dy / n * s; this.vxs = dx / n; vit = s / dt; this.cyc += dt * (this.run ? 13 : 9) * Math.max(.7, Math.min(1.3, v / 70)); }
      }
      const T = this.cibles(t), c = this.c, k = Math.min(1, dt * 14);
      for (const key in c) c[key] = lerp(c[key], T[key], k);
      const s = BASE * depth(this.y) * (this.o.petit || 1);
      this.el.style.left = this.x + 'px'; this.el.style.top = this.y + 'px'; this.el.style.zIndex = Math.round(this.y);
      this.el.style.transform = `scale(${s})`;
      this.m.style.transform = `translateY(${c.by}px) rotate(${c.lean}deg) scale(${1 / Math.sqrt(c.sq)},${c.sq})`;
      this.t.style.transform = `rotate(${c.tl}deg)`; this.h.style.transform = `rotate(${c.hd}deg)`;
      this.jl.w.style.transform = `rotate(${c.ll}deg) scaleY(${c.lls})`; this.jr.w.style.transform = `rotate(${-c.rl}deg) scaleY(${c.rls})`;
      this.bl.w.style.transform = `rotate(${c.la}deg)`; this.br.w.style.transform = `rotate(${-c.ra}deg)`;
      if (T.face !== this.face) { this.face = T.face; for (const f of ['n', 'j', 't']) this.hi[f].classList.toggle('on', f === this.face); }
      else if (!this.hi[this.face].classList.contains('on')) this.hi[this.face].classList.add('on');
      if (this.nom) { this.nom.style.left = this.x + 'px'; this.nom.style.top = (this.y + 3) + 'px'; this.nom.style.zIndex = Math.round(this.y) + 1; this.nom.style.transform = `translate(-50%,0) scale(${Math.max(.75, depth(this.y) * .82)})`; this.nom.style.transformOrigin = '50% 0'; }
      if (this.bulle) { this.bulle.style.left = this.x + 'px'; this.bulle.style.top = (this.y - 262 * s - 20) + 'px'; this.bulle.style.zIndex = 4000; }
    }
    dire(txt, ms) {
      if (this.bulle) this.bulle.remove();
      const b = this.bulle = mk('div', 'bulle2', act); b.textContent = txt;
      setTimeout(() => { if (this.bulle === b) { b.remove(); this.bulle = null; } }, ms || 3200);
    }
    detruire() { this.el.remove(); if (this.nom) this.nom.remove(); if (this.bulle) this.bulle.remove(); }
    pied() { return { x: this.x, y: this.y }; }
  }

  // ---------------------------------------------------------------- ballons
  const BAL = [];
  async function creerBallon() {
    const b = { x: 180, y: 400, z: 0, el: mk('div', 'ballon', act), vis: false };
    mk('div', 'sh', b.el, 'left:-5px;top:-2px;width:10px;height:4px');
    b.img = mk('img', '', b.el); G.balle().then(u => { b.img.src = u; });
    b.el.style.display = 'none'; BAL.push(b);
    b.pose = (x, y, z) => { b.x = x; b.y = y; b.z = z || 0; };
    b.vol = (x0, y0, x1, y1, dur, arc) => new Promise(res => { b.vol_ = { x0, y0, x1, y1, dur, arc, t: 0, res }; });
    return b;
  }
  function ballonMaj(b, dt) {
    if (b.vol_) { const v = b.vol_; v.t += dt; const f = Math.min(1, v.t / v.dur); b.x = lerp(v.x0, v.x1, f); b.y = lerp(v.y0, v.y1, f); b.z = 4 * v.arc * f * (1 - f); b.rot = (b.rot || 0) + dt * 600; if (f >= 1) { b.vol_ = null; v.res(); } }
    const s = .315 * depth(b.y) * 1.9;
    b.el.style.display = b.vis ? '' : 'none';
    b.el.style.left = b.x + 'px'; b.el.style.top = (b.y - b.z * s * .8) + 'px'; b.el.style.zIndex = Math.round(b.y) + 2;
    b.el.style.transform = `scale(${s})`;
    b.img.style.transform = `rotate(${b.rot || 0}deg)`;
  }

  // ---------------------------------------------------------------- l'équipe d'échauffement (toujours là)
  const EQUIPE = [];
  const DEFAUT = Array(5).fill('');
  const POS_EQ = [[49, 415], [112, 427], [249, 413], [314, 427], [215, 380]];
  const fct = { actifs: false, token: 0 };
  async function lancerEquipe() {
    for (let i = 0; i < 5; i++) { const a = new Acteur({ id: 'eq' + i, pays: DEFAUT[i], x: POS_EQ[i][0], y: POS_EQ[i][1], num: [10, 7, 9, 4, 11][i] }); a.mode = 'trot'; EQUIPE.push(a); }
    const b = await creerBallon(); const b2 = await creerBallon();
    V2.vie.b1 = b; V2.vie.b2 = b2;
    cycleEquipe();
  }
  // Trois circuits, les mêmes cinq joueurs de décor. Le ballon rejoint le pied
  // du partenaire. Les courses ne remplacent jamais une cérémonie ni une fiche.
  let circuit=0;
  async function permuter(tok) {
    if (tok!==fct.token || V2.cerem?.enCours || V2.gags?.enCours || V2.vie.occupe) return;
    const ex=++circuit%3;
    const cibles=[
      POS_EQ, [[122,406],[47,437],[291,441],[225,403],[177,386]],
      [[70,438],[144,396],[233,403],[304,444],[178,360]]
    ][ex];
    const b=V2.vie.b1,b2=V2.vie.b2;
    b.vis=b2.vis=false;
    V2.vie.circuit=circuit;
    const etape=ex===1?'sprint':ex===2?'triangle':'relais';
    V2.vie.exercice=etape;
    const libre=()=>!V2.vie.occupe && V2.dedeLibre!==false && !D.st.talk && !V2.cerem?.enCours;
    if(libre()) D.aller([180,275,93][ex],464,82);
    await Promise.all(EQUIPE.map(async (a,i)=>{
      if (ex===1) await a.aller(a.x, a.y+(i%2?34:-32),true,86);
      if (tok!==fct.token) return;
      await a.aller(...cibles[i],true,96+i*7);
      if (tok===fct.token) a.mode=i===2?'jongle':i===4?'etire':'regarde';
    }));
    if(tok!==fct.token) return;
    b.vis=b2.vis=true;
    if(libre()) D.viser(EQUIPE[0].x,EQUIPE[0].y);
    const passes=ex===2?[0,4,3,1,0]:ex===1?[0,3,1,0]:[0,1,0];
    for(let i=1;i<passes.length && tok===fct.token;i++){
      const p=EQUIPE[passes[i-1]],q=EQUIPE[passes[i]],sens=Math.sign(q.x-p.x);
      b.pose(p.x+6*sens,p.y,0); p.kick(); await sleep(145);
      if(tok!==fct.token) return;
      const d=Math.hypot(q.x-p.x,q.y-p.y);
      await b.vol(p.x+6*sens,p.y,q.x-6*sens,q.y,.37+d/208,8+d*.16);
      if(tok!==fct.token) return;
      if(libre())D.viser(q.x,q.y);
      q.mode='regarde'; await sleep(185);
    }
    if(tok===fct.token && libre())D.cesser();
  }
  async function cycleEquipe() {
    const tok = ++fct.token;
    const [A, B, C, E1, E2] = EQUIPE, b = V2.vie.b1;
    // passes entre A et B pendant que C jongle et que les deux autres trottent
    C.mode = 'jongle'; E1.mode = 'trot'; E2.mode = 'etire'; A.mode = 'regarde'; B.mode = 'regarde';
    const b2 = V2.vie.b2; b2.vis = true;
    const sync = () => { b2.pose(C.x + 3, C.y - 1, 0); };
    let t0 = performance.now(); V2.tick.push(function jg() { if (tok !== fct.token) { V2.tick.splice(V2.tick.indexOf(jg), 1); b2.vis = false; return; } const f = (((performance.now() - t0) / 1000 + C.ph) % .55) / .55; b2.pose(C.x + 3, C.y, 8 + 38 * Math.sin(Math.PI * Math.min(1, f * 1.0))); });
    b.vis = true; b.pose(A.x + 6, A.y, 0);
    let echanges=0;
    while (tok === fct.token) {
      if(++echanges%3===0) await permuter(tok);
      for (const [P, Q] of [[A, B], [B, A]]) {
        if (tok !== fct.token) return;
        P.kick(); await sleep(180); if (tok!==fct.token) return;
        await b.vol(P.x + (Q.x > P.x ? 6 : -6), P.y, Q.x - (Q.x > P.x ? 6 : -6), Q.y, 1.0 + Math.abs(P.x - Q.x) / 260, 28);
        if (tok!==fct.token) return;
        Q.mode = 'regarde'; await sleep(320);
        if (Math.random() < .12 && tok === fct.token) { E1.mode = pick(['trot', 'etire', 'regarde']); }
      }
      if (Math.random() < .2) { E2.mode = pick(['trot', 'etire']); }
    }
  }
  function arreterPasses() { fct.token++; if (V2.vie.b1) V2.vie.b1.vis = false; if (V2.vie.b2) V2.vie.b2.vis = false; }
  function reprise() { const n=fct.token; EQUIPE.forEach((a, i) => { a.mode = 'trot'; a.aller(POS_EQ[i][0], POS_EQ[i][1], false, 60).then(() => { a.mode = 'trot'; }); }); setTimeout(()=>{if(n===fct.token)cycleEquipe();}, 2400); }
  function equipeCelebre(code) {
    const qui = EQUIPE.find(a => a.o.pays === code) || pick(EQUIPE);
    const n=++fct.token; // arrête les passes
    V2.vie.b1.vis = false; V2.vie.b2.vis = false;
    const cx = qui.x, cy = qui.y;
    EQUIPE.forEach((a, i) => { if (a === qui) { a.mode = 'joie'; a.aller(a.x + rnd(-20, 20), a.y + 14, true, 120).then(() => { a.mode = 'glisse'; setTimeout(() => { a.mode = 'joie'; }, 700); }); } else { a.mode = 'trot'; a.aller(cx + (i % 2 ? 26 : -26) + rnd(-8, 8), cy + rnd(0, 18), true, 130).then(() => { a.mode = 'joie'; }); } });
    setTimeout(()=>{if(n===fct.token)reprise();},4600);
  }

  // ---------------------------------------------------------------- les joueurs de la file (les spectateurs)
  const ACT = new Map();
  const SLOT_COUR = [180, 546];
  const SLOTS = [[266, 556], [96, 560], [306, 574], [58, 576], [342, 558], [22, 562]];
  const ENTREE = x => (x > 180 ? 420 : -60);
  function creer(e) {
    const i = SLOTS.length - 1;
    const a = new Acteur({ id: e.id || e.nom, nom: e.nom, pays: e.pays || '', vip: e.vip, x: 0, y: 0, num: undefined });
    const s = SLOTS[Math.min(i, ((e.n | 0) % SLOTS.length))];
    a.x = ENTREE(s[0]); a.y = s[1]; a.mode = 'trot';
    return a;
  }
  V2.file = function (cur, vis) {
    const want = new Map();
    if (cur) want.set(cur.n, { e: cur, i: -1 });
    vis.forEach((e, i) => want.set(e.n, { e, i }));
    for (const [n, w] of want) {
      let a = ACT.get(n); if (a && a.exiting) continue;
      if (!a) { a = creer(w.e); ACT.set(n, a); }
      if (w.e.pays && w.e.pays !== a.o.pays) a.habiller(w.e.pays);
      if (a.slot !== w.i) {
        a.slot = w.i;
        const s = w.i < 0 ? SLOT_COUR : SLOTS[w.i];
        a.mode = 'trot';
        a.aller(s[0], s[1], true).then(() => { if (a.slot === w.i && !a.exiting) { a.mode = w.i < 0 ? 'regarde' : pick(['trot', 'etire', 'regarde', 'trot']); a.reprise = performance.now(); } });
      }
    }
    for (const [n, a] of ACT) if (!want.has(n) && !a.exiting) { a.exiting = true; a.detruire(); ACT.delete(n); }
    if (cur) {
      if(!V2.vie.occupe){D.cesser(); D.aller(180,452,90);}
      V2.vie.occupe = true;
    } else V2.vie.occupe = false;
  };
  V2.sortir = function (e, admis, delai) {
    const a = ACT.get(e.n); if (!a) return;
    const style=hash(e.id+e.n)%3;
    a.exiting = true;
    const autres = [...ACT.values()].filter(x => x !== a && !x.exiting);
    setTimeout(async () => {
      if (admis) {
        a.mode = ['joie','salue','danse'][style]; a.sauter(14+style*4,2+style); publicFn.joie(1900); D.viser(a.x, a.y); setTimeout(() => D.cesser(), 1400);
        D.aller(a.x - 24, a.y - 62, 110).then(() => { setTimeout(() => D.aller(180, 458, 80), 1300); });
        autres.forEach(x => { if (x.slot >= 0) { x.mode = 'applaudit'; setTimeout(() => { if (x.slot >= 0) x.mode = 'trot'; }, 1500); } });
        if (!(window.V2.entretien && window.V2.entretien(a, e))) {
          await sleep(1700); a.mode = 'trot'; await a.aller(430, a.y - 20, true, 120);
          a.detruire(); ACT.delete(e.n);
        }
      } else {
        a.mode = ['tristesse','peur','regarde'][style]; V2.vie.reaction('oh'); snd(Math.random() < .35 ? 'rires' : 'ooh');
        autres.forEach(x => { if (x.slot >= 0) { x.mode = 'peur'; setTimeout(() => { if (x.slot >= 0) x.mode = 'trot'; }, 1100); } });
        if(style===2){ a.mode='salue'; await sleep(500); a.mode='tristesse'; }
        await sleep(700); await a.aller(style===1?425:-70, a.y + 10, style===1, style===1 ? 114 : 71);
        a.detruire(); ACT.delete(e.n);
      }
    }, delai || 0);
  };
  // comportements des spectateurs qui attendent
  setInterval(() => {
    for (const a of ACT.values()) {
      if (a.exiting || a.dest || a.slot < 0 || !a.pret) continue;
      if (Math.random() < .35) a.mode = pick(['trot', 'trot', 'etire', 'regarde', 'jongle', 'danse']);
    }
  }, 2600);

  // ---------------------------------------------------------------- vie de Dédé (il se promène quand il n'a rien à juger)
  function errance() {
    if (V2.vie.occupe || V2.dedeLibre === false || D.st.mode !== 'idle' || D.st.talk || D.dest) return;
    const r = Math.random();
    if (r < .5) { // il va voir un joueur de l'équipe et lui parle
      const a = pick(EQUIPE); D.aller(a.x + (a.x > 180 ? -34 : 34), a.y + 38, 55).then(async () => {
        if (V2.vie.occupe) return; D.viser(a.x, a.y); await sleep(1500); D.cesser(); D.mode('open'); await sleep(1800); if (D.st.mode === 'open') D.mode('idle');
        a.mode = 'applaudit'; setTimeout(() => { a.mode = 'trot'; }, 1300);
        if (!V2.vie.occupe) D.aller(180 + rnd(-40, 40), 440 + rnd(0, 30), 50);
      });
    } else if (r < .7) { D.aller(180 + rnd(-70, 70), 430 + rnd(0, 40), 50); }
    else if (r < .85) { D.mode('whistle'); setTimeout(() => { if (D.st.mode === 'whistle') D.mode('idle'); }, 1100); EQUIPE.forEach(a => { a.mode = 'peur'; setTimeout(() => { a.mode = 'trot'; }, 800); }); }
    else { D.mode('shrug'); setTimeout(() => { if (D.st.mode === 'shrug') D.mode('idle'); }, 1600); }
  }
  setInterval(errance, 7500);

  // ---------------------------------------------------------------- le public
  const $f = V2.foule2;
  let tFoule = 0;
  const publicFn = {
    joie(ms, muet) { if (!muet) snd('applaus', ms > 3500 ? 1.5 : ms > 2000 ? 1 : .6); $f.classList.remove('huee'); $f.classList.add('saute'); V2.root.classList.add('chaud'); clearTimeout(tFoule); tFoule = setTimeout(() => { $f.classList.remove('saute'); V2.root.classList.remove('chaud'); }, ms || 2600); },
    huee(ms, muet) { if (!muet) snd('huee'); $f.classList.remove('saute'); $f.classList.add('huee'); clearTimeout(tFoule); tFoule = setTimeout(() => $f.classList.remove('huee'), ms || 1600); },
    ola() { snd('cri'); V2.ola.classList.remove('on'); void V2.ola.offsetWidth; V2.ola.classList.add('on'); publicFn.joie(3600); setTimeout(() => V2.ola.classList.remove('on'), 3700); },
    fumi(n) {
      const cols = ['#ff3b3b', '#22c55e', '#ffffff', '#ffd23a'];
      for (let i = 0; i < (n || 6); i++) setTimeout(() => {
        const c = pick(cols), e = mk('div', 'fu', V2.fumee, `left:${rnd(10, 330)}px;top:${rnd(60, 130)}px;width:${rnd(40, 70)}px;height:${rnd(40, 70)}px;background:${c}`);
        e.animate([{ opacity: 0, transform: 'translateY(10px) scale(.4)' }, { opacity: .6, offset: .3 }, { opacity: 0, transform: 'translateY(-60px) scale(2.2)' }], { duration: 2800 }).onfinish = () => e.remove();
      }, i * 180);
    },
    drapeaux(codes, ms) {
      codes = (codes || []).filter(Boolean).slice(0, 4); if (!codes.length) codes = ['fr'];
      const nb = 14, els = [];
      for (let i = 0; i < nb; i++) {
        const gauche = i % 2 === 0, x = gauche ? rnd(4, 40) : rnd(318, 336), y = rnd(0, 104), c = codes[i % codes.length];
        const m = mk('div', 'mat', V2.drapeaux, `left:${x}px;top:${y}px;height:${rnd(26, 36)}px;opacity:0`); const f = mk('img', 'dr', V2.drapeaux, `left:${x + 1}px;top:${y}px;opacity:0;animation-delay:${-Math.random()}s`); f.src = 'drapeaux/' + c + '.svg';
        els.push(m, f);
        setTimeout(() => { m.style.transition = f.style.transition = 'opacity .5s'; m.style.opacity = f.style.opacity = 1; }, i * 120);
      }
      setTimeout(() => { els.forEach(e => e.style.opacity = 0); setTimeout(() => els.forEach(e => e.remove()), 700); }, ms || 7000);
    }
  };
  V2.public = (t, a, b) => { const f = publicFn[t]; if (f) f(a, b); };
  // Dédé crie : la file et l'équipe sursautent
  function peurFile() {
    for (const a of ACT.values()) if (!a.exiting && a.slot >= 0) { const m0 = a.mode; a.mode = 'peur'; setTimeout(() => { if (a.mode === 'peur') a.mode = 'trot'; }, 900); }
    for (const a of EQUIPE) { a.mode = 'peur'; setTimeout(() => { if (a.mode === 'peur') a.mode = 'trot'; }, 700); }
  }
  // réactions spontanées du public à ce qui se passe dans le jeu (jamais annoncées, aucun effet sur le jeu)
  let derAmb = 0;
  V2.ambiance = t => {
    const n = Date.now(); if (n - derAmb < 1200) return; derAmb = n;
    if (t === 'cadeau') { publicFn.joie(1800); if (Math.random() < .5) publicFn.fumi(3); const a = pick(EQUIPE); if (a) a.sauter(16, 2); }
    else if (t === 'quiz') { publicFn.joie(2600); EQUIPE.forEach(a => a.sauter(14, 2)); }
    else if (t === 'tirs') { publicFn.joie(3200); publicFn.fumi(4); }
    else if (t === 'clash') { publicFn.huee(1500); }
  };
  // Le public réagit à ce qu'il entend : après une réplique de Dédé ou de Nina, il rit ou applaudit un peu.
  // (Avant : des explosions de joie, des fumigènes et des drapeaux au hasard toutes les 20-30 s, sans aucune raison visible.)
  (function reagir() {
    const coach = document.getElementById('coach'), micro = document.getElementById('micro'); let der = 0;
    const fin = (qui, longue) => {
      const n = Date.now(); if (!V2.actif || document.hidden || n - der < 8000) return;
      if (Math.random() > (qui === 'dede' ? .42 : .3)) return;
      der = n;
      if (Math.random() < .6) { snd('rires'); publicFn.joie(1500, Math.random() < .5); } else { snd('applaus'); publicFn.joie(1300, false); }
    };
    const surveiller = (el, cls, qui) => { if (!el) return; new MutationObserver(ms => ms.forEach(m => { const avant = ((m.oldValue || '').split(/\s+/)).includes(cls); if (avant && !el.classList.contains(cls)) fin(qui); })).observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }); };
    surveiller(coach, 'parle', 'dede'); surveiller(micro, 'on', 'nina');
  })();
  V2.vie = {
    circuit:0, exercice:'passes', occupe: false, b1: null, b2: null,
    reaction(t) { if (t === 'oh') publicFn.huee(1200); else if (t === 'joie') publicFn.joie(); },
    poussiere(x, y) { for (let i = 0; i < 8; i++) { const e = mk('div', 'puff fx', fxl, `left:${x + (i - 3.5) * 10}px;top:${y - 4}px;width:14px;height:14px;background:radial-gradient(circle,#c9b98a,#b8a97a 60%,#b8a97a00)`); e.animate([{ transform: 'translate(0,0) scale(.5)', opacity: .8 }, { transform: `translate(${(i - 3.5) * 8}px,-14px) scale(2)`, opacity: 0 }], { duration: 700 }).onfinish = () => e.remove(); } },
    fumee(d) { for (let i = 0; i < 7; i++) setTimeout(() => { [-1, 1].forEach(s => { const e = mk('div', 'puff fx', fxl, `left:${d.x + s * 17}px;top:${d.y - 810 * V2.BASE * depth(d.y)}px;width:14px;height:14px`); e.animate([{ transform: 'translate(0,0) scale(.4)', opacity: .9 }, { transform: `translate(${s * 18}px,-34px) scale(1.7)`, opacity: 0 }], { duration: 900 }).onfinish = () => e.remove(); }); }, i * 110); },
    equipe: EQUIPE, acteurs: ACT, Acteur, sleep, rnd, pick, peurFile, pub: publicFn, ACTX: ACT, arreterPasses, reprise
  };
  V2.vie.eclat = (n, cols, x, y, spread, life, sz) => { for (let i = 0; i < n; i++) { const e = mk('div', 'fx', fxl, `left:${x}px;top:${y}px;width:${sz}px;height:${sz * (Math.random() < .5 ? 1 : .5)}px;background:${cols[i % cols.length]};border-radius:${Math.random() < .4 ? '50%' : '1px'}`); const a = Math.random() * 6.28, r = spread * (.3 + Math.random() * .7), dx = Math.cos(a) * r, dy = Math.sin(a) * r * .8 - spread * .5; e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx * 1.1}px,${dy + 60}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: life * (.7 + Math.random() * .5), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => e.remove(); } };

  // classement : l'équipe d'échauffement porte les maillots des pays en tête
  V2.classement = function (top) {
    if (!EQUIPE.length) return;
    const codes = (top || []).map(t => t[0]); V2.top5 = codes.length ? codes : null; V2.dernierTop = top || [];
    if (V2.suspense) V2.suspense.rang(top || []);
    V2.terrain();
  };
  V2.terrain = function () {
    if (V2.cerem?.enCours) return;
    const actifs = window.SELECTION?.ctx.joueursActifs() || [];
    const equipes = new Set(actifs.map(v => v.pays).filter(Boolean));
    const ordre = [...new Set([...(V2.top5 || []), ...equipes])].filter(c => equipes.has(c));
    EQUIPE.forEach((a,i) => a.habiller(ordre[i] || ''));
  };
  V2.but = function (code, qui) {
    if (!EQUIPE.length) return;
    V2.cam('players'); setTimeout(() => V2.cam('wide'), 3600); V2.secousse(.7);
    snd('coupe'); publicFn.joie(4200, true); publicFn.fumi(7); publicFn.drapeaux([code], 6000);
    equipeCelebre(code);
    V2.vie.eclat(40, ['#ffd23a', '#fff', '#ff4b5c', '#4b9bff'], 180, 330, 150, 1800, 6);
  };
  // la ola, les huées… déclenchées par le jeu
  // Les remerciements occupent les tribunes, sans interrompre une candidature.
  let donateurs=new Set(), merciT, moment=0;
  V2.merciTribune=nom=>{
    if (donateurs.size<80) donateurs.add(nom);
    if(merciT)return;
    merciT=setTimeout(()=>{
      merciT=null;
      const groupe=Array.from(donateurs); donateurs.clear();
      if(window.SELECTION.arrete() || V2.cerem?.enCours)return;
      const deja=document.querySelector('.salut-donateur');
      if(groupe.length===1 && deja?.textContent.includes(groupe[0].slice(0,20)))return;
      if(deja)deja.remove();
      const noms=groupe.slice(0,3).map(n=>n.slice(0,13)).join(', ');
      V2.root.querySelector('.merci-tribune')?.remove();
      const el=mk('div','merci-tribune',V2.root);
      el.textContent='★ Merci '+noms+(groupe.length>3?' et la tribune !':' !');
      setTimeout(()=>el.remove(),3000);
      if(V2.vie.occupe || V2.gags?.enCours)return;
      const id=moment++%3;
      if(id===0) publicFn.ola();
      if(id===1) publicFn.fumi(3);
      if(id===2) publicFn.joie(2300,true);
      EQUIPE.forEach((a,i)=>setTimeout(()=>{
        if(V2.cerem?.enCours || V2.vie.occupe)return;
        a.sauter(14+i,2); const pose=['salue','danse','applaudit'][id];
        a.mode=pose; setTimeout(()=>{if(a.mode===pose)a.mode=i===2?'jongle':'trot';},1350);
      },120*i));
    },650);
  };
  V2.sync = () => { };

  // ---------------------------------------------------------------- boucle
  V2.tick.push((t, dt) => {
    for (const a of EQUIPE) a.maj(t, dt);
    for (const a of ACT.values()) a.maj(t, dt);
    for (const b of BAL) ballonMaj(b, dt);
    if (V2.nina && V2.nina.maj) V2.nina.maj(t, dt);
  });
  lancerEquipe();
})();
