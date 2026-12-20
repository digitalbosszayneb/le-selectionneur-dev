// LE SÉLECTIONNEUR — ambiance sonore : musique de fond originale (groove moderne, fabriquée en direct, donc libre de droits),
// réactions du public (applaudissements, rires, huées, « oooh »), bruitages comiques. Tout est synthétisé : aucun fichier, aucun droit d'auteur.
// La musique baisse toute seule dès que Dédé ou Nina parlent (les voix ne sont jamais couvertes).
(function () {
  'use strict';
  const S = () => window.SELECTION, AC = () => S() && S().audio && S().audio(), OUT = () => (S() && S().bus && S().bus()) || null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const SONS2 = window.SONS2 = {};
  let bruitBuf = null;
  const bruit = ac => { if (!bruitBuf || bruitBuf.sampleRate !== ac.sampleRate) { const n = ac.sampleRate * 2; bruitBuf = ac.createBuffer(1, n, ac.sampleRate); const d = bruitBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return bruitBuf; };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  // une bouffée de bruit filtré
  const souffle = (ac, dest, t, dur, vol, type, f, q, a) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit(ac); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; env(g, t, a || .005, vol, dur); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + .1); };
  // une voix de foule : dent de scie passée dans deux filtres de voyelle
  const voix = (ac, dest, t, dur, f0, f1, vol, v1, v2, att) => {
    const o = ac.createOscillator(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
    vib.frequency.value = rnd(4.5, 6.5); vg.gain.value = f0 * .015; vib.connect(vg).connect(o.frequency);
    a.type = b.type = 'bandpass'; a.frequency.value = v1; b.frequency.value = v2; a.Q.value = b.Q.value = 4;
    env(g, t, att || dur * .3, vol, dur * .75);
    o.connect(a); o.connect(b); a.connect(g); b.connect(g); g.connect(dest);
    o.start(t); vib.start(t); o.stop(t + dur + .1); vib.stop(t + dur + .1);
  };
  const ok = f => (a, b) => { const ac = AC(), d = OUT(); if (!ac || !d) return; try { f(ac, d, ac.currentTime + .02, a, b); } catch (e) { /* audio indisponible */ } };

  // ---- le public ----
  SONS2.applaus = ok((ac, d, t, k) => {
    k = typeof k === 'number' && k > 0 ? k : 1; const dur = 2.4 * k + .6, n = ac.sampleRate * dur | 0, buf = ac.createBuffer(1, n, ac.sampleRate), x = buf.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * .015;
    const claques = Math.floor(260 * dur);
    for (let c = 0; c < claques; c++) { const p = Math.random(), pos = (.5 - .5 * Math.cos(Math.PI * Math.pow(p, .8))) * (n - 200) | 0, l = 30 + (Math.random() * 60 | 0), a = .25 + Math.random() * .7; for (let j = 0; j < l; j++) x[pos + j] += (Math.random() * 2 - 1) * a * Math.pow(1 - j / l, 2.2); }
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), bp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 900; bp.type = 'peaking'; bp.frequency.value = 2600; bp.gain.value = 5;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.55, t + dur * .3); g.gain.setValueAtTime(.55, t + dur * .6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(hp).connect(bp).connect(g).connect(d); s.start(t);
  });
  SONS2.rires = ok((ac, d, t) => {                       // rires de public : plusieurs « ha ha ha » qui se chevauchent
    for (let v = 0; v < 4; v++) { const f = rnd(190, 300), n = 6 + (Math.random() * 3 | 0), t0 = t + v * rnd(.04, .14); for (let i = 0; i < n; i++) { const ti = t0 + i * rnd(.11, .15); voix(ac, d, ti, .1, f * (1.12 - i * .035), f * (1.0 - i * .035), .1 * (1 - i / (n + 2)), 760, 1250, .02); souffle(ac, d, ti, .08, .04, 'bandpass', 2500, 1, .01); } }
  });
  SONS2.huee = ok((ac, d, t) => { for (let v = 0; v < 5; v++) voix(ac, d, t + v * .05, 1.7, rnd(130, 175), rnd(105, 135), .1, 420, 850, .5); souffle(ac, d, t, 1.6, .05, 'bandpass', 700, .7, .5); });
  SONS2.ooh = ok((ac, d, t) => { for (let v = 0; v < 5; v++) { const f = rnd(200, 270); voix(ac, d, t + v * .04, 1.2, f, f * 1.35, .08, 400, 800, .35); } });
  SONS2.ahh = ok((ac, d, t) => { for (let v = 0; v < 4; v++) { const f = rnd(210, 280); voix(ac, d, t + v * .04, 1.1, f * 1.2, f * .9, .08, 750, 1200, .25); } });
  SONS2.cri = ok((ac, d, t) => { for (let v = 0; v < 6; v++) { const f = rnd(260, 340); voix(ac, d, t + v * .03, .95, f, f * 1.45, .08, 800, 1300, .22); } SONS2.applaus(.5); });
  // ---- bruitages comiques ----
  SONS2.klaxon = ok((ac, d, t) => { [[0, .2], [.27, .7]].forEach(([dt, du]) => [392, 494, 587].forEach(f => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f * (1 + rnd(-.003, .003)); l.type = 'lowpass'; l.frequency.value = 2400; env(g, t + dt, .02, .07, du); o.connect(l).connect(g).connect(d); o.start(t + dt); o.stop(t + dt + du + .1); })); });
  SONS2.boing = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(620, t + .09); o.frequency.exponentialRampToValueAtTime(210, t + .5); vib.frequency.value = 24; vg.gain.value = 40; vib.connect(vg).connect(o.frequency); env(g, t, .01, .3, .5); o.connect(g).connect(d); o.start(t); vib.start(t); o.stop(t + .6); vib.stop(t + .6); });
  SONS2.glisse = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(260, t + .8); env(g, t, .02, .18, .8); o.connect(g).connect(d); o.start(t); o.stop(t + .9); });
  SONS2.rimshot = ok((ac, d, t) => { [0, .2].forEach(dt => { souffle(ac, d, t + dt, .12, .5, 'bandpass', 1900, .8); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(190, t + dt); o.frequency.exponentialRampToValueAtTime(110, t + dt + .1); env(g, t + dt, .005, .4, .1); o.connect(g).connect(d); o.start(t + dt); o.stop(t + dt + .15); }); souffle(ac, d, t + .42, .7, .3, 'highpass', 6500, .7); });
  SONS2.tic = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1250; env(g, t, .002, .2, .05); o.connect(g).connect(d); o.start(t); o.stop(t + .08); });
  SONS2.coeur = ok((ac, d, t) => { [0, .2].forEach((dt, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(72, t + dt); o.frequency.exponentialRampToValueAtTime(42, t + dt + .12); env(g, t + dt, .01, i ? .55 : .8, .16); o.connect(g).connect(d); o.start(t + dt); o.stop(t + dt + .2); }); });
  SONS2.ding = ok((ac, d, t) => { [1318, 1975, 2637].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; env(g, t, .005, .11 / (i + 1), .9); o.connect(g).connect(d); o.start(t); o.stop(t + 1); }); });
  SONS2.whoosh = ok((ac, d, t) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit(ac); s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3500, t + .45); env(g, t, .15, .35, .3); s.connect(f).connect(g).connect(d); s.start(t); s.stop(t + .6); });
  SONS2.coupe = ok((ac, d, t) => { SONS2.cri(); [523, 659, 784, 1047, 1319].forEach((f, i) => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 2200; env(g, t + i * .13, .02, .08, i === 4 ? 1.3 : .28); o.connect(l).connect(g).connect(d); o.start(t + i * .13); o.stop(t + i * .13 + 1.4); }); });

  // ---- la musique de fond ----
  const M = { g: null, ac: null, mode: 'calme', step: 0, next: 0, timer: 0, duck: false };
  const ROOT = [55, 43.65, 65.41, 49], ACC = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]];
  const PAT = {
    calme:   { bpm: 98,  kick: [0, 10], clap: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], ohat: [], bass: [0, 3, 6, 10, 13], stab: [6, 14], vol: .8 },
    chaud:   { bpm: 108, kick: [0, 4, 8, 12], clap: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15], ohat: [2, 6, 10, 14], bass: [0, 2, 3, 6, 8, 10, 11, 14], stab: [2, 6, 10, 13], vol: 1 },
    tension: { bpm: 118, kick: [0, 4, 8, 12, 14], clap: [], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ohat: [], bass: [0, 2, 4, 6, 8, 10, 12, 14], stab: [0, 8], vol: 1.05 }
  };
  const kick = (ac, d, t, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + .14); env(g, t, .004, .9 * v, .2); o.connect(g).connect(d); o.start(t); o.stop(t + .3); };
  const clap = (ac, d, t, v) => { for (let i = 0; i < 3; i++) souffle(ac, d, t + i * .011, .09, .32 * v, 'bandpass', 1500, 1.2, .002); souffle(ac, d, t + .03, .16, .16 * v, 'bandpass', 1300, 1, .004); };
  const hat = (ac, d, t, v, open) => souffle(ac, d, t, open ? .18 : .04, (open ? .1 : .07) * v, 'highpass', 7500, .7, .001);
  const basse = (ac, d, t, f, dur, v) => { const o = ac.createOscillator(), o2 = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(900, t); l.frequency.exponentialRampToValueAtTime(240, t + dur); env(g, t, .008, .22 * v, dur); o.connect(l); o2.connect(l); l.connect(g).connect(d); o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05); };
  const stab = (ac, d, t, notes, v) => notes.forEach(f => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f * 2; l.type = 'lowpass'; l.frequency.setValueAtTime(2400, t); l.frequency.exponentialRampToValueAtTime(500, t + .22); env(g, t, .005, .045 * v, .22); o.connect(l).connect(g).connect(d); o.start(t); o.stop(t + .3); });
  const pad = (ac, d, t, notes, dur, v) => notes.forEach(f => [-4, 4].forEach(c => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; l.type = 'lowpass'; l.frequency.value = 800; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.014 * v, t + dur * .4); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.connect(l).connect(g).connect(d); o.start(t); o.stop(t + dur + .1); }));
  function pas(ac, d, t) {
    const p = PAT[M.mode] || PAT.calme, s = M.step % 16, bar = (M.step >> 4) % 4, v = p.vol;
    if (p.kick.includes(s)) kick(ac, d, t, v);
    if (p.clap.includes(s)) clap(ac, d, t, v);
    if (p.hat.includes(s)) hat(ac, d, t, v * (M.mode === 'tension' ? .6 + s / 24 : (s % 4 === 2 ? 1 : .6)), false);
    if (p.ohat.includes(s)) hat(ac, d, t, v, true);
    if (p.bass.includes(s)) basse(ac, d, t, ROOT[bar] * (s % 8 === 6 || s === 13 ? 2 : s % 5 === 3 ? 1.5 : 1), .22, v);
    if (p.stab.includes(s)) stab(ac, d, t, ACC[bar], v);
    if (s === 0) pad(ac, d, t, ACC[bar].map(f => f / 2), 60 / p.bpm * 4, v);
    if (M.mode === 'tension' && s === 0) souffle(ac, d, t, 60 / p.bpm * 3.6, .13, 'bandpass', 900, 1.5, 60 / p.bpm * 3.4);
  }
  function boucle() {
    const ac = AC(); if (!ac || !M.g) return;
    const p = PAT[M.mode] || PAT.calme, dt = 60 / p.bpm / 4;
    if (M.next < ac.currentTime - .1) M.next = ac.currentTime + .05;
    while (M.next < ac.currentTime + .3) { pas(ac, M.g, M.next); M.next += dt; M.step++; }
  }
  function demarrer(ac) {
    M.ac = ac; M.g = ac.createGain(); M.g.gain.value = 0.0001; M.g.connect(ac.destination); M.next = ac.currentTime + .1; M.step = 0;
    M.timer = setInterval(boucle, 90);
  }
  function arreter() { clearInterval(M.timer); M.timer = 0; if (M.g) { try { M.g.disconnect(); } catch (e) { /* rien */ } } M.g = null; M.ac = null; }
  // surveille : musique active ? voix en cours (on baisse) ?
  const coach = () => document.getElementById('coach'), micro = () => document.getElementById('micro');
  setInterval(() => {
    const ac = AC(), R = (S() && S().ctx && S().ctx.reglages()) || {};
    const voulue = !!ac && ac.state === 'running' && R.sons !== false && R.musique !== false;
    if (M.ac && ac !== M.ac) arreter();
    if (voulue && !M.timer) demarrer(ac);
    if (!voulue && M.timer) arreter();
    if (!M.g) return;
    const parle = (coach() && coach().classList.contains('parle')) || (micro() && micro().classList.contains('on'));
    const niveau = (Number(R.musiqueVol) > 0 ? Number(R.musiqueVol) : 1) * (parle ? .06 : .3) * (document.hidden ? 0 : 1);
    M.g.gain.setTargetAtTime(niveau, ac.currentTime, parle ? .06 : .6);
    const bus = OUT(); if (bus) bus.gain.setTargetAtTime(parle ? .6 : 1, ac.currentTime, .1);
  }, 140);
  window.MUSIQUE = { mode: m => { if (PAT[m]) M.mode = m; }, mode_: () => M.mode, actif: () => !!M.timer };
})();
