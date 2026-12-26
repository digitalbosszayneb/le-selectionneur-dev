// Un seul micro pour le coach et la journaliste. Les sons courts ne suspendent pas la partie.
function microDuStade(sousTitre){
  const fichiers=new Map(), micro=Interventions.creer({capacite:3});
  const etat={audio:'À activer',derniere:'—',erreur:'',lectures:0,volume:0.91};
  let ac,sortie,analyse,source,modeMuet=false;
  const echantillons=new Uint8Array(256);
  const limite=(p,ms)=>new Promise(resolve=>{
    const timer=setTimeout(()=>resolve(null),ms);
    Promise.resolve(p).catch(()=>null).then(v=>{clearTimeout(timer);resolve(v);});
  });
  function activer(){
    try{
      if(!ac||ac.state==='closed'){
        ac=new (window.AudioContext||window.webkitAudioContext)();
        analyse=ac.createAnalyser();analyse.fftSize=256;
        sortie=ac.createGain();sortie.gain.value=modeMuet?0:etat.volume;
        analyse.connect(sortie);sortie.connect(ac.destination);
        ac.onstatechange=()=>{etat.audio=ac.state;};
      }
      if(ac.state!=='running')ac.resume().catch(()=>{etat.erreur='Touche le haut-parleur pour reprendre';});
      const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,ac.sampleRate);
      s.connect(sortie);s.start();etat.audio=ac.state;
    }catch{etat.erreur='Son indisponible sur cet appareil';}
  }
  function volume(v){
    etat.volume=Math.max(0,Math.min(1,v));
    if(sortie)sortie.gain.setTargetAtTime(modeMuet?0:etat.volume,ac.currentTime,.015);
  }
  function niveau(){
    if(!analyse||!source)return 0;
    analyse.getByteTimeDomainData(echantillons);
    let s=0;for(const x of echantillons)s+=(x-128)**2;
    return Math.min(1,Math.sqrt(s/256)/16);
  }
  function charger(url){
    if(!ac)return Promise.resolve(null);
    if(fichiers.has(url))return fichiers.get(url);
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500);
    const p=fetch(url,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer();})
      .then(data=>ac.decodeAudioData(data)).catch(()=>{fichiers.delete(url);return null;}).finally(()=>clearTimeout(timer));
    fichiers.set(url,p);if(fichiers.size>21)fichiers.delete(fichiers.keys().next().value);
    return p;
  }
  function lire(buffer,signal,qui,texte){
    if(!buffer||signal.aborted||ac?.state!=='running')return false;
    return new Promise(resolve=>{
      const s=ac.createBufferSource(), gain=ac.createGain();s.buffer=buffer;s.connect(gain);gain.connect(analyse);
      const t=ac.currentTime;let fini=false;
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.94,t+.012);
      gain.gain.setValueAtTime(.94,t+Math.max(.013,buffer.duration-.035));gain.gain.linearRampToValueAtTime(0,t+buffer.duration);
      const stop=()=>terminer(false);
      const garde=setTimeout(stop,buffer.duration*1000+700);
      function terminer(ok){
        if(fini)return;fini=true;clearTimeout(garde);signal.removeEventListener('abort',stop);s.onended=null;
        if(!ok){try{s.stop();}catch{}}
        s.disconnect();gain.disconnect();
        if(source===s)source=null;
        resolve(ok);
      }
      s.onended=()=>terminer(true);signal.addEventListener('abort',stop,{once:true});
      try{
        s.start();source=s;etat.lectures++;etat.derniere=qui+' · '+texte;
        sousTitre(qui,texte,buffer.duration);
      }catch{terminer(false);}
    });
  }
  const clip=id=>'voix/'+id+'.mp3';
  const prise=id=>'selection/nina/'+id+'.mp3';
  const nom=e=>StudioFoot.noms[SelectionFoot.norm(e.dit)]||null;
  const dynamique=async texte=>{
    if(!texte||!ac)return null;
    const pcm=await SPEAKER.preparer(texte,3);
    const b=ac.createBuffer(1,pcm.length,22050);b.copyToChannel(pcm,0);return b;
  };
  function preparer(e){
    if(!e||!ac)return;
    const id=nom(e);
    if(id)charger(clip(id));
    else if(e.dit&&!SPEAKER.local)SPEAKER.preparer(e.dit+' !',2).catch(()=>{});
  }
  function appeler(e){
    const id=nom(e);
    if(!e.dit)return Promise.resolve(false);
    return micro.confier('appel',async signal=>{
      if(!id&&SPEAKER.local){
        const lu=await SPEAKER.local(e,signal,modeMuet?0:etat.volume,()=>{
          etat.lectures++;etat.derniere='Voix locale · '+e.nom;sousTitre('Stade',e.nom,1);
        });
        if(!lu&&!signal.aborted)etat.erreur='Voix française locale indisponible · pseudo affiché';
        return lu;
      }
      const b=await limite(id?charger(clip(id)):dynamique(e.dit+' !'),id?1250:1800);
      if(!b&&!signal.aborted)etat.erreur='Pseudo indisponible · fiche maintenue';
      return lire(b,signal,id?'Dédé':'Nina',e.nom);
    },{max:4350,validite:900});
  }
  function dede(ligne,secours,type='verdict'){
    return micro.confier(type,async signal=>{
      let b=await limite(charger(clip(ligne.id)),1550);
      if(!b&&!signal.aborted&&secours){
        etat.erreur='Prise indisponible · secours';
        ligne=secours;b=await limite(charger(clip(ligne.id)),1300);
      }
      if(!b&&!signal.aborted)etat.erreur='Vérifie le son et la connexion';
      return lire(b,signal,'Dédé',ligne.texte);
    },{max:10500,validite:1100});
  }
  function nina(id,type='ambiance'){
    return micro.confier(type,async signal=>lire(await limite(charger(prise(id)),1600),signal,'Nina',StudioFoot.nina[id]),{max:6600,validite:1100});
  }
  function effet(ok){
    if(!ac||ac.state!=='running')return;
    const t=ac.currentTime;
    for(const [i,f] of (ok?[523,659,784]:[261,196]).entries()){
      const o=ac.createOscillator(),v=ac.createGain(),a=t+i*.075;
      o.type='triangle';o.frequency.value=f;
      v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.08,a+.01);
      v.gain.exponentialRampToValueAtTime(.0001,a+.28);o.connect(v);v.connect(sortie);o.start(a);o.stop(a+.3);
    }
  }
  const changer=()=>micro.changerManche();
  return {activer,niveau,etat,effet,volume,appeler,dede,nina,preparer,changer,
    prevoir:l=>charger(clip(l.id)),annonce:id=>charger(prise(id)),nom,
    muet(m){modeMuet=m;if(m&&SPEAKER.local)SPEAKER.arreter();volume(etat.volume);},
    bilan:()=>({...micro.etat(),sources:Number(!!source),cache:fichiers.size,muet:modeMuet}),
    stop(){micro.fermer();SPEAKER.arreter();fichiers.clear();ac?.close().catch(()=>{});}
  };
}
