const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const init = () => { window.__urls = []; window.__ws = null; window.WebSocket = class { constructor(u) { this.url = u; this.readyState = 0; window.__urls.push(u); window.__ws = this; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen(); }, 100); } close() { this.readyState = 3; } send() {} }; window.__msg = o => window.__ws && window.__ws.onmessage({ data: JSON.stringify(o) }); };
  const vis = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.offsetParent !== null; }, s);
  // A : première fois, rien d'enregistré
  let ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(init);
  let p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(700);
  console.log('A formulaire visible:', await vis(p, '#rg'), '| pseudo vide:', await p.inputValue('#rg-pseudo') === '', '| message:', JSON.stringify(await p.textContent('#rg-msg')));
  await p.screenshot({ path: '/tmp/claude-0/s/023601958666/scratchpad/live/form.png' });
  await p.click('#go-muet'); await p.waitForTimeout(300);
  console.log('A start sans pseudo -> msg:', JSON.stringify(await p.textContent('#rg-msg')), '| connexions:', await p.evaluate(() => __urls.length), '| overlay encore là:', await vis(p, '#start'));
  await p.fill('#rg-pseudo', '@MonPseudo'); await p.click('#go-muet'); await p.waitForTimeout(300);
  console.log('A start sans clé -> msg:', JSON.stringify(await p.textContent('#rg-msg')));
  await p.fill('#rg-cle', 'cle-de-test-123'); await p.click('#go-muet'); await p.waitForTimeout(1500);
  const urls = await p.evaluate(() => __urls); const st = await p.evaluate(() => JSON.parse(localStorage.getItem('selection.reglages')));
  console.log('A connexion:', urls.map(u => u.replace(/apiKey=[^&]*/, 'apiKey=***')), '| enregistré:', st.source, st.pseudo, st.cleLive ? '(clé enregistrée)' : '(PAS de clé)', '| statut:', await p.textContent('#haut small'));
  console.log('A bas de l\'écran caché -> boutons:', !(await vis(p, '#pied .b')), '| note:', !(await vis(p, '#note')), '| saisie:', !(await vis(p, '#saisie')), '| score visible:', await vis(p, '#score'));
  // cadeau pendant la file : remerciement, sans changer le verdict
  const U = (id, n) => ({ uniqueId: id, nickname: n });
  await p.evaluate(u => __msg({ event: 'chat', data: { msgId: 'a1', comment: "j'ai aidé ma mamie avec ses courses", user: u } }), U('alice', 'Alice'));
  await p.evaluate(u => __msg({ event: 'gift', data: { msgId: 'g1', giftName: 'Rose', user: u } }), U('zed', 'Zed'));
  await p.evaluate(u => __msg({ event: 'like', data: { likeCount: 9, user: u } }), U('zed', 'Zed'));
  let merci = '', verdict = '', vusMerci = false; const fin = Date.now() + 60000;
  while (Date.now() < fin) {
    const s = await p.evaluate(() => ({ m: document.getElementById('merci').className.includes('on') ? document.getElementById('merci').textContent : '', sc: document.getElementById('score').textContent, e: __noel.etat() }));
    if (s.m) { merci = s.m; vusMerci = true; } verdict = s.sc;
    if (vusMerci && /Sages : 1/.test(s.sc) && !s.m) break; await p.waitForTimeout(400);
  }
  console.log('A remerciement affiché:', JSON.stringify(merci), '| score:', verdict);
  await p.screenshot({ path: '/tmp/claude-0/s/023601958666/scratchpad/live/direct.png' });
  await ctx.close();
  // B : réglages déjà enregistrés par le jeu
  ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(init);
  await ctx.addInitScript(() => localStorage.setItem('selection.reglages', JSON.stringify({ v: 4, source: 'tiktools', pseudo: 'deja', cleLive: 'kk', manche: 5 })));
  p = await ctx.newPage(); await p.goto('http://127.0.0.1:8341/noel.html?live'); await p.waitForTimeout(700);
  console.log('B préremplis:', await p.inputValue('#rg-src'), await p.inputValue('#rg-pseudo'), '| msg:', await p.textContent('#rg-msg'));
  await p.click('#go-muet'); await p.waitForTimeout(800);
  const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('selection.reglages')));
  console.log('B autres réglages du jeu conservés:', st2.manche === 5 && st2.v === 4, '| connexions:', await p.evaluate(() => __urls.map(u => u.replace(/apiKey=[^&]*/, 'apiKey=***'))));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
