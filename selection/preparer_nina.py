"""Lancer à la demande avec Piper local et FFmpeg. Ne remplace aucune prise existante."""
import io, json, subprocess, wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig
base = Path(__file__).parent
voice = PiperVoice.load(str(base.parent / 'speaker/fr_FR-siwis-medium.onnx'))
for cle, phrase in json.loads((base/'nina.json').read_text()).items():
    fichier=base/'nina'/f'{cle}.mp3'
    if fichier.exists():
        continue
    buffer=io.BytesIO()
    with wave.open(buffer, 'wb') as sortie:
        voice.synthesize_wav(phrase, sortie, syn_config=SynthesisConfig(length_scale=0.94))
    son=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-af','highpass=f=85,loudnorm=I=-16:TP=-2:LRA=8','-ar','24000','-b:a','80k','-f','mp3','pipe:1'],input=buffer.getvalue(),stdout=subprocess.PIPE,check=True)
    fichier.write_bytes(son.stdout)
    print(cle, len(son.stdout))
