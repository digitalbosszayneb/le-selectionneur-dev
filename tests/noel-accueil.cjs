const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('selection.reglages', JSON.stringify({ source: 'euler', pseudo: 'test', cleLive: 'abc' })); window.__ws = null; window.WebSocket = class { constructor() { this.readyState = 0; window.__ws = this; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 100); } close() {} send() {} }; window.__msg = o => window.__ws && window.__ws.onmessage({ data: JSON.stringify(o) }); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(500);
  await p.evaluate(() => { window.NOEL_VOIX['Bonjour Lucas !'] = 'x.mp3'; });   // simule un prénom enregistré
  await p.click('#go-muet'); await p.waitForTimeout(1500);
  const join = (id, nom) => p.evaluate(([id, nom]) => __msg({ event: 'member', data: { msgId: '0', user: { uniqueId: id, nickname: nom } } }), [id, nom]);
  const vus = []; let dB = '', dBul = '';
  const suivre = async ms => { const f = Date.now() + ms; while (Date.now() < f) { const s = await p.evaluate(() => ({ b: document.getElementById('bienvenue').className.includes('on') ? document.getElementById('bienvenue').textContent : '', t: document.getElementById('bulle').className.includes('cache') ? '' : document.getElementById('bulle').textContent.slice(0, 60) })); if (s.b && s.b !== dB) { dB = s.b; vus.push('BANDEAU ' + s.b); } if (s.t && s.t !== dBul && dB) { dBul = s.t; vus.push('  bulle: ' + s.t); } await p.waitForTimeout(200); } };
  await join('lucas75', 'Lucas_75'); await join('lucas75', 'Lucas_75'); await join('van', 'vanilla6457'); await join('mal', 'sale connard');
  await suivre(48000);
  console.log(vus.join('\n'));
  // question de règle puis nouvelle réponse tout de suite
  await p.evaluate(() => __msg({ event: 'chat', data: { msgId: 'q1', comment: 'faut faire quoi?', user: { uniqueId: 'vq', nickname: 'vanilla' } } }));
  let stamp = ''; let f = Date.now() + 40000; while (Date.now() < f) { const s = await p.evaluate(() => document.getElementById('verdict').className.includes('on') ? document.getElementById('verdict').textContent : ''); if (s) { stamp = s; break; } await p.waitForTimeout(300); }
  await p.evaluate(() => __msg({ event: 'chat', data: { msgId: 'q2', comment: "j'ai aidé ma mamie avec ses courses", user: { uniqueId: 'vq', nickname: 'vanilla' } } }));
  await p.waitForTimeout(1000); console.log('tampon règle:', stamp, '| deuxième message accepté, file:', await p.evaluate(() => __noel.etat().file + (__noel.etat().enCours ? 1 : 0)));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
