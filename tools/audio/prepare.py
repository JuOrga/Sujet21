"""Prépare les masters Suno pour le jeu.

Les fichiers livrés sont des morceaux complets (3 à 5 minutes, stéréo, ~100 kbps)
pour un total de 26 Mo : impossible à charger sur un téléphone. Ce script taille
dans les masters (masters/sound/) les extraits dont le jeu a besoin et les
ré-encode léger dans public/sound/ :

  · les lits et ambiances deviennent des boucles de 30 à 40 s, mono ;
  · les ponctuations sont coupées autour d'une attaque franche, 5 à 11 s ;
  · les bruitages courts sont juste normalisés et allégés ;
  · les chansons (morceaux joués entiers, une fois) restent entières et
    stéréo : elles sont la seule musique de leur cinématique.

Les bords sont fondus sur 40 ms : le décodeur MP3 ajoute quelques millisecondes
de silence en tête, autant qu'elles tombent dans le fondu. Le raccord de boucle,
lui, est fait à la lecture (deux voix qui se croisent), pas ici.

Usage : python3 tools/audio/prepare.py               # tout
        python3 tools/audio/prepare.py accueil-v2    # seulement ces sorties (nom sans .mp3)
Dépendances : soundfile, numpy, lameenc
"""

import os
import sys
import numpy as np
import soundfile as sf
import lameenc

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'masters', 'sound')
DST = os.path.join(ROOT, 'public', 'sound')

# nom master, nom de sortie, début (s), durée (s), cible RMS (dBFS), débit kbps
BOUCLES = [
    ('accueil.mp3', 'accueil.mp3', 32.0, 40.0, -22.0, 56),
    ('cuve-tiede.mp3', 'cuve-tiede.mp3', 26.0, 40.0, -23.0, 56),
    ('cuve-glaciale.mp3', 'cuve-glaciale.mp3', 22.0, 40.0, -23.0, 56),
    ('zone-hublot.mp3', 'zone-hublot.mp3', 24.0, 30.0, -24.0, 48),
    ('zone-conduite.mp3', 'zone-conduite.mp3', 24.0, 30.0, -24.0, 48),
    ('zone-chambre.mp3', 'zone-chambre.mp3', 22.0, 30.0, -24.0, 48),
    # LES CANDIDATES (10/09/2026) : cinq lits regénérés sous Suno sur les
    # prompts de docs/assets-audio.md, livrés en `-v2` À CÔTÉ des lits qui
    # jouent — rien ne remplace rien tant que l'oreille n'a pas tranché.
    # Elles s'écoutent depuis l'accueil (mode concepteur, le mini-lecteur
    # ÉCOUTE). Le point de coupe est la fenêtre de 40 s la plus plate de
    # chaque master (enveloppe seconde par seconde, écart-type minimal,
    # hors quinze premières et dernières secondes) — mesuré, pas choisi.
    ('accueil-v2.mp3', 'accueil-v2.mp3', 65.0, 40.0, -22.0, 56),
    ('cuve-tiede-v2.mp3', 'cuve-tiede-v2.mp3', 16.0, 40.0, -23.0, 56),
    ('cuve-glaciale-v2.mp3', 'cuve-glaciale-v2.mp3', 21.0, 40.0, -23.0, 56),
    ('zone-hublot-v2.mp3', 'zone-hublot-v2.mp3', 56.0, 30.0, -24.0, 48),
    ('zone-conduite-v2.mp3', 'zone-conduite-v2.mp3', 74.0, 30.0, -24.0, 48),
    # Trois de plus le soir même. Le titre Suno reste dans l'écoute ; le nom
    # de fichier est le tiroir où l'oreille les entend : Warm Dark Rest pour
    # la chambre pressurisée, Tension Held pour le temps suspendu (ici en
    # boucle de 30 s pour l'écoute — le jeu, lui, n'en garde que 10,6 s),
    # Quiet Resting Atmosphere pour un lit du hub, qui n'existe pas encore.
    ('zone-chambre-v2.mp3', 'zone-chambre-v2.mp3', 15.0, 30.0, -24.0, 48),
    ('temps-suspendu-v2.mp3', 'temps-suspendu-v2.mp3', 23.0, 30.0, -22.0, 48),
    ('hub.mp3', 'hub.mp3', 62.0, 40.0, -23.0, 56),
    # Deux musiques de plus pour l'accueil (29/11/2026), livrées par le
    # concepteur et tirées au sort avec les autres au lancement. Même coupe
    # que les candidates : la fenêtre de 40 s la plus plate du master
    # (écart-type de l'enveloppe 0,74 dB et 1,21 dB) — mesuré, pas choisi.
    ('sauve-la-terre.mp3', 'sauve-la-terre.mp3', 100.0, 40.0, -22.0, 56),
    ('laboratorio-en-silencio.mp3', 'laboratorio-en-silencio.mp3', 85.0, 40.0, -22.0, 56),
    # La nappe de vapeur : la seule boucle pilotée à la frame par le jeu
    # (setGasLevel). Tout son contenu tient sous 800 Hz — pas un souffle
    # d'aigu — donc 48 kbps suffisent largement. Elle est livrée déjà bouclée
    # et calibrée ; on la garde entière, la lecture reboucle en son milieu
    # (loopStart/loopEnd dans audio.ts) pour éviter les bords fondus.
    ('vapeur-nappe.wav', 'vapeur-nappe.mp3', 0.0, 30.0, -20.0, 48),
    # La texture du temps suspendu (visée du dash) : drone sombre ~141 Hz.
    # La queue silencieuse (10,8 s →) est coupée, le raccord se fait à la
    # lecture. Cible RMS haute (-19) : elle joue sous un monde étouffé.
    ('temps-suspendu.mp3', 'temps-suspendu.mp3', 0.0, 10.6, -19.0, 48),
]

