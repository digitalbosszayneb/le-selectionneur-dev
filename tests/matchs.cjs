// Les entrées utilisent le même décodeur que le jeu. Les résultats
// s'appuient sur les scores, les éléments réellement affichés et Web Audio.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.env.JEU_TEST || 'http://127.0.0.1:8341/';
const images=process.env.IMAGES;
const profils=[];
const erreurs=[];
const ok=(x,nom)=>{assert(x,nom);console.log('OK',nom);};
(async()=>{
const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
 async function ouvrir(horloge=true){
  const p=await b.newPage({viewport:{width:430,height:932},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  p.on('pageerror',e=>erreurs.push(e.message.slice(0,125)));
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.addInitScript(sansSon=>{
    localStorage.setItem('selection.reglages',JSON.stringify({voix:!sansSon,speaker:!sansSon,sons:false,fond:false,source:'euler',pseudo:'studio',cleLive:crypto.randomUUID()}));
    window.liaisons=[];
    window.WebSocket=class{
      constructor(_,protocol){this.readyState=0;if(protocol!=='mqtt')liaisons.push(this);setTimeout(()=>{this.readyState=1;this.onopen?.();},10);}
      send(){}
      close(){this.readyState=3;this.onclose?.({code:1006});}
    };
    let i=1;
    window.inj=(type,id,comment='',extra={})=>SELECTION.recevoirBrut({type,data:{msgId:String(i++),user:{uniqueId:id,nickname:id},comment,...extra}});
    window.jouer=(id,comment)=>inj('WebcastChatMessage',id,comment);
    window.logsAudio=[];
    const commencer=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const ret=commencer.apply(this,args);
      const s=SELECTION.interventions();
      if(this.buffer?.duration>.18&&!this.loop&&s.actif&&this.buffer.getChannelData(0).some(x=>Math.abs(x)>.02)){
        logsAudio.push({ms:performance.now(),type:s.actif,phase:s.phase,n:s.match});
      }
      return ret;
    };
  },horloge);
  if(horloge)await p.clock.install({time:new Date(2026,11,21,14)});
  await p.goto(url+'?live&partage=1');
  await p.waitForFunction(()=>window.SELECTION&&window.V2?.vie?.b1&&window.ANIMATEUR);
  await p.evaluate(()=>{
    V2.nina.proba=0;
    ANIMATEUR.intro=()=>({expire:1});
    ANIMATEUR.calme=async()=>true;
    window.s=SELECTION;
    window.finDans=ms=>s.prolonger(Date.now()+ms-s.manche().fin);
  });
  await p.tap('#demarrer');
  return p;
 }
 async function photo(p,nom){
  if(images){fs.mkdirSync(images,{recursive:true});await p.screenshot({path:images+'/'+nom+'.png'});}
 }
 async function phases(){
  const p=await ouvrir();
  try{
   await p.clock.fastForward(600000);
   ok(await p.evaluate(()=>s.manche().phase==='attente'&&s.J().matchs===0&&s.reste()===300000&&document.querySelector('#jb-c').textContent==='5:00'&&!s.quizCode()&&!document.querySelector('#cages.on')),'dix minutes virtuelles sans match lancé');
   await p.evaluate(()=>{
    for(let i=0;i<100;i++)inj('member','Tribune'+i);
    for(let i=0;i<12;i++){
      const cadeau={giftName:'Rose',diamondCount:1,msgId:'gift'+i};
      inj('gift','Don'+i,'',cadeau);inj('gift','Don'+i,'',cadeau);
    }
    inj('like','Don1','',{likeCount:2,msgId:'m'});inj('like','Don1','',{likeCount:2,msgId:'m'});
   });
   await p.clock.fastForward(900);
   ok(await p.evaluate(()=>s.manche().phase==='attente' && Object.keys(s.J().rois).length===12 && Object.values(s.J().rois).every(x=>x.d===1)&&
       s.J().likeurs.Don1.n===2 && !s.file.length && !s.ctx.actifs() && !Object.keys(s.manche().scores).length &&
       s.interventions().doublons===13 && document.querySelectorAll('.merci-tribune').length===1 && s.annonces.filter(a=>a.cadeau).length<=3),
     '100 arrivées, 12 cadeaux simultanés et doublons sans point ni coup d’envoi');
   await p.evaluate(()=>{jouer('Lina','France');jouer('Inès','Belgique');});
   ok(await p.evaluate(()=>s.manche().phase==='jeu'&&s.reste()>297000&&s.manche().scores.fr===1&&s.manche().scores.be===1),'démarrage sur le premier pays et deux participantes à égalité');
   await p.evaluate(()=>{finDans(59000);});
   await p.clock.fastForward(1600);
   ok(await p.evaluate(()=>s.manche().alerte&&document.getElementById('jb-m').textContent.includes('MINUTE')),'dernière minute affichée');
   await p.evaluate(()=>finDans(1500));
   await p.clock.fastForward(2200);
   ok(await p.evaluate(()=>s.manche().phase==='prolongation'&&s.reste()>57000&&!s.manche().rush&&!Object.keys(s.J().trophees).length),'prolongation unique sans gagnant arbitraire');
   await p.evaluate(()=>{jouer('Inès','Belgique');finDans(1800);});
   await p.clock.fastForward(2700);
   ok(await p.evaluate(()=>s.manche().phase==='podium'&&s.J().trophees.be===1&&s.manche().scores.be===2&&s.J().joueurs['Inès'].pts===2&&document.querySelector('#jv.on')?.textContent.includes('BELGIQUE')),'victoire gratuite après égalité et points conservés');
   await p.evaluate(()=>{jouer('Lina','France');});
   ok(await p.evaluate(()=>s.interventions().reportes===1&&s.manche().scores.fr===1&&document.getElementById('recu-match').textContent.includes('Lina')),'participation reçue au podium, score final verrouillé');
   await p.clock.fastForward(15500);
   ok(await p.evaluate(()=>s.manche().n===2 && s.manche().phase==='jeu' && s.J().joueurs.Lina.pts===2 && s.manche().scores.fr===1&&s.spect('Lina').pays==='fr'&&!s.manche().scores.be&&s.annonces.every(x=>x.match===s.manche().id)),'report unique, équipe et total du jour conservés');
   await p.evaluate(()=>{jouer('Inès','Belgique');finDans(1000);});
   await p.clock.fastForward(2000);
   await p.clock.fastForward(62000);
   ok(await p.evaluate(()=>s.manche().phase==='podium' && !s.manche().resultat.code && s.J().trophees.be===1 && !s.J().trophees.fr && document.querySelector('#jv.on').textContent.includes('MATCH NUL')),'égalité persistante, match nul sans nouvelle coupe');
   await p.clock.fastForward(16000);
   ok(await p.evaluate(()=>s.manche().phase==='attente'&&s.manche().n===3&&!s.annonces.length&&!s.interventions().reportes),'nouvel échauffement, aucune annonce du passé');
   await p.evaluate(()=>{window.ancien=liaisons.at(-1);ancien.close();});
   await p.clock.fastForward(4000);await p.clock.fastForward(250);
   ok(await p.evaluate(()=>{
     const d={data:JSON.stringify({type:'chat',data:{user:{uniqueId:'Nora'},comment:'Maroc',msgId:'r1'}})};
     ancien.onmessage(d);const perdu=!s.J().joueurs.Nora;liaisons.at(-1).onmessage(d);liaisons.at(-1).onmessage(d);
     return perdu&&liaisons.length===2 && s.manche().scores.ma===1 && s.J().trophees.be===1;
   }),'reconnexion automatique, ancienne socket ignorée et message reçu une fois');
   await p.evaluate(()=>{jouer('Fanny','Suisse');jouer('Nora','Je tire bien');jouer('Fanny','Je cours vite');});
   ok(await p.evaluate(()=>s.spect('Nora').entree?.pays==='ma'&&s.spect('Fanny').entree?.pays==='ch'),'pays et raison en deux commentaires, sans confusion entre participantes');
  }finally{await p.close();}
 }
 async function finale(){
  const p=await ouvrir(false);
  try{
   await p.waitForFunction(()=>SPEAKER.pret()&&V2.vie.equipe.every(a=>a.pret),null,{timeout:45000});
   await p.evaluate(()=>{
     const orig=SPEAKER.preparer;
     window.syntheses=[];
     const jv=document.getElementById('jv');
     new MutationObserver(()=>{if(jv.classList.contains('on'))window.podiumA=performance.now()}).observe(jv,{attributes:true,attributeFilter:['class']});
     SPEAKER.preparer=(texte,...args)=>{
       const rec={texte:texte.slice(0,32),t:Math.round(performance.now())};
       syntheses.push(rec);
       return orig(texte,...args).then(r=>{rec.fini=Math.round(performance.now()-rec.t);return r;});
     };
   });
   await p.waitForTimeout(1000);
   await photo(p,'01-attente');
   ok(await p.evaluate(()=>ANIMATEUR.banc.length===8 && Array.from(document.querySelectorAll('#v2how div')).every(el=>el.scrollWidth<=el.clientWidth+1)),'huit duos avec prises réelles et règles lisibles');
   await p.evaluate(()=>{
     jouer('Sara','France');finDans(29000);
     s.annonces.push({microSeul:'Annonce à supprimer',expire:Date.now()+500});
   });
   await p.waitForFunction(()=>s.manche().rush);
   const debut=await p.evaluate(()=>{
     const t=performance.now();
     jouer('Lina','Belgique je tire en pleine lucarne');
     finDans(1500);
     return t;
   });
   await p.waitForFunction(()=>logsAudio.some(x=>x.type==='appel'),null,{timeout:5000}).catch(async e=>{
     console.log(JSON.stringify(await p.evaluate(()=>({voix:s.interventions(),worker:SPEAKER.etat(),audio:logsAudio,syntheses}))));
     throw e;
   });
   await photo(p,'02-fiche');
   await p.waitForFunction(()=>s.manche().phase==='dernier');
   ok(await p.evaluate(()=>!s.J().matchs&&s.interventions().enSelection),'le match attend la décision sur la dernière fiche');
   await p.waitForFunction(()=>s.J().admis===1);
   await p.waitForTimeout(450);await photo(p,'03-verdict');
   ok(await p.evaluate(()=>s.manche().scores.be===22 && s.J().joueurs.Lina.pts===22 && document.getElementById('p-raison').textContent.includes('+20')),'point doublé et bonus de sélection doublé sur la bonne manche');
   await p.waitForFunction(()=>s.manche().phase==='podium',null,{timeout:13000});
   const podium=await p.evaluate(()=>window.podiumA);
   await p.waitForFunction(()=>logsAudio.some(x=>x.type==='resultat'),null,{timeout:4500}).catch(async e=>{
     console.log(JSON.stringify(await p.evaluate(()=>({voix:s.interventions(),worker:SPEAKER.etat(),audio:logsAudio,syntheses}))));
     await photo(p,'04-incident');throw e;
   });
   await p.waitForTimeout(1200);await photo(p,'04-podium');
   const r=await p.evaluate(({debut,podium})=>({
    appel:Math.round(logsAudio.find(x=>x.type==='appel').ms-debut),
    verdict:Math.round(logsAudio.find(x=>x.type==='verdict').ms-debut),
    resultat:Math.round(logsAudio.find(x=>x.type==='resultat').ms-podium),
    titre:document.querySelector('#jv.on')?.textContent, sousTitre:document.getElementById('micro').textContent,
    nombre:s.J().trophees.be
   }),{debut,podium});
   profils.push(r);console.log(r);
   ok(r.appel<3000&&r.resultat>=0 && r.resultat<3000&&r.nombre===1&&r.titre?.includes('22 pts')&&/belgique/i.test(r.sousTitre),'appel et résultat vocaux en moins de 3 secondes sur la dernière fiche');
   await p.waitForFunction(()=>s.manche().n===2,null,{timeout:15000});
   await p.evaluate(()=>jouer('Inès','France'));
   await p.waitForTimeout(21000);
   ok(await p.evaluate(()=>logsAudio.filter(x=>x.type==='resultat').length===1 && logsAudio.every(x=>x.type!=='resultat'||x.phase==='podium') &&
    !document.querySelector('#jv.on')&&!/victoire/i.test(document.querySelector('#micro.on')?.textContent||'')&&s.manche().scores.fr===1),'aucune répétition du résultat 30 secondes plus tard');
  }finally{await p.close();}
 }
 if(!process.argv[2]||process.argv.includes('phases'))await phases();
 if(!process.argv[2]||process.argv.includes('finale'))await finale();
 assert.deepEqual(erreurs,[]);
 if(process.env.RESULTAT)fs.writeFileSync(process.env.RESULTAT,JSON.stringify(profils,null,2));
}finally{await b.close()}
})().catch(e=>{console.error(erreurs.slice(-3),e.stack.slice(0,490));process.exitCode=1;});
