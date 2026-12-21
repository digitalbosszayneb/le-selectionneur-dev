// Test tactile sans aucun accès au compte. Aucun identifiant réel.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const origine=process.env.JEU_TEST || 'http://127.0.0.1:8341/';
(async()=>{
 const moteur=process.env.WEBKIT ? webkit:chromium;
 const b=await moteur.launch(moteur===chromium?{executablePath:'/usr/bin/chromium'}:{});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const erreurs=[];
 p.on('pageerror',e=>erreurs.push(e.message.slice(0,95)));
 p.setDefaultTimeout(15500);
 await p.route('**/*',r=>r.request().url().startsWith(origine)?r.continue():r.abort());
 await p.addInitScript(()=>{
   window.connexions=[];
   window.WebSocket=class{
     constructor(url){this.readyState=0;this.euler=new URL(url).hostname==='ws.eulerstream.com';connexions.push(this);
       setTimeout(()=>{if(!this.readyState){this.readyState=1;this.onopen?.();}},10);}
     close(){this.readyState=3;this.onclose?.({code:1006});}
     send(){}
   };
 });
 await p.goto(origine+'?live&v='+(process.env.VERSION||'test'));
 await p.waitForFunction(()=>window.SELECTION&&window.REGIE);
 const tap=s=>p.locator(s).tap();
 assert.ok(await p.locator('#engrenage').isVisible());
 if(process.env.IMAGES)await p.screenshot({path:'/tmp/ddaccueil.png'});
 await tap('#engrenage');
 await p.waitForFunction(()=>document.querySelector('#reglages.on')?.getBoundingClientRect().right<=innerWidth+1);
 await tap('#r-fermer');
 await tap('#config-euler');
 await p.waitForFunction(()=>document.querySelector('#reglages.on')?.getBoundingClientRect().right<=innerWidth+1);
 assert.equal(await p.inputValue('#r-source'),'euler');
 assert.equal(await p.getAttribute('#r-clelive','type'),'password');
 if(process.env.IMAGES)await p.screenshot({path:'/tmp/ddeuler.png'});
 await p.fill('#r-pseudo','@test_local');
 await p.fill('#r-clelive','simulation_locale');
 await tap('#r-valider');
 assert.equal(await p.evaluate(()=>connexions.length),0);
 await tap('#demarrer');
 await p.waitForFunction(()=>connexions.some(x=>x.euler&&x.readyState===1));
 assert.ok(await p.evaluate(()=>document.body.classList.contains('diffusion')&&getComputedStyle(document.getElementById('reglages')).display==='none'));
 console.log('Réglages et raccourci Euler accessibles avant démarrage, clé masquée, connexion simulée.');
 await p.waitForFunction(()=>document.querySelector('#micro.on, #coach.parle'),null,{timeout:35000});
 if(process.env.IMAGES)await p.screenshot({path:'/tmp/ddstop.png'});
 await p.evaluate(()=>{SELECTION.recevoir('chat',{uniqueId:'Nora',nickname:'Nora',comment:'Belgique'}); TELECOMMANDE.pause(true);});
 await tap('#arret-jeu');
 await p.waitForFunction(()=>SELECTION.arrete()&&SELECTION.audio().state==='closed');
 assert.ok(await p.locator('#jeu-eteint').isVisible());
 await p.waitForTimeout(5100);
 assert.ok(await p.evaluate(()=>connexions.every(x=>x.readyState===3)&&!SPEAKER.pret()&&SELECTION.audio().state==='closed'));
 await tap('#retour-jeu');
 await p.waitForURL(/diffusion=0/);
 await p.waitForFunction(()=>window.SELECTION&&window.REGIE);
 assert.equal(await p.evaluate(()=>SELECTION.J().joueurs.Nora?.pts),1);
 await tap('#engrenage');
 assert.ok(await p.evaluate(()=>document.getElementById('r-source').value==='euler'&&!!document.getElementById('r-clelive').value));
 await p.selectOption('#r-source','tiktools');
 assert.ok(await p.evaluate(()=>!document.getElementById('r-clelive').value));
 if (moteur===chromium) {
   await p.goto(origine+'?live&partage=1&v='+(process.env.VERSION||'test'));
   await p.waitForFunction(()=>window.SELECTION&&window.REGIE);
   assert.ok(await p.isChecked('#partage')&&await p.isVisible('#config-euler')&&await p.isVisible('#engrenage'));
   await tap('#demarrer');
   const masque=()=>p.evaluate(()=>['arret-jeu','engrenage','reglages','lancer','bandeau'].every(id=>!document.getElementById(id).getClientRects().length));
   assert.ok(await masque());
   if(process.env.IMAGES)await p.screenshot({path:'/tmp/ddpartage.png'});
   const cdp=await p.context().newCDPSession(p);
   const toucher=(type,x=195,y=422)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y}]});
   await toucher('touchStart'); await p.waitForTimeout(500); await toucher('touchEnd');
   await toucher('touchStart'); await toucher('touchMove',270); await p.waitForTimeout(2100); await toucher('touchEnd');
   assert.ok(await masque()&&await p.evaluate(()=>!SELECTION.arrete()));
   await p.evaluate(()=>{TELECOMMANDE.pause(true);connexions.forEach(x=>x.close());});
   await toucher('touchStart');
   await p.waitForTimeout(1200);
   assert.ok(await p.evaluate(()=>!SELECTION.arrete()));
   await p.waitForFunction(()=>SELECTION.arrete()&&SELECTION.audio().state==='closed',null,{timeout:3500});
   await toucher('touchEnd');
   assert.ok(await masque()&&await p.isVisible('#jeu-eteint')&&!await p.isVisible('#retour-jeu'));
   console.log('Partage sans commandes, appui court et glissement ignorés, arrêt après appui prolongé sans liaison, écran de fin public.');
 }
 assert.deepEqual(erreurs,[]);
 console.log('Arrêt immédiat y compris en pause, audio fermé, pas de reconnexion, score et configuration conservés, clés séparées.');
 }finally{await b.close();}
})().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1;});
