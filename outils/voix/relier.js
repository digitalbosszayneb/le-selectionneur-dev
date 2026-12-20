// Mise à jour additive. Aucun MP3 ni aucune association existante ne sont supprimés.
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const racine = path.resolve(__dirname, '../..');
const base = path.join(racine, 'voix');
const sortie = path.join(base, 'voix.js');
global.window = {};
require(sortie);
const pack = window.VOIX_DEDE;
const init = pack.phrases.length;
const index = new Set(pack.phrases.map(x => x[0]));
const ancien = require('./pack/lignes.json');
const liste = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'extraire.js')], {encoding:'utf8'}));
const prises = process.argv[2];
const resultats = new Map();
if (prises) {
  for (const l of fs.readFileSync(path.join(prises,'journal.jsonl'),'utf8').trim().split('\n')) {
    if (!l.endsWith('}')) continue;
    const r = JSON.parse(l);
    resultats.set(r.id, r);
  }
}
const valides = [];
for (const [id, dit, ton, t] of liste) {
  if (index.has(t)) continue;
  const deja = ancien.find(([k, , , phrase]) => phrase === t && fs.existsSync(path.join(base,k+'.mp3')));
  if (deja) { pack.phrases.push([t, deja[2], deja[0]]); index.add(t); continue; }
  let r = resultats.get(id);
  // « 48 » est une graphie correcte du nombre annoncé par le coach.
  const norm = s => s.toLowerCase().replace(/\b48\b/g,'quarante huit').replace(/[^a-zà-ÿ ]/g,' ').replace(/\s+/g,' ').trim();
  if (r && /\b48\b/.test(r.entendu) && norm(r.entendu)===norm(dit))
    r = {...r, scoreBrut:r.score, score:1, controle:'nombre en chiffres ou en lettres'};
  if (!r || r.texte !== dit || !(r.score >= .85)) continue;
  const mots = t => String(t).toLowerCase().replace(/[^a-zà-ÿ ]/g,' ').trim().split(/\s+/);
  const a = mots(dit), b = mots(r.entendu);
  if (b.length > a.length && b.length >= 4 && b.slice(-2).join()===b.slice(-4,-2).join()) continue;
  const wav = path.join(prises, id+'.wav'), mp3 = path.join(base, id+'.mp3');
  if (!fs.existsSync(wav)) continue;
  if (!fs.existsSync(mp3)) {
    const tmp = mp3 + '.part.mp3';
    execFileSync('ffmpeg', ['-v','error','-y','-i',wav,'-af',
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-2.5',
      '-ar','24000','-ac','1','-b:a','64k',tmp]);
    const d = Number(execFileSync('ffprobe',['-v','error','-of','csv=p=0','-show_entries','format=duration',tmp]));
    if (!(d > .25 && d < 14)) { console.warn('À revoir', id); continue; }
    fs.renameSync(tmp,mp3);
  }
  pack.phrases.push([t, ton, id]); index.add(t);
  valides.push(JSON.stringify({...r,modele:t}));
}
if (pack.phrases.length > init) {
  const enTete = fs.readFileSync(sortie,'utf8').split('window.VOIX_DEDE = ')[0];
  fs.writeFileSync(sortie+'.tmp',enTete+'window.VOIX_DEDE = '+JSON.stringify(pack)+';\n');
  fs.renameSync(sortie+'.tmp',sortie);
  if (valides.length) fs.appendFileSync(path.join(__dirname,'pack/valides.jsonl'),valides.join('\n')+'\n');
}
console.log(pack.phrases.length-init,'associations ajoutées dont',valides.length,'nouvelles prises');