# Ponctuations : découpées sur une attaque repérée à l'analyse (creux → saut de
# 17 à 25 dB), avec un fondu de sortie pour que la coupe ne s'entende pas.
PONCTUATIONS = [
    ('sting-collecte.mp3', 'sting-collecte.mp3', 39.55, 6.0, 2.0, -18.0, 64),
    ('sting-record.mp3', 'sting-record.mp3', 35.55, 8.0, 2.5, -19.0, 64),
    ('fin-de-course.mp3', 'fin-de-course.mp3', 107.25, 11.0, 4.0, -19.0, 64),
]

# Coups taillés au plus court : nom master, sortie, début (s), durée (s),
# crête visée (dBFS), débit. L'éjection est une goutte qui tombe dans l'eau —
# trois prises de hauteurs différentes (562, 604 et 674 Hz de résonance de
# bulle) tirées au sort à chaque impulsion, pour que la répétition ne
# s'entende pas. Chacune est coupée juste après l'extinction de la bulle.
COUPS = [
    ('ejection-1.mp3', 'ejection-1.mp3', 0.0, 0.55, -3.0, 96),
    ('ejection-2.mp3', 'ejection-2.mp3', 0.0, 0.42, -3.0, 96),
    ('ejection-3.mp3', 'ejection-3.mp3', 0.0, 0.75, -3.0, 96),
]

# Bruitages courts : gardés entiers, juste normalisés en crête et allégés.
# Les masters en .wav sont les sons refaits sombres (rien au-dessus de 3 kHz) ;
# les .mp3 restants viennent de Suno. Les versions écartées sont archivées sous
# *-v1-aigu.mp3 / *-v1-jet.mp3, plus référencées.
COURTS = [
    ('gel.wav', 'gel.mp3', -3.0, 80),
    # la floraison chaude qui remplace le jet sous pression (l'ancien master
    # est conservé sous vaporisation-v1-jet.mp3, plus référencé)
    ('vaporisation.wav', 'vaporisation.mp3', -3.0, 80),
    ('condensation.wav', 'condensation.mp3', -4.0, 80),
    ('impact-glace.mp3', 'impact-glace.mp3', -3.0, 80),
    ('goutte-rosee.wav', 'goutte-rosee.mp3', -6.0, 80),
    ('eponge.wav', 'eponge.mp3', -5.0, 80),
    ('souffle-vapeur.wav', 'souffle-vapeur.mp3', -6.0, 80),
    ('vortex-sas.wav', 'vortex-sas.mp3', -5.0, 80),
    ('sting-derniere-impulsion.mp3', 'sting-derniere-impulsion.mp3', -3.0, 80),
]


# Chansons : le morceau ENTIER, stéréo, joué une fois sous une cinématique
# montée dessus (soundtrack.ts, CHANSONS). Rien n'est coupé : les planches
# sont calées sur ses temps, une seconde retirée décalerait tout. Calées à
# la SONIE des musiques de l'accueil, pas à leur RMS : à -22 dBFS RMS comme
# elles, la chanson sortait à -19,6 LUFS intégrés contre -22,7 pour Sauve la
# Terre (ffmpeg ebur128) — ses passages pleins pèsent plus lourd que leurs
# boucles plates. À -25, elle mesure -22,6 LUFS. Crête sous -1 dBFS.
# nom master, sortie, cible RMS (dBFS), débit kbps
CHANSONS = [
    # « A Harmonic Minor », l'ouverture (05/12/2026). Le master est le
    # fichier Suno tel quel (Opus dans un M4A), remis dans un conteneur Ogg
    # sans ré-encodage, pour que soundfile le lise. Elle reste stéréo : le
    # côté (G-D) n'est qu'à 4,3 dB sous le centre (G+D), le mono l'écraserait.
    ('a-harmonic-minor.opus', 'a-harmonic-minor.mp3', -25.0, 128),
]


def lire_mono(nom: str) -> tuple[np.ndarray, int]:
    x, sr = sf.read(os.path.join(SRC, nom), dtype='float64')
    return (x.mean(axis=1) if x.ndim > 1 else x), sr


