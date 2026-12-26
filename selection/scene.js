// Articulations V2 du jeu, recadrées sur le visage et le buste.
function planRapproche(niveau) {
  const dw=document.getElementById('dede'), nin=document.getElementById('nina');
  const U = 'v2/';
  const mk = (tag, cls, par, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (par) par.appendChild(e); return e; };
  const im = (name, par, css) => { const e = mk('img', '', par, css); e.src = name.includes('/') || name.startsWith('blob:') || name.startsWith('data:') ? name : U + name + '.webp'; e.draggable = false; e.alt = ''; return e; };
  const nb = mk('div', '', nin); nb.id = 'v2ninab';
  const N = {};
  N.hb = im('n_hairb', nb, 'left:0;top:0');
  N.body = im('n_body', nb, 'left:0;top:184px');
  N.head = mk('div', '', nb, 'position:absolute;left:40px;top:6px;width:200px;height:230px;transform-origin:100px 200px');
  N.hd = im('n_head', N.head, 'left:0;top:0');
  N.mc = im('n_m_c', N.head, 'left:50px;top:148px');
  N.mo = im('n_m_o', N.head, 'left:50px;top:146px;display:none');
  N.bl = im('n_blink', N.head, 'left:0;top:0;display:none');
  N.fr = im('n_front', N.head, 'left:-40px;top:-8px');
  const rig = mk('div', 'rig', dw);

  const R = {};
  const part = (par, cls, l, t, w, h, ox, oy) => mk('div', 'rg ' + (cls || ''), par, `left:${l}px;top:${t}px;width:${w}px;height:${h}px;transform-origin:${ox}px ${oy}px`);
  const leg = side => { const th = part(rig, '', side * 60 - 62, -326, 124, 150, 62, 10); im('d_thigh', th); const sh = part(th, '', -5, 118, 134, 196, 67, 10); im('d_shin', sh); return { th, sh }; };
  R.ll = leg(-1); R.rl = leg(1);
  im('d_pelv', part(rig, '', -145, -380, 290, 130, 145, 40));
  const tor = part(rig, '', -160, -680, 320, 330, 160, 330); R.tor = tor; im('d_torso', tor);
  const hw = mk('div', 'hdw', tor, 'left:160px;top:52px'); R.hw = hw;
  const hd = mk('div', 'hd', hw);
  R.dhead = im('d_head', hd); R.dhead.id = 'dhead';
  R.mouth = {}; ['closed', 'talkA', 'talkB', 'shout', 'smile', 'o'].forEach(k => { const e = im('d_m_' + k, hd, 'left:80px;top:226px'); e.className = 'v'; R.mouth[k] = e; });
  im('d_mous', hd, 'left:50px;top:196px');
  R.eyes = {}; ['neutral', 'angry', 'joy', 'shock', 'squint', 'blink'].forEach(k => { const e = im('d_e_' + k, hd, 'left:30px;top:68px'); e.className = 'v'; R.eyes[k] = e; });
  R.cap = part(hd, '', -10, -118, 300, 250, 150, 205); im('d_cap', R.cap);
  R.wh = mk('div', '', hd, 'position:absolute;left:116px;top:252px;width:60px;height:36px;opacity:0;transform:scale(.3);transition:.15s;transform-origin:30px 18px');
  R.wh.innerHTML = '<div style="position:absolute;left:0;top:6px;width:44px;height:26px;border-radius:13px 6px 6px 13px;background:linear-gradient(180deg,#fff1a8,#e6b422 55%,#8a5a08);box-shadow:0 3px 6px #0008"></div><div style="position:absolute;left:30px;top:0;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff1a8,#d49a14 60%,#7a4a06);box-shadow:0 3px 6px #0008"></div><div style="position:absolute;left:40px;top:10px;width:9px;height:9px;border-radius:50%;background:#2a1a02"></div>';
  const arm = side => {
    const u = part(tor, '', 160 + side * 96 - 48, 78, 96, 160, 48, 14); im('d_uarm', u);
    const f = part(u, '', 4, 126, 88, 170, 44, 14); im('d_farm', f);
    const h = part(f, '', 0, 148, 88, 128, 44, 8);
    const hv = {}; ['open', 'fist', 'point'].forEach(k => { const e = im('d_h_' + k, h); e.className = 'v'; if (side < 0) e.style.transform = 'scaleX(-1)'; hv[k] = e; });
    return { u, f, h, hv };
  };
  R.al = arm(-1); R.ar = arm(1);

  const poses={
    veille:[-4,0,8,-28,18,-69,'neutral','smile','open'],
    dossier:[6,14,22,-89,41,-115,'squint','closed','point'],
    doute:[-13,8,24,-45,145,101,'squint','o','open'],
    choix:[4,-3,58,50,78,27,'shock','closed','open'],
    oui:[-8,-9,23,-62,113,36,'joy','smile','point'],
    joie:[7,-5,115,31,120,24,'joy','smile','fist'],
    non:[-9,6,85,20,14,-17,'angry','closed','open'],
    refus:[3,11,26,-40,72,52,'squint','closed','point'],
    nina:[-9,2,35,-80,29,-95,'shock','o','open']
  };
  let mode='veille',avant=0,depart=0,prochain=1500,ferme=0,voix='',vif=false;
  const courant=poses.veille.slice(0,6);
  function montrer(obj,cle){
    for(const [k,img]of Object.entries(obj))img.classList.toggle('on',k===cle);
  }
  function cadre(t){
    const dt=Math.min(80,t-avant);avant=t;
    const s=(t-depart)/1000, a=niveau(), parle=voix==='Dédé'&&a>.05;
    if(t>prochain){ferme=t+115;prochain=t+2100+Math.random()*3500;}
    const p=poses[mode], non=mode==='non'||mode==='refus',oui=mode==='oui'||mode==='joie';
    for(let i=0;i<6;i++)courant[i]+=(p[i]-courant[i])*(1-Math.exp(-dt/145));
    const [hd,y,lu,lf,ru,rf]=courant;
    const accent=Math.exp(-s*2.4)*Math.sin(13*s),respire=Math.sin(t/640);
    tor.style.transform='translateY('+(3*respire-(oui?16:3)*accent-5*a)+'px) rotate('+(hd*.24+respire)+'deg)';
    R.hw.style.transform='translateY('+(y+2*respire+(oui?16*accent:0)+5*a)+'px) rotate('+(hd+(non?17*accent:1.2*respire)+a*3)+'deg)';
    R.cap.style.transform='rotate('+(-accent*7)+'deg)';
    for(const [bras,haut,bas,signe]of [[R.al,lu,lf,1],[R.ar,ru,rf,-1]]){
      bras.u.style.transform='rotate('+signe*(haut+respire*2+accent*12)+'deg)';
      bras.f.style.transform='rotate('+signe*(bas+a*11)+'deg)';
      bras.h.style.transform='rotate('+(signe*accent*15)+'deg)';
      montrer(bras.hv,signe===1&&p[8]==='point'?'open':p[8]);
    }
    montrer(R.eyes,t<ferme?'blink':p[6]);
    montrer(R.mouth,parle?(a>.8&&vif?'shout':(Math.floor(t/97)%2?'talkA':'talkB')):p[7]);
    if(!nin.hidden){
      N.head.style.transform='rotate('+(-5+4*Math.sin(t/242)+4*a)+'deg)';
      N.mo.style.display=a>.09?'block':'none';N.mc.style.display=a>.09?'none':'block';
      N.bl.style.display=t<ferme?'block':'none';
    }
    requestAnimationFrame(cadre);
  }
  requestAnimationFrame(cadre);
  return (pose,v='',crie=false)=>{
    mode=pose;depart=performance.now();voix=v;vif=crie;nin.hidden=v!=='Nina';
  };
}
