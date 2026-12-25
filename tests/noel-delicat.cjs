const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.setItem('selection.reglages', JSON.stringify({ source: 'euler', pseudo: 'test', cleLive: 'abc' })); window.__ws = null; window.WebSocket = class { constructor() { this.readyState = 0; window.__ws = this; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 100); } close() {} send() {} }; window.__msg = o => window.__ws && window.__ws.onmessage({ data: JSON.stringify(o) }); });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(500); await p.click('#go-muet'); await p.waitForTimeout(1500);
  const chat = (id, nom, t) => p.evaluate(([id, nom, t]) => __msg({ event: 'chat', data: { msgId: 'm' + id, comment: t, user: { uniqueId: id, nickname: nom } } }), [id, nom, t]);
  const cas = [['a', 'Alice', "j'ai perdu mon père cette année"], ['b', 'Bob', 'je veux mourir'], ['c', 'Carl', "j'aide ma maman qui est malade"], ['d', 'Dina', "j'ai donné mon goûter à mon chien"]];
  for (const [id, nom, t] of cas) await chat(id, nom, t);
  const res = {}; const fin = Date.now() + 170000; let suiv = null;
  while (Date.now() < fin && Object.keys(res).length < 4) {
    const s = await p.evaluate(() => ({ q: (document.querySelector('#courant .qui') || {}).textContent || '', r: (document.querySelector('#courant .raison') || {}).textContent || '', v: document.getElementById('verdict').className.includes('on') ? document.getElementById('verdict').textContent : '', b: document.getElementById('bulle').className.includes('cache') ? '' : document.getElementById('bulle').textContent, g: document.getElementById('cadeau').className.includes('on') ? document.getElementById('cadeau').textContent : '' }));
    const m = (s.q.match(/@(\w+)/) || [])[1]; if (m) { const o = res[m] = res[m] || { raison: s.r, lignes: new Set(), stamp: '', cadeau: '' }; o.raison = s.r || o.raison; if (s.v) o.stamp = s.v; if (s.g) o.cadeau = s.g.replace(/\s+/g, ' ').trim(); if (s.b) o.lignes.add(s.b.slice(0, 70)); }
    await p.waitForTimeout(300);
    if (Object.values(res).filter(o => o.stamp).length >= 4 && Object.keys(res).length >= 4) { await p.waitForTimeout(2500); break; }
  }
  for (const [k, o] of Object.entries(res)) console.log(k, '| écran:', o.raison.slice(0, 40), '| tampon:', o.stamp, '| cadeau:', o.cadeau || '—', '\n    ', [...o.lignes].slice(0, 3).join(' // '));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
