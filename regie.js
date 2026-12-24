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
body.diffusion #reglages,body.diffusion #bandeau,body.diffusion #lancer .aide,body.diffusion #regie{display:none!important}
body.diffusion,body.diffusion *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
html:has(body.diffusion),body.diffusion{touch-action:none;overscroll-behavior:none;position:fixed;inset:0;width:100%;height:100%;overflow:hidden}
#zones-tiktok{position:fixed;inset:0;z-index:99998;pointer-events:none;font:800 12px Rubik,Arial,sans-serif;color:#fff}
#zones-tiktok div{position:absolute;background:#ff2d5588;border:2px dashed #fff;display:flex;align-items:center;justify-content:center;text-align:center}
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
  const bloquerPoses = e => { if (e.touches && e.touches.length > 1) e.preventDefault(); };
  const bloquerDefil = e => { if (!e.target.closest || !e.target.closest('#reglages,#regie')) e.preventDefault(); };
  function diffusion(on, memoriser) {
    const b = document.body; on = on === undefined ? !b.classList.contains('diffusion') : on;
    b.classList.toggle('diffusion', on);
    window.dispatchEvent(new Event('resize'));
    if (on) {
      document.getElementById('reglages')?.classList.remove('on');
      b.classList.remove('panneau-ouvert');
      // iPhone : requestFullscreen n'existe pas ; c'est l'installation sur l'écran d'accueil qui masque les barres de Safari. Ailleurs, on essaie.
      const d = document.documentElement;
      if (d.requestFullscreen && !document.fullscreenElement && !/iPhone|iPad/.test(navigator.userAgent)) d.requestFullscreen().catch(() => {});
      document.addEventListener('gesturestart', bloquer, { passive: false });
      document.addEventListener('touchmove', bloquerPoses, { passive: false });
      document.addEventListener('touchmove', bloquerDefil, { passive: false });
      document.addEventListener('dblclick', bloquer, { passive: false });
      document.addEventListener('contextmenu', bloquer);
      try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* rien */ }
    } else {
      document.removeEventListener('gesturestart', bloquer);
      document.removeEventListener('touchmove', bloquerPoses);
      document.removeEventListener('touchmove', bloquerDefil);
      document.removeEventListener('dblclick', bloquer);
      document.removeEventListener('contextmenu', bloquer);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    if (memoriser) { try { localStorage.setItem('selection.diffusion', on ? '1' : '0'); } catch (e) { /* rien */ } }
    try { sessionStorage.setItem('selection.diffusion', on ? '1' : '0'); } catch (e) { /* rien */ }
    window.dispatchEvent(new Event('resize'));
    return on;
  }
  // Zone laissée libre pour les commentaires et boutons TikTok (en % de la hauteur, en bas)
  function marge(v) { const x = X(); if (x && x.reglages) { x.reglages().margeTikTok = v; } window.dispatchEvent(new Event('resize')); }
  // Aide de réglage : montre où TikTok pose ses boutons, commentaires et barre du haut (à ne jamais laisser pendant un live)
  let zonesT = 0;
  function zones(on, duree) {
    let z = document.getElementById('zones-tiktok'); clearTimeout(zonesT);
    if (!on) { if (z) z.remove(); return false; }
    if (!z) z = document.createElement('div'), z.id = 'zones-tiktok', document.body.appendChild(z);
    const libre = Math.max(0, Number((X() && X().reglages().margeTikTok) || 0));
    z.innerHTML = '<div style="left:0;top:0;width:100%;height:11%">barre TikTok (profil, spectateurs)</div>' +
      '<div style="left:0;top:62%;width:72%;height:26%">commentaires TikTok</div><div style="right:0;top:40%;width:16%;height:38%">boutons</div>' +
      '<div style="left:0;top:88%;width:100%;height:12%">champ de saisie</div>' + (libre ? '<div style="left:0;bottom:0;width:100%;height:' + libre + '%;background:#22b35e66">bas libéré ' + libre + ' %</div>' : '');
    zonesT = setTimeout(() => zones(false), duree || 60000);
    return true;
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
    // Jeu & Rythme
    const sel = () => window.SELECTION || {};
    groupe('Rythme de passage', ['auto', 'court', 'moyen', 'long'].map(r => btn(r.toUpperCase(), () => {
      sel().setRythme?.(r); majDiag();
    })));
    groupe('Animation humaine (régie privée)', [
      btn('🎙 Duo Nina & Dédé', () => sel().simulerNinaDede?.()),
      btn('💬 Dialogue au hasard', () => { const l = (window.REPLIQUES || {}).sketchs || []; const ok = l.filter(x.sketchOk); x.annonces.splice(1, 0, { sketch: hasard(ok.length ? ok : l), expire: Date.now() + 20000 }); }),
      btn('⚽ Tirs au but', () => x.lancerTirs()),
      btn('🏳 Quiz drapeau', () => x.lancerQuiz()),
      bascule('Pause du jeu', () => !!window.SELECTION.pause, v => { window.SELECTION.pause = v; })
    ]);
    // Scènes
    groupe('Scènes football', [btn('🎤 Conférence de presse', () => S.conference()), btn('📺 VAR de la honte', () => S.var())]);
    // Tests en mode démo (aucun avantage de jeu)
    if (x.demo) groupe('Simulation démo (aucun avantage)', [
      btn('🌊 100 commentaires', () => sel().simuler100?.()),
      btn('✅ Tester Sélection', () => sel().simulerCandidat?.('', true)),
      btn('❌ Tester Refus', () => sel().simulerCandidat?.('', false)),
      btn('🎁 Cadeau spontané', () => sel().simulerCadeauSpontane?.())
    ]);
    // Réglages en direct
    const R = () => (x.reglages ? x.reglages() : {}), sauver = () => x.sauverReglages && x.sauverReglages();
    const E = S.reglagesEvenements || {};
    groupe('Réglages en direct', [
      bascule('Conférence', () => E.conference !== false, v => { E.conference = v; }),
      bascule('VAR', () => E.var !== false, v => { E.var = v; }),
      bascule('Sons', () => R().sons !== false, v => { R().sons = v; sauver(); }),
      bascule('Voix de Dédé', () => R().voixDede !== false, v => { R().voixDede = v; sauver(); }),
      bascule('Nina (speakerine)', () => R().speaker !== false, v => { R().speaker = v; sauver(); }),
      bascule('Musique de fond', () => R().musique !== false, v => { R().musique = v; sauver(); }),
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
    const x = X(), V = window.VOIX_DEDE, S = window.SELECTION || {};
    const m = S.moteurResume ? S.moteurResume() : null;
    const l = [
      'Mode : ' + (x && x.demo ? 'SIMULATION (démo)' : 'TIKTOK RÉEL'),
      'File d\'attente : ' + (m ? `${m.taille} / ${m.capacite}` : '?') + ' · rythme : ' + (S.rythme ? S.rythme() : 'auto'),
      'Voix de Dédé : ' + (V ? V.phrases.length + ' phrases' + (S.voixPrete && S.voixPrete() ? ' (prêtes)' : ' (touche « Activer le son »)') : 'absentes'),
      'Annonces en attente : ' + (x ? x.annonces.length : '?') + ' · doublons filtrés : ' + (m ? m.stats.doublons : 0),
      'Sélectionnés : ' + (m ? m.stats.oui : 0) + ' · Recalés : ' + (m ? m.stats.non : 0) + ' · Cadeaux reçus : ' + (m ? m.stats.cadeaux : 0),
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
  const memoire = (function () { try { return localStorage.getItem('selection.diffusion') === '1' || sessionStorage.getItem('selection.diffusion') === '1'; } catch (e) { return false; } })();
  if (/[?&]diffusion=0\b/.test(location.search)) { try { localStorage.setItem('selection.diffusion', '0'); sessionStorage.setItem('selection.diffusion', '0'); } catch (e) { /* rien */ } }
  else if (/[?&]diffusion\b/.test(location.search) || /[?&]live\b/.test(location.search) || memoire) window.addEventListener('load', () => {
    if (!document.body.classList.contains('panneau-ouvert')) diffusion(true, /[?&]diffusion\b/.test(location.search));
  });
  if (/[?&]zones\b/.test(location.search)) window.addEventListener('load', () => zones(true, 600000));
  let touches = [];
  document.addEventListener('pointerdown', e => {
    if (document.body.classList.contains('partage')) return;
    if (e.clientX > 110 || e.clientY > 110) { touches = []; return; }
    const m = Date.now(), diff = document.body.classList.contains('diffusion');
    touches = touches.filter(t => m - t < (diff ? 4000 : 3000)); touches.push(m);
    // En mode diffusion, la régie locale et les réglages restent cachés : seul un geste long (7 touches) quitte le mode, ou la tablette
    if (diff) { if (touches.length >= 7) { touches = []; diffusion(false, true); } return; }
    if (touches.length >= 5) { touches = []; basculer(); }
  }, true);
  document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'R' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) basculer(); });
  // Dans les réglages du jeu : bouton pour entrer en mode diffusion
  function sectionReglages() {
    const reg = document.getElementById('reglages'); if (!reg || document.getElementById('dif-bloc')) return;
    const bloc = document.createElement('div'); bloc.id = 'dif-bloc';
    bloc.innerHTML = '<h3>Mode diffusion (iPhone)</h3><p class="aide">Ce mode masque la barre de connexion. Pour masquer aussi la roue et le bouton Arrêter, coche « Masquer les boutons pendant le jeu » avant de démarrer. Pour arrêter, garde un doigt deux secondes au centre du terrain ou utilise la régie. Les éléments ajoutés par TikTok et iOS restent sous leur contrôle.</p>' +
      '<label>Libérer le bas de l\'écran pour les commentaires TikTok</label><select id="dif-marge"><option value="0">Non (jeu en plein écran)</option><option value="10">Un peu (10 %)</option><option value="20">Moyen (20 %)</option><option value="30">Beaucoup (30 %)</option></select>' +
      '<button id="dif-zones" class="fin doux" type="button">Voir les zones TikTok (1 minute)</button><button id="dif-go" class="fin" type="button">Passer en mode diffusion</button>';
    const cible = Array.from(reg.querySelectorAll('h3')).find(h => /Messages reçus/i.test(h.textContent));
    if (cible) cible.parentNode.insertBefore(bloc, cible); else reg.appendChild(bloc);
    const sel = document.getElementById('dif-marge'); { const m = X() && X().reglages().margeTikTok; sel.value = String(m === undefined ? 30 : (m || 0)); }
    sel.onchange = () => { marge(Number(sel.value)); const x = X(); if (x && x.sauverReglages) x.sauverReglages(); };
    document.getElementById('dif-zones').onclick = () => zones(true, 60000);
    document.getElementById('dif-go').onclick = () => { const r = document.getElementById('reglages'); if (r) r.classList.remove('on'); diffusion(true, true); };
  }
  window.addEventListener('load', () => setTimeout(sectionReglages, 900));
  window.REGIE = { ouvrir, fermer, basculer, diffusion, marge, zones, erreurs: () => erreurs.slice() };
})();
