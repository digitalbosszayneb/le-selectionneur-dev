const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('selection.reglages', JSON.stringify({ source: 'euler', pseudo: 'test', cleLive: 'abc' })); window.WebSocket = class { constructor() { this.readyState = 0; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 100); } close() {} send() {} }; });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(500); await p.click('#go-muet');
  const vus = []; const fin = Date.now() + 130000; let dern = '';
  while (Date.now() < fin) { const t = await p.evaluate(() => { const b = document.getElementById('bulle'); return b.className.includes('cache') ? '' : b.textContent; }); if (t && t !== dern) { vus.push(t); dern = t; } await p.waitForTimeout(250); }
  console.log('bulles vues en 130 s :', vus.length, '| différentes :', new Set(vus).size);
  vus.forEach(t => console.log(' -', t.slice(0, 75)));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
