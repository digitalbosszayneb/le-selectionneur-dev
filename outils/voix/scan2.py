# Mesure, pour chaque clip, combien de « queue » (bruit après la fin réelle de la voix) il faudrait couper.
import sys, os, json, numpy as np, subprocess, torch
torch.set_num_threads(4)
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
def charge(f):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,dtype=np.float32)
sortie = open(sys.argv[1], "a")
for f in sys.argv[2:]:
    try:
        y = charge(f); d = len(y)/16000
        r = asr(f, return_timestamps="word", generate_kwargs={"language":"french","task":"transcribe"})
        ch = [c["timestamp"][1] for c in r["chunks"] if c["timestamp"][1] is not None]
        fin_mots = min(d, (ch[-1] if ch else d) + 0.18)
        n = 320; k = max(1, (len(y)-n)//160)
        niv = np.array([20*np.log10(np.sqrt(np.mean(y[i*160:i*160+n]**2))+1e-9) for i in range(k)])
        au = niv > np.percentile(niv, 95) - 18
        fv = None; run = 0
        for i, v in enumerate(au[:int(fin_mots*100)+1]):
            run = run+1 if v else 0
            if run >= 8: fv = i
        fin_e = (fv*160+n)/16000 + 0.15 if fv is not None else d
        fin = min(fin_mots, fin_e)
        sortie.write(json.dumps({"f": os.path.basename(f), "dur": round(float(d),2), "coupe": round(float(fin),2), "queue": round(float(d-fin),2), "texte": r["text"].strip()[:70]}, ensure_ascii=False) + "\n"); sortie.flush()
    except Exception as e:
        sortie.write(json.dumps({"f": os.path.basename(f), "err": str(e)[:80]}) + "\n"); sortie.flush()
