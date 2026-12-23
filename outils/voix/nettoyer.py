# Coupe le bruit qui traîne après le dernier mot (Chatterbox ajoute parfois des « heu », « ho », souffles), puis applique le traitement habituel.
import sys, os, json, re, unicodedata, difflib, subprocess, torch
import numpy as np
torch.set_num_threads(4)
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()
F = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5'
def duree(f): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
# arguments : wav texte sortie.mp3
for i in range(1, len(sys.argv), 3):
    wav, txt, sortie = sys.argv[i:i+3]
    r = asr(wav, return_timestamps="word", generate_kwargs={"language": "french", "task": "transcribe"})
    ch = [(c["text"], c["timestamp"][1]) for c in r["chunks"] if c["timestamp"][1] is not None]
    dernier = (norm(txt) or [""])[-1]
    j = max([k for k, (t, e) in enumerate(ch) if norm(t) and difflib.SequenceMatcher(None, norm(t)[-1], dernier).ratio() > 0.6] or [len(ch) - 1])
    d = duree(wav); fin_mots = min(d, ch[j][1] + 0.18)
    # 2e borne, par l'énergie : Whisper rallonge parfois le dernier mot jusqu'au souffle qui suit. On coupe au dernier moment où la voix est
    # à moins de 18 dB de son niveau fort (+0,15 s pour finir le mot en douceur).
    y = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",wav,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout, dtype=np.float32)
    n = 320; k = max(1, (len(y) - n) // 160)
    niv = np.array([20*np.log10(np.sqrt(np.mean(y[i*160:i*160+n]**2)) + 1e-9) for i in range(k)])
    au_dessus = niv > np.percentile(niv, 95) - 18
    fin_voix = None; run = 0
    for i, v in enumerate(au_dessus[:int(fin_mots * 100) + 1]):          # dernière vraie portion de voix : au moins 80 ms d'affilée (un clic isolé ne compte pas)
        run = run + 1 if v else 0
        if run >= 8: fin_voix = i
    fin_energie = (fin_voix * 160 + n) / 16000 + 0.15 if fin_voix is not None else d
    fin = min(fin_mots, fin_energie)
    tmp = sortie + ".coupe.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",wav,"-t",f"{fin:.3f}","-af",f"afade=t=out:st={max(0,fin-0.12):.3f}:d=0.12",tmp],check=True)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",tmp,"-af",F,"-ar","24000","-ac","1","-b:a","64k",sortie],check=True)
    os.remove(tmp)
    print(os.path.basename(sortie), f"coupé à {fin:.2f}s sur {d:.2f}s (mots {fin_mots:.2f}s, énergie {fin_energie:.2f}s)", flush=True)
