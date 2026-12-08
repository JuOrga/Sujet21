# Passe une planche de l'ouverture « à l'encre », pour la version bande
# dessinée (cineBD.ts) : aplats adoucis, trait d'encre, trame de points
# dans les ombres. Usage : python3 tools/cine/bd/encre.py <source> <sortie.webp>
#
# Pourquoi pas une postérisation franche : essayée le 08/12, elle découpait
# les ciels en anneaux (les dégradés des nébuleuses, du second soleil). Le
# filtre qui préserve les bords garde la peinture, le trait (XDoG) et la
# trame suffisent à dire « BD ».
import sys
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src)
base = cv2.edgePreservingFilter(im, flags=1, sigma_s=60, sigma_r=0.3)
# des couleurs un peu plus franches, comme une impression
hsv = cv2.cvtColor(base, cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[..., 1] *= 1.25
base = cv2.cvtColor(hsv.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
# le trait : une différence de gaussiennes seuillée en douceur (XDoG)
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
s = 2.0
d = cv2.GaussianBlur(g, (0, 0), s) - 0.985 * cv2.GaussianBlur(g, (0, 0), s * 1.6)
e = np.where(d >= -0.004, 1.0, 1 + np.tanh(60 * (d + 0.004)))
e = cv2.GaussianBlur(e.astype(np.float32), (0, 0), 0.6).clip(0, 1)
# la trame : des points à 45°, d'autant plus gros que l'ombre est profonde
L = cv2.cvtColor(base, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
yy, xx = np.mgrid[0 : base.shape[0], 0 : base.shape[1]]
p = 8.0
u = (xx + yy) / 1.414
v = (xx - yy) / 1.414
d2 = np.hypot((u % p) - p / 2, (v % p) - p / 2) / (p / 2)
r = np.clip((0.32 - L) * 2.4, 0, 0.9)
trame = np.where(d2 < r, 0.55, 1.0)
out = base.astype(np.float32) * e[..., None] * trame[..., None]
cv2.imwrite(dst, out.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
