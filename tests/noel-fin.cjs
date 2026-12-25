const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const init = () => { localStorage.setItem('selection.reglages', JSON.stringify({ source: 'euler', pseudo: 'test', cleLive: 'abc' })); window.__ws = null; window.WebSocket = class { constructor(u) { this.url = u; this.readyState = 0; window.__ws = this; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 100); } close() { this.readyState = 3; } send() {} }; window.__msg = o => window.__ws && window.__ws.onmessage({ data: JSON.stringify(o) }); };
  const U = (id, n) => ({ uniqueId: id, nickname: n });
  const chat = (p, mid, id, nom, t) => p.evaluate(([mid, u, t]) => __msg({ event: 'chat', data: { msgId: mid, comment: t, user: u } }), [mid, U(id, nom), t]);
  const etat = p => p.evaluate(() => ({ f: __noel.finEtat(), q: __noel.etat().file, ec: __noel.etat().enCours, d: getComputedStyle(document.getElementById('dernier')).display, a: document.getElementById('adieu').className, at: document.getElementById('adieu').textContent.replace(/\s+/g, ' '), b: document.getElementById('bulle').className.includes('cache') ? '' : document.getElementById('bulle').textContent.slice(0, 70) }));
  const SH = '/tmp/claude-0/s/023601958666/scratchpad/live/';
  const err = [];
  const ouvrir = async voix => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(init); const p = await ctx.newPage(); p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); }); await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(600); await p.click(voix ? '#go-voix' : '#go-muet'); await p.waitForTimeout(voix ? 6000 : 1500); return p; };
  let p = await ouvrir(true);
  console.log('1 clés de tampons (échantillon):', await p.evaluate(() => Object.keys(__noel.voix().tampons).filter(k => /fin|adi/.test(k)).slice(0, 8)));
  await p.context().close();
  // 2 : sans voix, 3 personnes en file, double-tap puis deuxième double-tap = au revoir tout de suite
  p = await ouvrir(false);
  for (const [i, n] of [['u1', 'Une'], ['u2', 'Deux'], ['u3', 'Trois']]) await chat(p, i, i, n, "j'ai fait la vaisselle sans qu'on me le demande");
  for (let i = 0; i < 40 && !(await p.evaluate(() => __noel.etat().enCours)); i++) await p.waitForTimeout(500);
  await p.mouse.dblclick(190, 300); await p.waitForTimeout(1500); const t1 = await etat(p);
  await p.mouse.dblclick(190, 300); await p.waitForTimeout(500);
  console.log('2 après 1er double-tap: état', t1.f, '| bandeau', t1.d, '| après 2e:', await p.evaluate(() => document.getElementById('dernier').textContent));
  fin = Date.now() + 90000; while (Date.now() < fin) { s = await etat(p); if (s.f === 3) break; await p.waitForTimeout(500); }
  await p.waitForTimeout(1500); s = await etat(p); console.log('2 au revoir :', s.f === 3, '| file restante:', s.q, '|', s.at);
  // 3 : double-tap à côté du Père Noël = rien
  const p3 = await ouvrir(false); await p3.mouse.dblclick(30, 700); await p3.waitForTimeout(500); console.log('3 double-tap hors Père Noël -> état:', await p3.evaluate(() => __noel.finEtat()));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
