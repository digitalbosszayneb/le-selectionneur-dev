// Test isolé des voix du jeu, avec pseudos fictifs. L’export PCM est facultatif.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const origine='http://127.0.0.1:8341';
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    const p=await b.newPage({viewport:{width:430,height:932},serviceWorkers:'block'});
    const erreurs=[];
    p.on('pageerror', e=>erreurs.push(e.message.slice(0,100)));
    await p.route('**/*',r=>r.request().url().startsWith(origine+'/')?r.continue():r.abort());
    await p.addInitScript(exporter=>{
      localStorage.setItem('selection.reglages',JSON.stringify({voix:true,speaker:true,sons:false,musique:false}));
      window.WebSocket=class{constructor(){this.readyState=1;} close(){this.readyState=3;}};
      window.buffersTest=[];window.ditsTest=[];
      const lecture=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        const r=lecture.apply(this,args);
        if(this.buffer?.duration>.20){
          const x=this.buffer.getChannelData(0);
          const evt={t:performance.now(),ms:Math.round(1000*this.buffer.duration),signal:x.some(v=>Math.abs(v)>.04),hz:this.buffer.sampleRate};
          if(exporter){
            const octets=new Uint8Array(Int16Array.from(x,v=>Math.min(32767,Math.max(-32768,v*32767))).buffer);
            let chaine='';
            for(let i=0;i<octets.length;i+=16000)chaine+=String.fromCharCode(...octets.subarray(i,i+16000));
            evt.pcm=btoa(chaine);
          }
          window.buffersTest.push(evt);
          this.addEventListener('ended',()=>{evt.fin=performance.now();});
        }
        return r;
      };
    },!!process.env.EXPORT_DUO);
    await p.goto(origine+'/?live');
    const script=await p.evaluate(()=>{
      const micros=['🎈Lina','xX_Sami75_Xx','Zayneb🌹','Inès_92','Maya✨','Sofia'].map(nom=>({m:SELECTION.morceauxAppel({nom,id:'test'})[0]}));
      if(SELECTION.morceauxAppel({nom:'✨',id:'123456789'})[0]!=='Joueur suivant !')throw Error('pseudo absent');
      if(!micros[3].m.includes("d'inès"))throw Error('élision manquante');
      const jeux=[REPLIQUES.chamailleries.sk[0],...REPLIQUES.sketchs.filter(sk=>/plan de match|oreiller sur le banc/.test(sk[0].m||''))];
      if(jeux.length!==3||!jeux.every(SELECTION.ctx.sketchOk))throw Error('dialogue manquant');
      const sk=[...micros,...jeux.flat()];
      ANIMATEUR.intro=()=>({sketch:sk,arret:()=>false});
      for(const [id,cl,role] of [['coach','parle','d'],['micro','on','m']]){
        const el=document.getElementById(id);
        let avant=false;
        new MutationObserver(()=>{
          const actif=el.classList.contains(cl);
          if(actif&&!avant){
            const evt={t:performance.now(),role};
            window.ditsTest.push(evt);
            const t0=performance.now();
            function voir(){
              const parle=role==='m'?V2.nina.parle:V2.dede.st.talk;
              const sousTitre=(role==='m'?el.querySelector('span'):document.getElementById('b-texte')).textContent.trim();
              if(parle&&sousTitre){evt.visuel=performance.now()-t0;evt.texte=sousTitre;}
              else if(performance.now()-t0<850)requestAnimationFrame(voir);
            }
            requestAnimationFrame(voir);
          }
          avant=actif;
        }).observe(el,{attributes:true,attributeFilter:['class']});
      }
      return sk;
    });
    console.log('Pseudos',script.slice(0,6).map(s=>s.m).join(' / '));
    await p.locator('#demarrer').click();
    await p.waitForFunction(n=>window.ditsTest.length>=n && !document.querySelector('#coach.parle,#micro.on'),script.length,{timeout:125000});
    const result=await p.evaluate(()=>({s:window.buffersTest,d:window.ditsTest,etat:SELECTION.ctx.santeAudio,piper:SPEAKER.etat()}));
    let simultanes=0,manques=0,retard=0;
    for(const [i,ligne] of script.entries()){
      const e=result.d[i];
      const a=result.s.filter(x=>Math.abs(x.t-e.t)<400).sort((a,b)=>Math.abs(a.t-e.t)-Math.abs(b.t-e.t))[0];
      if(!a?.signal||!e.texte||!ligne[e.role]?.startsWith(e.texte)){console.log('anomalie',i+1,!!a?.signal,e.texte?.slice(0,24),e.role);manques++;continue;}
      if(i+1<script.length&&a.fin>result.d[i+1].t+80)simultanes++;
      retard=Math.max(retard,Math.abs(a.t-e.t)+e.visuel);
      if(process.env.EXPORT_DUO)fs.writeFileSync(process.env.EXPORT_DUO+'/'+(i+1)+'-'+a.hz+'.pcm',Buffer.from(a.pcm,'base64'));
    }
    console.log(JSON.stringify({lignes:script.length,simultanes,manques,delaiMax:Math.round(retard),etat:result.etat,piper:result.piper,erreurs}));
    assert.equal(manques+simultanes+result.etat.secours+result.etat.incidents+erreurs.length,0);
    assert.ok(retard<500);
  } finally {await b.close();}
})().catch(err=>{console.error(err.message.slice(0,185));process.exitCode=1;});
