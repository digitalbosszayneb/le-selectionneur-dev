"""Reprise locale de Dédé. N'accède jamais au dépôt de secours et ne fait aucun push."""
from pathlib import Path
import argparse
import json
import os
import subprocess
import sys

ICI = Path(__file__).resolve().parent
DEV = ICI.parents[1]
def appeler(*args, **kwargs):
    return subprocess.run(args, cwd=DEV, check=True, **kwargs)

def verifier_depot():
    depot = appeler("git","remote","get-url","origin",capture_output=True,text=True).stdout.strip().removesuffix(".git")
    branche = appeler("git","branch","--show-current",capture_output=True,text=True).stdout.strip()
    if not depot.endswith("digitalbosszayneb/le-selectionneur-dev") or branche != "codex/dede-stabilite":
        raise SystemExit("Vérifie le dépôt dev et sa branche codex/dede-stabilite.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prises",type=Path,default=ICI/".prises")
    parser.add_argument("--lot",type=int,default=5)
    parser.add_argument("--generer",action="store_true",help="Sans cette option, seul l'inventaire est fait.")
    opts = parser.parse_args()
    if not 1 <= opts.lot <= 100:
        parser.error("Le lot doit contenir 1 à 100 répliques.")
    if opts.generer:
        verifier_depot()
    prises = opts.prises.resolve()
    def importer():
        if (prises/"journal.jsonl").exists():
            appeler("bash","outils/voix/sauver.sh",str(prises),env={**os.environ,"PYTHON":sys.executable})
    if opts.generer:
        prises.mkdir(parents=True,exist_ok=True)
        importer()
    a_faire = json.loads(appeler("node","outils/voix/extraire.js",stdout=subprocess.PIPE).stdout)
    if not opts.generer:
        return
    journal = prises/"journal.jsonl"
    deja = set()
    if journal.exists():
        for ligne in journal.read_text().splitlines():
            if ligne.strip().endswith("}"):
                deja.add(json.loads(ligne)["id"])
    files = [x for x in a_faire if not (x[0] in deja and (prises/(x[0]+".wav")).is_file())]
    for i in range(0,len(files),opts.lot):
        lot = prises/"lot.json"
        lot.write_text(json.dumps(files[i:i+opts.lot],ensure_ascii=False))
        try:
            subprocess.run([sys.executable,"gen2.py",str(lot),str(prises)],cwd=ICI,check=True)
        finally:
            importer()
    appeler("node","outils/voix/extraire.js",stdout=subprocess.DEVNULL)
    print("Les prises écartées restent dans le dossier des prises pour contrôle.")

if __name__ == "__main__":
    main()
