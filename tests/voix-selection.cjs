const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;require('../selection/catalogue.js');
const {oui,non,nina,noms,merci}=StudioFoot;
const index=new Set(Object.keys(nina));
for(const l of [...oui,...non,...merci]){
  assert(!l.nina||index.has(l.nina));assert(!/\{|palestin|ovni|écris|une raison/i.test(l.texte));
}
const paths=[...new Set([...oui,...non,...merci].map(l=>l.id).concat(Object.values(noms)))].map(id=>'voix/'+id+'.mp3');
for(const id of index)paths.push('selection/nina/'+id+'.mp3');
for(const path of paths)assert(fs.statSync(require('path').join(__dirname,'..',path)).size>500,path);
console.log(paths.length,'sons présents',oui.length,non.length,merci.length,index.size);
