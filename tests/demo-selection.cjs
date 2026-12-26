const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const erreurs=[];
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const base=process.env.URL_DU_JEU||'http://127.0.0.1:8352/';
  p.on('pageerror',e=>erreurs.push(e.message));
  p.on('websocket',()=>erreurs.push('socket interdite'));
  await p.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():(erreurs.push('requête externe'),r.abort()));
  await p.goto(base+'?live');
  assert.equal(await p.textContent('#badge'),'DÉMO');
  await p.tap('#ouvrir');await p.uncheck('#auto');await p.tap('.fermer');
  await p.tap('#cadeau');
  await p.waitForFunction(()=>EssaiDede.prises.length>=2,null,{timeout:10500});
  const don=await p.evaluate(()=>[EssaiDede.prises.map(v=>v.texte),EssaiDede.resume().phase,EssaiDede.resume().stats.places]);
  console.log('Don',don);assert.equal(don[0][0],'@Salma');assert.match(don[0][1],/merci/i);
  assert.deepEqual(don.slice(1),['attente',0]);
  await p.fill('#pseudo','@Lina');await p.fill('#souhait','🇧🇪');await p.tap('#postuler button');
  await p.waitForFunction(()=>document.querySelector('#nom').textContent==='@Lina');
  assert.equal(await p.textContent('#pays'),'Belgique');
  await p.tap('#exemples button:first-child');assert.equal(await p.evaluate(()=>EssaiDede.resume().stats.places),1);
  await p.tap('#stop');await p.reload();
  await p.tap('#ouvrir');await p.tap('#cent');
  await p.waitForFunction(()=>EssaiDede.resume().places===99);
  const res=await p.evaluate(()=>[EssaiDede.resume().stats.places,document.querySelector('#attente').textContent,document.querySelector('#delai').textContent]);
  console.log('100 candidatures',res);assert.equal(res[0],100);assert.match(res[2],/estimée/);
  await p.tap('#stop');await p.waitForTimeout(500);
  assert.deepEqual(await p.evaluate(()=>[EssaiDede.mesures().sources,EssaiDede.resume().places]),[0,0]);
  assert.deepEqual(erreurs,[]);console.log('Démo isolée et arrêt vérifiés');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
