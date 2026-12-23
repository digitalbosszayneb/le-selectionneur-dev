# Aperçu de développement seulement : remplace la bande de publicités peinte dans l'image du stade (TURBO / KEBAB DU COIN / DÉDÉ TV / VÉLO PLUS)
# par une barrière sombre unie. L'image du jeu (v2/stade.webp) n'est jamais modifiée : on travaille sur la copie de l'aperçu.
import sys
from PIL import Image
import numpy as np
src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB'); a = np.array(im).astype(float)
h = a.shape[0]; y0, y1 = int(h * 0.455), int(h * 0.497)   # bande repérée sur l'image 720x1280 : lignes 583 à 636
y0, y1 = 581, 637
haut, bas = np.array([44, 50, 66]), np.array([16, 22, 32])
for y in range(y0, y1):
    t = (y - y0) / (y1 - y0 - 1)
    a[y, :, :] = haut * (1 - t) + bas * t
a[y0:y0 + 2, :, :] = [92, 104, 130]   # fin liseré clair en haut de la barrière
Image.fromarray(a.clip(0, 255).astype('uint8')).save(dst, 'WEBP', quality=88)
