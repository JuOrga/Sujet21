# Recompose les 5 calques à des images exactes (n° d'image) et compare au rendu « tout »
import sys, subprocess, numpy as np, os
from PIL import Image
d, ref, frames = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
sel = '+'.join(f'eq(n\\,{f})' for f in frames)
os.makedirs('/tmp/calques/ve', exist_ok=True)
for k in ['fond','images','cadres','effets','texte']:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{d}/{k}.mov','-vf',f'select={sel}','-vsync','0','-pix_fmt','rgba',f'/tmp/calques/ve/{k}-%02d.png'], check=True)
pire = 0
for i, f in enumerate(frames):
    acc = None
    for k in ['fond','images','cadres','effets','texte']:
        im = Image.open(f'/tmp/calques/ve/{k}-{i+1:02}.png').convert('RGBA')
        acc = im if acc is None else Image.alpha_composite(acc, im)
    t = f / 30 + 0.0001
    r = np.asarray(Image.open(f'{ref}/t{t:.2f}-tout.png').convert('RGB')).astype(float)
    df = np.abs(np.asarray(acc.convert('RGB')).astype(float) - r)
    pire = max(pire, df.mean())
    print(f'image {f:5d} (t={t:6.2f})  écart moyen {df.mean():.2f}/255  pixels >24 : {(df.max(2)>24).mean()*100:.2f} %')
print('pire', pire)
