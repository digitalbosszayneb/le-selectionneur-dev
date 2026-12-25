const fs = require('fs'); const h = fs.readFileSync('noel.html', 'utf8');
const a = h.indexOf('  function juge(r) {'), b = h.indexOf('\n  }\n', a) + 4;
const juge = new Function(h.slice(a, b) + '; return juge;')();
const T = [
 ['tu es moche','insulte_physique'],['ta mère','insulte_mere'],['t\'es nul','insulte'],['ferme ta gueule','insulte'],
 ['bonsoir','salut'],['coucou','salut'],['hello tout le monde','salut'],['😂😂😂','emoji'],['❤️🎅🎁','emoji'],['123','emoji'],
 ['abonne toi à mon live','pub'],['suivez moi sur insta @lulu','pub'],['clique sur www.truc.com','pub'],
 ['le père noël n\'existe pas','faux'],['t\'es un faux','faux'],['t\'es un robot ?','ia'],['c\'est une IA ou quoi','ia'],
 ['faut faire quoi ?','explique'],['faut faire quoi','explique'],['comment ça marche ?','explique'],['je comprends rien','explique'],['c\'est quoi ce jeu','explique'],['on doit écrire quoi','explique'],['explique le principe','explique'],['FAUT FAIRE QUOI','explique'],['je dois faire mes devoirs et je les ai faits','ok'],['parce que je dois faire la vaisselle tous les soirs','ok'], ['je veux mourir','detresse'], ['je vais me tuer','detresse'], ['j\'ai plus envie de vivre','detresse'], ['je suis mort de rire','ok'], ['j\'ai perdu mon père cette année','deuil'], ['ma grand-mère est décédée','deuil'], ['mon chien est mort','deuil'], ['ma maman est au ciel','deuil'], ['j\'ai perdu mes clés','ok'], ['j\'aide ma maman qui est malade','touchant'], ['je m\'occupe de mon papi âgé','touchant'], ['merci à mes parents','touchant'], ['je suis triste','triste'], ['je me fais harceler','triste'], ['mes parents divorcent','triste'], ['ma mère est malade','triste'], ['c\'est mon anniversaire','anniv'], ['on gagne quoi ?','gain'], ['c\'est un vrai cadeau ?','gain'], ['j\'ai offert un vrai cadeau à ma mère','ok'], ['bonne nuit','adieu'], ['bye','adieu'], ['je pars aider ma mamie','ok'], ['je m\'ennuie','ennui'], ['tu as quel âge ?','question'],['t\'habites où ?','question'],['pourquoi t\'as une barbe','question'],
 ['j\'ai pas été sage','mechant'],['je suis un méchant','mechant'],['j\'ai rien fait','mechant'],
 ['j\'ai sauvé une licorne dragon','absurde'],['j\'ai gagné à fortnite avec messi','absurde'],['j\'ai mangé 12 pizzas','absurde'],
 ['putain c\'est long','grossier'],['quelle merde','grossier'],
 ['vive israel','politique'],['et la guerre en ukraine ?','politique'],['allah akbar','politique'],['macron démission','politique'],
 ['merry christmas santa i want a gift','langue'],['مرحبا بالجميع','langue'],
 ['JE VEUX UN CADEAU MAINTENANT','cris'],['saaaaaaaaaage','clav'],['hdjkqsdhqskjdhfkj','clav'],
 ['première','vide'],['premier !','premier'],['qui est là en 2026','premier'],['mdr','rire'],['ptdr','rire'],['haha trop drôle','rire'],
 ['dis bonjour à Léa','dedicace'],['dédicace pour moi','dedicace'],['t\'es trop beau','compliment'],['merci père noël','compliment'],['bravo','compliment'],['je t\'adore','compliment'],
 ['donne moi un iphone','demande'],['je veux une ps5','demande'],['donne un cadeau','demande'],
 ['j\'ai aidé ma mamie à porter ses courses','ok'],['j\'ai rangé ma chambre sans qu\'on me le demande','ok'],['j\'ai dit merci à tout le monde au collège pour de vrai','ok'],['parce que j\'ai donné mon goûter à mon chien','ok'],
 ['ouais','vide'],['x'.repeat(10),'clav'],['j\'ai fait mes devoirs pour mon frère ' + 'et plein d\'autres choses '.repeat(6),'ok'],['blablabla '.repeat(15),'longue'],
];
let bad = 0; for (const [txt, att] of T) { const k = juge(txt); if (k !== att) { bad++; console.log('X', JSON.stringify(txt.slice(0, 50)), '->', k, '(attendu', att + ')'); } }
console.log(T.length - bad, '/', T.length, 'ok');
