// Audit des voix : liste les phrases de Dédé (repliques.js + repliques2.js) qui n'ont PAS d'enregistrement.
// Usage : node extraire.js [dossier-du-jeu] > a-faire.json   (le résumé est écrit sur la sortie d'erreur)
// Une phrase de Dédé ne doit exister dans le jeu que si son audio existe : sinon sa bouche bouge, sans son.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const JEU = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
global.window = {};
require(path.join(JEU, 'repliques.js'));
if (fs.existsSync(path.join(JEU, 'repliques2.js'))) require(path.join(JEU, 'repliques2.js'));
const R = window.REPLIQUES;
const lignes = JSON.parse(fs.readFileSync(path.join(__dirname, 'pack', 'lignes.json'), 'utf8'));
const connus = new Set(lignes.map(x => x[3]).filter(Boolean));
const SAUTER = new Set(['m', 'mots', 'titre', 'fr', 'emoji', 'porte', 'v', 'crie', 'b', 'expr', 'passantsMicro', 'cadeauMicro', 'imaginaires', 'repartie', 'nina', 'cas']);
const TON = { refoule: 'fache', cris: 'crie', clash: 'crie', coleres: 'crie', passants: 'fache', matchPerdu: 'fache', choc: 'choc', folie: 'choc', attente: 'normal', 'tirs.rate': 'crie', 'tirs.debut': 'crie', non: 'fache' };
const trouvees = new Map();
// Les nouvelles scènes (cadeaux, conférence, VAR, chaos) passent en premier dans la liste à enregistrer
const prio = new Set();
function marquer(t, ton, chemin) { if (typeof t === 'string' && t.length > 8 && !trouvees.has(t)) { trouvees.set(t, ton); if (/^(chamailleries|spectacle|conference|var|chaos)\b/.test(chemin || '')) prio.add(t); } }
(function marcher(x, chemin, ton) {
  if (typeof x === 'string') return marquer(x, ton, chemin);
  if (Array.isArray(x)) return x.forEach(y => marcher(y, chemin, ton));
  if (x && typeof x === 'object') {
    if (typeof x.d === 'string') marquer(x.d, x.ton || 'content', chemin); // étape de sketch
    for (const [k, v] of Object.entries(x)) {
      if (SAUTER.has(k)) continue;
      if (k === 'd' && typeof v === 'string') continue;
      const c = chemin ? chemin + '.' + k : k;
      marcher(v, c, TON[c] || TON[k] || ton || 'content');
    }
  }
})(R, '', 'content');
// Phrases dites par Dédé qui sont écrites dans le code du jeu
for (const t of ['Bonjour ! Écris ton pays et pourquoi tu mérites ta place. Je lis tout.', 'Bonsoir ! Écris ton pays et pourquoi tu mérites ta place. Je lis tout.']) marquer(t, 'content');
const prononce = t => t.replace(/\btchats?\b|\bchat\b/gi, 'tchatte').replace(/\bsupporters\b/gi, 'supporteurs').replace(/\bsupporter\b/gi, 'supporteur').replace(/\bteam\b/gi, 'tim');
const dit = t => { t = t.replace(/^\{p\}\s*[,!]\s*/, '').replace(/,\s*\{p\}/g, '').replace(/\s\{p\}/g, ''); t = prononce(t); return t[0].toUpperCase() + t.slice(1); };
const manque = [], sans = [];
for (const [t, ton] of trouvees) {
  if (/\{pays\}/.test(t)) { sans.push(t); continue; }
  if (connus.has(t)) continue;
  manque.push(['d2_' + crypto.createHash('md5').update(t).digest('hex').slice(0, 8), dit(t), ton, t]);
}
if (process.env.COURANTES) fs.writeFileSync(process.env.COURANTES, JSON.stringify([...trouvees.keys()]));
manque.sort((a, b) => (prio.has(b[3]) ? 1 : 0) - (prio.has(a[3]) ? 1 : 0));
process.stderr.write(`phrases de Dédé : ${trouvees.size} · avec voix : ${trouvees.size - manque.length - sans.length} · sans voix : ${manque.length} · avec {pays} (ignorées) : ${sans.length}\n`);
process.stdout.write(JSON.stringify(manque, null, 0));
