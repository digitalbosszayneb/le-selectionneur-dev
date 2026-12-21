// Test chronométré du vrai mixeur dans Chromium. Aucune connexion au LIVE.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const origine = 'http://127.0.0.1:8341';
(async()=>{
  const b = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
  try {
    const p = await b.newPage({viewport:{width:430,height:932}});
    const erreurs=[];
    p.on('pageerror', e=>erreurs.push(e.message.slice(0,100)));
    await p.route('**/*',r=>r.request().url().startsWith(origine)?r.continue():r.abort());
    await p.addInitScript(()=>{
      window.WebSocket = class {constructor(){this.readyState=1;} close(){this.readyState=3;}};
      window.mesures={nina:0,dede:0,cages:0,quiz:0,son:0,cumul:0,dernier:0,ecartMax:0};
      const debut = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.buffer?.duration>.3 && this.buffer.getChannelData(0).some(v=>Math.abs(v)>.04)) mesures.son++;
        return debut.apply(this,args);
      };
      addEventListener('load',()=>{
        for(const [id,cle,cl] of [['coach','dede','parle'],['micro','nina','on'],['cages','cages','on']]){
          let avant=false;
          const el=document.getElementById(id);
          new MutationObserver(()=>{
            const a=el.classList.contains(cl);
            if(a&&!avant) {
              mesures[cle]++;
              if(cle==='nina'||cle==='dede') {
                const t=performance.now();
                if(mesures.dernier) mesures.ecartMax=Math.max(mesures.ecartMax,Math.round(t-mesures.dernier));
                mesures.dernier=Math.round(t);
              }
              if(document.querySelector('#coach.parle')&&document.querySelector('#micro.on')) mesures.cumul++;
            }
            avant=a;
          }).observe(el,{attributes:true,attributeFilter:['class']});
        }
      });
    });
    await p.goto(origine+'/?live');
    await p.locator('#demarrer').click();
    const temps = Number(process.env.SECONDES || 300), depart=Date.now();
    const points=[];
    for(let i=0;i<temps;i+=15) {
      await p.waitForTimeout(15000);
      const point=await p.evaluate(()=>({...mesures, type:ANIMATEUR.dernierType,
        piper:SPEAKER.etat(),audio:SELECTION.ctx.santeAudio, animes:ANIMATEUR.n, actif:SELECTION.ctx.actifs(),
        etat:SELECTION.audio().state,quiz:!!SELECTION.quizCode()}));
      points.push(point);
      console.log(i+15,JSON.stringify(point),erreurs.slice(-1));
    }
    const m=await p.evaluate(()=>mesures);
    assert.deepEqual(erreurs,[]);
    assert(m.nina>0 && m.dede>0 && m.son>2);
    assert.equal(m.cages,0); assert.equal(m.cumul,0);
    if(temps>=120)assert(await p.evaluate(()=>ANIMATEUR.n>0));
    if(temps>=1800){
      assert.equal(points.length,Math.ceil(temps/15));
      assert.ok(points.every(x=>!x.quiz && !x.actif && x.etat==='running'));
      // Une mesure toutes les 15 s, les deux voix doivent continuer jusqu'à la fin.
      for (let i=8;i<points.length;i+=4) {
        for(const cle of ['nina','dede','son'])assert.ok(points[i][cle]>points[i-8][cle],cle+' sans reprise à '+(i+1)*15+'s');
      }
      const fin=points.at(-1);
      assert.equal(fin.audio.incidents,0);
      assert.equal(fin.audio.secours,0);
      assert.equal(fin.piper.reprises,0);
      console.log('ENDURANCE VALIDÉE',Date.now()-depart,'ms',points.length,'mesures');
    }
  } finally { await b.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
