// Deux pages réelles, un relais de test en mémoire. Aucun paquet vers TikTok ou un courtier.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base='http://127.0.0.1:8351/';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 const erreurs=[],relais=new Set(),euler=[];
 try{
  const context=await b.newContext({serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await context.routeWebSocket(/.*/,ws=>{
    if(new URL(ws.url()).hostname==='ws.eulerstream.com'){euler.push(ws);return;}
    relais.add(ws);ws.onClose(()=>relais.delete(ws));
    ws.onMessage(data=>{
      if(data[0]===16)ws.send(Buffer.from([32,2,0,0]));
      if((data[0]&240)===48)for(const r of relais)if(r!==ws)r.send(data);
    });
  });
  const jeu=await context.newPage(),regie=await context.newPage();
  for(const p of [jeu,regie]){p.setDefaultTimeout(12000);p.on('pageerror',e=>erreurs.push(e.message));}
  await jeu.goto(base+'selection.html?live');await regie.goto(base+'selection-regie.html');
  assert.equal(euler.length,0);
  await jeu.click('#ouvrir');await jeu.fill('#compte','fictif');await jeu.fill('#secret','TEST-HORS-LIGNE');
  await jeu.click('#lier');
  const etat=()=>jeu.evaluate(()=>EssaiDede.resume());
  await jeu.waitForFunction(()=>EssaiDede.resume().reseau.etat.startsWith('Socket ouverte'));
  assert.equal((await etat()).reseau.recus,0);
  await jeu.click('#jumeler');
  const code=await jeu.locator('#code').textContent();
  await regie.fill('#entree',code.split(' · ').at(-1));await regie.click('#connexion');
  await jeu.click('.fermer');assert(!(await jeu.textContent('#code')),'Le champ de jumelage doit être vide');
  await regie.waitForFunction(()=>document.getElementById('etat').textContent.includes('Jeu relié'));
  assert.equal(relais.size,2);assert.equal(euler.length,1);
  const ordre=async action=>regie.click('[data-action="'+action+'"]');
  const utilisateur={uniqueId:'Karim',nickname:'Nom de test'};
  const msg={type:'WebcastChatMessage',data:{comment:'🇲🇦',user:utilisateur,msgId:'1'}};
  const envoyer=(...messages)=>euler.at(-1).send(JSON.stringify({messages}));
  envoyer({type:'member',data:{user:utilisateur}},{type:'like',data:{likeCount:17,user:utilisateur}});
  await jeu.waitForFunction(()=>EssaiDede.resume().stats.likes===17);
  assert.equal((await etat()).phase,'attente');assert.match((await etat()).reseau.etat,/attente du chat/);
  envoyer(msg,msg,{event:'chat',data:{comment:'Chili',user:{uniqueId:'Tom'},msgId:'2'}},{type:'gift',data:{user:utilisateur,msgId:'3'}});
  await jeu.waitForFunction(()=>EssaiDede.prises.length>0);
  assert.equal(await jeu.textContent('#nom'),'@Karim');assert.equal((await etat()).stats.doublons,1);
  assert.equal((await etat()).stats.cadeaux,1);assert.equal((await etat()).reseau.etat,'Chat reçu');
  await ordre('pause');await jeu.waitForFunction(()=>EssaiDede.resume().pause);
  await regie.waitForFunction(()=>document.getElementById('retour').textContent.includes('reçue'));
  await regie.click('[data-n="2"]');await jeu.waitForFunction(()=>EssaiDede.resume().places===0);
  await ordre('muet');await jeu.waitForFunction(()=>EssaiDede.mesures().muet);
  await ordre('son');await jeu.waitForFunction(()=>!EssaiDede.mesures().muet);
  await ordre('reprise');await jeu.waitForFunction(()=>!EssaiDede.resume().pause);
  await euler[0].close({code:1001,reason:'essai'});
  await jeu.waitForFunction(()=>EssaiDede.resume().reseau.etat.includes('Déconnecté'));
  await jeu.waitForFunction(()=>EssaiDede.resume().reseau.etat.startsWith('Socket ouverte'));
  assert.equal(euler.length,2);envoyer(msg);
  await jeu.waitForFunction(()=>EssaiDede.resume().stats.doublons===2);
  await jeu.waitForFunction(()=>EssaiDede.journal.length===1);
  await ordre('nina');await jeu.waitForFunction(()=>EssaiDede.prises.some(p=>p.qui==='Nina'));
  assert(!JSON.stringify(await etat()).includes('TEST-HORS-LIGNE'));
  regie.once('dialog',d=>d.accept());await ordre('stop');
  await jeu.waitForFunction(()=>EssaiDede.resume().phase==='fin');
  await regie.waitForFunction(()=>document.getElementById('etat').textContent.includes('fin'));
  assert.equal((await etat()).stats.places,2);
  assert.deepEqual(erreurs,[]);console.log('OK • 2 écrans, chat, don, likes, doublons, voix, pause, modération, audio, reprise, reconnexion et arrêt confirmé');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
