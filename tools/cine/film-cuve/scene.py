"""Ce que tous les plans du laboratoire partagent."""

from chemins import FILM
from base import *
from cuisson import regle
from volume import *
from labo import etat
import kit


def ouvre(spp=10, L=1440, H=604, fichier=FILM + "/labo_f.blend"):
    bpy.ops.wm.open_mainfile(filepath=fichier)
    sc = bpy.context.scene
    c = sc.cycles
    c.samples = spp
    c.use_adaptive_sampling = False
    sc.render.resolution_x = L
    sc.render.resolution_y = H
    c.seed = 1
    c.use_animated_seed = True
    # les lampes invisibles n'éclairent que le décor : dans le verre et l'eau on ne voit que de vrais luminaires
    k = bpy.data.collections.new("recoit")
    sc.collection.children.link(k)
    for n in ("decor",):
        k.objects.link(bpy.data.objects[n])
    for o in bpy.data.objects:
        if o.type == "LIGHT":
            o.light_linking.receiver_collection = k
    ambiance()
    return sc


def ambiance(br=0.022, c=(0.018, 0.055, 0.08)):
    regle("brume", br)
    for m in bpy.data.materials:
        if m.use_nodes and "c_brume" in m.node_tree.nodes:
            m.node_tree.nodes["c_brume"].inputs[0].default_value = c + (1,)


CALME = dict(A=0.30, C=3.5, E=1.4, R0=0, R1=0, R2=0)
