// Événements injectés au décodeur Euler. Audio du jeu, MP3 et synthèse Piper réels.
// Aucun identifiant personnel, aucun appel réseau externe.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const site=process.env.JEU_TEST || 'http://127.0.0.1:8341/';
(async()=>{
 const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:'/usr/bin/chromium'});
 let p;
 try {
  p=await b.newPage({viewport:{width:430,height:932},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const erreurs=[];
  p.on('pageerror',e=>erreurs.push(e.message.slice(0,100)));
  await p.route('**/*',r=>r.request().url().startsWith(site)?r.continue():r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem('selection.reglages',JSON.stringify({v:3,manche:3,voix:true,sons:false,fond:false,speaker:true}));
    window.WebSocket=class{constructor(){this.readyState=1;} close(){this.readyState=3;}};
    window.logTest=[]; window.chevauchements=0;
    const enLecture=new Set(), proto=AudioBufferSourceNode.prototype;
    const start=proto.start,stop=proto.stop;
    proto.start=function(...args){
      const retour=start.apply(this,args);
      if (!this.buffer || this.buffer.duration<.18 || this.loop) return retour;
      const type=SELECTION.interventions().actif;
      if (!type) return retour;
      const signal=this.buffer.getChannelData(0).some(v=>Math.abs(v)>.012);
      if(enLecture.size) chevauchements++;
      enLecture.add(this);
      this.addEventListener('ended',()=>enLecture.delete(this));
      logTest.push({type,signal,ms:Math.round(performance.now()),fiche:SELECTION.interventions().enSelection});
      return retour;
    };
    proto.stop=function(...args){enLecture.delete(this);return stop.apply(this,args);};
    window.rafale=(n,prefix)=>{
      const messages=Array.from({length:n},(_,i)=>({method:'WebcastMemberMessage',data:{msgId:prefix+i,user:{uniqueId:prefix+i,nickname:prefix+i}}}));
      SELECTION.recevoirBrut({messages});
    };
    window.postuler=(id,comment)=>SELECTION.recevoirBrut({method:'WebcastChatMessage',data:{user:{uniqueId:id,nickname:id},comment}});
  });
  await p.goto(site+'?live&partage=1&v='+(process.env.VERSION||'test'),{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>window.SELECTION&&window.V2?.nina);
  await p.evaluate(()=>{
    SELECTION.annonces.push({expire:1});
    V2.nina.proba=0;
    ANIMATEUR.calme=async()=>true;
    window.lignes=[];
    const qui=document.getElementById('b-qui');
    new MutationObserver(()=>{
      if(qui.textContent.includes('lit la fiche de'))window.lecture=performance.now();
    }).observe(qui,{childList:true});
    const m=document.getElementById('micro');
    new MutationObserver(()=>{
      if(m.classList.contains('on')) lignes.push({texte:m.querySelector('span').textContent,type:SELECTION.interventions().actif});
    }).observe(m,{attributes:true,attributeFilter:['class']});
  });
  await p.tap('#demarrer');
  const attendre=(f,arg,timeout=24000)=>p.waitForFunction(f,arg,{timeout});
  assert.equal(await p.evaluate(()=>SELECTION.ctx.reglages().manche),5);
  await attendre(()=>SPEAKER.pret(),null,40000);
  await p.evaluate(()=>SELECTION.recevoir('member',{uniqueId:'Elsa'}));
  await attendre(()=>lignes.some(l=>l.type==='accueil'&&/elsa/i.test(l.texte)));
  const donnees=[];
  for(const [n,id,texte,decision] of [
    [10,'Inès','Belgique je tire dans la lucarne','admis'],
    [50,'Maya','Je suis la meilleure gardienne du quartier','refoule'],
    [100,'Lou','Maroc je cours comme le vent','admis']
  ]){
    const t=await p.evaluate(({id,texte})=>{
      const s=SELECTION;
      const avant=performance.now();
      const indice=logTest.length;
      const base=s.J().admis+s.J().refoules;
      postuler(id,texte);
      return {avant,indice,base};
    },{id,texte});
    await attendre(()=>SELECTION.interventions().enSelection,null,2000);
    const d=await p.evaluate(t=>window.lecture-t,t.avant);
    assert.ok(d>=0&&d<1000,'attente avant la prise de fiche');
    await attendre(()=>SELECTION.interventions().actif==='appel',null,2600);
    const nb=await p.evaluate(n=>{
      rafale(n,'Entree'+n+'x');
      return SELECTION.ctx.arrivees();
    },n);
    assert.equal(nb,n);
    await attendre(k=>SELECTION.J().admis+SELECTION.J().refoules>k,t.base,7500);
    const r=await p.evaluate(({id,t})=>({
      delai:Math.round(performance.now()-t.avant),
      verdict:SELECTION.spect(id).juge.verdict,
      pts:SELECTION.J().joueurs[id]?.pts||0,
      sequence:logTest.slice(t.indice).filter(x=>x.signal).map(x=>x.type),
      accueilAvantVerdict:logTest.slice(t.indice).some(x=>x.type==='accueil')
    }),{id,t});
    assert.equal(r.verdict,decision);
    assert.equal(r.pts,decision==='admis'?11:0);
    assert.ok(r.delai<6700&&!r.accueilAvantVerdict&&r.sequence.includes('verdict'));
    assert.deepEqual([...new Set(r.sequence)],['appel','verdict']);
    await attendre(k=>logTest.slice(k).some(x=>x.type==='accueil' && x.signal),t.indice,15000);
    const collectif=await p.evaluate(k=>({
      texte:lignes.filter(x=>x.type==='accueil').at(-1)?.texte,
      nb:logTest.slice(k).filter(x=>x.type==='accueil').length,
      reste:SELECTION.ctx.arrivees(), actif:SELECTION.interventions().enSelection
    }),t.indice);
    assert.equal(collectif.nb,1);assert.equal(collectif.reste,0);assert.equal(collectif.actif,false);
    assert.ok(/bienvenue/i.test(collectif.texte)&&!/entree/i.test(collectif.texte));
    const mesure={n,fiche:Math.round(d),...r,collectif:collectif.texte};donnees.push(mesure);console.log(JSON.stringify(mesure));
  }
  await attendre(()=>SELECTION.interventions().collectifs>=1);
  // Les accueils périmés doivent disparaître, y compris pendant une pause.
  await p.evaluate(()=>{SELECTION.recevoir('roomUser',{viewerCount:0}); SELECTION.pause=true;rafale(3,'Tard');});
  await attendre(()=>SELECTION.interventions().obsoletes>=3,null,19000);
  assert.equal(await p.evaluate(()=>SELECTION.ctx.arrivees()),0);
  // Retour de synthèse après annulation, puis simulation de Piper figé.
  await p.evaluate(()=>{
    const real=SPEAKER.preparer;
    window.vraiePreparation=real;
    SPEAKER.preparer=(text,...q)=>/Bienvenue/i.test(text) ? new Promise(r=>{window.finRetard=r;}) : real(text,...q);
    SELECTION.pause=false;SELECTION.recevoir('member',{uniqueId:'Tania'});
  });
  await attendre(()=>typeof finRetard==='function');
  await p.evaluate(()=>{
    postuler('Lila','France je cours plus vite que le coach');
    finRetard(new Float32Array(22050).fill(.07));
    SPEAKER.preparer=()=>new Promise(()=>{});
  });
  await attendre(()=>SELECTION.J().joueurs.Lila?.pts===11,null,6900);
  const fin=await p.evaluate(()=>({
    voix:SELECTION.interventions(), chevauchements,
    retard:lignes.some(l=>/tania/i.test(l.texte)),
    chevauchementAccueil:logTest.some(l=>l.type==='accueil'&&l.fiche),
    tours:lignes.filter(l=>l.type==='appel').map(l=>l.texte)
  }));
  assert.equal(fin.chevauchements,0);assert.ok(!fin.retard&&!fin.chevauchementAccueil);
  assert.equal(fin.voix.obsoletes,3); assert.ok(fin.tours.length>=3);
  assert.deepEqual(erreurs,[]);
  console.log('Péremption, interruption, Piper bloqué, reprise et chevauchements',JSON.stringify(fin));
  if(process.env.RESULTAT)require('fs').writeFileSync(process.env.RESULTAT,JSON.stringify({donnees,fin},null,2));
  await p.evaluate(()=>SELECTION.arretImmediat());
 }catch(e){
   if(p)console.log(await p.evaluate(()=>({voix:window.SELECTION?.interventions?.(),lignes:window.lignes?.slice(-5),log:window.logTest?.slice(-5)})).catch(()=>null));
   throw e;
 }finally{await b.close();}
})().catch(e=>{console.error(e.stack.slice(0,490));process.exitCode=1;});
