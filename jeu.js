// LE SÉLECTIONNEUR — logique du jeu
{
const $ = id => document.getElementById(id);
let arrete = false;
const lecteursActifs = new Set();
const attendre = ms => new Promise(r => setTimeout(r, ms));
const auHasardBrut = l => l[Math.floor(Math.random() * l.length)];
// Mémoire des phrases déjà dites : Dédé choisit parmi celles qu'il n'a pas dites depuis le plus longtemps (pas de répétition)
const DEJA_DIT = new Map();
const cleTirage = x => typeof x === 'string' ? x : (x && typeof x.t === 'string') ? x.t : x;
const auHasard = l => {
  if (!l || l.length < 2) return l && l[0];
  const age = x => DEJA_DIT.get(cleTirage(x)) || 0;
  const tri = l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]).sort((a, b) => age(a) - age(b));
  const neuves = tri.filter(x => !age(x)); // jamais dites : d'abord celles-là
  const c = auHasardBrut(neuves.length ? neuves : tri.slice(0, Math.max(1, Math.ceil(l.length / 3))));
  DEJA_DIT.set(cleTirage(c), Date.now());
  if (DEJA_DIT.size > 3000) DEJA_DIT.delete(DEJA_DIT.keys().next().value);
  return c;
};
// Le soir (18 h – 5 h) ou la journée : Dédé dit « Bonsoir » ou « Bonjour », « bonne soirée » ou « bonne journée »
const leSoir = () => { const h = new Date().getHours(); return h >= 18 || h < 5; };
const MOTS_SOIR = /ce soir|soirée|Bonsoir|Bonne nuit/, MOTS_JOUR = /pour aujourd'hui|de la journée|Bonjour !|Bonne journée/;
const duMoment = l => {
  const hors = leSoir() ? MOTS_JOUR : MOTS_SOIR;
  const ok = l.filter(x => !hors.test(typeof x === 'string' ? x : (x && x.t) || ''));
  return ok.length ? ok : l;
};
const bienvenue = () => (leSoir() ? 'Bonsoir' : 'Bonjour') + ' ! Écris ton pays, et dis-nous pourquoi tu veux être sélectionné. Dédé décide : sélectionné ou recalé !';
// Avec la voix enregistrée, Dédé choisit d'abord parmi les phrases qu'il sait dire
let AVEC_VOIX = null;
// Une liste de phrases, réduite à celles qui ont la voix de Dédé (null s'il n'y en a aucune : on prend une autre liste)
function avecVoix(l) {
  if (!l || !l.length) return null;
  try {
    if (!window.VOIX_DEDE || !voixDedePrete()) return l;
    if (!AVEC_VOIX) AVEC_VOIX = new Set(window.VOIX_DEDE.phrases.map(x => x[0]));
    const ok = l.filter(x => AVEC_VOIX.has(typeof x === 'string' ? x : x && x.t));
    return ok.length ? ok : null;
  } catch (e) { return l; }
}
const tirer = l => {
  if (l && l.length > 1) l = duMoment(l);
  if (l && l.length > 1 && window.VOIX_DEDE) {
    try {
      if (voixDedePrete()) {
        if (!AVEC_VOIX) AVEC_VOIX = new Set(window.VOIX_DEDE.phrases.map(x => x[0]));
        const ok = l.filter(x => AVEC_VOIX.has(typeof x === 'string' ? x : x && x.t));
        if (ok.length) return auHasard(ok);
      }
    } catch (e) { /* jeu pas encore prêt */ }
  }
  return auHasard(l);
};
// Toujours la dernière version : si la page en ligne annonce un jeu.js plus récent, on recharge à une adresse neuve (pas de cache).
// Seulement avant d'appuyer sur « Démarrer », jamais pendant le live ; deux essais au plus.
(function majAuto() {
  const moi = (document.querySelector('script[src*="jeu.js"]') || {}).getAttribute?.('src') || '';
  const v = (moi.match(/v=(\d+)/) || [])[1];
  if (!v || !/^https?:$/.test(location.protocol)) return;
  let essais = 0;
  try { essais = Number(sessionStorage.getItem('selection.maj') || 0); } catch (e) { /* rien */ }
  if (essais >= 2) return;
  fetch(location.pathname + '?frais=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(h => {
    const n = (h.match(/jeu\.js\?v=(\d+)/) || [])[1];
    if (!n || n === v || lance || sonActif || arrete || document.body.classList.contains('panneau-ouvert')) return;
    try { sessionStorage.setItem('selection.maj', String(essais + 1)); } catch (e) { /* rien */ }
    const cible = new URL(location.href);
    cible.searchParams.set('v', n);
    location.replace(cible.href);
  }).catch(() => {});
})();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Réglages ----------
const CLE_REGLAGES = 'selection.reglages';
const DEFAUTS = {
  ws: 'ws://localhost:21213/', demo: null, voix: true, lire: true, voixNom: '', vitesse: 1.05, sons: true,
  cle: '', modele: 'claude-opus-5-5', nom: 'Coach Dédé', manche: 5, likes: 1000, rejouer: 35, taux: 50,
  source: 'tikfinity', pseudo: '', cleLive: '', voixIA: false, cleVoix: '', voixId: '', modeleVoix: 'eleven_v3', voixDede: true, speaker: true
};
let R = { ...DEFAUTS };
try { Object.assign(R, JSON.parse(localStorage.getItem(CLE_REGLAGES) || '{}')); } catch (e) { /* stockage indisponible */ }
// Version 3 : un coach sévère mais pas trop (environ 45 % de sélectionnés sans IA)
if (!R.v) { if (Number(R.taux) === 55) R.taux = 35; R.v = 2; }
if (R.v < 3) { if (Number(R.taux) === 35) R.taux = 45; R.v = 3; }
// L'ancienne version stockait 3 par défaut, même après un rechargement.
// Migration unique. Un choix de trois minutes après migration reste respecté.
if (R.v < 4) {
  if (Number(R.manche) === 3) R.manche = 5;
  R.v = 4;
}
const sauverReglages = () => { try { localStorage.setItem(CLE_REGLAGES, JSON.stringify(R)); } catch (e) { /* rien */ } };
sauverReglages();
const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// ?live dans l'adresse = vrai live (démo coupée et retenue) ; ?demo = démo. Sans rien, sur Internet, le jeu démarre en démo (sécurité), sur l'ordinateur en vrai.
if (/[?&]live\b/.test(location.search)) { R.demo = false; sauverReglages(); }
else if (/[?&]demo\b/.test(location.search)) { R.demo = true; sauverReglages(); }
const DEMO = R.demo === null ? !local : R.demo;
if (DEMO) document.body.classList.add('demo');

// ---------- Pays ----------
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/['’`]/g, ' ').replace(/[^a-z0-9+]+/g, ' ').trim();
const PAR_CODE = {};
const INDEX = new Map();
let MAXMOTS = 1;
for (const [code, nom, autres] of window.PAYS) {
  PAR_CODE[code] = nom;
  for (const a of [nom, ...autres.split('|')]) {
    const n = norm(a);
    if (!n) continue;
    INDEX.set(n, code);
    MAXMOTS = Math.max(MAXMOTS, n.split(' ').length);
  }
}
function variantes(t) {
  const v = [t];
  if (t.length > 3 && !/^[+0-9]/.test(t)) {
    let u = t;
    if (/[sx]$/.test(u)) { u = u.slice(0, -1); v.push(u); }
    if (u.endsWith('nne')) v.push(u.slice(0, -2));
    if (u.endsWith('e')) v.push(u.slice(0, -1));
  }
  return v;
}
// Codes à 2 lettres qu'on ne reconnaît pas seuls (« re » veut souvent dire « re-bonjour »)
const SANS_CODE = new Set(['re', 'gp', 'gf', 'yt', 'mq', 'pf']);
// Fautes de frappe : un mot de 7 lettres ou plus à une lettre près d'un pays (« algerei », « senagal »)
const arabe = t => String(t).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا');
const ARABE = (window.PAYS_ARABE || []).flatMap(([code, mots]) => mots.split('|').map(m => [arabe(m), code])).sort((a, b) => b[0].length - a[0].length);
const LONGS = [...INDEX].filter(([k]) => !k.includes(' ') && k.length >= 7 && !/[0-9+]/.test(k));
const PAS_DES_PAYS = new Set(['malaise', 'malaises', 'maghrib']);
function aUneLettrePres(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const d = [];
    for (let i = 0; i < a.length && d.length < 3; i++) if (a[i] !== b[i]) d.push(i);
    if (d.length === 1) return true;
    return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
  }
  const [c, l] = a.length < b.length ? [a, b] : [b, a];
  let i = 0;
  while (i < c.length && c[i] === l[i]) i++;
  return c.slice(i) === l.slice(i + 1);
}
function trouverPays(texte) {
  const m = texte.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
  if (m) {
    const code = String.fromCharCode(...[...m[0]].map(c => c.codePointAt(0) - 0x1F1E6 + 97));
    if (PAR_CODE[code]) return code;
  }
  if (/\u{1F3F4}\u{E0067}\u{E0062}/u.test(texte)) return 'gb';
  const n = norm(texte);
  if (!n && !/[\u0600-\u06FF]/.test(texte)) return null;
  if (/^[a-z]{2}$/.test(n) && PAR_CODE[n] && !SANS_CODE.has(n)) return n;
  const mots = n.split(' ');
  for (let i = 0; i < mots.length; i++) {
    for (let L = Math.min(MAXMOTS, mots.length - i); L >= 2; L--) {
      const k = mots.slice(i, i + L).join(' ');
      if (INDEX.has(k)) return INDEX.get(k);
    }
    for (const v of variantes(mots[i])) if (INDEX.has(v)) return INDEX.get(v);
  }
  if (/[\u0600-\u06FF]/.test(texte)) { const t = arabe(texte); for (const [k, code] of ARABE) if (t.includes(k)) return code; }
  for (const w of mots) {
    if (w.length < 7 || /[0-9]/.test(w) || PAS_DES_PAYS.has(w)) continue;
    for (const [k, code] of LONGS) if (aUneLettrePres(w, k)) return code;
  }
  return null;
}
// Tous les pays cités dans un message (pour savoir si un joueur cite aussi son équipe)
function tousLesPays(texte) {
  const s = new Set();
  const c1 = trouverPays(texte); if (c1) s.add(c1);
  for (const m of texte.matchAll(/[\u{1F1E6}-\u{1F1FF}]{2}/gu)) { const c = String.fromCharCode(...[...m[0]].map(x => x.codePointAt(0) - 0x1F1E6 + 97)); if (PAR_CODE[c]) s.add(c); }
  const mots = norm(texte).split(' ');
  for (let i = 0; i < mots.length; i++) {
    for (let L = Math.min(MAXMOTS, mots.length - i); L >= 2; L--) { const k = mots.slice(i, i + L).join(' '); if (INDEX.has(k)) s.add(INDEX.get(k)); }
    for (const v of variantes(mots[i])) if (INDEX.has(v)) s.add(INDEX.get(v));
  }
  return s;
}
// Nombre de mots du message qui ne sont pas le pays lui-même
function motsHorsPays(texte) {
  const mots = norm(texte).split(' ').filter(Boolean);
  return mots.filter(m => !variantes(m).some(v => INDEX.has(v)) && m.length > 1).length;
}
const drapeau = code => 'drapeaux/' + code + '.svg';
function imgDrapeau(code, w, h) {
  if (!code) return `<span class="drap-alt" style="width:${w}px;height:${h}px">?</span>`;
  return `<img src="${drapeau(code)}" alt="${esc(PAR_CODE[code])}" style="width:${w}px;height:${h}px" onerror="this.outerHTML='<span class=&quot;drap-alt&quot; style=&quot;width:${w}px;height:${h}px&quot;>${code.toUpperCase()}</span>'">`;
}

// ---------- Modération ----------
const INTERDITS = (window.MOTS_INTERDITS || []).map(norm).filter(Boolean);
const GROSSIERS = (window.MOTS_GROSSIERS || []).map(norm).filter(Boolean);
const contient = (liste, t) => { const n = ' ' + norm(t) + ' '; return liste.some(m => n.includes(' ' + m + ' ') || (m.length >= 6 && n.includes(m))); };
function propre(t) {
  if (/https?:|www\.|\.com\b|\.fr\b/i.test(t)) return false;
  return !contient(INTERDITS, t);
}
// Gros mots : jamais affichés ni lus, mais Dédé recale en clashant
const grossier = t => contient(GROSSIERS, t);
const IGNORES = (window.PAYS_IGNORES || []).map(norm).filter(Boolean);
const ignore = t => contient(IGNORES, t);
const aMot = (n, mots) => mots.split('|').some(m => n.includes(' ' + norm(m) + ' '));
// Pseudo lisible à voix haute
function pseudoParle(nom, id) {
  const net = valeur => String(valeur ?? '').normalize('NFKC')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  let p = net(nom) || net(id);
  if (!propre(p) || grossier(p)) p = '';
  if (p.length > 18) p = p.split(' ')[0].slice(0, 18);
  return p || 'champion';
}

// ---------- État de la journée ----------
// Le mode démo a son propre classement : ses faux spectateurs ne se mélangent jamais au vrai live
const CLE_JOUR = DEMO ? 'selection.jour.demo' : 'selection.jour';
const aujourdhui = () => new Date().toLocaleDateString('fr-CA');
function jourVide() { return { v: 2, date: aujourdhui(), scores: {}, admis: 0, refoules: 0, rois: {}, trophees: {}, joueurs: {}, likeurs: {}, matchs: 0, vu: Date.now(), fini: false }; }
let J = jourVide();
// Un nouveau live repart de zéro : si le dernier a été terminé, ou s'il n'y a rien eu depuis 2 h
try { const s = JSON.parse(localStorage.getItem(CLE_JOUR) || 'null'); if (s && s.date === J.date && s.v === 2 && !s.fini && Date.now() - (s.vu || 0) < 2 * 3600000) J = Object.assign(jourVide(), s); } catch (e) { /* rien */ }
// Changer de journée avant un événement. Le premier point après minuit
// était porté sur l'ancien tableau puis effacé au moment de la sauvegarde.
function jourCourant() {
  if (J.date !== aujourdhui()) J = jourVide();
}
function sauverJour() {
  if (arrete) return;
  J.vu = Date.now();
  try { localStorage.setItem(CLE_JOUR, JSON.stringify(J)); } catch (e) { /* rien */ }
}
setInterval(sauverJour, 60000); // garde l'heure du live à jour

// ---------- Matchs ----------
const dureeManche = () => Math.min(30, Math.max(1, Math.round(Number(R.manche) || 5))) * 60000 * (DEMO ? .4 : 1);
let dernierCap = 0;
function capitaine() {
  const e = Object.entries(manche.rois).sort((a, b) => b[1].d - a[1].d)[0];
  return e ? { id: e[0], ...e[1] } : null;
}
function majDefi() { $('defi').innerHTML = ''; } // plus de brassard de capitaine : un cadeau ne donne rien dans le jeu
// Chaque cadeau : il apparaît au-dessus de Dédé (et s'il se mange, Dédé le mange)
const cadeauConnu = nom => { const n = ' ' + norm(nom) + ' '; return (REPLIQUES.cadeaux || []).find(g => aMot(n, g.mots)) || null; };
let popA = 0;
// Dédé porte certains cadeaux pendant 15 s : lunettes de soleil, couronne, rose entre les dents…
const PLACES_ACC = { tete: [200, 58, 118], yeux: [200, 196, 150], bouche: [244, 286, 84], oreille: [310, 205, 96] };
let accT = 0;
function porter(emoji, ou) {
  const a = $('acc');
  if (!a) return;
  const [x, y, f] = PLACES_ACC[ou] || PLACES_ACC.tete;
  a.setAttribute('x', x); a.setAttribute('y', y); a.setAttribute('font-size', f);
  a.textContent = emoji; a.classList.add('on');
  clearTimeout(accT); accT = setTimeout(() => a.classList.remove('on'), 15000);
}
function popCadeau(nomCadeau, diamants, v) {
  if (window.V2 && V2.ambiance) V2.ambiance('cadeau'); // réaction spontanée du public (aucun avantage de jeu)
  const g = cadeauConnu(nomCadeau);
  if (g && g.porte) porter(g.emojiPorte || g.emoji, g.porte);
  // Chaque cadeau : un moment de spectacle (spectacle.js) ou, à défaut, une dinguerie de Dédé. Jamais annoncé à l'avance, aucun avantage dans le jeu.
  if (!(window.SPECTACLE && window.SPECTACLE.cadeau({ v, nom: nomCadeau, diamants, g }))) dinguerie(g);
  if (Date.now() - popA < 600) return;
  popA = Date.now();
  const el = document.createElement('div');
  el.className = 'kdo' + (g && g.mange ? ' mange' : '');
  el.textContent = g ? g.emoji : '🎁';
  $('scene').appendChild(el);
  setTimeout(() => el.remove(), 2400);
  const c = $('coach');
  if (g && g.mange) {
    setTimeout(() => {
      c.classList.add('mache'); son('miam');
      const m = document.createElement('div'); m.className = 'miam'; m.textContent = 'MIAM !';
      $('scene').appendChild(m);
      setTimeout(() => { m.remove(); c.classList.remove('mache'); }, 1100);
    }, 1450);
  } else if (diamants < 30 && !c.classList.contains('danse')) {
    c.classList.remove('hop'); void c.getBBox(); c.classList.add('hop');
    setTimeout(() => c.classList.remove('hop'), 600);
  }
}
// Gros cadeau : Dédé danse de joie (ce n'est jamais annoncé ni promis)
let danseT = 0;
function danser() {
  const c = $('coach');
  c.classList.add('danse');
  son('danse');
  clearTimeout(danseT);
  danseT = setTimeout(() => c.classList.remove('danse'), 3400);
}
// ---------- Coupe du jour ----------
// Victoires de chaque pays dans la journée (à égalité : le plus de points de la journée)
function classementCoupe() {
  return Object.entries(J.trophees).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || (J.scores[b[0]] || 0) - (J.scores[a[0]] || 0));
}
let coupeT = 0;
function montrerCoupe(duree) {
  const t = classementCoupe().slice(0, 5);
  if (!t.length) return;
  $('c-liste').innerHTML = t.map(([code, n], i) =>
    `<div class="c-ligne"><span class="c-rg">${i + 1}</span>${imgDrapeau(code, 72, 54)}<span class="c-nom">${esc(PAR_CODE[code])}</span><span class="c-tr">${n <= 5 ? '🏆'.repeat(n) : '🏆 × ' + n}</span></div>`).join('');
  $('c-pied').textContent = t.length > 1 ? `Prochain match : qui va rattraper ${PAR_CODE[t[0][0]]} ?` : 'Prochain match : qui va lui voler la place ?';
  const c = $('coupe');
  c.classList.add('on');
  clearTimeout(coupeT);
  coupeT = setTimeout(() => c.classList.remove('on'), duree || 9000);
}
function ligneCoupe() {
  const t = classementCoupe().slice(0, 3);
  return t.length ? '🏆 Coupe du jour : ' + t.map(([c, n]) => imgDrapeau(c, 44, 33) + ' ' + n).join(' · ') : null;
}
let numeroSession = 0;
const supplement = 60000, dureePodium = 10500;
const reportes = [];
function nouvelleManche(n) { return { n, id: ++numeroSession, phase:'attente', fin:0, duree:dureeManche(), scores: {}, rois: {}, joueurs: {}, likeurs: {}, rush: false, alerte: false }; }
let manche = nouvelleManche(J.matchs + 1);
let finLive = 0; // 0 : jeu normal · 1 : dernier match en cours · 2 : live terminé
let bloque = null; // conservé pour compatibilité : aucune exception par pays
const suspendu = () => false;
const RYTHMES_ORDRE = ['auto', 'court', 'moyen', 'long'];
const MOTEUR = window.SelectionFoot ? SelectionFoot.creer({ duree: dureeManche() }) : null;
let rythmeMode = 'auto';
const libelleRythme = r => ({ auto: 'Auto', court: 'Court', moyen: 'Moyen', long: 'Long' }[r] || 'Auto');
const timingTempo = tempo => tempo === 'court'
  ? { appel: 950, suspense: 500, verdict: 2450 }
  : tempo === 'long'
    ? { appel: 2500, suspense: 1800, verdict: 5600 }
    : { appel: 1650, suspense: 1050, verdict: 3900 };
let prochainVerdictDemo = null;

function jouerMaintenant() {
  if (manche.phase!=='attente' || finLive===2 || arrete) return;
  manche.phase='jeu';
  manche.fin=Date.now()+manche.duree;
  dernierTirs=Date.now()-90000; dernierQuiz=Date.now();
  majChrono(manche.duree);
  window.V2?.chrono?.(manche.duree,manche);
}
const verrouillee = () => manche.phase==='podium' || manche.phase==='dernier';
const resteActuel = () => manche.phase==='attente' ? manche.duree : Math.max(0,manche.fin-Date.now());
function ajouterPoints(code, pts, montrer, qui, source) {
  jourCourant();
  if (!code || pts <= 0 || manche.phase==='podium' || finLive===2) return 0;
  jouerMaintenant();
  if (manche.rush) pts *= 2;
  const avant = manche.scores[code] || 0;
  manche.scores[code] = avant + pts;
  if (Math.floor((avant + pts) / BUT_PTS) > Math.floor(avant / BUT_PTS)) butPays(code, qui);
  J.scores[code] = (J.scores[code] || 0) + pts;
  if (qui && qui.id) noterJoueur(qui, code, pts);
  if (montrer !== false) flotter('+' + court(pts), code);
  if (window.V2 && V2.points) V2.points(code, pts, qui, source || 'chat', !!manche.rush); // tableau du décor : montre exactement les points gagnés
  majGuerre();
  return pts;
}
// ---------- Coupe du monde du tchat ----------
const BUT_PTS = 20;
const poussees = {};
function pousser(v, code) {
  const t = Date.now();
  if (!code || suspendu(code) || finLive === 2 || t - (v.pousse || 0) < 3000) return;
  v.pousse = t; poussees[code] = t;
  const points=ajouterPoints(code, 1, false, v);
  if(points) window.V2?.pointPays?.(v.nom,code,points);
  const match=manche.id;
  setTimeout(() => { if (match===manche.id && !verrouillee()) pastille(v, code, points); }, 160);
}
// Le nom du joueur et son drapeau montent dans la case de son pays
function pastille(v, code, points) {
  const g = $('guerre');
  if (g.querySelectorAll('.pastille').length > 5) return;
  const slot = g.querySelector(`.slot[data-code="${code}"]`);
  const f = document.createElement('div');
  f.className = 'pastille';
  f.innerHTML = imgDrapeau(code, 36, 27) + ' ' + esc(String(v.nom || '').slice(0, 14)) + ' <b>+' + points + '</b>';
  f.style.left = (slot ? slot.offsetLeft + slot.offsetWidth / 2 : g.offsetWidth / 2) + 'px';
  g.appendChild(f);
  setTimeout(() => f.remove(), 1500);
}
let dernierBut = 0;
function butPays(code, qui) {
  const t = Date.now();
  manche.buts = manche.buts || {}; manche.buts[code] = (manche.buts[code] || 0) + 1;
  if (t - dernierBut < 6000 || $('cages').classList.contains('on')) return; // pendant les tirs au but : les cages montrent déjà les buts
  dernierBut = t;
  if(courant || verrouillee()) {
    // Le même but reste compté. Priorité au tampon et à la phrase du coach.
    window.V2?.public?.('joie',1600,true);
    return;
  }
  grandEcran('⚽', 'BUT ! ' + String(PAR_CODE[code] || '').toUpperCase(), 'or', 2400);
  son('fanfare'); confettis(60);
  if (window.V2 && V2.but) V2.but(code, qui);
  if (qui && qui.nom) toast(`${imgDrapeau(code, 48, 36)}<span>⚽ <b>${esc(qui.nom)}</b> marque pour ${esc(PAR_CODE[code])} !</span>`);
  if (annonces.length < 3) annonces.unshift({ microSeul: tirer([`But ! ${PAR_CODE[code]} marque !`, `Et c'est le but pour ${PAR_CODE[code]} ! Le stade est en feu !`, `${PAR_CODE[code]} marque ! C'est une dinguerie !`]), expire: t + 15000 });
}
function classement() { return Object.entries(manche.scores).sort((a, b) => b[1] - a[1]); }
// Les points de chaque joueur (match et journée) : on peut annoncer le meilleur joueur du pays gagnant
function noterJoueur(qui, code, pts) {
  for (const t of [manche.joueurs, J.joueurs || (J.joueurs = {})]) {
    const j = t[qui.id] || (t[qui.id] = { nom: qui.nom, pts: 0 });
    j.pts += pts; j.pays = code; j.nom = qui.nom;
  }
}
// Le meilleur joueur d'un pays (ou de tous) dans une table de joueurs
function meilleurJoueur(table, code) {
  const l = Object.entries(table || {}).map(([id, j]) => ({ id, ...j })).filter(j => j.pts > 0 && (!code || j.pays === code));
  return l.sort((a, b) => b.pts - a.pts)[0] || null;
}
// Les likes de chacun : un simple merci au plus gros supporter (jamais de points ni d'avantage)
function noterLikes(u, n) {
  if (!u || !u.id) return;
  for (const t of [manche.likeurs, J.likeurs || (J.likeurs = {})]) {
    const l = t[u.id] || (t[u.id] = { nom: u.nom, n: 0 });
    l.n += n; l.nom = u.nom;
  }
}
function roiDesLikes(table) {
  return Object.entries(table || {}).map(([id, l]) => ({ id, ...l })).sort((a, b) => b.n - a.n)[0] || null;
}

function tic() {
  jourCourant();
  nettoyerArrivees();
  if (finLive === 2 || window.SELECTION?.pause) return;
  actualiserTerrain();
  annonces.purger();
  if (manche.phase==='attente') {
    majChrono(manche.duree); window.V2?.chrono?.(manche.duree,manche);
    return;
  }
  if (manche.phase==='podium') {
    if (Date.now()>=manche.fin && (!window.V2?.cerem?.enCours || Date.now()>manche.fin+3500)) suiteMatch();
    return;
  }
  const reste = manche.fin - Date.now();
  if (bloque && Date.now() >= bloque.fin) {
    toast(`${imgDrapeau(bloque.code, 48, 36)}<span>Fin de la suspension : <b>${esc(PAR_CODE[bloque.code])}</b> revient sur le terrain</span>`);
    bloque = null; majGuerre(true);
  }
  if (reste <= 0 || manche.phase==='dernier') { finManche(); return; }
  if (reste<=6500 && !courant) anticiperFin();
  if (reste <= 60000 && !manche.alerte && manche.duree > 90000) {
    manche.alerte = true;
    const top=classement(), ecart=top.length>1 ? top[0][1]-top[1][1] : 0;
    const texte=top.length>1 ? (ecart ? 'Il reste une minute ! '+ecart+' point'+(ecart===1?'':'s')+' entre les deux premiers !' : 'Dernière minute, égalité en tête ! À toi de jouer !') : 'Dernière minute ! Écris ton pays et pourquoi : tente la sélection !';
    if (reste>50000) annonces.unshift({microSeul:texte, expire:Date.now()+4300, score:signatureScore()});
  }
  if (reste <= 30000 && !manche.rush && manche.phase==='jeu') {
    manche.rush = true;
    $('guerre').classList.add('rush');
    if (!courant && !window.V2?.actif) annonce('', null, 'SPRINT FINAL', 'Les points comptent double !', 2800);
    if (actifs() && reste>24000) annonces.unshift({microSeul:'Sprint final ! Tes points comptent double !', expire:Date.now()+3500});
    son('sifflet');
  }
  majChrono(reste);
  if (window.V2 && V2.chrono) V2.chrono(reste, manche);
}
function majChrono(reste) {
  if (manche.phase==='attente') reste=manche.duree;
  if (verrouillee()) reste=0;
  const s = Math.max(0, Math.ceil(reste / 1000));
  $('g-chrono').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  $('g-lab').firstChild.nodeValue = manche.rush ? 'Points ×2' : finLive ? 'Dernier match' : 'Match ' + manche.n;
}
// Le podium est une phase du match terminé. Les résultats ne passent pas
// par la file des sketches. Une limite indépendante du son clôt la phase.
function signatureScore() { return JSON.stringify(classement().slice(0,2)); }
const annonceProlongation='Égalité ! Une minute de prolongation. À toi de faire la différence !';
const annonceNul='Égalité après le coup de sifflet ! Match nul, la coupe reste en jeu !';
function phraseVictoire(code,pts,mvp) {
  const nom=mvp && nomMicro(mvp);
  return 'Victoire ! '+PAR_CODE[code]+', '+pts+' point'+(pts===1?'':'s')+' !'+(nom ? ' Bravo '+nom+' !' : '');
}
function anticiperFin() {
  if(!speakerActif() || manche.phase==='podium' || manche.fin-Date.now()>6500)return;
  const [un,deux]=classement();
  if(!un)return;
  const [code,pts]=un;
  const texte=deux && pts===deux[1] ? (!manche.prolongee && !manche.force ? annonceProlongation : annonceNul)
    : phraseVictoire(code,pts,meilleurJoueur(manche.joueurs,code));
  // Préparation seulement. Le résultat réel est recalculé au sifflet.
  if(manche.prechauffe===texte || Date.now()-(manche.prevuA||0)<1200)return;
  manche.prechauffe=texte; manche.prevuA=Date.now();
  SPEAKER.preparer(texte,2).catch(()=>{});
}
function finManche() {
  if (manche.phase==='podium' || finLive===2) return;
  const t=Date.now();
  if (manche.phase!=='dernier') {
    manche.phase='dernier'; manche.sifflet=t;
    if(!courant || courant.decision) anticiperFin();
    microUnique.prioriteJoueur();
    window.V2?.finMatch?.();
    window.V2?.chrono?.(0,manche);
    majChrono(0);
  }
  // Une fiche déjà ouverte appartient toujours au match qui l'a reçue.
  if (courant || (tirs && !tirs.annule)) return;
  if (microUnique.etat().actif==='verdict' && t-manche.sifflet<5300) return;
  jourCourant();
  const top=classement(), egal=top.length>1 && top[0][1]===top[1][1];
  if (egal && !manche.prolongee && !manche.force) {
    manche.prolongee=true; manche.phase='prolongation'; manche.fin=t+supplement;
    manche.alerte=true; manche.rush=false;
    $('guerre').classList.remove('rush');
    majChrono(supplement); window.V2?.chrono?.(supplement,manche);
    son('sifflet');
    direMicro(annonceProlongation, false,null,null,null,'resultat',{validite:1200,max:6300,avant:t+2800});
    rejouerReportes();
    return;
  }
  if (!top.length && finLive===1) { cloturer(); return; }
  manche.phase='podium'; manche.fin=t+dureePodium;
  manche.rush=false;
  $('guerre').classList.remove('rush');
  microUnique.changerManche();
  annonces.length=0;
  clearTimeout(coupeT); $('coupe').classList.remove('on');
  window.V2?.finMatch?.(); window.V2?.chrono?.(0,manche);
  son('final');
  let ligne;
  if (top.length && !egal) {
    const [code,pts]=top[0], pays=PAR_CODE[code], mvp=meilleurJoueur(manche.joueurs,code);
    const n=J.trophees[code]=(J.trophees[code]||0)+1;
    manche.resultat={code,pts,n};
    ligne=phraseVictoire(code,pts,mvp);
    if (window.V2?.coupe) V2.coupe(code,n,mvp,!!finLive,pts);
    else annonce('or',code,'VICTOIRE !',pays+' · '+pts+' pts',8500);
  } else {
    manche.resultat={code:null,pts:top[0]?.[1]||0};
    ligne=egal ? annonceNul : 'Aucun point. On retourne à l’entraînement !';
    if (window.V2?.nul) V2.nul(manche.resultat.pts);
    else annonce('',null,'MATCH NUL','La coupe reste en jeu !',7000);
  }
  J.matchs=manche.n;
  sauverJour();
  // Aucun sous-titre tardif, même si le worker de synthèse reprend après le match.
  direMicro(ligne,false,null,null,null,'resultat',{validite:1400,max:9800,avant:t+5000});
}
function suiteMatch() {
  if (manche.phase!=='podium') return;
  microUnique.changerManche();
  if (finLive) { reportes.length=0; annonces.length=0; cloturer(); return; }
  manche=nouvelleManche(manche.n+1);
  bloque=null; quizFini=null; quiz=null;
  annonces.purger();
  majPasseport(null); majGuerre(true); majDefi(); majChrono(manche.duree);
  window.V2?.chrono?.(manche.duree,manche);
  if (file.length) jouerMaintenant();
  rejouerReportes(); reveilJoueur?.();
}
function rejouerReportes() {
  for (const [u,texte] of reportes.splice(0)) surCommentaire(u,texte);
}

