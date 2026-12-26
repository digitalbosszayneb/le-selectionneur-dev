// La démo n’ouvre ni Euler ni la régie distante. La clé n’entre jamais dans le journal.
function relierStade(injecter,changer,etat){
  let socket,tentative=0,timer,garde,arret=false,canal,periodique;
  const reseau={etat:'Non relié',dernier:'—',recus:0};
  function lier(compte,cle) {
    if(arret)return;
    const login=compte.trim().replace(/^@/,'');
    if(!/^[\w.]{2,32}$/.test(login)||!cle.trim()){reseau.etat='Compte ou clé manquant';return;}
    clearTimeout(timer);clearTimeout(garde);
    const ancienne=socket;socket=null;ancienne?.close();
    reseau.etat='Ouverture…';
    const u=new URL('wss://ws.eulerstream.com');
    u.search=new URLSearchParams({uniqueId:login,apiKey:cle.trim(),'features.bundleEvents':'true','features.rawMessages':'false'});
    const courant=socket=new WebSocket(u);
    garde=setTimeout(()=>{if(socket===courant&&courant.readyState===0)courant.close();},14000);
    courant.onopen=()=>{if(courant===socket)reseau.etat='Socket ouverte · attente du chat';};
    courant.onmessage=m=>{
      if(socket!==courant||arret||typeof m.data!=='string')return;
      let lot;try{lot=JSON.parse(m.data);}catch{return;}
      for(const o of (Array.isArray(lot)?lot:Array.isArray(lot?.messages)?lot.messages:[lot])){
        if(!o||typeof o!=='object')continue;
        const r=injecter(o);
        if(!r||['doublon','autre','fermé'].includes(r.raison))continue;
        reseau.recus++;tentative=0;
        const t=o.type||o.event||o.method;
        reseau.etat=['chat','WebcastChatMessage','comment'].includes(t)?'Chat reçu':reseau.etat==='Chat reçu'?reseau.etat:'Événements reçus · attente du chat';
        reseau.dernier=new Date().toLocaleTimeString('fr-FR')+' · '+r.raison;
      }
    };
    courant.onclose=e=>{
      if(socket!==courant||arret)return;
      if([4401,4403].includes(e.code)){reseau.etat='Accès refusé';return;}
      reseau.etat='Déconnecté · nouvel essai ('+e.code+')';
      timer=setTimeout(()=>lier(compte,cle),Math.min(60000,2500*2**Math.min(5,tentative++)));
    };
  }
  function jumeler(){
    if(arret)return;
    canal?.fermer();clearInterval(periodique);
    const code=CANAL.nouveauCode();
    canal=CANAL.ouvrir(code,{role:'jeu',surMessage:(type,d,m)=>{
      if(type==='ordre'&&m&&Math.abs(Date.now()-m.t)<12000)changer(d?.action,d?.n);
    }});
    periodique=setInterval(()=>{if(canal.etat==='connecté')canal.envoyer('stade',etat());},1200);
    return CANAL.joliCode(code);
  }
  function stop(){arret=true;clearTimeout(timer);clearTimeout(garde);clearInterval(periodique);socket?.close();canal?.fermer();reseau.etat='Coupé';}
  return {reseau,lier,jumeler,stop};
}