def fondu(sig: np.ndarray, sr: int, entree: float, sortie: float) -> np.ndarray:
    a = max(1, int(entree * sr))
    b = max(1, int(sortie * sr))
    sig = sig.copy()
    # (n,) ou (n, canaux) : la rampe s'applique à chaque canal
    forme = (-1,) + (1,) * (sig.ndim - 1)
    sig[:a] *= np.linspace(0, 1, a).reshape(forme)
    sig[-b:] *= (np.linspace(1, 0, b) ** 1.5).reshape(forme)
    return sig


def cale_rms(sig: np.ndarray, cible_db: float) -> np.ndarray:
    rms = float(np.sqrt(np.mean(sig ** 2))) + 1e-12
    sig = sig * (10 ** (cible_db / 20) / rms)
    crete = float(np.max(np.abs(sig)))
    if crete > 0.89:  # on ne dépasse pas -1 dBFS
        sig *= 0.89 / crete
    return sig


def cale_crete(sig: np.ndarray, cible_db: float) -> np.ndarray:
    crete = float(np.max(np.abs(sig))) + 1e-12
    return sig * (10 ** (cible_db / 20) / crete)


def encode(sig: np.ndarray, sr: int, debit: int, sortie: str) -> None:
    # (n,) : mono ; (n, 2) : stéréo, entrelacée telle quelle
    pcm = np.clip(sig, -1, 1)
    pcm = (pcm * 32767).astype('<i2')
    enc = lameenc.Encoder()
    enc.set_bit_rate(debit)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1 if pcm.ndim == 1 else pcm.shape[1])
    enc.set_quality(2)
    data = enc.encode(pcm.tobytes()) + enc.flush()
    with open(os.path.join(DST, sortie), 'wb') as f:
        f.write(bytes(data))


def main() -> None:
    os.makedirs(DST, exist_ok=True)
    total = 0
    # une liste de noms sur la ligne de commande restreint la fabrication :
    # ajouter une candidate ne ré-encode pas les vingt autres fichiers
    seulement = {a.removesuffix('.mp3') for a in sys.argv[1:]}

    def voulu(out: str) -> bool:
        return not seulement or out.removesuffix('.mp3') in seulement

    for nom, out, t0, duree, cible, debit in BOUCLES:
        if not voulu(out):
            continue
        x, sr = lire_mono(nom)
        a, b = int(t0 * sr), int((t0 + duree) * sr)
        seg = cale_rms(fondu(x[a:b], sr, 0.04, 0.04), cible)
        encode(seg, sr, debit, out)
        taille = os.path.getsize(os.path.join(DST, out))
        total += taille
        print(f'boucle    {out:30s} {duree:5.1f} s  {taille/1024:6.0f} ko')
    for nom, out, t0, duree, fin, cible, debit in PONCTUATIONS:
        if not voulu(out):
            continue
        x, sr = lire_mono(nom)
        a, b = int(t0 * sr), int((t0 + duree) * sr)
        seg = cale_rms(fondu(x[a:b], sr, 0.01, fin), cible)
        encode(seg, sr, debit, out)
        taille = os.path.getsize(os.path.join(DST, out))
        total += taille
        print(f'ponctuat. {out:30s} {duree:5.1f} s  {taille/1024:6.0f} ko')
    for nom, out, t0, duree, cible, debit in COUPS:
        if not voulu(out):
            continue
        x, sr = lire_mono(nom)
        a, b = int(t0 * sr), int((t0 + duree) * sr)
        seg = cale_crete(fondu(x[a:b], sr, 0.002, 0.05), cible)
        encode(seg, sr, debit, out)
        taille = os.path.getsize(os.path.join(DST, out))
        total += taille
        print(f'coup      {out:30s} {duree:5.2f} s  {taille/1024:6.0f} ko')
    for nom, out, cible, debit in COURTS:
        if not voulu(out):
            continue
        x, sr = lire_mono(nom)
        seg = cale_crete(fondu(x, sr, 0.004, 0.03), cible)
        encode(seg, sr, debit, out)
        taille = os.path.getsize(os.path.join(DST, out))
        total += taille
        print(f'bruitage  {out:30s} {len(x)/sr:5.1f} s  {taille/1024:6.0f} ko')
    for nom, out, cible, debit in CHANSONS:
        if not voulu(out):
            continue
        x, sr = sf.read(os.path.join(SRC, nom), dtype='float64')
        # fondus de 10 et 50 ms : ni clic au départ, ni coupe sèche à la fin
        seg = cale_rms(fondu(x, sr, 0.01, 0.05), cible)
        encode(seg, sr, debit, out)
        taille = os.path.getsize(os.path.join(DST, out))
        total += taille
        print(f'chanson   {out:30s} {len(x)/sr:5.1f} s  {taille/1024:6.0f} ko')
    print(f'\ntotal embarqué : {total/1024/1024:.2f} Mo')


if __name__ == '__main__':
    main()
