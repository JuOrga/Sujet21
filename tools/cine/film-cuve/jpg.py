import sys

a = sys.argv[1:]
sys.argv = ["x", "final"]
import montage as m, cv2, post, re

for f in a:
    p = re.search(r"/(p\d\d)/", f)[1]
    cv2.imwrite(
        f.replace(".exr", ".jpg"), post.tirage(m.dc(m.cp(m.propre(post.lire(f)))), m.EXPO[p]), [1, 92]
    )
