// LE SÉLECTIONNEUR — télécommande privée (côté jeu, sur l'iPhone qui diffuse).
// Le jeu publie son état (chiffré) et reçoit les ordres de la régie (regie.html, sur la tablette) par le canal chiffré de canal.js.
// SÉCURITÉ : aucune clé de connexion (Euler Stream…) ne sort jamais d'ici. Seuls les ordres de la liste blanche ci-dessous sont acceptés.
// Sans le code secret de 26 caractères, impossible de lire l'état ou d'envoyer un ordre. Les cadeaux, likes et abonnements n'ont toujours aucun effet sur le jeu.
(function () {
  'use strict';
  const CLE = 'selection.telecommande';
  const S = () => window.SELECTION || null;
  const X = () => (window.SELECTION && window.SELECTION.ctx) || null;
  const $ = id => document.getElementById(id);
  const t0 = Date.now();
  let cfg = { code: '', actif: false };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { /* rien */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(cfg)); } catch (e) { /* rien */ } };
  const T = window.TELECOMMANDE = { vu: 0, tablette: 0, nbOrdres: 0, nbRefus: 0, canal: null };

  // ---------- Surveillance : erreurs, avertissements audio, images par seconde ----------
  const alertes = [];
  const noterAlerte = m => { alertes.push(new Date().toLocaleTimeString('fr-FR') + ' ' + String(m).slice(0, 120)); if (alertes.length > 12) alertes.shift(); };
  ['warn', 'error'].forEach(k => { const o = console[k]; console[k] = function () { try { const m = Array.from(arguments).map(a => (a && a.message) || String(a)).join(' '); if (/^(son|voix|audio|nina|animateur|spectacle|chaos|gag)/i.test(m)) noterAlerte(m); } catch (e) { /* rien */ } return o.apply(console, arguments); }; });
  let fps = 0, img = 0, tImg = performance.now();
  (function boucleImg() { img++; const n = performance.now(); if (n - tImg >= 3000) { fps = Math.round(img * 1000 / (n - tImg)); img = 0; tImg = n; } requestAnimationFrame(boucleImg); })();
  let etatAudioVu = '';
  setInterval(() => { const s = S(), ac = s && s.audio && s.audio(); const e = ac ? ac.state : 'absent'; if (e !== etatAudioVu) { if (etatAudioVu) noterAlerte('audio : ' + etatAudioVu + ' → ' + e); etatAudioVu = e; } }, 1500);

  // ---------- Pause réelle : le chrono du match s'arrête aussi ----------
  let pauseDepuis = 0, voile = null;
  function pause(v) {
    const s = S(); if (!s) return false;
    if (v && !s.pause) {
      s.pause = true; pauseDepuis = Date.now();
      if (!voile) { voile = document.createElement('div'); voile.id = 'pause-live'; voile.innerHTML = '<div>⏸<br>PAUSE<small>On revient dans un instant</small></div>'; document.body.appendChild(voile); }
      voile.classList.add('on');
    } else if (!v && s.pause) {
      s.pause = false;
      const dt = pauseDepuis ? Date.now() - pauseDepuis : 0; pauseDepuis = 0;
      if (dt > 0) { s.prolonger(dt); const b = s.suspension && s.suspension(); if (b) b.fin += dt; }
      if (voile) voile.classList.remove('on');
    }
    return !!s.pause;
  }
  const st = document.createElement('style');
  st.textContent = `#pause-live{position:fixed;inset:0;z-index:9000;background:#040b1ce8;display:none;align-items:center;justify-content:center;text-align:center;color:#ffd23f;font:900 18vmin/1 Bungee,Impact,sans-serif;pointer-events:none}
#pause-live.on{display:flex}#pause-live small{display:block;margin-top:3vmin;font:700 4vmin Rubik,Arial,sans-serif;color:#fff}
#tc-bloc code.tc-code{display:block;font:800 20px/1.5 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;background:#fff8d6;border:2px dashed #c9a400;border-radius:10px;padding:10px;margin:8px 0;word-break:break-all;text-align:center}
#tc-bloc .tc-qr{background:#fff;padding:10px;border-radius:10px;display:inline-block;margin:6px 0}#tc-bloc .tc-qr svg{display:block;width:210px;height:210px}
#tc-bloc input.tc-lien{width:100%;font:12px ui-monospace,Menlo,monospace;padding:8px;border:2px solid #ccd;border-radius:8px}`;
  document.head.appendChild(st);

  // ---------- Petites aides ----------
  const nomPays = c => { const x = X(); return (x && x.nomPays && x.nomPays(c)) || c; };
  const sauverR = () => { const x = X(); if (x && x.sauverReglages) x.sauverReglages(); };
  const regl = () => { const x = X(); return x && x.reglages ? x.reglages() : {}; };
  const sauverInterdits = () => { try { localStorage.setItem('selection.interdits', JSON.stringify(Array.from(window.INTERDITS || []))); } catch (e) { /* rien */ } };
  const catalogue = () => {
    const SP = window.SPECTACLE || {}, V = window.V2 || {};
    return {
      cadeaux: SP.liste ? SP.liste() : [], chaos: SP.chaosListe ? SP.chaosListe() : [],
      gags: V.gags && V.gags.liste ? V.gags.liste() : [], secrets: V.secrets && V.secrets.liste ? V.secrets.liste() : [],
      types: ['regle', 'dede', 'chamaille', 'sketch', 'gag', 'chaos', 'bilan', 'passants']
    };
  };

  // ---------- L'état envoyé à la tablette (jamais de clé) ----------
  function etat() {
    const s = S(), x = X(); if (!s || !x) return { pret: false, t: Date.now() };
    const R = regl(), SP = window.SPECTACLE || {}, V = window.V2 || {}, A = window.ANIMATEUR || {}, RG = window.REGIE || {};
    const m = s.manche ? s.manche() : null, J = s.J ? s.J() : null, ac = s.audio && s.audio();
    const top = s.classement ? s.classement().slice(0, 5).map(([c, p]) => [nomPays(c), c, p]) : [];
    const coupe = s.classementCoupe ? s.classementCoupe().slice(0, 3).map(([c, n]) => [nomPays(c), n]) : [];
    const E = SP.reglagesEvenements || {};
    const b = s.suspension && s.suspension();
    return {
      pret: true, t: Date.now(), v: 1, marche: Math.round((Date.now() - t0) / 1000), fps,
      jeu: { arrete: !!s.arrete?.(), demo: !!x.demo, pause: !!s.pause, diffusion: document.body.classList.contains('diffusion'), fin: s.finLive ? s.finLive() : 0, spect: s.nbSpect ? s.nbSpect() : 0, actifs: x.actifs ? x.actifs() : 0, file: x.annonces ? x.annonces.length : 0, occupe: !!(x.occupe && x.occupe()), voixPrete: !!(s.voixPrete && s.voixPrete()), cachee: document.hidden, marge: R.margeTikTok || 0 },
      conn: s.connexion ? s.connexion() : null,
      match: m ? { n: m.n, phase:m.phase, reste:s.reste(), rush: !!m.rush, top, coupe, suspendu: b && Date.now() < b.fin ? [nomPays(b.code), Math.round((b.fin - Date.now()) / 1000)] : null } : null,
      stats: J ? { admis: J.admis || 0, refoules: J.refoules || 0, matchs: J.matchs || 0 } : null,
      audio: { piper: window.SPEAKER?.etat?.(), diagnostic:x.santeAudio, etat: ac ? ac.state : 'absent', volumes: s.volumes ? s.volumes() : {}, muet: !!R.muetTout, sons: R.sons !== false, voix: R.voix !== false, voixDede: R.voixDede !== false, speaker: R.speaker !== false, musique: R.musique !== false },
      reg: {
        conference: E.conference !== false, var: E.var !== false, chaos: E.chaos !== false,
        nina: !V.nina || V.nina.proba > 0, secrets: !V.secrets || V.secrets.actif !== false, animateur: A.actif !== false
      },
      interdits: Array.from(window.INTERDITS || []), catalogue: catalogue(),
      journal: (s.journal ? s.journal() : []).slice(0, 25), types: s.typesRecus ? s.typesRecus() : {},
      erreurs: (RG.erreurs ? RG.erreurs() : []).slice(-6), alertes: alertes.slice(-8),
      animateur: A.journal ? A.journal.slice(-6) : []
    };
  }

  // ---------- Les ordres acceptés (liste blanche) ----------
  const NIVEAUX = ['voix', 'nina', 'musique', 'sfx', 'public'];
  const BASC = { sons: 'sons', voix: 'voix', voixDede: 'voixDede', speaker: 'speaker', musique: 'musique' };
  const ORDRES = {
    pause: a => { pause(!!a.v); return a.v ? 'jeu en pause' : 'le jeu reprend'; },
    vol: a => { if (!NIVEAUX.includes(a.k)) throw new Error('canal inconnu'); S().volume(a.k, a.v); return 'volume ' + a.k + ' = ' + Math.round(100 * Number(a.v)) + ' %'; },
    muet: a => { S().muetTout(!!a.v); return a.v ? 'tout est coupé' : 'le son est remis'; },
    reg: a => { if (!BASC[a.k]) throw new Error('réglage inconnu'); regl()[BASC[a.k]] = !!a.v; sauverR(); return a.k + (a.v ? ' activé' : ' coupé'); },
    evt: a => { const E = (window.SPECTACLE || {}).reglagesEvenements; if (!E || !['conference', 'var', 'chaos'].includes(a.k)) throw new Error('inconnu'); E[a.k] = !!a.v; return a.k + (a.v ? ' activé' : ' coupé'); },
    nina: a => { if (window.V2 && V2.nina) V2.nina.proba = a.v ? .3 : 0; return 'Nina sur le terrain : ' + (a.v ? 'oui' : 'non'); },
    secrets: a => { if (window.V2 && V2.secrets) V2.secrets.actif = !!a.v; return 'animations secrètes : ' + (a.v ? 'oui' : 'non'); },
    animateur: a => { if (window.ANIMATEUR) ANIMATEUR.actif = !!a.v; return 'animateur automatique : ' + (a.v ? 'oui' : 'non'); },
    interdit: a => {
      const id = String(a.id || ''); if (!/^(cadeau|chaos|gag|secret|type):[a-z0-9_]+$/.test(id)) throw new Error('animation inconnue');
      if (a.v) INTERDITS.add(id); else INTERDITS.delete(id);
      sauverInterdits(); return id.replace(':', ' ') + (a.v ? ' désactivée' : ' réactivée');
    },
    lancer: a => {
      const s = S(), x = X(), k = a.k, id = String(a.id || ''), SP = window.SPECTACLE || {}, A = window.ANIMATEUR;
      if (['tirs','quiz','conference','var'].includes(k)) {
        if (x.occupe() || window.V2?.parole?.()) throw Error('Une animation est déjà en cours.');
        if (!x.actifs()) throw Error('Aucun joueur actif. Spectacle en cours.');
        if (!x.placePour(k)) throw Error('Attends la prochaine manche ou la fin de la remise de la coupe.');
        if (k === 'quiz' && !x.joueursQuiz()) throw Error('Le quiz attend un joueur sélectionné actif.');
      }
      if (k === 'tirs') { x.lancerTirs(); return 'tirs au but lancés'; }
      if (k === 'quiz') { x.lancerQuiz(); return 'quiz lancé'; }
      if (k === 'conference') { SP.conference(); return 'conférence de presse lancée'; }
      if (k === 'var') { SP.var(); return 'VAR lancée'; }
      if (k === 'chaos') { if (!SP.chaos(id || null)) throw new Error('impossible maintenant'); return 'chaos lancé'; }
      if (k === 'cadeau') { if (!x.demo) throw Error('Test cadeau réservé au mode démo'); if (!SP.jouer(id, { nom: 'Test' }, 1)) throw new Error('impossible'); return 'réaction lancée (aucun avantage de jeu)'; }
      if (k === 'semaine') { if (!SP.annoncerSemaine || !SP.annoncerSemaine()) throw new Error('pas encore de classement de la semaine'); return 'classement de la semaine'; }
      if (A && ['regle', 'dede', 'chamaille', 'sketch', 'gag', 'chaos', 'bilan', 'passants'].includes(k)) { A.forcer = k; return 'demandé : ' + k + ' (au prochain temps calme)'; }
      throw new Error('ordre inconnu');
    },
    match: a => {
      const s = S();
      if (a.k === 'fin') { s.finirManche(); return 'match terminé'; }
      if (a.k === 'plus') { s.prolonger(60000); return '+1 minute'; }
      if (a.k === 'dernier') { s.dernierMatch(false); return 'dernière équipe lancée : tirs au but, puis photo de la soirée et adieux de Dédé'; }
      if (a.k === 'stop') { s.arretImmediat(); return 'Jeu et son arrêtés. Termine le LIVE dans TikTok.'; }
      if (a.k === 'reprendre') { s.reprendre(); return 'le jeu reprend'; }
      throw new Error('ordre inconnu');
    },
    reconnecter: () => { S().reconnecter(); return 'nouvelle connexion lancée'; },
    reveil: () => { S().verifierSon(); return 'contrôle du son lancé (si le son reste muet, touche l\'écran de l\'iPhone une fois)'; },
    diffusion: a => { if (window.REGIE) REGIE.diffusion(!!a.v, true); return 'mode diffusion : ' + (a.v ? 'oui' : 'non'); },
    marge: a => { const v = Math.max(0, Math.min(35, Number(a.v) || 0)); regl().margeTikTok = v; sauverR(); if (window.REGIE) REGIE.marge(v); return 'marge TikTok : ' + v + ' %'; },
    zones: a => { if (window.REGIE) REGIE.zones(String(a.k) === '1', 60000); return String(a.k) === '1' ? 'zones TikTok affichées 1 minute' : 'zones cachées'; },
    etat: () => 'état envoyé'
  };
  let fenetre = [];
  function recevoir(kind, d) {
    if (kind !== 'ordre' || !d) return;
    T.tablette = Date.now();
    const n = Date.now(); fenetre = fenetre.filter(t => n - t < 2000); fenetre.push(n);
    if (fenetre.length > 12) { T.nbRefus++; return; } // trop d'ordres d'un coup : on ignore
    let ok = true, msg = '';
    try { const f = ORDRES[d.c]; if (!f) throw new Error('ordre inconnu'); msg = f(d.a || {}); T.nbOrdres++; }
    catch (e) { ok = false; msg = e.message || String(e); T.nbRefus++; }
    if (T.canal) { T.canal.envoyer('ack', { n: d.n, c: d.c, ok, msg }); setTimeout(publier, 250); }
  }

  // ---------- Canal ----------
  let minuteur = 0, lienAff = null;
  function publier() { if (T.canal && T.canal.etat === 'connecté') T.canal.envoyer('etat', etat(), { garder: true }); }
  function ouvrir() {
    fermer();
    if (!cfg.actif || !cfg.code || !window.CANAL) return;
    T.canal = CANAL.ouvrir(cfg.code, {
      role: 'jeu', surMessage: recevoir,
      surEtat: () => { majPanneau(); },
      surConnecte: () => { setTimeout(publier, 300); }
    });
    minuteur = setInterval(publier, 3000);
  }
  function fermer() { clearInterval(minuteur); if (T.canal) { T.canal.fermer(); T.canal = null; } }
  const lien = () => { const base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''); return base + 'regie.html#cle=' + encodeURIComponent(cfg.code); };

  // ---------- Panneau dans les réglages (visible seulement quand on ouvre les réglages sur l'iPhone) ----------
  let panneau = null;
  function construire() {
    const reg = $('reglages'); if (!reg || panneau) return;
    panneau = document.createElement('div'); panneau.id = 'tc-bloc';
    panneau.innerHTML = '<h3>Régie à distance (tablette)</h3>' +
      '<p class="aide">Ta tablette contrôle le jeu pendant que l\'iPhone diffuse. Tout passe par un canal <b>chiffré</b> : sans le code ci-dessous, personne ne peut lire ni commander quoi que ce soit. Ta clé Euler Stream ne quitte jamais l\'iPhone.</p>' +
      '<p id="tc-etat" class="aide"></p><div id="tc-zone"></div>' +
      '<button id="tc-creer" class="fin" type="button">Créer mon code secret</button>' +
      '<button id="tc-montrer" class="fin doux" type="button" hidden>Afficher le code et le QR code</button>' +
      '<button id="tc-nouveau" class="fin doux" type="button" hidden>Changer de code (l\'ancien est annulé)</button>' +
      '<button id="tc-stop" class="fin doux" type="button" hidden>Arrêter la régie à distance</button>';
    const cible = Array.from(reg.querySelectorAll('h3')).find(h => /Messages reçus/i.test(h.textContent));
    if (cible) cible.parentNode.insertBefore(panneau, cible); else reg.appendChild(panneau);
    $('tc-creer').onclick = () => { cfg.code = CANAL.nouveauCode(); cfg.actif = true; sauver(); ouvrir(); lienAff = true; majPanneau(); };
    $('tc-nouveau').onclick = () => { if (!confirm('Changer le code ? La tablette devra être reliée à nouveau.')) return; cfg.code = CANAL.nouveauCode(); sauver(); ouvrir(); lienAff = true; majPanneau(); };
    $('tc-montrer').onclick = () => { lienAff = !lienAff; majPanneau(); };
    $('tc-stop').onclick = () => { cfg.actif = false; cfg.code = ''; sauver(); fermer(); lienAff = false; majPanneau(); };
    majPanneau();
  }
  function qrSvg(texte) {
    return new Promise(res => {
      const faire = () => { try { const q = qrcode(0, 'M'); q.addData(texte); q.make(); res(q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })); } catch (e) { res(''); } };
      if (window.qrcode) return faire();
      const sc = document.createElement('script'); sc.src = 'outils/vendor/qrcode.js'; sc.onload = faire; sc.onerror = () => res(''); document.head.appendChild(sc);
    });
  }
  function majPanneau() {
    if (!panneau) return;
    const c = T.canal, a = cfg.actif && cfg.code;
    $('tc-creer').hidden = !!a; $('tc-montrer').hidden = !a; $('tc-nouveau').hidden = !a; $('tc-stop').hidden = !a;
    $('tc-montrer').textContent = lienAff ? 'Masquer le code' : 'Afficher le code et le QR code';
    const vu = T.tablette ? Math.round((Date.now() - T.tablette) / 1000) : null;
    $('tc-etat').textContent = !a ? 'Pas encore reliée.' : 'Canal : ' + (c ? c.etat + (c.courtier ? ' (' + c.courtier + ')' : '') : '…') + ' · tablette : ' + (vu === null ? 'jamais vue' : vu < 20 ? 'connectée' : 'vue il y a ' + (vu > 90 ? Math.round(vu / 60) + ' min' : vu + ' s')) + ' · ordres reçus : ' + T.nbOrdres;
    const z = $('tc-zone');
    if (!a || !lienAff) { z.innerHTML = ''; return; }
    if (z.dataset.code === cfg.code) return;
    z.dataset.code = cfg.code;
    z.innerHTML = '<p class="aide"><b>Sur la tablette</b> : ouvre l\'appareil photo, scanne ce QR code et ouvre le lien. Sinon, recopie le lien ci-dessous (ou envoie-le toi par message). <b>Ne le montre à personne et ne le montre jamais en live.</b></p><div class="tc-qr" id="tc-qr"></div><code class="tc-code">' + CANAL.joliCode(cfg.code) + '</code><input class="tc-lien" readonly value="' + lien().replace(/"/g, '') + '">';
    qrSvg(lien()).then(svg => { const q = $('tc-qr'); if (q) q.innerHTML = svg || '(QR code indisponible : utilise le lien)'; });
    const i = z.querySelector('input'); if (i) i.onfocus = () => i.select();
  }
  const surReglages = () => { construire(); };
  window.addEventListener('load', () => { surReglages(); setTimeout(ouvrir, 1200); });
  setInterval(() => { if ($('reglages') && $('reglages').classList.contains('on')) { construire(); majPanneau(); } else if (panneau && cfg.actif) { /* pas de mise à jour inutile */ } }, 2000);
  Object.assign(T, { etat, publier, ouvrir, fermer, pause, code: () => cfg.code, actif: () => !!cfg.actif, ORDRES: () => Object.keys(ORDRES), configurer: (code, actif) => { cfg.code = code; cfg.actif = actif !== false; sauver(); ouvrir(); } });
})();
