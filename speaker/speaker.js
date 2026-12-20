// Speaker du stade : une voix gratuite qui tourne sur l'appareil (Piper, voix « siwis »)
// et qui peut dire n'importe quel pseudo. Tout est dans ce dossier, rien ne part sur internet.
(function () {
  const ICI = (document.currentScript && document.currentScript.src.replace(/[^/]*$/, '')) || 'speaker/';
  const MODELE = ICI + 'fr_FR-siwis-medium.onnx';
  let pret = null, config = null, session = null, phonemiseur = null, sortie = [];
  let file = Promise.resolve();
  const cache = new Map();

  function script(src) {
    return new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => ko(new Error('chargement ' + src));
      document.head.appendChild(s);
    });
  }
  // Le modèle (60 Mo) est gardé sur l'appareil après le premier chargement
  async function telecharger(url) {
    try {
      const c = await caches.open('speaker-v1');
      const r = await c.match(url);
      if (r) return await r.arrayBuffer();
      const n = await fetch(url);
      if (!n.ok) throw new Error(url + ' : ' + n.status);
      c.put(url, n.clone()).catch(() => {});
      return await n.arrayBuffer();
    } catch (e) {
      const n = await fetch(url);
      if (!n.ok) throw new Error(url + ' : ' + n.status);
      return await n.arrayBuffer();
    }
  }
  function charger() {
    if (pret) return pret;
    pret = (async () => {
      if (!window.WebAssembly) throw new Error('WebAssembly absent');
      await Promise.all([window.ort ? 0 : script(ICI + 'ort.wasm.min.js'), window.createPiperPhonemize ? 0 : script(ICI + 'piper_phonemize.js')]);
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = ICI;
      config = await (await fetch(MODELE + '.json')).json();
      const [modele, ph] = await Promise.all([
        telecharger(MODELE),
        createPiperPhonemize({ print: d => sortie.push(d), printErr: () => {}, locateFile: u => ICI + u })
      ]);
      phonemiseur = ph;
      session = await ort.InferenceSession.create(modele, { executionProviders: ['wasm'] });
    })();
    pret.catch(e => console.warn('Speaker :', e.message));
    return pret;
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
  // Fabrique le son d'une phrase (une à la fois) ; renvoie des échantillons à 22 050 Hz
  function fabriquer(texte) {
    const t = file.then(async () => {
      await charger();
      const x = ids(texte);
      const inf = config.inference;
      const feeds = {
        input: new ort.Tensor('int64', BigInt64Array.from(x.map(BigInt)), [1, x.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(x.length)]), [1]),
        scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale, 1.08, inf.noise_w]), [3])
      };
      const r = await session.run(feeds);
      return r.output.data;
    });
    file = t.catch(() => {});
    return t;
  }
  // Les mots que la voix lit mal : on les écrit comme ils se prononcent
  const PRONONCE = [[/\btchats?\b|\bchat\b/gi, 'tchatte'], [/\bsupporters\b/gi, 'supporteurs'], [/\bsupporter\b/gi, 'supporteur'], [/\bteam\b/gi, 'tim'],
    [/\blives\b/gi, 'laïves'], [/\blive\b/gi, 'laïve'], [/\bfollows?\b/gi, 'folo'], [/\bVAR\b/g, 'vé a erre'], [/\bK\.O\.?/g, 'kao'], [/\bcrush\b/gi, 'creuche']];
  const prononcer = t => PRONONCE.reduce((x, [re, r]) => x.replace(re, r), t);
  function preparer(texte) {
    texte = String(texte || '').trim();
    if (!texte) return Promise.reject(new Error('vide'));
    if (cache.has(texte)) return cache.get(texte);
    const p = fabriquer(prononcer(texte));
    cache.set(texte, p);
    p.catch(() => cache.delete(texte));
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    return p;
  }
  // Joue avec un son de micro de stade : aigus et basses coupés, écho
  function jouer(pcm, AC) {
    return new Promise(res => {
      const buf = AC.createBuffer(1, pcm.length, config.audio.sample_rate);
      let max = 0;
      for (let i = 0; i < pcm.length; i++) max = Math.max(max, Math.abs(pcm[i]));
      const g = max > 0 ? 0.7 / max : 1;
      const d = buf.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) d[i] = pcm[i] * g;
      const src = AC.createBufferSource(); src.buffer = buf;
      const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 230;
      const pk = AC.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2200; pk.Q.value = 0.9; pk.gain.value = 5;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6800;
      const sec = AC.createGain(); sec.gain.value = 0.9;
      const sortie = (window.SELECTION && window.SELECTION.mix && window.SELECTION.mix() && window.SELECTION.mix().nina) || AC.destination; // voie « Nina » du mixeur
      const fg = AC.createGain(), t1 = AC.currentTime, dur = buf.duration; // fondus : pas de « clac » au début ni à la fin
      fg.gain.setValueAtTime(0, t1); fg.gain.linearRampToValueAtTime(1, t1 + 0.01); fg.gain.setValueAtTime(1, t1 + Math.max(0.02, dur - 0.05)); fg.gain.linearRampToValueAtTime(0, t1 + dur);
      src.connect(fg); fg.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(sec); sec.connect(sortie);
      [[0.15, 0.2], [0.3, 0.09]].forEach(([t, v]) => { // petit écho de haut-parleur de stade
        const dl = AC.createDelay(1); dl.delayTime.value = t;
        const gv = AC.createGain(); gv.gain.value = v;
        lp.connect(dl); dl.connect(gv); gv.connect(sortie);
      });
      src.onended = () => setTimeout(res, 350);
      src.start();
    });
  }
  window.SPEAKER = {
    charger, preparer, jouer,
    pret: () => !!session,
    duree: pcm => pcm.length / ((config && config.audio.sample_rate) || 22050)
  };
})();
