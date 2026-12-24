// Prépare le dossier de l'aperçu privé (une scène) à partir du jeu de la branche. Rien n'est envoyé nulle part.
// Usage : node outils/apercu/construire.cjs <dossier-sortie> [liste-de-clips.json]
const fs = require('fs'), path = require('path');
const racine = path.resolve(__dirname, '../..');
const sortie = path.resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('dossier de sortie manquant'); process.exit(1); }
const sup = process.argv[3] && fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : [];
const PAYS = ['ma','be','sn','fr','tn','br','dz','it','ar','ca','ch','ml','es','ci','pt','de','nl','gb'];
const NOMS = ['karim', 'lina', 'mamadou', 'ines', 'yanis', 'sarah'];
fs.rmSync(sortie, { recursive: true, force: true });
const copier = rel => { const d = path.join(sortie, rel); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(racine, rel), d); };

let html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
const fichiers = new Set(['apercu.js', 'icone.png']);
for (const m of html.matchAll(/(?:src|href)="([^":?#]+\.(?:js|css|png|svg))(?:\?[^"]*)?"/g)) fichiers.add(m[1]);
fichiers.delete('voix/voix.js');
for (const f of fichiers) copier(f);
// Les images du décor et des personnages sont appelées par les scripts : on prend tout le dossier v2.
(function dossier(rel) { for (const f of fs.readdirSync(path.join(racine, rel), { withFileTypes: true })) { const r = rel + '/' + f.name; if (f.isDirectory()) dossier(r); else if (!fs.existsSync(path.join(sortie, r))) copier(r); } })('v2');
for (const c of PAYS) copier(`drapeaux/${c}.svg`);

// Voix de Dédé : seulement les clips embarqués ; les autres phrases restent affichées sans son (aucune voix robot).
const vf = fs.readFileSync(path.join(racine, 'voix/voix.js'), 'utf8');
const W = {}; new Function('window', vf)(W);
const V = W.VOIX_DEDE;
// Clips des phrases de répartie qui correspondent aux commentaires de l'aperçu (lus dans apercu.js)
const normT = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const RP = {}; new Function('window', fs.readFileSync(path.join(racine, 'repliques.js'), 'utf8'))(RP);
const par_texte = new Map(V.phrases.map(p => [p[0], p[2]]));
const themeIds = new Set();
for (const m of fs.readFileSync(path.join(racine, 'apercu.js'), 'utf8').matchAll(/com: '([^']+)'/g)) {
  const n = ' ' + normT(m[1]) + ' ';
  const th = (RP.REPLIQUES.themes || []).find(t => t.mots.split('|').some(k => n.includes(' ' + normT(k) + ' ')));
  if (th) for (const l of [...th.oui, ...th.non]) if (par_texte.has(l)) themeIds.add(par_texte.get(l));
}
const garde = id => themeIds.has(id) || /^(admis|refoule)_/.test(id) || id.startsWith('mercinom_') || id.startsWith('tirs_') || id.startsWith('fin_') || id.startsWith('nina-') ||
  NOMS.some(n => id === 'n_' + n) || sup.includes(id);
const ids = new Set(fs.readdirSync(path.join(racine, 'voix')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).filter(garde));
const trim = { phrases: V.phrases.filter(p => ids.has(p[2])), generiques: {}, noms: {} };
for (const [k, l] of Object.entries(V.generiques || {})) { const r = l.filter(i => ids.has(i)); if (r.length) trim.generiques[k] = r; }
for (const [k, i] of Object.entries(V.noms || {})) if (ids.has(i)) trim.noms[k] = i;
fs.mkdirSync(path.join(sortie, 'voix'), { recursive: true });
fs.writeFileSync(path.join(sortie, 'voix/voix.js'), '// Aperçu : seulement les clips embarqués.\nwindow.VOIX_DEDE = ' + JSON.stringify(trim) + ';\n');
for (const i of ids) copier(`voix/${i}.mp3`);

// Voix de Nina : le modèle Piper (63 Mo) est trop gros pour l'aperçu. On rejoue les phrases enregistrées avec ce même Piper (outils/apercu/nina/) ;
// une phrase absente de la liste s'affiche sans son. Le reste de speaker.js (file, lecture au micro de stade, fondus) est inchangé.
const dn = path.join(racine, 'outils/apercu/nina');
if (fs.existsSync(path.join(dn, 'index.json'))) {
  const idxN = JSON.parse(fs.readFileSync(path.join(dn, 'index.json'), 'utf8'));
  fs.mkdirSync(path.join(sortie, 'nina'), { recursive: true });
  for (const f of Object.values(idxN)) fs.copyFileSync(path.join(dn, f), path.join(sortie, 'nina', f));
  const cartes = {}; for (const [t, f] of Object.entries(idxN)) cartes[t] = 'nina/' + f;
  fs.writeFileSync(path.join(sortie, 'nina/index.js'), 'window.NINA_CLIPS = ' + JSON.stringify(cartes) + ';\n');
  let sp = fs.readFileSync(path.join(racine, 'speaker/speaker.js'), 'utf8');
  const NEUF = `function suivant() {
    if (courant || !file.length) return;
    const t = courant = file.shift();
    if (!t.texte) { charge = true; return terminer(null, new Float32Array(0)); }
    const f = (window.NINA_CLIPS || {})[prononcer(t.texte)] || (window.NINA_CLIPS || {})[t.texte];
    if (!f) { terminer(Error('phrase de Nina non enregistrée')); charge = true; return; }
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    fetch(f).then(r => { if (!r.ok) throw Error('clip ' + r.status); return r.arrayBuffer(); })
      .then(ab => new Promise((ok, ko) => { const c = new OAC(1, 1, 22050); const p = c.decodeAudioData(ab, ok, ko); if (p && p.then) p.then(ok, ko); }))
      .then(buf => { hz = 22050; charge = true; terminer(null, new Float32Array(buf.getChannelData(0))); })
      .catch(e => terminer(e));
  }
  function fabriquer`;
  const sp2 = sp.replace(/function suivant\(\) \{[\s\S]*?\n  \}\n  function fabriquer/, () => NEUF);
  if (sp2 === sp) throw new Error('speaker.js : fonction suivant introuvable');
  fs.writeFileSync(path.join(sortie, 'speaker/speaker.js'), sp2);
  fichiers.add('nina/index.js');
}

// Aperçu seulement : la bande de publicités peinte dans l'image du stade est remplacée par une barrière unie (copie de l'aperçu, pas l'image du jeu)
try { require('child_process').execFileSync('python3', [path.join(__dirname, 'effacer-pub.py'), path.join(racine, 'v2/stade.webp'), path.join(sortie, 'v2/stade.webp')]); } catch (e) { console.warn('bande de publicités non effacée :', e.message.slice(0, 80)); }

// Page : même jeu, réglages semés (aucune connexion, pas de démo, pas de Piper), stockage en mémoire si le cadre le refuse.
const REGLAGES = { demo: false, source: 'tikfinity', ws: 'ws://localhost:1/', speaker: true, voix: true };
const amorce = `<script>window.APERCU=true;(function(){function mem(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}
var ok=true;try{window.localStorage.setItem('_t','1');window.localStorage.removeItem('_t');window.sessionStorage.getItem('_t')}catch(e){ok=false}
if(!ok)['localStorage','sessionStorage'].forEach(function(n){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e){}});
try{localStorage.setItem('selection.reglages',JSON.stringify(${JSON.stringify(REGLAGES)}))}catch(e){}})();</script>`;
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '').replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Le Sélectionneur — aperçu d’une scène</title>\n<meta name="claude:search" content="Aperçu d’une scène d’un jeu de football vertical : un faux candidat avance devant le coach Dédé, sa fiche avec pseudo, drapeau et commentaire apparaît, le coach réagit à voix haute puis un grand tampon SÉLECTIONNÉ ou RECALÉ s’affiche. Deux boutons permettent de rejouer la scène. Ressemble à un jeu de casting de stade en dessin animé.">');
html = html.replace('<head>', '<head>\n' + amorce);
html = html.replace(/<script src="speaker\/speaker\.js/, '<script src="nina/index.js"></script>\n<script src="speaker/speaker.js');
fs.writeFileSync(path.join(sortie, 'index.html'), html);

let n = 0, o = 0; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { n++; o += fs.statSync(p).size; } } })(sortie);
console.log('fichiers', n, 'octets', o, 'clips', ids.size);
