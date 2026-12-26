const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.URL_DU_JEU||'http://127.0.0.1:8351/selection.html';
async function scenario(engine,tempo,photos){
 const b=await engine.launch(engine===chromium?{executablePath:'/usr/bin/chromium'}:{});
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const erreurs=[];
 p.on('pageerror',e=>erreurs.push(e.message.slice(0,140)));
 p.on('response',r=>{if(r.status()>=400)erreurs.push(r.url().split('/').at(-1))});
 const shot=async n=>{if(photos&&process.env.PHOTOS)await p.screenshot({path:process.env.PHOTOS+n+'.jpg',quality:83});};
 try{
  await p.goto(url);await p.waitForTimeout(320);await shot(0);
  assert.deepEqual(erreurs,[]);
  await p.tap('#ouvrir');await p.selectOption('#rythme',tempo);await p.tap('.fermer');await p.tap('#start');
  await p.waitForTimeout(1550);await shot(1);
  await p.waitForFunction(()=>EssaiDede.journal.length>=1,null,{timeout:13000});
  await shot(2);
  await p.waitForFunction(()=>EssaiDede.journal[1]?.total,null,{timeout:36000});
  const r=await p.evaluate(()=>({stats:EssaiDede.resume().stats,prises:EssaiDede.prises.map(x=>[x.qui,x.texte.slice(0,20)]),journal:EssaiDede.journal,mes:EssaiDede.mesures()}));
  console.log(engine.name(),tempo,JSON.stringify(r));
  assert(r.stats.oui&&r.stats.non&&r.prises.length>=4);
  if(tempo!=='court')assert(r.prises.some(([qui])=>qui==='Nina'));
  await p.tap('#cadeau');assert.equal(await p.evaluate(()=>EssaiDede.resume().stats.cadeaux),1);
  await p.tap('#pause');assert(await p.isVisible('#pauseEcran'));await p.tap('#pause');await p.tap('#stop');
  assert.equal(await p.evaluate(()=>EssaiDede.resume().phase),'fin');assert.deepEqual(erreurs,[]);
 }finally{await b.close();}
}
(async()=>{const res=await Promise.allSettled([scenario(chromium,'court'),scenario(webkit,'moyen',true),scenario(chromium,'long')]);for(const r of res)if(r.status==='rejected'){console.log(r.reason);process.exitCode=1;}})()
