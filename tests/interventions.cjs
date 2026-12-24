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
test('une phrase déjà audible est finie quand un joueur arrive (sans enchaîner la suivante) ; une phrase pas encore audible est retirée ; un verdict coupe tout',async()=>{
 const q=Interventions.creer(), ordre=[];
 const phrase=(nom,ms)=>(signal,tache)=>new Promise(r=>{tache.parle=true;signal.addEventListener('abort',()=>{ordre.push(nom+' coupé');r(false);});setTimeout(()=>{ordre.push(nom+' fini');r(true);},ms);});
 const a=q.confier('annonce',phrase('annonce',40),{max:18000});
 await pause(5);
 q.prioriteJoueur();                                   // un candidat arrive : la phrase audible n'est pas coupée
 const n=q.confier('annonce',()=>{ordre.push('au tour de');return true;});
 assert.deepEqual(await Promise.all([a,n]),[true,true]);
 assert.deepEqual(ordre,['annonce fini','au tour de']);
 ordre.length=0;
 const b=q.confier('ambiance',(signal)=>new Promise(r=>signal.addEventListener('abort',()=>{ordre.push('pas encore audible : retiré');r(false);})));
 await pause(5);
 q.prioriteJoueur();
 assert.equal(await b,false);
 assert.deepEqual(ordre,['pas encore audible : retiré']);
 ordre.length=0;
 const c=q.confier('accueil',phrase('accueil',200),{max:8000});
 await pause(5);
 const v=q.confier('verdict',()=>{ordre.push('verdict');return true;});   // un verdict passe avant tout
 assert.deepEqual(await Promise.all([c,v]),[false,true]);
 assert.deepEqual(ordre,['accueil coupé','verdict']);
});
