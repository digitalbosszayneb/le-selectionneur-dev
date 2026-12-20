// LE SÉLECTIONNEUR — nouveau décor : fabrication des joueurs (pièces articulées) dans le navigateur.
// Chaque pièce est dessinée en SVG avec un éclairage (volumes, ombres, texture), puis transformée en image une seule fois.
// Ensuite on n'anime plus que des images (déplacements / rotations) : léger même sur un vieux téléphone.
(function () {
  'use strict';
  const vol = (id, std, sc, k) => `<filter id="${id}" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${std}" result="b"/><feDiffuseLighting in="b" surfaceScale="${sc}" diffuseConstant="${k || 1.3}" lighting-color="#fff" result="d"><feDistantLight azimuth="232" elevation="54"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="m"/><feSpecularLighting in="b" surfaceScale="${sc}" specularConstant=".5" specularExponent="24" lighting-color="#fff" result="s"><feDistantLight azimuth="232" elevation="58"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="m" in2="SourceAlpha" operator="in" result="m2"/><feBlend in="s2" in2="m2" mode="screen"/></filter>`;
  const COMMON = vol('v1', 2.2, 2.5) + vol('v2', 6, 5) + vol('v3', 12, 8) +
    '<filter id="tex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.12" result="na"/><feComposite in="na" in2="SourceAlpha" operator="in" result="nm"/><feBlend in="SourceGraphic" in2="nm" mode="multiply"/></filter>' +
    '<filter id="b4"><feGaussianBlur stdDeviation="4"/></filter>';
  const lin = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const rad = (id, a, b, c, cx, cy, r) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;

  // ---- couleurs
  const hex2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (h, t, f) => { const a = hex2(h), b = hex2(t); return toHex(a.map((v, i) => v + (b[i] - v) * f)); };
  const PEAUX = ['#f1c7a3', '#d9a074', '#b97a4e', '#8d5a36', '#5e3b24', '#e8b58f'];
  const CHEVEUX = ['#1b1b1b', '#3b2416', '#7a4a21', '#c9a227', '#0e0a07', '#5a2e12'];
  const skin3 = h => [mix(h, '#ffffff', .32), h, mix(h, '#000000', .38)];

  // ---- maillot d'un pays : couleurs lues sur son drapeau
  const KITS = new Map();
  const DEF_KIT = { k1: '#2a56d4', k2: '#12307f', k3: '#f6f6f6' };
  function lireDrapeau(code) {
    if (KITS.has(code)) return KITS.get(code);
    const p = new Promise(res => {
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement('canvas'); c.width = 32; c.height = 24;
          const x = c.getContext('2d'); x.drawImage(im, 0, 0, 32, 24);
          const d = x.getImageData(0, 0, 32, 24).data, bins = new Map();
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 200) continue;
            const r = d[i] >> 5, g = d[i + 1] >> 5, b = d[i + 2] >> 5, k = r * 64 + g * 8 + b;
            const o = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 }; o.n++; o.r += d[i]; o.g += d[i + 1]; o.b += d[i + 2]; bins.set(k, o);
          }
          const cols = [...bins.values()].map(o => ({ n: o.n, c: [o.r / o.n, o.g / o.n, o.b / o.n] })).sort((a, b) => b.n - a.n);
          const sat = c => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
          const lum = c => (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
          const vif = cols.filter(o => sat(o.c) > .3 && lum(o.c) > .12 && lum(o.c) < .85);
          const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          const p1 = vif[0] || cols[0];
          const p2 = vif.find(o => dist(o.c, p1.c) > 90) || cols.find(o => dist(o.c, p1.c) > 90);
          const k1 = toHex(p1.c);
          res({ k1, k2: mix(k1, '#000000', .45), k3: p2 ? toHex(p2.c) : '#f6f6f6' });
        } catch (e) { res(DEF_KIT); }
      };
      im.onerror = () => res(DEF_KIT);
      im.src = 'drapeaux/' + code + '.svg';
    });
    KITS.set(code, p);
    return p;
  }

  // ---- pièces d'un joueur (même dessin que la maquette, découpé en morceaux)
  const SVG = (w, h, vb, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}"><defs>${COMMON}${defs}</defs>${body}</svg>`;
  function hairSvg(st, c) {
    return ({
      0: `<path d="M37 34 C34 6 86 4 83 34 C78 22 70 17 60 17 C50 17 42 22 37 34Z" fill="${c}"/>`,
      1: `<g fill="${c}"><ellipse cx="60" cy="20" rx="29" ry="22"/><circle cx="36" cy="30" r="9"/><circle cx="84" cy="30" r="9"/><circle cx="44" cy="10" r="9"/><circle cx="76" cy="10" r="9"/><circle cx="60" cy="5" r="9"/></g>`,
      2: `<g fill="${c}"><circle cx="42" cy="22" r="10"/><circle cx="54" cy="12" r="11"/><circle cx="68" cy="12" r="11"/><circle cx="79" cy="22" r="10"/><circle cx="36" cy="33" r="7"/><circle cx="84" cy="33" r="7"/><ellipse cx="60" cy="22" rx="22" ry="12"/></g>`,
      3: `<path d="M38 34 C36 12 84 12 82 34 C78 26 70 22 60 22 C50 22 42 26 38 34Z" fill="${c}" opacity=".78"/>`,
      4: `<path d="M36 36 C30 10 62 -2 88 14 C86 22 82 28 82 36 C76 24 66 18 56 20 C46 22 40 28 36 36Z" fill="${c}"/><path d="M52 12 C62 6 76 8 84 16" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>`,
      5: `<path d="M37 30 C37 14 83 14 83 30 L83 22 C83 4 37 4 37 22Z" fill="${c}"/>`
    })[st];
  }
  const skinDefs = s => rad('ps', s[0], s[1], s[2], .4, .3, .85);
  const kitDefs = k => rad('pj', k.k1, k.k1, k.k2, .4, .25, .9);

  // Visage : 'n' neutre, 'j' joie (bouche ouverte), 't' triste
  function teteSvg(v, face) {
    const s = skin3(v.skin);
    const brows = face === 'j' ? 'M43 29 Q50 25 57 29 M63 29 Q70 25 77 29' : face === 't' ? 'M43 31 Q50 34 57 29 M63 29 Q70 34 77 31' : 'M43 33 Q50 30 57 33 M63 33 Q70 30 77 33';
    const ry = face === 'j' ? 5.6 : face === 't' ? 3.4 : 3.9;
    const mouth = face === 'j' ? `<path d="M50 50 C54 62 66 62 70 50 Z" fill="#40100c"/><path d="M52 50 H68 V53 H52Z" fill="#fff"/>`
      : face === 't' ? `<path d="M52 57 C57 52 63 52 68 57" stroke="#7a2e1e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
      : `<path d="M52 52 C57 56 63 56 68 51" stroke="#7a2e1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const beard = v.beard ? `<path d="M40 44 C42 66 54 72 60 72 C66 72 78 66 80 44 C74 56 66 58 60 58 C54 58 46 56 40 44Z" fill="${v.hc}" opacity=".82"/>` : '';
    const tear = face === 't' ? '<path d="M71 45 q-2 5 0 7 q3 -2 0 -7z" fill="#8fd3ff" opacity=".9"/>' : '';
    return SVG(68, 80, '26 0 68 80', skinDefs(s),
      `<g filter="url(#v1)"><rect x="52" y="60" width="16" height="18" rx="6" fill="url(#ps)"/></g><g filter="url(#v2)"><ellipse cx="38" cy="38" rx="5" ry="7.5" fill="url(#ps)"/><ellipse cx="82" cy="38" rx="5" ry="7.5" fill="url(#ps)"/></g>
<g filter="url(#v3)"><path d="M60 11 C78 11 83 26 83 40 C83 56 72 68 60 68 C48 68 37 56 37 40 C37 26 42 11 60 11Z" fill="url(#ps)"/></g>${beard}<g filter="url(#v1)">${hairSvg(v.hair, v.hc)}</g>
<ellipse cx="50" cy="40" rx="5.4" ry="${ry}" fill="#fff"/><ellipse cx="70" cy="40" rx="5.4" ry="${ry}" fill="#fff"/><circle cx="51" cy="40" r="2.9" fill="#2a1608"/><circle cx="71" cy="40" r="2.9" fill="#2a1608"/><circle cx="50" cy="39" r="1" fill="#fff"/><circle cx="70" cy="39" r="1" fill="#fff"/>
<path d="${brows}" stroke="${v.hc}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M58 44 C56 50 56 52 60 53 C64 52 64 50 62 44" stroke="#9a5a38" stroke-width="2" fill="none" opacity=".6"/>${mouth}${tear}`);
  }
  function torseSvg(v, k, num) {
    const sh = v.sh;
    return SVG(76, 126, '22 64 76 126', rad('pj', k.k1, k.k1, k.k2, .4, .25, .9) + lin('psh', sh, sh, mix(sh, '#000000', .28)),
      `<g filter="url(#v3)"><g filter="url(#tex)"><path d="M32 126 H88 L92 178 C84 186 66 186 60 178 C54 186 36 186 28 178Z" fill="url(#psh)"/></g></g><path d="M31 130 L27 176 M89 130 L93 176" stroke="${k.k1}" stroke-width="4"/>
<g filter="url(#v3)"><g filter="url(#tex)"><path d="M30 74 C42 68 78 68 90 74 L94 94 L88 130 C70 136 50 136 32 130 L26 94Z" fill="url(#pj)"/></g></g>
<path d="M44 70 L60 90 L76 70" stroke="${k.k3}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M33 92 L31 128 M87 92 L89 128" stroke="${k.k3}" stroke-width="3.2" opacity=".85"/>
<text x="60" y="118" text-anchor="middle" font-family="Arial Black,Helvetica,Arial,sans-serif" font-weight="900" font-size="25" fill="#000" opacity=".3" transform="translate(1.5 2)">${num}</text><text x="60" y="118" text-anchor="middle" font-family="Arial Black,Helvetica,Arial,sans-serif" font-weight="900" font-size="25" fill="#fff">${num}</text>`);
  }
  function brasSvg(v, k) {
    const s = skin3(v.skin);
    return SVG(36, 90, '12 66 36 90', skinDefs(s) + rad('pj', k.k1, k.k1, k.k2, .4, .25, .9),
      `<g filter="url(#v2)"><rect x="21" y="72" width="18" height="66" rx="9" fill="url(#ps)"/></g><g filter="url(#v2)"><path d="M19 72 h22 v28 q-11 6 -22 0Z" fill="url(#pj)"/></g><g filter="url(#v1)"><circle cx="30" cy="140" r="9" fill="url(#ps)"/></g>`);
  }
  function jambeSvg(v, k) {
    const s = skin3(v.skin), so = v.so || k.k1;
    return SVG(36, 106, '30 156 36 106', skinDefs(s) + lin('pbt', '#33343f', '#16171e', '#07070a'),
      `<g filter="url(#v2)"><rect x="38" y="158" width="20" height="82" rx="10" fill="url(#ps)"/></g><g filter="url(#v2)"><rect x="37" y="196" width="22" height="46" rx="8" fill="${so}"/></g><path d="M37 206 h22" stroke="#fff" stroke-width="3.5" opacity=".8"/>
<g filter="url(#v2)"><path d="M32 238 C32 230 44 228 56 230 L60 252 C48 258 34 256 30 250Z" fill="url(#pbt)"/></g>`);
  }
  function balleSvg() {
    return SVG(40, 40, '0 0 40 40', rad('bb', '#ffffff', '#e9ecf2', '#9aa3b5', .38, .32, .8),
      `<g filter="url(#v2)"><circle cx="20" cy="20" r="17" fill="url(#bb)"/></g><g fill="#1b1f2b"><path d="M20 11 l6 4.4 -2.3 7 h-7.4 l-2.3 -7z"/><path d="M6 17 l5 -1 2 5 -3 4z M34 17 l-5 -1 -2 5 3 4z M14 33 l2 -5 8 0 2 5z" opacity=".9"/></g>`);
  }

  // ---- rasterisation (une seule fois par variante)
  function raster(svg, w, h, sc) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(b => b ? res(URL.createObjectURL(b)) : res(c.toDataURL('image/png')), 'image/webp', .9);
      };
      im.onerror = () => rej(new Error('svg'));
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  const CACHE = new Map();
  const cached = (key, fn) => { if (!CACHE.has(key)) CACHE.set(key, fn()); return CACHE.get(key); };
  const SC = 1.5;
  // Un joueur = { peau, cheveux, style, barbe, pays, num } -> adresses d'images prêtes
  async function pieces(o) {
    const k = o.pays ? await lireDrapeau(o.pays) : DEF_KIT;
    const dark = (hex2(k.k1).reduce((a, b) => a + b, 0) / 3) < 90;
    const v = { skin: o.peau, hair: o.style, hc: o.cheveux, beard: o.barbe, sh: o.pays === 'ps' ? '#16a34a' : (dark ? '#f2f3f7' : '#1c2230'), so: k.k1 };
    if (/^(fr|nl)$/.test(o.pays || '')) v.sh = '#f4f4f6';
    const base = [o.peau, o.pays || '-'].join('|');
    const [tn, tj, tt, to, br, ja] = await Promise.all([
      cached('t|n|' + [o.peau, o.style, o.cheveux, o.barbe], () => raster(teteSvg(v, 'n'), 68, 80, SC)),
      cached('t|j|' + [o.peau, o.style, o.cheveux, o.barbe], () => raster(teteSvg(v, 'j'), 68, 80, SC)),
      cached('t|t|' + [o.peau, o.style, o.cheveux, o.barbe], () => raster(teteSvg(v, 't'), 68, 80, SC)),
      cached('to|' + [o.pays, o.num, v.sh], () => raster(torseSvg(v, k, o.num), 76, 126, SC)),
      cached('br|' + base, () => raster(brasSvg(v, k), 36, 90, SC)),
      cached('ja|' + base, () => raster(jambeSvg(v, k), 36, 106, SC))
    ]);
    return { tn, tj, tt, to, br, ja, kit: k };
  }
  const balle = () => cached('balle', () => raster(balleSvg(), 40, 40, 1.5));
  window.V2G = { pieces, balle, PEAUX, CHEVEUX, lireDrapeau, mix };
})();
