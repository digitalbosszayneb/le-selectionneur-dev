// Export reproductible de la seule simulation. Aucun secret ou accès au réseau du LIVE.
const fs=require('node:fs'),p=require('node:path');
const base=p.resolve(__dirname,'..');
if(!process.argv[2])throw Error('Indiquer un dossier de destination vide');
const dist=p.resolve(process.argv[2]);
if(fs.existsSync(dist)&&fs.readdirSync(dist).length)throw Error('Utiliser un dossier vide');
const lire=nom=>fs.readFileSync(p.join(base,nom),'utf8');
function sortir(nom,texte){
 const cible=p.join(dist,nom);
 if(!cible.startsWith(dist+p.sep))throw Error(nom);
 fs.mkdirSync(p.dirname(cible),{recursive:true});
 if(texte===undefined)fs.copyFileSync(p.join(base,nom),cible);
 else fs.writeFileSync(cible,texte);
}
global.window=global;
require('../repliques.js');require('../selection/catalogue.js');
const index=lire('selection.html').replace('<body>','<body data-simulation="oui">')
 .replace('speaker/speaker.js','selection/voix-locale.js')
 .replace('<script src="canal.js"></script><script src="selection/liaison.js"></script>','')
 .replace('<div id="acces" hidden></div>','')
 .replace('<h3>Diagnostic</h3>','<p>Pseudos inconnus lus si ton appareil propose une voix française locale. <a style="color:inherit" href="speaker/LICENCES.txt">Crédits audio</a></p><h3>Diagnostic</h3>');
const code=lire('selection/emission.js')
 .replace(/const demo=.*/,'const demo=true;')
 .replace(/const lien=relierStade.*/,'const lien={reseau:{},stop(){}};')
 .replace(/\nif\(!demo\)\{[\s\S]*?\n\}\nif\(demo\)/,'\nif(demo)');
if(/WebSocket|relierStade|secret|\.lier\(|jumeler\(/.test(code))throw Error('Contrôler la séparation du LIVE');
sortir('index.html',index);sortir('selection/emission.js',code);
sortir('repliques.js',['MOTS_INTERDITS','MOTS_GROSSIERS'].map(n=>'window.'+n+'='+JSON.stringify(global[n])+';').join('\n'));
for(const f of ['icone.png','pays.js','interventions.js','speaker/LICENCES.txt','v2/stade.webp','selection/stade.css',
  ...['scene','moteur','micro','voix-locale','catalogue'].map(n=>'selection/'+n+'.js')])sortir(f);
for(const f of fs.readdirSync(p.join(base,'drapeaux')))if(/^[a-z]{2}\.svg$/.test(f))sortir('drapeaux/'+f);
for(const f of fs.readdirSync(p.join(base,'v2')))if(/^[dn]_.*\.webp$/.test(f))sortir('v2/'+f);
const {noms,nina,oui,non,merci}=StudioFoot;
const voix=new Set([...Object.values(noms),...[...oui,...non,...merci].map(x=>x.id)]);
for(const id of voix)sortir('voix/'+id+'.mp3');
for(const id of Object.keys(nina))sortir('selection/nina/'+id+'.mp3');
console.log('Export simulation',voix.size+Object.keys(nina).length,'prises');
