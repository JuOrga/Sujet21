# Assemble une version : son, sous-titres, timeline FCPXML, sources.
# Usage : python3 assemble.py <SF|V1> <dossier de sortie> <nom du dossier sous C:\Sujet21-ouverture>
import json, os, subprocess, sys, shutil
from xml.sax.saxutils import escape, quoteattr
v, OUT, NOM = sys.argv[1], sys.argv[2], sys.argv[3]
FPS = 30
h = json.load(open(f'/tmp/calques/horaire-{v}.json'))
TOTAL = round(h['total'] * FPS)
SON = '/home/user/Sujet21/public/sound'
os.makedirs(f'{OUT}/pistes', exist_ok=True); os.makedirs(f'{OUT}/son/bruitages', exist_ok=True)
run = lambda *a: subprocess.run(a, check=True)

# --- le son
run('ffmpeg', '-loglevel', 'error', '-y', '-i', f'{SON}/a-harmonic-minor.mp3', '-t', str(h['total']), '-ar', '48000', '-c:a', 'pcm_s24le', f'{OUT}/son/musique-a-harmonic-minor.wav')
bruits, t = [], 0.0
for i, p in enumerate(h['planches']):
    if p['bruitage']: bruits.append((i, t, p['bruitage']))
    t += p['duree']
for nom in sorted({b[2] for b in bruits}):
    run('ffmpeg', '-loglevel', 'error', '-y', '-i', f'{SON}/{nom}.mp3', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', f'{OUT}/son/bruitages/{nom}.wav')
# la piste des bruitages déjà calés (une seule, longue comme le film), au gain du jeu (0,7)
args = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-t', str(h['total']), '-i', 'anullsrc=r=48000:cl=stereo']
filt, labels = [], ['[0]']
for j, (i, t, nom) in enumerate(bruits):
    args += ['-i', f'{OUT}/son/bruitages/{nom}.wav']
    ms = round(t * 1000)
    filt.append(f'[{j+1}]adelay={ms}|{ms},volume=0.7[b{j}]'); labels.append(f'[b{j}]')
filt.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,atrim=0:{h["total"]}[o]')
run(*args, '-filter_complex', ';'.join(filt), '-map', '[o]', '-c:a', 'pcm_s24le', f'{OUT}/son/bruitages-cales.wav')

# --- les sous-titres
def tc(s):
    ms = round(s * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
blocs = h['blocs']
with open(f'{OUT}/sous-titres.srt', 'w', encoding='utf-8') as f:
    for n, b in enumerate(blocs):
        fin = min(b['fin'], blocs[n+1]['debut']) if n + 1 < len(blocs) else b['fin']
        f.write(f"{n+1}\n{tc(b['debut'])} --> {tc(fin)}\n{b['texte']}\n\n")

# --- la timeline
R = lambda fr: f'{fr}/{FPS}s' if fr else '0s'
base = f'file:///C:/Sujet21-ouverture/{NOM}/'
pistes = [('1-fond', 'Fond (grille, vide)'), ('2-images', 'Images des cases'), ('3-cadres', 'Cadres et interface'),
          ('4-effets', 'Effets et transitions'), ('5-textes', 'Textes (cartouches, mot à mot)')]
pages = [round(p['debut'] * FPS) for p in h['pages']] + [TOTAL]
titres = [p['titre'] for p in h['pages']]
res, clips = [], []
res.append(f'<format id="f1" name="FFVideoFormat1080p30" frameDuration="1/{FPS}s" width="1920" height="1080" colorSpace="1-1-1 (Rec. 709)"/>')
for n, (fic, nom) in enumerate(pistes):
    res.append(f'<asset id="v{n}" name={quoteattr(fic)} start="0s" duration="{R(TOTAL)}" hasVideo="1" format="f1" videoSources="1">'
               f'<media-rep kind="original-media" src="{base}pistes/{fic}.mov"/></asset>')
def clip(ref, lane, deb, fin, nom, extra=''):
    return (f'<asset-clip ref="{ref}" lane="{lane}" offset="{R(deb)}" start="{R(deb)}" duration="{R(fin-deb)}" name={quoteattr(nom)} format="f1" tcFormat="NDF">{extra}</asset-clip>')
for n in range(4):
    for p in range(len(titres)):
        clips.append(clip(f'v{n}', n + 1, pages[p], pages[p+1], f'{pistes[n][0]} · {titres[p]}'))
# les textes : un plan par bloc de réplique
for j, b in enumerate(blocs):
    d = int(b['debut'] * FPS)
    f_ = -(-b['fin'] * FPS // 1)
    if j + 1 < len(blocs): f_ = min(f_, int(blocs[j+1]['debut'] * FPS))
    f_ = int(min(f_, TOTAL))
    if f_ > d: clips.append(clip('v4', 5, d, f_, f'réplique {j+1:02} · {b["texte"][:40]}'))
# le son
aud = lambda id_, fic, dur, ch: (f'<asset id="{id_}" name={quoteattr(os.path.basename(fic))} start="0s" duration="{dur}" hasAudio="1" audioSources="1" audioChannels="{ch}" audioRate="48000">'
                                 f'<media-rep kind="original-media" src="{base}{fic}"/></asset>')
res.append(aud('m', 'son/musique-a-harmonic-minor.wav', R(TOTAL), 2))
clips.append(f'<asset-clip ref="m" lane="-1" offset="0s" start="0s" duration="{R(TOTAL)}" name="Musique · A Harmonic Minor"/>')
for nom in sorted({b[2] for b in bruits}):
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{OUT}/son/bruitages/{nom}.wav']))
    res.append(aud(f'b-{nom}', f'son/bruitages/{nom}.wav', R(int(d * FPS)), 2))
for i, t, nom in bruits:
    d = int(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{OUT}/son/bruitages/{nom}.wav'])) * FPS)
    o = round(t * FPS); d = min(d, TOTAL - o)
    clips.append(f'<asset-clip ref="b-{nom}" lane="-2" offset="{R(o)}" start="0s" duration="{R(d)}" name="Bruitage · {nom}"><adjust-volume amount="-3.1dB"/></asset-clip>')
marqueurs = ''.join(f'<marker start="{R(pages[p])}" duration="1/{FPS}s" value={quoteattr(titres[p])}/>' for p in range(len(titres)))
titre_proj = 'Ouverture BD ' + ('SF' if v == 'SF' else 'origine') + ' (pistes)'
xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.9">
<resources>
{chr(10).join(res)}
</resources>
<library>
<event name="Sujet 21 · ouverture">
<project name={quoteattr(titre_proj)}>
<sequence format="f1" duration="{R(TOTAL)}" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">
<spine>
<gap name="Ouverture" offset="0s" start="0s" duration="{R(TOTAL)}">
{marqueurs}
{chr(10).join(clips)}
</gap>
</spine>
</sequence>
</project>
</event>
</library>
</fcpxml>
'''
open(f'{OUT}/montage-resolve.fcpxml', 'w', encoding='utf-8').write(xml)
print(v, len(clips), 'plans,', len(bruits), 'bruitages')
