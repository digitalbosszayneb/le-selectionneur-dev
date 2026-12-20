# Coupe la fin parasite (« brrr ») des enregistrements de Dédé : on garde jusqu'au premier vrai silence après la parole
import numpy as np, subprocess, glob, os, sys, json
APPLIQUER = '--appliquer' in sys.argv
DOSSIER = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..', '..', 'voix')
SR, HOP = 16000, 400  # trames de 25 ms
res = []
for f in sorted(glob.glob(DOSSIER + '/*.mp3')):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16) / 32768.
    r = np.array([np.sqrt((x[i:i + HOP] ** 2).mean()) for i in range(0, len(x) - HOP + 1, HOP)])
    dur = len(x) / SR
    fort = np.where(r > 0.1)[0]
    if not len(fort): continue
    last = fort[-1]
    coupe = None
    for i in range(last + 1, len(r) - 3):
        if (r[i:i + 4] < 0.01).all(): coupe = i; break
    limite = last + 1 + 20  # au plus 0,5 s après la dernière syllabe forte
    if coupe is None or coupe > limite: coupe = limite
    t = coupe * HOP / SR + 0.05
    queue = r[coupe:]
    if t >= dur - 0.06 or not len(queue) or queue.max() < 0.012: continue
    res.append({'id': os.path.basename(f)[:-4], 'dur': round(dur, 2), 'coupe': round(t, 2), 'queue_max': round(float(queue.max()), 3), 'queue_s': round(dur - t, 2)})
    if APPLIQUER:
        tmp = f + '.tmp.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'atrim=0:{t:.3f},afade=t=out:st={max(0, t - 0.06):.3f}:d=0.06', '-ar', '24000', '-ac', '1', '-b:a', '64k', tmp], check=True)
        os.replace(tmp, f)
for z in sorted(res, key=lambda z: -z['queue_max']): print(z)
print(len(res), 'enregistrements à couper' + (' : coupés' if APPLIQUER else ''))
