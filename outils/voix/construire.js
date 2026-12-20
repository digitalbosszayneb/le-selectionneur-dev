// Construit le dossier voix/ du jeu : MP3 normalisés + voix.js (liste des phrases enregistrées)
const fs = require('fs'), { execFileSync } = require('child_process');
const ICI = process.env.VOIX_OUTILS || __dirname, DEST = process.env.DEST_VOIX || require('path').resolve(__dirname, '../../voix');
const L = JSON.parse(fs.readFileSync(ICI + '/pack/lignes.json'));
const fait = new Map();
for (const l of fs.readFileSync(ICI + '/pack/journal.jsonl', 'utf8').split('\n')) { if (!l.trim()) continue; const j = JSON.parse(l); fait.set(j.id, j); }
const phrases = [], generiques = {}, noms = {};
const PRENOMS = new Map(require('./noms.js').map(n => [n.id, n]));
let n = 0, ignores = [];
for (const [id, dit, ton, modele] of L) {
  const j = fait.get(id);
  // « chat » est lu comme l'animal (pas « tchat ») : on n'utilise pas ces phrases
  if (/\bchat\b/.test(modele || dit || '')) { const m = `${DEST}/${id}.mp3`; if (fs.existsSync(m)) fs.unlinkSync(m); continue; }
  const wav = `${ICI}/pack/${id}.wav`, mp3 = `${DEST}/${id}.mp3`;
  // Sans le .wav (non versionné), on garde le MP3 déjà présent dans voix/
  if (!j || (!fs.existsSync(wav) && !fs.existsSync(mp3))) continue;
  if (j.score < (PRENOMS.has(id) ? 0.5 : 0.75)) { ignores.push(id + ' ' + j.score); continue; }
  if (fs.existsSync(wav) && (!fs.existsSync(mp3) || fs.statSync(mp3).mtimeMs < fs.statSync(wav).mtimeMs)) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${ICI}/pack/${id}.wav`, '-af',
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5',
      '-ar', '24000', '-ac', '1', '-b:a', '64k', mp3]);
  }
  n++;
  if (PRENOMS.has(id)) PRENOMS.get(id).cles.forEach(c => { noms[c] = id; });
  else if (modele) phrases.push([modele, ton, id]);
  else { const k = id.replace(/_\d+$/, ''); (generiques[k] = generiques[k] || []).push(id); }
}
fs.writeFileSync(DEST + '/voix.js', '// Voix enregistrée de Dédé (générée avec Chatterbox, licence MIT ; voix de référence CC0 de Kyutai)\n' +
  'window.VOIX_DEDE = ' + JSON.stringify({ phrases, generiques, noms }) + ';\n');
const taille = fs.readdirSync(DEST).reduce((a, f) => a + fs.statSync(DEST + '/' + f).size, 0);
console.log(n, 'phrases ·', Object.keys(generiques).join(','), '·', (taille / 1e6).toFixed(1), 'Mo', ignores.length ? '· écartées : ' + ignores.join(', ') : '');
// Coupe le « brrr » parasite en fin d'enregistrement
execFileSync(process.env.PYTHON || 'python3', ['-I', ICI + '/rogner.py', '--appliquer'], { stdio: 'inherit' });
