"""peaux du liquide, en parallèle : python maille.py dossier pas [fin]"""

import sys, glob, os, numpy as np
from concurrent.futures import ProcessPoolExecutor


def un(a):
    os.environ["RAYON_NUM_THREADS"] = "1"
    from eau_sim import peau

    f, pas, fin = a
    o = f.replace("/p_", "/m_")
    if os.path.exists(o):
        return
    d = np.load(f)
    V, F = peau(d["x"], pas, fin)
    np.savez(o, v=V.astype(np.float32), f=F)


if __name__ == "__main__":
    D = sys.argv[1]
    pas = float(sys.argv[2])
    fin = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    e = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    with ProcessPoolExecutor(4) as p:
        list(p.map(un, [(f, pas, fin) for f in sorted(glob.glob(D + "/p_*.npz"))[::e]], chunksize=2))
