// Dédé 2.0 — Lot 6 : fidélisation, uniquement avec des DONNÉES RÉELLES enregistrées sur cet appareil (localStorage).
// Aucune récompense, aucune promesse : Nina reconnaît simplement les habitués et rappelle le classement de la semaine.
// Le mode démo (faux spectateurs) n'est JAMAIS enregistré ni mélangé aux vraies données.
(function () {
  'use strict';
  const X = () => (window.SELECTION && window.SELECTION.ctx) || null;
  const hasard = l => l[Math.floor(Math.random() * l.length)];
  const CLE_H = 'selection.habitues', CLE_S = 'selection.semaine';
  const auj = () => new Date().toLocaleDateString('fr-CA');
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const ecrire = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* stockage plein ou indisponible */ } };
  const ORD = ['', '', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième'];
  const vusCeLive = new Set();
  let dernierSalut = 0, saluts = 0, annonceSemaine = false;
  const debut = Date.now();

  // Un spectateur vient d'écrire : on note sa journée de visite, et on le reconnaît s'il est déjà venu d'autres jours
  function vu(v) {
    const x = X(); if (!x || x.demo || !v || vusCeLive.has(v.id)) return;
    vusCeLive.add(v.id);
    const H = lire(CLE_H, {}), d = auj(), e = H[v.id] || { n: v.nom, j: [] };
    const avant = e.j.filter(j => j !== d).length; // jours précédents
    if (!e.j.includes(d)) e.j.push(d);
    e.j = e.j.slice(-40); e.n = v.nom; e.t = Date.now(); H[v.id] = e;
    // on garde les 400 visiteurs les plus récents
    const ids = Object.keys(H); if (ids.length > 400) ids.sort((a, b) => H[a].t - H[b].t).slice(0, ids.length - 400).forEach(i => delete H[i]);
    ecrire(CLE_H, H);
    if (avant >= 1 && saluts < 4 && Date.now() - dernierSalut > 120000 && x.annonces.length < 3) {
      dernierSalut = Date.now(); saluts++;
      const nom = x.pseudoParle(v.nom, v.id), n = avant + 1;
      const t = n >= 6 ? hasard([`${nom} est un vrai habitué du stade : déjà ${n} jours de live ensemble !`, `Revoilà ${nom}, présent pour la ${n}ème fois. Dédé a fini par retenir son prénom.`])
        : hasard([`Revoilà ${nom} ! C'est sa ${ORD[n] || n + 'ème'} visite. Dédé, fais semblant de t'en souvenir.`, `${nom} est de retour pour la ${ORD[n] || n + 'ème'} fois. Les habitués, c'est eux qui font le stade.`]);
      x.annonces.push({ microSeul: t, expire: Date.now() + 60000 });
    }
  }

  // Classement de la semaine : somme des points par pays des jours enregistrés (lundi à dimanche)
  const lundi = (d) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t.toLocaleDateString('fr-CA'); };
  function archiverJour() {
    const x = X(); if (!x || x.demo) return;
    const J = lire('selection.jour', null); if (!J || !J.scores || J.date !== auj()) return;
    const S = lire(CLE_S, { semaine: lundi(auj()), jours: {} });
    if (S.semaine !== lundi(auj())) { S.semaine = lundi(auj()); S.jours = {}; }
    S.jours[J.date] = J.scores; ecrire(CLE_S, S);
  }
  function classementSemaine() {
    const S = lire(CLE_S, null); if (!S || S.semaine !== lundi(auj())) return [];
    const tot = {};
    for (const [jour, sc] of Object.entries(S.jours)) { if (lundi(jour) !== S.semaine) continue; for (const [c, p] of Object.entries(sc)) tot[c] = (tot[c] || 0) + (Number(p) || 0); }
    return Object.entries(tot).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]);
  }
  // Nina rappelle le classement une seule fois par live, quand il y a du monde et qu'au moins 2 jours sont enregistrés
  function annoncerSemaine(force) {
    const x = X(); if (!x) return false;
    const c = classementSemaine(); if (c.length < 1) return false;
    const [a, b] = [c[0], c[1]];
    const t = `Classement de la semaine : ${x.nomPays(a[0])} est en tête avec ${a[1]} points` + (b ? `, devant ${x.nomPays(b[0])} avec ${b[1]}.` : '.') + ' Tout peut encore changer.';
    x.annonces.push({ microSeul: t, expire: Date.now() + (force ? 120000 : 90000) });
    return true;
  }
  setInterval(() => {
    archiverJour();
    const x = X();
    if (x && !x.demo && !annonceSemaine && Date.now() - debut > 240000 && x.actifs() > 0 && !x.occupe() && x.annonces.length < 2) {
      const S = lire(CLE_S, null);
      if (S && Object.keys(S.jours || {}).length >= 2 && annoncerSemaine(false)) annonceSemaine = true;
    }
  }, 30000);
  Object.assign(window.SPECTACLE = window.SPECTACLE || {}, { vu, classementSemaine, annoncerSemaine: () => annoncerSemaine(true), habitues: () => lire(CLE_H, {}) });
})();
