// Crée les associations fixes une fois. Les identifiants MP3 restent stables dans le fichier produit.
const fs=require('node:fs');
global.window=global;
require('../voix/voix.js');
const b=VOIX_DEDE.phrases;
const repliques={};
const refs={
 "oui": [
  ["admis_11","boulot",true],
  ["admis_14","formule",true],
  ["admis_17","plots",true],
  ["admis_18","souffle",false],
  ["sansraison_05","",false],
  ["th8o_00","",false],
  ["th9o_00","",false],
  ["d2_456e6477","",true],
  ["d2_a9cfaf2c","sifflet",false],
  ["d2_2f638c8f","",true],
  ["d2_a3736df0","ballon",false],
  ["d2_24e60468","",false],
  ["d2_eb607e57","coaching",false],
  ["d2_c9ceb54a","",false],
  ["d2_1560adf5","banc",false],
  ["d2_f01c5292","",false]
 ],
 "non": [
  ["refoule_06","horsjeu",true],
  ["refoule_11","",true],
  ["refoule_12","",true],
  ["refoule_14","autre",true],
  ["refoule_18","",false],
  ["refoule_19","",false],
  ["refoule_20","",true],
  ["refoule_25","presque",false],
  ["cris_01","",false],
  ["cris_04","",true],
  ["cris_10","",false],
  ["d2_bf6ba8e9","",false],
  ["d2_57c7851e","",true],
  ["d2_1d6d06b8","",false],
  ["d2_76fdb7a2","carnet",false],
  ["d2_92736198","",false],
  ["d2_5da98b04","",false],
  ["d2_08cd62fe","responsable",true]
 ],
 "merci": [
  ["mercinom_00","",false],
  ["mercinom_01","",false],
  ["mercinom_02","",false],
  ["mercinom_03","",false]
 ]
};
for(const [choix,liste] of Object.entries(refs)){
  repliques[choix]=liste.map(([id,nina,court])=>{
    const prise=b.find(p=>p[2]===id);
    if(!prise)throw Error('Prise absente '+id);
    const [modele,ton]=prise;
    const texte=modele.replace(/,?\s*\{p\}/g,'').trim();
    if(choix!=='merci'&&!texte.toLowerCase().includes(choix==='oui'?'sélectionné':'recalé'))throw Error(id);
    return {id,texte,ton,nina:nina||undefined,court};
  });
}
fs.writeFileSync(__dirname+'/catalogue.js','// Produit par node selection/catalogue.cjs\nwindow.StudioFoot='+JSON.stringify({...repliques,noms:VOIX_DEDE.noms,nina:require('./nina.json')},null,1)+';\n');
