# Coupe le bruit de fin (v3) puis vérifie que le dernier mot attendu est toujours là.
import sys, os, json, re, unicodedata, difflib, subprocess, numpy as np, torch
torch.set_num_threads(4)
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
T = json.load(open("textes.json")); A = [x for x in (json.loads(l) for l in open("scan3.jsonl")) if x.get("queue", 0) >= 0.6]
SRC = "/home/user/le-selectionneur-dev/voix/"
def norm(s):
    s = unicodedata.normalize("NFD", s.lower().replace("{p}", " ")); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()
def charge(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout, dtype=np.float32)
os.makedirs("coupes3", exist_ok=True)
faits = set(json.loads(l)["f"] for l in open("couper3.jsonl")) if os.path.exists("couper3.jsonl") else set()
sj = open("couper3.jsonl", "a")
for x in A:
    f = x["f"]
    if f in faits: continue
    y = charge(SRC + f); d = len(y) / 16000
    r = asr(SRC + f, return_timestamps="word", generate_kwargs={"language": "french", "task": "transcribe"})
    ch = [c["timestamp"][1] for c in r["chunks"] if c["timestamp"][1] is not None]
    fin_mots = min(d, (ch[-1] if ch else d) + 0.18)
    n = 320; k = max(1, (len(y) - n) // 160)
    niv = np.array([20 * np.log10(np.sqrt(np.mean(y[i*160:i*160+n]**2)) + 1e-9) for i in range(k)])
    p95 = np.percentile(niv, 95); fort = niv > p95 - 18; bas = niv > p95 - 30
    e0 = None; run = 0
    for i, v in enumerate(fort[:int(fin_mots * 100) + 1]):
        run = run + 1 if v else 0
        if run >= 8: e0 = i
    if e0 is None: e1 = len(niv) - 1
    else:
        e1 = e0
        while e1 + 1 < len(niv) and bas[e1 + 1]: e1 += 1      # on laisse finir la descente de la voix
    fin = min(fin_mots, (e1 * 160 + n) / 16000 + 0.12)
    sortie_f = "coupes3/" + f
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",SRC+f,"-t",f"{fin:.3f}","-af",f"afade=t=out:st={max(0,fin-0.1):.3f}:d=0.1","-ar","24000","-ac","1","-b:a","64k",sortie_f],check=True)
    attendu = norm(T.get(f[:-4], "")); dernier = attendu[-1] if attendu else ""
    r2 = asr(sortie_f, generate_kwargs={"language": "french", "task": "transcribe"}); mots = norm(r2["text"])
    ok = (not dernier) or any(difflib.SequenceMatcher(None, m, dernier).ratio() > 0.6 for m in mots[-2:])
    sj.write(json.dumps({"f": f, "dur": round(float(d), 2), "fin": round(float(fin), 2), "queue": round(float(d - fin), 2), "ok": bool(ok), "dernier": dernier, "fin_texte": " ".join(mots[-3:])}, ensure_ascii=False) + "\n"); sj.flush()
    print(f, f"{d:.2f}→{fin:.2f}", "OK" if ok else "À VÉRIFIER", "|", dernier, "|", " ".join(mots[-3:]), flush=True)
