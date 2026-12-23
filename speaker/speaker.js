// Client de la voix locale. Une seule inférence en cours, les lectures passent avant les préchargements.
(function () {
  'use strict';
  const url = document.currentScript.src.replace('speaker.js', 'moteur.js');
  const cache = new Map(), file = [];
  // Renouvellement entre deux synthèses. Les PCM déjà lus ou en cache
  // n'appartiennent plus au Worker et restent disponibles pendant la rotation.
  const MAX_SYNTHESES = 64;
  let moteur, courant, charge = false, hz = 22050, n = 0, reprises = 0, rotations = 0;
  let dernierIncident = null, ferme = false;
  function terminer(erreur, pcm) {
    const t = courant;
    if (!t) return;
    clearTimeout(t.garde); courant = null;
    const renouveler = !erreur && t.texte && ++n >= MAX_SYNTHESES;
    if (erreur || renouveler) {
      if (erreur) dernierIncident = { cause: erreur.message, syntheses: n, urgent: !!t.urgent };
      else rotations++;
      if (moteur) moteur.terminate();
      moteur = null; charge = false; n = 0;
    }
    if (erreur) { reprises++; t.rej(erreur); }
    else t.res(pcm);
    // Profiter de la lecture du tampon prêt pour amorcer le moteur suivant.
    // Un échec du préchauffage ne déclenche pas de boucle.
    if (renouveler && !file.length) fabriquer('',false).catch(() => {});
    else suivant();
  }
  function suivant() {
    if (courant || !file.length) return;
    const t = courant = file.shift();
    try {
      if (!moteur) moteur = new Worker(url);
      const w = moteur;
      const panne = cause => { if (courant === t) terminer(Error('Piper indisponible (' + cause + ')')); };
      w.onerror = w.onmessageerror = () => panne('worker');
      w.onmessage = ({data}) => {
        if (courant !== t) return;
        if (data.erreur || (t.texte && !data.pcm?.length)) return panne(data.erreur ? 'synthèse' : 'tampon vide');
        charge = true; hz = data.hz; terminer(null,data.pcm);
      };
      t.garde = setTimeout(() => panne('délai'), charge ? 10500 : 24000);
      w.postMessage({texte:t.texte});
    } catch (_) { terminer(Error('Piper indisponible (initialisation)')); }
  }
  function fabriquer(texte, urgent) {
    if (ferme) return Promise.reject(Error('Jeu arrêté'));
    return new Promise((res,rej) => {
      // Même priorité = ordre d'arrivée. L'appel d'un candidat peut évincer
      // un préchargement. Une inférence déjà lancée ne monopolise pas le micro.
      file.push({texte,res,rej,urgent:Number(urgent)});
      file.sort((a,b)=>b.urgent-a.urgent);
      if (file.length>8) file.pop().rej(Error('priorité au direct'));
      suivant();
    });
  }
  // Les mots que la voix lit mal : on les écrit comme ils se prononcent
  const PRONONCE = [[/\btchats?\b|\bchat\b/gi, 'tchatte'], [/\bsupporters\b/gi, 'supporteurs'], [/\bsupporter\b/gi, 'supporteur'], [/\bteam\b/gi, 'tim'],
    [/\blives\b/gi, 'laïves'], [/\blive\b/gi, 'laïve'], [/\bfollows?\b/gi, 'folo'], [/\bVAR\b/g, 'vé a erre'], [/\bK\.O\.?/g, 'kao'], [/\bcrush\b/gi, 'creuche'], [/\bwesh\b/gi, 'ouèche'], [/\bmdr\b/gi, 'mort de rire']];
  // Mots anglais mal lus par Piper (vérifié par transcription : « coach » était lu « coche/code », « fit » « fie », « vibe » « vive »)
  PRONONCE.push([/\bcoach(?:e?s)?\b/gi, 'cotche'], [/\bfits?\b/gi, 'fitte'], [/\bvibes?\b/gi, 'vaïbe'], [/\bcorners?\b/gi, 'korneur']);
  // Indications phonétiques pour Piper seulement. L'affichage conserve le pseudo.
  PRONONCE.push([/\bzayneb\b/gi, 'Zaïneb'], [/\bmaya\b/gi, 'Maïa']);
  const prononcer = t => PRONONCE.reduce((x, [re, r]) => x.replace(re, r), t);

  function preparer(t, urgent = false) {
    const texte = prononcer(String(t || '').trim());
    if (!texte || texte.length > 320) return Promise.reject(Error('texte invalide'));
    if (cache.has(texte)) {
      const i = urgent ? file.findIndex(f => f.texte === texte) : -1;
      if (i>=0 && file[i].urgent < Number(urgent)) {
        file[i].urgent=Number(urgent);
        file.sort((a,b)=>b.urgent-a.urgent);
      }
      return cache.get(texte);
    }
    const p = fabriquer(texte,urgent);
    cache.set(texte,p);
    p.catch(() => { if (cache.get(texte) === p) cache.delete(texte); });
    if (cache.size > 18) cache.delete(cache.keys().next().value);
    return p;
  }
  // Joue avec un son de micro de stade : aigus et basses coupés, écho
  function jouer(pcm, AC, debut, signal) {
    if (signal?.aborted) return Promise.resolve(false);
    return new Promise((res, rej) => {
      const buf = AC.createBuffer(1, pcm.length, hz);
      let max = 0;
      for (let i = 0; i < pcm.length; i++) max = Math.max(max, Math.abs(pcm[i]));
      if (!(max > .0001) || !isFinite(max) || AC.state !== 'running') return rej(Error('son interrompu'));
      const g = 0.62 / max;
      const d = buf.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) d[i] = pcm[i] * g;
      const src = AC.createBufferSource(); src.buffer = buf;
      const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 230;
      const pk = AC.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2200; pk.Q.value = 0.9; pk.gain.value = 2;
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6800;
      const sec = AC.createGain(); sec.gain.value = 0.9;
      const sortie = (window.SELECTION && window.SELECTION.mix && window.SELECTION.mix() && window.SELECTION.mix().nina) || AC.destination; // voie « Nina » du mixeur
      const fg = AC.createGain(), t1 = AC.currentTime, dur = buf.duration; // fondus : pas de « clac » au début ni à la fin
      fg.gain.setValueAtTime(0, t1); fg.gain.linearRampToValueAtTime(1, t1 + 0.01); fg.gain.setValueAtTime(1, t1 + Math.max(0.02, dur - 0.05)); fg.gain.linearRampToValueAtTime(0, t1 + dur);
      src.connect(fg); fg.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(sec); sec.connect(sortie);
      const sorties = [sec];
      [[0.15, 0.10], [0.3, 0.045]].forEach(([t, v]) => { // petit écho de haut-parleur de stade
        const dl = AC.createDelay(1); dl.delayTime.value = t;
        const gv = AC.createGain(); gv.gain.value = v;
        sorties.push(gv);
        lp.connect(dl); dl.connect(gv); gv.connect(sortie);
      });
      let fini = false;
      const interrompre = () => fin(false);
      const fin = ok => {
        if (fini) return;
        fini = true;
        signal?.removeEventListener('abort',interrompre);
        // Couper également les deux retours retardés avant de rendre le micro.
        for (const noeud of sorties) noeud.disconnect();
        clearInterval(garde); src.onended = null;
        try { src.stop(); src.disconnect(); } catch (_) {}
        if (ok) res(true); else rej(Error('lecture interrompue'));
      };
      const garde = window.SELECTION.ctx.gardeLecture(AC,t1,dur,fin);
      src.onended = () => fin(AC.currentTime + 0.06 >= t1 + dur);
      signal?.addEventListener('abort',interrompre,{once:true});
      try { src.start(); if (debut) debut(); } catch (_) { fin(false); }
    });
  }

  window.SPEAKER = {
    arreter() {
      ferme = true;
      if (moteur) moteur.terminate();
      moteur = null; charge = false;
      const attente = file.splice(0);
      if (courant) { clearTimeout(courant.garde); attente.push(courant); courant = null; }
      for (const t of attente) t.rej(Error('Jeu arrêté'));
      cache.clear();
    },
    charger: () => charge ? Promise.resolve() : fabriquer('',false),
    preparer, jouer, pret: () => charge, duree: pcm => pcm.length/hz,
    etat: () => ({charge, reprises, rotations, dernierIncident, attente:file.length, cache:cache.size})
  };
})();
