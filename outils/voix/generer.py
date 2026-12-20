# Pilote Dédé 2.0 (v2, par paquets) : audit -> génération contrôlée d'un paquet -> lignes.json -> mp3 -> commit/push DANS LE DÉPÔT DE DEV UNIQUEMENT
# Après chaque paquet de PAQUET phrases, tout est publié : rien n'est perdu si la session s'arrête.
import json, os, subprocess, sys, time
S = os.path.dirname(os.path.abspath(__file__)); DEV = '/home/user/le-selectionneur-dev'
env = dict(os.environ, HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', DEST_VOIX=DEV + '/voix', VOIX_OUTILS=S, COURANTES=S + '/pack/courantes.json')
def sh(c, **k): return subprocess.run(c, shell=True, env=env, **k)
msg = sys.argv[1] if len(sys.argv) > 1 else 'Voix de Dédé et de Nina : nouvelles répliques'
PAQUET = int(os.environ.get('PAQUET', '40'))
ratés = set(json.load(open(S + '/pack/rates.json'))) if os.path.exists(S + '/pack/rates.json') else set()
etat = open(S + '/pack/generer-etat.txt', 'a')
def log(x): etat.write(time.strftime('%H:%M ') + x + '\n'); etat.flush()
def journal():
    sc = {}
    for l in open(S + '/pack/journal.jsonl'):
        try: j = json.loads(l); sc[j['id']] = j['score']
        except Exception: pass
    return sc
def publier(paquet):
    # Ménage : on ne garde que les phrases encore utilisées dans le jeu (+ noms, génériques)
    sh(f'cd {DEV} && node outils/voix/extraire.js > /dev/null 2>&1')
    cour = set(json.load(open(S + '/pack/courantes.json'))); L = json.load(open(S + '/pack/lignes.json'))
    L = [x for x in L if not x[3] or x[3] in cour or x[0].startswith(('n_', 'g_'))]
    json.dump(L, open(S + '/pack/lignes.json', 'w'), ensure_ascii=False)
    sh(f'cd {DEV} && node outils/voix/construire.js > {S}/pack/construire-run.log 2>&1 && cp {S}/pack/lignes.json {S}/pack/journal.jsonl {DEV}/outils/voix/pack/')
    log(f'paquet {paquet} construit : {len(L)} lignes · ratés : {len(ratés)}')
    open(S + '/pack/msg-run.txt', 'w').write(f'{msg} (paquet {paquet})\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01AeKwbcehAqaW7U4cRbfQPn')
    sh(f'cd {DEV} && git remote get-url origin | grep -q le-selectionneur-dev && V=$(date +%m%d%H%M) && sed -i -E "s/\\?v=[0-9]{{8}}/?v=$V/g" index.html && git add -A && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -F {S}/pack/msg-run.txt; for i in 1 2 3 4; do git -C {DEV} push -q origin main && break; sleep $((i*10)); done')
    log(f'paquet {paquet} publié dans le dépôt de développement')
for paquet in range(1, 30):
    r = sh(f'cd {DEV} && node outils/voix/extraire.js 2>{S}/pack/audit.txt', capture_output=True, text=True)
    todo = [x for x in json.loads(r.stdout or '[]') if x[0] not in ratés]
    log(f'tour {paquet} : {len(todo)} à faire · ' + open(S + '/pack/audit.txt').read().strip())
    if not todo: break
    sc = journal()
    neuf = [x for x in todo if x[0] not in sc][:PAQUET]
    if neuf:
        json.dump(neuf, open(S + '/pack/a-faire-run.json', 'w'), ensure_ascii=False)
        sh(f'cd {S} && ./venv/bin/python -I gen2.py pack/a-faire-run.json pack > pack/gen-run.log 2>&1 < /dev/null')
        sc = journal()
    L = json.load(open(S + '/pack/lignes.json')); deja = {x[0] for x in L}
    for i, dit, ton, mod in todo:
        if i not in sc: continue  # pas encore traité : prochain paquet
        if sc[i] >= 0.75 and os.path.exists(f'{S}/pack/{i}.wav'):
            if i not in deja: L.append([i, dit, ton, mod])
        else: ratés.add(i)
    json.dump(L, open(S + '/pack/lignes.json', 'w'), ensure_ascii=False)
    json.dump(sorted(ratés), open(S + '/pack/rates.json', 'w'))
    publier(paquet)
    if not neuf: break
log('FINI')
