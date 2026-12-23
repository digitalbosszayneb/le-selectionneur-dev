// LE SÉLECTIONNEUR — la compétition lisible : classement permanent et animé sur l'écran géant, couronne du leader, « +1 / +10 » exacts,
// écart entre les pays, dépassements, remontadas, chronomètre, coupe du jour, règles très courtes, compte à rebours final.
// Ce module ne calcule AUCUN point : il lit le moteur du jeu (SELECTION.manche()) et affiche exactement ce que le moteur compte.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2 || !V2.jh) return;
  const { mk, jh } = V2, sc = V2.sc, X = () => window.SELECTION, ctx = () => X() && X().ctx;
  const sleep = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.random() * a.length | 0];
  const nom = c => (ctx() && ctx().nomPays && ctx().nomPays(c)) || c;
  const ROW = 42, NB = 5;
  const T = V2.tableau = { rangs: [], retard: {}, derBanniere: 0, derNina: 0, derDede: 0, matchN: -1, phase: 0 };

  // Une seule consigne simple : ton pays + pourquoi Dédé te choisit (sans pays, on joue pour « Le Monde »).
  const how=mk('div','',sc); how.id='v2how';
  how.innerHTML='<div>Ton pays + pourquoi Dédé te choisit</div><div id="how-x2">SÉLECTION</div>';
  const suite=how.lastElementChild, invite=how.firstElementChild;
  const exemple=document.querySelector('#jt .tt');
  function consigne(m) {
    const rush=m.rush && m.phase!=='podium';
    const texte = window.VOTE_EN_COURS ? 'VOTE ! Écris OUI ou NON' : m.phase==='podium' ? 'Prochain match bientôt' : m.phase==='dernier' ? 'Dédé rend son verdict' : 'Ton pays + pourquoi Dédé te choisit';
    if(invite.textContent!==texte)invite.textContent=texte;
    suite.hidden=m.phase==='podium'||m.phase==='dernier'||!!window.VOTE_EN_COURS;
    const gain=rush?'×2':'GRATUITE';
    if(suite.textContent!==gain)suite.textContent=gain;
    suite.classList.toggle('on',rush);
    const message=rush?'30 dernières secondes · points ×2':'Même règle pour tous les pays';
    if(exemple && (m.phase==='attente'||Date.now()>=Number(exemple.dataset.jusque||0))){
      exemple.classList.remove('point-recu');
      if(exemple.dataset.texte===message && !exemple.dataset.receipt)return;
      delete exemple.dataset.receipt;
      exemple.dataset.texte=message;
      exemple.innerHTML='<b>'+message+'</b><span>Écris ton pays et ta raison, et tu passes devant Dédé !</span>';
    }
  }
  V2.pointPays=(pseudo,code,points)=>{
    const l=String(pseudo).slice(0,16)+' · +'+points+' '+nom(code);
    V2.recu(pseudo,'+'+points+' · '+nom(code));
    if(exemple && !X().interventions().enSelection){
      exemple.dataset.receipt=l; exemple.dataset.jusque=Date.now()+4000;
      exemple.classList.add('point-recu');
      exemple.innerHTML='<b></b><span>En file pour passer devant Dédé</span>';
      exemple.querySelector('b').textContent=l;
    }
  };
  const recu=mk('div','',jh); recu.id='recu-match';
  let recuT;
  V2.recu=(nom,texte)=>{
    if(texte==='fiche reçue')return;
    recu.textContent=String(nom).slice(0,18)+' · '+texte;
    recu.className='on';
    clearTimeout(recuT); recuT=setTimeout(()=>{recu.className='';},1600);
  };
  V2.verdict=(e,ok,prime)=>{
    const page=document.getElementById('page');
    page.dataset.verdict=ok?'oui':'non';
    page.querySelector('#p-nom').textContent=e.nom;
    page.querySelector('#p-raison').textContent=ok ? '+'+prime+' pts pour '+nom(e.pays) : e.pays ? 'Tu gardes tes points' : 'Écris ton pays ou ton drapeau';
  };

  // ---- le tableau secondaire (compact, dans l'écran du haut) ----
  const jb = mk('div', '', jh); jb.id = 'jb';
  jb.innerHTML = '<div id="jb-h"><span id="jb-t">MATCH 1</span><span id="jb-m">Classement secondaire</span><span id="jb-c">5:00</span></div><div id="jb-rows"></div>';
  const rowsEl = jb.querySelector('#jb-rows'), elT = jb.querySelector('#jb-t'), elM = jb.querySelector('#jb-m'), elC = jb.querySelector('#jb-c');
  const jcoupe = mk('div', '', jh); jcoupe.id = 'jcoupe';
  const jr = mk('div', '', jh); jr.id = 'jr';
  const jc10 = mk('div', '', V2.root); jc10.id = 'jc10';
  const vide = mk('div', '', rowsEl); vide.className = 'jvide'; vide.textContent = 'Ton pays + pourquoi Dédé te choisit';
  const ROWS = new Map();

  function creerLigne(code) {
    const el = mk('div', 'jrow', rowsEl);
    el.innerHTML = `<i class="rk"></i><span class="cr">👑</span><img class="fl" src="drapeaux/${code}.svg" alt=""><span class="nm"></span><span class="bar"><b></b></span><span class="pt">0</span><span class="gp"></span>`;
    el.style.top = (NB * ROW) + 'px'; el.style.opacity = 0;
    const o = { el, rk: el.querySelector('.rk'), nm: el.querySelector('.nm'), bar: el.querySelector('.bar b'), pt: el.querySelector('.pt'), gp: el.querySelector('.gp'), pts: -1, dernierFp: 0 };
    o.nm.textContent = nom(code); ROWS.set(code, o); return o;
  }
  function liste() {
    const m = X() && X().manche && X().manche(); if (!m) return [];
    return Object.entries(m.scores || {}).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]);
  }
  let rafR = 0;
  const demander = () => { if (!rafR) rafR = requestAnimationFrame(() => { rafR = 0; rendu(); }); };
  function rendu() {
    const m = X() && X().manche && X().manche(); if (!m) return;
    if (m.n !== T.matchN) { T.matchN = m.n; T.retard = {}; T.rangs = []; T.derBanniere = Date.now() + 2500; ROWS.forEach(o => o.el.remove()); ROWS.clear(); }
    const L = liste(), top = L.slice(0, NB), chef = top.length ? top[0][1] : 0;
    vide.style.display = top.length ? 'none' : '';
    top.forEach(([code, p], i) => {
      const o = ROWS.get(code) || creerLigne(code);
      o.el.style.top = (i * ROW) + 'px'; o.el.style.opacity = 1; o.el.style.zIndex = NB - i + 1;
      o.el.classList.toggle('tete', i === 0);
      o.rk.textContent = i + 1;
      if (o.pts !== p) { o.pt.textContent = p; o.pt.classList.remove('pop'); void o.pt.offsetWidth; o.pt.classList.add('pop'); o.pts = p; }
      o.bar.style.width = Math.max(5, Math.round(p / Math.max(chef, 1) * 100)) + '%';
      const nx = top[1];
      const eg = i === 0 ? (nx && nx[1] === p) : p === chef;
      o.gp.textContent = eg ? '= égalité' : i === 0 ? (nx ? '+' + (p - nx[1]) + ' d\'avance' : '') : '−' + (chef - p);
      o.gp.className = 'gp ' + (eg ? 'eg' : i === 0 ? 'av' : 're');
    });
    ROWS.forEach((o, code) => { if (!top.some(t => t[0] === code)) { o.el.style.opacity = 0; o.el.style.top = (NB * ROW) + 'px'; setTimeout(() => { if (!top.some(t => t[0] === code) && o.el.style.opacity === '0') { o.el.remove(); ROWS.delete(code); } }, 700); } });
    // retard maximal de chaque pays (pour repérer les remontadas)
    L.forEach(([code, p]) => { const d = chef - p; if (d > (T.retard[code] || 0)) T.retard[code] = d; });
    suivre(top.map(t => t[0]), top, chef);
  }

  // ---- dépassements, nouveau leader, remontada ----
  function suivre(codes, top, chef) {
    const av = T.rangs; T.rangs = codes;
    if (!av.length || chef < 3 || X().interventions().enSelection) return;
    let evt = null;
    // le leader a-t-il changé ?
    if (codes[0] && av[0] && codes[0] !== av[0]) evt = { type: 'lead', code: codes[0], battu: av[0] };
    else {
      for (let i = 1; i < codes.length && !evt; i++) {
        const j = av.indexOf(codes[i]);
        if ((j === -1 && av.length >= NB) || j > i) { const battu = av[i]; if (battu && codes.indexOf(battu) > i) evt = { type: 'dep', code: codes[i], battu, rang: i + 1 }; }
      }
    }
    if (!evt) return;
    const o = ROWS.get(evt.code); if (o) { o.el.classList.add('monte'); setTimeout(() => o.el.classList.remove('monte'), 1800); }
    const ob = ROWS.get(evt.battu); if (ob) { ob.el.classList.add('baisse'); setTimeout(() => ob.el.classList.remove('baisse'), 1800); }
    const n = Date.now(); if (n - T.derBanniere < 2600) return; T.derBanniere = n;
    const retard = T.retard[evt.code] || 0;
    if (evt.type === 'lead' && retard >= 8) banniere('remo', evt.code, 'REMONTADA !', `${nom(evt.code)} revient de ${retard} points et passe en tête !`, 'remontada', retard);
    else if (evt.type === 'lead') banniere('lead', evt.code, 'NOUVEAU LEADER', `${nom(evt.code)} passe devant ${nom(evt.battu)} !`, 'lead', retard);
    else banniere('dep', evt.code, `${nom(evt.code)} dépasse ${nom(evt.battu)}`, `Il est ${evt.rang}${evt.rang === 1 ? 'er' : 'e'} !`, 'dep', retard);
  }
  let tBan = 0;
  function banniere(cls, code, titre, sous, genre, retard) {
    jr.className = 'on ' + cls; jr.innerHTML = `<img src="drapeaux/${code}.svg" alt=""><div><b></b><small></small></div>`;
    jr.querySelector('b').textContent = titre; jr.querySelector('small').textContent = sous;
    clearTimeout(tBan); tBan = setTimeout(() => { jr.className = ''; }, genre === 'dep' ? 2000 : 3200);
    const snd = V2.snd || (() => { });
    if (genre === 'dep') { snd('whoosh'); V2.public && V2.public('joie', 900, true); }
    else { snd('ding'); snd('cri'); V2.public && V2.public('joie', 2600, true); V2.secousse && V2.secousse(.35); }
    reactions(genre, code, retard);
  }
  // Dédé (bulle écrite, quand il est libre) et Nina (sa voix de synthèse, via la file d'annonces du jeu) réagissent
  function reactions(genre, code, retard) {
    const n = Date.now(), p = nom(code);
    if (genre === 'dep') return;
    const S = V2.secrets, D = V2.dede;
    if (S && !V2.vie.occupe && !S.enCours && V2.dedeLibre !== false && D.st.mode === 'idle' && !D.st.talk && !(V2.nina && V2.nina.actif) && n - T.derDede > 20000) {
      T.derDede = n;
      const l = genre === 'remontada' ? ['Une remontada ! Mais personne n\'y croyait !', 'Il était mort ! Et il revient !'] : ['Retournement de situation !', 'Ça change au sommet !', 'Mais ça bascule, là !'];
      D.mode(genre === 'remontada' ? 'joy' : 'shock');
      const voix = ctx()?.avecVoix(l);
      if (voix?.length && !X().annonces.length) X().annonces.push({t:pick(voix), expr:'content', expire:n+7500});
      setTimeout(() => { if (['joy', 'shock'].includes(D.st.mode) && V2.dedeLibre !== false) D.mode('idle'); }, 1800);
    }
    const a = X() && X().annonces;
    if (a && n - T.derNina > 35000) {
      T.derNina = n;
      const t = genre === 'remontada' ? pick([`Remontada ! ${p} était à ${retard} points et passe en tête !`, `Incroyable ! ${p} revient de très loin et prend la tête !`]) : pick([`Retournement de situation ! ${p} passe en tête !`, `${p} prend la tête du match ! Ça change !`]);
      a.unshift({ microSeul: t, expire: n + 3500, score:JSON.stringify(liste().slice(0,2)) });
    }
  }

  // ---- les points gagnés, exactement (fournis par le moteur) ----
  const SRC = { selection: ' SÉLECTION', quiz: ' QUIZ', tir: ' TIR AU BUT', chat: '' };
  V2.points = function (code, pts, qui, source, rush) {
    // Une seule reconstruction par frame quand une vague de commentaires arrive.
    if(!T.scoreFrame) {
      T.scoreFrame=true;
      rendu();
      requestAnimationFrame(()=>{T.scoreFrame=false;});
    } else demander();
    const o = ROWS.get(code), n = Date.now();
    if(source==='selection' || source==='chat') return;
    const txt = '+' + pts + (SRC[source] || '') + (rush && source === 'chat' ? ' (×2)' : '');
    if (o) {
      if (pts < 5 && n - o.dernierFp < 220) return; o.dernierFp = n;
      const f = mk('span', 'fp' + (pts >= 5 ? ' gros' : ''), o.el); f.textContent = txt; setTimeout(() => f.remove(), 1500);
      if (pts >= 5) { o.el.classList.add('flash'); setTimeout(() => o.el.classList.remove('flash'), 900); }
    } else {
      const L = liste(), r = L.findIndex(x => x[0] === code) + 1; if (r <= 0 || n - (T.derHors || 0) < 400) return; T.derHors = n;
      const f = mk('div', 'fp6', jb); f.innerHTML = `<img src="drapeaux/${code}.svg" alt=""> ${nom(code)} ${txt} · ${r}e`; setTimeout(() => f.remove(), 1500);
    }
  };
  V2.suspense = { rang: () => demander() };

  // ---- chronomètre, temps additionnel, compte à rebours ----
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  V2.chrono = function (reste, m) {
    jb.dataset.phase=m.phase; jh.dataset.phase=m.phase; consigne(m);
    if (m.phase!=='jeu' && m.phase!=='prolongation') {
      const repere=m.phase+':'+m.duree+':'+m.id;
      if (T.repere===repere) return;
      T.repere=repere;
      const attente=m.phase==='attente';
      V2.finMatch();
      jb.classList.remove('urgent','rush');
      elT.textContent=attente?'MATCH GRATUIT':'MATCH '+m.n;
      elC.textContent=attente?mmss(Math.ceil(m.duree/1000)):'0:00';
      elM.textContent=attente?'':'Dernière action';

      vide.innerHTML=attente?'<strong>Ta raison, ton drapeau si tu veux !</strong><span>Dédé te juge en direct · <b>Sélectionné ou Recalé</b></span>':'Dernière action du match';
      return;
    }
    T.repere=null;
    const s = Math.max(0, Math.ceil(reste / 1000)), fin = X() && X().finLive && X().finLive();
    elC.textContent = mmss(s); elT.textContent = fin ? 'DERNIER MATCH' : 'MATCH ' + m.n;
    if (s > 10 && jc10.className) { jc10.className = ''; if (V2.vig) V2.vig.classList.remove('on'); } // le dernier chiffre du compte à rebours ne reste jamais collé à l'écran après un match
    vide.textContent='Ton pays + pourquoi Dédé te choisit !';
    const rush = !!m.rush;
    if(m.phase==='prolongation') elT.textContent='PROLONGATION';
    jb.classList.toggle('rush', rush); jb.classList.toggle('urgent', s <= 10);

    elM.textContent = rush ? '30 dernières secondes · ×2' : m.phase==='prolongation' ? 'Départage les pays !' : s <= 60 ? 'DERNIÈRE MINUTE !' : 'Premier à la fin = 🏆';
    const M = window.MUSIQUE;
    if (s > 61) { if (T.phase) { T.phase = 0; M && M.mode('calme'); } return; }
    if (s <= 60 && T.phase < 1) { T.phase = 1; M && M.mode('chaud'); V2.snd && V2.snd('ooh'); }
    if (rush && T.phase < 2) { T.phase = 2; V2.snd && V2.snd('klaxon'); V2.secousse && V2.secousse(.4); }
    if (s <= 10 && s >= 1) {
      if (T.phase < 3) { T.phase = 3; M && M.mode('tension'); nina10(); }
      jc10.textContent = s; jc10.className = 'on'; void jc10.offsetWidth; jc10.className = 'on bat';
      V2.snd && V2.snd(s % 2 ? 'coeur' : 'tic'); V2.vig && V2.vig.classList.toggle('on', s % 2 === 0);
      if (s <= 5) V2.secousse && V2.secousse(.12);
      V2.vie.equipe.forEach(a => { if (!a.dest) a.mode = s <= 5 ? 'peur' : 'regarde'; });
    } else { jc10.className = ''; if (V2.vig && s > 10) V2.vig.classList.remove('on'); }
  };
  function nina10() {
    const L = liste(), a = X() && X().annonces, n = Date.now(); if (!a || !L.length || n - T.derNina < 15000) return; T.derNina = n;
    const ecart = L[1] ? L[0][1] - L[1][1] : L[0][1];
    a.unshift({ score:JSON.stringify(L.slice(0,2)), microSeul: ecart===0 ? 'Dix secondes, égalité en tête ! Qui va passer devant ?' : ecart <= 4 && L[1] ? `Dix secondes ! ${nom(L[0][0])} devance ${nom(L[1][0])} de seulement ${ecart} point${ecart > 1 ? 's' : ''} ! Tout peut basculer !` : `Dix secondes ! ${nom(L[0][0])} est en tête, mais tout peut encore basculer !`, expire: n + 1100 });
  }
  V2.finMatch = () => { clearTimeout(tBan); jr.className=''; jc10.className = ''; if (V2.vig) V2.vig.classList.remove('on'); T.phase = 0; };

  // ---- la coupe du jour (victoires par pays) : à part du match ----
  function majCoupe() {
    const c = (X() && X().classementCoupe && X().classementCoupe()) || [];
    jcoupe.innerHTML = c.length ? '<b>🏆 COUPE DU JOUR</b><small>victoires</small>' + c.slice(0, 4).map(([code, n]) => `<span><img src="drapeaux/${code}.svg" alt="">${nom(code)} <i>${n}</i></span>`).join('')
      : '<b>🏆 COUPE DU JOUR</b><span class="v">Le n°1 de chaque match gagne un trophée</span>';
  }
  T.majCoupe = majCoupe; majCoupe(); setInterval(() => { majCoupe(); demander(); }, 4000);
  setInterval(demander, 1500);
  demander();
})();
