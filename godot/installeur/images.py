"""Les quatre images de la bibliothèque Steam, tirées d'une capture du vrai jeu.
   python3 images.py capture-1920x1200.png   (la goutte au milieu, sans l'affichage)"""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ici = pathlib.Path(__file__).parent; sortie = ici / "images"
police = next((ici.parent / "jeu/polices").glob("*ichroma*"))
vue = Image.open(sys.argv[1]).convert("RGB")

def titre(im, x, y, corps, ombre=True):
    grand, petit = ImageFont.truetype(str(police), corps), ImageFont.truetype(str(police), round(corps * 0.36))
    if ombre:  # le titre doit se lire aussi sur un sol clair
        o = Image.new("RGBA", im.size); d = ImageDraw.Draw(o)
        d.text((x, y), "SUJET 21", font=grand, fill=(0, 6, 18, 255), anchor="mm")
        for _ in range(3): im.alpha_composite(o.filter(ImageFilter.GaussianBlur(corps * 0.12)))
    d = ImageDraw.Draw(im)
    d.text((x, y), "SUJET 21", font=grand, fill=(232, 244, 255, 255), anchor="mm")
    d.text((x, y + corps * 0.86), "EN 3D", font=petit, fill=(98, 182, 232, 255), anchor="mm")

def nuit(im, haut):  # un fondu sombre vers le bas, sous le titre
    l, h = im.size; m = Image.new("L", (1, h))
    for y in range(h): m.putpixel((0, y), int(225 * max(0.0, min(1.0, (y - haut) / (h * 0.24))) ))
    im.paste((3, 8, 20, 255), (0, 0), m.resize((l, h)))

j = vue.crop((582, 60, 1342, 1200)).resize((600, 900), Image.LANCZOS).convert("RGBA"); nuit(j, 520); titre(j, 300, 730, 78); j.convert("RGB").save(sortie / "jaquette.png")
b = vue.crop((0, 200, 1920, 1097)).resize((920, 430), Image.LANCZOS).convert("RGBA"); nuit(b, 235); titre(b, 460, 335, 74); b.convert("RGB").save(sortie / "bandeau.png")
vue.crop((0, 270, 1920, 890)).save(sortie / "banniere.png")
g = Image.new("RGBA", (640, 220)); titre(g, 320, 85, 84, False); g.save(sortie / "titre.png")
