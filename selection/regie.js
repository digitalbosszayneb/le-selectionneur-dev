(()=>{
  const el=id=>document.getElementById(id);
  let lien,dernier=0,actuel,version=0,demande='',attenteDepuis=0;
  const pret=()=>lien?.etat==='connecté'&&Date.now()-dernier<5300;
  function actualiser(){
    const dispo=pret();
    if(lien)el('etat').textContent=dispo?'Jeu relié · '+(actuel.pause?'pause':actuel.phase):
      (lien.etat==='connecté'?'Relais disponible · jeu sans réponse. Vérifie le code et les deux appareils.':'Relais · '+lien.etat);
    for(const b of document.querySelectorAll('[data-action]')){
      const a=b.dataset.action;
      b.disabled=!dispo||(a==='pause'&&actuel.pause)||(a==='reprise'&&!actuel.pause);
    }
    if(demande&&Date.now()-attenteDepuis>4200){
      el('retour').textContent='Commande non confirmée. Vérifie le jeu sur le téléphone.';demande='';
    }
  }
  function recevoir(type,d,m){
    if(type!=='stade'||!m||Math.abs(Date.now()-m.t)>6000||!d?.stats||!Array.isArray(d.ordre))return;
    dernier=Date.now();actuel=d;
    el('infos').textContent=[d.reseau.etat,d.reseau.dernier,
      d.stats.chat+' commentaires · '+d.stats.likes+' likes · '+d.stats.cadeaux+' dons',
      'Audio '+(d.muet?'coupé':d.voix.audio)+' · '+d.voix.derniere,
      d.voix.erreur||'',d.places+' en attente · '+d.stats.oui+' retenus · '+d.stats.non+' refus'].filter(Boolean).join('\n');
    if(demande&&d.accuse===demande){el('retour').textContent='Commande reçue par le jeu.';demande='';}
    const liste=el('filettes');
    if(liste.dataset.rangs!==d.ordre.map(e=>e.n).join(',')){
      liste.replaceChildren();liste.dataset.rangs=d.ordre.map(e=>e.n).join(',');
      for(const e of d.ordre){
        const row=document.createElement('div'),b=document.createElement('button');
        row.textContent=e.n+' · '+e.nom;b.textContent='Écarter';b.dataset.action='moderation';b.dataset.n=e.n;
        row.append(b);liste.append(row);
      }
    }
    actualiser();
  }
  function fermer(){
    version++;lien?.fermer();lien=null;actuel=null;dernier=0;demande='';
    el('etat').textContent='Déconnecté';el('sortir').hidden=true;
    el('infos').textContent='En attente du jeu';el('filettes').replaceChildren();el('retour').textContent='';
    delete el('filettes').dataset.rangs;actualiser();
  }
  el('connexion').onclick=()=>{
    const code=CANAL.propreCode(el('entree').value);
    if(code.length!==26){el('etat').textContent='Il faut les 26 caractères du code temporaire.';return;}
    fermer();el('entree').value='';el('sortir').hidden=false;
    const id=version;
    lien=CANAL.ouvrir(code,{role:'regie',surMessage:(...args)=>{if(id===version)recevoir(...args);}});
    actualiser();
  };
  el('sortir').onclick=fermer;
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');
    if(!b||!pret()||b.disabled)return;
    const action=b.dataset.action;
    if(action==='stop'&&!confirm('Couper le jeu et le son ? Termine aussi le LIVE dans TikTok.'))return;
    demande=crypto.randomUUID();attenteDepuis=Date.now();
    el('retour').textContent='En attente de confirmation…';
    try{await lien.envoyer('ordre',{action,n:Number(b.dataset.n)||0,demande});}catch{el('retour').textContent='Commande non transmise.';}
  });
  window.addEventListener('pagehide',fermer);
  actualiser();setInterval(actualiser,600);
})();
