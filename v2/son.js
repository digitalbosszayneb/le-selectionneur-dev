// LE SÉLECTIONNEUR — ambiance sonore : musique de fond originale (groove moderne, fabriquée en direct, donc libre de droits),
// réactions du public (applaudissements, rires, huées, « oooh »), bruitages comiques. Tout est synthétisé : aucun fichier, aucun droit d'auteur.
// La musique baisse toute seule dès que Dédé ou Nina parlent (les voix ne sont jamais couvertes).
(function () {
  'use strict';
  const S = () => window.SELECTION, AC = () => S() && S().audio && S().audio(), MIX = () => (S() && S().mix && S().mix()) || null, OUT = canal => { const m = MIX(); return m ? m[canal || 'sfx'] : null; };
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
  const ok = (f, canal) => (a, b) => { const ac = AC(), d = OUT(canal); if (!ac || !d) return; try { f(ac, d, ac.currentTime + .02, a, b); } catch (e) { /* audio indisponible */ } };

  // ---- le public ----
  let irBuf = null;
  const reverb = ac => { if (irBuf && irBuf.sampleRate === ac.sampleRate) return irBuf; const n = ac.sampleRate * .8 | 0; irBuf = ac.createBuffer(1, n, ac.sampleRate); const x = irBuf.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * .35; x[i] = y * Math.exp(-i / (ac.sampleRate * .16)); } return irBuf; };
  SONS2.applaus = ok((ac, d, t, k) => {
    k = typeof k === 'number' && k > 0 ? k : 1; const dur = 2.2 * k + .6, sr = ac.sampleRate, n = sr * dur | 0, buf = ac.createBuffer(1, n, sr), x = buf.getChannelData(0);
    const claques = Math.floor(150 * dur);
    for (let c = 0; c < claques; c++) {                  // chaque claquement : un petit bruit mou (filtré deux fois, 8 à 22 ms) qui s'éteint en douceur
      const pos = (.5 - .5 * Math.cos(Math.PI * Math.pow(Math.random(), .85))) * (n - sr * .05) | 0, l = sr * rnd(.008, .022) | 0, a = .1 + Math.random() * .5, kf = rnd(.16, .42);
      let y = 0, y2 = 0; for (let j = 0; j < l; j++) { y += ((Math.random() * 2 - 1) - y) * kf; y2 += (y - y2) * kf; x[pos + j] += y2 * a * Math.min(1, j / (sr * .0015)) * Math.exp(-j / (l * .3)) * 3; }
    }
    let pic = 0; for (let i = 0; i < n; i++) pic = Math.max(pic, Math.abs(x[i])); const nrm = pic > 0 ? .55 / pic : 1; for (let i = 0; i < n; i++) x[i] *= nrm;
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), cv = ac.createConvolver(), sec = ac.createGain(), hum = ac.createGain();
    s.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 450; lp.type = 'lowpass'; lp.frequency.value = 5200; cv.buffer = reverb(ac); sec.gain.value = .5; hum.gain.value = .75;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + dur * .3); g.gain.setValueAtTime(1, t + dur * .6); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(hp).connect(lp).connect(g); g.connect(hum).connect(d); g.connect(cv).connect(sec).connect(d); s.start(t);
  }, 'public');
  SONS2.rires = ok((ac, d, t) => {                       // rires de public : plusieurs « ha ha ha » qui se chevauchent
    for (let v = 0; v < 4; v++) { const f = rnd(190, 300), n = 6 + (Math.random() * 3 | 0), t0 = t + v * rnd(.04, .14); for (let i = 0; i < n; i++) { const ti = t0 + i * rnd(.11, .15); voix(ac, d, ti, .1, f * (1.12 - i * .035), f * (1.0 - i * .035), .1 * (1 - i / (n + 2)), 760, 1250, .02); souffle(ac, d, ti, .08, .04, 'bandpass', 2500, 1, .01); } }
  }, 'public');
  SONS2.huee = ok((ac, d, t) => { for (let v = 0; v < 5; v++) voix(ac, d, t + v * .05, 1.7, rnd(130, 175), rnd(105, 135), .1, 420, 850, .5); souffle(ac, d, t, 1.6, .05, 'bandpass', 700, .7, .5); }, 'public');
  SONS2.ooh = ok((ac, d, t) => { for (let v = 0; v < 5; v++) { const f = rnd(200, 270); voix(ac, d, t + v * .04, 1.2, f, f * 1.35, .08, 400, 800, .35); } }, 'public');
  SONS2.ahh = ok((ac, d, t) => { for (let v = 0; v < 4; v++) { const f = rnd(210, 280); voix(ac, d, t + v * .04, 1.1, f * 1.2, f * .9, .08, 750, 1200, .25); } }, 'public');
  SONS2.cri = ok((ac, d, t) => { for (let v = 0; v < 6; v++) { const f = rnd(260, 340); voix(ac, d, t + v * .03, .95, f, f * 1.45, .08, 800, 1300, .22); } SONS2.applaus(.5); }, 'public');
  // ---- bruitages comiques ----
  SONS2.klaxon = ok((ac, d, t) => { [[0, .2], [.27, .7]].forEach(([dt, du]) => [392, 494, 587].forEach(f => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f * (1 + rnd(-.003, .003)); l.type = 'lowpass'; l.frequency.value = 2400; env(g, t + dt, .02, .07, du); o.connect(l).connect(g).connect(d); o.start(t + dt); o.stop(t + dt + du + .1); })); });
  SONS2.boing = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(620, t + .09); o.frequency.exponentialRampToValueAtTime(210, t + .5); vib.frequency.value = 24; vg.gain.value = 40; vib.connect(vg).connect(o.frequency); env(g, t, .01, .3, .5); o.connect(g).connect(d); o.start(t); vib.start(t); o.stop(t + .6); vib.stop(t + .6); });
  SONS2.glisse = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(260, t + .8); env(g, t, .02, .18, .8); o.connect(g).connect(d); o.start(t); o.stop(t + .9); });
  SONS2.rimshot = ok((ac, d, t) => {                    // « ba-dum-tss » : caisse claire douce + cymbale étouffée
    [0, .2].forEach(dt => { souffle(ac, d, t + dt, .14, .22, 'bandpass', 1700, .9, .002); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(200, t + dt); o.frequency.exponentialRampToValueAtTime(110, t + dt + .1); env(g, t + dt, .003, .35, .13); o.connect(g).connect(d); o.start(t + dt); o.stop(t + dt + .2); });
    souffle(ac, d, t + .42, .5, .09, 'bandpass', 5200, .8, .004);
  });
  SONS2.tic = ok((ac, d, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1250; env(g, t, .002, .2, .05); o.connect(g).connect(d); o.start(t); o.stop(t + .08); });
  SONS2.coeur = ok((ac, d, t) => { [0, .2].forEach((dt, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(72, t + dt); o.frequency.exponentialRampToValueAtTime(42, t + dt + .12); env(g, t + dt, .01, i ? .55 : .8, .16); o.connect(g).connect(d); o.start(t + dt); o.stop(t + dt + .2); }); });
  SONS2.ding = ok((ac, d, t) => { [1318, 1975, 2637].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; env(g, t, .005, .11 / (i + 1), .9); o.connect(g).connect(d); o.start(t); o.stop(t + 1); }); });
  SONS2.whoosh = ok((ac, d, t) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit(ac); s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3500, t + .45); env(g, t, .15, .35, .3); s.connect(f).connect(g).connect(d); s.start(t); s.stop(t + .6); });
  SONS2.coupe = ok((ac, d, t) => {                       // victoire : accord de cuivres qui gonfle + cymbale + cris du public
    SONS2.cri();
    [261.63, 329.63, 392, 523.25].forEach(f => [-6, 6].forEach(c => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; l.type = 'lowpass'; l.frequency.setValueAtTime(700, t); l.frequency.linearRampToValueAtTime(2000, t + .3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.035, t + .22); g.gain.setValueAtTime(.035, t + 1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.9); o.connect(l).connect(g).connect(d); o.start(t); o.stop(t + 2); }));
    souffle(ac, d, t, 1.6, .1, 'bandpass', 4200, .7, .004);
  });

  // ---- la musique de fond : groove « pop / afro-house » (piano électrique, basse ronde, caisse claire douce), pas de sons de console ----
  const M = { g: null, ac: null, mode: 'calme', step: 0, next: 0, timer: 0 };
  const ROOT = [55, 43.65, 65.41, 49];                                   // La - Fa - Do - Sol
  const ACC = [[220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 261.63, 329.63, 392], [196, 246.94, 293.66, 392]];
  const PAT = {
    calme:   { bpm: 100, kick: [0, 7, 10], clap: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], ohat: [14], rim: [], bass: [0, 3, 6, 10, 14], keys: [0, 6, 10], vol: .85 },
    chaud:   { bpm: 110, kick: [0, 4, 8, 12], clap: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ohat: [2, 6, 10, 14], rim: [3, 7, 11, 15], bass: [0, 3, 6, 8, 11, 14], keys: [2, 5, 10, 13], vol: 1 },
    tension: { bpm: 118, kick: [0, 4, 8, 12], clap: [4, 12, 14, 15], hat: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15], ohat: [], rim: [], bass: [0, 2, 4, 6, 8, 10, 12, 14], keys: [0, 8], vol: 1.05 }
  };
  const OFF = ac => { const m = MIX(); return m && m.musique; };
  const kick = (ac, d, t, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(46, t + .12); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.85 * v, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + .24); o.connect(g).connect(d); o.start(t); o.stop(t + .3); };
  const clap = (ac, d, t, v) => { for (let i = 0; i < 2; i++) souffle(ac, d, t + i * .012, .1, .2 * v, 'bandpass', 1700, 1, .002); souffle(ac, d, t + .024, .16, .1 * v, 'bandpass', 1400, .9, .004); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(150, t + .08); env(g, t, .002, .2 * v, .1); o.connect(g).connect(d); o.start(t); o.stop(t + .15); };
  const hat = (ac, d, t, v, open) => { const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit(ac); s.loop = true; hp.type = 'highpass'; hp.frequency.value = 6200; lp.type = 'lowpass'; lp.frequency.value = 10500; env(g, t, .001, (open ? .06 : .045) * v, open ? .16 : .035); s.connect(hp).connect(lp).connect(g).connect(d); s.start(t, Math.random()); s.stop(t + (open ? .22 : .08)); };
  const rim = (ac, d, t, v) => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(560, t + .04); f.type = 'bandpass'; f.frequency.value = 900; env(g, t, .001, .09 * v, .06); o.connect(f).connect(g).connect(d); o.start(t); o.stop(t + .1); };
  const basse = (ac, d, t, f, dur, v) => { const o = ac.createOscillator(), o2 = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sine'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.exponentialRampToValueAtTime(130, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.42 * v, t + .01); g.gain.setValueAtTime(.42 * v, t + dur * .6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .06); const g2 = ac.createGain(); g2.gain.value = .22; o.connect(g); o2.connect(l).connect(g2).connect(g); g.connect(d); o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1); };
  // piano électrique : modulation de fréquence douce, le son d'un Rhodes
  const piano = (ac, d, t, f, dur, v) => { const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain(), lp = ac.createBiquadFilter(); c.frequency.value = f; m.frequency.value = f; mg.gain.setValueAtTime(f * .9, t); mg.gain.exponentialRampToValueAtTime(f * .04, t + dur * .7); m.connect(mg).connect(c.frequency); lp.type = 'lowpass'; lp.frequency.value = 2600; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.075 * v, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); c.connect(lp).connect(g).connect(d); c.start(t); m.start(t); c.stop(t + dur + .05); m.stop(t + dur + .05); };
  const nappe = (ac, d, t, notes, dur, v) => notes.slice(0, 3).forEach(f => [-7, 7].forEach(c => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f / 2; o.detune.value = c; l.type = 'lowpass'; l.frequency.value = 650; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.012 * v, t + dur * .35); g.gain.linearRampToValueAtTime(0.0001, t + dur * 1.05); o.connect(l).connect(g).connect(d); o.start(t); o.stop(t + dur * 1.1); }));
  function pas(ac, d, t) {
    const p = PAT[M.mode] || PAT.calme, s = M.step % 16, bar = (M.step >> 4) % 4, v = p.vol;
    if (p.kick.includes(s)) kick(ac, d, t, v);
    if (p.clap.includes(s)) clap(ac, d, t, v);
    if (p.hat.includes(s)) hat(ac, d, t, v * (s % 4 === 2 ? 1 : s % 2 ? .5 : .75), false);
    if (p.ohat.includes(s)) hat(ac, d, t, v, true);
    if (p.rim.includes(s)) rim(ac, d, t, v);
    const dt = 60 / p.bpm / 4;
    if (p.bass.includes(s)) basse(ac, d, t, ROOT[bar] * (s === 6 || s === 14 ? 2 : s === 11 ? 1.5 : 1), dt * (s % 4 === 3 ? 1.4 : 2.2), v);
    if (p.keys.includes(s)) ACC[bar].forEach((f, i) => piano(ac, d, t + i * .012, f, dt * (s === 0 ? 7 : 3.2), v * (i === 3 ? .6 : 1)));
    if (s === 0) nappe(ac, d, t, ACC[bar], dt * 16, v);
    if (M.mode === 'tension' && s === 0 && bar % 2 === 1) souffle(ac, d, t, dt * 15, .05, 'bandpass', 1400, 1.2, dt * 14);
  }
  function boucle() {
    const ac = AC(); if (!ac || !M.g) return;
    const p = PAT[M.mode] || PAT.calme, dt = 60 / p.bpm / 4;
    if (M.next < ac.currentTime - .1) M.next = ac.currentTime + .05;
    while (M.next < ac.currentTime + .3) { const sw = M.step % 2 ? dt * .14 : 0; pas(ac, M.g, M.next + sw); M.next += dt; M.step++; }   // léger swing : ça respire
  }
  function demarrer(ac) {
    const out = OFF(ac); if (!out) return;
    M.ac = ac; M.g = ac.createGain(); M.g.gain.value = 0.0001; M.g.connect(out); M.next = ac.currentTime + .1; M.step = 0;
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
    const parle = window.V2?.nina?.api?.N?.parle || (coach() && coach().classList.contains('parle')) || (micro() && micro().classList.contains('on'));
    const niveau = (parle ? .03 : .11) * (document.hidden ? 0 : 1);
    M.g.gain.setTargetAtTime(niveau, ac.currentTime, parle ? .08 : .7);
    const m = MIX(); if (m) m.duck.gain.setTargetAtTime(parle ? .6 : 1, ac.currentTime, .12);
  }, 140);
  window.MUSIQUE = { mode: m => { if (PAT[m]) M.mode = m; }, mode_: () => M.mode, actif: () => !!M.timer };
})();
