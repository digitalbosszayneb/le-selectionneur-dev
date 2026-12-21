// Test des proportions et de la réponse des bouches sur le signal réel du mixeur.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base='http://127.0.0.1:8341/';
(async()=>{
 const b=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
  const p=await b.newPage({viewport:{width:430,height:932},hasTouch:true,isMobile:true});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>{
    window.WebSocket=class{ constructor(){this.readyState=1;} close(){this.readyState=3;} };
    localStorage.setItem('selection.reglages',JSON.stringify({speaker:false,sons:false,musique:false}));
  });
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'?live&partage=1');
  await p.waitForFunction(()=>window.V2?.vie?.equipe?.length===5&&V2.vie.equipe.every(a=>a.pret));
  await p.evaluate(()=>{SELECTION.pause=true;SELECTION.annonces.push({expire:1});});
  await p.tap('#demarrer');
  const mesures=await p.evaluate(async()=>{
    const s=SELECTION,v=V2,a=v.vie.equipe[1];
    const tailleD=930*v.BASE;
    const tailleJ=258*new DOMMatrix(getComputedStyle(a.el).transform).a/v.depth(a.y);
    const ac=s.audio(),m=s.mix();
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const bouche=id=>id==='voix'?!!document.querySelector('.hd img.on[src*="d_m_"]:not([src*="closed"])'):v.N.mo.style.display==='block';
    const result={tailleD,tailleJ};
    for(const [id,el,cl] of [['voix','coach','parle'],['nina','micro','on']]){
      const e=document.getElementById(el);
      e.classList.add(cl);
      const o=ac.createOscillator(),gain=ac.createGain();
      gain.gain.value=.08;o.connect(gain).connect(m[id]);o.start();
      await wait(300);const niveau=s.niveauVoix(id),actif=bouche(id);
      o.stop(); await wait(320);
      result[id]=[niveau,actif,s.niveauVoix(id),bouche(id)];
      e.classList.remove(cl);
    }
    v.replique({m:'Ah bon ?',pose:'cross',nina:'doute'},true);
    await wait(500);result.pose=v.dede.st.mode;
    return result;
  });
  console.log(mesures);
  assert.ok(Math.abs(mesures.tailleD/mesures.tailleJ-1)<.09);
  for(const id of ['voix','nina']){
    const [fort,ouvre,bas,ferme]=mesures[id];
    assert.ok(fort>.2 && ouvre && bas<.08 && !ferme,id);
  }
  assert.equal(mesures.pose,'cross');
  if(process.env.IMAGES) await p.screenshot({path:'/tmp/dd-proportions.png'});
  await p.evaluate(()=>{V2.replique(null);SELECTION.arretImmediat();});
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
