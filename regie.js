// Dédé 2.0 — RÉGIE PRIVÉE et MODE DIFFUSION.
// La régie est un panneau caché : elle ne s'ouvre qu'avec « ?regie » dans l'adresse, ou en touchant 5 fois de suite le coin en haut à gauche
// de l'écran (zone invisible), ou avec Maj+R au clavier. Elle ne change rien au jeu : elle sert à tout tester sans attendre.
// Le mode diffusion cache les boutons de réglage, bloque le zoom et garde l'écran allumé. Aucune promesse sur l'interface de l'iPhone/TikTok.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const X = () => (window.SELECTION && window.SELECTION.ctx) || null;
  const SP = () => window.SPECTACLE || {};
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const erreurs = [];
  const noter = m => { erreurs.push(new Date().toLocaleTimeString('fr-FR') + ' ' + String(m).slice(0, 140)); if (erreurs.length > 8) erreurs.shift(); if (ouverte) majDiag(); };
  window.addEventListener('error', e => noter(e.message + (e.filename ? ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')' : '')));
  window.addEventListener('unhandledrejection', e => noter('promesse : ' + (e.reason && e.reason.message || e.reason)));
  let ouverte = false, panneau = null, diag = null;

  // ---------- Mode diffusion ----------
  const st = document.createElement('style');
  st.textContent = `
body.diffusion #engrenage,body.diffusion #reglages{display:none!important}
body.diffusion,body.diffusion *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.diffusion{touch-action:manipulation;overscroll-behavior:none}
#regie{position:fixed;z-index:99999;left:50%;top:8px;transform:translateX(-50%);width:min(94vw,430px);max-height:92vh;overflow:auto;background:#0b1020f5;color:#fff;
  border:3px solid #ffd23f;border-radius:16px;padding:10px 12px 14px;font:600 14px/1.3 Rubik,Arial,sans-serif;box-shadow:0 10px 40px #000c;-webkit-overflow-scrolling:touch}
#regie h2{margin:0 0 6px;font-size:17px;color:#ffd23f;display:flex;justify-content:space-between;align-items:center}
#regie h3{margin:10px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#9ec1ff}
#regie .g{display:flex;flex-wrap:wrap;gap:5px}
#regie button{background:#243056;color:#fff;border:0;border-radius:9px;padding:8px 10px;font:700 13px Rubik,Arial,sans-serif;min-height:36px}
#regie button:active{background:#ffd23f;color:#111}
#regie button.on{background:#1faa59}#regie button.off{background:#8a2230}
#regie button.x{background:#c1121f}
#regie pre{margin:4px 0 0;white-space:pre-wrap;font:12px/1.35 ui-monospace,Menlo,monospace;color:#cfe0ff;background:#ffffff10;border-radius:8px;padding:6px}
#regie input[type=range]{width:100%}`;
  document.head.appendChild(st);
  function diffusion(on) {
    const b = document.body; on = on === undefined ? !b.classList.contains('diffusion') : on;
    b.classList.toggle('diffusion', on);
    if (on) {
      const d = document.documentElement;
      if (d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().catch(() => {});
      document.addEventListener('gesturestart', bloquer, { passive: false });
    } else {
      document.removeEventListener('gesturestart', bloquer);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    try { sessionStorage.setItem('selection.diffusion', on ? '1' : '0'); } catch (e) { /* rien */ }
    return on;
  }
  const bloquer = e => e.preventDefault();

  // ---------- Panneau ----------
  const btn = (txt, f, cls) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; b.addEventListener('click', () => { try { f(b); } catch (e) { noter('régie : ' + e.message); } }); return b; };
  const groupe = (titre, boutons) => { const h = document.createElement('h3'); h.textContent = titre; const g = document.createElement('div'); g.className = 'g'; boutons.forEach(b => g.appendChild(b)); panneau.append(h, g); return g; };
  function bascule(nom, lire, ecrire) {
    const b = btn('', () => { ecrire(!lire()); maj(); });
    const maj = () => { b.textContent = nom + ' : ' + (lire() ? 'OUI' : 'NON'); b.className = lire() ? 'on' : 'off'; };
    maj(); return b;
  }
  function construire() {
    panneau = document.createElement('div'); panneau.id = 'regie';
    const t = document.createElement('h2'); t.innerHTML = '<span>🎛 Régie (privée)</span>';
    t.appendChild(btn('Fermer', fermer, 'x')); panneau.appendChild(t);
    const x = X(), S = SP();
    // Jeu
    groupe('Jeu', [
      btn('⚽ Tirs au but', () => x.lancerTirs()),
      btn('🏳 Quiz drapeau', () => x.lancerQuiz()),
      btn('💬 Dialogue au hasard', () => { const l = (window.REPLIQUES || {}).sketchs || []; const ok = l.filter(x.sketchOk); x.annonces.splice(1, 0, { sketch: hasard(ok.length ? ok : l), expire: Date.now() + 30000 }); }),
      bascule('Pause du jeu', () => !!window.SELECTION.pause, v => { window.SELECTION.pause = v; })
    ]);
    // Scènes
    groupe('Scènes longues', [btn('🎤 Conférence de presse', () => S.conference()), btn('📺 VAR de la honte', () => S.var())]);
    // Cadeaux (réactions : aucun avantage de jeu)
    groupe('Cadeaux (test, aucun avantage)', [
      btn('Petit', () => S.jouer(hasard(['merci', 'donuts', 'chaise']), { nom: 'Test' }, 0)),
      btn('Moyen', () => S.jouer(hasard(['feux', 'lumiere', 'mascotte', 'rouge']), { nom: 'Test' }, 1)),
      btn('Gros', () => S.jouer(hasard(['ola', 'declaration', 'feux']), { nom: 'Test' }, 2))
    ]);
    groupe('Moments de spectacle', (S.liste ? S.liste() : []).map(id => btn(id, () => S.jouer(id, { nom: 'Test' }))));
    groupe('Chaos du stade', [btn('🎲 Au hasard', () => S.chaos(null))].concat((S.chaosListe ? S.chaosListe() : []).map(id => btn(id, () => S.chaos(id)))));
    // Réglages en direct
    const R = () => (x.reglages ? x.reglages() : {}), sauver = () => x.sauverReglages && x.sauverReglages();
    const E = S.reglagesEvenements || {};
    groupe('Réglages en direct', [
      bascule('Conférence', () => E.conference !== false, v => { E.conference = v; }),
      bascule('VAR', () => E.var !== false, v => { E.var = v; }),
      bascule('Chaos', () => E.chaos !== false, v => { E.chaos = v; }),
      bascule('Sons', () => R().sons !== false, v => { R().sons = v; sauver(); }),
      bascule('Voix de Dédé', () => R().voixDede !== false, v => { R().voixDede = v; sauver(); }),
      bascule('Nina (speakerine)', () => R().speaker !== false, v => { R().speaker = v; sauver(); }),
      bascule('Musique de fond', () => R().musique !== false, v => { R().musique = v; sauver(); }),
      bascule('Nina sur le terrain', () => !window.V2 || !V2.nina || V2.nina.proba > 0, v => { if (window.V2 && V2.nina) V2.nina.proba = v ? .3 : 0; }),
      bascule('Animations secrètes', () => !window.V2 || !V2.secrets || V2.secrets.actif, v => { if (window.V2 && V2.secrets) V2.secrets.actif = v; })
    ]);
    groupe('Fidélité (données réelles)', [btn('🏆 Classement de la semaine', () => { if (!S.annoncerSemaine || !S.annoncerSemaine()) alert('Pas encore de classement : il faut au moins un vrai live enregistré cette semaine.'); })]);
    // Diffusion
    groupe('Diffusion', [
      bascule('Mode diffusion', () => document.body.classList.contains('diffusion'), v => diffusion(v)),
      btn('Plein écran', () => { const d = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen && d.requestFullscreen(); })
    ]);
    // Diagnostic
    const h = document.createElement('h3'); h.textContent = 'Diagnostic'; diag = document.createElement('pre'); panneau.append(h, diag);
    document.body.appendChild(panneau);
  }
  function majDiag() {
    if (!diag) return;
    const x = X(), V = window.VOIX_DEDE;
    const l = [
      'Voix de Dédé : ' + (V ? V.phrases.length + ' phrases' + (window.SELECTION && window.SELECTION.voixPrete && window.SELECTION.voixPrete() ? ' (prêtes)' : ' (pas encore chargées : touche « Activer le son »)') : 'absentes'),
      'File d\'annonces : ' + (x ? x.annonces.length : '?') + ' · spectateurs actifs : ' + (x ? x.actifs() : '?'),
      'Scène en cours : ' + (SP().evenementEnCours && SP().evenementEnCours() ? 'oui' : 'non'),
      'Erreurs récentes : ' + (erreurs.length ? '\n  ' + erreurs.join('\n  ') : 'aucune')
    ];
    diag.textContent = l.join('\n');
  }
  let minuteur = null;
  function ouvrir() { if (ouverte) return; if (!X()) { setTimeout(ouvrir, 500); return; } construire(); ouverte = true; majDiag(); minuteur = setInterval(majDiag, 1500); }
  function fermer() { if (panneau) panneau.remove(); panneau = null; ouverte = false; clearInterval(minuteur); }
  function basculer() { ouverte ? fermer() : ouvrir(); }

  // ---------- Ouvertures discrètes ----------
  // 1) ?regie dans l'adresse ; 2) 5 touches rapides dans le coin en haut à gauche ; 3) Maj+R au clavier
  if (/[?&]regie\b/.test(location.search)) window.addEventListener('load', () => setTimeout(ouvrir, 800));
  if (/[?&]diffusion\b/.test(location.search) || (function () { try { return sessionStorage.getItem('selection.diffusion') === '1'; } catch (e) { return false; } })()) window.addEventListener('load', () => document.body.classList.add('diffusion'));
  let touches = [];
  document.addEventListener('pointerdown', e => {
    if (e.clientX > 110 || e.clientY > 110) { touches = []; return; }
    const m = Date.now(); touches = touches.filter(t => m - t < 3000); touches.push(m);
    if (touches.length >= 5) { touches = []; basculer(); }
  }, true);
  document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'R' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) basculer(); });
  window.REGIE = { ouvrir, fermer, basculer, diffusion, erreurs: () => erreurs.slice() };
})();
