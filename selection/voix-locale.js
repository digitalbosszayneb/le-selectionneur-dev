// Uniquement pour la démo légère. Aucune voix distante et aucun envoi de pseudo.
window.SPEAKER={
  preparer:()=>Promise.reject(new Error('Mode local')),
  arreter(){if(this.active)window.speechSynthesis?.cancel();},
  local(e,signal,volume,afficher){
    const synth=window.speechSynthesis;
    const voix=synth?.getVoices().find(v=>v.localService&&/^fr[-_]/i.test(v.lang));
    if(!voix||signal.aborted||!volume)return false;
    return new Promise(resolve=>{
      const mot=new SpeechSynthesisUtterance(e.dit);
      mot.voice=voix;mot.lang=voix.lang;mot.volume=volume;
      let fini=false;
      const timer=setTimeout(annuler,2150);
      const fin=ok=>{
        if(fini)return;
        fini=true;clearTimeout(timer);signal.removeEventListener('abort',annuler);
        mot.onstart=mot.onend=mot.onerror=null;window.SPEAKER.active=false;resolve(ok);
      };
      function annuler(){fin(false);synth.cancel();}
      mot.onstart=()=>{if(!fini)afficher();};
      mot.onend=()=>fin(true);mot.onerror=()=>fin(false);
      signal.addEventListener('abort',annuler,{once:true});
      this.active=true;
      try{synth.speak(mot);}catch{fin(false);}
    });
  }
};
