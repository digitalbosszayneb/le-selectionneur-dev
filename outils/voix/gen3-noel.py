# Génère des phrases avec contrôle automatique (transcription) et nouvel essai si la phrase est ratée
import json, sys, time, re, unicodedata, difflib, os, torch, torchaudio as ta
torch.set_num_threads(4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from transformers import pipeline
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
# Garde-fou : une phrase courte ne doit jamais produire 40 s de son (sinon mémoire saturée)
PLAFOND = [1000]
_inf = m.t3.inference
def _inf_plafonnee(*a, **k):
    k["max_new_tokens"] = min(k.get("max_new_tokens", 1000), PLAFOND[0])
    return _inf(*a, **k)
m.t3.inference = _inf_plafonnee
asr = pipeline("automatic-speech-recognition", model="openai/whisper-small", device="cpu")
REFS = {"noel": "ref/noel-ref.wav", "calme": "ref/fabien.wav", "colere": "colere/c1_ex16.wav", "colere2": "test3/A2.wav"}
PARAMS = {"content": ("calme", 0.7, 0.4), "normal": ("calme", 0.55, 0.45), "fache": ("calme", 0.75, 0.4), "crie": ("calme", 0.8, 0.4), "choc": ("calme", 1.1, 0.35)}
liste, dossier = json.load(open(sys.argv[1])), sys.argv[2]
journal = open(dossier + "/journal.jsonl", "a")
deja = set()
if os.path.exists(dossier + "/journal.jsonl"):
    for l in open(dossier + "/journal.jsonl"):
        try: deja.add(json.loads(l)["id"])
        except Exception: pass
def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", s).split()
def score(attendu, entendu):
    a, e = norm(attendu), norm(entendu)
    r = difflib.SequenceMatcher(None, " ".join(a), " ".join(e)).ratio()
    if len(e) > len(a) + 2: r -= 0.15  # mots en trop (fin parasite)
    return r
ref_prete = None
for item in liste:
    nom, txt, ton = item[0], item[1], item[2]
    if nom in deja: continue
    ref, ex, cfg = PARAMS[ton] if len(item) < 6 else (item[3], item[4], item[5])
    meilleur = None
    prenom = nom.startswith("n_")
    PLAFOND[0] = max(120, 4 * len(txt))
    open(f"{dossier}/en-cours.txt", "w").write(nom)
    for essai in range(2 if prenom else 3):
        t = time.time()
        torch.manual_seed(1000 * essai + 7)
        if ref_prete != REFS[ref]:
            m.prepare_conditionals(REFS[ref], exaggeration=ex); ref_prete = REFS[ref]
        w = m.generate(txt, language_id="fr", exaggeration=ex, cfg_weight=cfg)
        t_gen = time.time() - t
        chemin = f"{dossier}/{nom}.e{essai}.wav"
        ta.save(chemin, w, m.sr)
        r = asr(chemin, return_timestamps="word", generate_kwargs={"language": "french", "task": "transcribe"})
        entendu = r["text"].strip()
        # Fin parasite : on coupe l'audio après le dernier mot attendu
        mots = r.get("chunks") or []
        dernier = norm(txt)[-1] if norm(txt) else ""
        j = max([i for i, c in enumerate(mots) if norm(c["text"]) and difflib.SequenceMatcher(None, norm(c["text"])[-1], dernier).ratio() > 0.6] or [-1])
        if 0 <= j < len(mots) - 1 and mots[j]["timestamp"][1]:
            fin = int((mots[j]["timestamp"][1] + 0.25) * m.sr)
            if fin < w.shape[-1]:
                w = w[..., :fin]
                ta.save(chemin, w, m.sr)
                entendu = " ".join(c["text"].strip() for c in mots[:j + 1]) + "  [coupé]"
        s = score(txt, entendu.replace("[coupé]", ""))
        print(f"{nom} essai {essai} {s:.2f} {round(time.time()-t)}s (voix {t_gen:.0f}s) | {entendu}", flush=True)
        if not meilleur or s > meilleur[0]: meilleur = (s, chemin, entendu)
        if s >= (0.6 if prenom else 0.85): break
    os.replace(meilleur[1], f"{dossier}/{nom}.wav")
    for e in range(3):
        p = f"{dossier}/{nom}.e{e}.wav"
        if os.path.exists(p): os.remove(p)
    journal.write(json.dumps({"id": nom, "ton": ton, "texte": txt, "entendu": meilleur[2], "score": round(meilleur[0], 2)}, ensure_ascii=False) + "\n"); journal.flush()
