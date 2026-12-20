// Dédé 2.0 — Lot 4 : conférence de presse et VAR de la honte.
// RÈGLES : aucun cadeau, like ni abonnement n'influence quoi que ce soit ici. Un vote = un spectateur, quel que soit ce qu'il a offert.
// Les questions des spectateurs sont filtrées (liens, gros mots, Israël) AVANT d'être lues par Nina. Rien n'est promis à l'avance.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const X = () => (window.SELECTION && window.SELECTION.ctx) || null;
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const R = () => window.REPLIQUES || {};
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  const etat = { var: null, conf: null, enCours: false, dernier: 0, debut: Date.now(), prochain: 0 };
  const REGLAGES = { conference: true, var: true };

  // ---------- Style (injecté une seule fois) ----------
  const st = document.createElement('style');
  st.textContent = `
#evt{position:absolute;left:40px;top:560px;width:1000px;min-height:300px;box-sizing:border-box;z-index:39;border-radius:30px;padding:22px 30px 26px;
  background:linear-gradient(#0d1330,#0a0f26);color:#fff;border:8px solid #ffd23f;box-shadow:0 14px 0 #0006,0 0 50px #000a;
  font-family:Rubik,Arial,sans-serif;transform:translateY(-40px) scale(.94);opacity:0;transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .25s;pointer-events:none}
#evt.on{transform:none;opacity:1}
#evt.var{border-color:#ff3b3b;animation:evt-alarme .7s ease-in-out infinite alternate}
@keyframes evt-alarme{to{box-shadow:0 14px 0 #0006,0 0 70px #ff3b3bcc}}
#evt h3{margin:0 0 8px;font-family:Bungee,Impact,sans-serif;font-size:50px;line-height:1.05;color:#ffd23f;text-shadow:0 4px 0 #000a}
#evt.var h3{color:#ff6b6b}
#evt .evt-cas{font-weight:800;font-size:38px;line-height:1.2;min-height:92px}
#evt .evt-sous{font-weight:700;font-size:30px;color:#9ec1ff;margin-top:6px}
#evt .evt-barres{display:flex;gap:18px;margin-top:14px}
#evt .evt-b{flex:1;position:relative;height:74px;border-radius:18px;background:#ffffff1f;overflow:hidden;font-weight:900;font-size:34px}
#evt .evt-b i{position:absolute;left:0;top:0;bottom:0;width:0;transition:width .35s}
#evt .evt-b.oui i{background:#e0301e}#evt .evt-b.non i{background:#1faa59}
#evt .evt-b span{position:absolute;left:18px;right:18px;top:0;bottom:0;display:flex;align-items:center;justify-content:space-between;z-index:1;text-shadow:0 2px 0 #000a}
#evt .evt-chrono{position:absolute;right:30px;top:22px;font-family:Bungee,Impact,sans-serif;font-size:46px;color:#fff}
#evt .evt-micros{position:absolute;left:30px;right:30px;bottom:-62px;display:flex;justify-content:space-around;font-size:78px;pointer-events:none}
#evt .evt-micros b{display:inline-block;animation:evt-micro 1s ease-in-out infinite alternate}
#evt .evt-micros b:nth-child(2){animation-delay:.25s}#evt .evt-micros b:nth-child(3){animation-delay:.5s}
@keyframes evt-micro{to{transform:translateY(-14px) rotate(8deg)}}
#evt .evt-q{background:#ffffff14;border-radius:20px;padding:14px 20px;font-weight:800;font-size:38px;line-height:1.2;min-height:112px}
#evt .evt-q small{display:block;font-size:26px;font-weight:700;color:#ffd23f;margin-bottom:4px}
#evt.analyse .evt-cas{animation:evt-pulse .5s ease-in-out infinite alternate}
@keyframes evt-pulse{to{opacity:.45}}
@media (prefers-reduced-motion:reduce){#evt,#evt.var,#evt .evt-micros b,#evt.analyse .evt-cas{animation:none;transition:none}}`;
  document.head.appendChild(st);

  function panneau(classe, html) {
    let p = $('evt');
    if (!p) { p = document.createElement('div'); p.id = 'evt'; (($('spectacle')) || document.body).appendChild(p); }
    p.className = classe; p.innerHTML = html;
    void p.offsetWidth; p.classList.add('on');
    return p;
  }
  function fermer() {
    const p = $('evt'); if (!p) return;
    p.classList.remove('on');
    setTimeout(() => { if (p && !p.classList.contains('on')) p.remove(); }, 500);
  }
  const echap = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const flash = () => { const f = $('flash'); if (f) { f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } };
  // Dédé dit une phrase de sa liste : d'abord celles qui ont sa voix enregistrée
  async function dede(liste, ton) {
    const x = X(); if (!x || !liste || !liste.length) return;
    await x.dedeDit(x.tirer(x.avecVoix(liste) || liste), ton || 'normal');
  }
  const nina = async (t, gong) => { const x = X(); if (x) await x.speakerineDit(t, gong); };
  const prenom = n => String(n || 'un spectateur').replace(/[_.]+/g, ' ').replace(/\d+/g, '').trim().slice(0, 18) || 'un spectateur';

  // ---------- VAR de la honte ----------
  function lireVote(texte) {
    const t = norm(texte);
    if (t.length > 26) return null;
    if (/^(oui|coupable|faute|rouge|penalty|oui !*|ouais|yes)\b/.test(t) || /^(👍|✅|🟥)/.test(texte.trim())) return 'oui';
    if (/^(non|innocent|pas faute|vert|nope|no)\b/.test(t) || /^(👎|❌|🟩)/.test(texte.trim())) return 'non';
    return null;
  }
  function majVar() {
    const s = etat.var; if (!s) return;
    let o = 0, n = 0; for (const c of s.votes.values()) c === 'oui' ? o++ : n++;
    const tot = o + n || 1, p = $('evt'); if (!p) return;
    const bo = p.querySelector('.evt-b.oui'), bn = p.querySelector('.evt-b.non');
    if (bo) { bo.querySelector('i').style.width = Math.round(o / tot * 100) + '%'; bo.querySelector('em').textContent = o; }
    if (bn) { bn.querySelector('i').style.width = Math.round(n / tot * 100) + '%'; bn.querySelector('em').textContent = n; }
  }
  async function scenesVAR() {
    const x = X(); if (!x) return;
    const L = R().var || {}, cas = hasard(L.cas || ['Dédé a-t-il vraiment sorti un joueur par jalousie ?']);
    const s = etat.var = { votes: new Map(), ouvert: false };
    x.son('roulement'); flash();
    panneau('var', `<h3>🚨 VAR DE LA HONTE</h3><div class="evt-cas">${echap(cas)}</div><div class="evt-sous">Dédé est-il coupable ?</div>`);
    await nina('Attention. Le VAR de la honte est déclenché. Action litigieuse : ' + cas, true);
    await dede(L.intro, 'crie');
    if (!x.actifs()) return;
    // Vote : un spectateur = une voix, quoi qu'il ait offert
    panneau('var', `<h3>🚨 VAR DE LA HONTE</h3><div class="evt-chrono" id="evt-t">25</div><div class="evt-cas">${echap(cas)}</div>
      <div class="evt-barres"><div class="evt-b oui"><i></i><span>OUI, coupable <em>0</em></span></div><div class="evt-b non"><i></i><span>NON, innocent <em>0</em></span></div></div>`);
    s.ouvert = true; const fin = Date.now() + 25000;
    const chrono = setInterval(() => { const e = $('evt-t'); if (e) e.textContent = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); }, 250);
    nina('Écris OUI si le coach est coupable, NON s\'il est innocent !', false);
    await attendre(5500);
    let dit = 0;
    while (Date.now() < fin && x.actifs()) {
      if (!dit && Date.now() > fin - 15000) { dit = 1; await dede(L.contestation, 'fache'); }
      await attendre(250);
    }
    clearInterval(chrono); s.ouvert = false; majVar();
    if (!x.actifs() && !s.votes.size) return;
    // Suspense, puis verdict
    let o = 0, n = 0; for (const c of s.votes.values()) c === 'oui' ? o++ : n++;
    const p = $('evt'); if (p) { p.classList.add('analyse'); const c = p.querySelector('.evt-cas'); if (c) c.textContent = 'Le VAR analyse les images…'; }
    x.son('roulement'); await attendre(2600);
    const tot = o + n, pc = tot ? Math.round(Math.max(o, n) / tot * 100) : 0;
    const cle = !tot ? 'vide' : o === n ? 'egalite' : o > n ? 'coupable' : 'innocent';
    const titre = { vide: 'PERSONNE N\'A VOTÉ', egalite: 'ÉGALITÉ', coupable: 'COUPABLE', innocent: 'INNOCENT' }[cle];
    const ligne = { vide: 'Zéro vote : classé sans suite.', egalite: 'Égalité parfaite. Le VAR ne sait pas.', coupable: 'Coupable à ' + pc + ' pour cent.', innocent: 'Innocent à ' + pc + ' pour cent.' }[cle];
    panneau('var', `<h3>📺 VERDICT DU VAR</h3><div class="evt-cas">${echap(titre)} — ${echap(tot ? o + ' oui · ' + n + ' non' : 'aucun vote')}</div>`);
    x.grandEcran(cle === 'innocent' ? '🟩' : cle === 'coupable' ? '🟥' : '🤷', titre, 'var', 3200);
    if (cle === 'innocent' || cle === 'egalite') x.confettis(40);
    x.son(cle === 'coupable' ? 'choc' : 'fanfare');
    await nina('Verdict du VAR. ' + ligne + ' ' + hasard((L.nina && L.nina[cle]) || ['Voilà.']), true);
    await dede(L[cle], cle === 'coupable' ? 'crie' : 'content');
    fermer(); etat.var = null;
  }

  // ---------- Conférence de presse ----------
  function questionValide(texte) {
    const x = X(); if (!x) return false;
    const t = String(texte).trim();
    if (t.length < 8 || t.length > 90 || !/\?/.test(t)) return false;
    if (x.grossier(t)) return false;
    return true;
  }
  async function sceneConference() {
    const x = X(); if (!x) return;
    const L = R().conference || {}, N = L.nina || {};
    const s = etat.conf = { questions: new Map(), ouvert: true };
    const p0 = `<div class="evt-micros"><b>🎤</b><b>🎤</b><b>🎤</b></div>`;
    flash(); x.son('foule');
    panneau('conf', `<h3>🎤 CONFÉRENCE DE PRESSE</h3><div class="evt-cas">Coach Dédé, devant les journalistes</div><div class="evt-sous">Pose ta question en commentaire, avec un point d'interrogation ?</div>${p0}`);
    await nina(hasard(N.intro || ['Conférence de presse du coach Dédé. Posez vos questions, il y répondra à côté.']), true);
    await dede(L.intro, 'content');
    if (!x.actifs()) return;
    // Réagir à la première question sans laisser la scène immobile pendant 22 secondes.
    const fin = Date.now() + 12000;
    const maj = setInterval(() => {
      const c = $('evt') && $('evt').querySelector('.evt-sous');
      if (c) c.textContent = s.questions.size ? '❓ ' + s.questions.size + (s.questions.size > 1 ? ' questions reçues' : ' question reçue') + ' · écris la tienne avec un ?' : 'Pose ta question en commentaire, avec un point d\'interrogation ?';
    }, 400);
    const flashs = setInterval(flash, 3500);
    while (Date.now() < fin && x.actifs() && !s.questions.size) await attendre(250);
    clearInterval(maj); clearInterval(flashs); s.ouvert = false;
    if (!x.actifs()) return;
    let qs = [...s.questions.values()].sort(() => Math.random() - .5).slice(0, 3).map(q => ({ nom: prenom(q.nom), texte: q.texte, vraie: true }));
    if (!qs.length) {
      await nina(hasard(N.vide || ['Aucune question ? La rédaction en a prévu quelques-unes. Elles sont entièrement imaginaires.']), false);
      qs = (L.imaginaires || ['Coach, pourquoi tant de moustache ?']).slice().sort(() => Math.random() - .5).slice(0, 2).map(t => ({ nom: 'la rédaction', texte: t, vraie: false }));
    }
    for (const q of qs) {
      if (!x.actifs() || window.SELECTION.manche().fin - Date.now() < 22000) return;
      flash();
      panneau('conf', `<h3>🎤 CONFÉRENCE DE PRESSE</h3><div class="evt-q"><small>${q.vraie ? '❓ QUESTION DE ' + echap(q.nom.toUpperCase()) : '📰 QUESTION DE LA RÉDACTION (imaginaire)'}</small>${echap(q.texte)}</div>${p0}`);
      await nina(q.vraie ? 'Question de ' + q.nom + ' : ' + q.texte : 'Question de la rédaction : ' + q.texte, false);
      await dede(L.reponses, hasard(['normal', 'content', 'fache']));
      if (Math.random() < .6) await nina(hasard(N.apres || ['Il n\'a pas répondu à la question.']), false);
    }
    await dede(L.fin, 'content');
    await nina(hasard(N.fin || ['La conférence est terminée.']), false);
    fermer(); etat.conf = null;
  }

  // ---------- Branchement : commentaires, planification, régie ----------
  // Appelé par jeu.js pour chaque message sans pays. Renvoie true si le message a été utilisé (vote ou question).
  function commentaire(v, texte) {
    if (etat.var && etat.var.ouvert) {
      const c = lireVote(texte); if (!c) return false;
      etat.var.votes.set(v.id, c); majVar(); return true;
    }
    if (etat.conf && etat.conf.ouvert && questionValide(texte)) {
      if (!etat.conf.questions.has(v.id)) etat.conf.questions.set(v.id, { nom: v.nom, texte: String(texte).trim() });
      return true;
    }
    return false;
  }
  async function lancer(f) {
    if (etat.enCours || !X().actifs() || X().occupe() || !X().placePour(f === scenesVAR ? 'var' : 'conference')) return false;
    etat.enCours = true; etat.dernier = Date.now();
    try { await f(); } catch (e) { console.warn('événement', e); fermer(); etat.var = etat.conf = null; }
    fermer(); etat.var = etat.conf = null;
    etat.enCours = false; etat.dernier = Date.now();
    return true;
  }
  // Appelé par la boucle de jeu quand rien d'autre n'est en cours : renvoie une scène à jouer, ou null.
  function planifier(nbActifs, depuisTirs) {
    if (etat.enCours || !nbActifs) return null;
    const m = Date.now();
    if (m - etat.debut < 170000 || m - etat.dernier < 270000) return null; // pas au tout début, et rarement
    if (depuisTirs < 25000 || depuisTirs > 95000) return null; // loin des tirs au but
    const choix = [REGLAGES.conference && 'conference', REGLAGES.var && 'var'].filter(Boolean);
    if (!choix.length || !X().placePour(choix[etat.prochain % choix.length])) return null;
    const c = choix[etat.prochain++ % choix.length];
    return () => lancer(c === 'var' ? scenesVAR : sceneConference);
  }
  // ---------- Chaos du stade : événements courts, qui ne bloquent jamais le jeu ----------
  // Jamais déclenchés par un cadeau. Dédé et Nina en font un dialogue court (seulement si les voix de Dédé existent).
  const couche = () => $('spectacle');
  function passer(emoji, o) {
    const c = couche(); if (!c) return null;
    const e = document.createElement('div');
    e.className = 'sp-emo'; e.textContent = emoji; e.style.top = (o.top || 1500) + 'px'; e.style.left = '0'; e.style.fontSize = (o.taille || 150) + 'px';
    c.appendChild(e);
    const de = o.sens === 'g' ? 1260 : -300, vers = o.sens === 'g' ? -300 : 1260, k = [];
    const n = o.pas || 8;
    for (let i = 0; i <= n; i++) { const f = i / n; k.push({ transform: `translate(${de + (vers - de) * f}px,${(o.rebond || 0) * (i % 2 ? -1 : 0)}px) rotate(${(i % 2 ? 1 : -1) * (o.rot || 8)}deg) scaleX(${o.sens === 'g' ? -1 : 1})` }); }
    e.animate(k, { duration: o.duree || 5500, easing: 'linear', fill: 'forwards' });
    setTimeout(() => e.remove(), (o.duree || 5500) + 300);
    return e;
  }
  function sur(emoji, o) {
    const c = couche(); if (!c) return null;
    const e = document.createElement('div');
    e.className = 'sp-emo'; e.textContent = emoji; e.style.top = o.top + 'px'; e.style.left = o.left + 'px'; e.style.fontSize = (o.taille || 130) + 'px';
    c.appendChild(e);
    if (o.anim) e.animate(o.anim, Object.assign({ fill: 'forwards' }, o.opt || { duration: 3000 }));
    setTimeout(() => e.remove(), ((o.opt && o.opt.duration) || 3000) + 300);
    return e;
  }
  const CHAOS = {
    poule: () => passer('🐔', { top: 1480, duree: 6500, rebond: 26, rot: 12, pas: 14, sens: Math.random() < .5 ? 'g' : 'd' }),
    gardien: () => { sur('🧤', { top: 1500, left: 800, taille: 120 }); for (let i = 0; i < 4; i++) setTimeout(() => sur('💤', { top: 1430, left: 880 + i * 20, taille: 70 + i * 12, anim: [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-170px)', opacity: 0 }], opt: { duration: 2200 } }), i * 800); sur('😴', { top: 1490, left: 880, taille: 130, opt: { duration: 4200 } }); },
    voleuse: () => { passer('🍩', { top: 1560, duree: 5200, taille: 90, sens: 'g', rebond: 20, pas: 12 }); passer('🦊', { top: 1500, duree: 5000, taille: 160, sens: 'g', rebond: 24, rot: 10, pas: 12 }); },
    soucoupe: () => { passer('🛸', { top: 420, duree: 5200, taille: 170, rebond: 60, pas: 10, sens: 'd' }); setTimeout(() => sur('👽', { top: 1480, left: 420, taille: 170, anim: [{ transform: 'scale(0) rotate(-20deg)' }, { transform: 'scale(1) rotate(8deg)', offset: .25 }, { transform: 'scale(1) rotate(-8deg)', offset: .75 }, { transform: 'scale(0) rotate(0)' }], opt: { duration: 3200 } }), 1800); },
    panne: () => { const c = couche(); if (!c) return; const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0'; c.appendChild(d); d.animate([{ opacity: 0 }, { opacity: .88, offset: .08 }, { opacity: .3, offset: .2 }, { opacity: .9, offset: .3 }, { opacity: .45, offset: .45 }, { opacity: .92, offset: .6 }, { opacity: .92, offset: .85 }, { opacity: 0 }], { duration: 4800, fill: 'forwards' }); setTimeout(() => d.remove(), 5000); X().son('choc'); },
    chevre: () => { passer('🐐', { top: 1490, duree: 6000, rebond: 30, rot: 10, pas: 12, sens: Math.random() < .5 ? 'g' : 'd' }); },
    ballon: () => { const e = sur('⚽', { top: 1400, left: 460, taille: 150, anim: [{ transform: 'translate(0,0) rotate(0)', offset: 0 }, { transform: 'translate(120px,-20px) rotate(180deg)', offset: .15 }, { transform: 'translate(1100px,-60px) rotate(1500deg)' }], opt: { duration: 3600, easing: 'ease-in' } }); return e; },
    banc: () => { X().grandEcran('🏆', 'LE BANC DE TOUCHE : MEILLEUR JOUEUR', 'var', 3200); X().son('fanfare'); },
    envahit: () => { passer('🏃‍♂️', { top: 1500, duree: 5200, taille: 170, rebond: 30, rot: 6, pas: 14, sens: 'd' }); X().son('sifflet'); }
  };
  const chaosFait = {};
  // Nina explique ce qui se passe (sa voix de synthèse : aucune voix à enregistrer). Ainsi aucune animation n'arrive « pour rien ».
  const LIGNES_CHAOS = {
    poule: ['Une poule sur le terrain ? Je préfère ne pas poser de questions.', 'Une poule traverse la pelouse. Elle a plus de sens tactique que Dédé.'],
    gardien: ['Le gardien s\'est endormi, encore. C\'est un vrai professionnel du repos.', 'Chut. Le gardien fait sa sieste d\'avant-match.'],
    voleuse: ['Une renarde vient de voler le donut de Dédé ! Il va être inconsolable.', 'Une renarde file avec un donut. Coach, ton goûter !'],
    soucoupe: ['Un OVNI au-dessus du stade ! Dédé, tu avais commandé ça ?', 'Des extraterrestres ! Ils viennent sûrement recruter notre équipe.'],
    panne: ['Panne de courant dans le stade ! Dédé, tu as payé la facture ?', 'Plus de lumière ! Ne bougez pas, on rallume tout de suite.'],
    chevre: ['Une chèvre sur la pelouse ! La meilleure joueuse du jour, sans doute.', 'Une chèvre traverse le terrain. Personne ne l\'a recalée, elle.'],
    ballon: ['Quelqu\'un a shooté dans les tribunes ! Le ballon a décidé de voyager.', 'Un ballon perdu file vers les gradins. Dédé n\'a rien vu.'],
    banc: ['Le banc de touche élit son meilleur joueur. Résultat : le banc.', 'Et le prix du meilleur joueur revient… au banc de touche. Bravo, banc.'],
    envahit: ['Un supporter envahit le terrain ! Sécurité ! Enfin, si quelqu\'un en a une.', 'Un spectateur court sur la pelouse. Il a l\'air plus motivé que l\'équipe.']
  };
  function jouerChaos(id, o) {
    const x = X(); if (!x) return false;
    const m = Date.now();
    if (!id) {
      const cand = Object.keys(CHAOS).filter(k => m - (chaosFait[k] || 0) > 600000 && !INTERDITS.has('chaos:' + k));
      if (!cand.length) return false;
      id = hasard(cand);
    }
    if (!CHAOS[id] || INTERDITS.has('chaos:' + id)) return false;
    chaosFait[id] = m;
    try { CHAOS[id](); } catch (e) { console.warn('chaos', id, e); return false; }
    const S = (R().chaos || {})[id], ok = S && S.filter(x.sketchOk), sk = ok && ok.length ? hasard(ok) : null, lg = LIGNES_CHAOS[id] ? hasard(LIGNES_CHAOS[id]) : '';
    window.SPECTACLE.dernierChaos = { id, sketch: sk, ligne: lg, t: m };
    if (o && o.direct) return true; // l'animateur joue lui-même le dialogue, tout de suite
    if (x.annonces.length < 3) {
      if (sk) x.annonces.splice(1, 0, { sketch: sk, expire: m + 30000 });
      else if (lg) x.annonces.splice(1, 0, { microSeul: lg, expire: m + 14000 });
    }
    return true;
  }
  REGLAGES.chaos = true;
  const CH = { prochain: Date.now() + 130000 };
  setInterval(() => {
    const x = X(); if (!x || !REGLAGES.chaos) return;
    if (Date.now() < CH.prochain || etat.enCours || (window.SELECTION && (window.SELECTION.pause || window.SELECTION.calme))) return;
    if (x.occupe() || x.annonces.length > 1 || !x.actifs()) return;
    CH.prochain = Date.now() + 150000 + Math.random() * 120000; // un événement toutes les 2 min 30 à 4 min 30
    jouerChaos(null);
  }, 15000);

  Object.assign(window.SPECTACLE = window.SPECTACLE || {}, {
    commentaire, planifier, reglagesEvenements: REGLAGES, lireVote,
    conference: () => lancer(sceneConference), var: () => lancer(scenesVAR),
    chaos: jouerChaos, chaosListe: () => Object.keys(CHAOS), dernierChaos: null,
    evenementEnCours: () => etat.enCours,
    ouvert: () => !!((etat.var && etat.var.ouvert) || (etat.conf && etat.conf.ouvert))
  });
})();
