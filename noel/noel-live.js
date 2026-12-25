// Père Noël : connexion au live TikTok (mode ?live). Réutilise les réglages enregistrés par le jeu principal
// (même navigateur, même site) : source (TikFinity / Euler / tik.tools), pseudo TikTok, clé.
// Les commentaires alimentent la file. Une arrivée déclenche un bonjour, un cadeau un remerciement spontané (danse + « merci ») :
// il ne change jamais la file, le verdict ou l'ordre de passage. Likes, abonnements, partages : ignorés.
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  window.NOEL_LIVE = q.has('live');
  if (!window.NOEL_LIVE) return;
  // Réglages partagés avec le jeu principal (même clé de stockage du navigateur). La clé reste dans CE navigateur, jamais dans un fichier.
  const CLE_STOCK = 'selection.reglages';
  const lire = () => { let R = {}; try { R = JSON.parse(localStorage.getItem(CLE_STOCK) || '{}') || {}; } catch (e) { /* stockage indisponible */ } return R; };
  const sauver = (src, pseudo, cle) => { const R = lire(); R.source = src; R.pseudo = String(pseudo || '').replace(/^@/, '').trim(); R.cleLive = String(cle || '').trim(); try { localStorage.setItem(CLE_STOCK, JSON.stringify(R)); } catch (e) { /* rien */ } };
  window.noelReglages = { lire, sauver };
  let R = lire(), source = 'tikfinity', pseudo = '', cle = '', enLigne = false;
  const charger = () => { R = lire(); source = R.source || 'euler'; pseudo = String(R.pseudo || '').replace(/^@/, '').trim(); cle = String(R.cleLive || '').trim(); enLigne = source === 'tiktools' || source === 'euler'; };
  charger();
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const liste = l => (l || []).map(norm).filter(Boolean);
  const INTERDITS = liste(window.MOTS_INTERDITS), GROSSIERS = liste(window.MOTS_GROSSIERS);
  const contient = (l, t) => { const n = ' ' + norm(t) + ' '; return l.some(m => n.includes(' ' + m + ' ') || (m.length >= 6 && n.includes(m))); };
  window.noelPropre = t => !/https?:|www\.|\.com\b|\.fr\b/i.test(t) && !contient(INTERDITS, t);
  window.noelGrossier = t => contient(GROSSIERS, t);
  const HOTES_PHOTO = /^https:\/\/[a-z0-9.-]+\.(tiktokcdn[a-z-]*\.com|tiktokv\.com|byteoversea\.com|ibyteimg\.com|ttwstatic\.com)\//i;
  function photoDe(d) {
    if (R.photos === false) return '';
    const u = (d && d.user) || d || {};
    const c = [u.profilePictureUrl, u.profile_picture_url, u.avatarThumb && u.avatarThumb.urlList && u.avatarThumb.urlList[0], u.profilePicture && u.profilePicture.urls && u.profilePicture.urls[0], d && d.profilePictureUrl];
    return c.find(x => typeof x === 'string' && HOTES_PHOTO.test(x)) || '';
  }
  function lireUser(d) {
    const u = d.user || d;
    const id = String(u.uniqueId || u.unique_id || d.uniqueId || u.userId || u.idStr || u.id || d.userId || 'anonyme');
    let nom = String(u.nickname || d.nickname || id);
    if (!window.noelPropre(nom) || window.noelGrossier(nom)) nom = 'Petit lutin';
    return { id, nom: nom.slice(0, 30), photo: photoDe(d) };
  }
  const TYPES = { comment: 'chat', WebcastChatMessage: 'chat', WebcastGiftMessage: 'gift', join: 'member', WebcastMemberMessage: 'member' };
  const vus = new Set();
  function recevoirBrut(o) {
    if (!o) return;
    if (Array.isArray(o)) { o.forEach(recevoirBrut); return; }
    if (Array.isArray(o.messages)) { o.messages.forEach(recevoirBrut); return; }
    let type = String(o.event || o.type || o.method || '');
    const d = o.data || o;
    if (!d || typeof d !== 'object') return;
    type = TYPES[type] || type;
    if (type !== 'chat' && type !== 'gift' && type !== 'member') return;   // on ignore tout le reste (likes, abonnements, partages…)
    const mid = d.common && d.common.msgId || d.msgId || o.msgId;
    if (mid && String(mid) !== '0') { const k = type + ':' + mid; if (vus.has(k)) return; vus.add(k); if (vus.size > 1500) vus.delete(vus.values().next().value); }
    if (type === 'member') { const g = lireUser(d); if (g.id !== 'anonyme' && window.NOEL_ARRIVEE) window.NOEL_ARRIVEE({ id: g.id, nom: g.nom }); return; }   // arrivée : sert seulement à dire bonjour
    if (type === 'gift') { const g = lireUser(d); if (g.id !== 'anonyme' && window.NOEL_CADEAU) window.NOEL_CADEAU({ id: g.id, nom: g.nom }); return; }
    const texte = String(d.comment || d.content || '').trim();
    const u = lireUser(d);
    if (!texte || u.id === 'anonyme') return;
    // détresse (idées noires…) : le message n'est jamais affiché, mais le Père Noël répond avec bienveillance au lieu de l'ignorer
    const nt = norm(texte), detresse = /\b(suicid\w*|me tuer|veux mourir|envie de mourir|vouloir mourir|en finir avec (la vie|tout)|me faire du mal|me scarifi\w*|automutil\w*|plus envie de vivre|veux disparaitre)\b/.test(nt) && !/mourir de (rire|faim|honte|peur|fatigue)/.test(nt);
    if (!detresse && !window.noelPropre(texte)) return;  // lien ou mot interdit : jamais affiché
    if (window.NOEL_RECU) window.NOEL_RECU({ id: u.id, nom: u.nom, photo: u.photo, texte: detresse ? 'message privé' : texte.slice(0, 150), sensible: detresse ? 'detresse' : '' });
    return;
  }
  window.noelRecevoirBrut = recevoirBrut;   // pour les tests
  const etat = (t, ok) => { if (window.noelEtat) window.noelEtat(t, !!ok); };
  function adresse() {
    const u = encodeURIComponent(pseudo), k = encodeURIComponent(cle);
    if (source === 'tiktools') return `wss://api.tik.tools?uniqueId=${u}&apiKey=${k}`;
    if (source === 'euler') return `wss://ws.eulerstream.com?uniqueId=${u}&apiKey=${k}&features.bundleEvents=true&features.rawMessages=false`;
    return R.ws || 'ws://localhost:21213/';
  }
  const FERMETURES = { 4401: 'clé refusée', 4403: 'cette clé n\'a pas accès', 4404: 'pas en live pour l\'instant', 4429: 'trop de connexions', 4555: 'durée maximale atteinte' };
  let essais = 0, ws = null;
  function connecter() {
    charger();
    if (enLigne && (!pseudo || !cle)) { etat('pseudo ou clé manquant'); return; }
    let moi; try { moi = ws = new WebSocket(adresse()); } catch (e) { etat('adresse invalide'); return; }
    etat('connexion…');
    const garde = setTimeout(() => { if (moi === ws && moi.readyState === 0) moi.close(); }, 12000);
    moi.onopen = () => { clearTimeout(garde); essais = 0; etat('connecté', true); };
    moi.onclose = ev => { clearTimeout(garde); if (moi !== ws) return; essais++; const bloquant = ev.code === 4401 || ev.code === 4403; const delai = !enLigne ? 3000 : ev.code === 4404 ? 20000 : Math.min(30000, 3000 * essais); etat((FERMETURES[ev.code] || 'non connecté') + (bloquant ? '' : ' · nouvel essai'), false); if (!bloquant) setTimeout(connecter, delai); };
    moi.onerror = () => {};
    moi.onmessage = m => { if (moi !== ws || typeof m.data !== 'string') return; let o; try { o = JSON.parse(m.data); } catch (e) { return; } try { recevoirBrut(o); } catch (e) { console.warn(e); } };
  }
  window.noelConnecter = connecter;
})();
