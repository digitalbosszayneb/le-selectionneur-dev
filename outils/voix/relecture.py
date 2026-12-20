"""Crée une liste de contrôle, sans retirer ni réécrire de voix du jeu."""
from pathlib import Path
import csv, json, re, unicodedata
base = Path(__file__).parent / 'pack'
def mots(t):
    t = unicodedata.normalize('NFD', t.split(' [coupé]')[0].lower())
    return re.findall(r'[a-z0-9]+', ''.join(x for x in t if unicodedata.category(x) != 'Mn'))
def comparer(sortie):
    controle = list(csv.reader((base/'controle.csv').open(),delimiter=';'))
    signaux = {l[0]:l[2:7] for l in controle[1:]}
    with sortie.open('w') as f:
        c=csv.writer(f,delimiter=';',lineterminator='\n')
        c.writerow(['MP3','contrôle demandé','texte attendu','transcription initiale','score']+controle[0][2:7])
        for raw in (base/'valides.jsonl').read_text().splitlines():
            r=json.loads(raw)
            fichier=r['id']+'.mp3'
            if r['id']=='d2_a3b9cefd':
                signal='fin recoupée après répétition'
            elif mots(r['texte'])!=mots(r['entendu']):
                signal='mots à vérifier'
            elif '[coupé]' in r['entendu'] or r['id']=='d2_17c23fcd':
                signal='fin à vérifier'
            else:
                signal='texte reconnu, écoute à faire'
            c.writerow([fichier,signal,r['texte'],r['entendu'],r['score']]+signaux[fichier])
if __name__=='__main__':
    comparer(base/'relecture.csv')
