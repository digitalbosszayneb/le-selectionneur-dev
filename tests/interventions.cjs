const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../interventions.js');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
test('priorités réelles, FIFO dans une classe, refus des accueils en charge',async()=>{
 const q=Interventions.creer(), ordre=[];
 const parle=nom=>async()=>{ordre.push(nom);return true;};
 const enCours=q.confier('verdict',()=>pause(25));
 await pause(1);
 const a=q.confier('ambiance',parle('A'));
 const n=q.confier('annonce',parle('N'));
 const n2=q.confier('annonce',parle('N2'));
 assert.equal(await q.confier('accueil',parle('bonjour')),false);
 await Promise.all([a,n,n2,enCours]);
 assert.deepEqual(ordre,['N','N2','A']);
});
test('un verdict interrompt un appel et élimine les répliques obsolètes',async()=>{
 const q=Interventions.creer(), ordre=[];
 const a=q.confier('appel',signal=>new Promise(()=>signal.addEventListener('abort',()=>ordre.push('coupe'))));
 await pause(1);
 const b=q.confier('annonce',()=>ordre.push('trop tard'));
 const v=q.confier('verdict',()=>{ordre.push('verdict');return true;});
 assert.deepEqual(await Promise.all([a,b,v]),[false,false,true]);
 assert.deepEqual(ordre,['coupe','verdict']);
});
test('expiration, panne, délai et arrêt ne laissent aucun lecteur suspendu',async()=>{
 const q=Interventions.creer();
 const a=q.confier('annonce',()=>new Promise(()=>{}),{max:40});
 const b=q.confier('ambiance',()=>{throw Error('obsolète');},{validite:10});
 assert.deepEqual(await Promise.all([a,b]),[false,false]);
 assert.equal(q.etat().expirees,1); assert.equal(q.etat().delais,1);
 assert.equal(await q.confier('annonce',()=>{throw Error('pseudo');}),false);
 assert.equal(await q.confier('verdict',async()=>true),true);
 const c=q.confier('accueil',()=>new Promise(()=>{}));
 q.fermer();
 assert.equal(await c,false);assert.equal(q.etat().actif,null);
 assert.equal(await q.confier('verdict',()=>true),false);
});
