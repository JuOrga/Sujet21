"""Prépare les MORCEAUX DE LIEU : des musiques jouées entières, en flux.

À la différence de prepare.py (boucles de 30 à 40 s, mono, décodées en
mémoire), un morceau de lieu garde toute sa longueur : sur un tableau de
plusieurs minutes, une boucle de 40 s s'entend revenir, un morceau de
trois minutes non. Le jeu ne le décode pas d'un bloc — il le lit en flux
(src/game/soundtrack.ts, VoixFlux) — donc la longueur ne coûte que du
téléchargement, jamais de mémoire.

Ce que fait le script, et pourquoi :
  · le silence de tête est coupé (Pressure Build ouvre sur 1,5 s de vide) :
    au rebouclage, il creuserait un trou sous le fondu croisé ;
  · le silence de queue aussi, et la toute fin fondue sur 1,5 s — les fins
    Suno sont naturelles mais pas toujours à zéro ;
  · le niveau est calé en RMS sur le canal milieu (-22 dBFS, comme les
    lits), crête plafonnée à -1 dBFS ;
  · encodage MP3 STÉRÉO 96 kbps : les cordes et la voix vivent dans la
    largeur (canal côté à 5-8 dB sous le milieu, mesuré) — le mono à 56 kbps
    des boucles les aplatirait. 2,2 Mo pour trois minutes, mesuré.

Les masters (masters/sound/*.m4a, Opus tel que livré) ne sont lus que par
ffmpeg : rien d'autre que numpy n'est requis.

Usage : python3 tools/audio/morceaux.py                    # tous
        python3 tools/audio/morceaux.py orbital-silence    # seulement celui-là
"""

import os
import subprocess
import sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'masters', 'sound')
DST = os.path.join(ROOT, 'public', 'sound')
SR = 48000

# master, sortie (sans extension), cible RMS milieu (dBFS), débit kbps
MORCEAUX = [
    # 05/12/2026 — prompt « Hub » : piano feutré, cordes, horloge lointaine
    ('orbital-silence.m4a', 'orbital-silence', -22.0, 96),
    # prompt « Biome glace » (rangée du haut) : célesta, verre frotté
    ('cryogenic-silence.m4a', 'cryogenic-silence', -22.0, 96),
    # prompt « Biome gaz » (rangée du bas) : drones, vapeur, violoncelle
    ('pressure-build.m4a', 'pressure-build', -22.0, 96),
    # « Ahhh » (05/12), très épique, proche de la chanson de l'ouverture —
    # joué à l'Observatoire (choix du concepteur, 05/12)
    ('ahhh.m4a', 'ahhh', -22.0, 96),
]


def lire(nom: str) -> np.ndarray:
    brut = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, nom), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(brut, dtype='<f4').reshape(-1, 2).astype('float64')


def rogne(x: np.ndarray, seuil_db: float = -50.0) -> np.ndarray:
    """Coupe le silence de tête et de queue, par fenêtres de 20 ms."""
    w = SR // 50
    m = x.mean(axis=1)
    n = len(m) // w
    rms = np.sqrt(np.mean(m[: n * w].reshape(n, w) ** 2, axis=1)) + 1e-12
    vivant = np.nonzero(20 * np.log10(rms) > seuil_db)[0]
    if len(vivant) == 0:
        return x
    return x[max(0, vivant[0] - 1) * w : min(n, vivant[-1] + 2) * w]


def fondu(x: np.ndarray, entree: float, sortie: float) -> np.ndarray:
    x = x.copy()
    a, b = int(entree * SR), int(sortie * SR)
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= (np.linspace(1, 0, b) ** 1.5)[:, None]
    return x


def cale(x: np.ndarray, cible_db: float) -> np.ndarray:
    rms = float(np.sqrt(np.mean(x.mean(axis=1) ** 2))) + 1e-12
    x = x * (10 ** (cible_db / 20) / rms)
    crete = float(np.max(np.abs(x)))
    if crete > 0.89:  # pas au-dessus de -1 dBFS
        x *= 0.89 / crete
    return x


def encode(x: np.ndarray, debit: int, sortie: str) -> None:
    pcm = np.clip(x, -1, 1).astype('<f4').tobytes()
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
         '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', f'{debit}k', '-map_metadata', '-1',
         os.path.join(DST, sortie + '.mp3')],
        input=pcm, check=True,
    )


def main() -> None:
    seulement = set(sys.argv[1:])
    total = 0
    for master, sortie, cible, debit in MORCEAUX:
        if seulement and sortie not in seulement:
            continue
        x = cale(fondu(rogne(lire(master)), 0.04, 1.5), cible)
        encode(x, debit, sortie)
        taille = os.path.getsize(os.path.join(DST, sortie + '.mp3'))
        total += taille
        print(f'morceau   {sortie:24s} {len(x)/SR:6.1f} s  {taille/1024:6.0f} ko')
    print(f'\ntotal : {total/1024/1024:.2f} Mo')


if __name__ == '__main__':
    main()
