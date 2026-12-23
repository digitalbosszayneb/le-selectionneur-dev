// Aperçu privé d'UNE scène : un faux candidat avance, sa fiche apparaît, Dédé parle, le verdict s'affiche.
// Ce fichier ne change rien au jeu : il ne s'active qu'avec ?apercu (ou window.APERCU) et utilise le vrai moteur
// (SELECTION.recevoir). Il n'invente aucun spectateur dans un vrai live : les faux candidats n'existent qu'ici.
(function () {
  'use strict';
  if (!(window.APERCU || /[?&]apercu\b/.test(location.search))) return;
  const CANDIDATS = [
    { id: 'karim_dz10', nom: 'Karim', com: 'Maroc, je dribble comme Messi' },
    { id: 'lina.bxl', nom: 'Lina', com: '🇧🇪 je ramène les frites, j’ai trop faim' },
    { id: 'mamadou_sn', nom: 'Mamadou', com: 'Sénégal, je cours plus vite que mon ombre' },
    { id: 'ines_fr', nom: 'Inès', com: 'France, ma maman dit que je suis la meilleure' },
    { id: 'yanis_tn', nom: 'Yanis', com: 'Tunisie, je danse et je chante toute la journée' },
    { id: 'sarah_br', nom: 'Sarah', com: 'Brésil, je suis gardienne de but' }
  ];
  let rang = 0, demarre = false, compteur = 0;
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('apercu');
  const css = document.createElement('style');
  css.textContent = `
    html.apercu #reglages, html.apercu #arret-jeu, html.apercu #bandeau { display:none !important }
    #ap-barre{position:fixed;left:0;right:0;top:0;z-index:99998;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;
      background:#050b1a;color:#cfe4ff;font:700 13px/1.2 -apple-system,Arial,sans-serif}
    #ap-barre b{flex:1;min-width:0}
    #ap-barre button{border:0;border-radius:12px;padding:12px 12px;font:900 14px/1 -apple-system,Arial,sans-serif;color:#fff;touch-action:manipulation}
    #ap-barre button:disabled{opacity:.4}
    #ap-oui{background:#15803d}#ap-non{background:#b91c1c}
    #ap-depart{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;text-align:center;
      background:linear-gradient(180deg,#0b1d3a,#050b1a);color:#fff;font:600 17px/1.4 -apple-system,Arial,sans-serif}
    #ap-depart h2{margin:0;font:900 28px/1.1 -apple-system,Arial,sans-serif}
    #ap-depart button{border:0;border-radius:18px;padding:20px 34px;font:900 22px/1 -apple-system,Arial,sans-serif;background:#22c55e;color:#04210f;touch-action:manipulation}
    #ap-depart small{color:#9ab6dc;max-width:320px}`;
  document.head.appendChild(css);

  // Seul le vrai moteur compte les points : on coupe uniquement les animations d'ambiance pour que la scène reste nette.
  function calmer() { try { if (window.INTERDITS) window.INTERDITS.has = () => true; } catch (e) { /* rien */ } }

  function occupe() {
    const c = $('d2-card'), st = $('d2-stamp');
    return !!(c && c.classList.contains('etat-examen')) || !!(st && st.classList.contains('on')) || (window.SELECTION && SELECTION.file && SELECTION.file.length > 0);
  }
  function jouer(admis) {
    if (!demarre || occupe()) return false;
    const c = CANDIDATS[rang++ % CANDIDATS.length];
    compteur++;
    SELECTION.recevoir('chat', { uniqueId: c.id, nickname: c.nom, comment: c.com, msgId: 'apercu_' + compteur + '_' + Date.now() }, { forcerAdmis: admis });
    maj();
    return true;
  }
  function maj() {
    const o = $('ap-oui'), n = $('ap-non'); if (!o) return;
    const b = !demarre || occupe(); o.disabled = b; n.disabled = b;
  }

  function barre() {
    const d = document.createElement('div'); d.id = 'ap-barre';
    d.innerHTML = '<b>Aperçu privé · 1 scène</b><button id="ap-oui" type="button" disabled>▶ Sélectionné</button><button id="ap-non" type="button" disabled>▶ Recalé</button>';
    document.body.appendChild(d);
    $('ap-oui').addEventListener('click', () => jouer(true));
    $('ap-non').addEventListener('click', () => jouer(false));
    setInterval(maj, 300);
  }
  function depart() {
    const d = document.createElement('div'); d.id = 'ap-depart';
    d.innerHTML = '<h2>LE SÉLECTIONNEUR<br>aperçu d’une scène</h2><div>Un faux candidat avance, sa fiche apparaît, Dédé te répond et le verdict s’affiche.</div>' +
      '<button id="ap-go" type="button">▶ Lancer la scène</button><small>Mets le volume et la sonnerie de l’iPhone (interrupteur sur le côté). Rien n’est envoyé, rien n’est publié.</small>';
    document.body.appendChild(d);
    $('ap-go').addEventListener('click', () => {
      d.remove(); calmer();
      const g = $('demarrer'); if (g) g.click();
      barre(); demarre = true;
      setTimeout(() => jouer(true), 2200);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', depart); else depart();
})();
