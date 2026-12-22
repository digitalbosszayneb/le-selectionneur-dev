const test=require('node:test'), assert=require('node:assert/strict');
global.window=global;
for (const m of ['pays','repliques','selection/moteur'])require('../'+m+'.js');
const {creer,pays}=SelectionFoot;
const msg=(id,comment)=>({type:'WebcastChatMessage',data:{user:{uniqueId:id,nickname:'Autre nom'},comment}});
test('chaque nom et drapeau entre avec les mêmes chances et points',()=>{
 for(const [id,n] of pays){
  const flag=Array.from(id,c=>String.fromCodePoint(c.charCodeAt(0)-97+0x1f1e6)).join('');
  assert(require('fs').existsSync(__dirname+'/../drapeaux/'+id+'.svg'));
  for(const t of [n,flag])for(const x of [0,.99]){
   const j=creer({hasard:()=>x});
   assert.equal(j.entree(msg('mimi92',t)).e?.code,id,t);
   const p=j.prendre();assert.equal(p.nom,'@mimi92');assert.equal(p.admis,x===0);
   j.trancher(p);assert.equal(j.etat.scores[id],x===0?11:1);
   assert.equal(j.trancher(p),false);
  }
 }
});
test('aucun départ à vide, ni cadeau, ni like, ni phrase sans pays',()=>{
 let t=0;const j=creer({heure:()=>t});
 for(const type of ['gift','member','like'])j.entree({type,uniqueId:'toi'});
 j.entree(msg('moi','Je veux me présenter au coach'));
 t=600000;j.actualiser();assert.equal(j.etat.phase,'attente');assert.equal(j.reste(),300000);
});
test('100 places, même ordre avec ou sans cadeaux, délai de retour et vraie file pleine',()=>{
 function essai(dons){
  let t=0;const j=creer({heure:()=>t,hasard:()=>.9});
  for(let i=0;i<100;i++){
   if(dons)j.entree({type:'gift',uniqueId:'u'+i,diamondCount:999});
   const m=msg('u'+i,'🇲🇦');m.data.msgId='chat'+i;
   assert.equal(j.entree(m).rang,i+1);assert.equal(j.entree(m).raison,'doublon');
   assert.equal(j.entree(msg('u'+i,'France')).rang,i+1);
  }
  assert.equal(j.entree(msg('u101','Italie')).raison,'file complète');
  for(let i=0;i<100;i++){
   if(j.etat.phase==='podium'){t+=7600;j.actualiser();}
   const e=j.prendre();assert.equal(e.n,i+1);assert.equal(e.nom,'@u'+i);
   t+=4500;j.trancher(e);j.finir(e);assert.equal(j.entree(msg(e.id,'France')).raison,'laisse passer les autres');
  }
  assert.equal(j.etat.file.length,0);assert.equal(j.etat.stats.non,100);
  return [j.etat.coupe,j.etat.scores];
 }
 assert.deepEqual(essai(false),essai(true));
});
test('gel, égalité, prolongation, verdict engagé et reprise',()=>{
 let t=0;const j=creer({heure:()=>t,hasard:()=>.3});
 for(const n of ['France','Italie']){j.entree(msg(n,n));const e=j.prendre();j.trancher(e);j.finir(e);}
 j.pause(true);t+=80000;j.pause(false);assert.equal(j.reste(),300000);
 t+=300001;j.actualiser();assert.equal(j.etat.phase,'prolongation');
 j.entree(msg('abc','France'));const e=j.prendre();t+=60001;j.actualiser();assert.equal(j.etat.phase,'prolongation');
 j.trancher(e);j.finir(e);assert.equal(j.etat.coupe.fr,1);j.entree(msg('xyz','Italie'));assert(!j.prendre());
 t+=8000;assert.equal(j.prendre().code,'it');assert.equal(j.etat.manche,2);
});
test('modération et série de cadeaux',()=>{
 const j=creer();j.entree(msg('fred','Portugal'));j.bloquer('fred');
 assert.equal(j.etat.file.length,0);assert(!j.entree(msg('fred','Portugal')).e);
 for(const repeatEnd of [0,0,1])j.entree({type:'gift',uniqueId:'Don',giftType:1,repeatEnd});
 assert.equal(j.etat.stats.cadeaux,1);j.stop();assert(!j.entree(msg('marie','Maroc')).e);
});
