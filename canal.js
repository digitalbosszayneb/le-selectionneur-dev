// LE SÉLECTIONNEUR — canal privé entre l'iPhone (le jeu) et la tablette (la régie à distance).
// Gratuit, sans compte, sans serveur à toi : les deux appareils se retrouvent sur un courtier public MQTT (WebSocket sécurisé),
// mais TOUT ce qui passe est chiffré (AES-GCM 256 bits) avec un code secret que seuls tes deux appareils connaissent.
// Le courtier ne voit que du texte illisible ; sans le code, personne ne peut ni lire, ni envoyer une commande valable.
// Rien n'est stocké ailleurs que dans le navigateur de chaque appareil. Les clés de connexion (Euler Stream…) ne passent JAMAIS par ce canal.
(function () {
  'use strict';
  const COURTIERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  // Pour les essais : un courtier de test peut être imposé (localStorage 'selection.courtiers', liste JSON). Sinon, les courtiers publics gratuits ci-dessus.
  try { const p = JSON.parse(localStorage.getItem('selection.courtiers') || 'null'); if (Array.isArray(p) && p.length) COURTIERS.splice(0, COURTIERS.length, ...p.map(String)); } catch (e) { /* rien */ }
  const SEL = 'le-selectionneur-regie-v1';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const hex = u => Array.from(u, b => b.toString(16).padStart(2, '0')).join('');
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

  // ---- code secret : 26 caractères (130 bits), écrit par groupes de 4 pour être recopié sans erreur ----
  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0, 1
  function nouveauCode() { const u = new Uint8Array(26); crypto.getRandomValues(u); return Array.from(u, b => ALPHA[b % ALPHA.length]).join(''); }
  const propreCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[ILO01]/g, '');
  const joliCode = c => propreCode(c).replace(/(.{4})(?=.)/g, '$1-');

  async function deriver(code) {
    const base = await crypto.subtle.importKey('raw', enc.encode(propreCode(code)), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SEL), iterations: 120000, hash: 'SHA-256' }, base, 384));
    const cle = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { cle, sujet: 'le-selectionneur/' + hex(bits.slice(32, 48)) };
  }
  async function chiffrer(cle, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, enc.encode(JSON.stringify(obj))));
    const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64(o);
  }
  async function dechiffrer(cle, txt) {
    const u = unb64(txt), iv = u.slice(0, 12), ct = u.slice(12);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cle, ct)));
  }

  // ---- un petit client MQTT 3.1.1 (connexion, abonnement, publication, ping) ----
  const lgTexte = s => { const b = enc.encode(s); const o = new Uint8Array(2 + b.length); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; };
  const concat = l => { const n = l.reduce((s, x) => s + x.length, 0), o = new Uint8Array(n); let p = 0; l.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const lgRestante = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return Uint8Array.from(o); };
  const paquet = (octet, corps) => concat([Uint8Array.from([octet]), lgRestante(corps.length), corps]);

  function ouvrir(code, opt) {
    const C = { etat: 'connexion', courtier: '', dernierPaquet: 0, ferme: false, envoyes: 0, recus: 0, erreur: '' };
    let ws = null, cleSujet = null, ping = 0, garde = 0, essai = 0, tampon = new Uint8Array(0), delai = 0, idPaquet = 1, vus = new Map();
    const MON = opt.role === 'jeu' ? 's' : 'c', LUI = opt.role === 'jeu' ? 'c' : 's';  // le jeu écoute les commandes (c) et publie l'état (s)
    const etat = (e, err) => { C.etat = e; if (err !== undefined) C.erreur = err; if (opt.surEtat) try { opt.surEtat(C); } catch (x) { /* rien */ } };
    const envoyerBrut = u => { try { if (ws && ws.readyState === 1) ws.send(u); } catch (e) { /* rien */ } };
    function lire() {
      while (tampon.length >= 2) {
        let mult = 1, val = 0, i = 1, b;
        do { if (i >= tampon.length) return; b = tampon[i++]; val += (b & 127) * mult; mult *= 128; } while (b & 128 && i < 5);
        if (tampon.length < i + val) return;
        const type = tampon[0] >> 4, corps = tampon.slice(i, i + val), flags = tampon[0] & 15;
        tampon = tampon.slice(i + val); C.dernierPaquet = Date.now();
        if (type === 2) { if (corps[1] === 0) { etat('connecté', ''); abonner(); } else etat('refusé par le courtier', 'code ' + corps[1]); }
        else if (type === 3) { // PUBLISH
          const lt = (corps[0] << 8) | corps[1], sujet = dec.decode(corps.slice(2, 2 + lt)); let p = 2 + lt; if ((flags >> 1) & 3) p += 2;
          recu(sujet, dec.decode(corps.slice(p)));
        }
      }
    }
    async function recu(sujet, texte) {
      if (!cleSujet || sujet !== cleSujet.sujet + '/' + LUI) return;
      try {
        const m = await dechiffrer(cleSujet.cle, texte);
        if (!m || Math.abs(Date.now() - m.t) > 300000 || vus.has(m.i)) return; // trop vieux ou déjà vu : on jette (anti-rejeu)
        vus.set(m.i, Date.now()); if (vus.size > 400) vus.delete(vus.keys().next().value);
        C.recus++; if (opt.surMessage) opt.surMessage(m.k, m.d, m);
      } catch (e) { /* illisible : pas notre code, ignoré */ }
    }
    function abonner() {
      envoyerBrut(paquet(0x82, concat([Uint8Array.from([idPaquet >> 8, idPaquet & 255]), lgTexte(cleSujet.sujet + '/' + LUI), Uint8Array.from([0])]))); idPaquet = (idPaquet % 60000) + 1;
      if (opt.surConnecte) try { opt.surConnecte(C); } catch (e) { /* rien */ }
    }
    function connecter() {
      if (C.ferme) return;
      const url = (opt.courtiers || COURTIERS)[essai % (opt.courtiers || COURTIERS).length]; essai++;
      C.courtier = url.replace(/^wss?:\/\//, '').replace(/[:/].*$/, ''); etat('connexion');
      let moi;
      try { moi = ws = new WebSocket(url, 'mqtt'); } catch (e) { etat('erreur', String(e.message || e)); return replanifier(); }
      moi.binaryType = 'arraybuffer'; tampon = new Uint8Array(0);
      const delaiOuverture = setTimeout(() => { if (moi.readyState !== 1 || C.etat !== 'connecté') { try { moi.close(); } catch (e) { /* rien */ } } }, 9000);
      moi.onopen = () => {
        const id = 'sel-' + opt.role + '-' + Math.random().toString(36).slice(2, 10);
        envoyerBrut(paquet(0x10, concat([lgTexte('MQTT'), Uint8Array.from([4, 2, 0, 30]), lgTexte(id)])));
        clearInterval(ping); ping = setInterval(() => { envoyerBrut(Uint8Array.from([0xC0, 0])); if (C.dernierPaquet && Date.now() - C.dernierPaquet > 70000) { try { moi.close(); } catch (e) { /* rien */ } } }, 25000);
      };
      moi.onmessage = ev => { if (moi !== ws) return; const u = new Uint8Array(ev.data); tampon = concat([tampon, u]); lire(); };
      moi.onerror = () => { };
      moi.onclose = () => { clearTimeout(delaiOuverture); if (moi !== ws) return; clearInterval(ping); etat(C.ferme ? 'fermé' : 'coupé', C.erreur); if (!C.ferme) replanifier(); };
    }
    function replanifier() { clearTimeout(garde); delai = Math.min(20000, 1500 + (essai % 6) * 2500); garde = setTimeout(connecter, delai); }
    C.envoyer = async (kind, data, o) => {
      if (!cleSujet || C.etat !== 'connecté') return false;
      const m = { t: Date.now(), i: Math.random().toString(36).slice(2) + Date.now().toString(36), k: kind, d: data };
      const txt = await chiffrer(cleSujet.cle, m), sujet = cleSujet.sujet + '/' + MON, ret = o && o.garder ? 0x31 : 0x30;
      envoyerBrut(paquet(ret, concat([lgTexte(sujet), enc.encode(txt)]))); C.envoyes++; return true;
    };
    C.fermer = () => { C.ferme = true; clearInterval(ping); clearTimeout(garde); try { ws && ws.close(); } catch (e) { /* rien */ } };
    deriver(code).then(k => { cleSujet = k; connecter(); }).catch(e => etat('erreur', 'chiffrement indisponible : ' + (e.message || e)));
    return C;
  }
  // Essai rapide : chaque courtier répond-il ? (utile sur la vraie tablette / le vrai iPhone pour savoir tout de suite si le réseau laisse passer)
  function tester(rapport) {
    return Promise.all(COURTIERS.map(url => new Promise(res => {
      const t0 = Date.now(), nom = url.replace(/^wss?:\/\//, '').replace(/[:/].*$/, ''); let fini = false, w = null;
      const fin = (ok, msg) => { if (fini) return; fini = true; try { w && w.close(); } catch (e) { /* rien */ } const r = { nom, ok, ms: Date.now() - t0, msg }; if (rapport) rapport(r); res(r); };
      const garde = setTimeout(() => fin(false, 'pas de réponse en 8 s'), 8000);
      try { w = new WebSocket(url, 'mqtt'); } catch (e) { clearTimeout(garde); return fin(false, 'adresse refusée'); }
      w.binaryType = 'arraybuffer';
      w.onopen = () => { try { w.send(paquet(0x10, concat([lgTexte('MQTT'), Uint8Array.from([4, 2, 0, 10]), lgTexte('sel-test-' + Math.random().toString(36).slice(2, 8))]))); } catch (e) { /* rien */ } };
      w.onmessage = ev => { const u = new Uint8Array(ev.data); clearTimeout(garde); fin(u[0] >> 4 === 2, u[0] >> 4 === 2 ? 'répond' : 'réponse inattendue'); };
      w.onerror = () => { clearTimeout(garde); fin(false, 'connexion impossible (réseau, VPN ou bloqueur de publicités ?)'); };
      w.onclose = () => { clearTimeout(garde); fin(false, 'fermé tout de suite'); };
    })));
  }
  window.CANAL = { tester, ouvrir, nouveauCode, joliCode, propreCode, COURTIERS, _t: { deriver, chiffrer, dechiffrer } };
})();
