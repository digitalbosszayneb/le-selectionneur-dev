/* Le réseau est entièrement simulé. Le jeu, le mélangeur, les MP3, les deux pages et le protocole de régie sont ceux du dépôt. */
const {chromium,webkit} = require('playwright');
const assert = require('node:assert/strict');
const url = 'http://127.0.0.1:8341';
const verif = (b,nom)=>{assert(b,nom);console.log('OK',nom);};
async function ouvrir(b, horloge=false) {
  const c=await b.newContext({viewport:{width:430,height:932},serviceWorkers:'block'});
  await c.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await c.addInitScript(()=>{
    if(location.protocol!=='http:') return;
    const liaison=new BroadcastChannel('test-mqtt');
    window.sockets=[];
    window.WebSocket=class {
      constructor(_,protocol){
        this.mqtt=protocol==='mqtt';
        this.readyState=0; sockets.push(this);
        if(this.mqtt) liaison.onmessage=e=>this.message(e.data);
        setTimeout(()=>{this.readyState=1; this.onopen?.();},10);
      }
      message(data){if(this.readyState===1)this.onmessage?.({data});}
      send(data){
        if(!this.mqtt) return;
        const u=new Uint8Array(data);
        if(u[0]===16) setTimeout(()=>this.message(new Uint8Array([32,2,0,0]).buffer),10);
        if(u[0]===192) this.message(new Uint8Array([208,0]).buffer);
        if(u[0]>>4===3) liaison.postMessage(u.buffer);
      }
      close(){this.readyState=3; this.onclose?.({code:1006});}
    };
    if(location.pathname.endsWith('regie.html'))return;
    const code=crypto.randomUUID().replaceAll('-','');
    localStorage.setItem('selection.regie.code',code);
    localStorage.setItem('selection.telecommande',JSON.stringify({code,actif:true}));
    if(!localStorage.getItem('selection.reglages'))localStorage.setItem('selection.reglages',JSON.stringify({source:'euler',pseudo:'studio',cleLive:crypto.randomUUID(),sons:false,musique:false}));
    window.traces=[];
    const d=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const debut=this.context.currentTime;
      const r=d.apply(this,args);
      if(this.buffer.duration>.15) {
        const l={t:Math.round(this.buffer.duration*1000),signal:this.buffer.getChannelData(0).some(v=>Math.abs(v)>.01)};
        traces.push(l);
        this.addEventListener('ended',()=>l.lu=Math.round((this.context.currentTime-debut)*1000));
      }
      return r;
    };
    window.injecter=(type,id,comment,autres={})=>SELECTION.recevoirBrut({type,data:{user:{uniqueId:id,nickname:id},comment,...autres}});
    window.statut=id=>SELECTION.ctx.presence(SELECTION.spect(id));
  });
  const p=await c.newPage();
  c.on('page',t=>t.on('pageerror',e=>console.error('page',e.message.slice(0,90))));
  if(horloge) await p.clock.install({time:new Date(2026,11,20,11,0,0)});
  await p.goto(url+'/?live');
  await p.waitForFunction(()=>window.SELECTION?.ctx && window.TELECOMMANDE);
  return [c,p];
}
async function activite(b) {
  const [c,p]=await ouvrir(b,true);
  try {
    verif(await p.evaluate(()=>document.body.classList.contains('diffusion')&&!SELECTION.ctx.demo && document.getElementById('engrenage').offsetWidth>0 && getComputedStyle(document.getElementById('reglages')).display==='none'),'diffusion avec accès aux réglages, panneau masqué, sans démo');
    verif(await p.evaluate(async()=>{
      const x=SELECTION.ctx;
      return !x.actifs() && !await SELECTION.lancerTirs() && !await SPECTACLE.var() && !await SPECTACLE.conference() && !x.lancerQuiz() && !SELECTION.quizCode();
    }),'salle vide, aucun jeu interactif');
    verif(await p.evaluate(()=>{
      injecter('like','Ana','',{likeCount:1100,msgId:'ola1'});
      const s=SELECTION;
      return s.J().likeurs.Ana.n===1100 && !s.J().joueurs.Ana && !s.ctx.actifs() && document.querySelector('#annonce').textContent.includes('OLA');
    }),'les likes déclenchent la ola sans joueur ni points');
    await p.evaluate(()=>injecter('WebcastMemberMessage','Lina'));
    verif(await p.evaluate(()=>SELECTION.ctx.arrivees()===1 && statut('Lina')==='spectateur' && !SELECTION.ctx.actifs()),'arrivée sans faux joueur');
    await p.evaluate(()=>{
      injecter('WebcastChatMessage','Lina','France',{msgId:'1'});
      injecter('WebcastChatMessage','Lina','France',{msgId:'1'});
      SELECTION.spect('Lina').selectionne=true;
      V2.terrain();
    });
    verif(await p.evaluate(()=>statut('Lina')==='actif' && SELECTION.J().joueurs.Lina.pts===1 && V2.vie.equipe.some(a=>a.o.pays==='fr') && !!SELECTION.ctx.joueursQuiz()),'1 active, équipe visible, commentaire dédoublonné');
    await p.clock.fastForward(41000);
    await p.evaluate(()=>{injecter('chat','Sara','Maroc');injecter('chat','studio','salut');});
    verif(await p.evaluate(()=>SELECTION.ctx.actifs()===2 && !SELECTION.ctx.estActif(SELECTION.spect('studio'))),'deux joueuses, hôte exclue');
    await p.clock.fastForward(36000);
    verif(await p.evaluate(()=>{V2.terrain();return statut('Lina')==='inactif' && SELECTION.ctx.actifs()===1 && !V2.vie.equipe.some(a=>a.o.pays==='fr') && !SELECTION.ctx.joueursQuiz() && !SELECTION.ctx.lancerQuiz();}),'inactivité progressive, quiz réservé aux sélectionnés actifs');
    await p.clock.fastForward(175000);
    verif(await p.evaluate(()=>statut('Lina')==='ancien' && SELECTION.J().joueurs.Lina.pts===1 && !SELECTION.ctx.actifs()),'ancienne participante, points conservés');
    await p.evaluate(()=>{injecter('chat','Lina','France');injecter('chat','Lina','Maroc');});
    verif(await p.evaluate(()=>SELECTION.spect('Lina').pays==='fr' && SELECTION.J().joueurs.Lina.pts===2 && SELECTION.spect('Lina').selectionne),'retour avec équipe verrouillée et cumul des points');
    verif(await p.evaluate(()=>{
      injecter('WebcastGiftMessage','Mia','',{giftName:'Rose',giftType:1,repeatCount:1,msgId:'gift-1'});
      injecter('WebcastGiftMessage','Mia','',{giftName:'Rose',giftType:1,repeatCount:1,repeatEnd:true,msgId:'gift-2'});
      return document.querySelector('.salut-donateur')?.textContent.includes('Mia') && SELECTION.J().rois.Mia.d===1 && !SELECTION.J().joueurs.Mia && SELECTION.ctx.actifs()===1 && SELECTION.annonces.some(x=>x.cadeau && /mia/i.test(x.micro));
    }),'cadeau en série, merci nominatif, aucun avantage');
    verif(await p.evaluate(async()=>{
      // L'horloge simulée a déjà dépassé la première manche non démarrée.
      const s=SELECTION;
      s.prolonger(Date.now()+22000-s.manche().fin);
      const points=s.J().joueurs.Lina.pts;
      const libre=!await s.lancerTirs() && !s.ctx.lancerQuiz() && !await SPECTACLE.var() && !await SPECTACLE.conference();
      s.prolonger(120000);
      return libre && !document.querySelector('#cages.on,#evt.on') && s.J().joueurs.Lina.pts===points;
    }),'pas de collision tirs, VAR, conférence ou quiz avec le coup de sifflet final');
    verif(await p.evaluate(()=>{
      SELECTION.ctx.lancerQuiz();
      const lance=!!SELECTION.quizCode();
      injecter('WebcastRoomUserSeqMessage','',null,{totalUser:0});
      const cumul=!!SELECTION.quizCode();
      injecter('roomUser','',null,{viewerCount:0});
      const vide=!SELECTION.quizCode()&&!SELECTION.ctx.actifs();
      injecter('chat','Lina','France');
      return lance && cumul && vide && SELECTION.ctx.actifs()===1;
    }),'compteur cumulatif ignoré, zéro explicite coupe le quiz, commentaire prioritaire');
    await p.evaluate(()=>{SELECTION.ctx.reglages().voix=false;SELECTION.lancerTirs();});
    verif(await p.evaluate(()=>document.querySelector('#cages.on')!==null),'tirs avec joueuse active');
    verif(await p.evaluate(()=>{
      const m=document.querySelector('#micro'), cg=document.querySelector('#cages');
      const b=document.querySelector('#bulle'), t=document.querySelector('#b-texte');
      const libre=m.getBoundingClientRect().top>=cg.getBoundingClientRect().bottom;
      b.classList.add('cri');
      t.textContent="J’AI PLONGÉ DU MAUVAIS CÔTÉ… C’EST CHAUD. ON RECOMMENCE ?";
      return libre && t.scrollHeight<=t.clientHeight+1 && t.scrollWidth<=t.clientWidth+1;
    }),'chiffres des cages dégagés et réplique criée entièrement lisible');
    await p.evaluate(()=>injecter('roomUser','',null,{viewerCount:0}));
    verif(await p.evaluate(()=>!document.querySelector('#cages.on')),'retrait des cages vides');
    verif(await p.evaluate(()=>{
      const s=SELECTION, avant=JSON.stringify(s.J().scores);
      injecter('gift','Noa','',{giftName:'Lion',diamondCount:5000,msgId:'lion1'});
      return s.J().rois.Noa?.d===5000 && document.querySelector('#reaction.on')?.textContent.includes('Noa') &&
        s.annonces.some(a=>a.cadeau && /noa/i.test(a.micro)) && JSON.stringify(s.J().scores)===avant && !s.ctx.actifs() && !s.J().joueurs.Noa;
    }),'grand cadeau, réaction et merci nominatif sans réveiller les joueurs ni changer le score');
  } finally {await c.close();}
}
async function minuit(b) {
  const [c,p]=await ouvrir(b,true);
  try {
    await p.clock.setSystemTime(new Date(2026,11,20,23,59,50));
    await p.evaluate(()=>injecter('chat','Sara','Belgique'));
    const hier=await p.evaluate(()=>SELECTION.J().date);
    await p.clock.setSystemTime(new Date(2026,11,21,0,0,4));
    verif(await p.evaluate(hier=>{
      injecter('chat','Sara','Belgique');
      const s=SELECTION;
      return s.J().date!==hier && s.J().joueurs.Sara.pts===1 && s.manche().scores.be===2 && s.spect('Sara').pays==='be';
    },hier),'minuit, premier point du jour intact, équipe et manche conservées');
  } finally {await c.close();}
}
async function reglages(b) {
  const [c,p]=await ouvrir(b,true);
  try {
    await p.evaluate(()=>{
      window.changer=minutes=>{
        const champ=document.getElementById('r-manche');
        champ.value=minutes;
        champ.dispatchEvent(new Event('change',{bubbles:true}));
      };
      TELECOMMANDE.fermer();
      document.getElementById('engrenage').click();
    });
    verif(await p.evaluate(()=>document.getElementById('r-manche').value==='5'),'réglage initial de cinq minutes');
    await p.evaluate(()=>{
      document.getElementById('r-fermer').click();
      SELECTION.annonces.push({expire:1});
      V2.coupe=null;
      document.getElementById('demarrer').click();
      injecter('chat','Sara','Belgique');
    });
    await p.clock.fastForward(61000);
    verif(await p.evaluate(()=>{
      const m=SELECTION.manche(),fin=m.fin;
      changer(7);
      return m.fin===fin+120000 && m.scores.be===1 && m.n===1;
    }),'changement à sept minutes sans remise à zéro du temps ou du score');
    await p.clock.fastForward(331000);
    verif(await p.evaluate(()=>{
      const m=SELECTION.manche(),fin=m.fin;
      changer(3);
      injecter('chat','Mina','Belgique');
      return m.rush && m.fin===fin && m.scores.be===3;
    }),'30 dernières secondes intactes et points doublés');
    await p.clock.fastForward(30000);
    verif(await p.evaluate(()=>SELECTION.manche().phase==='podium' && SELECTION.manche().scores.be===3 && SELECTION.J().trophees.be===1),'score final conservé pendant la célébration');
    await p.clock.fastForward(11500);
    verif(await p.evaluate(()=>{
      if(SELECTION.manche().phase!=='attente' || SELECTION.reste()!==180000) return false;
      injecter('chat','Sara','Belgique');
      const m=SELECTION.manche(),reste=m.fin-Date.now();
      return m.n===2 && reste>176000 && reste<=180000 && SELECTION.J().trophees.be===1;
    }),'trois minutes choisies appliquées au match suivant et coupe attribuée');
    await p.reload();
    verif(await p.evaluate(()=>SELECTION.ctx.reglages().manche===3),'réglage personnalisé conservé après rechargement');
  } finally {await c.close();}
}
async function duree(b) {
  const [c,p]=await ouvrir(b,true);
  try {
    await p.evaluate(()=>{
      // Test du chronomètre et de la comptabilité. Le son a son propre test en temps réel.
      TELECOMMANDE.fermer();
      SELECTION.ctx.reglages().voix=false; SELECTION.ctx.reglages().speaker=false;
      ANIMATEUR.actif=false;
      SELECTION.annonces.push({expire:1});
      V2.coupe=null;
      document.querySelector('#demarrer').click();
    });
    for(let i=0;i<60;i++) {
      await p.evaluate(i=>{
        injecter('chat','Sara','Belgique',{msgId:'b'+i});
        injecter('gift','Mia','',{giftName:'Rose',msgId:'g'+i});
      },i);
      await p.clock.fastForward(301000);
      assert.equal(await p.evaluate(()=>SELECTION.manche().phase),'podium');
      await p.clock.fastForward(11500);
      assert.equal(await p.evaluate(()=>SELECTION.manche().phase),'attente');
    }
    const r=await p.evaluate(()=>[SELECTION.J().matchs,SELECTION.J().trophees.be,SELECTION.J().joueurs.Sara.pts,SELECTION.J().rois.Mia.d,SELECTION.journal().length,SELECTION.ctx.actifs(),SELECTION.J().joueurs.Mia]);
    console.log('60 manches', r);
    verif(r[0]===60 && r[1]===60 && r[2]===60 && r[3]===60 && r[4]<=40 && !r[5] && !r[6],'5 heures simulées, coupe, points, inactivité, journal borné');
  } finally {await c.close();}
}
async function regie(b) {
  const [c,p]=await ouvrir(b);
  try {
    await p.check('#partage');
    await p.evaluate(()=>{SELECTION.pause=true; SELECTION.annonces.push({microSeul:'test',expire:1}); SELECTION.ctx.reglages().speaker=false;});
    await p.click('#demarrer');
    const t=await c.newPage(); await t.goto(url+'/regie.html');
    await t.waitForFunction(()=>document.querySelector('#p-canal').classList.contains('ok'),null,{timeout:10000});
    await p.evaluate(()=>sockets.find(s=>!s.mqtt).message(JSON.stringify({messages:[{method:'WebcastChatMessage',data:{user:{uniqueId:'Nora'},comment:'Belgique'}}]})));
    await t.waitForFunction(()=>document.querySelector('#chat').textContent.includes('Belgique'),null,{timeout:10000});
    verif(await p.evaluate(()=>SELECTION.J().joueurs.Nora.pts===1 && !JSON.stringify(TELECOMMANDE.etat()).includes(SELECTION.ctx.reglages().cleLive)),'journal de la régie synchronisé sans clé');
    await t.evaluate(()=>{const i=document.querySelector('input[data-v=nina]');i.value=65;i.dispatchEvent(new Event('change'));});
    await p.waitForFunction(()=>SELECTION.volumes().nina===.65);
    await t.click('#muet');
    await p.waitForFunction(()=>SELECTION.ctx.reglages().muetTout && SELECTION.mix().nina.gain.value<.02);
    verif(await t.evaluate(()=>document.querySelector('#retours').textContent.includes('volume')),'volume, coupure réelle du gain et accusé de réception');
    await p.evaluate(()=>sockets.forEach(s=>s.close()));
    await p.waitForFunction(()=>sockets.filter(s=>s.readyState===1).length===2 && TELECOMMANDE.canal.etat==='connecté',null,{timeout:16000});
    await p.evaluate(()=>sockets.find(s=>!s.mqtt&&s.readyState===1).message(JSON.stringify({event:'chat',data:{uniqueId:'Nora',comment:'Belgique'}})));
    await t.waitForFunction(()=>document.querySelectorAll('#chat .chat').length>=2);
    verif(await p.evaluate(()=>SELECTION.J().joueurs.Nora.pts===2),'reconnexion des deux canaux et reprise de la réception');
    await t.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
    verif(await t.evaluate(()=>{const b=document.getElementById('stop').getBoundingClientRect();return b.top>=0&&b.bottom<innerHeight;}) && !await p.isVisible('#arret-jeu'),'arrêt visible après défilement uniquement sur la régie');
    await t.click('#stop');
    await p.waitForFunction(()=>SELECTION.arrete() && SELECTION.audio().state==='closed',null,{timeout:5000});
    verif(await p.locator('#jeu-eteint').isVisible(),'arrêt immédiat depuis la tablette');
  } finally {await c.close();}
}
async function enchainement(b) {
  const [c,p]=await ouvrir(b);
  try{
    await p.evaluate(()=>{
      SELECTION.annonces.push({expire:1});
      V2.nina.proba=1;
      ANIMATEUR.calme=async()=>true;
      window.historique=[];
      const qui=document.getElementById('b-qui');
      new MutationObserver(()=>{
        if(qui.textContent.includes('lit la fiche de'))historique.push(qui.textContent.split(' ').pop());
      }).observe(qui,{childList:true});
    });
    await p.click('#demarrer');
    await p.waitForFunction(()=>SPEAKER.pret(),null,{timeout:45000});
    await p.evaluate(()=>injecter('chat','Sara','France je cours plus vite que le coach'));
    await p.waitForFunction(()=>V2.nina.api.N.parle,null,{timeout:22000});
    await p.evaluate(()=>{
      injecter('chat','Lina','Belgique je tire dans la lucarne');
      injecter('chat','Maya','Je suis la meilleure gardienne du quartier');
      for(let i=0;i<50;i++)injecter('member','Tribune'+i);
      window.annonceIntruse=false;
      const m=document.getElementById('micro');
      new MutationObserver(()=>{
        if(m.classList.contains('on') && /bienvenue/i.test(m.textContent))annonceIntruse=true;
      }).observe(m,{attributes:true,attributeFilter:['class']});
    });
    await p.waitForFunction(()=>historique.includes('Lina'),null,{timeout:1800});
    await p.waitForFunction(()=>SELECTION.J().refoules===1,null,{timeout:15500});
    verif(await p.evaluate(()=>historique.join(',')==='Sara,Lina,Maya' && SELECTION.J().admis===2 &&
      SELECTION.J().joueurs.Lina.pts===11 && !annonceIntruse && !V2.parole()),
      'interview interrompue, deux fiches consécutives traitées dans l’ordre malgré 50 arrivées');
    await p.evaluate(()=>SELECTION.arretImmediat());
  }finally{await c.close();}
}
async function parcours(b) {
  const [c,p]=await ouvrir(b);
  p.setDefaultTimeout(75000);
  try{
    await p.evaluate(()=>{
      window.dits=[];
      const m=document.getElementById('micro');
      new MutationObserver(()=>{
        if(m.classList.contains('on')) dits.push(m.querySelector('span').textContent);
      }).observe(m,{attributes:true,attributeFilter:['class']});
      V2.nina.proba=1;
      injecter('WebcastMemberMessage','Lina');
    });
    await p.click('#demarrer');
    await p.waitForFunction(()=>dits.some(t=>/bienvenue lina/i.test(t)),null,{timeout:23000}).catch(async e=>{
      console.log(await p.evaluate(()=>[dits,SPEAKER.etat(),SELECTION.interventions()])); throw e;
    });
    verif(await p.evaluate(()=>traces.filter(x=>x.signal).length>=2),'accueil en français du pseudo avec signal audio');
    await p.evaluate(()=>injecter('chat','Lina','France je cours plus vite que le coach'));
    await p.waitForFunction(()=>SELECTION.spect('Lina').selectionne && SELECTION.J().joueurs.Lina?.pts>=11);
    verif(await p.evaluate(()=>dits.some(t=>/au tour de lina/i.test(t))),'annonce puis première sélection et points réels du moteur');
    await p.waitForFunction(()=>V2.nina.api.N.parle);
    await p.evaluate(()=>injecter('chat','Lina','Je suis super contente'));
    await p.waitForFunction(()=>document.querySelector('.bulle2')?.textContent.includes('super contente'));
    verif(true,'interview avec une vraie réponse de la participante simulée');
    await p.evaluate(()=>injecter('gift','Mia','',{giftName:'Rose',diamondCount:1}));
    await p.waitForFunction(()=>dits.some(t=>/mia/i.test(t)));
    verif(await p.evaluate(()=>SELECTION.J().joueurs.Mia===undefined && SELECTION.spect('Lina').selectionne),'merci vocal avec pseudo sans points ni sélection');
    await p.evaluate(()=>injecter('roomUser','',null,{viewerCount:0}));
    await p.waitForFunction(()=>ANIMATEUR.n>0);
    verif(await p.evaluate(()=>!SELECTION.quizCode() && !document.querySelector('#cages.on')),'retour au spectacle');
    console.log('État des voix',await p.evaluate(()=>[SPEAKER.etat(), SELECTION.ctx.santeAudio]));
  }finally{await c.close();}
}
async function audio(b){
  const [c,p]=await ouvrir(b);
  try{
    await p.evaluate(()=>{
      const W=Worker;
      let bloque=true;
      window.Worker=function(...args){if(bloque){bloque=false;return {postMessage(){},terminate(){}};}return new W(...args);};
      SELECTION.pause=true;
      injecter('chat','Maya','Maroc');
      SELECTION.annonces.splice(0,999,{microSeul:'déjà expiré',expire:1});
    });
    await p.click('#demarrer');
    await p.route('**/voix/refoule_00.mp3*',r=>r.fulfill({status:404}));
    const m=await p.evaluate(async()=>{
      await SELECTION.ctx.dedeDit("Recalé ! Même mon chien fait des meilleures passes.",'fache'); await new Promise(r=>setTimeout(r,200));
      return [document.querySelector('#b-texte').textContent,traces,SELECTION.ctx.santeAudio];
    });
    console.log('lecture de repli',m[1],m[2]);
    verif(m[0]==='Tu cours aussi vite que ma grand-mère en tongs. Recalé !' || m[0].startsWith('Le mercato est ouvert !'),'MP3 absent, texte de la prise de secours');
    verif(m[1].some(l=>l.signal && l.lu>=l.t-80),'lecture effective du tampon de secours');
    await p.evaluate(async()=>{await SELECTION.audio().suspend(); SELECTION.verifierSon();});
    await p.waitForFunction(()=>SELECTION.audio().state==='running');
    await p.evaluate(async()=>{await SELECTION.audio().close(); SELECTION.verifierSon(); SELECTION.verifierSon();});
    verif(await p.evaluate(()=>SELECTION.audio().state!=='closed'&&SELECTION.J().joueurs.Maya.pts===1),'contexte suspendu puis fermé, points inchangés');
    await p.waitForFunction(()=>SPEAKER.etat().reprises>=1,null,{timeout:40000});
    const ok=await p.evaluate(async()=>{
      await SPEAKER.charger();
      const n=await SPEAKER.preparer('Bienvenue Maya !');
      const avant=traces.length;
      const lu=await SELECTION.ctx.speakerineDit('Bienvenue Maya !');
      return lu && traces.slice(avant).some(t=>t.signal && Math.abs(t.t-1000*SPEAKER.duree(n))<15);
    });
    verif(ok,'Worker bloqué puis redémarré, vraie synthèse et annonce lue après la panne');
  } finally {await c.close();}
}
(async()=>{
  const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    for(const [k,f] of Object.entries({activite,regie,audio,minuit,reglages,duree,parcours,enchainement})) if(!process.argv[2]||process.argv.includes(k)) {
      try { await f(b); } catch(e){ console.error(k,e.message.slice(0,270));process.exitCode=1; }
    }
  } finally {await b.close();}
})();
