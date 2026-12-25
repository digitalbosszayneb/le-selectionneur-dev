const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
const DPR = Number(process.env.DPR || 2.6667), FPS = 30, MAXF = Number(process.env.MAXF || 99999), OUT = process.env.OUT || '/tmp/claude-0/s/023601958666/scratchpad/video/frames';
(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const dur = [0, 1, 2, 3].map(i => Math.round(parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 /home/user/le-selectionneur-dev/noel/voix/pn_pro_0${i}.mp3`).toString()) * 1000));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: DPR });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERREUR', e));
  await p.clock.install({ time: 0 });
  await p.goto('http://127.0.0.1:8341/noel.html?annonce'); await p.waitForTimeout(800);
  const now = await p.evaluate(() => Date.now()); await p.clock.pauseAt(now + 300);   // fige l'horloge : le temps n'avance plus que par runFor
  await p.clock.runFor(500);                                   // laisse le décor s'installer
  await p.evaluate(d => { window.__t0 = performance.now(); window.__noel.promo(d); }, dur);
  let f = 0, fini = false, tFrame = Date.now();
  while (f < MAXF) {
    await p.clock.runFor(1000 / FPS);
    await p.screenshot({ path: `${OUT}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); f++;
    if (f % 30 === 0) { console.log('images', f, ((Date.now() - tFrame) / 30 / 1000).toFixed(2) + ' s/image'); tFrame = Date.now(); }
    if (!fini && await p.evaluate(() => window.__promoFini)) { fini = true; for (let k = 0; k < 8 && f < MAXF; k++) { await p.clock.runFor(1000 / FPS); await p.screenshot({ path: `${OUT}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); f++; } break; }
  }
  const log = await p.evaluate(() => ({ t0: window.__t0, l: window.__promoLog }));
  fs.writeFileSync(OUT + '/../log.json', JSON.stringify({ dur, t0: log.t0, lignes: log.l, images: f, fps: FPS }));
  console.log('FINI', f, 'images', JSON.stringify(log.l.map(x => Math.round(x.t - log.t0))));
  await b.close();
})();
