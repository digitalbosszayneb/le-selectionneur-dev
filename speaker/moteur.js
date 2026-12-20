// Piper vit dans un Worker jetable. Une inférence WASM bloquée ne fige pas le match.
'use strict';
const ICI = new URL('.', self.location.href).href;
const MODELE = ICI + 'fr_FR-siwis-medium.onnx';
let session, phonemiseur, sortie, config;
async function charger() {
  importScripts(ICI + 'ort.wasm.min.js', ICI + 'piper_phonemize.js');
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = ICI;
  const [modele, ph, cfg] = await Promise.all([
    fetch(MODELE).then(r => { if (!r.ok) throw Error('modèle indisponible'); return r.arrayBuffer(); }),
    createPiperPhonemize({ print: d => sortie.push(d), printErr: () => {}, locateFile: u => ICI + u }),
    fetch(MODELE + '.json').then(r => r.json())
  ]);
  config = cfg;
  phonemiseur = ph;
  session = await ort.InferenceSession.create(modele, {executionProviders:['wasm']});
}
  function ids(texte) {
    sortie = [];
    phonemiseur.callMain(['-l', config.espeak.voice, '--input', JSON.stringify([{ text: texte }]), '--espeak_data', '/espeak-ng-data']);
    const r = JSON.parse(sortie[sortie.length - 1]);
    const carte = config.phoneme_id_map;
    if (!r.phonemes) return r.phoneme_ids;
    const out = [...carte['^'], ...carte['_']];
    for (const p of r.phonemes) if (carte[p]) out.push(...carte[p], ...carte['_']);
    out.push(...carte['$']);
    return out;
  }

async function fabriquer(texte) {
  const x = ids(texte), inf = config.inference;
  if (!x || x.length < 3 || x.length > 900) throw Error('phrase invalide');
  const feeds = {
    input: new ort.Tensor('int64', BigInt64Array.from(x.map(BigInt)), [1,x.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(x.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale,1.08,inf.noise_w]), [3])
  };
  let r;
  try {
    r = await session.run(feeds);
    return r.output.data.slice();
  } finally {
    for (const t of Object.values({...feeds,...r})) if (t.dispose) t.dispose();
  }
}
self.onmessage = async ({data}) => {
  try {
    if (!session) await charger();
    const pcm = data.texte ? await fabriquer(data.texte) : null;
    self.postMessage({pcm, hz:config.audio.sample_rate}, pcm ? [pcm.buffer] : []);
  } catch (e) { self.postMessage({erreur:true}); }
};
