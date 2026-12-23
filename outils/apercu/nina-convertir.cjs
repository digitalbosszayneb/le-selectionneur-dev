// Convertit nina-brut.json (voix Piper enregistrée pendant l'aperçu) en MP3 + index. Usage : node nina-convertir.cjs <nina-brut.json>
// Les fichiers existants sont conservés : on ajoute seulement les phrases nouvelles.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const dossier = path.join(__dirname, 'nina'); fs.mkdirSync(dossier, { recursive: true });
const idx = fs.existsSync(path.join(dossier, 'index.json')) ? JSON.parse(fs.readFileSync(path.join(dossier, 'index.json'), 'utf8')) : {};
// Numérotation sûre : on repart après le plus grand numéro déjà utilisé et on ne réécrit jamais un fichier existant
let n = Math.max(-1, ...Object.values(idx).map(f => parseInt(f.slice(1), 10))) + 1, neuf = 0;
for (const x of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) {
  if (idx[x.t]) continue;
  while (fs.existsSync(path.join(dossier, 'n' + String(n).padStart(3, '0') + '.mp3'))) n++;
  const id = 'n' + String(n++).padStart(3, '0'), pcm = Buffer.from(x.b64, 'base64');
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(x.hz, 24); h.writeUInt32LE(x.hz * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  const wav = path.join(dossier, id + '.wav'); fs.writeFileSync(wav, Buffer.concat([h, pcm]));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '56k', path.join(dossier, id + '.mp3')]); fs.unlinkSync(wav);
  idx[x.t] = id + '.mp3'; neuf++;
}
fs.writeFileSync(path.join(dossier, 'index.json'), JSON.stringify(idx, null, 1));
console.log('phrases', Object.keys(idx).length, 'nouvelles', neuf);
