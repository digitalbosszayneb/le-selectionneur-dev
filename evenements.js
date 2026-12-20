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
    // Vote : un spectateur = une voix, quoi qu'il ait offert
    panneau('var', `<h3>🚨 VAR DE LA HONTE</h3><div class="evt-chrono" id="evt-t">25</div><div class="evt-cas">${echap(cas)}</div>
      <div class="evt-barres"><div class="evt-b oui"><i></i><span>OUI, coupable <em>0</em></span></div><div class="evt-b non"><i></i><span>NON, innocent <em>0</em></span></div></div>`);
    s.ouvert = true; const fin = Date.now() + 25000;
    const chrono = setInterval(() => { const e = $('evt-t'); if (e) e.textContent = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); }, 250);
    nina('Écris OUI si le coach est coupable, NON s\'il est innocent !', false);
    await attendre(5500);
    let dit = 0;
    while (Date.now() < fin) {
      if (!dit && Date.now() > fin - 15000) { dit = 1; await dede(L.contestation, 'fache'); }
      await attendre(250);
    }
    clearInterval(chrono); s.ouvert = false; majVar();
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
    const s = etat.conf = { questions: new Map(), ouvert: false };
    const p0 = `<div class="evt-micros"><b>🎤</b><b>🎤</b><b>🎤</b></div>`;
    flash(); x.son('foule');
    panneau('conf', `<h3>🎤 CONFÉRENCE DE PRESSE</h3><div class="evt-cas">Coach Dédé, devant les journalistes</div><div class="evt-sous">Pose ta question en commentaire, avec un point d'interrogation ?</div>${p0}`);
    await nina(hasard(N.intro || ['Conférence de presse du coach Dédé. Posez vos questions, il y répondra à côté.']), true);
    await dede(L.intro, 'content');
    // Les questions arrivent pendant 22 secondes
    s.ouvert = true; const fin = Date.now() + 22000;
    const maj = setInterval(() => {
      const c = $('evt') && $('evt').querySelector('.evt-sous');
      if (c) c.textContent = s.questions.size ? '❓ ' + s.questions.size + (s.questions.size > 1 ? ' questions reçues' : ' question reçue') + ' · écris la tienne avec un ?' : 'Pose ta question en commentaire, avec un point d\'interrogation ?';
    }, 400);
    const flashs = setInterval(flash, 3500);
    while (Date.now() < fin) await attendre(250);
    clearInterval(maj); clearInterval(flashs); s.ouvert = false;
    let qs = [...s.questions.values()].sort(() => Math.random() - .5).slice(0, 3).map(q => ({ nom: prenom(q.nom), texte: q.texte, vraie: true }));
    if (!qs.length) {
      await nina(hasard(N.vide || ['Aucune question ? La rédaction en a prévu quelques-unes. Elles sont entièrement imaginaires.']), false);
      qs = (L.imaginaires || ['Coach, pourquoi tant de moustache ?']).slice().sort(() => Math.random() - .5).slice(0, 2).map(t => ({ nom: 'la rédaction', texte: t, vraie: false }));
    }
    for (const q of qs) {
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
    if (etat.enCours) return false;
    etat.enCours = true; etat.dernier = Date.now();
    try { await f(); } catch (e) { console.warn('événement', e); fermer(); etat.var = etat.conf = null; }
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
    if (!choix.length) return null;
    const c = choix[etat.prochain++ % choix.length];
    return () => lancer(c === 'var' ? scenesVAR : sceneConference);
  }
  Object.assign(window.SPECTACLE = window.SPECTACLE || {}, {
    commentaire, planifier, reglagesEvenements: REGLAGES, lireVote,
    conference: () => lancer(sceneConference), var: () => lancer(scenesVAR),
    evenementEnCours: () => etat.enCours,
    ouvert: () => !!((etat.var && etat.var.ouvert) || (etat.conf && etat.conf.ouvert))
  });
})();
