// Un seul micro pour Nina et Dédé. La préparation audio peut rester en cache,
// mais une tâche interrompue n'a plus le droit de jouer, même si elle termine tard.
(function (racine) {
  'use strict';
  const niveau = Object.freeze({ accueil: 0, ambiance: 1, annonce: 2, merci: 3, appel: 3, verdict: 4, resultat: 4 });
  function creer({etat = () => {}, incident = () => {}, capacite = 12} = {}) {
    const attente = [];
    let enCours = null, ferme = false, prochain = 0, suspendu = false;
    const bilan = { terminees: 0, interrompues: 0, expirees: 0, delais: 0, refusees: 0 };
    function finir(t, ok, raison) {
      if (t.fini) return;
      t.fini = true;
      clearTimeout(t.timer); clearTimeout(t.coupeDoux);
      bilan[raison]++;
      if (raison !== 'terminees') t.ctrl.abort();
      if (enCours === t) {
        enCours = null;
        etat(false);
      } else {
        const i = attente.indexOf(t);
        if (i !== -1) attente.splice(i,1);
      }
      t.resoudre(!!ok);
      // Laisser les finally de l'ancien lecteur nettoyer leurs sous-titres.
      queueMicrotask(suivant);
    }
    function suivant() {
      if (enCours || ferme || suspendu) return;
      while (attente.length) {
        const t = attente.shift();
        if (Date.now() >= t.echeance) { finir(t,false,'expirees'); continue; }
        enCours = t;
        etat(true);
        clearTimeout(t.timer);
        t.timer = setTimeout(() => {
          finir(t,false,'delais');
          incident();
        }, t.max);
        Promise.resolve().then(() => !t.fini && t.lire(t.ctrl.signal, t)).then(
          ok => finir(t,ok,'terminees'),
          () => { if (!t.fini) { incident(); finir(t,false,'interrompues'); } }
        );
        break;
      }
    }
    // Quand un joueur arrive, Nina (ou Dédé) ne doit pas être coupée au milieu d'un mot : une phrase DÉJÀ audible va jusqu'au bout
    // (on ne dit pas la suivante, et au plus 9 s de grâce) ; ce qui n'a pas encore commencé à parler est retiré tout de suite.
    const DOUX = new Set(['accueil','ambiance','annonce']), GRACE_DOUX = 9000;
    function couperSous(seuil, epargner = false) {
      // Ne pas réveiller une autre annonce pendant la purge.
      suspendu = true;
      for (const t of attente.slice()) if (t.priorite < seuil) finir(t,false,'interrompues');
      const t = enCours;
      if (t && t.priorite < seuil) {
        if (epargner && t.parle && DOUX.has(t.type)) {
          t.doux = true;
          if (!t.coupeDoux) t.coupeDoux = setTimeout(() => finir(t,false,'interrompues'), GRACE_DOUX);
        } else finir(t,false,'interrompues');
      }
      suspendu = false;
    }
    function confier(type, lire, {validite=5000, max=18000}={}) {
      const priorite = niveau[type];
      if (ferme || !Number.isInteger(priorite) || validite <= 0 ||
          (type === 'accueil' && (enCours || attente.length))) {
        bilan.refusees++; return Promise.resolve(false);
      }
      return new Promise(resoudre => {
        const t = { type, priorite, lire, max, resoudre, ctrl:new AbortController(),
          rang:prochain++, echeance:Date.now()+validite };
        t.timer = setTimeout(()=>finir(t,false,'expirees'), validite);
        attente.push(t);
        attente.sort((a,b)=>b.priorite-a.priorite || a.rang-b.rang);
        if (attente.length > capacite) finir(attente.pop(),false,'refusees');
        if (t.fini) return;
        if (priorite >= niveau.appel) couperSous(priorite);
        queueMicrotask(suivant);
      });
    }
    return {
      confier,
      prioriteJoueur: () => couperSous(niveau.appel, true),
      changerManche: () => couperSous(Infinity),
      annulerAccueil: () => couperSous(niveau.ambiance),
      fermer() { ferme=true; couperSous(Infinity); },
      etat: () => ({...bilan, actif:enCours?.type || null, attente:attente.length})
    };
  }
  racine.Interventions = {creer,niveau};
})(globalThis);
