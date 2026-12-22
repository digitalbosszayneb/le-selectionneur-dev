// Crée les associations fixes une fois. Les identifiants MP3 restent stables dans le fichier produit.
const fs=require('node:fs');
global.window=global;
require('../voix/voix.js');
const b=VOIX_DEDE.phrases;
const repliques={};
for(const [choix,liste] of Object.entries({
  oui:[0,1,3,4,47,154,159,404,405,406,409,410,416,418,422,426],
  non:[10,14,15,16,19,20,21,23,24,25,29,428,433,434,441,445,448,516],
  merci:[56,57,58,59]
})){
  const nina={0:'boulot',1:'formule',3:'plots',4:'souffle',10:'horsjeu',16:'autre',23:'presque',405:'sifflet',409:'ballon',416:'coaching',422:'banc',441:'carnet',516:'responsable'};
  repliques[choix]=liste.map(i=>{
    const [modele,ton,id]=b[i];
    const texte=modele.replace(/,?\s*\{p\}/g,'').trim();
    if(choix!=='merci'&&!texte.toLowerCase().includes(choix==='oui'?'sélectionné':'recalé'))throw Error(id);
    return {id,texte,ton,nina:nina[i],court:[0,1,3,10,14,15,16,21,25,404,406,433,516].includes(i)};
  });
}
fs.writeFileSync(__dirname+'/catalogue.js','// Produit par node selection/catalogue.cjs\nwindow.StudioFoot='+JSON.stringify({...repliques,noms:VOIX_DEDE.noms,nina:require('./nina.json')},null,1)+';\n');