// ---------- Fin du live ----------
// Dernier match (2 minutes au plus), coup de sifflet, écran de fin, remerciements et au revoir
const FIN = () => REPLIQUES.finLive || {};
function majBoutonsFin() {
  $('r-dernier').hidden = finLive !== 0;
  $('r-finir').hidden = finLive === 2;
  $('r-reprendre').hidden = finLive === 0;
  const equipes = !!(window.V2 && V2.actif);
  $('r-fin-etat').textContent = ['', equipes ? 'Dernière équipe en cours : Dédé lance les tirs au but puis ferme la soirée.' : 'Dernier match en cours : Dédé sifflera la fin tout seul.', 'Live terminé : tu peux couper ton live quand Dédé a dit au revoir.'][finLive];
  $('guerre').classList.toggle('dernier', finLive === 1);
}
function dernierMatch(toutDeSuite) {
  if (window.V2 && V2.actif) return dernierEquipe(toutDeSuite);
  microUnique.annulerAccueil();
  if (finLive === 2) return;
  const deja = finLive === 1;
  finLive = 1;
  $('reglages').classList.remove('on');
  if (manche.phase==='podium') { majBoutonsFin(); return; }
  jouerMaintenant();
  if (toutDeSuite) { manche.force=true; manche.fin = Date.now(); } // le chrono siffle la fin à la prochaine seconde
  else if (!deja) {
    if (manche.fin - Date.now() > 120000) manche.fin = Date.now() + 120000;
    annonce('', null, 'DERNIER MATCH !', `Dernière chance de faire gagner ton pays ${leSoir() ? 'ce soir' : 'aujourd\'hui'} !`, 4500);
    son('sifflet');
    annonces.unshift({ t: tirer(FIN().dernier || ['Dernier match !']), expr: 'content', micro: `Attention la team, c'est le dernier match de la ${leSoir() ? 'soirée' : 'journée'} ! On se donne à fond !` });
  }
  majBoutonsFin(); majChrono(manche.fin - Date.now());
}
// Jeu en équipes : « dernière équipe ». Les tirs au but partent avec ceux qui sont là (après 40 s de dernière chance, tout de suite au 2e appui), puis la soirée se termine sur la photo finale.
const FINAL = { depart: 0, limite: 0, fetes: 0 };
function dernierEquipe(toutDeSuite) {
  microUnique.annulerAccueil();
  if (finLive === 2) return;
  const deja = finLive === 1;
  finLive = 1;
  $('reglages').classList.remove('on');
  FINAL.depart = Date.now() + (toutDeSuite ? 0 : 40000);
  FINAL.limite = FINAL.depart + (toutDeSuite ? 20000 : 120000);
  if (!deja && !toutDeSuite) {
    annonce('', null, 'DERNIÈRE ÉQUIPE !', 'Écris ton pays et pourquoi : dernière chance d\'être sélectionné !', 4500);
    annonces.unshift({ t: tirer(FIN().dernierEquipe || ['Dernière équipe !']), expr: 'content', faire: () => son('sifflet'), micro: 'Dernière équipe de la soirée ! Écris ton pays et pourquoi, tente ta chance !' });
  }
  majBoutonsFin();
}
function viderFile() {
  for (const e of file.splice(0)) { const s = SPECT.get(e.id); if (s && s.entree === e) s.entree = null; }
  majFile(); majStats(); if (typeof majD2File === 'function') majD2File();
}
const topSupporters = () => Object.entries(J.rois).map(([id, r]) => ({ id, ...r })).filter(r => r.d > 0).sort((a, b) => b.d - a.d).slice(0, 3);
function montrerFin() {
  const champ = classementCoupe()[0];
  $('f-champion').innerHTML = champ
    ? `<span>🏆 Champion du jour :</span>${imgDrapeau(champ[0], 84, 63)}<span>${esc(PAR_CODE[champ[0]])}</span>`
    : '<span>🏆 Merci à tous d\'avoir joué !</span>';
  const top = topSupporters();
  const mvp = champ ? meilleurJoueur(J.joueurs, champ[0]) : null, likeur = roiDesLikes(J.likeurs);
  $('f-top').innerHTML = (mvp ? `<div>⚽ Meilleur joueur : <b>${esc(String(mvp.nom).slice(0, 24))}</b> · ${court(mvp.pts)} pts</div>` : '') +
    (likeur && likeur.n >= 30 ? `<div>❤️ Plus gros supporter : <b>${esc(String(likeur.nom).slice(0, 24))}</b></div>` : '') +
    (top.length ? '<div>Merci à nos supporters</div>' + top.map((r, i) =>
    `<div>💛 <b>${esc(String(r.nom).slice(0, 24))}</b></div>`).join('') : '');
  const pl = (n, m) => `${n.toLocaleString('fr-FR')} ${m}${n > 1 ? 's' : ''}`;
  $('f-stats').textContent = [[J.matchs, 'match'], [J.admis, 'sélectionné'], [J.refoules, 'recalé']].filter(([n]) => n > 0).map(([n, m]) => pl(n, m)).join(' · ');
  document.body.classList.add('live-fini');
  viderFile(); majPasseport(null);
  $('g-lab').firstChild.nodeValue = 'Terminé';
  $('g-chrono').textContent = 'FIN';
}
function cloturer() {
  if (window.V2 && V2.actif) return cloturerSoiree();
  finLive = 2; majBoutonsFin();
  J.fini = true; sauverJour(); // le prochain live repartira de zéro
  const attendaient = file.length;
  const champ = classementCoupe()[0];
  const noms = topSupporters().map(r => nomMicro(r)).filter(Boolean);
  const liste = noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1] : noms[0];
  const mvp = champ ? meilleurJoueur(J.joueurs, champ[0]) : null, likeur = roiDesLikes(J.likeurs);
  const nomMvp = mvp && nomMicro(mvp), nomLikeur = likeur && likeur.n >= 30 && nomMicro(likeur);
  annonces.push({ t: tirer(FIN().merci || ['Merci à tous !']), expr: 'content', special: 'joie', faire: montrerFin,
    micro: 'Et c\'est terminé pour ce live, la team !' + (champ ? ` Champion du jour : ${PAR_CODE[champ[0]]} !` : '') +
      (nomMvp ? ` Meilleur joueur : ${nomMvp} !` : '') + (nomLikeur ? ` Plus gros supporter : ${nomLikeur} !` : '') + (liste ? ` Merci à nos supporters : ${liste} !` : '') });
  if (attendaient && FIN().attente) annonces.push({ t: tirer(FIN().attente), expr: 'content' });
  annonces.push({ t: tirer(FIN().revoir || ['À très vite !']), expr: 'content' });
}
// ---------- Fin de soirée : la photo de la soirée ----------
// Tous les sélectionnés de la soirée sur une grande photo d'équipe, les champions avec leur coupe, les coupes par pays, feu d'artifice, Dédé et Nina disent au revoir.
// Rien n'est promis ni demandé : ni cadeau, ni like, ni abonnement ne change qui apparaît sur la photo (tous les sélectionnés, dans l'ordre d'arrivée).
function soireeEquipes() {
  const l = SOIREE.equipes.slice();
  if (EQ.places.length && !EQ.coup) l.push({ n: EQ.n, joueurs: EQ.places.slice(), champion: null });
  return l;
}
function cloturerSoiree() {
  finLive = 2; majBoutonsFin();
  J.fini = true; sauverJour(); // le prochain live repartira de zéro
  const equipes = soireeEquipes();
  const total = equipes.reduce((s, e) => s + e.joueurs.length, 0);
  const champs = equipes.map(e => e.champion).filter(Boolean);
  const noms = listeNoms(champs.map(p => p.dit).filter(Boolean).slice(-4));
  const supporters = listeNoms(topSupporters().map(r => nomMicro(r)).filter(Boolean));
  if (!total) {
    annonces.push({ t: tirer(FIN().vide || ['À très vite !']), expr: 'content', faire: montrerFinSoiree, micro: 'C\'est terminé pour ce live, la team ! Merci à tous d\'avoir joué !' });
    return;
  }
  annonces.push({ t: tirer(FIN().merciSoiree || ['Merci à tous !']), expr: 'content', special: 'joie', faire: montrerFinSoiree,
    micro: 'Et c\'est terminé pour ce live, la team ! Voici la photo de la soirée : tous les sélectionnés !' });
  if (noms) annonces.push({ microSeul: (champs.length > 1 ? 'Champions de la soirée : ' : 'Champion de la soirée : ') + noms + ' !', expire: Date.now() + 90000 });
  annonces.push({ t: tirer(FIN().photo || ['Quelle belle photo !']), expr: 'content' });
  if (supporters) annonces.push({ microSeul: 'Merci à nos supporters : ' + supporters + ' !', expire: Date.now() + 90000 });
  annonces.push({ t: tirer(FIN().revoirSoiree || ['À très vite !']), expr: 'content' });
}
function feuxDArtifice() {
  const sc = $('scene'); if (!sc) return;
  for (let i = 0; i < 3; i++) setTimeout(() => {
    const f = document.createElement('div'); f.className = 'ds-fw';
    f.textContent = tirer(['🎆', '🎇', '✨', '🎆']);
    f.style.left = (60 + Math.random() * 880) + 'px'; f.style.top = (120 + Math.random() * 480) + 'px';
    sc.appendChild(f); setTimeout(() => f.remove(), 2200);
  }, i * 450);
}
function portraitSoiree(p, champ, avecNom, i) {
  const d = document.createElement('div'); d.className = 'ds-p' + (champ ? ' champ' : '');
  d.style.setProperty('--mc', ['#d62839', '#1f7a4d', '#2563eb', '#f59e0b', '#7c3aed', '#0ea5a4'][(hachage(p.id) >> 6) % 6]);
  d.style.setProperty('--d', Math.min(3.2, i * 0.07) + 's');
  d.innerHTML = '<div class="ds-ph"></div>' + (champ ? '<span class="ds-cup">🏆</span>' : '') + (p.pays ? `<img class="ds-fl" src="${drapeau(p.pays)}" alt="">` : '') + (avecNom ? '<div class="ds-nm"></div>' : '');
  photoDans(d.querySelector('.ds-ph'), p);
  if (avecNom) d.querySelector('.ds-nm').textContent = p.nom;
  return d;
}
function montrerFinSoiree() {
  const sc = $('scene'); if (!sc) return;
  $('d2-soiree')?.remove();
  const equipes = soireeEquipes();
  const champs = equipes.map(e => e.champion).filter(Boolean);
  const idsChamp = new Set(champs.map(p => p.id));
  const autres = equipes.flatMap(e => e.joueurs).filter(p => !idsChamp.has(p.id));
  const total = autres.length + champs.length;
  const el = document.createElement('div'); el.id = 'd2-soiree';
  el.innerHTML = '<div class="ds-t">LA SOIRÉE</div><div class="ds-s"></div><div class="ds-ch"></div><div class="ds-mo"></div><div class="ds-co"></div><div class="ds-m">MERCI LA TEAM !</div>';
  $('d2-soiree')?.remove(); sc.appendChild(el);
  const pl = (n, m) => n.toLocaleString('fr-FR') + ' ' + m + (n > 1 ? 's' : '');
  el.querySelector('.ds-s').textContent = total ? [pl(equipes.length, 'équipe'), pl(total, 'sélectionné')].join(' · ') : 'Merci d\'avoir joué !';
  if (!total) el.querySelector('.ds-t').textContent = 'MERCI !';
  let k = 0;
  champs.slice(-5).forEach(p => el.querySelector('.ds-ch').appendChild(portraitSoiree(p, true, true, k++)));
  if (champs.length > 5) { const m = document.createElement('div'); m.className = 'ds-plus'; m.textContent = '+' + (champs.length - 5) + ' 🏆'; el.querySelector('.ds-ch').prepend(m); }
  const CAP = 52, montres = autres.slice(0, CAP), mo = el.querySelector('.ds-mo'), nb = montres.length;
  mo.style.setProperty('--c', nb <= 6 ? 6 : nb <= 16 ? 8 : nb <= 30 ? 11 : 13);
  montres.forEach(p => mo.appendChild(portraitSoiree(p, false, montres.length <= 16, k++)));
  if (autres.length > CAP) { const m = document.createElement('div'); m.className = 'ds-plus'; m.textContent = '+' + (autres.length - CAP); mo.appendChild(m); }
  const coupes = Object.entries(EQ.coupes).sort((a, b) => b[1] - a[1]).slice(0, 5);
  el.querySelector('.ds-co').innerHTML = coupes.length ? '🏆 ' + coupes.map(([c, n]) => `<img src="${drapeau(c)}" alt="">` + (n > 1 ? `<b>×${n}</b>` : '')).join('') : '';
  viderFile(); majPasseport(null); // plus de fiche : tout le monde est sur la photo ou attend le prochain live
  el.classList.add('on');
  son('fanfare'); son('sifflet'); confettis(160); ola(); danser(); expression('joie'); feuxDArtifice();
  clearInterval(FINAL.fetes);
  FINAL.fetes = setInterval(() => { if (finLive !== 2 || !$('d2-soiree')) { clearInterval(FINAL.fetes); return; } confettis(60); feuxDArtifice(); }, 4500);
}
let fermeA = 0;
function vestiaireFerme(v) {
  if (Date.now() - fermeA < 45000 || annonces.length || !FIN().ferme) return;
  fermeA = Date.now();
  annonces.push({ t: tirer(FIN().ferme), expr: 'content', qui: v });
}
function reprendre() {
  if (!finLive) return;
  const etaitFini = finLive === 2;
  finLive = 0;
  J.fini = false; sauverJour();
  $('reglages').classList.remove('on');
  document.body.classList.remove('live-fini');
  clearInterval(FINAL.fetes); $('d2-soiree')?.remove();
  majPasseport(null);
  if (etaitFini) { microUnique.changerManche(); manche = nouvelleManche(J.matchs + 1); annonces.purger(); }
  else if (manche.fin - Date.now() < 60000) manche.fin = Date.now() + dureeManche();
  majBoutonsFin(); majGuerre(true); majDefi(); majChrono(manche.fin - Date.now());
  if (etaitFini) annonces.push({ t: tirer(FIN().reprise || ['On reprend !']), expr: 'content', micro: 'On est de retour, la team ! Le match reprend !' });
}

// ---------- Spectateurs et file ----------
const SPECT = new Map();
const file = [];
let courant = null;
let compteurId = 0;
let olaReste = 0;
let likes = 0;
let objectif = DEMO ? Math.min(R.likes, 300) : R.likes;
// Même interface pour le coach, la régie et les animations. Les messages du
// tableau sont invalidés si le classement a changé pendant la synthèse.
const suivi = { perimees:0, doublons:0, attentesMax:0, profilsRetires:0 };
const valide = o => !!o && o.match===manche.id && Date.now()<o.expire &&
  (!o.score || o.score===signatureScore()) && (!o.quiz || o.quiz===quiz);
class Annonces extends Array {
  static get [Symbol.species]() { return Array; }
  purger() {
    for(let i=this.length-1;i>=0;i--) if (!valide(this[i])) { super.splice(i,1); suivi.perimees++; }
  }
  inserer(index,items) {
    this.purger();
    for (let o of items) {
      if (!o) continue;
      if (typeof o==='string') o={t:o};
      const entree={...o,match:manche.id,expire:o.expire ?? Date.now()+(finLive===2 ? 75000 : o.cadeau ? 22000 : 11500)};
      if (entree.match!==manche.id) { suivi.perimees++; continue; }
      if (this.length>=16) {
        const i=this.findLastIndex ? this.findLastIndex(x=>!x.cadeau && !x.faire) : this.findIndex(x=>!x.cadeau && !x.faire);
        suivi.perimees++;
        if(i<0) continue;
        super.splice(i,1);
      }
      super.splice(index++,0,entree);
    }
    suivi.attentesMax=Math.max(suivi.attentesMax,this.length);
    return this.length;
  }
  push(...items) { return this.inserer(this.length,items); }
  unshift(...items) { return this.inserer(0,items); }
  splice(i,n,...items) {
    const supprimes=arguments.length===1 ? super.splice(i) : super.splice(i,n);
    if(items.length) this.inserer(i,items);
    return supprimes;
  }
}
const annonces=new Annonces();

function spect(u) {
  let v = SPECT.get(u.id);
  if (!v && SPECT.size>=1800) {
    // Une simple arrivée n'a ni équipe ni points. Jamais d'éviction d'un participant.
    for(const [id,p] of SPECT) {
      if (!p.vu && !p.pays && !p.entree && !p.selectionne && !p.reserve && !J.joueurs[id] && !J.rois[id]) {
        SPECT.delete(id); suivi.profilsRetires++;
      }
      if(SPECT.size<=1500) break;
    }
  }
  if (!v) { v = { id: u.id, nom: u.nom, pays: null, entree: null, dernier: 0, chant: 0, merci: 0 }; SPECT.set(u.id, v); }
  v.nom = u.nom || v.nom;
  if (u.photo) v.photo = u.photo;
  return v;
}
// Une « raison » = une vraie phrase de candidature (pas un bonjour, un rire ou un mot isolé). Sans pays, elle suffit pour passer devant Dédé.
const MOTS_VIDES = new Set('salut slt bonjour bonsoir bjr bsr coucou hello hey wesh yo cc mdr ptdr lol haha ahah hihi tout monde merci les des une est pas que qui pour avec dans sur par vous nous bien trop très tres'.split(' '));
function estRaison(texte) {
  const t = String(texte || '').replace(/https?:\/\/\S+/g, ' ').replace(/@\S+/g, ' ').trim();
  if (t.length < 8 || t.length > 160) return false;
  const utiles = norm(t).split(/[^a-z0-9]+/).filter(m => m.length >= 3 && !MOTS_VIDES.has(m));
  return utiles.length >= 2;
}
// Candidature complète = un pays ET une raison. La raison (le texte sans le pays) doit avoir au moins 2 mots dont un vrai mot (« foot », « je dribble »…), pas « salut », « mdr » ou le pays seul.
function aUneRaison(raison) {
  const t = String(raison || '').replace(/https?:\/\/\S+/g, ' ').replace(/@\S+/g, ' ').replace(/[\u{1F1E6}-\u{1F1FF}]/gu, ' ');
  const mots = norm(t).split(/[^a-z0-9]+/).filter(m => m && !variantes(m).some(x => INDEX.has(x)));
  return mots.length >= 2 && mots.some(m => m.length >= 3 && !MOTS_VIDES.has(m));
}
const incomplet = e => !e.pays || !aUneRaison(e.raison);
function ajouterFile(v, raison, _vip, pays, meta) {
  if (finLive === 2 || file.length >= 100) return null;
  if (file.some(x => x.id === v.id) || (courant && courant.id === v.id)) return null;
  const note = (raison || '').trim().slice(0, 120);
  const e = {
    n: ++compteurId, id: v.id, nom: v.nom, photo: v.photo || '', parle: pseudoParle(v.nom, v.id),
    pays: pays === undefined ? v.pays : pays, raison: note, vip: false,
    voteForce: !!(meta && meta.vote), feinteForce: !!(meta && meta.feinte), t: Date.now(), premier: !(v.essais > 0), forcerAdmis: meta && typeof meta.forcerAdmis === 'boolean' ? meta.forcerAdmis : null
  };
  v.essais = (v.essais || 0) + 1;
  jouerMaintenant();
  v.entree = e; v.demande = null;
  // Purger les annonces d'accueil/ambiance obsolètes dès qu'un vrai candidat arrive
  for (let i = annonces.length - 1; i >= 0; i--) {
    const a = annonces[i];
    if (!a.cadeau && !a.quiz && a.expire && Date.now() > a.expire - 1500) annonces.splice(i, 1);
  }
  if (file.length >= 3) {
    for (let i = annonces.length - 1; i >= 0; i--) if (!annonces[i].cadeau) annonces.splice(i, 1);
  }
  EQ.activite = Date.now(); // quelqu'un vient d'écrire : l'équipe n'est pas à l'abandon
  microUnique.prioriteJoueur();
  reveilJoueur?.();
  // « Écris ton pays et tu repasses direct » : après un refus pour pays ou raison manquant, le message complet (pays + raison) passe devant, une fois toutes les 10 minutes
  if (v.repassage && Date.now() - v.repassage < 120000 && !incomplet(e) && Date.now() - (v.dernierRepassage || 0) > 600000) {
    v.repassage = 0; v.dernierRepassage = Date.now(); file.unshift(e);
  } else file.push(e);
  if (file.length === 1 && lance) prechargerMicro(e);
  majFile(); majStats();
  if (typeof majD2File === 'function') majD2File();
  window.V2?.recu?.(e.nom, file.length === 1 && !courant ? 'fiche reçue' : 'en file · ' + file.length);
  return e;
}
// ---------- Événements du live ----------
const series = new Map();
const VUS_TRANSPORT = new Set();
function lireUser(d) {
  if (window.SelectionFoot?.auteur) {
    const a = SelectionFoot.auteur(d);
    if (a) return { id: a.id, nom: a.nom, photo: photoDe(d) };
  }
  const u = d.user || d;
  const id = String(u.uniqueId || u.unique_id || d.uniqueId || u.userId || u.idStr || u.id || d.userId || 'anonyme');
  let nom = String(u.nickname || d.nickname || id);
  if (!propre(nom) || grossier(nom)) nom = 'Candidat';
  return { id, nom: nom.slice(0, 30), photo: photoDe(d) };
}
// Photo de profil : seulement si l'intégration autorisée (TikFinity / Euler) la fournit, et seulement depuis les serveurs d'images de TikTok.
const HOTES_PHOTO = /^https:\/\/[a-z0-9.-]+\.(tiktokcdn[a-z-]*\.com|tiktokv\.com|byteoversea\.com|ibyteimg\.com|ttwstatic\.com)\//i;
function photoDe(d) {
  if (R.photos === false) return '';
  const u = (d && d.user) || d || {};
  const c = [u.profilePictureUrl, u.profile_picture_url, u.avatarThumb && u.avatarThumb.urlList && u.avatarThumb.urlList[0],
    u.profilePicture && u.profilePicture.urls && u.profilePicture.urls[0], d && d.profilePictureUrl];
  const url = c.find(x => typeof x === 'string' && HOTES_PHOTO.test(x));
  return url || '';
}
function recevoir(ev, d, meta) {
  if (arrete) return;
  jourCourant();
  if (!d) return;
  const mid = d.common?.msgId || d.msgId;
  if (mid && String(mid) !== '0') {
    const cle = ev + ':' + mid;
    if (VUS_TRANSPORT.has(cle)) return;
    VUS_TRANSPORT.add(cle);
    if (VUS_TRANSPORT.size > 2000) VUS_TRANSPORT.delete(VUS_TRANSPORT.values().next().value);
  }
  if (MOTEUR && ['chat', 'gift', 'like', 'member'].includes(ev)) {
    try { MOTEUR.entree({ event: ev, data: d }); } catch (_) {}
  }
  if (ev === 'chat') noter('chat', d, surCommentaire(lireUser(d), String(d.comment || d.content || ''), meta));
  else if (ev === 'gift') surCadeau(d);
  else if (ev === 'like') { const n = Number(d.likeCount ?? d.count) || 1; noterLikes(lireUser(d), n); surLikes(n); }
  else if (ev === 'follow') surSuivi(lireUser(d));
  else if (ev === 'share') surPartage(lireUser(d));
  else if (ev === 'subscribe') surCadeauSimple(lireUser(d), 'un abonnement', 100);
  else if (ev === 'member') surArrivee(lireUser(d));
  else if (ev === 'roomUser') {
    // totalUser est cumulatif. Une valeur absente ne signifie jamais « salle vide ».
    const n = d.viewerCount ?? d.viewer_count ?? d.viewerCountStr;
    if (n != null && /^\d+$/.test(String(n))) surSpectateurs(Number(n));
  }
}
let dernierClash = 0;
// Nombre de spectateurs (donné par TikTok) et dernier commentaire : quand des gens regardent sans écrire, Dédé les clashe
let NB_SPECT = 0, recuSpect = false, dernierCommentaire = Date.now();
let periode = 0, revision = 0;
function surSpectateurs(n) {
  NB_SPECT = n; recuSpect = true;
  if (!n) { periode++; ARRIVEES.length=0; microUnique.annulerAccueil(); actualiserTerrain(); }
}
// Un silence n'est pas un départ. Un commentaire réactive le profil, sans toucher à son équipe.
function presence(v) {
  if (!v || !v.vu || estHote(v)) return 'spectateur';
  const age = Date.now() - v.vu;
  if (age >= 240000) return 'ancien';
  return v.periode === periode && age < 75000 ? 'actif' : 'inactif';
}
const estActif = v => presence(v) === 'actif';
const joueursActifs = () => [...SPECT.values()].filter(estActif);
function actualiserTerrain() {
  let retire = false;
  for (let i=file.length-1;i>=0;i--) {
    const v=SPECT.get(file[i].id);
    if (!v || estActif(v) || estHote(v)) continue;
    if (v.entree === file[i]) { v.entree=null; v.essais=Math.max(0,v.essais-1); }
    file.splice(i,1); retire=true;
  }
  if (retire) { majFile(); majStats(); if (typeof majD2File === 'function') majD2File(); }
  if (quiz && !joueursQuiz()) {
    quiz=null; dernierQuiz=Date.now();
    if (quizAffiche) majPasseport(null);
  }
  if (tirs && !actifs() && !tirs.choix.size) { tirs.annule = true; $('cages').className=''; }
  if (window.V2?.terrain) V2.terrain();
}
function surCommentaire(u, texte, metaCommentaire) {
  if (!texte.trim() || u.id === 'anonyme') return 'message sans texte ou auteur';
  dernierCommentaire = Date.now();
  if (!propre(texte) || ignore(texte)) return 'filtré (lien ou mot interdit)';
  if (!finLive && (verrouillee() || (manche.phase!=='attente' && Date.now()>=manche.fin))) {
    // Les commentaires du podium ne peuvent plus changer le résultat affiché.
    if (reportes.length>=300) return 'file pleine';
    reportes.push([u,texte.slice(0,500)]);
    window.V2?.recu?.(u.nom,'pour la reprise');
    return 'reçu pour la reprise';
  }
  const v = spect(u);
  v.vu = Date.now(); v.periode = periode;
  if (accueilEnCours?.length===1 && accueilEnCours[0].v.id===v.id) microUnique.annulerAccueil();
  if (!estHote(v)) revision++;
  CHAT_RECENT.set(v.id, Date.now());
  if (window.V2?.repondre && !grossier(texte)) V2.repondre(v,texte);
  if (window.V2 && V2.commentaire) V2.commentaire(texte, v); // animations secrètes (gratuites, sans effet sur le jeu)
  if (window.SPECTACLE && window.SPECTACLE.vu) window.SPECTACLE.vu(v); // fidélité : habitués reconnus (données réelles seulement)
  if (finLive === 2) { vestiaireFerme(v); return 'live terminé'; }
  // Finale : seuls les joueurs encore en jeu tirent (1, 2 ou 3). Les autres spectateurs continuent d'écrire pour la file.
  if (TF.actif && TF.vivants.has(v.id)) { const c = choixTir(texte); if (c) { noterFinale(v.id, c); return 'finale : ' + c; } }
  let code = window.SelectionFoot ? SelectionFoot.lirePays(texte) : trouverPays(texte);
  if (quiz && code === quiz.code && !grossier(texte)) {
    if (!peutJouerQuiz(v)) { quizPasEquipe(v); return 'quiz : bonne réponse mais pas encore sélectionné'; }
    quizGagne(v); return 'quiz drapeau gagné ✔';
  }
  // Vote du chat (Dédé hésite) : un seul OUI ou NON par personne
  if (VOTE.actif && !code) { const cv = choixVote(texte); if (cv) { noterVote(v, cv); return 'vote : ' + cv; } }
  // « Allô coach ! » : petit gag gratuit, sans aucun effet sur le jeu
  if (!code && REG_ALLO.test(norm(texte)) && !grossier(texte)) { noterAllo(v); return 'allô coach'; }
  // Tirs au but en cours : gauche, milieu, droite
  if (tirs && !code && !grossier(texte)) { const c = choixTir(texte); if (c) { noterTir(v, c); return 'tirs au but : ' + c; } }
  // Conférence de presse / VAR de la honte en cours : le message est une question ou un vote (jamais un avantage de jeu)
  if (!code && window.SPECTACLE && window.SPECTACLE.commentaire && window.SPECTACLE.commentaire(v, texte)) return 'événement : vote ou question';
  // Mots magiques (sans pays dans le message) : réaction immédiate de Dédé
  if (!code && texte.trim().length <= 40 && !grossier(texte)) { const mm = motMagique(texte); if (mm && lancerMagie(mm, v)) return 'mot magique : ' + mm; }
  // Pendant le quiz (et juste après), un message qui n'est qu'un nom de pays est une réponse au quiz, pas une candidature
  if (code && !grossier(texte) && estReponseQuiz(texte)) {
    if (quiz) { quizMauvaise(v, code); return 'quiz : mauvaise réponse'; }
    if (quizFini && Date.now() - quizFini.t < 20000 && code === quizFini.code) { quizTropTard(v); return 'quiz : trop tard'; }
  }
  // Un joueur = une équipe pour tout le match : son premier pays reste le sien pendant son passage
  if (code && v.pays && v.selectionne && code !== v.pays) {
    if (tousLesPays(texte).has(v.pays)) code = v.pays;
    else if (!grossier(texte)) { transfertRefuse(v, code); return 'autre pays : reste avec ' + PAR_CODE[v.pays]; }
    else code = v.pays;
  }
  if (code) v.pays = code;
  const maintenant = Date.now();
  if (grossier(texte)) { clasher(v); return 'gros mot : clash'; }
  // Classement secondaire : +1 pour le pays (une fois toutes les 3 s max par personne)
  if (code) pousser(v, code);
  if (code && v.reserve) verserReserve(v, code);
  // Déjà dans l'équipe de la soirée : inutile de repasser devant Dédé, il attend les tirs au but
  if (!EQ.coup && EQ.places.some(p => p.id === v.id) && !v.entree && !(courant && courant.id === v.id)) return 'déjà dans l\'équipe';
  // Refusé pour pays ou raison manquant, il corrige tout de suite avec un message complet : pas de délai d'attente (« tu repasses direct »), une fois toutes les 10 minutes
  const pc = code || v.pays, reprise = !!(pc && v.repassage && maintenant - v.repassage < 120000 && maintenant - (v.dernierRepassage || 0) > 600000 && aUneRaison(code ? oterPays(texte, code) : texte));
  if (v.entree || (courant && courant.id === v.id) || (!reprise && maintenant - v.dernier < delaiRejouer(v) * 1000)) {
    if (code && v.entree && v.entree !== courant && v.entree.pays !== code) { v.entree.pays = code; majFile(); if (typeof majD2File === 'function') majD2File(); }
    if (!v.entree && !repartie(v, texte) && code) attenteRejouer(v, maintenant);
    return v.entree || (courant && courant.id === v.id) ? 'déjà dans la file' : 'laisse passer les autres';
  }
  if (!code && repartie(v, texte)) return 'répartie de Dédé';
  if (!code && petitMot(v, texte)) return 'petit mot de Dédé';
  // SIMPLICITÉ ABSOLUE : un pays, un drapeau OU juste une raison suffit pour entrer dans la file. Le pays n'est plus qu'un drapeau d'identité.
  if (!code && !estRaison(texte)) return 'ni pays ni raison';
  if (file.length >= 100) return 'file complète (100/100)';
  const mot = (code ? oterPays(texte, code) : texte).replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').trim();
  const res = ajouterFile(v, mot, false, code || v.pays || null, metaCommentaire);
  if (!res) return 'déjà inscrit ou file complète';
  return code ? 'dans la file ✔ ' + PAR_CODE[code] : 'dans la file ✔ (raison seule)';
}
// Il a écrit juste son pays : on lui montre son +1 et on lui dit comment être sélectionné
let dernierAstuce = 0;
function astucePourquoi(v, code) {
  const t = Date.now();
  if (courant || file.length || t - (v.astuce || 0) < 90000 || t - dernierAstuce < 4000) return;
  v.astuce = t; dernierAstuce = t;
  if(window.V2?.actif) {
    if(!manche.rush && Object.keys(manche.joueurs).length===1 && !manche.explication && speakerActif()){
      manche.explication=true;
      // Laisser d'abord une chance au deuxième commentaire. Une inférence
      // Piper commencée est coûteuse, même quand son audio est annulé.
      const id=manche.id, rev=revision;
      setTimeout(()=>{
        if(arrete || rev!==revision || id!==manche.id || manche.phase!=='jeu' || manche.rush ||
           manche.fin-Date.now()<10000 || file.length || occupe() || santeAudio.enCours || window.SELECTION.pause)return;
        direMicro('Ton pays a marqué ! Pourquoi toi ?',false,null,null,null,'ambiance',{validite:500,max:5600,avant:Date.now()+2400});
      },1600);
    }
    return;
  }
  toast(`${imgDrapeau(code, 48, 36)}<span><b>${esc(v.nom)}</b> +${manche.rush ? 2 : 1} pour ${esc(PAR_CODE[code])} · ajoute <b>pourquoi</b> pour être sélectionné (+10)</span>`, 'suivi');
}
// Petits messages sans pays (« salut », « mdr ») : Dédé répond de temps en temps, pour que le chat se sente écouté
let dernierPetitMot = 0;
function petitMot(v, texte) {
  const maintenant = Date.now();
  if (maintenant - dernierPetitMot < 15000 || maintenant - (v.petit || 0) < 120000 || annonces.length >= 2) return false;
  const n = ' ' + norm(texte) + ' ';
  const rire = /[😂🤣😹😆]/u.test(texte) || aMot(n, 'mdr|mdrr|mdrrr|ptdr|xptdr|lol|haha|hahaha|ahah|ahahah|hihi|jpp');
  const salut = aMot(n, 'salut|slt|bonjour|bonsoir|bjr|bsr|cc|coucou|wesh|yo|hello|hey|salam|salem|saha|hola');
  const l = rire ? REPLIQUES.rire : salut ? REPLIQUES.salut : null;
  if (!l) return false;
  dernierPetitMot = maintenant; v.petit = maintenant;
  annonces.push({ t: remplir(tirer(l), pseudoParle(v.nom, v.id), v.pays), expr: rire ? 'fache' : 'content', qui: v });
  return true;
}
// Il écrit un autre pays que son équipe : pas de changement d'équipe pendant le live
let dernierTransfert = 0;
function transfertRefuse(v, autre) {
  const maintenant = Date.now();
  if (maintenant - (v.transfert || 0) < 60000) return;
  v.transfert = maintenant; v.juge = null;
  toast(`${imgDrapeau(v.pays, 48, 36)}<span><b>${esc(v.nom)}</b> · équipe : ${esc(PAR_CODE[v.pays])} (une seule par live)</span>`, 'suivi');
  if (maintenant - dernierTransfert < 12000 || annonces.length >= 2 || !REPLIQUES.transfert) return;
  dernierTransfert = maintenant;
  annonces.push({ t: remplir(tirer(REPLIQUES.transfert), pseudoParle(v.nom, v.id), v.pays), expr: 'fache', qui: v });
}
// Il réécrit son pays alors qu'il vient de passer : on lui dit quand il pourra rejouer (pour qu'il reste)
let dernierToastRejouer = 0;
// Recalé : il retente sa chance au bout de 20 s ; sélectionné : le délai des réglages
const delaiRejouer = () => Math.max(10, Math.min(120, Number(R.rejouer) || 35));
function attenteRejouer(v, maintenant) {
  const reste = Math.ceil((delaiRejouer(v) * 1000 - (maintenant - v.dernier)) / 1000);
  if (reste < 3 || maintenant - (v.toastRejouer || 0) < 30000 || maintenant - dernierToastRejouer < 3000) return;
  v.toastRejouer = maintenant; dernierToastRejouer = maintenant;
  toast(`<span>⏳ <b>${esc(v.nom)}</b> déjà passé : tu rejoues dans ${reste} s</span>`, 'suivi');
}
// Gros mots : le message est censuré, la personne passe vite devant Dédé et se fait recaler en mode clash
function clasher(v) {
  if (window.V2 && V2.ambiance) V2.ambiance('clash');
  const maintenant = Date.now();
  if (v.entree) { if (v.entree !== courant && !v.entree.vip) { v.entree.grossier = true; v.entree.raison = ''; } return; }
  if (maintenant - dernierClash < 25000 || maintenant - (v.clash || 0) < 180000) return;
  dernierClash = maintenant; v.clash = maintenant;
  const e = ajouterFile(v, '', false);
  e.grossier = true;
  file.splice(file.indexOf(e), 1);
  file.splice(placeVip(), 0, e);
  majFile();
}
// Répartie : Dédé répond à ceux qui contestent, supplient, le clashent ou le remercient
let dernierRepartie = 0;
function repartie(v, texte) {
  const maintenant = Date.now();
  if (maintenant - dernierRepartie < 8000 || maintenant - (v.rep || 0) < 40000 || annonces.length >= 2) return false;
  const juge = v.juge && maintenant - v.juge.t < 60000 ? v.juge.verdict : null;
  const n = ' ' + norm(texte) + ' ';
  const auCoach = aMot(n, 'dede|coach|selectionneur');
  for (const c of window.REPLIQUES.repartie || []) {
    if (juge ? (c.pour && c.pour !== juge) : !(c.libre && auCoach)) continue;
    if (!((c.mots && aMot(n, c.mots)) || (c.re && new RegExp(c.re, 'u').test(texte)))) continue;
    dernierRepartie = maintenant; v.rep = maintenant;
    const t = remplir(tirer(c.t), pseudoParle(v.nom, v.id), v.pays);
    annonces.push({ t, expr: c.expr || (c.crie ? 'crie' : 'fache'), crie: !!c.crie, sifflet: !!c.sifflet, qui: v,
      // une réplique pour un sélectionné n'est jamais dite si son dernier verdict a changé entre-temps
      siJuge: juge && c.pour ? juge : null, expire: maintenant + 30000 });
    return true;
  }
  return false;
}
function surCadeau(d) {
  const u = lireUser(d);
  const det = d.giftDetails || d.gift || {};
  const diamants = Number(d.diamondCount ?? det.diamondCount ?? det.diamond_count ?? 1) || 1;
  const type = Number(d.giftType ?? det.giftType ?? det.type);
  const nomCadeau = String(d.giftName || det.giftName || det.name || 'un cadeau');
  const cle = u.id + ':' + (d.giftId ?? det.id ?? nomCadeau);
  const total = Number(d.repeatCount) || 1;
  let nb = total;
  if (type === 1) {
    nb = total - (series.get(cle) || 0);
    series.set(cle, total);
    if (d.repeatEnd === true || Number(d.repeatEnd) === 1) series.delete(cle);
    if (series.size > 400) series.delete(series.keys().next().value);
  }
  if (nb > 0) surCadeauSimple(u, nomCadeau, diamants * nb);
  // Réaction de Dédé : sur le total de la série (100 roses d'affilée comptent comme un gros cadeau)
  if (nb > 0) reagirGros(spect(u), diamants * (type === 1 ? total : nb), nomCadeau, type === 1 ? cle : null);
}
// ---------- Gros cadeaux : Dédé choqué, puis joie extrême ----------
// Niveau 1 : 199 pièces et plus (WAOUH), niveau 2 : 1000 et plus (DINGUERIE), niveau 3 : 5000 et plus (FOLIE TOTALE)
const NIVEAUX = [[5000, 3], [1000, 2], [199, 1]];
const MOTS_REACTION = { 1: 'WAOUH !', 2: 'DINGUERIE<br>!!!', 3: 'FOLIE<br>TOTALE !!!' };
const niveauSerie = new Map();
let reactionA = 0, reactionN = 0, reactionT = 0;
function reagirGros(v, montant, nomCadeau, cleSerie) {
  const niv = (NIVEAUX.find(([m]) => montant >= m) || [0, 0])[1];
  if (!niv) return;
  if (courant || file.length || verrouillee() || (tirs && !tirs.annule) || quiz) { remercier(v,nomCadeau); return; }
  if (cleSerie) { if ((niveauSerie.get(cleSerie) || 0) >= niv) return; niveauSerie.set(cleSerie, niv); setTimeout(() => niveauSerie.delete(cleSerie), 120000); }
  // Pas de réactions en rafale : une plus grosse passe toujours, sinon juste des confettis
  if (Date.now() - reactionA < 7000 && niv <= reactionN) { remercier(v,nomCadeau); return; }
  reactionA = Date.now(); reactionN = niv;
  // Tout de suite : flash, secousse, énorme mot à l'écran, bruitage
  const sc = $('scene'), fl = $('flash'), rx = $('reaction');
  if (niv >= 2) { fl.classList.remove('on'); sc.classList.remove('secousse'); void sc.offsetWidth; fl.classList.add('on'); sc.classList.add('secousse'); }
  son('choc');
  rx.className = 'n' + niv;
  $('rx-mot').innerHTML = MOTS_REACTION[niv];
  // Le bandeau mercato passerait sous la bulle de Dédé : son info va dans la réaction
  const mega = $('mega');
  let info = '';
  if (mega.classList.contains('on')) {
    const t = $('m-texte').textContent;
    info = $('m-titre').textContent + ' ' + (t.includes(' : ') ? t.split(' : ').slice(1).join(' : ') : t);
    mega.classList.remove('on');
  }
  $('rx-info').textContent = info;
  $('rx-info').hidden = !info;
  const code = v.pays;
  $('rx-drap').style.display = code ? '' : 'none';
  if (code) $('rx-drap').src = drapeau(code);
  const g = cadeauConnu(nomCadeau);
  $('rx-texte').innerHTML = `<b>${esc(v.nom)}</b> · ${g ? g.emoji + ' ' : ''}${esc(nomCadeau)}`;
  void rx.offsetWidth; rx.classList.add('on');
  clearTimeout(reactionT); reactionT = setTimeout(() => rx.classList.remove('on'), 4300);
  confettis(niv === 3 ? 140 : niv === 2 ? 90 : 40);
  $('coach').classList.remove('danse'); expression(niv === 3 ? 'malaise' : 'choc');
  // Puis Dédé réagit à voix haute, avant le prochain joueur : choc, puis joie
  const Q = REPLIQUES;
  const merci = merciPour(v, nomCadeau, niv === 1 ? Q.waouh : Q.joie);
  merci.cadeau = true;
  const a = niv === 1
    ? [Object.assign(merci, { expr: 'choc', ton: 'joie', special: 'choc' })]
    : [{ t: tirer(niv === 3 ? Q.folie : Q.choc), expr: niv === 3 ? 'malaise' : 'choc', ton: 'choc', gros: true, special: niv === 3 ? 'malaise' : 'choc' },
       Object.assign(merci, { expr: 'joie', ton: 'joie', special: 'joie', micro: merci.micro && merci.micro.replace(/^Cadeau/, 'Énorme cadeau') })];
  annonces.unshift(...a);
  if (niv >= 2) ola();
}
// « Kevin, merci beaucoup ! Un donut ?! J'adore les donuts ! » : le prénom, merci, puis sa phrase sur le cadeau
function merciPour(v, nomCadeau, sinon) {
  const kdo = cadeauConnu(nomCadeau);
  const phrase = tirer(kdo ? kdo.t : sinon || REPLIQUES.merciNom);
  const merci = tirer(REPLIQUES.merciNom || ['Merci !']);
  const parle = pseudoParle(v.nom, v.id);
  const nm = nomMicro(v);
  const abo = nomCadeau === 'un abonnement';
  const micro = abo ? (nm ? `Merci pour ton abonnement, ${nm} !` : 'Merci pour ton abonnement !') : nm ? tirer([`Merci pour le cadeau, ${nm} !`, `${nm}, merci ! Dédé, t’as vu ça ?`, `Merci ${nm}, même le coach sourit !`]) : 'Merci pour ton cadeau !';
  if (!kdo && !sinon) return { t: `${parle}, ${merci.charAt(0).toLowerCase() + merci.slice(1)}`, morceaux: [merci], qui: v, micro, expr: 'content' };
  return { t: `${parle}, ${merci.charAt(0).toLowerCase() + merci.slice(1)} ${phrase}`, morceaux: [merci, phrase], qui: v, micro, expr: 'content' };
}
// Cadeaux : un merci par le nom et une petite réaction de Dédé. AUCUN avantage dans le jeu
// Choix de prudence du jeu. Aucun point, passe-droit ou sélection lié à un cadeau.
let derniereFete=-Infinity;
function surCadeauSimple(u, nomCadeau, diamants) {
  const v = spect(u);
  const parle = pseudoParle(v.nom, v.id);
  // Seulement pour dire merci à la fin du live
  const r = J.rois[v.id] || (J.rois[v.id] = { nom: v.nom, parle, d: 0 });
  r.nom = v.nom; r.parle = parle; r.d += diamants;
  const disponible=!verrouillee() && !courant && !file.length && !tirs && !quiz;
  if (disponible && Date.now()-derniereFete>=5200) {
    derniereFete=Date.now();
    if (diamants >= 30) danser();
    popCadeau(nomCadeau, diamants, v);
    son('cadeau');
  }
  if (!window.INTERDITS?.has('cadeau:merci')) { window.V2?.merciTribune?.(v.nom); ajouterMerci(v.nom, nomCadeau); }
  if (!window.V2?.actif) toast(`<span>🎁 <b>${esc(v.nom)}</b> offre ${esc(nomCadeau)} · merci !</span>`);
  // « prénom, merci ! » + sa phrase sur le cadeau (les très gros cadeaux ont leur propre réaction)
  if (diamants < 199) remercier(v,nomCadeau);
  if(!sauvegardeCadeaux) sauvegardeCadeaux=setTimeout(()=>{sauvegardeCadeaux=0;sauverJour();},350);
}
let sauvegardeCadeaux=0;
function remercier(v,nomCadeau) {
  if (Date.now()-(v.merci||0) < 12000 || annonces.some(a => a.cadeau && a.qui === v)) return;
  v.merci=Date.now();
  const attentes = annonces.filter(a => a.cadeau);
  if (nomCadeau === 'un abonnement' && attentes.length >= 1) {
    if (attentes.length < 3) annonces.push({cadeau:true,microSeul:'Merci pour ton abonnement, '+(nomMicro(v)||'champion')+' !',expire:Date.now()+22000});
    return;
  }
  if (attentes.length >= 1) {
    const groupe=attentes.find(a=>a.groupe && a.groupe.length<4);
    if (groupe) {
      groupe.groupe.push(nomMicro(v) || 'champion');
      groupe.microSeul='Merci pour les cadeaux, '+listeNoms(groupe.groupe)+' !';
      return;
    }
    if (attentes.length < 3) annonces.push({cadeau:true,groupe:[nomMicro(v)||'champion'],microSeul:'Merci pour ton cadeau, '+(nomMicro(v)||'champion')+' !',expire:Date.now()+22000});
    return;
  }
  const m=merciPour(v,nomCadeau);
  annonces.splice(attentes.length,0,{...m,cadeau:true,expire:Date.now()+22000});
}
// Points du quiz gagnés avant d'avoir écrit son pays : gardés en réserve
function mettreEnReserve(v, pts) {
  const r = v.reserve || (v.reserve = { pts: 0 });
  r.pts += pts;
}
function verserReserve(v, code) {
  const r = v.reserve;
  v.reserve = null;
  const pts = ajouterPoints(code, r.pts, undefined, v, 'quiz');
  toast(`${imgDrapeau(code, 48, 36)}<span><b>${esc(v.nom)}</b> joue pour ${esc(PAR_CODE[code])} : +${court(pts)} points du quiz</span>`);
  sauverJour();
}
// Merci spontané pour les likes, seulement s'il y en a eu, et au plus une fois toutes les 3 minutes (aucune promesse, aucun avantage)
let likesPourMerci = 0, dernierMerciLikes = 0;
const MERCI_LIKES = ['Merci pour les likes !', 'Merci pour tous ces likes, ça fait chaud au cœur !', 'Les likes arrivent, merci à tous !'];
function merciLikes(n) {
  likesPourMerci += n;
  if (arrete || finLive || likesPourMerci < 30 || Date.now() - dernierMerciLikes < 180000 || annonces.length >= 2) return;
  likesPourMerci = 0; dernierMerciLikes = Date.now();
  annonces.push({ cadeau: true, microSeul: tirer(MERCI_LIKES), expire: Date.now() + 40000 });
}
function surLikes(n) {
  likes += n;
  merciLikes(n);
  if (likes >= objectif) {
    likes = 0;
    objectif = Math.round(objectif * 1.5 / 50) * 50;
    lancerOla();
  }
  majObjectif();
}
// Quelqu'un arrive dans le live : le speaker l'accueille par son nom et lui dit quoi faire.
// On conserve des événements brefs, jamais une file de phrases « bienvenue ».
const ACCUEILLIS = new Map(), ARRIVEES = [];
const statsAccueils = { individuels:0, collectifs:0, obsoletes:0 };
const FRAICHEUR = 15000, GROUPEMENT = 850, ENTRE_ACCUEILS = 9000;
let dernierAccueil = -Infinity, dernierToastArrivee = 0, accueilEnCours = null;
const listeNoms = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
function nettoyerArrivees(maintenant = Date.now()) {
  for (let i=ARRIVEES.length-1;i>=0;i--) {
    const {v,t} = ARRIVEES[i];
    if (maintenant-t >= FRAICHEUR || v.entree || v.vu >= t || estActif(SPECT.get(v.id)) || finiOuVide()) {
      ARRIVEES.splice(i,1);
      statsAccueils.obsoletes++;
    }
  }
}
function finiOuVide() { return arrete || finLive===2; }
function surArrivee(u) {
  if (!u || u.id==='anonyme' || estHote(u) || finiOuVide()) return;
  const maintenant = Date.now();
  if (maintenant - (ACCUEILLIS.get(u.id) ?? -Infinity) < 15*60000) return;
  const v = SPECT.get(u.id) || {id:u.id,nom:u.nom};
  if (estActif(v) || v.entree) return;
  ACCUEILLIS.set(u.id,maintenant);
  if (ACCUEILLIS.size>1500) ACCUEILLIS.delete(ACCUEILLIS.keys().next().value);
  if (maintenant-dernierToastArrivee > 4000) {
    dernierToastArrivee=maintenant;
    toast(`<span>👋 <b>${esc(v.nom)}</b> arrive dans le stade</span>`, 'suivi');
  }
  if (ARRIVEES.length>=128) { ARRIVEES.shift(); statsAccueils.obsoletes++; }
  ARRIVEES.push({v,t:maintenant});
}
function peutAccueillir(t=Date.now()) {
  nettoyerArrivees(t);
  return ARRIVEES.length && t-ARRIVEES[0].t >= GROUPEMENT && t-dernierAccueil >= ENTRE_ACCUEILS &&
    !accueilEnCours && !file.length && !annonces.length && !occupe() && !window.V2?.parole?.() &&
    !window.V2?.cerem?.enCours && !window.SELECTION?.pause && !santeAudio.enCours && (manche.phase==='attente' || manche.fin-t > 6000);
}
function accueillirSiLibre() {
  const maintenant=Date.now();
  if (!peutAccueillir(maintenant)) return false;
  const groupe=ARRIVEES.splice(0);
  if (!speakerActif()) return false;
  const seul=groupe.length===1;
  const nom=seul && nomMicro(groupe[0].v);
  const ligne=nom ? `Bienvenue ${nom} ! À toi de jouer !` :
    (c => { const reste = EQ_TAILLE - EQ.places.length;
      return c === 'invit' && window.INVITATION && window.INVITATION.libre() ? 'Bienvenue ! ' + window.INVITATION.prendre()
        : c === 'places' && reste > 0 && !EQ.coup ? `Bienvenue ! Il reste ${MOT_NB[reste]} place${reste > 1 ? 's' : ''} dans l'équipe de la soirée !`
        : c === 'team' ? 'Bienvenue la team ! À toi de jouer !' : 'Bienvenue dans le stade, les nouveaux !'; })(tirer(['stade', 'team', 'places', 'places', 'invit']));
  dernierAccueil=maintenant;
  accueilEnCours = groupe;
  const reste = FRAICHEUR - (maintenant-groupe[groupe.length-1].t);
  // Aucun await dans la boucle de jeu. Le candidat peut annuler la synthèse
  // ou le tampon en cours avant même que le prochain passage de boucle ait lieu.
  direMicro(ligne,false,null,null,null,'accueil',{validite:reste,max:8000,avant:maintenant+reste})
    .then(ok=>{ if(ok) statsAccueils[nom?'individuels':'collectifs']++; })
    .finally(()=>{ if(accueilEnCours===groupe) accueilEnCours=null; });
  return true;
}
let dernierMerci = 0;
function surSuivi(u) {
  const v = spect(u);
  toast(`<span><b>${esc(v.nom)}</b> suit le live · merci !</span>`, 'suivi');
  if (Date.now() - dernierMerci > 20000 && annonces.length < 2) {
    dernierMerci = Date.now();
    annonces.push({ cadeau: true, t: remplir(tirer(v.pays ? REPLIQUES.merciFollow : REPLIQUES.merciFollowSansPays.concat(REPLIQUES.merciFollow)), pseudoParle(v.nom, v.id), v.pays), expr: 'content', qui: v, micro: nomMicro(v) && tirer([`Merci pour ton abonnement, ${nomMicro(v)} !`, `${nomMicro(v)}, merci de t'être abonné !`]) });
  }
}
function surPartage(u) {
  const v = spect(u);
  toast(`<span><b>${esc(v.nom)}</b> a partagé le live · merci !</span>`, 'suivi');
}

