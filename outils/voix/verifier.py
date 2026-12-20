"""Contrôle non destructif du pack. Dépendances locales : numpy, soundfile, node."""
from pathlib import Path
import json, csv, subprocess, numpy as np, soundfile as sf
racine = Path(__file__).resolve().parents[2]
base = racine / "voix"
dest = Path(__file__).with_name("pack")
pack = json.loads((base/"voix.js").read_text().split("window.VOIX_DEDE = ")[1].strip().rstrip(";"))
table = {x[0]:x[1] for x in json.loads((dest/'lignes.json').read_text())}
table.update({i:t for t,_,i in pack["phrases"]})
ids = {i for t,_,i in pack["phrases"]} | set(pack['noms'].values()) | {i for l in pack['generiques'].values() for i in l}
table.update({'nina-secours':'Une seconde, je règle mon micro. Dédé, à toi !',
              'nina-merci':'Merci pour ton cadeau ! Dédé, t’as vu ça ?',
              'nina-bienvenue':'Bienvenue au stade ! Écris ton pays et dis-nous pourquoi Dédé doit te choisir !'})
ids.update(['nina-secours','nina-bienvenue','nina-merci','mg_chant'])
transcriptions = {}
for path in [dest/'journal.jsonl', dest/'valides.jsonl']:
    if path.exists():
        for l in path.read_text().splitlines():
            if l.strip():
                r = json.loads(l)
                transcriptions[r['id']] = r
manque = json.loads(subprocess.check_output(['node',str(dest.parent/'extraire.js')]))
(dest/'manquants.json').write_text('[\n'+',\n'.join(json.dumps(t,ensure_ascii=False) for t in manque)+'\n]\n')
present = {f.stem for f in base.glob("*.mp3")}
erreurs = []
with (dest/'controle.csv').open('w',newline='') as f:
    e = csv.writer(f, delimiter=';',lineterminator='\n')
    e.writerow(['MP3','référencé','durée (ms)','pic dBFS','RMS dBFS','début utile (ms)','fin silencieuse (ms)','score ASR historique','texte','transcription disponible'])
    for ident in sorted(ids|present):
        try:
            y,hz=sf.read(base/(ident+'.mp3'),dtype='float32')
            if y.ndim>1: y=y.mean(axis=1)
            pic=np.max(np.abs(y))
            if not np.isfinite(pic) or pic<.005: raise ValueError('silence')
            actif=np.flatnonzero(np.abs(y)>.005)
            ms=lambda n:round(1000*n/hz)
            db=lambda a:round(20*np.log10(float(a)),2)
            trans=transcriptions.get(ident,{})
            if ident == 'd2_a3b9cefd':
                trans = dict(trans,entendu='Les genoux, les genoux, bon sang. [répétition finale retirée]')
            e.writerow([ident+'.mp3',int(ident in ids),ms(len(y)),db(pic),db(np.sqrt(np.mean(y*y))),ms(actif[0]),ms(len(y)-actif[-1]),trans.get('score',''),table.get(ident,''),trans.get('entendu','')])
        except Exception as exc:
            erreurs.append((ident,str(exc)))
print(len(present),'MP3,',len(ids),'référencés,',len(manque),'prises à faire,',len(erreurs),'erreurs',erreurs[:3])
if erreurs: raise SystemExit(1)
