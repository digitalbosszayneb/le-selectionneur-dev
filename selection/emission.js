(()=>{
'use strict';
const $=id=>document.getElementById(id), M=SelectionFoot, j=M.creer(), s=j.etat, C=StudioFoot;
const demo=!new URLSearchParams(location.search).has('live')||document.body.dataset.simulation==='oui';
const micro=microDuStade(sousTitre), pose=planRapproche(micro.niveau);
const lien=relierStade(recevoir,commande,resume);
let demarre=false,numero=0,generation=0,occupation=false,phase='',etatDon,merciA=0,donTimer,retour,autoT,etape=0,prochaineNina=false,serie=0;
let repit=0,ordreDemo=0,testIssue=null,dernierAffiche=0,actuel='',intention='veille',finiA=0;
const recent=[],journal=[],prises=[],banc=['Karim','Ines','Yanis','Lina','Adam','Samir','Yasmine','Leo','Nour','Lucas','Amine','Sarah','Rayane','Yassine','Mehdi','Younes','Salma','Enzo','Omar','Hugo','Emma','Tom','Sami','Amina'];
const exemples=['Maroc','France','Belgique','Algérie','Sénégal','Italie','Portugal','Espagne','Canada','Tunisie','Suisse','Cameroun'];
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
const courant=n=>n===generation&&!s.termine&&!s.pause;
const horloge=ms=>Math.floor(Math.ceil(ms/1000)/60)+':'+String(Math.ceil(ms/1000)%60).padStart(2,'0');
const drapeau=code=>{const el=new Image();el.src='drapeaux/'+code+'.svg';el.className='flag';el.alt=M.pays.get(code);return el;};
const noeud=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;return el;};
function note(t){$('avis').textContent=t;}
function redim(){$('cadre').style.transform='scale('+($('terrain').getBoundingClientRect().width/360)+')';}
new ResizeObserver(redim).observe($('terrain'));redim();
function bulle(nom,t){$('qui').textContent=nom.toUpperCase();$('texte').textContent=t;$('texte').style.fontSize=(t.length>78?13:t.length>55?14:16)+'px';}
function sousTitre(qui,texte,duree){
  bulle(qui,texte);
  pose(qui==='Nina'?'nina':intention,qui,actuel?.ton==='crie');
  if(prises.length>80)prises.shift();
  prises.push({qui,texte,duree,a:performance.now(),n:s.actif?.n});
  if(qui==='Dédé'&&actuel?.texte===texte) {
    const part=texte.search(/sélectionné|recalé/i)/texte.length;
    const e=s.actif,n=generation;
    setTimeout(()=>{if(courant(n)&&s.actif===e)verdict(e);},Math.max(120,duree*1000*part));
  }
}
function decision(t,cls='',points=0){
  $('decision').className=cls;$('decision').textContent=t;
  if(points)$('decision').append(noeud('small','+'+points+' pts'));
}
function fiche(e){
  $('drapeau').hidden=false;
  $('nom').textContent=e.nom;
  $('nom').style.fontSize=(e.nom.length>18?12:e.nom.length>13?15:19)+'px';
  $('pays').textContent=M.pays.get(e.code);
  $('drapeau').src='drapeaux/'+e.code+'.svg';$('drapeau').alt=M.pays.get(e.code);
  $('numero').querySelector('strong').textContent=String(e.n).padStart(3,'0');
  $('fiche').animate([{transform:'translateX(-12px)',opacity:.65},{transform:'none',opacity:1}],{duration:240});
}
function file(){
  const l=s.file.length;
  $('prochain').textContent=l?'EN FILE  ·  '+l:'PROCHAIN PASSAGE';
  const sec=Math.ceil(s.file.reduce((n,e,i)=>n+({court:6,moyen:9,long:13})[s.rythme==='auto'?(l-i>3?'court':'moyen'):s.rythme],s.actif?4:0));
  $('delai').textContent=l>=100?'Complète · ~ '+horloge(sec*1000):l?'Fin estimée ~ '+horloge(sec*1000):'';
  afficherRangs();
  if($('options').open)moderation();
  micro.preparer(s.file[0]);
}
let pageFile=0;
function afficherRangs(){
  const l=s.file.length;
  const debut=l>6?(pageFile%Math.ceil(l/3))*3:0;
  $('attente').replaceChildren();
  for(const [i,e] of s.file.slice(debut,debut+3).entries()){
    const item=noeud('span','');if(l>6)item.append(noeud('small',String(i+1+debut)));else item.append(drapeau(e.code));item.append(noeud('b',e.nom));$('attente').append(item);
  }
  if(!l)$('attente').textContent=s.termine?'Fin du jeu':'La place est libre';
}
setInterval(()=>{if(s.file.length>6&&!s.pause){pageFile++;afficherRangs();}else pageFile=0;},2300);
function tableau(){
  const c=M.classe(s.scores);
  $('scores').replaceChildren(noeud('b','PAYS'));
  for(const [code,pts]of c.slice(0,3)){
    const item=noeud('span','');item.append(drapeau(code),code.toUpperCase()+' '+pts);$('scores').append(item);
  }
  if(!c.length)$('scores').textContent='1 point par passage · +10 si sélectionné';
}
function verdict(e){
  if(!j.trancher(e))return;
  serie=e.admis?0:serie+1;
  intention=e.admis?(e.n%2?'joie':'oui'):(e.n%2?'non':'refus');
  pose(intention,'Dédé',actuel?.ton==='crie');
  decision(e.admis?'✓ SÉLECTIONNÉ':'✕ RECALÉ',e.admis?'oui':'non',e.points);
  micro.effet(e.admis);tableau();
  journal.push({n:e.n,issue:e.admis,tempo:e.tempo,ms:Date.now()-e.debut});if(journal.length>150)journal.shift();
}
function phrase(e){
  const groupe=e.admis?C.oui:C.non;
  let choix=groupe.filter(r=>!recent.includes(r.id)&&(e.tempo!=='court'||r.court));
  if(!choix.length)choix=groupe.filter(r=>e.tempo!=='court'||r.court);
  if(e.tempo==='long'||prochaineNina||e.n===1){
    const duos=choix.filter(r=>r.nina);if(duos.length)choix=duos;
  }
  const id=demo&&e.n===1&&e.admis?'d2_1560adf5':demo&&e.n===2&&!e.admis?'d2_08cd62fe':'';
  const ligne=choix.find(r=>r.id===id)||choix[Math.floor(Math.random()*choix.length)];
  recent.push(ligne.id);if(recent.length>8)recent.shift();
  return ligne;
}
function tirade(e){
  const leader=M.classe(s.scores)[0];
  if(!e.admis&&serie>=1)return 'double';
  if(e.admis&&leader&&leader[1]>(s.scores[e.code]||0))return 'retour';
  return actuel.nina||'formule';
}
async function traiter(e,n){
  fiche(e);file();decision('DOSSIER À L’ÉTUDE');
  intention=e.n%2?'dossier':'doute';pose(intention);bulle('Dédé','Voyons voir…');
  actuel=phrase(e);micro.prevoir(actuel);
  const secours=(e.admis?C.oui:C.non).find(r=>r.id!==actuel.id&&r.court);
  micro.prevoir(secours);
  const echange=prochaineNina||e.tempo==='long'||(e.tempo!=='court'&&(e.n===1||e.n%4===0));
  const reponse=tirade(e);if(echange)micro.annonce(reponse);
  await micro.appeler(e);if(!courant(n))return;
  intention=e.tempo==='court'?'dossier':'choix';pose(intention);
  await attendre(({court:170,moyen:640,long:1050})[e.tempo]);
  if(!courant(n))return;
  const dit=await micro.dede(actuel,secours);
  if(!courant(n))return;
  if(!dit)bulle('Dédé · audio indisponible',actuel.texte);
  verdict(e);pose(intention);
  if(prochaineNina||(echange&&(!s.file.length||s.rythme==='long'||(e.n===1&&s.file.length<=2)))){
    prochaineNina=false;await attendre(160);
    if(!courant(n))return;
    await micro.nina(reponse);
    if(!courant(n))return;
    pose('doute');
  }
  await attendre(Math.max(470,Math.min(1650,e.dureeSec*1000-(Date.now()-e.debut))));
  if(!courant(n))return;
  journal.at(-1).total=Date.now()-e.debut;
  j.finir(e);actuel=null;file();finiA=Date.now();
}
function lancer(job){
  const n=generation;occupation=true;
  Promise.resolve().then(()=>job(n)).catch(()=>{
    if(!courant(n))return;
    if(s.actif){verdict(s.actif);j.finir(s.actif);}
    note('Incident sur une prise · reprise automatique');
  }).finally(()=>{if(n===generation)occupation=false;});
}
function publierPhase(){
  if(phase===s.phase)return;
  phase=s.phase;
  if(phase==='podium'){
    generation++;occupation=false;micro.changer();etatDon=null;prochaineNina=false;
    const c=s.vainqueur;
    if(c){fiche({code:c,nom:M.pays.get(c),n:s.manche});$('pays').textContent=s.scores[c]+' points · '+s.coupe[c]+' coupe(s)';}
    else {$('nom').textContent='Égalité';$('pays').textContent='Aucun départage';$('drapeau').removeAttribute('src');}
    decision(c?'VICTOIRE':'MATCH NUL','oui');bulle('Fin du match',c?M.pays.get(c)+' remporte la manche !':'Quel duel !');pose('joie');micro.effet(true);
    if(!c)lancer(()=>micro.nina('egalite','resultat'));
  }else if(phase==='attente'){
    bulle('Dédé','Qui est sur la prochaine fiche ?');decision('EN ATTENTE');pose('veille');tableau();
  }else if(phase==='prolongation'&&!s.file.length&&!occupation)lancer(()=>micro.nina('prolongation','resultat'));
  else if(phase==='match')tableau();
}
function tick(){
  if(!demarre||s.termine||s.pause)return;
  j.actualiser();publierPhase();
  $('chrono').textContent=horloge(j.reste());
  $('manche').textContent=s.phase==='prolongation'?'PROLONGATION':s.phase==='podium'?'COUPE DU JOUR':s.phase==='attente'?'LA MANCHE ATTEND LE PREMIER PAYS':j.reste()<=30000?'DERNIÈRES SECONDES · POINTS DOUBLÉS':'MANCHE '+s.manche+'  /  SÉLECTION OU RECALAGE ?';
  if(occupation||s.phase==='podium')return;
  if(etatDon&&Date.now()-etatDon.t>(demo?22000:11000))etatDon=null;
  if(s.file.length){
    const issue=demo?(testIssue??(ordreDemo===0?true:ordreDemo===1?false:null)):null;
    testIssue=null;ordreDemo++;
    const e=j.prendre(undefined,issue);
    if(e)lancer(n=>traiter(e,n));
  }else if(prochaineNina){
    prochaineNina=false;lancer(async n=>{await micro.nina(['question','calme','micro'][etape++%3]);if(courant(n))pose('doute');});
  }else if(etatDon&&Date.now()-etatDon.t<(demo?22000:11000)&&Date.now()-merciA>7200){
    const d=etatDon;etatDon=null;merciA=Date.now();intention='oui';
    lancer(async n=>{
      if(d.dit)await micro.appeler(d);
      if(courant(n)&&!s.file.length)await micro.dede(C.merci[etape++%4],null,'merci');
      if(courant(n)){pose('veille');finiA=Date.now();}
    });
  }else if(finiA&&Date.now()-finiA>4300){
    pose('veille');finiA=0;
  }
}
function message(nom,texte,raison){
  const ligne=noeud('div','');ligne.append(noeud('b',nom),noeud('span',texte),noeud('small',raison));
  $('flux').append(ligne);if($('flux').children.length>5)$('flux').firstChild.remove();
}
function recevoir(o){
  const r=j.entree(o);
  if(r.e){
    if(demo)message(r.e.nom,M.pays.get(r.e.code),'Nº '+r.e.n);
    file();
    if(!s.actif&&occupation&&s.phase!=='podium'){
      ++generation;micro.changer();occupation=false;
    }
  }else if(r.don){
    const d=r.don;etatDon={...d,t:Date.now()};
    $('don').textContent='Merci '+d.nom+' !';$('don').hidden=false;
    clearTimeout(donTimer);donTimer=setTimeout(()=>$('don').hidden=true,3200);
    if(demo){repit=Date.now()+17500;message(d.nom,'Soutien','Merci !');}
  }
  return r;
}
function simulation(t='',nom='',type='chat'){
  if(!demo||s.termine)return;
  if(!demarre)commencer(false);
  const id=nom.trim().replace(/^@/,'')||banc[numero%banc.length]+(numero>=banc.length?String(Math.floor(numero/banc.length)):'');
  const r=recevoir({type,data:{user:{uniqueId:id},comment:t,msgId:'sim'+(++numero)}});
  note(r.e?r.e.nom+' · fiche '+r.e.n+' · '+(r.rang===1&&!s.actif?'à toi !':'rang '+r.rang):r.raison==='sans pays'?'Écris le nom d’un pays ou son drapeau.':r.raison==='merci'?'Soutien simulé · aucun point ajouté':r.raison);
  return r;
}
function auto(){
  clearTimeout(autoT);
  if(!demo||!$('auto').checked||s.termine||!demarre)return;
  autoT=setTimeout(()=>{
    if(Date.now()>repit&&!s.pause&&!$('options').open&&s.file.length<2&&!s.termine)simulation(exemples[numero%exemples.length]);
    auto();
  },5500+Math.random()*4200);
}
function commencer(avec=true){
  if(s.termine){if(demo)location.reload();return;}
  if(SPEAKER.local)window.speechSynthesis?.getVoices();
  micro.activer();
  if(demarre)return;
  demarre=true;document.body.classList.add('jeu');$('start').hidden=true;
  micro.prevoir(C.oui[0]);micro.prevoir(C.non[0]);micro.annonce('bienvenue');
  file();tableau();note(demo?'Simulation active · aucun envoi à TikTok':'Prêt · configure Euler dans la régie');
  if(demo&&avec&&$('auto').checked)simulation('Maroc');
  auto();tick();
}
function suspendre(){
  if(s.termine)return;
  if(!demarre)commencer(false);
  j.pause(!s.pause);$('pause').textContent=s.pause?'Reprendre':'Pause';$('pauseEcran').hidden=!s.pause;
  if(s.pause){
    ++generation;micro.changer();occupation=false;etatDon=null;
    if(s.actif?.points!=null)j.finir(s.actif);
    pose('veille');
  }else{
    micro.activer();
    if(s.actif)lancer(n=>traiter(s.actif,n));
  }
}
function stop(){
  if(s.termine)return;
  generation++;j.stop();micro.stop();lien.stop();clearTimeout(autoT);
  $('options').close();$('pauseEcran').hidden=true;$('don').hidden=true;pose('veille');
  $('chrono').textContent='FIN';$('manche').textContent='FIN DE SÉANCE';decision('SÉANCE TERMINÉE');
  bulle('Dédé','Coup de sifflet final. Merci à toi !');
  $('start').textContent='Rejouer la démo';$('start').hidden=!demo;
  $('file').hidden=true;$('scores').hidden=demo;
  note('Jeu et son coupés. Termine le LIVE dans TikTok.');
}
function commande(action,n){
  if(action==='pause'&&!s.pause||action==='reprise'&&s.pause)suspendre();
  if(action==='stop')stop();
  if(action==='nina')prochaineNina=true;
  if(action==='muet'||action==='son')micro.muet(action==='muet');
  if(action==='moderation'){
    const e=[s.actif,...s.file].find(e=>e?.n===n);
    if(e){
      if(e===s.actif){generation++;micro.changer();occupation=false;pose('veille');decision('FICHE RETIRÉE');$('nom').textContent='Candidat';bulle('Dédé','Au suivant !');}
      j.bloquer(e.id);file();
    }
  }
}
function resume(){
  return {pause:s.pause,phase:s.phase,stats:s.stats,reseau:lien.reseau,muet:micro.bilan().muet,voix:micro.etat,ordre:[s.actif,...s.file].filter(Boolean).map(e=>({n:e.n,nom:e.nom})).slice(0,12),places:s.file.length};
}
function moderation(){
  $('moderation').replaceChildren();
  for(const e of [s.actif,...s.file].filter(Boolean)){
    const ligne=noeud('div',e.n+' · '+e.nom),b=noeud('button','Écarter');
    b.onclick=()=>commande('moderation',e.n);ligne.append(b);$('moderation').append(ligne);
  }
  if(!$('moderation').childElementCount)$('moderation').textContent='Aucun dossier en attente';
}
function diagnostic(){
  if(!$('options').open)return;
  const a=resume(),v=micro.bilan();
  $('diagnostic').textContent=[demo?'Simulation · aucun événement TikTok':a.reseau.etat+' · '+a.reseau.dernier,
    a.stats.chat+' commentaires · '+a.stats.cadeaux+' dons · '+a.stats.likes+' likes',
    a.stats.doublons+' doublons · '+a.stats.moderes+' filtrés · '+a.stats.refusFile+' hors capacité',
    'Audio '+a.voix.audio+' · '+a.voix.lectures+' lectures · '+v.attente+' en attente',
    'Dernière voix · '+a.voix.derniere,'Incident · '+(a.voix.erreur||'aucun')].join('\n');
}
$('start').onclick=()=>commencer();$('pause').onclick=suspendre;
$('stop').onclick=$('stop2').onclick=stop;
$('ouvrir').onclick=()=>{$('options').showModal();moderation();diagnostic();};
$('rythme').onchange=()=>{j.setRythme($('rythme').value);file();};
$('son').onclick=()=>{micro.activer();if(s.actif){note('Test après la décision');prochaineNina=true;}else if(!occupation&&!s.pause&&!s.termine)lancer(async n=>{await micro.nina('bienvenue');if(courant(n))pose('veille');});};
$('volume').oninput=e=>micro.volume(Number(e.target.value)/100);
$('auto').onchange=auto;
$('plein').onclick=()=>{$('options').close();document.body.classList.add('plein');};
$('chrono').onclick=()=>document.body.classList.toggle('plein');
let pression;
$('terrain').onpointerdown=e=>{if(e.target.closest('button,time'))return;pression=setTimeout(stop,2000);};
for(const k of ['pointercancel','pointerup','pointerleave','pointermove'])$('terrain').addEventListener(k,e=>{if(k!=='pointermove'||Math.abs(e.movementX)+Math.abs(e.movementY)>6)clearTimeout(pression);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&demarre&&!s.termine&&!s.pause)micro.activer();clearTimeout(pression);});
$('postuler').onsubmit=e=>{e.preventDefault();const r=simulation($('souhait').value,$('pseudo').value);if(r?.e)$('souhait').value='';};
for(const pays of exemples.slice(0,4)){
  const b=noeud('button',pays);b.prepend(drapeau(M.lirePays(pays)));b.onclick=()=>simulation(pays,$('pseudo').value);$('exemples').append(b);
}
$('invite').onclick=()=>{commencer(false);commande('nina');note('Nina prend le micro dès que Dédé a fini.');};
$('cadeau').onclick=()=>simulation('',$('pseudo').value.trim()||'Salma','gift');
for(const [id,n]of [['vague',10],['cent',100]])$(id).onclick=()=>{
  $('options').close();$('auto').checked=false;auto();
  for(let i=0;i<n;i++)simulation(exemples[i%exemples.length]);
};
for(const [id,v]of [['forcerOui',true],['forcerNon',false]])$(id).onclick=()=>{
  $('options').close();if(s.file.length){note('Essai disponible quand la file est vide');return;}
  testIssue=v;const r=simulation(exemples[numero%exemples.length]);if(!r?.e)testIssue=null;
};
if(!demo){
  $('banc').hidden=$('blocDemo').hidden=true;$('badge').textContent='JEU';
  document.querySelector('h1').textContent='Régie';
  $('acces').hidden=false;
  $('acces').innerHTML='<h3>EulerStream</h3><label>Compte<input autocomplete="off" id="compte"></label><label>Clé<input autocomplete="off" id="secret" type="password"></label><button id="lier">Relier le chat</button><button id="jumeler">Relier la tablette</button><p id="code"></p>';
  $('lier').onclick=()=>{commencer(false);lien.lier($('compte').value,$('secret').value);$('secret').value='';};
  const masquer=()=>{$('code').textContent='';$('secret').value='';};
  document.querySelector('#options form').addEventListener('submit',masquer);
  for(const ev of ['cancel','close'])$('options').addEventListener(ev,masquer);
  $('plein').addEventListener('click',masquer);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)masquer();});
  $('jumeler').onclick=()=>{$('code').textContent='Régie sélection · '+lien.jumeler();};
  $('nom').textContent='À toi de jouer';$('pays').textContent='Écris ton pays';$('drapeau').hidden=true;
}
if(demo){
  $('nom').textContent='@Karim';
  note('Commentaires simulés · première sélection puis un refus');
}
setInterval(tick,100);setInterval(diagnostic,500);
window.EssaiDede={resume,journal,prises,mesures:()=>micro.bilan()};
})();
