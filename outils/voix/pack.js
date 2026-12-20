// Liste de toutes les phrases à enregistrer : [id, texte à dire, ton, modèle d'origine]
const fs = require('fs');
global.window = {};
require(require('path').resolve(__dirname, '../../repliques.js'));
const Q = window.REPLIQUES;
const NOMBRES = { '1000': 'mille', '99': 'quatre-vingt-dix-neuf', '30': 'trente', '10': 'dix', '6': 'six', '5': 'cinq' };
const SPECIAL = {
  'Juste « {pays} » ? Il me faut une raison, {p} ! Recalé.': 'Juste ton pays ? Il me faut une raison ! Recalé.',
  '{p} joue pour {pays} ! Je verse tes points, merci champion !': 'Tu joues pour ton pays ! Je verse tes points, merci champion !',
  'Ah, {pays} ! Tes points sont versés, {p}. Bienvenue dans l\'équipe !': 'Enfin ton pays ! Tes points sont versés. Bienvenue dans l\'équipe !',
  'Stop ! Arrêtez tout ! {p} est recalé !': 'Stop ! Arrêtez tout ! Toi, t\'es recalé !',
  'Place, place ! {p} est titulaire. Je te garde ta place au chaud.': 'Place, place ! Voilà un titulaire. Je te garde ta place au chaud.',
  'Ooh, un cadeau de {p} ! Tu passes devant tout le monde.': 'Ooh, un cadeau ! Tu passes devant tout le monde.',
  'Merci {p} pour le follow ! Écris ton pays dans le chat pour rejoindre la sélection !': 'Merci pour le follow ! Écris ton pays dans le chat pour rejoindre la sélection !',
  '{p} nous suit, merci ! Dis-moi ton pays, tu ramènes 5 points à ton équipe !': 'Un nouvel abonné, merci ! Dis-moi ton pays, tu ramènes cinq points à ton équipe !',
  'Merci {p} pour le follow, t\'es dans le groupe élargi !': 'Merci pour le follow, t\'es dans le groupe élargi !',
  '{p} nous suit, respect ! ': 'Un nouvel abonné, respect !',
  '{p} nous suit, respect !': 'Un nouvel abonné, respect !',
};
function dire(t) {
  let s = SPECIAL[t] || t;
  s = s.replace(/\{pays\}/g, 'ton pays');
  s = s.replace(/,\s*\{p\}\s*(?=[!?.,…:])/g, '');      // « Recalé, {p} ! » -> « Recalé ! »
  s = s.replace(/\s*\{p\}\s*(?=[!?.…])/g, '');          // « Merci {p} ! » -> « Merci ! »
  s = s.replace(/^\{p\}\s*[,:]?\s*/, '');                // « {p}, ... » en début
  s = s.replace(/([.!?…]\s+)\{p\}\s*[,:]?\s*/g, '$1');   // « ... ! {p}, recalé » -> « ... ! recalé »
  s = s.replace(/\s*,?\s*\{p\}\s*,?\s*/g, ', ');         // reste au milieu
  s = s.replace(/[«»]/g, '').replace(/…/g, '...').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '');
  s = s.replace(/\b(1000|99|30|10|6|5)\b/g, n => NOMBRES[n]);
  s = s.replace(/\s+([,.])/g, '$1').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').replace(/^[,\s]+/, '').trim();
  s = s.replace(/(^|[.!?]\s+)([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
  s = s.replace(/([^\s])([!?])/g, '$1 $2');
  return s;
}
const L = [];
const vus = new Map();
function ajoute(cat, t, tons) {
  for (const ton of tons) {
    const k = ton + '|' + t;
    if (vus.has(k)) continue;
    const id = `${cat}_${String(L.filter(x => x[0].startsWith(cat + '_')).length).padStart(2, '0')}`;
    vus.set(k, id);
    L.push([id, dire(t), ton, t]);
  }
}
const liste = (cat, arr, tons) => (arr || []).forEach(t => ajoute(cat, t, tons));
liste('admis', Q.admis, ['content']);
liste('refoule', Q.refoule, ['fache']);
liste('cris', Q.cris, ['crie']);
liste('clash', Q.clash, ['crie']);
(Q.sansRaison || []).forEach(x => ajoute('sansraison', x.t, x.v === 'admis' ? ['content'] : x.crie ? ['crie'] : ['fache']));
liste('sanspays', Q.sansPays, ['normal']);
(Q.imaginaires || []).forEach(x => [].concat(x.t).forEach(t => ajoute('imag', t, ['fache'])));
liste('vip', Q.vip, ['content']);
liste('rachat', Q.rachat, ['content']);
liste('amnistie', Q.amnistie, ['content']);
liste('controle', Q.controle, ['fache']);
liste('attente', Q.attente, ['normal']);
liste('merci', Q.merciCadeau, ['content']);
liste('mercinom', Q.merciNom, ['content']);
// Fin du live
for (const [k, l] of Object.entries(Q.finLive || {})) liste('live' + k, l, ['content']);
(Q.cadeaux || []).forEach((g, i) => liste('kdo' + i, g.t, ['content']));
liste('cadeausp', Q.cadeauSansPays, ['content']);
liste('vipsp', Q.vipSansPays, ['content']);
liste('reserve', Q.reserveVersee, ['content']);
liste('follow', [].concat(Q.merciFollowSansPays || [], Q.merciFollow || []), ['content']);
liste('palestine', Q.palestine, ['content']);
liste('waouh', Q.waouh, ['content']);
liste('joie', Q.joie, ['content']);
liste('choc', Q.choc, ['choc']);
liste('folie', Q.folie, ['choc']);
(Q.themes || []).forEach((th, i) => { liste('th' + i + 'o', th.oui, ['content']); liste('th' + i + 'n', th.non, ['fache']); });
(Q.repartie || []).forEach((r, i) => [].concat(r.t).forEach(t => ajoute('rep' + i, t, [r.crie ? 'crie' : r.pour === 'refoule' || r.expr === 'fache' ? 'fache' : 'normal'])));
// Phrases fixes du jeu
liste('fixe', [
  'Bonsoir ! Écrivez votre pays et pourquoi vous méritez votre place. Je lis tout.',
  'Temps additionnel ! Pendant trente secondes, tous les points comptent double !',
  'Coup de sifflet final ! Zéro partout, quel match nul. On recommence !',
  'La ola ! Les cinq prochains joueurs sont sélectionnés d\'office !',
  'Bonjour ! Écrivez votre pays et pourquoi vous méritez votre place. Je lis tout.'
], ['normal']);
// Phrases génériques pour ce qui change à chaque fois (pseudos, pays, réponses de l'IA)
const GEN = {
  g_lit: ['normal', 'Voyons ta fiche...', 'Fais voir ce que tu as écrit...', 'Alors, qu\'est-ce qu\'on a là...', 'Montre-moi ça...', 'Je lis, je lis...', 'Bon. Voyons voir...'],
  g_admis: ['content', 'Sélectionné !', 'Allez, sélectionné !', 'C\'est bon, tu es sélectionné !', 'Sélectionné, va t\'échauffer !', 'Bienvenue dans l\'équipe ! Sélectionné !', 'Ok, ok... Sélectionné !'],
  g_fache: ['fache', 'Recalé !', 'Non. Recalé !', 'Désolé mon grand, recalé !', 'Pas cette fois. Recalé !', 'Recalé. Au suivant !', 'Même pas en rêve. Recalé !'],
  g_crie: ['crie', 'Recalé !', 'Non mais c\'est quoi ça ?! Recalé !', 'Dehors ! Recalé !', 'Au suivant ! Recalé !', 'Je rêve ! Recalé !', 'Va t\'entraîner ! Recalé !'],
  g_capnouveau: ['content', 'Nouveau capitaine ! Le brassard change de bras !', 'Oh ! On vient de piquer le brassard de capitaine !'],
  g_capprend: ['content', 'On a un capitaine ! Qui va lui piquer le brassard ?'],
  g_capattente: ['normal', 'Le brassard de capitaine est pris. Qui va le piquer ?'],
  g_mercato: ['content', 'Mercato ! Toute l\'équipe est recrutée !', 'Mercato ! Merci champion, tout le monde passe !'],
  g_carton: ['crie', 'Carton rouge ! Suspendu une minute !'],
  g_appel: ['content', 'Appel gagné ! L\'équipe revient sur le terrain !'],
  g_transfert: ['content', 'Merci ! Quel transfert !'],
  g_finmatch: ['content', 'Coup de sifflet final ! On a un vainqueur ! Nouveau match, tout le monde repart de zéro !'],
  g_coupe: ['content', 'Et ça compte pour la Coupe du jour ! Qui va les rattraper ?'],
  g_findernier: ['content', 'Coup de sifflet final ! On a un vainqueur pour le dernier match !'],
};
for (const [cat, [ton, ...phr]] of Object.entries(GEN)) phr.forEach((t, i) => L.push([`${cat}_${i}`, t, ton, null]));
// Prénoms (dits avant la phrase)
for (const n of require('./noms.js')) L.push([n.id, n.dit, 'content', null]);
fs.writeFileSync(__dirname + '/pack/lignes.json', JSON.stringify(L, null, 0));
console.log(L.length, 'phrases ;', Object.entries(L.reduce((a, x) => (a[x[2]] = (a[x[2]] || 0) + 1, a), {})));
const avecP = L.filter(x => x[3] && /\{p\}|\{pays\}/.test(x[3]));
console.log(avecP.slice(0, 40).map(x => x[3] + '\n   => ' + x[1]).join('\n'));
