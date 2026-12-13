import sys
f = sys.argv[1]; s = open(f).read()
def rep(a, b, opt=False):
    global s
    c = s.count(a)
    if c != 1:
        if opt and c == 0: return
        sys.exit(f"{f}: {c} x {a[:60]!r}")
    s = s.replace(a, b)
# la goutte : sous la tache, l'ancienne page ne doit pas transparaître
rep("      g.closePath()\n      g.clip()\n      g.drawImage(apres, 0, 0)", "      g.closePath()\n      g.clip()\n      g.clearRect(0, 0, W, H)\n      g.drawImage(apres, 0, 0)")
rep("          g.drawImage(apres, i * bl, j * bh, bl, bh, i * bl, j * bh, bl, bh)", "          g.clearRect(i * bl, j * bh, bl, bh)\n          g.drawImage(apres, i * bl, j * bh, bl, bh, i * bl, j * bh, bl, bh)", opt=True)
rep("      g.clip()\n      g.drawImage(avant, 0, 0)\n      g.restore()\n      // l'ombre", "      g.clip()\n      g.clearRect(0, 0, W, H)\n      g.drawImage(avant, 0, 0)\n      g.restore()\n      // l'ombre", opt=True)
rep("        g.save()\n        g.clip()\n        g.drawImage(avant, 0, 0)", "        g.save()\n        g.clip()\n        g.clearRect(-W, -H, 3 * W, 3 * H)\n        g.drawImage(avant, 0, 0)", opt=True)
open(f,'w').write(s); print('ok', f)