// ---------- Verdicts ----------
function remplir(t, nom, code) {
  return t.replace(/\{p\}/g, nom).replace(/\{pays\}/g, code ? PAR_CODE[code] : 'ton pays');
}
// Sélections & refus : humour populaire, mauvaise foi, hésitations et foot uniquement,
// réutilisant au maximum les prises MP3 existantes dans voix/ (aucune génération payante).
const VERDICTS_OUI_FOOT = [
  "Ça sent le Ballon d'or, {p}. Ou au moins le ballon. Sélectionné !",
  "Ma moustache dit oui. Sélectionné, {p} !",
  "Toi, je te mets en attaque. Ou au buffet. Sélectionné !",
  "Sélectionné. Mais c'est toi qui portes les plots.",
  "Sélectionné ! Mais une passe ratée et tu rentres à pied.",
  "Je dis oui. Mais je te surveille, {p}. Je te surveille.",
  "Bon… sélectionné. Mais je le fais pour {pays}, pas pour toi.",
  "Bon… sélectionné ! Mais si tu rates une passe, je te renvoie en tribune !",
  "Oui ! Oui ! Sélectionné ! Pourquoi je crie ? Parce que je suis content, voilà !",
  "Ma moustache dit non, mon cœur dit oui. Mon cœur a gagné, et ça m'énerve ! Sélectionné !",
  "Je déteste dire oui. Sélectionné ! Voilà, t'es content ? Moi non.",
  "Validé ! Ça passe crème. Sélectionné !",
  "Sélectionné ! Prends un maillot, et pas celui qui pue.",
  "Masterclass. Sélectionné, {p} !",
  "Mouais… j'avoue, il me manque des joueurs. Sélectionné !",
  "J'ai vu des pires. Grave des pires. Sélectionné !",
  "Rien à dire, c'est carré. Sélectionné avant que je change d'avis !",
  "Recalé ! … Non, je rigole. Sélectionné. T'as eu le seum, hein ?",
  "Sélectionné. Et arrête de flex, on n'a encore rien gagné.",
  "C'est validé, {p} ! File te changer, et vite !",
  "Sélectionné ! Et me remercie pas, j'ai le seum d'avoir dit oui !",
  "Ça me saoule, mais c'est validé ! Va courir avant que je change d'avis !",
  // Nouvelles répliques plus jeunes (voix ajoutées après validation du ton)
  "Ah ouais, là t'es chaud ! Allez, sélectionné !",
  "Ça claque, ton truc ! Sélectionné, on y va !",
  "T'as le truc en plus, toi. Sélectionné !",
  "Bien joué, t'as géré ! Sélectionné !",
  "Là, c'est du lourd ! Sélectionné, mets le maillot !",
  "T'as la dalle, j'aime ça. Sélectionné !",
  "Aucune hésitation, c'est un oui. Sélectionné, t'assures !",
  "Allez, viens, on se régale ! Sélectionné !",
  "Pas mal du tout, pas mal du tout ! Sélectionné !",
  "Ça, c'est de la bonne énergie ! Sélectionné !",
  "Là, on parle ! Sélectionné, et tu me régales !",
  "Franchement, trop bien ! Sélectionné, c'est carré !",
  "Respect, t'as assuré ! Sélectionné !",
  "Ça passe crème, ça ! Sélectionné !"
];
const VERDICTS_NON_FOOT = [
  "Recalé ! Même mon chien fait des meilleures passes.",
  "Joli essai, {p}. Mais c'est hors-jeu. Recalé.",
  "Pas aujourd'hui, {p}. Peut-être au prochain mercato.",
  "Tu joues à quel poste ? Spectateur ? Recalé !",
  "C'est un grand oui… pour quelqu'un d'autre. Recalé, {p}.",
  "J'ai lancé une pièce. Elle a dit non. Recalé !",
  "Mon horoscope dit non aujourd'hui. Recalé, {p}.",
  "Je te prends… comme ramasseur de balles. Donc recalé.",
  "Remplaçant des remplaçants. Autrement dit : recalé.",
  "Ah, {p}… J'ai failli dire oui. Failli. Recalé.",
  "Sélectionné ! … T'as cru ? Recalé.",
  "J'ai demandé à la VAR. Elle m'a laissé en vu. Recalé !",
  "Recalé. Et ton message, je le garde en capture pour rigoler à la mi-temps.",
  "Pourquoi ? Parce que c'est moi le boss. Recalé !",
  "Il a pas les codes, lui. Recalé !",
  "Au vestiaire ! Tout de suite ! Recalé !",
  "J'ai failli avaler mon sifflet ! Recalé !",
  "Même le plot joue mieux que toi ! Recalé !",
  "Hors de mon terrain ! Recalé !",
  "C'est une blague ?! Il est où l'arbitre ? Recalé !",
  "Recalé ! Va t'échauffer… dans un autre stade !",
  "Arbitre ! Carton rouge pour cette candidature ! Recalé !",
  "J'ai vu des plots d'entraînement plus motivés que toi. Recalé !",
  "Recalé ! Et ramasse les ballons en partant !",
  "Je cherchais un champion, j'ai trouvé un supporter. Recalé !",
  // Nouvelles répliques plus jeunes
  "Sérieux ? C'est mort pour toi. Recalé !",
  "Ça sent la défaite, ton truc. Recalé !",
  "T'as zéro aura, désolé. Recalé !",
  "Nan, nan, nan ! Pas ce soir. Recalé !",
  "Même mon cône d'entraînement a plus de vibe. Recalé !",
  "T'as cru quoi, que c'était open bar ? Recalé !",
  "Ça fait pas rêver, ça. Recalé, on se refait !",
  "Tu peux retenter un autre soir, mais là, c'est non. Recalé !",
  "T'as raté ton entrée, et ça se voit. Recalé !",
  "Ça tape pas du tout. Recalé !",
  "J'ai vu mieux au city du quartier. Recalé !",
  "Lâche pas, mais là, c'est non. Recalé !",
  "Zéro pression, mais c'est recalé !",
  "Tu m'as perdu au début. Recalé !"
];
const VERDICTS_CRIS_FOOT = new Set([
  "Au vestiaire ! Tout de suite ! Recalé !",
  "J'ai failli avaler mon sifflet ! Recalé !",
  "Même le plot joue mieux que toi ! Recalé !",
  "Hors de mon terrain ! Recalé !",
  "C'est une blague ?! Il est où l'arbitre ? Recalé !",
  "Recalé ! Tu cours comment, toi ? En marche arrière ?",
  "Recalé ! Va t'échauffer… dans un autre stade !",
  "Arbitre ! Carton rouge pour cette candidature ! Recalé !",
  "J'ai vu des plots d'entraînement plus motivés que toi. Recalé !",
  "Recalé ! Et ramasse les ballons en partant !",
  "Même à la console, je te prends pas ! Recalé !"
]);
// Adéquation : une réplique dont le début reprend un mot de la personne (« Rapide ? », « Des lucarnes ? », « Plus vite que le bus ? »)
// ne se joue que si ce mot a vraiment été écrit. Sinon Dédé répondrait à côté (ex. « le bus » pour « plus vite que mon ombre »).
function citesOk(th, ligne, nr) {
  const t = typeof ligne === 'string' ? ligne : ligne && ligne.t;
  if (!t) return true;
  const debut = ' ' + norm(t.split(/[?!.,:;…]/)[0]) + ' ';
  return th.mots.split('|').filter(m => aMot(debut, m)).every(m => aMot(nr, m));
}
// PETIT PUBLIC : Dédé est plus généreux. Sans ça l'équipe ne se remplit jamais, et les gens (qui entrent et sortent vite) ne voient jamais un match.
// Le réglage « taux de sélection » reste la base ; elle monte vers 90 % quand il y a peu de spectateurs ou peu de gens qui écrivent. Même règle pour tous.
function tauxEffectif() {
  const base = Math.max(5, Math.min(95, Number(R.taux) || 50));
  const act = actifs(), vus = recuSpect ? NB_SPECT : null;
  let petit = act <= 3 ? 1 : act <= 8 ? 0.6 : act <= 15 ? 0.25 : 0;
  if (vus != null) petit = Math.max(petit, vus < 15 ? 1 : vus < 40 ? 0.7 : vus < 100 ? 0.35 : 0);
  return Math.min(92, base + Math.max(0, 90 - base) * petit) / 100;
}
function verdictModele(e) {
  const Q = window.REPLIQUES;
  const r = (t, v, crie) => ({ verdict: v, reponse: remplir(t, e.parle, e.pays), ton: crie ? 'crie' : '' });
  if (e.grossier) return r(tirer(Q.clash), 'refoule', true);
  // PAS DE PAYS, PAS DE MAILLOT : sans pays, jamais sélectionné. Dédé le dit (phrases « mets ton pays »), peu importe la raison.
  if (!e.pays) return r(tirer(Q.sansPays), 'refoule');
  // PAS DE RAISON, PAS DE MAILLOT : le pays seul ne suffit pas. Dédé demande pourquoi (jamais de sélection sans raison).
  if (!aUneRaison(e.raison)) {
    const L = (Q.sansRaison || []).filter(x => x.v === 'refoule'), V = avecVoix(L) || L, x = tirer(V);
    return r(x.t, 'refoule', !!x.crie);
  }
  // ÉGALITÉ STRICTE : mêmes règles pour tous les 203 pays, sans exception (ni pays, ni longueur, ni cadeau, ni premier passage).
  let admis;
  if (typeof e.forcerAdmis === 'boolean') admis = e.forcerAdmis;
  else if (DEMO && typeof prochainVerdictDemo === 'boolean') { admis = prochainVerdictDemo; prochainVerdictDemo = null; }
  else admis = Math.random() < tauxEffectif();
  // Répartie : Dédé répond à ce que la personne a écrit (foot, famille, bouffe, danse…). Mêmes règles pour tous, le thème ne change que la phrase.
  const nr = ' ' + norm(e.raison || '') + ' ';
  // Toutes les répliques des thèmes touchés (les plus récentes, plus jeunes, ne sont plus cachées par les anciennes), sans celles qui répondent à côté
  const pool = [];
  for (const th of (Q.themes || [])) if (aMot(nr, th.mots)) for (const l of (admis ? th.oui : th.non) || []) if (citesOk(th, l, nr)) pool.push(l);
  const lt = pool.length ? avecVoix(pool) : null;
  if (lt) { const tl = tirer(lt); return r(tl, admis ? 'admis' : 'refoule', VERDICTS_CRIS_FOOT.has(tl)); }
  if (admis) {
    const okVoix = avecVoix(VERDICTS_OUI_FOOT);
    const t = tirer(okVoix || VERDICTS_OUI_FOOT);
    return r(t, 'admis', /crie|Pourquoi je crie|ça m'énerve|le seum|Ça me saoule/.test(t));
  }
  const nonVoix = avecVoix(VERDICTS_NON_FOOT);
  const t = tirer(nonVoix || VERDICTS_NON_FOOT);
  return r(t, 'refoule', VERDICTS_CRIS_FOOT.has(t));
}
let iaPause = 0;
function verdictPour(e) {
  const secours = () => verdictModele(e);
  if (e.grossier || incomplet(e) || typeof e.forcerAdmis === 'boolean' || (DEMO && typeof prochainVerdictDemo === 'boolean') || !R.cle || !window.IA || Date.now() < iaPause) return Promise.resolve(secours());
  const demande = { pseudo: e.parle, pays: e.pays ? PAR_CODE[e.pays] : null, raison: e.raison, nom: R.nom };
  const ia = window.IA.juger(demande, R).then(x => {
    if (!x) return secours();
    return x;
  }).catch(err => {
    console.warn('IA :', window.IA.messageErreur(err));
    if (err && (err.status === 401 || err.status === 403 || err.status === 429)) iaPause = Date.now() + 60000;
    return secours();
  });
  return Promise.race([ia, attendre(6000).then(secours)]);
}

// ---------- Déroulement ----------
// ---------- Quiz drapeau ----------
// Quand le live est calme : un drapeau à deviner. Le premier qui écrit le bon pays gagne 10 points pour son équipe.
// Ça fait commenter les gens qui passent (et TikTok montre davantage un live où ça commente).
const QUIZ_PAYS = ['br', 'jp', 'ca', 'it', 'de', 'es', 'pt', 'ar', 'mx', 'us', 'gb', 'fr', 'be', 'nl', 'ch', 'se', 'no', 'dk', 'fi', 'gr', 'tr',
  'ma', 'dz', 'tn', 'eg', 'sn', 'ci', 'cm', 'ng', 'gh', 'za', 'ke', 'et', 'cd', 'ml', 'kr', 'cn', 'in', 'pk', 'sa', 'qa', 'lb', 'ps', 'ir', 'iq',
  'ru', 'ua', 'pl', 'hr', 'rs', 'al', 'co', 'uy', 'cl', 'pe', 've', 'jm', 'cu', 'ht', 'au', 'vn', 'th', 'ph', 'bd', 'np', 'kz', 'ga', 'bf', 'mr', 'km', 'cv', 'ao']
  .filter(c => PAR_CODE[c]);
let quiz = null, quizAffiche = false, dernierQuiz = Date.now(), quizFini = null;
// « Turquie », « c'est la Turquie », « 🇹🇷 » : une réponse au quiz (rien d'autre que le pays et des petits mots)
const MOTS_QUIZ = new Set('c est cest ca sa la le les l du de des au aux en un une je j pense crois dirais dis dit quiz drapeau facile trop ez mdr lol ptdr sur sure bien ouais oui ah hmm euh alors bah ben coach dede'.split(' '));
const ALIAS_LONGS = [...INDEX.keys()].filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
function estReponseQuiz(texte) {
  let n = ' ' + norm(texte) + ' ';
  for (const k of ALIAS_LONGS) if (n.includes(' ' + k + ' ')) n = n.split(' ' + k + ' ').join(' ');
  return n.split(' ').filter(m => m && !MOTS_QUIZ.has(m) && !variantes(m).some(x => INDEX.has(x))).length === 0;
}
let dernierNon = 0, dernierToastNon = 0;
function quizMauvaise(v, code) {
  const maintenant = Date.now();
  if (maintenant - dernierToastNon > 1500) { dernierToastNon = maintenant; toast(`${imgDrapeau(code, 48, 36)}<span>❌ <b>${esc(v.nom)}</b> : ${esc(PAR_CODE[code])} ? Non !</span>`, 'rouge'); }
  if (maintenant - dernierNon > 9000 && !annonces.length) {
    dernierNon = maintenant;
    annonces.push({ t: tirer(REPLIQUES.quizNon), expr: 'fache', qui: v });
  }
}
function quizTropTard(v) {
  if (Date.now() - dernierToastNon < 1500) return;
  dernierToastNon = Date.now();
  toast(`<span>⏱️ <b>${esc(v.nom)}</b> : trop tard, c'était déjà fini ! Prochain quiz bientôt</span>`, 'suivi');
}
// Le quiz rapporte des points à son équipe : seuls les joueurs déjà sélectionnés (un pays, un verdict) peuvent le gagner,
// et il n'est lancé que si au moins l'un d'eux est encore là (il a écrit dans les 10 dernières minutes)
const peutJouerQuiz = v => !!(v && v.pays && v.selectionne);
// La propriétaire du live (son propre compte) ne compte pas comme joueur présent ; un joueur parti depuis 4 min non plus
const estHote = v => !!R.pseudo && String(v.id).toLowerCase() === String(R.pseudo).replace(/^@/, '').trim().toLowerCase();
const joueursQuiz = () => {
  return joueursActifs().filter(peutJouerQuiz).length;
};
let dernierPasEquipe = 0;
function quizPasEquipe(v) {
  const maintenant = Date.now();
  if (maintenant - dernierToastNon > 1500) { dernierToastNon = maintenant; toast(`<span>✋ <b>${esc(v.nom)}</b> : bonne réponse, mais pas encore sélectionné !</span>`, 'rouge'); }
  if (maintenant - dernierPasEquipe < 12000 || annonces.length >= 2) return;
  dernierPasEquipe = maintenant;
  annonces.push({ t: tirer(REPLIQUES.quizPasEquipe), expr: 'fache', qui: v });
}
const QUIZ_RECENTS = [];
function lancerQuiz() {
  if (!joueursQuiz() || occupe() || !placePour('quiz')) return false;
  microUnique.annulerAccueil();
  const choix = QUIZ_PAYS.filter(c => !QUIZ_RECENTS.includes(c));
  const code = tirer(choix.length ? choix : QUIZ_PAYS);
  QUIZ_RECENTS.push(code); if (QUIZ_RECENTS.length > 25) QUIZ_RECENTS.shift();
  quiz = { code, t: Date.now() };
  dernierQuiz = Date.now();
  const page = $('page');
  $('tampon').className = '';
  page.classList.remove('est-vip', 'ouvert');
  $('passeport').classList.remove('vide');
  $('p-drapeau').style.visibility = 'visible';
  $('p-drapeau').src = drapeau(code);
  $('p-pays').textContent = '? ? ?';
  $('p-type').textContent = 'QUIZ DRAPEAU 🧠';
  $('p-nom').textContent = 'Quel est ce pays ?';
  $('p-raison').textContent = 'Le premier joueur sélectionné qui trouve gagne 10 points pour son pays. Écris juste le nom du pays 👇';
  quizAffiche = true;
  son('sifflet');
  annonces.push({ quiz, t: tirer(REPLIQUES.quizDebut), expr: 'content',
    micro: 'Quiz drapeau ! C\'est quel pays, ça ? Le premier joueur sélectionné qui trouve, c\'est dix points pour son équipe !' });
}
// Personne n'a trouvé au bout de 22 s : un indice (la première lettre)
function quizIndice() {
  quiz.indice = true;
  const nom = PAR_CODE[quiz.code], l = norm(nom)[0].toUpperCase();
  $('p-pays').textContent = l + ' …';
  $('p-raison').textContent = `Indice : ça commence par « ${l} ». Écris juste le nom du pays 👇`;
  annonces.push({ quiz, t: tirer(REPLIQUES.quizIndice), expr: 'fache', micro: `Allez, je t’aide : ça commence par un ${l} !` });
}
function finQuiz(apres) {
  setTimeout(() => { if (quizAffiche && !quiz) majPasseport(null); }, apres);
}
function quizGagne(v) {
  if (window.V2 && V2.ambiance) V2.ambiance('quiz');
  const code = quiz.code;
  quiz = null;
  quizFini = { code, t: Date.now() };
  dernierQuiz = Date.now();
  const nm = nomMicro(v);
  $('p-pays').textContent = PAR_CODE[code];
  $('p-type').textContent = 'QUIZ DRAPEAU · TROUVÉ !';
  $('p-nom').textContent = v.nom;
  $('p-raison').textContent = `+10 points pour ${PAR_CODE[v.pays]} !`;
  const t = $('tampon');
  t.className = ''; t.textContent = 'TROUVÉ'; void t.offsetWidth; t.className = 'admis frappe';
  son('tampon'); confettis(50);
  ajouterPoints(v.pays, 10, undefined, v, 'quiz'); sauverJour();
  annonces.push({ t: tirer(REPLIQUES.quizBravo), expr: 'joie', qui: v,
    micro: `Bien joué${nm ? ' ' + nm : ''} ! C'était : ${PAR_CODE[code]} ! Dix points pour ${PAR_CODE[v.pays]} !` });
  finQuiz(9000);
}
function quizRate() {
  const code = quiz.code;
  quiz = null;
  quizFini = { code, t: Date.now() };
  dernierQuiz = Date.now();
  $('p-pays').textContent = PAR_CODE[code];
  $('p-type').textContent = 'QUIZ DRAPEAU';
  $('p-nom').textContent = 'Personne ?';
  $('p-raison').textContent = `C'était ${PAR_CODE[code]} ! Prochain quiz dans un moment…`;
  annonces.push({ t: tirer(REPLIQUES.quizPersonne), expr: 'fache',
    micro: `Personne a trouvé, sérieux ? C'était : ${PAR_CODE[code]} !` });
  finQuiz(7000);
}
let reveilJoueur, dernierMerciDit = 0;
function pauseEntreTours(ms) {
  if (file.length) return Promise.resolve();
  return new Promise(res=>{
    const t=setTimeout(fin,ms);
    function fin(){ clearTimeout(t); reveilJoueur=null; res(); }
    reveilJoueur=fin;
  });
}
async function boucle() {
  let calme = 0;
  while (!arrete) {
    if (window.SELECTION?.pause) { if (accueilEnCours) microUnique.annulerAccueil(); await attendre(200); continue; }
    if (finLive!==2 && (verrouillee() || (manche.phase!=='attente' && Date.now()>=manche.fin))) { await attendre(100); continue; }
    annonces.purger();
    if (!file.length && window.V2 && V2.parole && V2.parole()) { await attendre(250); continue; } // Nina interviewe sur le terrain : on attend qu'elle ait fini de parler
    if (ALLO.actif) { await attendre(150); continue; }
    if (tirs || window.SPECTACLE?.evenementEnCours?.()) { await attendre(220); continue; }
    // Hors événement jouable en cours, une fiche passe avant tout le reste.
    actualiserTerrain();
    if (ALLO.en.length && Date.now() >= ALLO.t0 && finLive!==2) { await gagAllo(); continue; } // « Allô coach ! » : seulement entre deux fiches
    if (EQ.places.length >= EQ_TAILLE && !EQ.coup && finLive!==2) { await coupDEnvoi(); continue; } // l'équipe est complète : coup d'envoi, puis nouvelle équipe
    // Dernière équipe demandée : tirs au but avec ceux qui sont là (ou fin directe s'ils sont moins de deux), puis photo de la soirée
    if (finLive === 1 && window.V2 && V2.actif && !EQ.coup && !TF.actif) {
      const t = Date.now(), pret = t >= FINAL.limite || (t >= FINAL.depart && !file.length && !courant);
      if (pret && EQ.places.length >= 2) { await coupDEnvoi(true); continue; }
      if (pret) { cloturer(); continue; }
    }
    // Petit public : on n'attend pas onze personnes qui ne viendront pas. « Dernier appel », puis tirs au but avec ceux qui sont là.
    if (finLive!==2) {
      const pm = peuDeMonde();
      if (pm === 'depart') { await coupDEnvoi(true); continue; }
      if (pm === 'appel') { EQ.appel = true; const r = EQ_TAILLE - EQ.places.length; annonces.push({ cadeau: true, microSeul: `Dernier appel avant les tirs au but : il reste ${MOT_NB[r]} place${r > 1 ? 's' : ''} !`, expire: Date.now() + 20000 }); }
    }
    // Un merci (cadeau, nouvel abonné, likes) est dit entre deux fiches, même quand la file est pleine : au plus un toutes les 20 s, jamais devant une fiche déjà commencée
    const iMerci = file.length && finLive!==2 && Date.now() - dernierMerciDit > 20000 ? annonces.findIndex(a => a.cadeau && !(a.expire && Date.now() > a.expire)) : -1;
    if (iMerci >= 0) { annonces.unshift(annonces.splice(iMerci, 1)[0]); dernierMerciDit = Date.now(); }
    if (file.length && finLive!==2 && !annonces[0]?.demoForce && iMerci < 0) {
      calme=0;
      const e=file.shift();
      prechargerMicro(e);
      await traiter(e);
      continue;
    }
    if (annonces.length) {
      // La fiche passe toujours avant la file des annonces (sauf duo Nina & Dédé déclenché manuellement en démo/régie).
      const a = annonces.shift();
      const o = typeof a === 'string' ? { t: a } : a;
      if (o.quiz && o.quiz !== quiz) continue;
      if (o.expire && Date.now() > o.expire) continue; // un merci arrivé trop tard : le message à l'écran a suffi
      if (o.siJuge && !(o.qui && o.qui.juge && o.qui.juge.verdict === o.siJuge)) continue;
      if (o.faire) o.faire();
      if (o.microSeul) { await speakerineDit(o.microSeul,false,o); await pauseEntreTours(300); continue; } // Nina seule (un commentaire)
      if (o.sketch) { await jouerSketch(o.sketch, () => !valide(o) || (!o.demoForce && file.length) || o.arret?.()); await pauseEntreTours(300); continue; } // dialogue Dédé / Nina
      prechargerMicro();
      let opt = o;
      const ditMicro = !!o.micro && await direMicro(o.micro,false,null,null,null,o.cadeau ? 'merci' : 'annonce',{annonce:o});
      if (!valide(o) || (verrouillee() && finLive!==2)) continue;
      if (ditMicro) opt = Object.assign({}, o, { qui: null }); // le speaker a dit le nom : Dédé ne le répète pas
      if (file.length && !o.faire) continue;
      if (o.sifflet) await coupDeSifflet();
      if (!valide(o)) continue;
      expression(o.expr || 'content');
      if (o.crie) son('colere');
      if (o.special === 'choc') son('choc');
      if (o.special === 'malaise') son('malaise');
      if (o.special === 'joie') { son('fanfare'); confettis(90); }
      const tonA = o.ton || (o.crie ? 'crie' : (o.expr || 'content'));
      if (file.length && !o.faire) continue;
      if (!voixDedePrete()) bulle(o.t, o.crie || o.gros);
      await parler(o.t, false, tonA, null, opt);
      if (o.apres && valide(o)) await o.apres();
      await pauseEntreTours(500);
      continue;
    }
    if (finLive === 2) { await attendre(500); continue; } // live terminé : plus d'appels
    // Lancer de nouveaux événements uniquement après les candidatures en attente.
    // Les anciens mini-jeux à points par pays (tirs 1-2-3, quiz) sont coupés en jeu par équipes : seule la finale de la soirée tire au but (window.ANCIENS_EVENEMENTS = true les remet)
    const anciens = !(window.V2 && V2.actif) || window.ANCIENS_EVENEMENTS === true;
    if (anciens && !quiz && finLive === 0 && Date.now() - dernierTirs > 150000 && actifs() > 0 && placePour('tirs')) { await lancerTirs(); calme = 0; continue; }
    // Conférence de presse / VAR de la honte : seulement quand personne n'attend Dédé, et loin des tirs au but
    if (!quiz && finLive === 0 && !file.length && !annonces.length && window.SPECTACLE && window.SPECTACLE.planifier) {
      const sc = window.SPECTACLE.planifier(actifs(), Date.now() - dernierTirs);
      if (sc) { microUnique.annulerAccueil(); await sc(); calme = 0; continue; }
    }
    if (!file.length) {
      calme++;
      if (calme === 1 && !quizAffiche) majPasseport(null);
      if (quiz && Date.now() - quiz.t > 45000) quizRate();
      else if (quiz && !quiz.indice && Date.now() - quiz.t > 22000 && !annonces.length) quizIndice();
      else if (quiz && !annonces.length && (!quiz.vanne && Date.now() - quiz.t > 10000 || quiz.indice && quiz.vanne === 1 && Date.now() - quiz.t > 33000)) {
        quiz.vanne = (quiz.vanne || 0) + 1; // une vanne pendant qu'ils cherchent, une autre après l'indice
        await jouerSketch(tirer(REPLIQUES.quizPendant), () => !quiz || file.length > 0 || annonces.length > 0);
        continue;
      }
      else if (anciens && !quiz && calme >= 15 && finLive === 0 && Date.now() - dernierQuiz > 50000 && Date.now() - dernierTirs > 40000 && joueursQuiz() > 0 && placePour('quiz')) { lancerQuiz(); continue; }
      // Même pendant un accueil, les échéances des événements restent prioritaires.
      if (!accueilEnCours) accueillirSiLibre();
      // l'animateur (animateur.js) regarde toutes les 3 s s'il est temps de parler ; sans lui, l'ancien rythme : toutes les 10 s
      if (!quiz && !accueilEnCours && (window.ANIMATEUR && window.ANIMATEUR.actif ? calme % 3 === 2 : calme % 10 === 5)) await momentCalme();
      await pauseEntreTours(1000);
    }
  }
}
// ---------- Mots magiques : n'importe qui écrit le mot, Dédé réagit tout de suite ----------
let dernierMagie = 0, fessesT = 0, magieT = 0;
const dernierParMagie = {};
function motMagique(texte) {
  const n = ' ' + norm(texte) + ' ';
  for (const [id, M] of Object.entries(REPLIQUES.magie || {})) if (aMot(n, M.mots)) return id;
  return null;
}
function fesses(ms, chant) {
  if (Date.now() - fessesT < 5000) return attendre(0);
  fessesT = Date.now();
  const c = $('coach');
  c.classList.remove('fesses'); void c.getBoundingClientRect(); c.classList.add('fesses');
  son('doudou'); expression('content');
  if (chant) chantDoudou();
  setTimeout(() => c.classList.remove('fesses'), ms || 2600);
  return attendre(ms || 2600);
}
// Dédé chante « Allô doudou ! » lui-même, deux fois, calé sur le temps fort de la petite musique (pas la chanson originale)
function chantDoudou() {
  if (!PACK || !AC || !R.voix || !sonActif) return;
  const c = chargerClip('mg_chant');
  const jouer = b => {
    if (!b) return;
    try {
      const t0 = AC.currentTime + 0.03;
      [0, 1.6].forEach(d => { const s = AC.createBufferSource(); s.buffer = b; s.connect(dest('voix')); s.start(t0 + d); });
      const co = $('coach'); co.classList.add('parle'); setTimeout(() => co.classList.remove('parle'), 3000);
    } catch (e) { /* pas grave : il danse sans chanter */ }
  };
  if (c && c.buf) jouer(c.buf); else if (c) c.pret.then(jouer);
}
// Une dinguerie au hasard pour chaque cadeau (la rose : il se dandine)
let dingT = 0;
function dinguerie(g) {
  if (Date.now() - dingT < 4000) return;
  dingT = Date.now();
  if (g && g.fr === 'une rose') { fesses(); return; }
  auHasardBrut([
    () => fesses(),
    () => danser(),
    () => { grandEcran(g ? g.emoji : '🎁', 'DINGUERIE !', 'or', 2200); confettis(50); },
    () => { ola(); confettis(30); },
    () => { grandEcran('🔥', "C'EST CHAUD !", 'rouge', 2200); son('choc'); }
  ])();
}
function grandEcran(icone, texte, classe, ms) {
  const m = $('magie');
  $('mg-icone').textContent = icone; $('mg-texte').textContent = texte;
  m.className = classe || ''; void m.offsetWidth; m.classList.add('on');
  clearTimeout(magieT); magieT = setTimeout(() => m.classList.remove('on'), ms || 2600);
}
function lancerMagie(id, v) {
  const M = REPLIQUES.magie[id], maintenant = Date.now();
  if (maintenant - dernierMagie < 5000 || maintenant - (dernierParMagie[id] || 0) < 12000 || maintenant - (v.magie || 0) < 8000 || annonces.length >= 3) return false;
  dernierMagie = maintenant; dernierParMagie[id] = maintenant; v.magie = maintenant;
  toast(`<span>✨ <b>${esc(v.nom)}</b> : ${esc(M.titre)}</span>`);
  const c = $('coach');
  if (id === 'doudou') { porter('📱', 'oreille'); son('telephone'); if (PACK && AC) chargerClip('mg_chant'); }
  if (id === 'penalty') { const b = document.createElement('div'); b.className = 'ballon-tir'; b.textContent = '⚽'; $('scene').appendChild(b); setTimeout(() => b.remove(), 1300); son('tir'); }
  if (id === 'carton') { grandEcran('🟥', 'CARTON ROUGE', 'rouge'); son('sifflet'); }
  if (id === 'var') { grandEcran('📺', 'VAR EN COURS…', 'var', 3800); son('roulement'); }
  if (id === 'ola') ola();
  if (id === 'danse') danser();
  if (id === 'sifflet') son('sifflet');
  if (id === 'but') { grandEcran('⚽', 'BUUUT !', 'or'); son('fanfare'); confettis(80); }
  if (id === 'josiane' || id === 'foot') { c.classList.add('hop'); setTimeout(() => c.classList.remove('hop'), 600); }
  const a = [];
  if (M.d) a.push({ t: tirer(M.d), expr: M.crie ? 'crie' : 'content', crie: !!M.crie, expire: maintenant + 20000, apres: id === 'doudou' ? () => fesses(3200, true) : null });
  if (M.m) a.push({ microSeul: tirer(M.m), expire: maintenant + 25000 });
  annonces.unshift(...a);
  return true;
}
// ---------- Tirs au but : tout le monde tire en même temps (gauche, milieu, droite), Dédé plonge ----------
let tirs = null, dernierTirs = Date.now() - 90000;
const actifs = () => joueursActifs().length;
const occupe = () => !!(verrouillee() || quiz || tirs || courant || finLive !== 0 || EQ.coup || TF.actif || window.SPECTACLE?.evenementEnCours?.());
// Le décompte et la remise de la coupe ont leur propre espace. On diffère
// seulement le DÉPART d'une animation, sans déplacer un point ni écourter un tir.
function placePour(type) {
  const ms = {tirs:40000, quiz:58000, var:70000, conference:85000}[type];
  return manche.phase==='jeu' && !window.V2?.cerem?.enCours && manche.fin-Date.now() > ms;
}
function choixTir(texte) {
  const ch = String(texte).trim().match(/^([123])(\uFE0F?\u20E3)?$/);
  if (ch) return ['gauche', 'milieu', 'droite'][ch[1] - 1];
  const n = ' ' + norm(texte) + ' ';
  return aMot(n, 'gauche|a gauche|left') ? 'gauche' : aMot(n, 'droite|a droite|right') ? 'droite' : aMot(n, 'milieu|centre|au milieu|center') ? 'milieu' : null;
}
function noterTir(v, c) {
  if (tirs.annule || tirs.choix.has(v.id)) return;
  tirs.choix.set(v.id, { v, c });
  // Son nom et son drapeau s'affichent sous le numéro qu'il a choisi
  const z = $('cages').querySelectorAll('.z')[{ gauche: 0, milieu: 1, droite: 2 }[c]];
  if (z) z.querySelector('.tireurs').insertAdjacentHTML('beforeend', `<span class="tir">${v.pays ? imgDrapeau(v.pays, 26, 20) : '⚽'} ${esc(String(v.nom || '').slice(0, 10))}</span>`);
}
async function lancerTirs() {
  if (occupe() || !actifs() || !placePour('tirs')) return false;
  microUnique.annulerAccueil();
  if (window.V2 && V2.ambiance) V2.ambiance('tirs');
  tirs = { choix: new Map(), t: Date.now() };
  dernierTirs = Date.now();
  const cg = $('cages'); cg.className = 'on';
  cg.querySelectorAll('.tireurs,.zr').forEach(x => { x.textContent = ''; });
  cg.querySelectorAll('.z').forEach(z => z.classList.remove('arret', 'but'));
  // Le compte à rebours et le nombre de tirs tournent dès l'apparition des cages
  const majCg = setInterval(() => { if (!tirs) return; $('cg-chrono').textContent = Math.max(0, Math.ceil((tirs.t + 20000 - Date.now()) / 1000)) + ' s'; $('cg-n').textContent = tirs.choix.size ? tirs.choix.size + ' tir' + (tirs.choix.size > 1 ? 's' : '') : ''; }, 300);
  son('sifflet');
  await speakerineDit('Tirs au but ! Écris 1, 2 ou 3 pour choisir où tu tires !', true);
  if (!tirs.annule && Date.now()-tirs.t<15000) await dedeDit(tirer(REPLIQUES.tirs.debut), 'crie', false);
  while (!tirs.annule && Date.now() < tirs.t + 20000) await attendre(300);
  clearInterval(majCg);
  if (tirs.annule) { tirs=null; return false; }
  const cote = auHasardBrut(['gauche', 'milieu', 'droite']);
  const num = { gauche: 1, milieu: 2, droite: 3 }[cote];
  cg.className = 'on plonge-' + num; $('cg-chrono').textContent = '🧤';
  // Là où Dédé plonge : arrêté. Ailleurs : but !
  cg.querySelectorAll('.z').forEach((z, i) => {
    const n = z.querySelectorAll('.tir').length;
    if (i === num - 1) { z.classList.add('arret'); z.querySelector('.zr').textContent = n ? '🧤 ARRÊTÉ' : '🧤'; }
    else if (n) { z.classList.add('but'); z.querySelector('.zr').textContent = '⚽ BUT ! +10'; }
  });
  setTimeout(() => { cg.className = ''; }, 6500);
  const tous = [...tirs.choix.values()], buts = tous.filter(x => x.c !== cote);
  tirs = null;
  const parPays = {};
  for (const { v } of buts) if (v.pays) { ajouterPoints(v.pays, 10, undefined, v, 'tir'); parPays[v.pays] = (parPays[v.pays] || 0) + 1; }
  sauverJour();
  const c = $('coach'); c.classList.add('hop'); setTimeout(() => c.classList.remove('hop'), 600);
  const meilleur = Object.entries(parPays).sort((a, b) => b[1] - a[1])[0];
  const pl = (n, m) => n + ' ' + m + (n > 1 ? 's' : '');
  annonce(buts.length ? 'vert' : '', meilleur ? meilleur[0] : null, `DÉDÉ PLONGE SUR LE ${num}`,
    tous.length ? `${pl(buts.length, 'but')} sur ${pl(tous.length, 'tir')}` + (meilleur ? ` · ${PAR_CODE[meilleur[0]]} +${meilleur[1] * 10}` : '') : 'Personne n\'a tiré !', 5000);
  if (buts.length) confettis(50);
  await speakerineDit(`Dédé plonge sur le ${num} ! ` + (!tous.length ? 'Personne n\'a tiré !' : buts.length ? pl(buts.length, 'but') + ' !' + (meilleur ? ` ${PAR_CODE[meilleur[0]]} marque le plus !` : '') : 'Il arrête tout !'));
  if (tous.length) { const rate = buts.length * 2 >= tous.length; await dedeDit(tirer(rate ? REPLIQUES.tirs.rate : REPLIQUES.tirs.arret), rate ? 'crie' : 'content', rate); }
  if (buts.some(x => !x.v.pays)) toast('<span>⚽ Écris ton pays pour que tes buts comptent pour ton équipe !</span>');
}
// ---------- Quand c'est calme : Dédé parle tout seul, clashe ceux qui regardent sans écrire, se dispute avec la speakerine ----------
let dernierPassants = 0;
const plusRien = () => file.length > 0 || annonces.length > 0 || !!quiz;
async function dedeDit(t, ton, sifflet) {
  const crie = ton === 'crie';
  if (crie) { if (sifflet) await coupDeSifflet(); son('colere'); }
  expression(crie ? 'crie' : ton === 'content' ? 'content' : ton === 'fache' ? 'fache' : '');
  if (!voixDedePrete()) bulle(t, crie);
  return parler(t, false, ton);
}
// Terrain et studio attendent tous les deux le début audible.
function ninaVoix(texte, debut) { return direMicro(texte,false,null,null,debut); }
const ninaPrepare = t => { if (speakerActif()) SPEAKER.preparer(t).catch(() => {}); };
async function speakerineDit(t, gong, annonce) {
  // Un merci (cadeau, abonné, likes) a le droit de parler entre deux fiches même quand la file est pleine
  if (speakerActif()) return direMicro(t,gong,null,null,null,annonce && annonce.cadeau ? 'merci' : 'annonce',{annonce});
  if (R.voix && R.speaker !== false && sonActif) return false;
  const m = $('micro');
  m.querySelector('span').textContent = t; m.classList.add('on');
  await pauseEntreTours(1300 + t.length * 45);
  m.classList.remove('on');
}
const nbPersonnes = n => n === 1 ? 'une personne' : n + ' personnes';
async function jouerSketch(sk, arreter = plusRien) {
  let premierCri = true;
  if (!sk?.length || arrete) return false;
  try {
    for (let i=0; i<sk.length; i++) {
      if (arrete || (i && (arreter() || window.SELECTION?.pause))) return false;
      const etape = sk[i], fin = i+1 === sk.length;
      const prochaine = sk.slice(i+1).find(x => x.m);
      if (prochaine && !etape.m) ninaPrepare(prochaine.m.replace('{n}',nbPersonnes(NB_SPECT)));
      window.V2?.replique?.(etape, fin);
      if (etape.m) {
        const lu = await speakerineDit(etape.m.replace('{n}', nbPersonnes(NB_SPECT)), i===0 && !sk.discret);
        if (lu === false && speakerActif()) return false;
      } else {
        const cri = etape.ton === 'crie';
        await dedeDit(etape.d, etape.ton || 'fache', cri && premierCri);
        if (cri) premierCri = false;
      }
      if (!fin && !arrete && !arreter()) await attendre(etape.temps ?? (i+2===sk.length ? 300 : 180));
    }
    return !arrete;
  } finally { window.V2?.replique?.(null); }
}
// Les sketchs dont toutes les répliques de Dédé ont sa voix passent d'abord
function sketchsDisponibles() {
  const l = REPLIQUES.sketchs || [];
  const ok = l.filter(sk => sk.every(e => !e.d || avecVoix([e.d])));
  return ok.length ? ok : l;
}
async function momentCalme() {
  // Le rythme du spectacle à vide est réglé par l'animateur (animateur.js) ; false = on laisse faire l'ancien comportement
  if (window.ANIMATEUR && window.ANIMATEUR.calme && await window.ANIMATEUR.calme() !== false) return;
  const r = Math.random(), maintenant = Date.now();
  // Des gens regardent, personne n'écrit : la speakerine compte, Dédé clashe
  if (NB_SPECT > 0 && maintenant - dernierCommentaire > 40000 && maintenant - dernierPassants > 75000 && REPLIQUES.passants) {
    dernierPassants = maintenant;
    if (Math.random() < 0.6) await speakerineDit(tirer(REPLIQUES.passantsMicro).replace('{n}', nbPersonnes(NB_SPECT)), true);
    if (!plusRien()) await dedeDit(tirer(REPLIQUES.passants), Math.random() < 0.6 ? 'crie' : 'fache', true);
    return;
  }
  if (r < 0.45 && REPLIQUES.sketchs) return jouerSketch(tirer(sketchsDisponibles()));
  const coleres = avecVoix(REPLIQUES.coleres);
  if (r < 0.65 && coleres) return dedeDit(tirer(coleres), 'crie', true);
  if (r < 0.85 && REPLIQUES.solo) return dedeDit(tirer(REPLIQUES.solo), 'content');
  const t = tirer(REPLIQUES.attente);
  if (Math.random() < 0.4) await coupDeSifflet();
  return dedeDit(t);
}
const lecture = e => e.parle + ' : ' + e.raison;
const tonVerdict = x => x.ton === 'crie' ? 'crie' : x.verdict === 'admis' ? 'content' : 'fache';
function tempoActif(e) {
  if (rythmeMode !== 'auto') return rythmeMode;
  if (file.length >= 3) return 'court';
  if (file.length === 0 && ((e && e.n) || 0) % 3 === 0) return 'long';
  return 'moyen';
}
const hachage = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// SIGNE PARTICULIER : tiré de ce que la personne a écrit (son sujet : vitesse, gardien, famille, pays…), jamais au hasard pur.
// Si rien ne correspond, on cite ses propres mots ; si elle n'a rien dit, la fiche le dit. Plusieurs tournures par sujet, et on évite de répéter les dernières.
const STARS = { messi: 'Messi', ronaldo: 'Ronaldo', cristiano: 'Ronaldo', mbappe: 'Mbappé', zidane: 'Zidane', neymar: 'Neymar', benzema: 'Benzema', pele: 'Pelé', maradona: 'Maradona', ronaldinho: 'Ronaldinho', haaland: 'Haaland', salah: 'Salah', griezmann: 'Griezmann', yamal: 'Yamal', modric: 'Modrić', hakimi: 'Hakimi', mahrez: 'Mahrez', drogba: 'Drogba' };
const SIGNES_SUJETS = [
  [/(?:^| )(gardien|goal|cage|arret|gant)/, ['Garde la cage… et le frigo', 'Gants de gardien même pour la vaisselle', 'Arrête tout, sauf de parler', 'Plonge dans le canapé comme dans la cage']],
  [/(?:^| )(dede|coach|selectionneur|entraineur)/, ['Appelle déjà Dédé « mon coach »', 'Flatte le coach avant le coup d\'envoi', 'Connaît Dédé mieux que Dédé', 'Parle au coach comme à un ami d\'enfance']],
  [/(?:^| )(rapid|vite|vitesse|sprint|cour|endurance|souffle)/, ['Court plus vite que son ombre', 'Sprinte même pour attraper le bus', 'Rapide… surtout pour écrire au chat', 'Ne s\'essouffle jamais, il le jure']],
  [/(?:^| )(dribbl|technique|passeur|passe |controle|jongl|geste|pied gauche|pied droit)/, ['Dribble les meubles du salon', 'Jongle avec tout ce qui roule', 'Des passes précises, enfin presque', 'Un pied gauche qui parle tout seul']],
  [/(?:^| )(but|buts|buteur|marqu|attaqu|frappe|tir|finition|pichen)/, ['Voit le but même les yeux fermés', 'Marque… surtout dans sa tête', 'Frappe fort, vise parfois bien', 'Un vrai tueur devant la porte du frigo']],
  [/(?:^| )(defens|tacl|mur|solide|costaud|muscl|dur )/, ['Solide comme un poteau', 'Ne passe pas : lui non plus', 'Tacle même les ombres', 'Un mur… avec des chaussettes']],
  [/(?:^| )(famille|maman|mere|papa|pere|frere|soeur|cousin|mamie|papy|grand mere|grand pere|parents)/, ['Toute la famille est derrière lui', 'Un clan de supporters à la maison', 'Sa famille a déjà réservé les places', 'Maillot de famille, cuisine de famille']],
  [/(?:^| )(equipe|groupe|ami|pote|copain|ensemble|collectif|solidaire|team|bande)/, ['Joue collectif, même seul au babyfoot', 'Amène toute sa bande dans l\'équipe', 'Un esprit d\'équipe de vestiaire', 'Partage tout, sauf le ballon']],
  [/(?:^| )(fier|fierte|drapeau|representer|nation|patrie|couleur|hymne|pays natal|mon pays|mes racines|racine)/, ['Dort avec le drapeau sur le dos', 'Chante l\'hymne sous la douche', 'Porte son pays dans le cœur', 'Un drapeau dans chaque poche']],
  [/(?:^| )(gagn|victoire|champion|coupe|titre|trophee|meilleur|plus fort|numero un|numero 1|invincible)/, ['Dort avec un trophée en carton', 'Se voit déjà soulever la coupe', 'Champion… dans sa tête', 'N\'a jamais perdu : il n\'a jamais joué']],
  [/(?:^| )(ambiance|drole|rire|humour|fete|danse|chant|blague|joie|sourire|bonne humeur)/, ['Met l\'ambiance même dans un vestiaire vide', 'Danse plus vite qu\'il ne court', 'Fait rire tout le banc de touche', 'Un sourire qui marque avant lui']],
  [/(?:^| )(basket|rugby|tennis|handball|hand |boxe|natation|velo|judo|karate|volley|golf|danseur|danseuse)/, ['Vient d\'un autre sport, mais il apprend', 'Sportif complet, foot en option', 'Sait tout faire, sauf rester assis']],
  [/(?:^| )(passion|passionne|fan|supporter|adore|aime|amour|vie|reve|fou|folle|foot|football|ballon|stade)/, ['Né avec un ballon dans les bras', 'Respire football, mange football', 'Le foot, c\'est sa première langue', 'Un ballon pour doudou, depuis toujours']],
  [/(?:^| )(merite|chance|prends|prenez|choisi|svp|stp|pitie|besoin|envie|veux|voudrais|supplie|s il vous plait)/, ['Supplie… avec politesse', 'Y croit plus que Dédé lui-même', 'Une envie à soulever des montagnes', 'Demande gentiment, c\'est déjà bien']]
];
const SIGNES_CITATION = [t => `Jure que : « ${t} »`, t => `Sa devise : « ${t} »`, t => `Son argument : « ${t} »`, t => `Dit tout haut : « ${t} »`];
const SIGNES_MUET = ['Mystérieux : il n\'a rien dit', 'Un silence de légende', 'Très discret… trop discret', 'Pas un mot, pas un maillot'];
const SIGNES_SANS_PAYS = ['Cherche encore son pays', 'Pays inconnu, maillot inconnu', 'Son pays ? Mystère et ballon rond'];
const SIGNES_VUS = [];
function extraitSigne(t) {
  const s = String(t || '').replace(/https?:\S+|[@#]\S+|[\u{1F1E6}-\u{1F1FF}]/gu, ' ').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (s.length <= 26) return s;
  const c = s.slice(0, 26), i = c.lastIndexOf(' ');
  return (i > 12 ? c.slice(0, i) : c).replace(/[,;:.\s]+$/, '') + '…';
}
function signePourEntree(e) {
  if (!e) return '';
  if (e.signe) return e.signe;
  const h = hachage(e.id), n = ' ' + norm(e.raison || '') + ' ';
  const choisir = (liste, grain = 0) => {
    for (let k = 0; k < liste.length; k++) { const s = liste[(h + grain + k) % liste.length]; if (!SIGNES_VUS.includes(s)) return s; }
    return null;
  };
  let s = null;
  const brut = norm(e.raison || '');
  const star = Object.keys(STARS).find(k => new RegExp('(?:^| )' + k).test(brut));
  if (star) s = choisir([`Se prend pour ${STARS[star]} dans sa cuisine`, `Dribble comme ${STARS[star]}… dans sa tête`, `Dit qu'il fait mieux que ${STARS[star]}`, `${STARS[star]} ? Il lui donne des conseils`]);
  if (!s && !e.pays) s = choisir(SIGNES_SANS_PAYS);
  if (!s && !brut.trim()) s = choisir(SIGNES_MUET);
  if (!s) for (const [re, vars] of SIGNES_SUJETS) { if (re.test(n.trim() ? n : '')) { s = choisir(vars); if (s) break; } }
  const cit = extraitSigne(e.raison);
  if (!s && cit.length >= 4) s = choisir(SIGNES_CITATION.map(f => f(cit)));
  if (!s) s = choisir(SIGNES_MUET) || SIGNES_MUET[h % SIGNES_MUET.length];
  SIGNES_VUS.push(s); if (SIGNES_VUS.length > 10) SIGNES_VUS.shift();
  e.signe = s;
  return s;
}

function avatarSVG(id) {
  const h = hachage(id), peau = ['#f1c9a5', '#d9a273', '#b97a4e', '#8a5a3b', '#f5d5b8'][h % 5], cheveux = ['#2a1a12', '#5a3418', '#111', '#c9892b', '#7a2e1d'][(h >> 3) % 5];
  const maillot = ['#d62839', '#1f7a4d', '#2563eb', '#f59e0b', '#7c3aed', '#0ea5a4'][(h >> 6) % 6], style = (h >> 9) % 3, num = 1 + (h >> 11) % 19;
  const coiffure = style === 0 ? `<path d="M24 32c0-14 7-20 16-20s16 6 16 20c-4-6-9-8-16-8s-12 2-16 8z" fill="${cheveux}"/>`
    : style === 1 ? `<circle cx="40" cy="14" r="9" fill="${cheveux}"/><path d="M24 32c0-14 7-18 16-18s16 4 16 18c-5-5-10-6-16-6s-11 1-16 6z" fill="${cheveux}"/>`
    : `<path d="M23 34c-2-18 7-24 17-24s19 6 17 24c-3-9-7-12-17-12s-14 3-17 12z" fill="${cheveux}"/><rect x="22" y="28" width="6" height="14" rx="3" fill="${cheveux}"/><rect x="52" y="28" width="6" height="14" rx="3" fill="${cheveux}"/>`;
  return `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#2b4a63"/><path d="M6 80c2-16 14-22 34-22s32 6 34 22z" fill="${maillot}"/><text x="40" y="76" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="Arial">${num}</text><rect x="34" y="46" width="12" height="12" fill="${peau}"/><circle cx="40" cy="35" r="16" fill="${peau}"/>${coiffure}<circle cx="34" cy="36" r="2" fill="#222"/><circle cx="46" cy="36" r="2" fill="#222"/><path d="M34 43q6 5 12 0" stroke="#7a3b2a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
function majAvatar(e) {
  const av = $('d2-avatar'); if (!av) return;
  const cle = e ? e.id + '|' + (e.photo || '') : '';
  if (av.dataset.qui === cle) return; av.dataset.qui = cle;
  av.innerHTML = '';
  if (e && e.photo) {
    const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.decoding = 'async';
    im.onerror = () => { if (av.dataset.qui === cle) av.innerHTML = avatarSVG(e.id); };
    im.src = e.photo; av.appendChild(im);
  } else av.innerHTML = avatarSVG(e ? e.id : 'x');
}
function tamponVerdict(admis) {
  const st = $('d2-stamp'); if (!st) return;
  st.className = ''; void st.offsetWidth;
  st.textContent = admis ? 'SÉLECTIONNÉ' : 'RECALÉ';
  st.className = (admis ? 'oui' : 'non') + ' on';
}
function majD2Card(e, phase, admis, prime) {
  const card = $('d2-card'); if (!card) return;
  if (phase !== 'verdict') { const st = $('d2-stamp'); if (st) st.className = ''; }
  const kicker = $('d2-card-kicker'), tempoEl = $('d2-card-tempo');
  const flag = $('d2-flag'), empty = $('d2-flag-empty');
  const pseudo = $('d2-pseudo'), note = $('d2-note');
  const idle = $('d2-v-idle'), badge = $('d2-v-badge');
  card.classList.remove('etat-attente', 'etat-examen', 'etat-oui', 'etat-non');
  majAvatar(e);
  const signe = $('d2-signe'); if (signe) { if (e) { signe.innerHTML = '<b>SIGNE PARTICULIER</b>' + esc(signePourEntree(e)); signe.hidden = false; } else signe.hidden = true; }
  if (!e) {
    card.classList.add('etat-attente');
    kicker.textContent = finLive === 2 ? 'VESTIAIRE FERMÉ' : 'CANDIDAT À LA SÉLECTION';
    tempoEl.textContent = libelleRythme(rythmeMode).toUpperCase();
    tempoEl.className = 'tempo-pill' + (rythmeMode === 'court' ? ' court' : rythmeMode === 'long' ? ' long' : '');
    flag.hidden = true; empty.hidden = false;
    pseudo.textContent = finLive === 2 ? 'Merci à tous !' : 'Ton pays + pourquoi Dédé te choisit';
    note.textContent = finLive === 2 ? 'À bientôt pour le prochain match' : 'Même règle pour tous · Participation gratuite';
    idle.hidden = false; badge.hidden = true; badge.className = '';
    return;
  }
  const t = e.tempo || tempoActif(e);
  tempoEl.textContent = (rythmeMode === 'auto' ? 'AUTO · ' : '') + libelleRythme(t).toUpperCase();
  tempoEl.className = 'tempo-pill' + (t === 'court' ? ' court' : t === 'long' ? ' long' : '');
  if (e.pays) { flag.src = drapeau(e.pays); flag.hidden = false; empty.hidden = true; }
  else { flag.hidden = true; empty.hidden = false; }
  pseudo.textContent = e.nom;
  const paysNom = e.pays ? PAR_CODE[e.pays] : '';
  if (phase === 'examen') {
    card.classList.add('etat-examen');
    kicker.textContent = `FICHE N° ${String(e.n).padStart(4, '0')} · ${paysNom || 'PAYS ?'}`;
    note.textContent = e.grossier ? 'Message censuré par l\'arbitre' : e.raison ? '« ' + e.raison.slice(0, 74) + ' »' : 'Dédé hésite…';
    idle.hidden = true; badge.hidden = false; badge.className = 'examen';
    badge.textContent = '⏳ DÉDÉ EXAMINE…';
  } else {
    card.classList.add(admis ? 'etat-oui' : 'etat-non');
    kicker.textContent = `VERDICT · ${paysNom || 'PAYS ?'}`;
    // La fiche garde le commentaire validé : c'est lui que le coach vient de juger.
    note.textContent = (e.raison && !e.grossier) ? '« ' + e.raison.slice(0, 74) + ' »'
      : admis
      ? (prime ? `+${prime} pts bonus pour ${paysNom}` : 'Bienvenue dans l\'équipe !')
      : !paysNom ? 'Pas de pays, pas de maillot · écris ton pays'
      : !aUneRaison(e.raison) ? 'Pas de raison, pas de maillot · dis pourquoi Dédé te choisit'
      : 'Pas cette fois · retente ta chance !';
    tamponVerdict(admis);
    idle.hidden = true; badge.hidden = false;
    badge.className = admis ? 'oui' : 'non';
    badge.textContent = admis ? '✓ SÉLECTIONNÉ' : '✕ RECALÉ';
  }
}
// ---------- File visible : ceux qui attendent, avec leur nom, devant le tunnel ----------
const QP = new Map(); // n -> élément
const PLACES_FILE = [[262, 112, 1.06], [190, 100, .9], [122, 90, .82], [56, 82, .75]]; // la 1re place est celle de la personne qui passe devant Dédé
function figureSVG(id) {
  const h = hachage(id), peau = ['#f1c9a5', '#d9a273', '#b97a4e', '#8a5a3b', '#f5d5b8'][h % 5], cheveux = ['#2a1a12', '#5a3418', '#111', '#c9892b', '#7a2e1d'][(h >> 3) % 5];
  const maillot = ['#d62839', '#1f7a4d', '#2563eb', '#f59e0b', '#7c3aed', '#0ea5a4'][(h >> 6) % 6], short = ['#16213a', '#fff', '#111'][(h >> 9) % 3], num = 1 + (h >> 11) % 19, style = (h >> 14) % 3;
  const coiffure = style === 0 ? `<path d="M37 34c0-12 7-19 18-19s18 7 18 19c-4-5-10-7-18-7s-14 2-18 7z" fill="${cheveux}"/>`
    : style === 1 ? `<circle cx="55" cy="14" r="8" fill="${cheveux}"/><path d="M37 34c0-12 7-17 18-17s18 5 18 17c-5-4-11-5-18-5s-13 1-18 5z" fill="${cheveux}"/>`
    : `<path d="M36 36c-2-17 7-23 19-23s21 6 19 23c-3-8-8-11-19-11s-16 3-19 11z" fill="${cheveux}"/>`;
  return `<svg viewBox="0 0 110 170"><ellipse cx="55" cy="164" rx="30" ry="5" fill="#000" opacity=".35"/>
<rect x="38" y="112" width="13" height="46" rx="6" fill="${peau}"/><rect x="59" y="112" width="13" height="46" rx="6" fill="${peau}"/>
<rect x="34" y="152" width="19" height="9" rx="4" fill="#fff"/><rect x="57" y="152" width="19" height="9" rx="4" fill="#fff"/>
<rect x="33" y="96" width="44" height="26" rx="8" fill="${short}"/>
<rect x="30" y="52" width="50" height="52" rx="14" fill="${maillot}"/><text x="55" y="88" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="Arial">${num}</text>
<rect x="16" y="56" width="14" height="40" rx="7" fill="${peau}" transform="rotate(8 23 56)"/><rect x="80" y="56" width="14" height="40" rx="7" fill="${peau}" transform="rotate(-8 87 56)"/>
<rect x="49" y="44" width="12" height="12" fill="${peau}"/><circle cx="55" cy="34" r="19" fill="${peau}"/>${coiffure}
<circle cx="48" cy="36" r="2.4" fill="#222"/><circle cx="62" cy="36" r="2.4" fill="#222"/><path d="M48 44q7 6 14 0" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
}
// Verdict : la personne qui était devant Dédé entre dans le tunnel (sélectionnée) ou repart chez elle (recalée). On le voit.
function passageVerdict(e, admis) {
  const el = QP.get(e.n); if (!el || el.dataset.sorti) return;
  el.dataset.sorti = '1';
  el.classList.remove('devant'); el.classList.add('marche', admis ? 'passe' : 'refuse');
  const b = document.createElement('div'); b.className = 'qv ' + (admis ? 'ok' : 'ko'); b.textContent = admis ? '✓' : '✕'; el.appendChild(b);
  el.style.transition = 'left 2s ease-in-out, top 2s ease-in-out, transform 2s ease-in-out, opacity .6s 1.5s';
  if (admis) { el.style.left = '-130px'; el.style.top = '120px'; el.style.transform = 'scale(.5)'; }
  else { el.style.left = '40px'; el.style.top = '330px'; el.style.transform = 'scale(.9) rotate(-9deg)'; }
  el.style.opacity = '0';
}
function majQueue() {
  const liste = $('d2-qlist'); if (!liste) return;
  const vis = (courant ? [courant] : []).concat(file).slice(0, PLACES_FILE.length);
  const garder = new Set(vis.map(e => e.n));
  for (const [n, el] of QP) if (!garder.has(n)) {
    QP.delete(n);
    if (el.dataset.sorti) { setTimeout(() => el.remove(), 2600); continue; } el.classList.add('entre'); el.style.transform = 'translateX(-30px) scale(.8)';
    setTimeout(() => el.remove(), 700);
  }
  vis.forEach((e, i) => {
    const [x, y, k] = PLACES_FILE[i];
    let el = QP.get(e.n);
    if (!el) {
      el = document.createElement('div'); el.className = 'qp entre marche';
      el.style.left = '-120px'; el.style.top = '90px'; el.style.transform = 'scale(.7)';
      el.innerHTML = figureSVG(e.id) + `<div class="qn">${e.pays ? `<img src="${drapeau(e.pays)}" alt="">` : ''}<span></span></div>`;
      el.querySelector('.qn span').textContent = e.nom;
      liste.appendChild(el); QP.set(e.n, el); void el.offsetWidth;
    }
    if (el.dataset.sorti) return;
    el.style.zIndex = String(10 - i); el.classList.toggle('haut', i % 2 === 1); el.classList.toggle('devant', !!courant && i === 0);
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.transform = `scale(${k})`; el.style.transformOrigin = '50% 100%';
    el.classList.remove('entre');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('marche'), 1200);
    el.classList.add('marche');
  });
  const c = $('d2-qcount');
  if (c) { c.innerHTML = file.length ? `<b>${file.length}</b> dans la file` : ''; c.classList.toggle('on', file.length > 0); }
}
// ---------- Mur de remerciements : seulement des cadeaux reçus spontanément, jamais d'effet sur la file ni sur les résultats ----------
const ICONES_CADEAU = {
  rose: '<svg viewBox="0 0 64 64"><path d="M32 60V30" stroke="#2f9e44" stroke-width="5" stroke-linecap="round"/><path d="M32 46c-8-2-12-6-12-10 6 0 11 3 12 10z" fill="#2f9e44"/><circle cx="32" cy="20" r="14" fill="#e8344f"/><path d="M32 8c-8 2-10 14 0 16 10-2 8-14 0-16z" fill="#ff6b81"/><circle cx="32" cy="21" r="5" fill="#b3122e"/></svg>',
  coeur: '<svg viewBox="0 0 64 64"><path d="M32 56C10 40 6 26 14 17c7-7 16-3 18 4 2-7 11-11 18-4 8 9 4 23-18 39z" fill="#ff4d7a" stroke="#fff" stroke-width="3"/></svg>',
  donut: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#d98b4a"/><circle cx="32" cy="30" r="24" fill="#ff8fb3"/><circle cx="32" cy="30" r="9" fill="#2a1d5a"/><g stroke-linecap="round" stroke-width="4"><path d="M16 22l5-3" stroke="#fff"/><path d="M42 14l5 3" stroke="#ffd23f"/><path d="M48 34l5 1" stroke="#6ff0b8"/><path d="M20 42l4 3" stroke="#6cb4ff"/></g></svg>',
  couronne: '<svg viewBox="0 0 64 64"><path d="M8 48L6 20l14 12 12-18 12 18 14-12-2 28z" fill="#ffd23f" stroke="#b8860b" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="48" width="48" height="8" rx="3" fill="#f0b400"/></svg>',
  etoile: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#2a1d5a"/><path d="M32 10l6 16 17 1-13 11 5 17-15-10-15 10 5-17L9 27l17-1z" fill="#ffd23f"/></svg>',
  boite: '<svg viewBox="0 0 64 64"><rect x="8" y="26" width="48" height="32" rx="4" fill="#6cb4ff"/><rect x="5" y="18" width="54" height="12" rx="3" fill="#3b82f6"/><rect x="28" y="18" width="8" height="40" fill="#ffd23f"/><path d="M32 18c-10-12-18-2-8 0zM32 18c10-12 18-2 8 0z" fill="none" stroke="#ffd23f" stroke-width="4"/></svg>'
};
function iconeCadeau(nom) {
  const n = norm(nom);
  if (/rose|fleur/.test(n)) return ICONES_CADEAU.rose;
  if (/coeur|heart|doigts/.test(n)) return ICONES_CADEAU.coeur;
  if (/donut|beignet/.test(n)) return ICONES_CADEAU.donut;
  if (/couronne|crown|chapeau|moustache/.test(n)) return ICONES_CADEAU.couronne;
  if (/galaxie|univers|lion|etoile|star/.test(n)) return ICONES_CADEAU.etoile;
  return ICONES_CADEAU.boite;
}
// Cadeaux reçus ce soir : une plaque seulement pour ce qui est VRAIMENT arrivé (nom du cadeau, nombre reçu, dernier merci).
// Pas de case vide, pas de menu, ni prix, ni pouvoir, ni « envoie X pour obtenir Y ». Les 4 plus récents restent affichés.
const KDO = new Map();
function ajouterMerci(nom, cadeau) {
  const l = $('d2-plaques'); if (!l) return;
  const cle = norm(cadeau).replace(/[^a-z0-9]/g, '').slice(0, 20) || 'cadeau';
  const qui = String(nom).replace(/^@/, '').slice(0, 14);
  let k = KDO.get(cle);
  if (!k) {
    const el = document.createElement('div'); el.className = 'pl';
    el.innerHTML = '<div class="pl-i">' + iconeCadeau(cadeau) + '</div><div class="pl-t"><b></b><i></i></div><div class="pl-n"></div>';
    el.querySelector('b').textContent = String(cadeau).slice(0, 14);
    k = { n: 0, el }; KDO.set(cle, k);
  }
  k.n++;
  k.el.querySelector('.pl-n').textContent = '×' + k.n;
  k.el.querySelector('i').textContent = 'merci ' + qui + ' !';
  l.prepend(k.el);
  while (l.children.length > 4) {
    const vieux = l.lastElementChild; vieux.remove();
    for (const [c, v] of KDO) if (v.el === vieux) KDO.delete(c);
  }
  $('d2-merci').classList.add('on');
  k.el.classList.remove('flash'); void k.el.offsetWidth; k.el.classList.add('flash');
}
function majCompteurs() {
  const o = $('cpt-o'), n = $('cpt-n'); if (!o || !n) return;
  const a = String(J.admis || 0), r = String(J.refoules || 0);
  if (o.textContent !== a) o.textContent = a;
  if (n.textContent !== r) n.textContent = r;
}
setInterval(majCompteurs, 600);
// ---------- ÉQUIPE DE LA SOIRÉE : le but du jeu. Chaque SÉLECTIONNÉ prend un maillot (pseudo + photo) ; à 11, coup d'envoi, puis nouvelle équipe.
// Pays, cadeaux, likes : aucun effet ici. On entre dans l'équipe seulement parce que Dédé a dit SÉLECTIONNÉ.
const EQ_TAILLE = 11;
const EQ = { n: 1, places: [], coup: false, coupes: {}, activite: Date.now(), appel: false };
// Mémoire de la soirée : chaque équipe terminée (ses sélectionnés et son champion), pour la photo finale
const SOIREE = { equipes: [] };
function initEquipe() {
  const g = $('d2-eq-grid'); if (!g || g.dataset.pret) return;
  g.dataset.pret = '1';
  for (let i = 0; i < EQ_TAILLE; i++) {
    const c = document.createElement('div'); c.className = 'eq-s';
    c.innerHTML = '<div class="eq-p"><span>' + (i + 1) + '</span></div><div class="eq-nm"></div>';
    g.appendChild(c);
  }
  const b = document.createElement('div'); b.className = 'eq-s eq-ball';
  b.innerHTML = '<div class="eq-p">⚽</div><div class="eq-nm"></div>';
  g.appendChild(b);
}
// Photo de profil (ou avatar dessiné si elle manque ou ne charge pas) dans un conteneur
function photoDans(z, p) {
  z.textContent = '';
  if (p.photo) {
    const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.decoding = 'async';
    im.onerror = () => { im.remove(); z.insertAdjacentHTML('afterbegin', avatarSVG(p.id)); };
    im.src = p.photo; z.appendChild(im);
  } else z.innerHTML = avatarSVG(p.id);
}
// Petit drapeau du pays pour lequel il joue (tout joueur sélectionné a un pays : sans pays, pas de maillot)
const drapeauPlace = p => p.pays ? `<img class="eq-fl" src="${drapeau(p.pays)}" alt="">` : '';
const nomEquipe = p => p.pays ? PAR_CODE[p.pays] : '';
function remplirPlace(i, p, neuf) {
  const c = $('d2-eq-grid')?.children[i]; if (!c) return;
  const z = c.querySelector('.eq-p');
  const h = hachage(p.id);
  c.style.setProperty('--mc', ['#d62839', '#1f7a4d', '#2563eb', '#f59e0b', '#7c3aed', '#0ea5a4'][(h >> 6) % 6]);
  c.classList.add('plein'); c.classList.toggle('neuf', !!neuf);
  photoDans(z, p);
  z.insertAdjacentHTML('beforeend', '<i>' + (i + 1) + '</i>');
  c.querySelector('.eq-fl')?.remove();
  c.insertAdjacentHTML('beforeend', drapeauPlace(p));
  c.querySelector('.eq-nm').textContent = p.nom;
}
// La 12e case (le ballon) garde le dernier champion de la soirée
function montrerButeur(p) {
  const c = $('d2-eq-grid')?.querySelector('.eq-ball'); if (!c || !p) return;
  const z = c.querySelector('.eq-p');
  photoDans(z, p);
  z.insertAdjacentHTML('beforeend', '<i>🏆</i>');
  c.querySelector('.eq-fl')?.remove();
  c.insertAdjacentHTML('beforeend', drapeauPlace(p));
  c.classList.add('buteur');
  c.querySelector('.eq-nm').textContent = p.nom;
}
// Tableau des coupes gagnées ce soir, par pays (aucun point, juste la mémoire de la soirée)
function majCoupes() {
  const el = $('eq-coupes'); if (!el) return;
  const l = Object.entries(EQ.coupes).sort((a, b) => b[1] - a[1]).slice(0, 4);
  el.innerHTML = l.length ? '🏆' + l.map(([c, n]) => `<img src="${drapeau(c)}" alt="">` + (n > 1 ? `<b>×${n}</b>` : '')).join('') : '';
}
function majEnteteEquipe() {
  const k = EQ.places.length, eq = $('d2-equipe'); if (!eq) return;
  $('eq-k').textContent = k;
  $('d2-eq-t').textContent = k === EQ_TAILLE - 1 ? 'DERNIÈRE PLACE !' : 'ÉQUIPE N°' + EQ.n;
  eq.classList.toggle('derniere', k === EQ_TAILLE - 1);
}
function ajouterEquipe(e) {
  initEquipe();
  if (!e || EQ.coup || EQ.places.length >= EQ_TAILLE || EQ.places.some(p => p.id === e.id)) return false;
  const p = { id: e.id, nom: String(e.nom || e.id).replace(/^@/, '').slice(0, 14), photo: e.photo || '', dit: nomMicro(e), pays: e.pays || null };
  EQ.places.push(p); EQ.activite = Date.now(); EQ.appel = false;
  remplirPlace(EQ.places.length - 1, p, true);
  majEnteteEquipe();
  return true;
}
// Garder les gens : Nina annonce de temps en temps combien de places il reste avant les tirs au but (le but du jeu, donc une raison de rester).
const JALONS = { 4: 'Plus que sept places avant les tirs au but !', 6: 'Plus que cinq places avant les tirs au but !', 8: 'Plus que trois places avant les tirs au but !', 10: 'Dernière place avant les tirs au but !' };
function jalonEquipe() {
  const t = JALONS[EQ.places.length];
  if (t && !arrete && !finLive && !EQ.coup) annonces.push({ cadeau: true, microSeul: t, expire: Date.now() + 25000 }); // « cadeau » = priorité d'un merci : dit entre deux fiches même file pleine
}
const MOT_NB = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze'];
// Petit public : l'équipe ne se remplira jamais à onze. Quand plus personne n'écrit, « dernier appel », puis les tirs au but partent avec ceux qui sont là.
// Même règle pour tout le monde ; rien n'est inventé (pas de faux joueurs) ; ni cadeau, ni like, ni abonnement n'y change quoi que ce soit.
const DELAIS_PETIT = { appel: 60000, depart: 110000, duoAppel: 150000, duo: 300000 }; // ms de calme (ni sélection, ni nouveau candidat) à partir de 3 sélectionnés, ou à 2
function peuDeMonde() {
  const n = EQ.places.length;
  if (EQ.coup || n < 2 || n >= EQ_TAILLE || file.length || courant || quiz || tirs || TF.actif) return '';
  const calme = Date.now() - EQ.activite;
  const [appel, depart] = n >= 3 ? [DELAIS_PETIT.appel, DELAIS_PETIT.depart] : [DELAIS_PETIT.duoAppel, DELAIS_PETIT.duo];
  return calme >= depart ? 'depart' : calme >= appel && !EQ.appel ? 'appel' : '';
}
// ---------- FINALE : tirs au but entre les 11 sélectionnés ----------
// Chaque joueur écrit 1, 2 ou 3 (gauche, milieu, droite). Dédé plonge au hasard : même côté = arrêté et éliminé, sinon il reste. Le dernier gagne la coupe pour son pays.
// Égalité totale : le plongeon est un tirage au hasard, ni les cadeaux, ni les likes, ni le pays, ni l'ordre d'arrivée n'y changent rien. Sans réponse à temps, le tir est tiré au hasard.
const TF = { actif: false, vivants: new Map(), choix: new Map(), auto: new Set(), tour: 0 };
const COTES = ['gauche', 'milieu', 'droite'];
function etatPlace(id, classe, on = true) {
  const i = EQ.places.findIndex(p => p.id === id);
  $('d2-eq-grid')?.children[i]?.classList.toggle(classe, on);
}
function majCages() {
  const cg = $('cages'); if (!cg) return;
  const zs = cg.querySelectorAll('.z');
  zs.forEach(z => { z.querySelector('.tireurs').textContent = ''; });
  for (const [id, c] of TF.choix) {
    const p = TF.vivants.get(id); if (!p) continue;
    const z = zs[COTES.indexOf(c)]; if (!z) continue;
    z.querySelector('.tireurs').insertAdjacentHTML('beforeend', `<span class="tir${TF.auto.has(id) ? ' auto' : ''}">${p.pays ? imgDrapeau(p.pays, 26, 20) : '🌍'} ${esc(p.nom.slice(0, 8))}</span>`);
  }
  const rep = [...TF.choix.keys()].filter(id => !TF.auto.has(id)).length;
  $('cg-n').textContent = '✓ ' + rep + '/' + TF.vivants.size;
}
function noterFinale(id, c) {
  if (TF.choix.has(id) && !TF.auto.has(id) && false) return;
  TF.choix.set(id, c); TF.auto.delete(id);
  etatPlace(id, 'repondu');
  majCages();
}
function enteteFinale(txt) {
  $('d2-eq-t').textContent = txt;
  $('eq-k').textContent = TF.vivants.size;
}
// Les annonces de la finale passent même quand des spectateurs attendent dans la file (niveau « appel » : sinon Nina restait muette pendant les tirs au but)
const ninaFinale = t => speakerActif() ? direMicro(t, false, null, null, null, 'appel', { validite: 9000 }).catch(() => false) : Promise.resolve(false);
// Dédé gardien réagit de sa voix enregistrée (jamais de voix de synthèse) ; renvoie vrai s'il a une phrase à dire
function dedeFinale(cle, ton) {
  const l = voixDedePrete() ? avecVoix(REPLIQUES.tirs && REPLIQUES.tirs[cle]) : null;
  if (!l || arrete) return false;
  expression(ton === 'crie' ? 'crie' : ton === 'fache' ? 'fache' : 'content');
  parler(tirer(l), false, ton, undefined, { appel: true, validite: 9000 }).catch(() => 0);
  return true;
}
async function finaleTirs(places) {
  TF.actif = true; TF.tour = 0; TF.vivants = new Map(places.map(p => [p.id, p]));
  places.forEach(p => { etatPlace(p.id, 'vivant'); });
  const cg = $('cages');
  try {
    let garde = 0, egalites = 0;
    while (TF.vivants.size > 1 && garde++ < 8 && !arrete) {
      TF.tour++; TF.choix = new Map(); TF.auto = new Set();
      TF.vivants.forEach((p, id) => etatPlace(id, 'repondu', false));
      const n = TF.vivants.size;
      enteteFinale('TIRS AU BUT · TOUR ' + TF.tour);
      cg.className = 'on finale' + (n > 6 ? ' dense' : '');
      cg.querySelectorAll('.zr').forEach(x => { x.textContent = ''; });
      cg.querySelectorAll('.z').forEach(z => z.classList.remove('arret', 'but'));
      $('cg-txt').innerHTML = `TOUR ${TF.tour} · <b>${n}</b> joueur${n > 1 ? 's' : ''} · écris <b>1</b>, <b>2</b> ou <b>3</b>`;
      cg.classList.toggle('dense', n > 6);
      majCages();
      son('sifflet');
      if (TF.tour === 1) { Promise.race([ninaFinale(n === EQ_TAILLE ? 'Tirs au but ! Les onze joueurs écrivent un, deux ou trois !' : 'Tirs au but ! Écrivez un, deux ou trois !'), attendre(6000)]); dedeFinale('debut', 'content'); }
      else if (n === 2) { Promise.race([ninaFinale('Dernier duel !'), attendre(4000)]); dedeFinale('duel', 'content'); }
      const duree = TF.tour === 1 ? 11000 : (n > 3 && TF.tour < 4 ? 8000 : 5500), t0 = Date.now();
      while (!arrete && Date.now() - t0 < duree) {
        $('cg-chrono').textContent = Math.max(0, Math.ceil((t0 + duree - Date.now()) / 1000)) + ' s';
        if (TF.choix.size >= n && Date.now() - t0 > 2500) break;
        await attendre(250);
      }
      // Sans réponse : tir au hasard (le jeu ne reste jamais bloqué)
      for (const id of TF.vivants.keys()) if (!TF.choix.has(id)) { TF.choix.set(id, auHasardBrut(COTES)); TF.auto.add(id); }
      majCages();
      // Le gardien plonge, tirage égal
      const cote = auHasardBrut(COTES), num = COTES.indexOf(cote) + 1;
      cg.className = 'on finale' + (n > 6 ? ' dense' : '') + ' plonge-' + num; $('cg-chrono').textContent = '🧤';
      const reste = [...TF.vivants.keys()].filter(id => TF.choix.get(id) !== cote);
      cg.querySelectorAll('.z').forEach((z, i) => {
        const nb = z.querySelectorAll('.tir').length;
        if (i === num - 1) { z.classList.add('arret'); z.querySelector('.zr').textContent = nb ? '🧤 ARRÊTÉS' : '🧤'; }
        else if (nb) { z.classList.add('but'); z.querySelector('.zr').textContent = '⚽ BUT !'; }
      });
      son('tir');
      await attendre(900);
      if (!reste.length) {
        $('cg-txt').textContent = 'PERSONNE N\'A MARQUÉ · ON RECOMMENCE';
        if (!dedeFinale('rien', 'crie')) Promise.race([ninaFinale('Personne n\'a marqué, on recommence !'), attendre(4500)]);
        son('choc'); expression('fache');
      } else {
        for (const id of [...TF.vivants.keys()]) if (!reste.includes(id)) { TF.vivants.delete(id); etatPlace(id, 'vivant', false); etatPlace(id, 'elimine'); }
        $('cg-txt').innerHTML = `<b>${reste.length}</b> joueur${reste.length > 1 ? 's' : ''} reste${reste.length > 1 ? 'nt' : ''} en jeu`;
        if (reste.length === n) expression('fache'); else expression('content');
        if (n - reste.length) son('refoule');
        dedeFinale(reste.length === n ? 'tous' : 'arret', reste.length === n ? 'content' : 'fache');
      }
      enteteFinale('TIRS AU BUT · TOUR ' + TF.tour);
      // Duel à deux qui ne se décide pas (les deux marquent ou les deux sont arrêtés) : après 3 manches nulles, le sort tranche
      if (n === 2 && (!reste.length || reste.length === 2)) egalites++;
      if (egalites >= 3 && TF.vivants.size === 2) { $('cg-txt').textContent = 'ÉGALITÉ PARFAITE · LE SORT DÉSIGNE LE CHAMPION'; await attendre(2200); cg.className = ''; break; }
      await attendre(2600);
      cg.className = '';
    }
    const gagnants = [...TF.vivants.values()];
    return gagnants.length ? auHasardBrut(gagnants) : null;
  } finally {
    TF.actif = false; cg.className = '';
    $('d2-eq-grid')?.querySelectorAll('.vivant,.elimine,.repondu').forEach(c => c.classList.remove('vivant', 'elimine', 'repondu'));
  }
}
function texteButeur(p, i) { return p.dit ? `Et le buteur, c'est ${p.dit} !` : `Et le buteur, c'est le numéro ${i + 1} !`; }
function montrerKick(ico, t2, t3, t4) {
  const k = $('d2-kick'); if (!k) return;
  const k1 = k.querySelector('.k1'); k1.textContent = '';
  if (typeof ico === 'string') k1.textContent = ico; else k1.appendChild(ico);
  k.querySelector('.k2').textContent = t2; k.querySelector('.k3').textContent = t3;
  const k4 = k.querySelector('.k4'); k4.innerHTML = t4 || '';
  k.classList.remove('on'); void k.offsetWidth; k.classList.add('on');
}
async function coupDEnvoi(anticipe = false) {
  EQ.coup = true;
  const n = EQ.n, places = EQ.places.slice();
  let champion = null, indexChampion = 0;
  try {
    const nb = places.length;
    $('d2-equipe')?.classList.add('complete'); $('d2-eq-t').textContent = anticipe ? 'ÉQUIPE N°' + n + ' · À ' + nb + ' !' : 'ÉQUIPE N°' + n + ' COMPLÈTE !';
    montrerKick('⚽', anticipe ? 'ÉQUIPE N°' + n + ' · À ' + nb + ' !' : 'ÉQUIPE N°' + n + ' COMPLÈTE !', 'TIRS AU BUT');
    son('sifflet'); son('fanfare'); confettis(70); danser(); expression('joie');
    await Promise.all([Promise.race([ninaFinale(anticipe ? `Pas assez de monde pour onze, alors c'est tirs au but à ${MOT_NB[nb]} !` : 'L\'équipe numéro ' + n + ' est complète. Bravo aux onze !'), attendre(6000)]), attendre(3200)]);
    $('d2-equipe')?.classList.remove('complete');
    champion = await finaleTirs(places);
    if (champion) {
      $('d2-eq-t').textContent = 'ÉQUIPE N°' + n + ' · CHAMPION !'; $('eq-k').textContent = places.length;
      indexChampion = places.findIndex(p => p.id === champion.id);
      etatPlace(champion.id, 'champion');
      const ph = document.createElement('span'); ph.className = 'k1-p'; photoDans(ph, champion);
      montrerKick(ph, 'CHAMPION !', '🏆 ' + champion.nom, `${drapeauPlace(champion)} COUPE POUR ${esc(nomEquipe(champion).toUpperCase())}`);
      if (champion.pays) { EQ.coupes[champion.pays] = (EQ.coupes[champion.pays] || 0) + 1; majCoupes(); }
      son('fanfare'); son('sifflet'); confettis(140); danser(); expression('joie');
      montrerButeur(champion);
      dedeFinale('champion', 'content');
      await Promise.race([ninaFinale(texteButeur(champion, indexChampion)), attendre(7500)]);
      await attendre(2200);
    }
  } finally {
    if (places.length) SOIREE.equipes.push({ n, joueurs: places, champion });
    EQ.n++; EQ.places = []; EQ.activite = Date.now(); EQ.appel = false;
    const g = $('d2-eq-grid');
    if (g) { delete g.dataset.pret; g.innerHTML = ''; }
    initEquipe();
    if (champion) montrerButeur(champion);
    $('d2-equipe')?.classList.remove('complete');
    majEnteteEquipe();
    EQ.coup = false;
    if (finLive === 1 && window.V2 && V2.actif) cloturer(); // c'était la dernière équipe : la soirée se termine
  }
}
document.addEventListener('DOMContentLoaded', initEquipe);
// ---------- « Allô coach ! » : un petit gag gratuit entre deux candidats, jamais pendant un verdict ----------
const ALLO = { en: [], t0: 0, actif: false, dernier: new Map() };
const REG_ALLO = /\ba+l+o+h*\s*(le\s+)?(coach|dede|selectionneur)\b/;
function noterAllo(v) {
  const maintenant = Date.now();
  if (maintenant - (ALLO.dernier.get(v.id) || 0) < 30000) return;
  ALLO.dernier.set(v.id, maintenant);
  if (ALLO.en.some(x => x.id === v.id)) return;
  ALLO.en.push({ id: v.id, nom: v.nom });
  if (ALLO.en.length === 1) ALLO.t0 = maintenant + 9000;
  majAlloPilule();
}
function majAlloPilule() {
  const p = $('d2-allo-pill'); if (!p) return;
  if (!ALLO.en.length || ALLO.actif) { p.classList.remove('on'); return; }
  const reste = Math.ceil((ALLO.t0 - Date.now()) / 1000);
  p.innerHTML = '<b></b> : Allô coach ' + (reste > 0 ? 'dans ' + reste + ' s' : 'noté pour après !');
  p.querySelector('b').textContent = ALLO.en[0].nom.replace(/^@/, '').slice(0, 16);
  p.classList.add('on');
}
async function gagAllo() {
  const liste = ALLO.en.splice(0); if (!liste.length) return;
  ALLO.actif = true;
  try {
    $('d2-allo-pill')?.classList.remove('on');
    const g = $('d2-allo');
    g.querySelector('em').textContent = liste[0].nom.replace(/^@/, '').slice(0, 16) + (liste.length > 1 ? ' +' + (liste.length - 1) + (liste.length > 2 ? ' autres' : ' autre') : '');
    g.classList.add('on');
    danser(); expression('joie');
    await attendre(3600);
  } finally { $('d2-allo')?.classList.remove('on'); ALLO.actif = false; majAlloPilule(); }
}
setInterval(() => {
  if (!ALLO.en.length || ALLO.actif) { if (!ALLO.actif) majAlloPilule(); return; }
  majAlloPilule();
  if (Date.now() >= ALLO.t0 && !courant && !tirs && !quiz && !arrete && finLive !== 2 && !window.SELECTION?.pause && !verrouillee()) gagAllo();
}, 400);
// ---------- Vote du chat : Dédé hésite, le chat écrit OUI ou NON. Gratuit, une voix par personne, aucun cadeau n'y change rien. ----------
const VOTE = { actif: false, o: 0, n: 0, vus: new Set(), e: null };
const CHAT_RECENT = new Map();
function choixVote(texte) {
  const t = norm(texte).replace(/[^a-z0-9 ]/g, '').trim();
  if (!t || t.length > 18) return '';
  if (/^(oui|ouais|ouai|yes|yep|entre)\b/.test(t)) return 'oui';
  if (/^(non|nan|no|nope|dehors)\b/.test(t)) return 'non';
  return '';
}
function noterVote(v, c) {
  if (!VOTE.actif || VOTE.vus.has(v.id) || (VOTE.e && VOTE.e.id === v.id)) return;
  VOTE.vus.add(v.id);
  if (c === 'oui') VOTE.o++; else VOTE.n++;
}
function voteVoulu(e) {
  if (e.tempo === 'court' || finLive || tirs || quiz || e.grossier || incomplet(e)) return false;
  if (e.voteForce) return true;
  if (typeof e.forcerAdmis === 'boolean' || file.length > 2) return false;
  // Pas de vote dans le vide : il faut au moins 3 autres personnes qui ont écrit récemment
  let actifs = 0; for (const [id, t] of CHAT_RECENT) if (id !== e.id && Date.now() - t < 60000) actifs++;
  return actifs >= 3 && hachage(e.id + ':' + e.n) % 5 === 0; // environ 1 fiche sur 5, tirée de la même façon pour tout le monde
}
function majVote(e, duree, t0) {
  const c = $('d2-card'); if (!c) return;
  c.classList.add('etat-vote');
  const q = $('vote-q'); if (q) q.textContent = 'Dédé hésite… ' + String(e.nom).replace(/^@/, '') + ' entre ?';
  $('vote-o').textContent = VOTE.o; $('vote-n').textContent = VOTE.n;
  const reste = Math.max(0, duree - (Date.now() - t0)), sec = Math.ceil(reste / 1000);
  $('vote-s').textContent = 'Encore ' + sec + ' seconde' + (sec > 1 ? 's' : '');
  $('vote-prog').style.width = Math.round(100 * reste / duree) + '%';
}
async function voter(e, x) {
  const duree = e.voteDuree || 12000, t0 = Date.now();
  VOTE.actif = true; VOTE.o = 0; VOTE.n = 0; VOTE.vus = new Set(); VOTE.e = e;
  window.VOTE_EN_COURS = true;
  $('b-texte').textContent = 'Dédé hésite… ' + e.nom + ' entre ?'; expression('lit');
  majVote(e, duree, t0);
  const iv = setInterval(() => majVote(e, duree, t0), 250);
  const ban = document.querySelector('#v2how > div'); if (ban) ban.textContent = 'VOTE ! Écris OUI ou NON';
  try { await attendre(duree); } finally { clearInterval(iv); VOTE.actif = false; window.VOTE_EN_COURS = false; if (ban) ban.textContent = 'Ton pays + pourquoi Dédé te choisit'; }
  const o = VOTE.o, n = VOTE.n, avant = x.verdict === 'admis';
  let msg = 'Personne n’a voté : Dédé tranche';
  if (o !== n) {
    const chat = o > n; msg = 'Le chat a tranché : ' + (chat ? 'OUI' : 'NON') + ' ' + o + '–' + n;
    if (chat !== avant) {
      e.forcerAdmis = chat;
      x = await Promise.resolve(verdictModele(e));
      preparerVoix(x.reponse, tonVerdict(x)); preparerClip(x.reponse, tonVerdict(x), 'verdict', e);
    }
  } else if (o + n > 0) msg = 'Égalité : Dédé tranche';
  $('vote-s').textContent = msg; $('vote-prog').style.width = '0%'; $('b-texte').textContent = msg;
  await attendre(1500);
  $('d2-card')?.classList.remove('etat-vote');
  return x;
}
function majD2File() {
  majQueue();
  const count = $('d2-file-count'), list = $('d2-file-list'), ry = $('d2-file-rythme'), dd = $('dd-diag');
  if (count) count.textContent = `${file.length} / 100`;
  if (ry) ry.textContent = 'Rythme : ' + libelleRythme(rythmeMode) + (rythmeMode === 'auto' && file.length >= 3 ? ' (rapide)' : '');
  if (dd) dd.textContent = `${file.length}/100 · ${libelleRythme(rythmeMode)}`;
  if (!list) return;
  if (!file.length) {
    list.innerHTML = '<span class="d2-file-vide">File vide — écris ton pays et pourquoi !</span>';
    return;
  }
  const max = 4;
  const chips = file.slice(0, max).map((e, i) =>
    `<span class="d2-qchip"><b>#${i + 1}</b>${e.pays ? `<img src="${drapeau(e.pays)}" alt="">` : ''}<span>${esc(String(e.nom).slice(0, 13))}</span></span>`
  );
  if (file.length > max) chips.push(`<span class="d2-qmore">+${file.length - max}</span>`);
  list.innerHTML = chips.join('');
}
async function traiter(e) {
  if (quiz) { toast(`${imgDrapeau(quiz.code, 48, 36)}<span>Quiz drapeau : c'était <b>${esc(PAR_CODE[quiz.code])}</b></span>`); quizFini = { code: quiz.code, t: Date.now() }; quiz = null; }
  courant = e;
  try {
    e.tempo = incomplet(e) ? 'court' : tempoActif(e);
    const tm = timingTempo(e.tempo);
    const promesse = e.promesse || verdictPour(e);
    promesse.then(x => { preparerVoix(x.reponse, tonVerdict(x)); preparerClip(x.reponse, tonVerdict(x), 'verdict', e); });
    if (file[0]) prechargerMicro(file[0]);
    if (file[0] && !file[0].promesse) file[0].promesse = verdictPour(file[0]);
    $('magie').classList.remove('on');
    $('reaction').classList.remove('on');
    majFile(); majD2File(); majStats(); majPasseport(e);
    majD2Card(e, 'examen');
    expression('lit');
    ++frappeur;
    $('bulle').classList.remove('ancienne','longue','cri');
    $('b-qui').textContent = R.nom + ' examine ' + e.nom + (e.pays ? ' · ' + PAR_CODE[e.pays] : '');
    $('b-texte').textContent = tirer(SUSPENSE);
    await attendre(200);
    if (arrete || finLive===2) return;
    const [appel] = morceauxAppel(e);
    let appele = false;
    if (speakerActif() && e.tempo !== 'court') {
      direMicro(appel, false, [], null, null, 'appel', {validite:700, max:Math.min(3200, tm.appel + 900)})
        .then(ok=>{ appele=ok; });
    }
    await attendre(tm.appel);
    if (arrete || finLive===2) return;
    let x = await promesse;
    if (arrete || finLive===2) return;
    if (voteVoulu(e)) { e.voteFaite = true; x = await voter(e, x); if (arrete || finLive===2) return; }
    const admis = x.verdict === 'admis';
    const sv = SPECT.get(e.id);
    if (sv) sv.juge = { verdict: x.verdict, t: Date.now() };
    if (sv && admis) sv.selectionne = true;
    const crie = x.ton === 'crie';
    const tonV = tonVerdict(x), optV = appele ? {} : { qui: e };
    if (crie) { await coupDeSifflet(); son('colere'); }
    else {
      son('roulement');
      $('bulle').classList.remove('cri');
      $('b-texte').textContent = tirer(SUSPENSE);
      expression('fache');
      await attendre(tm.suspense);
    }
    if (arrete || finLive===2) return;
    // Petite feinte (environ 1 fiche sur 6, tirée de la même façon pour tout le monde) : Dédé fait mine de dire l'inverse, puis rigole
    let feinte = false;
    if (!crie && !e.grossier && !incomplet(e) && !e.voteFaite && (e.feinteForce || (e.tempo !== 'court' && hachage('f' + e.id + ':' + (sv?.essais || 0)) % 6 === 0))) {
      feinte = true;
      // Nina cache la bulle de Dédé quand elle parle : on attend qu'elle ait fini (4 s au plus), puis on affiche vraiment la bulle
      for (let k = 0; k < 40 && $('micro').classList.contains('on') && !arrete; k++) await attendre(100);
      bulle(admis ? 'Alors toi… recalé ! Non, attends…' : 'Alors toi… sélectionné ! Non, attends…', false);
      expression(admis ? 'fache' : 'joie'); await attendre(1700);
      if (arrete || finLive===2) return;
      bulle('Je rigole ! 😏', false); expression('lit'); await attendre(1000);
      if (arrete || finLive===2) return;
    }
    if (appele) delete optV.qui;
    expression(crie ? 'crie' : admis ? 'joie' : 'fache');
    optV.admis = admis;
    if (!voixDedePrete()) bulle(x.reponse, crie);
    let verdictLu=false;
    parler(x.reponse,false,tonV,'verdict',optV).then(ok=>{ verdictLu=ok; if (ok && estActif(sv)) lancerVanne(e, admis, feinte); });
    await attendre(320);
    if (arrete || finLive===2) return;
    e.decision=true;
    tamponner(admis);
    montrerVerdict(admis, e);
    passageVerdict(e, admis);
    jourCourant();
    const pointsAvant=J.joueurs[e.id]?.pts||0;
    if (incomplet(e)) { const sv = SPECT.get(e.id); if (sv) sv.repassage = Date.now(); }
    if (admis) {
      J.admis++;
      setTimeout(() => { if (!arrete && ajouterEquipe(e)) jalonEquipe(); }, 900); // le maillot apparaît quand la personne entre dans le tunnel
      if (e.pays) ajouterPoints(e.pays, 10, undefined, e, 'selection');
      ouvrirBarriere(2200);
      son('admis');
      sortir(e, true, 300);
    } else {
      J.refoules++;
      son('refoule');
      sortir(e, false, 250);
    }
    anticiperFin();
    const prime=(J.joueurs[e.id]?.pts||0)-pointsAvant;
    $('p-raison').textContent=admis ? '+'+prime+' pts de sélection' : 'Pas de bonus · tes points restent acquis';
    majD2Card(e, 'verdict', admis, prime);
    window.V2?.verdict?.(e,admis,prime);
    sauverJour(); majStats();
    await attendre(tm.verdict);
    const v = SPECT.get(e.id);
    if (v) {
      v.dernier = Date.now();
      v.juge = { verdict: x.verdict, t: Date.now() };
      v.recaleA = admis ? 0 : Date.now();
    }
  } finally {
    const fiche=SPECT.get(e.id);
    if (fiche?.entree===e) fiche.entree=null;
    courant=null;
    if (!arrete) { majFile(); majD2File(); if (!file.length) setTimeout(() => { if (!courant) majD2Card(null); }, 1800); }
    if (!arrete && manche.phase==='dernier') finManche();
  }
}

// ---------- Affichage ----------
// Écran à l'horizontale (tablette en « Jeu mobile ») : TikTok envoie une image paysage, on passe en deux colonnes
const enPaysage = () => document.body.classList.contains('paysage');
function ajuster() {
  const pays = innerWidth > innerHeight * 1.15;
  document.body.classList.toggle('paysage', pays);
  document.body.classList.toggle('haut', !pays && innerHeight > innerWidth * 1.8); // téléphone : le ciel en haut, la pelouse en bas, pas de bandes noires
  if (pays && !$('decor-g')) {
    const c = $('decor').cloneNode(true);
    c.id = 'decor-g';
    c.querySelectorAll('[id]').forEach(n => { if (!n.closest('defs')) n.removeAttribute('id'); });
    c.querySelectorAll('.cabine,.projo-d').forEach(n => n.remove());
    // Un seul stade sur toute la largeur : la foule continue là où était la cabine, le rond central au milieu
    const fg = c.querySelector('.foule');
    if (fg) fg.append(...fouleRangs(660, 1090));
    const rond = c.querySelector('.rond');
    if (rond) rond.setAttribute('cx', '1080');
    $('scene').insertBefore(c, $('decor'));
  }
  const st = document.documentElement.style;
  if (!pays) {
    const dock = $('demo-dock');
    const dockH = (DEMO && dock && getComputedStyle(dock).display !== 'none') ? dock.getBoundingClientRect().height : 0;
    // Par défaut (rien choisi dans la régie, hors aperçu) : le jeu REMPLIT la largeur de l'écran, sans bandes sur les côtés.
    // Sur un téléphone plus haut que 9:16 le reste est comblé par la pelouse en bas ; sur un écran plus court on rogne un peu haut et bas.
    if (R.margeTikTok === undefined && !DEMO) {
      const k = Math.min(innerWidth / 1080, 1.12 * innerHeight / 1920);
      const libreH = innerHeight - 1920 * k;
      st.setProperty('--k', k); st.setProperty('--dy', (libreH > 0 ? -0.3 * libreH : 0) + 'px');
      return;
    }
    // Marge choisie à la main dans la régie : on libère ce pourcentage du bas (commentaires TikTok)
    const choisie = R.margeTikTok;
    const libre = Math.max(0, Math.min(35, Number(choisie) || 0)) / 100;
    if (dockH > 0) {
      const zone = Math.max(260, innerHeight - dockH - 4);
      const k = Math.min(innerWidth / 1080, zone / 1920);
      st.setProperty('--k', k); st.setProperty('--dy', (zone / 2 - innerHeight / 2) + 'px');
      return;
    }
    if (!libre) { st.setProperty('--k', Math.min(innerWidth / 1080, innerHeight / 1920)); st.setProperty('--dy', '0px'); return; }
    const haut = innerHeight * 0.11, zone = innerHeight * (1 - 0.11 - libre);
    const k = Math.min(innerWidth / 1080, zone / 1920);
    st.setProperty('--k', k); st.setProperty('--dy', (haut + zone / 2 - innerHeight / 2) + 'px');
    return;
  }
  st.setProperty('--dy', '0px');
  // Hauteur adaptée à l'écran (16:10 sur tablette) : plus de stade au lieu de bandes noires
  const H = Math.round(Math.min(1400, Math.max(1080, 2160 * innerHeight / innerWidth)));
  st.setProperty('--hp', H + 'px');
  st.setProperty('--ex', (H - 1080) + 'px');
  st.setProperty('--k', Math.min(innerWidth / 2160, innerHeight / H));
}
function majStats() {
  $('n-admis').textContent = J.admis.toLocaleString('fr-FR');
  $('n-refoules').textContent = J.refoules.toLocaleString('fr-FR');
  $('l-admis').textContent = J.admis > 1 ? 'sélectionnés' : 'sélectionné';
  $('l-refoules').textContent = J.refoules > 1 ? 'recalés' : 'recalé';
  $('n-file').textContent = file.length.toLocaleString('fr-FR');
}
function court(n) {
  if (n < 1000) return String(n);
  if (n < 1e6) return (n / 1000).toLocaleString('fr-FR', { maximumFractionDigits: n < 1e4 ? 1 : 0 }) + 'k';
  return (n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + 'M';
}
let guerreSig = '', guerreT = 0;
function majGuerre(tout) {
  if (tout) { clearTimeout(guerreT); guerreT = 0; dessinerGuerre(); return; }
  if (!guerreT) guerreT = setTimeout(() => { guerreT = 0; dessinerGuerre(); }, 120);
}
function dessinerGuerre() {
  const top = classement().slice(0, 5);
  const susp = bloque && Date.now() < bloque.fin ? bloque.code : '';
  const sig = JSON.stringify(top) + susp;
  if (sig === guerreSig) return;
  guerreSig = sig;
  if (window.V2 && V2.classement) V2.classement(top);
  let h = '';
  for (let i = 0; i < 5; i++) {
    const t = top[i];
    if (!t) { h += `<div class="slot vide">${i === 0 ? 'Écris ton pays' : '?'}</div>`; continue; }
    const pct = Math.round((t[1] % BUT_PTS) / BUT_PTS * 100), pulse = Date.now() - (poussees[t[0]] || 0) < 700;
    h += `<div class="slot${i === 0 ? ' tete' : ''}${pulse ? ' pousse' : ''}" data-code="${t[0]}"><span class="rg">${i + 1}</span>${imgDrapeau(t[0], 56, 42)}<span class="pts">${court(t[1])}</span><span class="course"><i style="width:${pct}%"></i><b style="left:${pct}%">⚽</b></span>${t[0] === susp ? '<span class="susp">SUSPENDU</span>' : ''}</div>`;
  }
  const g = $('guerre');
  g.querySelectorAll('.slot').forEach(s => s.remove());
  g.insertAdjacentHTML('beforeend', h);
}
function majRoi() {
  $('roi').textContent = ''; // plus de « Président du club » pour le plus gros donateur
}
function majObjectif() {
  const reste = Math.max(0, objectif - likes);
  $('o-texte').innerHTML = `<b>${reste.toLocaleString('fr-FR')}</b> avant la ola`;
  $('o-rempli').style.width = Math.min(100, likes / objectif * 100) + '%';
}
function majPasseport(e) {
  quizAffiche = false;
  const page = $('page');
  delete page.dataset.verdict;
  $('tampon').className = '';
  page.classList.toggle('est-vip', !!(e && e.vip));
  page.classList.toggle('ouvert', !e);
  $('passeport').classList.toggle('vide', !e && finLive !== 2); // tablette : la fiche n'apparaît que quand quelqu'un passe
  if (!e) {
    $('p-pays').textContent = '';
    $('p-type').textContent = finLive === 2 ? 'VESTIAIRE FERMÉ' : 'DÉTECTION OUVERTE';
    $('p-nom').textContent = finLive === 2 ? 'Merci à tous !' : 'À qui le tour ?';
    $('p-raison').textContent = finLive === 2 ? 'On se retrouve au prochain live. Merci d\'être venus !' : 'Ton pays + pourquoi Dédé te choisit 👇';
    return;
  }
  $('p-drapeau').style.visibility = e.pays ? 'visible' : 'hidden';
  if (e.pays) $('p-drapeau').src = drapeau(e.pays);
  $('p-pays').textContent = e.pays ? PAR_CODE[e.pays] : 'Pays ?';
  $('p-type').textContent = 'FICHE JOUEUR · N° ' + numero(e);
  $('p-nom').textContent = e.nom;
  $('p-raison').textContent = e.grossier ? '« Message censuré par l\'arbitre »' : e.raison ? '« ' + e.raison + ' »' : '« … »';
}
// Tablette : un grand bandeau sur la pelouse, lisible même sur un petit écran de téléphone
let verdictT = 0;
function montrerVerdict(admis, e) {
  const v = $('verdict');
  if (!v || !enPaysage()) return;
  v.className = admis ? 'admis' : 'refoule';
  $('v-drapeau').style.display = e.pays ? '' : 'none';
  if (e.pays) $('v-drapeau').src = drapeau(e.pays);
  $('v-mot').textContent = admis ? 'SÉLECTIONNÉ' : 'RECALÉ';
  $('v-nom').textContent = e.nom;
  void v.offsetWidth;
  v.classList.add('on');
  clearTimeout(verdictT);
  verdictT = setTimeout(() => v.classList.remove('on'), 2800);
}
function tamponner(admis) {
  const t = $('tampon');
  t.className = '';
  t.textContent = admis ? 'SÉLECTIONNÉ' : 'RECALÉ';
  void t.offsetWidth;
  t.className = (admis ? 'admis' : 'refoule') + ' frappe';
  son('tampon');
}
let frappeur = 0;
const SUSPENSE = ['Hmm…', 'Alors…', 'Voyons voir…', 'Attends…', 'Mmmh…', 'Bon…'];
function bulle(texte, cri) {
  $('b-qui').textContent = R.nom + ' · sélectionneur';
  const bu = $('bulle');
  bu.classList.remove('cri');
  if (cri) { void bu.offsetWidth; bu.classList.add('cri'); }
  const b = $('b-texte');
  bu.classList.remove('ancienne');
  bu.classList.toggle('longue',texte.length>78);
  const id = ++frappeur;
  let i = 0;
  const pas = () => {
    if (id !== frappeur) return;
    i = Math.min(texte.length, i + 2);
    b.textContent = texte.slice(0, i);
    if (i < texte.length) setTimeout(pas, 28);
  };
  pas();
  // Ne pas faire ressurgir la dernière vanne du coach au départ de Nina.
  function effacer() {
    if (id !== frappeur) return;
    if ($('coach').classList.contains('parle')) setTimeout(effacer,500);
    else bu.classList.add('ancienne');
  }
  setTimeout(effacer,Math.max(4200, Math.min(8500,texte.length*65)));
}
function expression(x) {
  const d = $('coach');
  d.classList.remove('content', 'fache', 'lit', 'crie', 'siffle', 'choc', 'joie', 'malaise');
  if (x) d.classList.add(x);
}
// Dédé porte le sifflet à la bouche et siffle un bon coup
async function coupDeSifflet() {
  expression('siffle');
  son('sifflet');
  await attendre(850);
}
let barriereN = 0;
function ouvrirBarriere(ms) {
  barriereN++;
  $('barriere').classList.add('ouverte');
  setTimeout(() => { if (--barriereN <= 0) { barriereN = 0; $('barriere').classList.remove('ouverte'); } }, ms);
}
// Petits joueurs de la file
const PEAUX = ['#f1c7a3', '#d9a074', '#b97a4e', '#8d5a36', '#5e3b24', '#e8b58f'];
const MAILLOTS = ['#e63946', '#2a9d8f', '#f4a261', '#7b2cbf', '#3a86ff', '#ff006e', '#06d6a0', '#ffbe0b', '#8338ec', '#fb5607'];
function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
const numero = e => (hash(e.id) % 23) + 1;
function persoSvg(e) {
  const h = hash(e.id);
  const peau = PEAUX[h % PEAUX.length];
  const maillot = MAILLOTS[(h >> 3) % MAILLOTS.length];
  const cheveux = ['#1b1b1b', '#3b2416', '#7a4a21', '#c9a227'][(h >> 6) % 4];
  const couronne = e.vip ? '<path d="M24 14 L30 0 L38 10 L45 -2 L52 10 L60 0 L66 14Z" fill="#ffd23f" stroke="#b8890b" stroke-width="2"/>' : '';
  return `<svg viewBox="0 -4 90 174"><ellipse cx="45" cy="166" rx="32" ry="6" fill="#000" opacity=".35"/>
<rect x="29" y="126" width="13" height="38" rx="6" fill="${peau}"/><rect x="48" y="126" width="13" height="38" rx="6" fill="${peau}"/>
<rect x="27" y="146" width="17" height="18" rx="5" fill="#fff"/><rect x="46" y="146" width="17" height="18" rx="5" fill="#fff"/>
<rect x="24" y="112" width="42" height="22" rx="8" fill="#1d1b2e"/>
<rect x="20" y="62" width="50" height="60" rx="18" fill="${maillot}"/>
<text x="45" y="104" text-anchor="middle" font-family="Rubik, Arial, sans-serif" font-weight="800" font-size="24" fill="#fff">${numero(e)}</text>
<circle cx="45" cy="38" r="25" fill="${peau}"/>
<path d="M20 36 C20 12 70 12 70 36 C62 26 30 26 20 36Z" fill="${cheveux}"/>
<circle cx="37" cy="40" r="3.4" fill="#1b1b1b"/><circle cx="53" cy="40" r="3.4" fill="#1b1b1b"/>
<path d="M38 50 C42 54 48 54 52 50" stroke="#1b1b1b" stroke-width="2.6" fill="none" stroke-linecap="round"/>${couronne}</svg>`;
}
const PERSOS = new Map();
function placeX(i) { return i === -1 ? 468 : 380 - i * 76; }
function majFile() {
  const visibles = file.slice(0, 6);
  const garder = new Set(visibles.map(e => e.n));
  if (courant) garder.add(courant.n);
  for (const [n, el] of PERSOS) if (!garder.has(n) && !el.dataset.sort) { el.remove(); PERSOS.delete(n); }
  const tous = courant ? [[courant, -1], ...visibles.map((e, i) => [e, i])] : visibles.map((e, i) => [e, i]);
  for (const [e, i] of tous) {
    let el = PERSOS.get(e.n);
    if (el && el.dataset.sort) continue;
    const cle = (e.pays || '') + (e.vip ? 'v' : '');
    if (!el) {
      el = document.createElement('div');
      el.className = 'perso marche';
      el.style.left = '-120px';
      $('file').appendChild(el);
      PERSOS.set(e.n, el);
      void el.offsetWidth;
    }
    if (el.dataset.cle !== cle) {
      el.dataset.cle = cle;
      el.innerHTML = persoSvg(e) + (e.pays ? `<span class="baton"></span><img class="mini" src="${drapeau(e.pays)}" alt="">` : '') + `<span class="nom"></span>`;
      el.querySelector('.nom').textContent = e.nom;
    }
    el.style.zIndex = String(20 - i);
    el.classList.toggle('devant', i === -1);
    const x = placeX(i);
    if (el.style.left !== x + 'px') {
      el.classList.add('marche');
      el.style.left = x + 'px';
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('marche'), 1150);
    }
  }
  const reste = file.length - visibles.length;
  $('plus').textContent = reste > 0 ? '+' + reste.toLocaleString('fr-FR') + ' dans la file' : '';
  const noms = file.slice(0, 3).map(e => e.nom);
  $('s-file').textContent = 'Suivant : ' + (noms.length ? noms.join(' · ') : 'personne');
  $('suivant').classList.toggle('vide', !noms.length);
  if (window.V2 && V2.file) V2.file(courant, visibles);
}
function sortir(e, admis, delai) {
  if (window.V2 && V2.sortir) V2.sortir(e, admis, delai);
  const el = PERSOS.get(e.n);
  if (!el) return;
  el.dataset.sort = '1';
  clearTimeout(el._t);
  setTimeout(() => {
    if (admis) {
      el.classList.remove('marche');
      el.classList.add('joie');
      el.style.transition = 'left 2.2s linear, opacity .6s 1.8s';
      el.style.left = '1180px';
    } else {
      el.classList.add('marche', 'demi');
      el.style.transition = 'left 1.6s linear, opacity 1.2s .4s, transform 1.6s';
      el.style.transform = 'translateY(60px)';
      el.style.left = '300px';
      el.style.opacity = '0';
    }
    setTimeout(() => { el.remove(); PERSOS.delete(e.n); }, 2600);
  }, delai || 0);
}
function toast(html, cls) {
  const t = document.createElement('div');
  t.className = 'toast' + (cls ? ' ' + cls : '');
  t.innerHTML = html;
  const box = $('toasts');
  box.prepend(t);
  while (box.children.length > 2) box.lastChild.remove();
  setTimeout(() => t.remove(), 5000);
}
function flotter(texte, code) {
  const f = document.createElement('div');
  f.className = 'flotte';
  f.innerHTML = (code ? imgDrapeau(code, 54, 40) + ' ' : '') + esc(texte);
  f.style.left = (380 + Math.random() * 260) + 'px';
  f.style.top = (600 + Math.random() * 60) + 'px';
  $('scene').appendChild(f);
  setTimeout(() => f.remove(), 1700);
}
function montrerCombo(code, n) {
  document.querySelectorAll('.combo').forEach(c => c.remove());
  const c = document.createElement('div');
  c.className = 'combo';
  c.innerHTML = imgDrapeau(code, 80, 60) + 'COMBO ×' + n;
  $('scene').appendChild(c);
  setTimeout(() => c.remove(), 1400);
  son('combo', n);
}
let megaT = 0;
function megaBandeau(code, titre, texte) {
  const m = $('mega');
  $('m-drapeau').style.display = code ? '' : 'none';
  if (code) $('m-drapeau').src = drapeau(code);
  $('m-titre').textContent = titre;
  $('m-texte').textContent = texte;
  m.classList.add('on');
  confettis(40);
  clearTimeout(megaT);
  megaT = setTimeout(() => m.classList.remove('on'), 4500);
}
let annonceT = 0;
function annonce(style, code, titre, texte, duree) {
  const a = $('annonce');
  a.className = style || '';
  $('a-drapeau').style.display = code ? '' : 'none';
  if (code) $('a-drapeau').src = drapeau(code);
  $('a-titre').textContent = titre;
  $('a-texte').textContent = texte;
  void a.offsetWidth;
  a.classList.add('on');
  clearTimeout(annonceT);
  annonceT = setTimeout(() => a.classList.remove('on'), duree || 4000);
}
function ola() {
  if (window.V2 && V2.public) V2.public('ola');
  const fs = document.querySelectorAll('.foule');
  fs.forEach(f => { f.classList.remove('ola'); void f.getBoundingClientRect(); f.classList.add('ola'); });
  son('foule');
  setTimeout(() => fs.forEach(f => f.classList.remove('ola')), 4200);
}
function lancerOla() {
  annonce('vert', null, 'LA OLA !', 'Le stade est en feu !', 3000);
  confettis(70);
  ola();
  majObjectif();
}
function confettis(n) {
  const cols = ['#ffd23f', '#e63946', '#22b35e', '#3a86ff', '#ff7a1a', '#fff'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * (enPaysage() ? 2160 : 1080) + 'px';
    c.style.background = tirer(cols);
    c.style.animationDuration = (2 + Math.random() * 2) + 's';
    c.style.animationDelay = Math.random() * 0.8 + 's';
    $('scene').appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}
const CONSIGNES = [
  'Écris ton pays + pourquoi : Dédé décide ! ⚽',
  'Chaque commentaire = +1 pour ton pays',
  '20 points = BUT ! ⚽',
  'Pays + raison obligatoires pour être sélectionné (+10)',
  'Le pays en tête à la fin du match gagne 🏆',
  'Un joueur = un seul pays pour tout le live',
  'Dédé est sévère : sois drôle pour le convaincre 😤'
];
let consigneI = 0, consigneTour = 0;
function tournerConsigne() {
  const c = $('consigne');
  c.classList.add('change');
  setTimeout(() => {
    // Une fois sur trois, la Coupe du jour (dès qu'un pays a gagné un match)
    const coupe = ++consigneTour % 3 === 0 ? ligneCoupe() : null;
    if (finLive) c.textContent = finLive === 2 ? 'Merci à tous ! À très vite pour le prochain live' : (window.V2 && V2.actif ? 'Dernière équipe : écris ton pays + pourquoi !' : 'Dernier match : fais gagner ton pays !');
    else if (coupe) c.innerHTML = coupe;
    else { consigneI = (consigneI + 1) % CONSIGNES.length; c.textContent = CONSIGNES[consigneI]; }
    c.classList.remove('change');
  }, 260);
}

// ---------- Voix ----------
let voixListe = [];
function chargerVoix() {
  if (!window.speechSynthesis) return;
  voixListe = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
  const sel = $('r-voixnom');
  sel.innerHTML = '<option value="">Automatique</option>' + voixListe.map(v => `<option value="${esc(v.name)}">${esc(v.name)}</option>`).join('');
  sel.value = R.voixNom;
}
function choisirVoix() {
  if (R.voixNom) { const v = voixListe.find(x => x.name === R.voixNom); if (v) return v; }
  return voixListe.find(v => /natural|online|premium|am[ée]lior|enhanced/i.test(v.name) && /fr-FR/i.test(v.lang))
    || voixListe.find(v => /google/i.test(v.name) && /fr-FR/i.test(v.lang))
    || voixListe.find(v => /paul|thomas|henri/i.test(v.name))
    || voixListe.find(v => /fr-FR/i.test(v.lang)) || voixListe[0] || null;
}
let sonActif = false;
const sansEmoji = t => t.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, ' ').replace(/\s+/g, ' ').trim();
// Voix réaliste (ElevenLabs) : le texte est transformé en son par internet
const VOIX_CACHE = new Map();
let voixIAPause = 0;
const voixIAPrete = () => R.voix && sonActif && R.voixIA && R.cleVoix && R.voixId && Date.now() > voixIAPause;
function messageVoix(err) {
  const st = err && err.status;
  if (st === 401) return 'Clé ElevenLabs refusée : vérifie-la.';
  if (st === 404 || st === 400 && /voice/i.test(err.detail || '')) return 'Voix introuvable : vérifie l\'ID de la voix.';
  if (st === 402 || st === 429 || /quota|credits/i.test(err.detail || '')) return 'Plus assez de crédits ElevenLabs, ou trop de demandes.';
  if (st) return 'Erreur ElevenLabs (' + st + ').';
  return 'Pas de connexion à ElevenLabs.';
}
// Modèle expressif (eleven_v3) : des balises entre crochets donnent l'émotion à la voix
const BALISES = { crie: '[shouts]', fache: '[sarcastic]', content: '[excited]', lit: '[skeptical]', choc: '[gasps] [shouts]', joie: '[laughs] [excited]' };
let voixRapide = false; // le compte refuse le modèle expressif : on passe au modèle rapide
const modeleVoix = () => (R.modeleVoix === 'eleven_flash_v2_5' || voixRapide) ? 'eleven_flash_v2_5' : 'eleven_v3';
function corpsVoix(t, ton, modele) {
  if (modele !== 'eleven_v3') return { text: t, model_id: modele, language_code: 'fr' };
  let x = t.replace(/(…|\.\.\.)\s*(non,? je rigole)/i, '… [laughs] $2');
  if (BALISES[ton]) x = BALISES[ton] + ' ' + x;
  return { text: x, model_id: modele, voice_settings: { stability: ton === 'crie' || ton === 'choc' ? 0 : 0.5 } };
}
function demanderVoix(t, ton, modele) {
  return fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(R.voixId) + '?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': R.cleVoix, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify(corpsVoix(t, ton, modele))
  }).then(async r => {
    if (!r.ok) {
      const err = new Error('voix ' + r.status);
      err.status = r.status;
      err.detail = await r.text().catch(() => '');
      throw err;
    }
    return URL.createObjectURL(await r.blob());
  });
}
function preparerVoix(texte, ton) {
  if (!voixIAPrete()) return null;
  const t = sansEmoji(texte);
  if (!t) return null;
  const cle = (ton || '') + '|' + t;
  if (VOIX_CACHE.has(cle)) return VOIX_CACHE.get(cle);
  const m = modeleVoix();
  const p = demanderVoix(t, ton, m).catch(err => {
    if (m === 'eleven_v3' && (err.status === 400 || err.status === 422)) {
      return demanderVoix(t, ton, 'eleven_flash_v2_5').then(u => {
        voixRapide = true;
        console.warn('Voix réaliste : modèle expressif refusé, passage au modèle rapide.', err.detail || '');
        return u;
      });
    }
    throw err;
  });
  p.catch(err => {
    console.warn('Voix réaliste :', messageVoix(err), err.detail || '');
    VOIX_CACHE.delete(cle);
    if ([401, 402, 403, 429].includes(err.status)) voixIAPause = Date.now() + 60000;
  });
  VOIX_CACHE.set(cle, p);
  if (VOIX_CACHE.size > 12) {
    const [k, v] = VOIX_CACHE.entries().next().value;
    VOIX_CACHE.delete(k);
    v.then(u => setTimeout(() => URL.revokeObjectURL(u), 30000), () => {});
  }
  return p;
}
function jouerVoix(p, texte, signal) {
  const coach = $('coach');
  return Promise.race([p, attendre(9000).then(() => { throw new Error('voix trop lente'); })]).then(url => new Promise((res, rej) => {
    if (arrete || signal?.aborted) return res(false);
    const a = new Audio(url); lecteursActifs.add(a);
    let fini = false;
    const stop = ok => { if (fini) return; fini = true; lecteursActifs.delete(a); clearTimeout(t); a.pause(); coach.classList.remove('parle'); ok ? res() : rej(new Error('lecture impossible')); };
    const t = setTimeout(() => stop(true), 5000 + texte.length * 120);
    signal?.addEventListener('abort',()=>stop(true),{once:true});
    a.onended = () => stop(true);
    a.onerror = () => stop(false);
    if (window.speechSynthesis) speechSynthesis.cancel();
    coach.classList.add('parle');
    a.play().catch(() => stop(false));
  }));
}
// ---------- Voix enregistrée de Dédé (gratuite) ----------
// Toutes les phrases toutes faites sont enregistrées à l'avance dans le dossier voix/ (voix/voix.js donne la liste).
// Les prénoms courants sont enregistrés aussi : Dédé les dit avant sa phrase. Les autres pseudos restent écrits dans la bulle.
const PACK = window.VOIX_DEDE || null;
// Même numéro de version que voix.js : un enregistrement corrigé est rechargé tout de suite, pas l'ancien gardé en cache
const VERSION_VOIX = (() => { try { const sc = document.querySelector('script[src*="voix/voix.js"]'); return sc && new URL(sc.src).search || ''; } catch (e) { return ''; } })();
const NOMS_VOIX = (PACK && PACK.noms) || {};
const SUFFIXES_NOM = new Set(['dz', 'off', 'offi', 'officiel', 'officielle', 'official', 'tv', 'yt', 'ytb', 'bzh', 'lpb', 'mrc', 'tn', 'ma', 'sn', 'ci', 'cm', 'du', 'pro', 'music', 'vlog', 'bb', 'love', 'fr', 'be', 'x', 'xx', 'xxx', 'gaming', 'gamer', 'tiktok', 'tkt', 'the', 'ttv', 'live', 'off', 'ofc', 'real', 'vrai', 'vraie', 'mlle', 'mr', 'mme', 'bae', 'baby', 'chou', 'dzz']);
const motsNom = s => String(s || '').normalize('NFKD').replace(/([a-z\u0300-\u036f])([A-Z])/g, '$1 $2').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
function clipNom(qui) {
  if (!qui) return null;
  for (const src of [qui.nom, qui.id]) {
    for (const mot of motsNom(src)) {
      for (const m of [mot, mot.replace(/(.)\1{2,}/g, '$1'), mot.replace(/(.)\1+$/, '$1')]) if (NOMS_VOIX[m]) return NOMS_VOIX[m];
      // prénom collé à un mot : « kevinoff », « sarahdz », « lemaxlpb »
      for (let i = Math.min(mot.length - 1, 14); i >= 3; i--) if (NOMS_VOIX[mot.slice(0, i)] && SUFFIXES_NOM.has(mot.slice(i))) return NOMS_VOIX[mot.slice(0, i)];
    }
  }
  return null;
}
const MODELES_VOIX = [];
if (PACK) {
  const echap = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const vus = new Map();
  for (const [modele, ton, id] of PACK.phrases) {
    if (!modele) continue;
    let m = vus.get(modele);
    if (!m) {
      const re = new RegExp('^' + echap(modele.trim()).replace(/\\\{p\\\}|\\\{pays\\\}/g, '.+?') + '$');
      m = { re, tons: {} };
      vus.set(modele, m);
      MODELES_VOIX.push(m);
    }
    m.tons[ton] = id;
  }
}
const voixDedePrete = () => !!PACK && R.voix && R.voixDede && sonActif && !voixIAPrete();
const ORDRE_TONS = { crie: ['crie', 'fache', 'normal', 'content'], fache: ['fache', 'crie', 'normal', 'content'], content: ['content', 'joie', 'normal', 'fache'], joie: ['joie', 'content', 'normal'], choc: ['choc', 'joie', 'content', 'normal'], lit: ['normal'] };
// Phrases du jeu qui contiennent des pseudos ou des pays : une phrase générique enregistrée à la place
const GENERIQUES = [
  [/^Nouveau capitaine/, 'g_capnouveau'], [/prend le brassard de capitaine/, 'g_capprend'], [/est capitaine avec/, 'g_capattente'],
  [/^Mercato|Mercato, tout le monde|recrute tout le monde/, 'g_mercato'], [/^Carton rouge pour .* Suspendu/, 'g_carton'],
  [/^Appel gagné/, 'g_appel'], [/Quel transfert/, 'g_transfert'], [/^Coup de sifflet final ! .* gagne le dernier match/, 'g_findernier'], [/^Coup de sifflet final ! .* gagne le match/, 'g_finmatch'],
  [/Coupe du jour/, 'g_coupe']
];
function clipPour(texte, ton, genre) {
  if (!PACK) return null;
  const t = String(texte || '').trim();
  const prefs = ORDRE_TONS[ton] || ['normal', 'content', 'fache'];
  if (ton !== 'lit') {
    const m = MODELES_VOIX.find(x => x.re.test(t));
    if (m) { for (const k of prefs) if (m.tons[k]) return m.tons[k]; return Object.values(m.tons)[0]; }
  }
  const tirerGen = k => { const l = PACK.generiques[k]; return l && l.length ? tirer(l) : null; };
  if (ton === 'lit') return tirerGen('g_lit');
  const g = GENERIQUES.find(([re]) => re.test(t));
  if (g) return tirerGen(g[1]);
  if (genre === 'verdict') return tirerGen(ton === 'content' ? 'g_admis' : ton === 'crie' ? 'g_crie' : 'g_fache');
  return null;
}
// Files audio indépendantes du jeu. Jamais de promesse sans limite ni de panne mise en cache.
const AUDIO_PRET = new Map(), SECOURS = new Map();
const textesMP3 = new Map((PACK?.phrases || []).map(([t,,id]) => [id, t]));
const santeAudio = { incidents: 0, secours: 0, moteurs: 0, enCours: false };
const microUnique = Interventions.creer({
  etat: valeur => { santeAudio.enCours = valeur; },
  incident: () => { santeAudio.incidents++; }
});
function auMicro(fn, type = 'ambiance', options) {
  const id=manche.id;
  const permis = () => !arrete && id===manche.id && (!options?.annonce || valide(options.annonce)) &&
    (Interventions.niveau[type]>=Interventions.niveau.appel || finLive===2 || (!verrouillee() && (!file.length || !!courant)));
  if (!permis()) return Promise.resolve(false);
  return microUnique.confier(type, (signal, tache) => permis() && fn(signal, tache), options);
}
function borne(p, ms, annuler) {
  return new Promise(resolve => {
    const t = setTimeout(() => { resolve(null); if (annuler) annuler(); }, ms);
    Promise.resolve(p).then(resolve, () => resolve(null)).finally(() => clearTimeout(t));
  });
}
async function moteurPret() {
  if (!AC || AC.state === 'closed') nouveauMoteurAudio();
  if (AC && AC.state !== 'running') {
    try { await borne(AC.resume(), 900); } catch (_) {}
  }
  return AC && AC.state === 'running';
}
function chargerClip(id, reserve = false) {
  if (!id) return null;
  if (SECOURS.has(id)) return SECOURS.get(id);
  const cache = reserve ? SECOURS : AUDIO_PRET;
  if (cache.has(id)) return cache.get(id);
  const c = {url: 'voix/' + id + '.mp3' + VERSION_VOIX};
  const ctrl = new AbortController();
  const charger = async () => {
    const r = await fetch(c.url, {signal:ctrl.signal});
    if (!r.ok || !AC) return null;
    const ab = await r.arrayBuffer();
    const b = await new Promise((ok,ko) => AC.decodeAudioData(ab,ok,ko));
    return b.duration > .08 && b.duration < 25 ? b : null;
  };
  c.pret = borne(charger(), 3400, () => ctrl.abort()).then(b => {
    if (!b && cache.get(id) === c) cache.delete(id);
    return c.buf = b;
  });
  cache.set(id,c);
  if (cache.size > 18) cache.delete(cache.keys().next().value);
  return c;
}
const repli = {
  admis:'admis_17', refoule:'refoule_03',
  normal: (PACK?.phrases || []).find(([t]) => t.startsWith('Le mercato est ouvert !'))?.[2] || 'admis_17',
  merci: (PACK?.phrases || []).find(([t]) => t === 'Merci beaucoup !')?.[2]
};
function reservesVoix() {
  for (const id of [...Object.values(repli),'nina-secours','nina-bienvenue','nina-merci']) chargerClip(id,true);
}
function idsPour(texte, ton, genre, opt) {
  const morceaux = (opt && opt.morceaux) || [texte];
  const phrase = morceaux.map(m => clipPour(m, ton, genre));
  if (phrase.some(id => !id)) return [];
  const nom = opt && opt.qui && ton !== 'lit' ? clipNom(opt.qui) : null;
  return phrase.length ? (nom ? [nom, ...phrase] : phrase) : [];
}
function preparerClip(texte, ton, genre, qui) { if (voixDedePrete()) { chargerClip(clipNom(qui)); chargerClip(clipPour(texte, ton, genre)); } }
// Un délai coupe réellement la source. Une vieille prise ne redémarre jamais sur le prochain dialogue.
// Le temps audio peut avancer moins vite que l'horloge murale sous charge.
// Un délai fixe coupait les fins de mots et faisait redémarrer les prises.
function gardeLecture(ac, debut, duree, fin) {
  let precedent=debut, fige=0;
  const limite=performance.now()+duree*3500+5000;
  return setInterval(() => {
    const t=ac.currentTime;
    if (ac !== AC || ac.state==='closed' || performance.now()>limite) return fin(false);
    if (t >= debut+duree+.12) return fin(true);
    fige = t-precedent < .02 ? fige+1 : 0;
    precedent=t;
    if (fige===1) reveillerSon();
    if (fige>=3) fin(false);
  },800);
}
async function lireTampon(b, canal, debut, signal) {
  if (!b || signal?.aborted || !await moteurPret() || signal?.aborted) return false;
  const ac = AC;
  return new Promise(resolve => {
    let source, garde, fini = false;
    const annuler = () => fin(false);
    const fin = ok => {
      if (fini) return;
      fini = true; clearInterval(garde); signal?.removeEventListener("abort",annuler);
      if (source) {
        source.onended = null;
        try { source.stop(); source.disconnect(); } catch (_) {}
      }
      resolve(ok);
    };
    try {
      source = ac.createBufferSource(); source.buffer = b;
      const f = ac.createGain(), t = ac.currentTime;
      f.gain.setValueAtTime(0,t); f.gain.linearRampToValueAtTime(.9,t+.008);
      f.gain.setValueAtTime(.9,t+b.duration-.04); f.gain.linearRampToValueAtTime(0,t+b.duration);
      source.connect(f).connect(dest(canal));
      source.onended = () => fin(ac === AC && ac.currentTime >= t + b.duration - .06);
      garde = gardeLecture(ac,t,b.duration,fin);
      signal?.addEventListener('abort',annuler,{once:true});
      source.start(); debut();
    } catch (_) { fin(false); }
  });
}
async function jouerClips(ids, texte, ton, genre, opt) {
  const admis = opt?.admis;
  // Les phrases dynamiques de la coupe et du chronomètre sont lues en entier par Nina.
  if (genre !== 'verdict' && ton !== 'lit' && (!ids.length || ids.some(id => /^g_/.test(id))) && speakerActif())
    return direMicro(texte);
  return auMicro(async (signal, tache) => {
    const coach = $('coach');
    const voix = async id => (id && await chargerClip(id).pret);
    const composants = ids.filter(id => !id.startsWith('n_'));
    let fichiers = await Promise.all(composants.map(voix));
    if (signal.aborted) return false;
    // Nina a déjà prononcé le pseudo. N'afficher que les mots contenus dans les MP3 du coach.
    let phrase = opt?.morceaux && !ids[0]?.startsWith('n_') ? opt.morceaux.join(' ') : texte;
    if (!fichiers.length || fichiers.some(b => !b) || (genre === 'verdict' && composants.some(id => !textesMP3.has(id)))) {
      santeAudio.secours++;
      const id = genre === 'verdict' ? (admis ? repli.admis : repli.refoule)
        : opt?.cadeau ? repli.merci : /recalé/i.test(texte) ? repli.refoule : repli.normal;
      fichiers = [await voix(id)]; phrase = textesMP3.get(id);
    } else if (ids[0]?.startsWith('n_')) {
      const prenom = await voix(ids[0]); if (prenom) fichiers.unshift(prenom);
    }
    if (signal.aborted || (opt?.match && !valide(opt))) return false;
    if (!phrase || !fichiers[0]) { santeAudio.incidents++; return false; }
    const effacer = () => coach.classList.remove('parle');
    signal.addEventListener('abort',effacer,{once:true});
    try {
      for (let i=0; i<fichiers.length; i++) {
        const affiche = () => {
          if (!i && ton !== 'lit') bulle(phrase, ton === 'crie' || opt?.gros);
          coach.classList.add('parle'); if (tache) tache.parle = true; // déjà audible : un joueur qui arrive ne le coupe plus en plein mot

        };
        if (!await lireTampon(fichiers[i],'voix',affiche,signal)) {
          if (signal.aborted) return false;
          santeAudio.incidents++; verifierSon();
          if (!await lireTampon(fichiers[i],'voix',affiche,signal)) return false;
        }
        coach.classList.remove('parle');
      }
      return true;
    } finally { if (!signal.aborted) effacer(); }
  }, genre === 'verdict' ? 'verdict' : opt?.appel ? 'appel' : opt?.cadeau ? 'annonce' : 'ambiance',
     genre === 'verdict' ? {validite:2000, max:9500} : opt?.validite ? {validite:opt.validite, max:opt.max || 18000} : undefined);
}
// ton : 'crie', 'fache', 'content', 'lit' ou rien ; genre 'verdict' pour la réponse de Dédé à une fiche
// opt.qui : le spectateur (Dédé dit son prénom avant) ; opt.morceaux : la phrase en plusieurs bouts enregistrés
function parler(texte, spectateur, ton, genre, opt) {
  const crie = ton === 'crie' || ton === 'choc';
  if (voixDedePrete()) {
    // Quand il crie : il devient rouge, tremble et siffle, et lit sa réponse avec sa voix normale
    const ids = opt && opt.ids ? opt.ids : idsPour(texte, ton, genre, opt);
    return jouerClips(ids, texte, ton, genre, opt);
  }
  return auMicro(async signal => {
    const p = !spectateur && preparerVoix(texte, ton);
    if (p) {
      try { await jouerVoix(p,texte,signal); return !signal.aborted; }
      catch (_) { if (!signal.aborted) await parlerAppareil(texte,false,crie,true,signal); return false; }
    }
    await parlerAppareil(texte,spectateur,crie,false,signal);
    return !signal.aborted;
  }, genre==='verdict' ? 'verdict' : opt?.appel ? 'appel' : 'ambiance');
}
function parlerAppareil(texte, spectateur, crie, muet, signal) {
  const duree = Math.min(7000, 900 + texte.length * 55);
  const coach = $('coach');
  if (muet || !R.voix || !sonActif || !window.speechSynthesis) {
    if (!spectateur) coach.classList.add('parle');
    signal?.addEventListener('abort',()=>coach.classList.remove('parle'),{once:true});
    return attendre(duree).then(() => { if (!signal?.aborted) coach.classList.remove('parle'); });
  }
  const dit = sansEmoji(texte);
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(dit);
    u.lang = 'fr-FR';
    const v = choisirVoix();
    if (v) u.voice = v;
    u.rate = Number(R.vitesse) * (spectateur ? 1.1 : crie ? 1.12 : 1);
    u.pitch = spectateur ? 1.15 : crie ? 0.8 : 0.95;
    u.volume = 1;
    let fini = false;
    const fin = () => { if (fini) return; fini = true; clearTimeout(t); coach.classList.remove('parle'); res(); };
    function couper() { if (fini) return; fin(); speechSynthesis.cancel(); }
    const t = setTimeout(couper, 2500 + texte.length * 110);
    signal?.addEventListener('abort',couper,{once:true});
    u.onend = fin; u.onerror = fin;
    if (!spectateur) u.onstart = () => { if (!fini) coach.classList.add('parle'); };
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

// ---------- Speaker du stade ----------
// Une deuxième voix, gratuite, fabriquée sur l'appareil : elle peut dire n'importe quel pseudo et n'importe quel pays.
const speakerActif = () => !!window.SPEAKER && R.voix && R.speaker !== false && sonActif && !!AC && !voixIAPrete();
// Pseudo prêt à être dit : « xX_DarkKiller75_Xx » -> « dark killer 75 »
function nomMicro(q) {
  if (!q) return '';
  let p = pseudoParle(q.nom, q.id);
  if (p === 'champion') return '';
  p = p.replace(/([a-zà-ÿ])([A-Z])/g, '$1 $2').replace(/([\p{L}])(\d)/gu, '$1 $2').replace(/(\d)([\p{L}])/gu, '$1 $2');
  p = p.toLowerCase().replace(/(\p{L})\1{2,}/gu, '$1').split(/\s+/).filter(m => !/^x{1,4}$/.test(m)).join(' ').trim();
  // Ne pas réciter les longs identifiants numériques de secours du réseau.
  p = p.replace(/\b\d{5,}\b/g, '').replace(/\s+/g, ' ').trim();
  return p.length >= 2 && propre(p) && !grossier(p) ? p : '';
}
// Le message du spectateur, nettoyé pour être lu : sans émojis, sans lettres répétées, pas trop long
// Le speaker vient d'annoncer le pays : on ne le relit pas dans la candidature (« Algérie, je dribble… » → « je dribble… »)
function oterPays(texte, code) {
  if (!code) return texte;
  const mots = String(texte || '').replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, m => {
    const c = String.fromCharCode(...[...m].map(x => x.codePointAt(0) - 0x1F1E6 + 97));
    return c === code ? ' ' : m;
  }).split(/\s+/).filter(Boolean);
  const cle = k => k.replace(/^(?:l|d|de|du|la|le|les|en|au) /, '');
  const estLui = (k, seul) => INDEX.get(k) === code || INDEX.get(cle(k)) === code || (seul && variantes(cle(k)).some(v => INDEX.get(v) === code));
  // Seulement au début et à la fin du message : au milieu (« je suis algérienne et… »), la phrase reste entière
  const vide = m => !norm(m);
  const auBout = (debut) => {
    for (;;) {
      if (!mots.length) return;
      const idx = debut ? 0 : mots.length - 1;
      if (vide(mots[idx])) { mots.splice(idx, 1); continue; }
      let pris = 0;
      for (let L = Math.min(MAXMOTS, mots.length); L >= 1; L--) {
        const k = norm((debut ? mots.slice(0, L) : mots.slice(-L)).join(' '));
        if (k && estLui(k, L === 1)) { pris = L; break; }
      }
      if (!pris) return;
      if (debut) mots.splice(0, pris); else mots.splice(-pris, pris);
    }
  };
  auBout(true); auBout(false);
  return mots.join(' ').replace(/^[\s,;:.!?\-–—+&|/]+/u, '').trim();
}
function raisonDite(r) {
  let t = sansEmoji(String(r || '')).replace(/(\p{L})\1{2,}/gu, '$1').replace(/([!?.])\1+/g, '$1').replace(/[#@*_~<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.length > 110) t = t.slice(0, 110).replace(/\s+\S*$/, '') + '…';
  return t;
}
// L'appel du joueur : une phrase courte (prête vite), puis sa candidature lue en petits bouts.
// Sur une tablette lente, une longue phrase d'un coup mettait trop de temps à être fabriquée : rien n'était lu.
function decouper(t) {
  const out = [];
  for (let p of t.match(/[^.!?…]+[.!?…]*/g) || [t]) {
    p = p.trim();
    while (p.length > 75) { const i = p.lastIndexOf(' ', 60); const k = i > 20 ? i : 60; out.push(p.slice(0, k).trim()); p = p.slice(k).trim(); }
    if (!p) continue;
    if (out.length && out[out.length - 1].length + p.length < 60) out[out.length - 1] += ' ' + p; else out.push(p);
  }
  return out;
}
// ---------- Nina : la seule voix qui sait dire n'importe quel prénom ou pseudo (Dédé n'a que des phrases enregistrées).
// Elle annonce chaque personne en une phrase courte. Les vannes après verdict existent mais sont coupées par défaut. Jamais d'insulte, ni de moquerie sur l'origine, la religion, le physique, ni sur un mineur. ----------
const VANNES_OUI = [
  n => `${n} dans la place ! Franchement, je m'y attendais pas !`,
  n => `Bravo ${n} ! Dédé a dû avoir un coup de chaud, hein !`,
  n => `${n}, t'as fait fondre le coach, respect !`,
  n => `Sélectionné, ${n} ! Mets tes crampons, on rigole plus !`,
  n => `Ça passe pour ${n} ! Qui l'aurait cru ?`
];
const VANNES_NON = [
  n => `Aïe ${n}, c'est pas passé ! Mais reviens, on t'en veut pas !`,
  n => `Oh ${n}, recalé ! Dédé a pas pitié !`,
  n => `${n}, c'est la loose ! La prochaine fois, un peu plus d'effort !`,
  n => `Pas cette fois, ${n} ! Un tour de vestiaire et on recommence !`,
  n => `Dédé a dit non, ${n} ! Moi je t'aurais pris, hein, mais bon !`
];
const VANNES_FEINTE = [
  n => `${n}, il t'a bien eu avec sa feinte !`,
  n => `Hahaha ${n}, une feinte ! Respire, c'est pour rire !`
];
const choisirNina = (liste, cle) => liste[hachage(cle) % liste.length];
function appelNina(e) {
  // Une phrase courte : « Au tour de <pseudo>. <Pays> ! »
  const nm = nomMicro(e), p = e.pays ? PAR_CODE[e.pays] : '';
  if (!nm) return 'Joueur suivant' + (p ? `. ${p}` : '') + ' !';
  const de = /^[aàâäeéèêëiîïoôöuùûü]/i.test(nm) ? "d'" : 'de ';
  return `Au tour ${de}${nm}` + (p ? `. ${p} !` : ' !');
}
function vannePour(e, admis, feinte) {
  const nm = nomMicro(e); if (!nm) return '';
  return choisirNina(feinte ? VANNES_FEINTE : admis ? VANNES_OUI : VANNES_NON, (feinte ? 'f' : admis ? 'o' : 'n') + e.id)(nm);
}
function lancerVanne(e, admis, feinte) {
  if (!R.vannesNina) return; // les vannes de Nina après le verdict sont coupées par défaut (réglage vannesNina)
  if (arrete || finLive || !speakerActif() || e.tempo === 'court' || verrouillee() || manche.fin - Date.now() < 4000) return;
  const t = vannePour(e, admis, feinte); if (!t) return;
  direMicro(t, false, null, null, null, 'ambiance', { validite: 900, max: 5500 });
}
function morceauxAppel(e) {
  const appel = appelNina(e);
  const r = R.lire && e.raison && !e.grossier ? raisonDite(oterPays(e.raison, e.pays)) : '';
  // Il n'a écrit que son pays : pas besoin de le relire
  const lecture = r && motsHorsPays(r) > 0 ? decouper('Sa candidature : ' + r) : [];
  return [appel, ...lecture];
}
function prechargerMicro(e) {
  if (!speakerActif()) return;
  if (e) { SPEAKER.preparer(morceauxAppel(e)[0],3).catch(()=>{}); return; }
  for (const a of annonces.slice(0, 2)) if (a && a.micro) SPEAKER.preparer(a.micro).catch(() => {});
}
function direMicro(texte, gong, suite, ecrit, terrain, type='annonce', options) {
  if (!texte || !speakerActif()) return Promise.resolve(false);
  if (options?.annonce) options={...options,avant:options.annonce.expire};
  return auMicro(async (signal, tache) => {
    const m = $('micro');
    const effacer = () => m.classList.remove('on');
    signal.addEventListener('abort', effacer, {once:true});
    function afficher(t) {
      if (signal.aborted) return;
      ++frappeur;
      $('bulle').classList.add('ancienne');
      if (terrain) return terrain(t);
      m.querySelector('span').textContent = t;
      m.classList.add('on');
    }
    try {
      if (gong) { son('gong'); await attendre(380); }
      for (const t of [texte,...(suite || [])]) {
        if (signal.aborted) return false;
        const pcm = await borne(SPEAKER.preparer(t,Interventions.niveau[type]), SPEAKER.pret() ? 11000 : 14500);
        if (signal.aborted) return false;
        if (options?.avant && Date.now() >= options.avant) { statsAccueils.obsoletes++; return false; }
        if (pcm && await moteurPret()) {
          if (signal.aborted || (options?.annonce && !valide(options.annonce)) || (options?.avant && Date.now()>=options.avant)) return false;
          const debut = () => { if (tache) tache.parle = true; afficher(t === texte && ecrit || t); };
          const ok = await SPEAKER.jouer(pcm,AC,debut,signal).catch(()=>false);
          if (signal.aborted) return false;
          if (ok) { m.classList.remove('on'); if (tache?.doux) return true; continue; } // un joueur est arrivé pendant la phrase : on la finit, sans enchaîner
        }
        if (signal.aborted) return false;
        santeAudio.incidents++;
        if (type === 'appel' || type === 'accueil' || type==='resultat' || (options?.annonce && !valide(options.annonce))) return false;
        const [id, ligne] = /bienvenue/i.test(t) ? ['bienvenue','Bienvenue au stade ! Écris ton pays et dis-nous pourquoi Dédé doit te choisir !']
          : /cadeau|merci pour/i.test(t) ? ['merci','Merci pour ton cadeau ! Dédé, t’as vu ça ?']
          : ['secours','Une seconde, je règle mon micro. Dédé, à toi !'];
        const b = await chargerClip('nina-' + id,true).pret;
        santeAudio.secours++;
        return await lireTampon(b,'nina',() => afficher(ligne),signal).then(ok => ok && id !== 'secours');
      }
      return true;
    } finally { if (!signal.aborted) effacer(); }
  }, type, options);
}

// ---------- Bruitages ----------
let AC = null, BUS = null;
// Mixeur : 5 voies réglables séparément (voix de Dédé, voix de Nina, musique, bruitages, public) → un seul limiteur final.
// Sans limiteur, la somme voix + musique + bruitages dépassait la limite de l'iPhone (saturation = crépitements).
const VOLS = ['voix', 'nina', 'musique', 'sfx', 'public'];
// Niveaux de base : les voix passent avant tout, les bruitages et le public restent en retrait ; le réglage de chacun va de 0 à 200 % de ce niveau
const BASE = { voix: 1, nina: 1.2, musique: 1, sfx: 0.55, public: 0.5 };
const volDe = k => { const v = Number(R['vol_' + k]); return (isFinite(v) && v >= 0 ? Math.min(2, v) : 1) * BASE[k]; };
let MIX = null;
function mixeur() {
  if (!AC) return null;
  if (!MIX || MIX.ctx !== AC) {
    const m = MIX = { ctx: AC };
    m.master = AC.createGain(); m.master.gain.value = 0.85;
    m.lim = AC.createDynamicsCompressor();
    m.lim.threshold.value = -9; m.lim.knee.value = 6; m.lim.ratio.value = 14; m.lim.attack.value = 0.003; m.lim.release.value = 0.18;
    m.master.connect(m.lim); m.lim.connect(AC.destination);
    m.duck = AC.createGain(); m.duck.connect(m.master); // bruitages et public baissent un peu quand quelqu'un parle
    VOLS.forEach(k => { const g = m[k] = AC.createGain(); g.gain.value = R.muetTout ? 0 : volDe(k); g.connect(k === 'sfx' || k === 'public' ? m.duck : m.master); });
    // Deux sondes en dérivation. Elles ne renvoient rien vers la sortie.
    // Les tampons sont réutilisés et suivent la recréation du contexte sur iOS.
    m.levres = {};
    for (const piste of ['voix', 'nina']) {
      if (!AC.createAnalyser) break;
      try {
        const sonde = AC.createAnalyser();
        sonde.fftSize = 512;
        const signal = new Uint8Array(sonde.fftSize);
        m[piste].connect(sonde);
        let pointe = 0, dernier = 0;
        m.levres[piste] = () => {
          if (AC !== m.ctx || AC.state !== 'running' || R.muetTout) return 0;
          const dt = AC.currentTime - dernier;
          if (dt < .016) return pointe;
          dernier = AC.currentTime;
          sonde.getByteTimeDomainData(signal);
          let energie = 0;
          for (let i=0; i<signal.length; i+=2) energie += (signal[i]-128)**2;
          const rms = Math.sqrt(energie / (signal.length/2)) / 128;
          pointe = Math.max(pointe * Math.exp(-dt * 22), Math.min(1, Math.max(0, (rms-.006)*11)));
          return pointe;
        };
      } catch (_) { /* Animation de base si le navigateur n’a pas de sonde. */ }
    }
  }
  return MIX;
}
const dest = k => { const m = mixeur(); return m ? m[k] : AC.destination; };
function reglerMix() { if (!MIX || !AC) return; VOLS.forEach(k => MIX[k].gain.setTargetAtTime(R.muetTout ? 0 : volDe(k), AC.currentTime, 0.06)); }
const sortie = () => dest('sfx');
// Les timbres « console » (carré, triangle brut) sont adoucis par un filtre : plus de sonnerie de jeu vidéo
function note(f, debut, duree, type, vol, glisse) {
  const o = AC.createOscillator(), g = AC.createGain(), fl = AC.createBiquadFilter();
  type = type || 'sine';
  o.type = type === 'square' ? 'sawtooth' : type;
  fl.type = 'lowpass'; fl.frequency.value = type === 'square' ? 1500 : type === 'sawtooth' ? 2600 : type === 'triangle' ? 3200 : 9000; fl.Q.value = 0.5;
  const t = AC.currentTime + debut;
  o.frequency.setValueAtTime(f, t);
  if (glisse) o.frequency.linearRampToValueAtTime(glisse, t + duree);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
  g.gain.setValueAtTime(vol || 0.2, t + duree * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(fl).connect(g).connect(sortie());
  o.start(t); o.stop(t + duree + 0.05);
}
function bruit(debut, duree, vol, freq, montee) {
  const n = Math.floor(AC.sampleRate * duree), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const x = i / n;
    const env = montee ? Math.sin(Math.PI * x) : (1 - x) ** 3;
    d[i] = (Math.random() * 2 - 1) * env;
  }
  const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
  f.type = montee ? 'bandpass' : 'lowpass'; f.frequency.value = Math.min(freq || 900, montee ? 3200 : 4500); f.Q.value = montee ? 0.6 : 0.8; // jamais de souffle aigu : c'est lui qui crépite
  g.gain.value = vol;
  s.buffer = b; s.connect(f).connect(g).connect(sortie()); s.start(AC.currentTime + debut);
}
// Sifflet d'arbitre : note aiguë qui roule
function sifflet(debut, duree) {
  const o = AC.createOscillator(), lfo = AC.createOscillator(), prof = AC.createGain(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = 2900;
  lfo.frequency.value = 32; prof.gain.value = 180;
  lfo.connect(prof).connect(o.frequency);
  const t = AC.currentTime + debut;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
  g.gain.setValueAtTime(0.16, t + duree - 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortie());
  o.start(t); lfo.start(t); o.stop(t + duree + 0.05); lfo.stop(t + duree + 0.05);
}
function son(nom, n) {
  if (!R.sons || !sonActif) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    if (nom === 'tampon') { bruit(0, 0.18, 0.9); note(90, 0, 0.2, 'sine', 0.5); }
    if (nom === 'admis') { sifflet(0.2, 0.18); note(660, 0.45, 0.18, 'triangle'); note(880, 0.6, 0.3, 'triangle'); bruit(0.4, 1.6, 0.5, 1100, true); }
    // Trombone triste : « wah wah wah waaah »
    if (nom === 'refoule') [[392, 0.3], [370, 0.3], [349, 0.3], [330, 0.9]].reduce((t, [f, d], i) => {
      note(f, t, d, 'sawtooth', 0.09, i === 3 ? 310 : 0); note(f / 2, t, d, 'triangle', 0.08); return t + d + 0.04;
    }, 0.25);
    if (nom === 'cadeau') [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.07, 0.25, 'triangle', 0.15));
    if (nom === 'combo') [0, 1, 2].forEach(i => { note(520 * (1 + (n || 2) * 0.12) * (1 + i * 0.26), i * 0.06, 0.2, 'triangle', 0.11); note(1040 * (1 + (n || 2) * 0.12) * (1 + i * 0.26), i * 0.06, 0.1, 'sine', 0.04); });
    if (nom === 'sifflet') { sifflet(0, 0.22); sifflet(0.32, 0.5); }
    if (nom === 'final') { sifflet(0, 0.25); sifflet(0.4, 0.25); sifflet(0.8, 1.1); bruit(1.6, 2.6, 0.7, 1000, true); }
    if (nom === 'foule') bruit(0, 2.4, 0.7, 1000, true);
    // Danse : un petit groove funk (basse ronde + coups de main + clap) à la place de l'ancien air « console »
    if (nom === 'danse') { for (let i = 0; i < 10; i++) { const t = i * 0.17; if (i % 2 === 0) { note(110, t, 0.16, 'sine', 0.5, 62); bruit(t, 0.05, 0.25, 3000); } else bruit(t, 0.07, 0.3, 1800); note([196, 233, 262, 233, 196][i >> 1] * 1, t, 0.14, 'triangle', 0.09); } if (window.SONS2) SONS2.applaus(0.6); }
    // Gros cadeau : coup de cymbale + chute, fanfare + foule, malaise (« piouuu » + bonk)
    if (nom === 'choc') { note(1400, 0, 0.45, 'sawtooth', 0.08, 140); note(55, 0, 0.7, 'sine', 0.6); bruit(0, 1.4, 0.7, 6000); bruit(0.05, 0.9, 0.5, 700); }
    if (nom === 'fanfare') { [523, 659, 784, 1047].forEach((f, i) => { note(f, i * 0.12, 0.22, 'sawtooth', 0.05); note(f / 2, i * 0.12, 0.22, 'triangle', 0.08); }); [523, 659, 784, 1047].forEach(f => note(f, 0.5, 1.1, 'triangle', 0.07)); bruit(0.2, 3.2, 0.9, 1000, true); sifflet(0.5, 0.2); sifflet(0.8, 0.2); }
    if (nom === 'malaise') { note(1300, 0, 1.3, 'sine', 0.18, 180); note(90, 1.35, 0.25, 'sine', 0.6); bruit(1.35, 0.2, 0.6, 400); }
    if (nom === 'telephone') [0, 0.45].forEach(t => { for (let i = 0; i < 6; i++) note(1350 + (i % 2) * 180, t + i * 0.055, 0.05, 'square', 0.05); });
    if (nom === 'doudou') for (let i = 0; i < 16; i++) {
      const t = i * 0.2;
      bruit(t, 0.03, i % 2 ? 0.1 : 0.16, 7000);
      if (i % 4 === 0) note(130, t, 0.16, 'sine', 0.55, 45);
      if (i === 4 || i === 12) bruit(t, 0.09, 0.45, 1800);
      const basse = { 0: 98, 3: 98, 6: 131, 8: 110, 11: 110, 14: 147 }[i];
      if (basse) note(basse, t, 0.17, 'triangle', 0.22);
      const air = { 4: 659, 5: 587, 6: 494, 7: 587, 12: 659, 13: 784, 14: 659, 15: 587 }[i];
      if (air) note(air, t, 0.13, 'square', 0.05);
    }
    if (nom === 'tir') { bruit(0, 0.08, 0.9, 2500); note(80, 0, 0.15, 'sine', 0.6); bruit(0.5, 1.2, 0.5, 900, true); }
    if (nom === 'gong') { note(784, 0, 0.9, 'sine', 0.16); note(622, 0.32, 1.1, 'sine', 0.16); note(1568, 0, 0.5, 'sine', 0.03); }
    if (nom === 'miam') { [0, 0.16, 0.32].forEach(t => bruit(t, 0.07, 0.7, 1100)); note(196, 0.5, 0.45, 'triangle', 0.14, 262); }
    if (nom === 'colere') { note(70, 0, 0.18, 'sine', 0.7); bruit(0, 0.14, 0.8, 300); note(147, 0.08, 0.6, 'sawtooth', 0.11, 98); note(110, 0.08, 0.6, 'square', 0.06, 73); bruit(0.25, 1.6, 0.55, 420, true); }
    if (nom === 'roulement') { for (let i = 0; i < 16; i++) bruit(i * 0.05, 0.06, 0.25 + i * 0.03, 700); note(196, 0.8, 0.25, 'triangle', 0.18); }
    if (window.SONS2 && SONS2[nom]) SONS2[nom](n);
  } catch (e) { /* audio indisponible */ }
}

// ---------- Connexion au live ----------
// TikFinity sur ordinateur, ou un service en ligne (tik.tools, Euler Stream) pour jouer depuis une tablette
const SOURCES = { tikfinity: 'TikFinity', tiktools: 'tik.tools', euler: 'Euler Stream' };
const nomSource = () => SOURCES[R.source] || 'TikFinity';
const enLigne = () => R.source === 'tiktools' || R.source === 'euler';
function adresseLive() {
  const u = encodeURIComponent(String(R.pseudo).replace(/^@/, '').trim());
  const k = encodeURIComponent(String(R.cleLive).trim());
  if (R.source === 'tiktools') return `wss://api.tik.tools?uniqueId=${u}&apiKey=${k}`;
  if (R.source === 'euler') return `wss://ws.eulerstream.com?uniqueId=${u}&apiKey=${k}&features.bundleEvents=true&features.rawMessages=false`;
  return R.ws;
}
let ws = null, essais = 0, connT = 0, recus = 0, dernierRecu = 0, dernierEtat = '';
function etat(t, ok) {
  dernierEtat = t;
  $('r-etat').textContent = t;
  $('r-etat').style.color = ok ? '#18904a' : '#c1121f';
  const b = $('bandeau');
  if (DEMO) { b.textContent = 'MODE DÉMO · spectateurs simulés'; b.className = 'on'; return; }
  b.textContent = nomSource() + (ok ? ' connecté' : ' non connecté');
  b.className = ok ? 'on ok' : 'on';
  if (ok) setTimeout(() => { if (ws && ws.readyState === 1) b.className = ''; }, 3000);
}
const FERMETURES = {
  4401: 'clé refusée : vérifie ta clé (ou ton essai gratuit est fini)',
  4403: 'cette clé n\'a pas accès (abonnement ?)',
  4404: 'tu n\'es pas en live pour l\'instant',
  4429: 'trop de connexions en même temps',
  4555: 'durée maximale de connexion atteinte'
};
function connecter() {
  if (arrete) return;
  if (DEMO) { etat('mode démo (pas de connexion)', true); return; }
  clearTimeout(connT);
  if (enLigne() && (!String(R.pseudo).trim() || !String(R.cleLive).trim())) { etat('écris ton pseudo TikTok et ta clé ' + nomSource() + ' dans les réglages'); return; }
  let moi;
  try { moi = ws = new WebSocket(adresseLive()); } catch (e) { etat('adresse invalide'); return; }
  etat('connexion à ' + nomSource() + '…');
  const garde = setTimeout(() => { if (moi === ws && moi.readyState === 0) moi.close(); },12000);
  moi.onopen = () => { clearTimeout(garde); if (moi !== ws) return; essais = 0; etat('connecté', true); };
  moi.onclose = ev => {
    clearTimeout(garde);
    if (moi !== ws) return;
    const bloquant = ev.code === 4401 || ev.code === 4403;
    essais++;
    const delai = !enLigne() ? 3000 : ev.code === 4404 ? 20000 : Math.min(30000, 3000 * essais);
    etat((FERMETURES[ev.code] || 'non connecté') + (bloquant ? '' : ', nouvel essai dans ' + Math.round(delai / 1000) + ' s'));
    if (!bloquant) connT = setTimeout(connecter, delai);
  };
  moi.onerror = () => {};
  moi.onmessage = m => {
    if (moi !== ws || typeof m.data !== 'string') return;
    let o;
    try { o = JSON.parse(m.data); } catch (e) { return; }
    try { recevoirBrut(o); } catch (e) { console.warn(e); }
  };
}
function reconnecter() {
  if (!lance) return;
  const ancien = ws;
  ws = null;
  if (ancien) try { ancien.close(); } catch (e) { /* rien */ }
  essais = 0;
  connecter();
}
// Les services n'emploient pas tous les mêmes noms : on les ramène à ceux de TikFinity
const TYPES = {
  comment:'chat', join:'member', WebcastChatMessage: 'chat', WebcastGiftMessage: 'gift', WebcastLikeMessage: 'like', WebcastMemberMessage: 'member',
  WebcastSubNotifyMessage: 'subscribe', WebcastRoomUserSeqMessage: 'roomUser', roomUserSeq: 'roomUser'
};
// Journal des messages reçus (dans les réglages) : pour vérifier que tout le monde arrive bien jusqu'au jeu
const JOURNAL = [], TYPES_RECUS = {}, messagesVus = new Set();
function noter(type, d, res) {
  const u = (d && (d.user || d)) || {};
  const qui = String(u.nickname || u.uniqueId || u.userId || '?').slice(0, 28);
  const txt = type === 'chat' ? String(d.comment || d.content || '') : type === 'gift' ? String(d.giftName || (d.giftDetails || {}).giftName || 'cadeau') : '';
  JOURNAL.unshift({ h: new Date().toLocaleTimeString('fr-FR'), type, qui, txt: txt.slice(0, 60), res: res || '' });
  if (JOURNAL.length > 40) JOURNAL.pop();
  if ($('reglages').classList.contains('on')) majJournal();
}
const NOMS_TYPES = { chat: 'commentaire', member: 'arrivée', gift: 'cadeau', follow: 'abonné', share: 'partage', subscribe: 'abonnement' };
function majJournal() {
  const el = $('r-journal');
  if (!el) return;
  const types = Object.entries(TYPES_RECUS).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${NOMS_TYPES[t] || t} ×${n}`).join(' · ');
  el.textContent = (types ? 'Reçu : ' + types + '\n\n' : '') + (JOURNAL.length ? JOURNAL.map(j =>
    `${j.h}  ${NOMS_TYPES[j.type] || j.type} · ${j.qui}${j.txt ? ' : « ' + j.txt + ' »' : ''}${j.res ? '\n        → ' + j.res : ''}`).join('\n') : 'Rien reçu pour l\'instant.');
}
function recevoirBrut(o) {
  if (!o) return;
  if (Array.isArray(o)) { o.forEach(recevoirBrut); return; }
  if (Array.isArray(o.messages)) { o.messages.forEach(recevoirBrut); return; }
  let type = String(o.event || o.type || o.method || '');
  const d = o.data || o;
  if (!d || typeof d !== 'object') return;
  type = TYPES[type] || type;
  const mid = d.common?.msgId || d.msgId || o.msgId;
  if (mid && String(mid)!=='0' && ['chat','gift','member','like','follow','share','subscribe','WebcastSocialMessage'].includes(type)) {
    const k=type+':'+mid;
    if (messagesVus.has(k)) { suivi.doublons++; return; }
    messagesVus.add(k);
    if (messagesVus.size>1500) messagesVus.delete(messagesVus.values().next().value);
  }
  if (/social/i.test(type)) {
    // Follow ou partage : on regarde le texte affiché par TikTok (Euler Stream envoie aussi des champs « followCount » à chaque fois)
    const c = d.common || {};
    let t = JSON.stringify([d.displayType, d.label, d.action, c.displayText, c.describe, o.label]).toLowerCase();
    if (!/follow|share/.test(t)) t = JSON.stringify(Object.assign({}, d, { user: null })).replace(/"\w+":/g, '').toLowerCase();
    type = /follow/.test(t) ? 'follow' : /share/.test(t) ? 'share' : '';
  }
  if (!type) return;
  recus++; dernierRecu = Date.now();
  TYPES_RECUS[type] = (TYPES_RECUS[type] || 0) + 1;
  // Tout ce qui n'est ni un like ni le compteur de spectateurs est noté (un commentaire est noté avec ce que le jeu en a fait)
  if (type !== 'chat' && type !== 'like' && type !== 'roomUser' && (NOMS_TYPES[type] || /chat|comment|emote/i.test(type))) noter(type, d);
  recevoir(type, d);
}

// ---------- Mode démo ----------
const FAUX = ['lina.dz', 'yanis_213', 'sarah.bzh', 'mamadou221', 'ines_tn', 'kevin.bx', 'fatou.civ', 'rayan_212', 'chloe.ch', 'ibra.mali',
  'nour.lb', 'lucas.be', 'aya.cmr', 'mehdi_13', 'emma.qc', 'samir.dz', 'awa.sn', 'hugo.paris', 'salma.ma', 'junior243', 'zineb.mtl', 'moussa.gn'];
const PHRASES = [
  'Maroc ! je fais des petits ponts à tout le quartier', '🇩🇿 je ramène des makrouts pour tout le vestiaire', 'France, je suis le meilleur gardien de ma cité',
  'Sénégal, je cours plus vite que le bus', 'Tunisie parce que ma mère dit que je suis le meilleur', 'Belgique, je tire les penaltys les yeux fermés',
  'Côte d\'Ivoire je fais la meilleure célébration du monde', 'Cameroun', 'Suisse, je promets de ne jamais faire de faute', 'Algérie !!! 213 je suis né avec un ballon',
  'Canada, je joue même dans la neige', 'Mali je mets des lucarnes à l\'entraînement', 'Liban, je veux juste être sur la photo d\'équipe',
  'RDC je suis le roi de la danse après les buts', 'Maroc 212 je suis venu pour le tajine du vestiaire', 'Guinée parce que t\'as une belle moustache coach',
  'Haïti je ramène l\'ambiance dans les tribunes', 'Espagne, je fais des passes de 40 mètres', 'Comores, je suis le plus rapide de ma famille', 'Portugal je sais faire des retournés',
  'Italie je défends comme un mur', 'Algérie je joue arrière gauche et droit en même temps', 'Tunisie je fais des jongles avec une orange', 'Brésil, je veux juste dormir sur le banc'
];
// Réponses des faux spectateurs après leur verdict (pour voir la répartie de Dédé)
const REPONSES = {
  refoule: ['pourquoi ??', 'c\'est injuste 😭', 'stp dédé une chance', 'arnaque !!', 'dédé t\'es nul', 'mdr ok', 'pk moi', 'vieux chauve va', 'snif'],
  admis: ['merci coach !!', 'yesss', 'je savais', 'let\'s go', 'trop content']
};
const CADEAUX = [['Rose', 1], ['Rose', 1], ['Rose', 1], ['Cœur avec les doigts', 5], ['Donut', 30], ['Chapeau et moustache', 99], ['Galaxie', 1000]];
function fauxUser(avecPays) {
  if (avecPays) {
    const l = [...SPECT.values()].filter(v => v.pays && FAUX.includes(v.id));
    if (l.length) { const v = tirer(l); return { uniqueId: v.id, nickname: v.nom }; }
  }
  const id = tirer(FAUX);
  return { uniqueId: id, nickname: id };
}
function cadeauDemo(nom, d) {
  recevoir('gift', { ...fauxUser(true), giftName: nom, diamondCount: d, repeatCount: 1 + (d === 1 ? Math.floor(Math.random() * 5) : 0), giftType: 2 });
}
function simuler(type) {
  if (type === 'com') {
    const u = fauxUser(), v = SPECT.get(u.uniqueId), ph = tirer(PHRASES), c = trouverPays(ph);
    recevoir('chat', { ...u, comment: v && v.pays && c && c !== v.pays ? PAR_CODE[v.pays] + ' ' + oterPays(ph, c) : ph });
  }
  if (type === 'rose') recevoir('gift', { ...fauxUser(true), giftName: 'Rose', diamondCount: 1, repeatCount: 1, giftType: 1, repeatEnd: true });
  if (type === 'moyen') cadeauDemo('Donut', 30);
  if (type === 'mercato') cadeauDemo('Chapeau et moustache', 99);
  if (type === 'gros') cadeauDemo('Galaxie', 1000);
  if (type === 'enorme') cadeauDemo('Lion', 29999);
  if (type === 'waouh') cadeauDemo('Couronne', 299);
  if (type === 'likes') recevoir('like', { ...fauxUser(), likeCount: 200 });
  if (type === 'suivi') recevoir('follow', fauxUser());
  if (type === 'fin') { manche.fin = Date.now(); tic(); }
  if (type === 'conteste') {
    const l = [...SPECT.values()].filter(v => v.juge && Date.now() - v.juge.t < 60000);
    const v = l.length ? tirer(l) : null;
    if (v) recevoir('chat', { uniqueId: v.id, nickname: v.nom, comment: tirer(REPONSES[v.juge.verdict] || REPONSES.refoule) });
  }
  if (type === 'grossier') recevoir('chat', { ...fauxUser(), comment: 'ta race le coach' });
}
const PAYS_DEMO_RAPIDE = ['Maroc', '🇲🇦', 'Belgique', '🇧🇪', 'France', '🇫🇷', 'Italie', '🇮🇹', 'Brésil', '🇧🇷', 'Sénégal', '🇸🇳', 'Algérie', '🇩🇿', 'Tunisie', '🇹🇳', 'Portugal', '🇵🇹', 'Espagne', '🇪🇸', 'Israël', '🇮🇱', 'Palestine', '🇵🇸', 'Japon', '🇯🇵', 'Argentine', '🇦🇷', 'Cameroun', '🇨🇲', 'Canada', '🇨🇦', 'Côte d\'Ivoire', '🇨🇮', 'Turquie', '🇹🇷', 'Allemagne', '🇩🇪', 'Angleterre', '🇬🇧'];
let compteurDemo = 0;
function simulerCandidat(texte, forcerAdmis) {
  const n = ++compteurDemo;
  const id = 'sim_' + n + '_' + Math.floor(Math.random() * 999);
  const noms = ['karim', 'lina', 'yanis', 'sarah', 'mamadou', 'ines', 'lucas', 'fatou', 'rayan', 'chloe', 'dan', 'nour', 'sofiane', 'maya', 'theo', 'amina'];
  const nom = noms[n % noms.length] + '_' + (10 + (n % 89));
  const msg = String(texte || '').trim() || PAYS_DEMO_RAPIDE[n % PAYS_DEMO_RAPIDE.length];
  if (typeof forcerAdmis === 'boolean') prochainVerdictDemo = forcerAdmis;
  recevoir('chat', { uniqueId: id, nickname: nom, comment: msg, msgId: 'demo_' + Date.now() + '_' + n }, typeof forcerAdmis === 'boolean' ? { forcerAdmis } : undefined);
  majD2File();
  return { id, nom, msg };
}
function simuler100() {
  const base = Date.now();
  for (let i = 0; i < 100; i++) {
    const pays = PAYS_DEMO_RAPIDE[i % PAYS_DEMO_RAPIDE.length];
    const uid = 'rafale_' + base + '_' + i;
    recevoir('chat', { uniqueId: uid, nickname: 'fan_' + (i + 1), comment: pays, msgId: 'raf_' + base + '_' + i });
    if (i % 20 === 0) {
      // doublon de transport volontaire : doit être ignoré !
      recevoir('chat', { uniqueId: uid, nickname: 'fan_' + (i + 1), comment: pays, msgId: 'raf_' + base + '_' + i });
    }
  }
  majD2File();
  return file.length;
}
function simulerNinaDede() {
  const banc = window.ANIMATEUR && window.ANIMATEUR.banc;
  const l = (banc && banc.length) ? banc : ((window.REPLIQUES && REPLIQUES.chamailleries && REPLIQUES.chamailleries.sk) || []);
  if (!l.length) return false;
  const sk = tirer(l);
  annonces.unshift({ sketch: sk, demoForce: true, expire: Date.now() + 45000 });
  reveilJoueur?.();
  if (courant && $('b-qui')) $('b-qui').textContent = 'Nina arrive après ce verdict…';
  return true;
}
function simulerCadeauSpontane() {
  const [nom, d] = tirer([['Rose', 1], ['Donut', 30], ['Cœur avec les doigts', 5], ['Chapeau et moustache', 99]]);
  const u = fauxUser(true);
  recevoir('gift', { ...u, giftName: nom, diamondCount: d, repeatCount: 1, giftType: 1, repeatEnd: true, msgId: 'gift_' + Date.now() + '_' + Math.random() });
  return { nom, d };
}
function setRythme(mode) {
  if (!RYTHMES_ORDRE.includes(mode)) return rythmeMode;
  rythmeMode = mode;
  MOTEUR?.setRythme(mode);
  const bt = $('dd-rythme'); if (bt) bt.textContent = '⏱ ' + libelleRythme(mode);
  majD2File();
  if (!courant) majD2Card(null);
  return rythmeMode;
}
function initDemoDock() {
  const dock = $('demo-dock'); if (!dock || !DEMO) return;
  const tog = $('dd-toggle');
  if (tog) tog.addEventListener('click', () => {
    const r = dock.classList.toggle('reduit');
    tog.textContent = r ? 'Tests ▲' : 'Masquer ▼';
    tog.setAttribute('aria-expanded', String(!r));
    requestAnimationFrame(ajuster);
  });
  setTimeout(ajuster, 80);
  const form = $('dd-form'), inp = $('dd-input');
  if (form && inp) form.addEventListener('submit', ev => {
    ev.preventDefault();
    const val = inp.value.trim();
    if (!val) return;
    simulerCandidat(val);
    inp.value = '';
    inp.blur();
  });
  document.querySelectorAll('[data-dd-pays]').forEach(b => b.addEventListener('click', () => {
    if (!sonActif) activerSon();
    simulerCandidat(b.dataset.ddPays);
  }));
  $('dd-burst')?.addEventListener('click', () => { if (!sonActif) activerSon(); simuler100(); });
  $('dd-oui')?.addEventListener('click', () => {
    if (!sonActif) activerSon();
    if (file.length) prochainVerdictDemo = true;
    else simulerCandidat('', true);
  });
  $('dd-non')?.addEventListener('click', () => {
    if (!sonActif) activerSon();
    if (file.length) prochainVerdictDemo = false;
    else simulerCandidat('', false);
  });
  $('dd-nina')?.addEventListener('click', () => { if (!sonActif) activerSon(); simulerNinaDede(); });
  $('dd-gift')?.addEventListener('click', () => { if (!sonActif) activerSon(); simulerCadeauSpontane(); });
  $('dd-rythme')?.addEventListener('click', () => {
    const next = RYTHMES_ORDRE[(RYTHMES_ORDRE.indexOf(rythmeMode) + 1) % RYTHMES_ORDRE.length];
    setRythme(next);
  });
  $('dd-pause')?.addEventListener('click', e => {
    const on = !(window.SELECTION && window.SELECTION.pause);
    if (window.SELECTION) window.SELECTION.pause = on;
    MOTEUR?.pause(on);
    e.currentTarget.textContent = on ? '▶ Reprendre' : '⏸ Pause';
  });
  $('dd-son')?.addEventListener('click', e => {
    if (!sonActif) { activerSon(); e.currentTarget.textContent = '🔊 Son ON'; return; }
    R.muetTout = !R.muetTout; sauverReglages(); reglerMix();
    e.currentTarget.textContent = R.muetTout ? '🔇 Muet' : '🔊 Son ON';
  });
}
function demoAuto() {
  initDemoDock();
  // En mode démo : quelques candidatures réalistes au démarrage pour voir Dédé en action,
  // puis la propriétaire pilote tout librement avec les boutons tactiles iPhone.
  setTimeout(() => { if (DEMO && !file.length && !courant) simulerCandidat('Maroc'); }, 900);
  setTimeout(() => { if (DEMO && file.length < 3) simulerCandidat('🇧🇪'); }, 2200);
  setTimeout(() => { if (DEMO && file.length < 4) simulerCandidat('France'); }, 3600);
  const cycle = () => {
    if (window.SELECTION && (window.SELECTION.calme || window.SELECTION.pause)) { setTimeout(cycle, 2500); return; }
    if (tirs) for (let k = 0; k < 2; k++) { const u = fauxUser(true); recevoir('chat', { ...u, comment: tirer(['1', '2', '3']) }); }
    else if (file.length < 2) simulerCandidat();
    setTimeout(cycle, 6500);
  };
  setTimeout(cycle, 9000);
}

// ---------- Panneau de réglages ----------
function montrerBlocs() {
  const ligne = $('r-source').value !== 'tikfinity';
  $('r-bloc-pc').hidden = ligne;
  $('r-bloc-ligne').hidden = !ligne;
  $('r-bloc-voixia').hidden = !$('r-voixia').checked;
}
function remplirReglages() {
  $('r-ws').value = R.ws; $('r-demo').checked = DEMO;
  $('r-source').value = R.source; $('r-pseudo').value = R.pseudo; $('r-clelive').value = R.cleLive;
  $('r-voixia').checked = R.voixIA; $('r-clevoix').value = R.cleVoix; $('r-voixid').value = R.voixId; $('r-modelevoix').value = R.modeleVoix;
  montrerBlocs();
  $('r-voix').checked = R.voix; $('r-voixdede').checked = R.voixDede; $('r-speaker').checked = R.speaker !== false; $('r-lire').checked = R.lire; $('r-vitesse').value = R.vitesse; $('r-sons').checked = R.sons; $('r-ambiance').checked = R.fond === true;
  $('r-cle').value = R.cle; $('r-modele').value = R.modele; $('r-nom').value = R.nom; $('r-manche').value = R.manche;
  $('r-likes').value = R.likes; $('r-rejouer').value = R.rejouer; $('r-taux').value = R.taux;
}
function lireReglages() {
  R.ws = $('r-ws').value.trim() || DEFAUTS.ws;
  R.source = $('r-source').value;
  R.pseudo = $('r-pseudo').value.trim().replace(/^@/, '');
  R.cleLive = $('r-clelive').value.trim();
  R.voixIA = $('r-voixia').checked;
  R.cleVoix = $('r-clevoix').value.trim();
  R.voixId = $('r-voixid').value.trim();
  R.modeleVoix = $('r-modelevoix').value;
  if (R.voixIA) { voixIAPause = 0; voixRapide = false; }
  R.voix = $('r-voix').checked; R.voixDede = $('r-voixdede').checked; R.speaker = $('r-speaker').checked; R.lire = $('r-lire').checked; R.sons = $('r-sons').checked; R.fond = $('r-ambiance').checked; if (lance) { if (R.fond && R.sons) lancerAmbiance(); else couperAmbiance(); }
  R.vitesse = Math.min(1.6, Math.max(0.6, Number($('r-vitesse').value) || 1.05));
  R.voixNom = $('r-voixnom').value;
  R.cle = $('r-cle').value.trim(); R.modele = $('r-modele').value;
  R.nom = $('r-nom').value.trim() || DEFAUTS.nom;
  R.manche = Math.min(30, Math.max(1, Math.round(Number($('r-manche').value) || 5)));
  R.likes = Math.max(50, Number($('r-likes').value) || 1000);
  R.rejouer = Math.max(0, Number($('r-rejouer').value) || 0);
  R.taux = Math.min(100, Math.max(0, Number($('r-taux').value) || 0));
  sauverReglages();
}
$('reglages').addEventListener('change', e => {
  if (e.target.id === 'r-demo') {
    R.demo = e.target.checked; sauverReglages(); location.reload(); return;
  }
  const ancien = adresseLive(), dureeAvant = dureeManche();
  if (e.target.id === 'r-source') changerCle();
  lireReglages();
  montrerBlocs();
  if (e.target.id === 'r-likes' && !DEMO) { objectif = R.likes; majObjectif(); }
  if (e.target.id === 'r-manche' && !finLive && !manche.rush) {
    // Ajouter le delta sans effacer le temps joué ni les points.
    const t=Date.now();
    if (manche.phase==='attente') manche.duree=dureeManche();
    if (manche.phase==='jeu') {
      manche.fin=Math.max(t+30000, manche.fin+dureeManche()-dureeAvant);
      manche.duree=dureeManche();
    }
    if (manche.fin-t>60000) manche.alerte=false;
    majChrono(manche.fin-t);
  }
  if (adresseLive() !== ancien) reconnecter();
  $('b-qui').textContent = R.nom + ' · sélectionneur';
});
// Deux services ne doivent jamais partager leur clé par erreur.
let sourceEditee = R.source;
const clesSession = new Map();
let revenirDiffusion = false;
function changerCle() {
  const cible = $('r-source').value;
  if (cible === sourceEditee) return;
  if (sourceEditee !== 'tikfinity') clesSession.set(sourceEditee, $('r-clelive').value.trim());
  $('r-clelive').value = clesSession.get(cible) || '';
  sourceEditee = cible;
  montrerBlocs();
}
function actualiserAccueil() {
  $('etat-accueil').textContent = DEMO ? 'Simulation' : R.source === 'euler'
    ? (R.pseudo && R.cleLive ? 'Euler Stream configuré · connexion au démarrage' : 'Euler Stream · renseigne ton pseudo et ta clé')
    : 'Source actuelle · ' + nomSource();
}
function ouvrirOptions(euler) {
  if (arrete) return;
  revenirDiffusion = document.body.classList.contains('diffusion');
  if (lance && revenirDiffusion && !confirm('Réglages privés. As-tu arrêté le partage de ton écran ?')) return;
  if (revenirDiffusion) window.REGIE?.diffusion(false);
  remplirReglages(); sourceEditee = R.source;
  if (euler) { $('r-source').value = 'euler'; changerCle(); }
  chargerVoix(); majJournal();
  document.body.classList.add('panneau-ouvert');
  $('reglages').classList.add('on'); $('reglages').scrollTop = 0;
}
function fermerOptions() {
  $('reglages').classList.remove('on');
  document.body.classList.remove('panneau-ouvert');
  actualiserAccueil();
  if (revenirDiffusion && !arrete) window.REGIE?.diffusion(true);
  revenirDiffusion = false;
}
$('engrenage').addEventListener('click', () => ouvrirOptions(false));
$('config-euler').addEventListener('click', () => ouvrirOptions(true));
$('r-fermer').addEventListener('click', fermerOptions);
$('r-valider').addEventListener('click', () => {
  const ancienne = adresseLive();
  changerCle();
  if ($('r-source').value !== 'tikfinity') {
    for (const id of ['r-pseudo','r-clelive']) {
      if (!$(id).value.trim().replace(/^@/, '')) {
        $('r-etat').textContent = id === 'r-pseudo' ? 'Ajoute ton pseudo TikTok.' : 'Colle la clé de ce service.';
        $(id).focus(); return;
      }
    }
  }
  lireReglages();
  if (ancienne !== adresseLive()) reconnecter();
  fermerOptions();
});
actualiserAccueil();
$('r-essai').addEventListener('click', async () => {
  if (arrete) return;
  $('arret-jeu').hidden = false;
  sonActif = true; lireReglages(); son('sifflet');
  const out = $('r-voixetat');
  const phrase = 'Quoi ?! C\'est ça ta candidature ? Au vestiaire ! Recalé !';
  if (voixDedePrete()) {
    out.textContent = 'Voix enregistrée de Dédé (gratuite).'; out.style.color = '#18904a';
    expression('crie'); bulle(phrase, true); await parler(phrase, false, 'crie', 'verdict'); expression('');
    return;
  }
  const p = preparerVoix(phrase, 'crie');
  if (!p) { out.textContent = R.voixIA ? 'Remplis la clé ElevenLabs et l\'ID de la voix.' : 'Voix de l\'appareil.'; out.style.color = R.voixIA ? '#c1121f' : '#555'; parlerAppareil(phrase); return; }
  out.textContent = 'Chargement de la voix réaliste…'; out.style.color = '#555';
  try {
    await jouerVoix(p, phrase);
    out.textContent = 'La voix réaliste marche' + (modeleVoix() === 'eleven_v3' ? ' (expressive).' : ' (rapide).'); out.style.color = '#18904a';
  } catch (err) {
    let msg = err.message;
    try { await p; } catch (e) { msg = messageVoix(e); }
    out.textContent = msg; out.style.color = '#c1121f';
  }
});
$('r-plein').addEventListener('click', () => {
  const d = document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (d.requestFullscreen) d.requestFullscreen().catch(() => {});
});
$('r-tester').addEventListener('click', async () => {
  lireReglages();
  const out = $('r-test');
  if (!R.cle) { out.textContent = 'Colle d\'abord ta clé API.'; out.style.color = '#c1121f'; return; }
  if (!window.IA) { out.textContent = 'Le fichier ia.js est introuvable.'; out.style.color = '#c1121f'; return; }
  out.textContent = 'Test en cours…'; out.style.color = '#555';
  try {
    const r = await window.IA.tester(R);
    out.textContent = 'Ça marche : « ' + r.reponse + ' » (' + (r.verdict === 'admis' ? 'sélectionné' : 'recalé') + ')';
    out.style.color = '#18904a';
  } catch (err) {
    out.textContent = window.IA.messageErreur(err);
    out.style.color = '#c1121f';
  }
});
// Commande discrète pendant le live (le partage d'écran montre tout l'écran, réglages compris) :
// 3 tapes rapides (ou un appui long) sur la barre du match = dernier match ; encore une fois = siffler la fin tout de suite.
// La tablette vibre pour confirmer, sans rien afficher de plus aux spectateurs.
(() => {
  const g = $('guerre');
  let t = 0, tapes = [];
  const agir = () => {
    tapes = [];
    if (!lance || finLive === 2) return;
    try { if (navigator.vibrate) navigator.vibrate(finLive ? [70, 90, 70] : 150); } catch (e) { /* rien */ }
    dernierMatch(finLive === 1);
  };
  const stop = () => clearTimeout(t);
  g.addEventListener('pointerdown', () => {
    const maintenant = Date.now();
    tapes = tapes.filter(x => maintenant - x < 1500);
    tapes.push(maintenant);
    stop();
    if (tapes.length >= 3) { agir(); return; }
    t = setTimeout(agir, 1500);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => g.addEventListener(ev, stop));
})();
// iPhone : taper vite plusieurs fois zoomait l'écran. Pendant le jeu, pas de zoom (sauf dans les réglages).
const horsReglages = e => lance && !(e.target.closest && e.target.closest('#reglages'));
$('guerre').addEventListener('touchend', e => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', e => { if (horsReglages(e)) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => { if (horsReglages(e)) e.preventDefault(); }, { passive: false }));
// Pendant le jeu, pas de menu de Chrome sur un appui long (il se verrait dans le live) ; les réglages le gardent pour coller la clé
document.addEventListener('contextmenu', e => { if (lance && !(e.target.closest && e.target.closest('#reglages'))) e.preventDefault(); });
$('r-dernier').addEventListener('click', () => dernierMatch(false));
$('r-finir').addEventListener('click', () => dernierMatch(true));
$('r-reprendre').addEventListener('click', reprendre);
$('r-raz').addEventListener('click', () => {
  J = jourVide(); sauverJour();
  manche = nouvelleManche(1); bloque = null; $('guerre').classList.remove('rush');
  majGuerre(true); majStats(); majRoi(); majChrono(manche.fin - Date.now());
});
document.querySelectorAll('[data-sim]').forEach(b => b.addEventListener('click', () => simuler(b.dataset.sim)));
let sourisT = 0;
const montrerEngrenage = () => {
  document.body.classList.add('souris');
  clearTimeout(sourisT);
  sourisT = setTimeout(() => document.body.classList.remove('souris'), 3000);
};
addEventListener('mousemove', montrerEngrenage);
addEventListener('pointerdown', montrerEngrenage);
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = chargerVoix;

// ---------- Démarrage ----------
// iPhone : le son du jeu continue même en mode silencieux, et repart quand on revient sur le jeu
// iPhone : le son peut se bloquer (TikTok, une notification ou un appel prend la main sur l'audio).
// Toutes les 4 s, on vérifie que l'horloge du son avance ; sinon on relance, puis on repart d'un moteur audio neuf.
// Un simple toucher de l'écran répare aussi le son (l'iPhone exige parfois un geste).
let acVu = { t: 0, temps: 0 }, sonCasse = false;
function debloquerAudio(ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); } catch (e) { /* rien */ } }
function nouveauMoteurAudio() {
  if (arrete) return;
  santeAudio.moteurs++;
  const vieux = AC;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); debloquerAudio(AC); } catch (e) { AC = vieux; return; }
  try { if (vieux && vieux.state !== 'closed') vieux.close().catch(()=>{}); } catch (e) { /* rien */ }
  sonCasse = false; ambiance = null; lancerAmbiance();
  acVu = { t: 0, temps: 0 };
  console.warn('son : nouveau moteur audio');
}
function verifierSon() {
  if (!AC || !sonActif || document.hidden) { acVu = { t: 0, temps: 0 }; return; }
  const now = performance.now(), t = AC.currentTime;
  const bloque = AC.state !== 'running' || (acVu.t > 0 && now - acVu.t > 3000 && t - acVu.temps < 0.5);
  acVu = { t: now, temps: t };
  if (!bloque) { sonCasse = false; return; }
  if (sonCasse) { nouveauMoteurAudio(); return; } // deuxième contrôle raté : moteur neuf
  sonCasse = true;
  try { AC.resume().catch(()=>{}); } catch (e) { /* rien */ }
}
function reveillerSon(ev) {
  if (arrete) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* rien */ }
  if (!AC) return;
  if (sonCasse && ev && ev.type === 'pointerdown') { nouveauMoteurAudio(); sonCasse = false; return; }
  try { if (AC.state !== 'running') AC.resume().catch(()=>{}); } catch (e) { /* rien */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) reveillerSon(); });
addEventListener('pointerdown', reveillerSon);
addEventListener('focus', reveillerSon);
setInterval(verifierSon, 4000);
function activerSon() {
  if (arrete) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* rien */ }
  sonActif = true;
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { /* rien */ }
  if (window.speechSynthesis) { chargerVoix(); speechSynthesis.speak(new SpeechSynthesisUtterance('')); }
}
// Ambiance de stade : un murmure de foule continu et bas, avec des vagues de temps en temps.
// Un live calme sonne quand même vivant (désactivable dans les réglages).
let ambiance = null;
function lancerAmbiance() {
  if (ambiance || !AC || R.fond !== true || !R.sons) return;
  try {
    const n = AC.sampleRate * 6, buf = AC.createBuffer(2, n, AC.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < n; i++) { // bruit rose
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
      }
    }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.45;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    const brouhaha = AC.createGain(); brouhaha.gain.value = 1; // le « bla-bla » de la foule : un léger tremblement
    const lfo = AC.createOscillator(), prof = AC.createGain(); lfo.frequency.value = 4.3; prof.gain.value = 0.18;
    lfo.connect(prof).connect(brouhaha.gain);
    const g = AC.createGain(); g.gain.value = 0.0001;
    src.connect(bp).connect(lp).connect(brouhaha).connect(g).connect(dest('public'));
    src.start(); lfo.start();
    g.gain.exponentialRampToValueAtTime(0.16, AC.currentTime + 3);
    ambiance = { src, lfo, g };
    const vague = () => {
      if (!ambiance) return;
      const t = AC.currentTime, haut = 0.24 + Math.random() * 0.1;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(haut, t + 1.4); g.gain.linearRampToValueAtTime(0.16, t + 4);
      ambiance.t = setTimeout(vague, 7000 + Math.random() * 12000);
    };
    ambiance.t = setTimeout(vague, 6000);
  } catch (e) { ambiance = null; }
}
function couperAmbiance() {
  if (!ambiance) return;
  clearTimeout(ambiance.t);
  try { ambiance.src.stop(); ambiance.lfo.stop(); } catch (e) { /* rien */ }
  ambiance = null;
}
// Le choix reste propre à cet onglet. La préparation se fait avant le partage.
$('partage').checked = new URLSearchParams(location.search).get('partage') === '1';
let lance = false;
function lancer() {
  if (lance || arrete) return;
  $('arret-jeu').hidden = false;
  if ($('partage').checked) {
    document.body.classList.add('partage');
    window.REGIE?.fermer();
  }
  lance = true;
  manche.duree=dureeManche();
  if (manche.phase==='jeu') manche.fin=Date.now()+manche.duree;
  majChrono(manche.fin-Date.now());
  window.V2?.chrono?.(resteActuel(),manche);
  // Ouverture dialoguée de Dédé et Nina (animateur.js) ; sinon l'ancien petit accueil
  if (!file.length && !annonces.length) annonces.push((window.ANIMATEUR && window.ANIMATEUR.intro && window.ANIMATEUR.intro()) || { t: bienvenue(), expr: 'content', micro: 'Bienvenue au stade, la team ! Coach Dédé est dans la place.' });
  if (AC && R.voix) reservesVoix();
  if (window.SPEAKER && R.voix && R.speaker !== false) SPEAKER.charger().catch(() => {});
  connecter();
  if (DEMO) demoAuto();
  setInterval(tic, 1000);
  setInterval(tournerConsigne, 6000);
  lancerAmbiance();
  // Un événement malformé ne doit pas tuer le direct.
  (async () => {
    while (!arrete) {
      try { await boucle(); }
      catch (_) {
        santeAudio.incidents++;
        if (courant) { const v = SPECT.get(courant.id); if (v?.entree === courant) v.entree = null; courant = null; }
        await attendre(300);
      }
    }
  })();
}
let verrou = null;
// Arrêt d'urgence, distinct de la cérémonie de clôture et de la fin de diffusion TikTok.
function arretImmediat() {
  if (arrete) return;
  sauverJour();
  arrete = true; sonActif = false; lance = false; finLive = 2;
  if (window.SELECTION) window.SELECTION.pause = true;
  if (document.body.classList.contains('partage')) $('jeu-eteint').querySelector('strong').textContent = 'Merci d’avoir joué !';
  $('jeu-eteint').hidden = false; $('arret-jeu').hidden = true;
  $('reglages').classList.remove('on'); document.body.classList.remove('panneau-ouvert');
  $('engrenage').hidden = true;
  clearTimeout(connT);
  const ancien = ws; ws = null;
  try { ancien?.close(); } catch (_) {}
  try { couperAmbiance(); } catch (_) {}
  try { speechSynthesis.cancel(); } catch (_) {}
  for (const a of lecteursActifs) { a.pause(); a.removeAttribute('src'); }
  lecteursActifs.clear();
  document.querySelectorAll('audio,video').forEach(el => el.pause());
  try { BUS?.disconnect(); } catch (_) {}
  if (AC && AC.state !== 'closed') AC.close().catch(()=>{});
  microUnique.fermer();
  reveilJoueur?.();
  window.SPEAKER?.arreter?.();
  try { verrou?.release().catch(()=>{}); } catch (_) {}
  file.length = 0; annonces.length = 0; ARRIVEES.length = 0; reportes.length=0;
  etat('jeu arrêté', false);
}
$('arret-jeu').addEventListener('click', arretImmediat);
// L'arrêt de secours fonctionne aussi si une fenêtre flottante couvre les boutons.
// Le haut reste réservé au geste de fin de manche et aux commandes historiques.
(() => {
  let appui = null;
  const annuler = () => { if (appui) clearTimeout(appui.minuteur); appui = null; };
  document.addEventListener('pointerdown', e => {
    annuler();
    if (!lance || arrete || !e.isPrimary || e.button !== 0 || document.hidden) return;
    if (e.clientY < innerHeight * .35 || e.clientY > innerHeight * .85 ||
        e.target.closest('button,input,select,a,#reglages,#regie,#guerre')) return;
    appui = { id:e.pointerId, x:e.clientX, y:e.clientY, minuteur:setTimeout(() => {
      appui = null;
      if (!document.hidden && lance && !arrete) arretImmediat();
    }, 2000) };
  }, true);
  document.addEventListener('pointermove', e => {
    if (appui && appui.id === e.pointerId && Math.hypot(e.clientX-appui.x,e.clientY-appui.y)>28) annuler();
  }, true);
  for (const nom of ['pointerup','pointercancel','lostpointercapture','visibilitychange']) document.addEventListener(nom,annuler,true);
  window.addEventListener('blur',annuler);
  window.addEventListener('pagehide',annuler);
})();
$('retour-jeu').addEventListener('click', () => {
  const u = new URL(location.href);
  u.searchParams.delete('demo'); u.searchParams.set('live','1');
  u.searchParams.set('diffusion','0');
  location.replace(u.href);
});
async function garderEcranAllume() {
  try { if (navigator.wakeLock && document.visibilityState === 'visible') verrou = await navigator.wakeLock.request('screen'); } catch (e) { /* rien */ }
}
document.addEventListener('visibilitychange', () => { if (lance && document.visibilityState === 'visible') garderEcranAllume(); });
$('demarrer').addEventListener('click', () => {
  activerSon(); $('lancer').classList.add('cache'); lancer(); garderEcranAllume(); ajuster();
  if (!/iPhone|iPad/.test(navigator.userAgent) && matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
});
$('son-demo').addEventListener('click', () => { activerSon(); $('lancer').classList.add('cache'); ajuster(); });

// Décor : étoiles et public dans les tribunes
const NS = 'http://www.w3.org/2000/svg';
const etoiles = $('etoiles');
for (let i = 0; i < 70; i++) {
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', Math.random() * 1080);
  c.setAttribute('cy', 90 + Math.random() * 450);
  c.setAttribute('r', (0.8 + Math.random() * 2.2).toFixed(1));
  c.setAttribute('opacity', (0.25 + Math.random() * 0.7).toFixed(2));
  etoiles.appendChild(c);
}
const foule = $('foule');
const TEINTES = ['#e63946', '#ffd23f', '#22b35e', '#3a86ff', '#fff', '#ff7a1a', '#ff006e', '#8ecae6', '#c77dff'];
// Les supporters dans les tribunes, de x0 à x1 (la tablette en ajoute là où la cabine était)
function fouleRangs(x0, x1) {
  const l = [];
  for (let rang = 0; rang < 9; rang++) {
    for (let x = x0 + 8 + (rang % 2) * 12; x < x1; x += 24) {
      const y = 1118 - x * 30 / 1080 + rang * 24;
      if (y > 1322) continue;
      const g = document.createElementNS(NS, 'circle');
      g.setAttribute('cx', (x + Math.random() * 6).toFixed(0));
      g.setAttribute('cy', (y + Math.random() * 5).toFixed(0));
      g.setAttribute('r', (8 + Math.random() * 3).toFixed(1));
      g.setAttribute('fill', tirer(TEINTES));
      g.setAttribute('opacity', (0.55 + Math.random() * 0.4).toFixed(2));
      g.setAttribute('style', `--d:${(x / 660 * 0.9).toFixed(2)}s`);
      l.push(g);
    }
  }
  return l;
}
foule.append(...fouleRangs(0, 660));
addEventListener('resize', ajuster);
ajuster();
majStats(); majGuerre(true); majRoi(); majDefi(); majObjectif(); majPasseport(null); majChrono(dureeManche());
majD2Card(null); majD2File();
bulle(bienvenue());
etat(DEMO ? 'mode démo' : 'en attente', DEMO);
if (DEMO) lancer();

// Pour les tests et la régie privée
window.SELECTION = { soiree: SOIREE, montrerFinSoiree, verdictTest: e => verdictModele(e), aRaison: aUneRaison, signe: signePourEntree, taux: tauxEffectif, journalChat: JOURNAL, delaisPetit: DELAIS_PETIT, equipeActivite: ms => { EQ.activite = Date.now() - ms; }, finale: () => ({ actif: TF.actif, tour: TF.tour, vivants: [...TF.vivants.values()].map(p => ({ id: p.id, nom: p.nom })), repondu: [...TF.choix.keys()] }), texteButeur: e => texteButeur({ dit: nomMicro(e) }, 0), equipeAjouter: e => ajouterEquipe(e), equipeTaille: () => EQ.places.length, equipeNumero: () => EQ.n, interventions: () => ({...microUnique.etat(), ...suivi, match:manche.id, phase:manche.phase, annonces:annonces.length, reportes:reportes.length, profils:SPECT.size, clips:AUDIO_PRET.size,  ...statsAccueils, arrivees:ARRIVEES.length, enSelection:!!courant}), niveauVoix: piste => MIX?.levres?.[piste]?.(), arretImmediat, arrete: () => arrete, rythme: () => rythmeMode, setRythme, moteurResume: () => MOTEUR ? { ...MOTEUR.resume(), taille: file.length, rythme: rythmeMode } : { taille: file.length, capacite: 100, rythme: rythmeMode, stats: { doublons: 0, oui: J.admis, non: J.refoules, cadeaux: 0 } }, simuler100, simulerCandidat, simulerNinaDede, simulerCadeauSpontane, bloquer: id => { MOTEUR?.bloquer(id); const i = file.findIndex(x => x.id === id); if (i >= 0) { const x = file.splice(i, 1)[0]; const s = SPECT.get(x.id); if (s?.entree === x) s.entree = null; majFile(); majD2File(); } }, ctx: { interviewPossible: e => !verrouillee() && manche.fin-Date.now()>15500 && !file.length && (!courant || courant.id === e.id), gardeLecture, santeAudio, presence, estActif, joueursQuiz, joueursActifs, revision:()=>revision, arrivees:()=>ARRIVEES.length, accueilDisponible:()=>!!peutAccueillir(),  $, son, confettis, ola, danser, grandEcran, expression, annonces, tirer, avecVoix, grossier, reglages: () => R, sauverReglages, demo: DEMO, pseudoParle, nomPays: c => PAR_CODE[c], lancerTirs: () => lancerTirs(), lancerQuiz: () => lancerQuiz(), actifs: () => actifs(), occupe, placePour, esc, imgDrapeau, sketchOk: sk => sk.every(e => !e.d || avecVoix([e.d])), jouerSketch, speakerineDit, dedeDit, toast, ninaVoix, ninaPrepare }, morceauxAppel, oterPays, quizTest: c => { quiz = { code: c, t: Date.now() }; }, finLive: () => finLive, dernierMatch, reprendre, voixPrete: () => voixDedePrete(), clipNom: q => clipNom(q), classementCoupe, montrerCoupe, trouverPays, propre, grossier, recevoir, recevoirBrut, lignesNina: e => ({ appel: appelNina(e), oui: vannePour(e, true), non: vannePour(e, false), feinte: vannePour(e, true, true) }), merciVisuel: (n, c) => ajouterMerci(n, c), verdictModele, file, spect: id => SPECT.get(id), annonces, J: () => J, manche: () => manche, etat: () => ({ bloque, olaReste, likes, objectif, recus }), adresseLive, jouerSketch, momentCalme, tirer, lancerQuiz, quizCode: () => quiz && quiz.code, porter, audio: () => AC, bus: () => (AC ? sortie() : null), mix: () => mixeur(), volume: (k, v) => { if (!VOLS.includes(k)) return; R['vol_' + k] = Math.max(0, Math.min(2, Number(v) || 0)); sauverReglages(); reglerMix(); }, volumes: () => Object.fromEntries(VOLS.map(k => [k, Number(R['vol_' + k] ?? 1)])), muetTout: b => { R.muetTout = !!b; sauverReglages(); reglerMix(); }, verifierSon, lancerTirs, lancerMagie, choixTir, motMagique, nbSpect: () => NB_SPECT, silence: t => { dernierCommentaire = t; },
  // Pour la régie à distance (telecommande.js) : jamais de clé, seulement l'état de la connexion
  connexion: () => ({ source: DEMO ? 'demo' : (R.source || 'tikfinity'), nom: DEMO ? 'Démo' : nomSource(), enLigne: enLigne(), pseudo: !!String(R.pseudo || '').trim(), cle: !!String(R.cleLive || '').trim(), socket: ws ? ws.readyState : -1, etat: dernierEtat, recus, dernierRecu, essais, demo: !!DEMO }),
  reconnecter: () => reconnecter(), journal: () => JOURNAL, typesRecus: () => TYPES_RECUS, classement: () => classement(), reste:resteActuel, prolonger: ms => { if (manche.phase!=='attente') manche.fin += ms; }, finirManche: () => { if (manche.phase==='jeu' || manche.phase==='prolongation') {manche.force=true; manche.fin=Date.now();} }, suspension: () => bloque };
}
