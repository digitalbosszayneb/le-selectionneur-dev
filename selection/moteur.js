// La file est commune à la simulation et à la réception Euler. Aucun son ne tient le chronomètre.
(function (g) {
'use strict';
const pays = new Map(), index = new Map();
const norm = t => String(t).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[إأآ]/g,'ا').replace(/[ـ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const mots = [...g.MOTS_INTERDITS,...g.MOTS_GROSSIERS].map(norm).filter(Boolean);
const propre = t => !/https?:|www\.|\.(com|fr|net)\b|[\u202a-\u202e\u2066-\u2069]/i.test(t)
  && !mots.some(m=>(' '+norm(t)+' ').includes(' '+m+' '));
for(const [id,nom,alias] of g.PAYS){
  pays.set(id, nom);
  for(const k of alias.split('|')) if(norm(k)) index.set(norm(k),id);
}
for(const [id,list] of g.PAYS_ARABE) for(const n of list.split('|')) index.set(norm(n),id);
// Un nom complet est toujours prioritaire sur les alias.
for(const [id,nom] of pays) index.set(norm(nom),id);
function lirePays(t) {
  const match=String(t).match(/\p{Regional_Indicator}{2}/u);
  if(match){
    const c=Array.from(match[0],x=>String.fromCharCode(x.codePointAt(0)-0x1f1e6+97)).join('');
    if(pays.has(c)) return c;
  }
  if(/🏴[\u{e0067}][\u{e0062}]/u.test(t)) return 'gb';
  const n=norm(t);
  if(index.has(n))return index.get(n);
  if(pays.has(n))return n;
  const a=n.split(' ');
  for(let i=0;i<a.length;i++)for(let j=Math.min(7,a.length-i);j>0;j--){
    const k=a.slice(i,i+j).join(' ');
    if(k.length>=3&&index.has(k)&&!/^\d+$/.test(k))return index.get(k);
  }
  return null;
}
function auteur(data) {
  const u=data.user || data;
  const handle=String(u.uniqueId||u.unique_id||data.uniqueId||'').trim().replace(/^@/,'');
  const id=String(u.idStr||u.userId||u.user_id||u.id||data.userId||handle.toLowerCase());
  if(!id)return null;
  const brut=handle || String(u.nickname||'');
  const valide=brut.length<=32 && propre(brut) && /\p{L}/u.test(brut);
  const nom=valide ? (handle?'@':'')+brut : 'Candidat';
  let dit=valide?brut.normalize('NFKC').replace(/([a-zà-ÿ])([A-Z])/g,'$1 $2')
    .replace(/[^\p{L}\p{N}]/gu,' ').replace(/(\p{L})(\d)/gu,'$1 $2').replace(/(\d)(\p{L})/gu,'$1 $2')
    .replace(/\d{5,}/g,'').replace(/\b[xX]{2,}\b/g,'').replace(/(.)\1{2,}/gu,'$1').replace(/ +/g,' ').trim():'';
  if(!propre(dit)||dit.length>25||!/[a-zÀ-ÿ]{2}/i.test(dit))dit='';
  return {id,nom,dit};
}
function classe(scores){return Object.entries(scores).sort((a,b)=>b[1]-a[1]);}
const durees={court:4.5,moyen:7.5,long:11};
function creer({heure=Date.now,hasard=Math.random,duree=300000}={}){
  const file=[],attente=new Map(),finies=new Map(),bannis=new Set(),vus=new Set();
  const stats={chat:0,likes:0,cadeaux:0,arrivees:0,doublons:0,places:0,oui:0,non:0,recus:0,moderes:0,refusFile:0};
  const coupe={},scores={},idMatch=()=>etat.manche;
  const etat={file,coupe,scores,stats,phase:'attente',manche:1,fin:0,actif:null,numero:0,dernier:null,pause:false,termine:false,rythme:'auto'};
  let pauseA=0;
  function inscrit(q,code){
    const id=q.id;
    if(attente.has(id))return {raison:'déjà inscrit',rang:attente.get(id)===etat.actif?0:file.indexOf(attente.get(id))+1};
    if((finies.get(id)||0)>heure())return {raison:'laisse passer les autres'};
    if(file.length>=100){stats.refusFile++;return {raison:'file complète'};}
    const e={...q,code,n:++etat.numero,arrive:heure()};
    file.push(e);attente.set(id,e);stats.places++;
    actualiser();
    return {raison:'en file',rang:file.length,e};
  }
  function entree(o) {
    if(!o||etat.termine)return {raison:'fermé'};
    const d=o.data||o, u=auteur(d);
    const type=({WebcastChatMessage:'chat',comment:'chat',WebcastLikeMessage:'like',WebcastMemberMessage:'member',join:'member',WebcastGiftMessage:'gift'})[o.event||o.method||o.type]||o.event||o.method||o.type;
    if(!['gift','chat','like','member'].includes(type))return {raison:'autre'};
    const mid=d.common?.msgId||d.msgId||o.msgId;
    if(mid&&String(mid)!=='0'){
      const k=type+':'+mid;
      if(vus.has(k)){stats.doublons++;return {raison:'doublon'};}
      vus.add(k);if(vus.size>2000)vus.delete(vus.values().next().value);
    }
    stats.recus++;
    if(type==='member'){stats.arrivees++;return {raison:'arrivée'};}
    if(type==='like'){stats.likes+=Math.max(1,Number(d.likeCount||d.count)||1);return {raison:'like'};}
    if(type==='chat')stats.chat++;
    if(!u||bannis.has(u.id)||etat.pause)return {raison:'ignoré'};
    if(type==='gift'){
      if(Number(d.giftType??d.giftDetails?.giftType??d.gift?.type)===1&&!Number(d.repeatEnd))return {raison:'série en cours'};
      stats.cadeaux++;
      return {raison:'merci',don:u};
    }
    const t=String(d.comment||d.content||'').slice(0,200);
    if(!propre(t)){stats.moderes++;return {raison:'modéré'};}
    const code=lirePays(t);
    return code?inscrit(u,code):{raison:'sans pays'};
  }
  function actualiser(){
    if(etat.pause||etat.termine)return;
    const t=heure();
    if(etat.phase==='podium'&&t>=etat.fin){
      for(const k of Object.keys(scores))delete scores[k];
      etat.manche++;etat.phase='attente';etat.fin=0;
    }
    if(etat.phase==='attente'&&file.length){etat.phase='match';etat.fin=t+duree;}
    if(!['match','prolongation'].includes(etat.phase)||t<etat.fin||etat.actif)return;
    const c=classe(scores),egal=c.length>1&&c[0][1]===c[1][1];
    if(egal&&etat.phase==='match'){etat.phase='prolongation';etat.fin=t+60000;return;}
    const vainqueur=egal?null:c[0]?.[0];
    if(vainqueur)coupe[vainqueur]=(coupe[vainqueur]||0)+1;
    etat.phase='podium';etat.fin=t+7500;etat.vainqueur=vainqueur;
  }
  function choisirTempo(rythme,n){
    if(durees[rythme])return rythme;
    if(file.length>=3)return 'court';
    if(file.length===0&&n%3===0)return 'long';
    return 'moyen';
  }
  function prendre(rythme=etat.rythme||'auto', forcerAdmis=null){
    actualiser();
    if(etat.pause||etat.termine||etat.actif||!file.length||etat.phase==='podium')return;
    const e=etat.actif=file.shift();
    e.match=idMatch();
    e.tempo=choisirTempo(rythme,e.n);
    e.dureeSec=durees[e.tempo];
    e.debut=heure();
    e.admis=typeof forcerAdmis==='boolean'?forcerAdmis:hasard()<.5;
    e.rush=etat.phase==='match'&&etat.fin-e.debut<=30000;
    return e;
  }
  function trancher(e){
    if(!e||etat.actif!==e||etat.pause||etat.termine||e.points!=null)return false;
    e.points=(e.admis?11:1)*(e.rush?2:1);
    scores[e.code]=(scores[e.code]||0)+e.points;
    stats[e.admis?'oui':'non']++;
    etat.dernier=e;
    return true;
  }
  function finir(e){
    if(!e||e!==etat.actif)return;
    attente.delete(e.id);etat.actif=null;
    finies.set(e.id,heure()+35000);
    for(const [id,t] of finies)if(t<heure())finies.delete(id);
    actualiser();
  }
  function bloquer(id){
    bannis.add(id);const e=attente.get(id);
    if(!e)return;
    if(etat.actif===e)finir(e);
    else {file.splice(file.indexOf(e),1);attente.delete(id);}
  }
  function pause(on){
    if(etat.pause===on||etat.termine)return;
    if(on)pauseA=heure();else if(etat.fin)etat.fin+=heure()-pauseA;
    etat.pause=on;
  }
  function setRythme(r){
    if(r==='auto'||durees[r])etat.rythme=r;
    return etat.rythme;
  }
  function stop(){
    etat.termine=true;etat.actif=null;etat.phase='fin';file.length=0;attente.clear();
  }
  function resume(){
    return {
      taille:file.length, capacite:100, rythme:etat.rythme, phase:etat.phase,
      actif:etat.actif?{id:etat.actif.id,nom:etat.actif.nom,code:etat.actif.code,tempo:etat.actif.tempo}:null,
      prochains:file.slice(0,8).map((e,i)=>({rang:i+1,id:e.id,nom:e.nom,code:e.code})),
      stats:{...stats}
    };
  }
  return {etat,entree,prendre,trancher,finir,actualiser,bloquer,pause,setRythme,stop,resume,choisirTempo,reste:()=>etat.fin?Math.max(0,etat.fin-(etat.pause?pauseA:heure())):duree};
}
g.SelectionFoot={creer,lirePays,pays,auteur,classe,norm,durees};
})(globalThis);
