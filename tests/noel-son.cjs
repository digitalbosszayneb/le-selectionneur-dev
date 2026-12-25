const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const err = [];
  p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) err.push(m.text()); });
  await p.goto('http://127.0.0.1:8341/noel.html'); await p.waitForTimeout(600); await p.click('#go-voix');
  await p.waitForFunction(() => document.getElementById('start').style.display === 'none', null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const ver = () => p.evaluate(() => ({ etat: __noel.sonEtat(), pill: document.getElementById('sonoff').classList.contains('on'), bulle: document.getElementById('bulle').className.includes('cache') ? '' : document.getElementById('bulle').textContent.slice(0, 40), parlant: __noel.parlant && __noel.parlant() }));
  console.log('1 départ        ', JSON.stringify(await ver()));
  await p.evaluate(() => __noel.couperSon()); await p.waitForTimeout(300);
  console.log('2 son coupé     ', JSON.stringify(await ver()));
  await p.waitForTimeout(3500);
  console.log('3 après 3,5 s   ', JSON.stringify(await ver()), '(le réveil automatique a pu relancer le son)');
  await p.evaluate(() => __noel.couperSon()); await p.waitForTimeout(200);
  const avant = await p.evaluate(() => __noel.sonEtat());
  await p.mouse.click(200, 400); await p.waitForTimeout(500);
  console.log('4 après un toucher', avant, '->', JSON.stringify(await ver()));
  console.log('erreurs:', JSON.stringify(err)); await b.close();
})();
