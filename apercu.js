// Aperçu privé : le vrai jeu, avec de faux candidats et de faux cadeaux, pour voir la file, la fiche, le verdict et les remerciements.
// Ce fichier ne s'active qu'avec ?apercu (ou window.APERCU) et passe par le vrai moteur (SELECTION.recevoir).
// Il n'invente aucun spectateur dans un vrai live : ces faux joueurs n'existent que dans l'aperçu.
(function () {
  'use strict';
  if (!(window.APERCU || /[?&]apercu\b/.test(location.search))) return;
  const CANDIDATS = [
    { id: 'karim_dz10', nom: 'Karim', com: 'Maroc, je dribble comme Messi' },
    { id: 'lina.bxl', nom: 'Lina', com: '🇧🇪 je ramène les frites, j’ai trop faim' },
    { id: 'mamadou_sn', nom: 'Mamadou', com: 'Sénégal, je cours plus vite que mon ombre' },
    { id: 'sam_k', nom: 'Sam', com: 'Je suis le meilleur gardien de mon quartier', refus: true },
    { id: 'jade_b', nom: 'Jade', com: 'Pays-Bas, je connais toutes les chansons de foot par cœur' },
    { id: 'noe_77', nom: 'Noé', com: 'Allemagne', refus: true },
    { id: 'ines_fr', nom: 'Inès', com: 'France, ma maman dit que je suis la meilleure' },
    { id: 'yanis_tn', nom: 'Yanis', com: 'Tunisie, je danse et je chante toute la journée' },
    { id: 'sarah_br', nom: 'Sarah', com: 'Brésil, je suis gardienne de but' },
    { id: 'tom_lyon', nom: 'Tom', com: 'France, j’ai la flemme mais je suis là' },
    { id: 'nour_dz', nom: 'Nour', com: 'Algérie, j’ai la hess mais je donne tout' },
    { id: 'leo_it', nom: 'Léo', com: 'Italie, je suis chaud, facile' },
    { id: 'amina_ma', nom: 'Amina', com: 'Maroc, mon crush me regarde' },
    { id: 'diego_ar', nom: 'Diego', com: 'Argentine, je défie Dédé en 1v1' },
    { id: 'jade_ca', nom: 'Jade', com: 'Canada, je mets l’ambiance avec mon freestyle' },
    { id: 'ryan_be', nom: 'Ryan', com: 'Belgique, je tire les penaltys les yeux fermés' },
    { id: 'maelle_ch', nom: 'Maëlle', com: 'Suisse, je serai capitaine un jour' },
    { id: 'oumar_ml', nom: 'Oumar', com: 'Mali, je joue milieu de terrain, je cours partout' },
    { id: 'clara_es', nom: 'Clara', com: 'Espagne, bonjour tout le monde, c’est moi !' },
    { id: 'ibra_ci', nom: 'Ibra', com: 'Côte d’Ivoire, je viens du quartier, on joue sur le béton' },
    { id: 'lucas_pt', nom: 'Lucas', com: 'Portugal, je suis nul mais je m’entraîne' },
    { id: 'sofia_it', nom: 'Sofia', com: 'Italie, ma tenue est trop belle, regarde mon fit' },
    { id: 'adam_dz', nom: 'Adam', com: 'Algérie, l’arbitre est vendu, il faut la VAR' },
    { id: 'emma_de', nom: 'Emma', com: 'Allemagne, je mets l’ambiance, mdr' },
    { id: 'bilal_tn', nom: 'Bilal', com: 'Tunisie, je suis sur le banc depuis toujours' },
    { id: 'noa_nl', nom: 'Noa', com: 'Pays-Bas, je rappe comme un fou, écoute mon flow' },
    { id: 'lea_gb', nom: 'Léa', com: 'Angleterre, je suis chaud pour la finale' }
  ];
  const CADEAUX = [['mia_r', 'Mia', 'Rose'], ['ww.34k', 'ww.34k', 'Donut'], ['tom_off', 'Tom', 'Cœur avec les doigts'], ['luna_ma', 'Luna', 'Couronne'], ['ninas_fan', 'Fanny', 'Galaxie']];
  let rang = 0, kdo = 0, demarre = false, compteur = 0, votants = 0;
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('apercu');
  const css = document.createElement('style');
  css.textContent = `
    html.apercu #reglages, html.apercu #arret-jeu, html.apercu #bandeau { display:none !important }
    #ap-barre{position:fixed;left:0;right:0;top:0;z-index:99998;display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:calc(env(safe-area-inset-top,0px) + 8px) 8px 8px;
      background:#050b1a;color:#cfe4ff;font:700 12px/1.2 -apple-system,Arial,sans-serif}
    #ap-barre b{flex:0 0 30px;min-width:0;font-size:20px;text-align:center;cursor:pointer}
    html.ap-cache #ap-barre{display:none}
    #ap-reveil{position:fixed;left:0;top:0;width:64px;height:64px;z-index:99999;display:none;touch-action:manipulation}
    html.ap-cache #ap-reveil{display:block}
    #ap-barre button{border:0;border-radius:11px;padding:10px 6px;font:900 12px/1 -apple-system,Arial,sans-serif;color:#fff;touch-action:manipulation;background:#2b3a5c}
    #ap-barre button:disabled{opacity:.4}
    #ap-vote{background:#7c3aed !important}#ap-allo{background:#15803d !important}#ap-kdo{background:#a21caf !important}#ap-feinte{background:#b45309 !important}#ap-eq{background:#0e7490 !important}#ap-petit{background:#4d7c0f !important}
    #ap-tir{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:99997;display:none;align-items:center;gap:8px;padding:8px 10px;border-radius:16px;background:#050b1ae6;border:2px solid #ffd23f;color:#fff;font:800 14px/1 -apple-system,Arial,sans-serif}
    #ap-tir button{border:0;border-radius:12px;padding:12px 14px;font:900 18px/1 -apple-system,Arial,sans-serif;background:#16a34a;color:#fff;touch-action:manipulation}
    #ap-tir.fait button{opacity:.45}
    #ap-depart{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;text-align:center;
      background:linear-gradient(180deg,#0b1d3a,#050b1a);color:#fff;font:600 17px/1.4 -apple-system,Arial,sans-serif}
    #ap-depart h2{margin:0;font:900 28px/1.1 -apple-system,Arial,sans-serif}
    #ap-depart button{border:0;border-radius:18px;padding:20px 34px;font:900 22px/1 -apple-system,Arial,sans-serif;background:#22c55e;color:#04210f;touch-action:manipulation}
    #ap-depart small{color:#9ab6dc;max-width:320px}`;
  document.head.appendChild(css);

  // On coupe les animations d'ambiance (sauf la tribune qui dit merci) pour garder la scène nette.
  function calmer() { try { if (window.INTERDITS) window.INTERDITS.has = k => k !== 'cadeau:merci'; } catch (e) { /* rien */ } }

  const jeu = () => window.SELECTION;
  function envoyer(c, meta, tour) {
    const n = ++compteur;
    jeu().recevoir('chat', { uniqueId: c.id + (tour ? '_' + tour : ''), nickname: c.nom, comment: c.com, msgId: 'apercu_' + n + '_' + Date.now() }, meta);
  }
  function ajouter(meta) { const i = rang++; envoyer(CANDIDATS[i % CANDIDATS.length], meta, Math.floor(i / CANDIDATS.length)); }
  // Le jeu choisit lui-même le verdict (pas de verdict forcé) : c'est la vraie mécanique.
  function plus() { if (demarre && jeu().file.length < 8) ajouter(); }
  function vote() {
    if (!demarre) return;
    const f = jeu().file;
    if (f.length) f[0].voteForce = true; else ajouter({ vote: true });
  }
  // Demande une feinte pour la prochaine fiche (la vraie règle en tire une environ une fois sur six quand la file est courte)
  function feinte() {
    if (!demarre) return;
    const f = jeu().file;
    if (f.length) f[0].feinteForce = true; else ajouter({ feinte: true });
  }
  // Raccourci d'aperçu : remplit l'équipe jusqu'à 10 places (avec des faux joueurs d'aperçu) et rend le prochain candidat sûr d'être pris, pour voir le coup d'envoi tout de suite
  function equipe() {
    if (!demarre) return;
    const S = jeu();
    for (let i = 0; S.equipeTaille() < 10 && i < CANDIDATS.length; i++) { const c = CANDIDATS[CANDIDATS.length - 1 - i]; if (c.refus) continue; S.equipeAjouter({ id: 'eq_' + CANDIDATS[i].id, nom: c.nom, pays: S.trouverPays ? S.trouverPays(c.com) : null }); }
    // le prochain candidat AVEC pays est sûr d'être pris (un candidat sans pays est toujours refusé)
    const f = S.file, cible = f.find(e => e.pays && S.aRaison(e.raison));
    if (cible) cible.forcerAdmis = true;
    else { while (CANDIDATS[rang % CANDIDATS.length].refus) rang++; ajouter({ forcerAdmis: true }); }
  }
  // Petit public : 3 déjà sélectionnés et plus personne dans la file. « Dernier appel » après 10 s, tirs au but à trois après 25 s (en vrai : 60 s et 110 s de calme).
  function petit() {
    if (!demarre) return;
    const S = jeu(); window.APERCU_CALME = true; S.file.length = 0;
    Object.assign(S.delaisPetit, { appel: 10000, depart: 25000 });
    const cs = CANDIDATS.filter(c => !c.refus);
    for (let i = 0; S.equipeTaille() < 3 && i < cs.length; i++) S.equipeAjouter({ id: 'pt_' + cs[i].id, nom: cs[i].nom, pays: S.trouverPays ? S.trouverPays(cs[i].com) : null });
  }
  // Finale (tirs au but) : les faux joueurs répondent au bout d'un délai au hasard (certains oublient : le jeu tire alors au hasard) ;
  // un petit panneau permet de tirer soi-même pour le dernier sélectionné, comme un vrai spectateur qui écrit 1, 2 ou 3.
  let tourFinale = 0, moi = null;
  function repondreFinale(id, nom, c) { jeu().recevoir('chat', { uniqueId: id, nickname: String(nom).replace(/^@/, ''), comment: String(c), msgId: 'ap_t_' + (++compteur) + '_' + Date.now() }); }
  function suiviFinale() {
    if (!demarre) return;
    const F = jeu().finale ? jeu().finale() : { actif: false };
    const p = $('ap-tir');
    if (!F.actif) { tourFinale = 0; moi = null; if (p) p.style.display = 'none'; return; }
    if (!moi) moi = F.vivants[F.vivants.length - 1];
    if (F.tour !== tourFinale) {
      tourFinale = F.tour;
      for (const j of F.vivants) {
        if (moi && j.id === moi.id) continue;
        if (Math.random() < 0.8) setTimeout(() => repondreFinale(j.id, j.nom, 1 + Math.floor(Math.random() * 3)), 900 + Math.random() * 5500);
      }
    }
    const vivant = moi && F.vivants.some(j => j.id === moi.id);
    if (p) {
      p.style.display = vivant ? 'flex' : 'none';
      if (vivant) { p.querySelector('span').textContent = 'Tu es ' + moi.nom + ' · tire :'; p.classList.toggle('fait', F.repondu.includes(moi.id)); }
    }
  }
  function panneauTir() {
    const p = document.createElement('div'); p.id = 'ap-tir';
    p.innerHTML = '<span></span><button data-c="1">1 ◀</button><button data-c="2">2 ▲</button><button data-c="3">3 ▶</button>';
    p.style.display = 'none'; document.body.appendChild(p);
    p.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (moi) repondreFinale(moi.id, moi.nom, b.dataset.c); }));
    setInterval(suiviFinale, 400);
  }
  function allo() {
    if (!demarre) return;
    const noms = [['coach_fan', 'Maëlys'], ['dedefan', 'Ryad'], ['anais_92', 'Anaïs']], q = noms[compteur++ % noms.length];
    jeu().recevoir('chat', { uniqueId: q[0], nickname: q[1], comment: 'Allô coach !', msgId: 'allo_' + compteur + '_' + Date.now() });
  }
  function merci() {
    if (!demarre) return;
    // Chaque appui : un cadeau, puis un nouvel abonné, puis des likes (Nina remercie ; rien ne change dans le jeu)
    const [id, nom, cadeau] = CADEAUX[kdo++ % CADEAUX.length], genre = ['gift', 'follow', 'like'][(kdo - 1) % 3];
    const base = { msgId: 'kdo_' + kdo + '_' + Date.now(), user: { uniqueId: id, nickname: nom } };
    if (genre === 'gift') jeu().recevoirBrut({ type: 'gift', data: { ...base, giftName: cadeau, diamondCount: 1 } });
    else if (genre === 'follow') jeu().recevoirBrut({ type: 'follow', data: base });
    else jeu().recevoirBrut({ type: 'like', data: { ...base, likeCount: 45 } });
  }
  // Pendant un vote, de faux spectateurs écrivent OUI ou NON dans le chat (par le vrai chemin du jeu)
  let voteVu = false;
  function faussesVoix() {
    const c = $('d2-card'), en = !!(c && c.classList.contains('etat-vote'));
    if (en && !voteVu) {
      voteVu = true; const oui = Math.random() < 0.5, nb = 9;
      for (let i = 0; i < nb; i++) setTimeout(() => {
        const pour = Math.random() < (oui ? 0.72 : 0.28);
        jeu().recevoir('chat', { uniqueId: 'votant_' + (++votants), nickname: 'Votant ' + votants, comment: pour ? 'oui' : 'non', msgId: 'v_' + votants + '_' + Date.now() });
      }, 800 + i * 1100);
    }
    if (!en) voteVu = false;
  }
  function barre() {
    const d = document.createElement('div'); d.id = 'ap-barre';
    d.innerHTML = '<b id="ap-cache" title="Cacher la barre (pour partager l’écran)">🙈</b><button id="ap-plus" type="button">👥 +1</button><button id="ap-vote" type="button">🗳 Vote</button><button id="ap-allo" type="button">📣 Allô</button><button id="ap-feinte" type="button">🎭 Feinte</button><button id="ap-eq" type="button">⚽ 10/11</button><button id="ap-petit" type="button">👤 Petit public</button><button id="ap-kdo" type="button">🎁 Merci</button><button id="ap-fin" type="button">🏁 Fin</button>';
    document.body.appendChild(d);
    // Pour partager l'écran sans montrer les boutons de test : 🙈 cache la barre, un double toucher dans le coin en haut à gauche la ramène
    const reveil = document.createElement('div'); reveil.id = 'ap-reveil'; document.body.appendChild(reveil);
    $('ap-cache').addEventListener('click', () => document.documentElement.classList.add('ap-cache'));
    let dernier = 0;
    reveil.addEventListener('click', () => { const t = Date.now(); if (t - dernier < 500) document.documentElement.classList.remove('ap-cache'); dernier = t; });
    $('ap-plus').addEventListener('click', plus);
    $('ap-vote').addEventListener('click', vote);
    $('ap-allo').addEventListener('click', allo);
    $('ap-feinte').addEventListener('click', feinte);
    $('ap-eq').addEventListener('click', equipe);
    $('ap-petit').addEventListener('click', petit);
    panneauTir();
    $('ap-kdo').addEventListener('click', merci);
    // Fin de soirée : dernière équipe (ceux qui sont là tirent au but), puis la photo de la soirée
    $('ap-fin').addEventListener('click', () => { window.APERCU_CALME = true; jeu().dernierMatch(true); });
    // La file reste toujours un peu remplie, comme dans un vrai live chargé
    setInterval(() => { if (demarre && !window.APERCU_CALME && rang < CANDIDATS.length && jeu().file.length < 3) ajouter(); }, 3500);
    setInterval(faussesVoix, 400);
  }
  function depart() {
    const d = document.createElement('div'); d.id = 'ap-depart';
    d.innerHTML = '<h2>LE SÉLECTIONNEUR<br>aperçu</h2><div style="text-align:left"><b>1.</b> Une personne écrit son <b>pays ET pourquoi</b> Dédé doit la choisir, puis attend dans la file. Sans pays, ou avec le pays seul : refusé tout de suite (Sam et Noé te montrent ça).<br><b>2.</b> Elle passe devant Dédé : sa fiche s’affiche.<br><b>3.</b> Dédé répond, parfois le chat vote.<br><b>4.</b> ✓ SÉLECTIONNÉ : elle entre dans le tunnel et prend un maillot dans l’<b>équipe de la soirée</b>. ✕ RECALÉ : elle repart.<br><b>5.</b> À 11 maillots : <b>tirs au but</b> entre les onze (chacun écrit 1, 2 ou 3, le gardien plonge au hasard, les arrêtés sont éliminés). Le dernier gagne la <b>coupe pour son pays</b>, puis une nouvelle équipe commence.<br><span style="color:#9ab6dc">Boutons : « ⚽ 10/11 » = remplit l’équipe pour voir les tirs au but (tu tires pour le dernier joueur avec les boutons 1 2 3 en bas), « Allô » = gag, « Merci » = un cadeau, puis un nouvel abonné, puis des likes : Nina remercie à chaque fois (aucun effet sur le jeu ; le merci pour les likes n’a lieu qu’une fois toutes les 3 minutes).</span></div>' +
      '<button id="ap-go" type="button">▶ Lancer la scène</button><small>Mets le volume et la sonnerie de l’iPhone (interrupteur sur le côté). Rien n’est envoyé, rien n’est publié. Faux joueurs et faux cadeaux : seulement dans cet aperçu.</small>';
    document.body.appendChild(d);
    $('ap-go').addEventListener('click', () => {
      d.remove(); calmer();
      const g = $('demarrer'); if (g) g.click();
      barre(); demarre = true;
      // Dès le départ : une file visible et deux cadeaux déjà remerciés (affichage seul, sans voix ni effet)
      setTimeout(() => { for (let i = 0; i < 5; i++) ajouter(); }, 1800);
      setTimeout(() => { try { jeu().merciVisuel('Mia', 'Rose'); jeu().merciVisuel('ww.34k', 'Donut'); } catch (e) { /* rien */ } }, 2600);
    });
  }
  window.APERCU_API = { plus, vote, allo, feinte, equipe, merci, candidats: CANDIDATS.length, liste: CANDIDATS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', depart); else depart();
})();
