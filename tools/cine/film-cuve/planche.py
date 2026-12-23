from chemins import FILM
import sys, glob, cv2, numpy as np, post, re

# planche.py mode plan[,plan] sortie [largeur] : toutes les images déjà rendues de ces plans, en planche
T = []
for p in sys.argv[2].split(","):
    for f in sorted(glob.glob(f"{FILM}/img/{sys.argv[1]}/{p}/f_????.exr")):
        w = int(sys.argv[4]) if len(sys.argv) > 4 else 640
        im = post.tirage(post.lire(f), 1, 0, w, int(w * 0.41875))
        cv2.putText(im, p + " " + f[-8:-4], (6, 14), 0, 0.4, (255, 255, 255), 1, cv2.LINE_AA)
        T.append(im)
n = 3
T += [T[0] * 0] * ((-len(T)) % n)
cv2.imwrite(sys.argv[3], np.vstack([np.hstack(T[i : i + n]) for i in range(0, len(T), n)]), [1, 88])
