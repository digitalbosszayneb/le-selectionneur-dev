// Endurance murale. Aucun raccourci d'horloge, aucun accès au compte.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const origine=process.env.JEU_TEST || 'http://127.0.0.1:8360/';
const dossier=process.env.SORTIE || '/tmp/selection-heure';
const duree=Number(process.env.SECONDES||3600);
const ecrire=(n,x)=>fs.writeFileSync(dossier+'/'+n+'.json',JSON.stringify(x,null,2));
fs.mkdirSync(dossier,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-precise-memory-info']});
 try{
  const p=await b.newPage({viewport:{width:430,height:932},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const c=await b.newBrowserCDPSession();
  const erreurs=[];
  p.on('pageerror',e=>erreurs.push(e.message.slice(0,120)));
  await p.route('**/*',r=>r.request().url().startsWith(origine)?r.continue():r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem('selection.reglages',JSON.stringify({source:'euler',pseudo:'test',cleLive:crypto.randomUUID(),sons:false,voix:true,speaker:true,fond:false}));
    window.m={trames:0,pire:0,nbNina:0,nbDede:0,collisions:0,lectures:0,retards:0,arrets:0,liaisons:0,
      marches:0,vides:0,accueils:0,jeuxAVide:0,rafales:0,tx:0,nodesMax:0,maximum:{},appels:[],resultats:[],fiches:[],buts:[],longues:0,stades:[]};
    window.WebSocket=class{
      constructor(_,protocol){
        this.readyState=0;
        if(protocol!=='mqtt'){window.flux=this;m.liaisons++;}
        setTimeout(()=>{if(!this.readyState){this.readyState=1;this.onopen?.();}},50);
      }
      send(){}
      close(){if(this.readyState===3)return;this.readyState=3;this.onclose?.({code:1006});}
    };
    let t0=0,prochain=0,id=0,envoi=0,fin=0,appelFait=true;
    const enCours=new Set();
    const A=AudioBufferSourceNode.prototype,play=A.start,stop=A.stop;
    A.start=function(...args){
      const retour=play.apply(this,args);
      const s=window.SELECTION?.interventions(), type=s?.actif;
      if(!type || this.loop || (this.buffer?.duration||0)<.18)return retour;
      if(!this.buffer.getChannelData(0).some(x=>Math.abs(x)>.012))return retour;
      m.lectures++;
      if(enCours.size)m.collisions++;
      enCours.add(this);
      this.addEventListener('ended',()=>enCours.delete(this));
      if(type==='accueil'){m.accueils++;if(s.enSelection)m.retards++;}
      if(type==='appel'&&envoi&&!appelFait){m.appels.push(Math.round(performance.now()-envoi));appelFait=true;}
      if(type==='verdict'&&envoi){m.buts.push(Math.round(performance.now()-envoi));envoi=0;}
      if(type==='resultat' && fin){
        if(s.phase!=='podium')m.retards++;
        m.resultats.push(Math.round(performance.now()-fin));fin=0;
      }
      return retour;
    };
    A.stop=function(...args){enCours.delete(this);return stop.apply(this,args);};
    let avant=performance.now();
    function frame(t){
      if(t-avant>100)m.longues++;
      m.pire=Math.max(m.pire,Math.round(t-avant));avant=t;m.trames++;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    const msg=(type,nom,extra={})=>({type,data:{msgId:String(++id),user:{uniqueId:nom,nickname:nom},...extra}});
    const envoyer=messages=>{
      if(!window.flux||flux.readyState!==1)return;
      m.tx+=messages.length;flux.onmessage({data:JSON.stringify({messages})});
    };
    window.suivre=()=>{
      t0=performance.now();
      let phase='',dernierX=0;
      for(const [id,cl,cle] of [['coach','parle','nbDede'],['micro','on','nbNina'],['cages','on','cages']]){
        let a=false;
        const el=document.getElementById(id);
        new MutationObserver(()=>{
          const etat=el.classList.contains(cl);
          if(etat&&!a){m[cle]=(m[cle]||0)+1;if(id==='cages'&&!m.marches)m.jeuxAVide++;}
          a=etat;
        }).observe(el,{attributes:true,attributeFilter:['class']});
      }
      const qui=document.getElementById('b-qui');
      new MutationObserver(()=>{if(envoi && qui.textContent.includes('lit la fiche de'))m.fiches.push(Math.round(performance.now()-envoi));}).observe(qui,{childList:true});
      const v=document.getElementById('jv');
      new MutationObserver(()=>{if(v.classList.contains('on'))fin=performance.now();}).observe(v,{attributes:true,attributeFilter:['class']});
      setInterval(()=>{
        const s=SELECTION.interventions();
        if(s.phase!==phase){phase=s.phase;m.stades.push([Math.round((performance.now()-t0)/1000),s.match,phase]);}
        for(const k of ['attente','arrivees','annonces','clips','reportes','profils'])m.maximum[k]=Math.max(m.maximum[k]||0,s[k]);
        for(const [k,n] of [['file',SELECTION.file.length],['piper',SPEAKER.etat().attente],['acteurs',V2.vie.acteurs.size],['animations',V2.tick.length]])m.maximum[k]=Math.max(m.maximum[k]||0,n);
        if(!m.marches){
          if(SELECTION.quizCode() || SELECTION.ctx.actifs() || s.phase!=='attente' || SELECTION.J().matchs)m.jeuxAVide++;
          m.vides++;
          if(Math.abs(V2.dede.x-dernierX)>5){dernierX=V2.dede.x;m.deplacements=(m.deplacements||0)+1;}
        }
      },200);
    };
    window.testAction=(i)=>{
      m.marches++;
      const noms=['Inès','Lina','Maya','Paul','Zoé','Inès','Lou','Léa','Mila','Sami','Noa'];
      const pays=['Belgique','France','Maroc','France','Italie','Belgique','France','Suisse','Tunisie','Canada','Algérie'];
      const j=i%noms.length, joueur=noms[j], equipe=pays[j];
      envoi=performance.now();appelFait=false;
      const chat=msg('WebcastChatMessage',joueur,{comment:equipe+' je frappe dans la lucarne numéro '+i});
      envoyer([chat,chat]);
      setTimeout(()=>{
        const n=[10,50,100][i%3];
        envoyer(Array.from({length:n},(_,k)=>msg('WebcastMemberMessage','Entree'+i+'x'+k)));
        m.rafales++;
      },1150);
      if(i%3===0)setTimeout(()=>envoyer(Array.from({length:5},(_,k)=>msg('WebcastGiftMessage','Don'+k,{giftName:'Rose',diamondCount:1}))),2300);
      if(i%4===2)setTimeout(()=>envoyer([msg('like','Supporter',{count:30})]),4900);
      if(i%8===5)setTimeout(()=>{m.arrets++;flux.close();},6500);
      if(i%5===1)setTimeout(()=>envoyer([msg('WebcastChatMessage',joueur,{comment:equipe})]),9700);
    };
  });
  await p.goto(origine+'?live&partage=1');
  await p.waitForFunction(()=>window.V2?.vie && window.SELECTION);
  console.log('Dialogues disponibles',await p.evaluate(()=>ANIMATEUR.banc.length));
  await p.tap('#demarrer');
  await p.evaluate(()=>suivre());
  const debut=Date.now(),points=[];
  let suivant=Number(process.env.VIDE||600),i=0;
  for(let seuil=15; seuil<=duree; seuil+=15){
    await p.waitForTimeout(Math.max(0,seuil*1000-(Date.now()-debut)));
    const rss=(await c.send('SystemInfo.getProcessInfo')).processInfo.reduce((a,x)=>{
      try{return a+(Number(fs.readFileSync('/proc/'+x.id+'/status','utf-8').match(/VmRSS:\s+(\d+)/)?.[1])||0)}catch{return a}
    },0);
    const point=await p.evaluate(()=>{
      m.nodesMax=Math.max(m.nodesMax,document.getElementsByTagName('*').length);
      return {trames:m.trames,pire:m.pire,dom:document.getElementsByTagName('*').length,heap:Math.round(performance.memory.usedJSHeapSize/1048576*10)/10,
        s:SELECTION.interventions(),phase:SELECTION.manche().phase,joueurs:SELECTION.file.length,
        piper:SPEAKER.etat(),audio:SELECTION.ctx.santeAudio,seq:ANIMATEUR.n,mouvements:V2.vie.circuit,nina:m.nbNina,dede:m.nbDede,
        lectures:m.lectures,nonVoulues:m.retards,collisions:m.collisions,etat:SELECTION.audio().state,matchs:SELECTION.J().matchs,
        admis:SELECTION.J().admis,refoules:SELECTION.J().refoules,jeuxAVide:m.jeuxAVide,connexions:m.liaisons,actions:m.marches};
    });
    const sec=(Date.now()-debut)/1000;
    const last=points.at(-1);
    point.fps=Math.round((point.trames-(last?.trames||0))/(sec-(last?.sec||0))*10)/10;
    Object.assign(point,{sec,rss:Math.round(rss/1024)});
    points.push(point);
    ecrire('suivi',points);
    if(seuil%60===0){
      const m=await p.evaluate(()=>window.m);ecrire('mesures',m);
      console.log(seuil,point.phase,point.matchs,point.fps,point.heap,point.rss,point.lectures,point.collisions,point.mouvements,m.maximum,erreurs.slice(-1));
    }
    if(seuil>=suivant && seuil<duree-10) {await p.evaluate(k=>testAction(k),i++);suivant+=30;}
  }
  const m=await p.evaluate(()=>window.m),dernier=points.at(-1);
  ecrire('mesures',m);ecrire('erreurs',erreurs);
  await p.evaluate(()=>SELECTION.arretImmediat());
  console.log('durée réelle',Date.now()-debut,'ms');
  assert.deepEqual(erreurs,[]);assert.equal(m.jeuxAVide,0);assert.equal(m.retards,0);assert.equal(m.collisions,0);
  assert(points.every(x=>x.etat==='running'&&x.s.annonces<=16&&x.s.attente<=12&&x.piper.attente<=8));
  if(duree>=3600){
    assert(dernier.sec>=3600);assert(m.appels.length>50 && m.resultats.length>=5);
    assert(m.deplacements>=15 && dernier.mouvements>5);assert(m.liaisons===m.arrets+1);
    assert.equal(dernier.s.doublons,m.marches);
    for(let i=12;i<points.length;i+=4)for(const cle of ['dede','nina','lectures'])assert(points[i][cle]>points[i-12][cle],cle+' à '+(i+1)*15+'s');
  }
  console.log('Contrôles réussis');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message,e.stack.slice(0,420));process.exitCode=1;});
