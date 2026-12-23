"""Le moteur du film d'ouverture : des scènes 3D écrites en GLSL (une par
fichier de plans/), rendues image par image, hors temps réel.

POURQUOI PAS BLENDER, NI LE TEMPS RÉEL DU JEU. Cycles sur un processeur
sans carte graphique demanderait des dizaines de secondes par image, et il
en faut plus de quatre mille ; ces scènes jouées en direct dans le navigateur coûteraient
des minutes de compilation sous Windows (Direct3D) et satureraient l'iPad.
Un film, lui, est le même partout. Les rayons sont donc lancés ici, dans
des shaders de fragment exécutés par Mesa (llvmpipe) : une à trois secondes
par image en 1920 × 800, flou de mouvement et anticrénelage compris.

Une image est la MOYENNE de plusieurs sous-images, chacune décalée d'une
fraction de pixel et d'une fraction de l'obturation : le flou de bougé et
le lissage viennent ensemble. L'image reste en lumière linéaire jusqu'au
développement (halo, courbe de film, vignette, grain), le même pour tous
les plans : c'est lui qui en fait un seul film.
"""
import math
import os
import re
import sys

os.environ.setdefault('EGL_PLATFORM', 'surfaceless')
os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE', '1')
os.environ.setdefault('GALLIUM_DRIVER', 'llvmpipe')

import moderngl  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

Image.MAX_IMAGE_PIXELS = None
ICI = os.path.dirname(os.path.abspath(__file__))
TEXTURES = os.environ.get('FILM_TEXTURES', '/tmp/film3d/textures')

FPS = 24
OBTURATION = 0.5  # 180 degrés, comme au cinéma

VS = '#version 330\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'

POST_REDUIT = '''#version 330
uniform sampler2D src; uniform vec2 px; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy*2.*px; vec3 c=vec3(0);
 for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float w=(x==0||x==1?3.:1.)*(y==0||y==1?3.:1.);
  c+=w*min(texelFetch(src,clamp(ivec2(gl_FragCoord.xy)*2+ivec2(x,y),ivec2(0),textureSize(src,0)-1),0).rgb,vec3(60.));}
 o=vec4(c/64.,1);}'''

POST_FLOU = '''#version 330
uniform sampler2D src; uniform vec2 dir; uniform int n; uniform float sigma; out vec4 o;
void main(){ ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(src,0)-1; vec3 c=vec3(0);float s=0.;
 for(int i=-n;i<=n;i++){float w=exp(-.5*float(i*i)/(sigma*sigma));
  c+=w*texelFetch(src,clamp(p+ivec2(dir)*i,ivec2(0),m),0).rgb;s+=w;} o=vec4(c/s,1);}'''

POST_FINAL = '''#version 330
uniform sampler2D src,b0,b1,b2,b3,trait; uniform vec2 R; uniform float halo,expo,graine,noir,blanc;
out vec4 o;
vec3 aces(vec3 v){ // Hill, ajustement de la courbe RRT+ODT
 v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;
 vec3 a=v*(v+.0245786)-.000090537, b=v*(.983729*v+.4329510)+.238081; v=a/b;
 return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+graine*.137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ vec2 u=gl_FragCoord.xy/R, d=u-.5; float r2=dot(d*vec2(1,.7),d*vec2(1,.7));
 // une aberration chromatique d'objectif, nulle au centre
 vec2 e=d*r2*.006;
 vec3 c=vec3(texture(src,u+e).r,texture(src,u).g,texture(src,u-e).b);
 c/=max(1.-max(c.r,max(c.g,c.b))/8.,.02);           // on rend l'éclat retenu
 vec3 b=texture(b0,u).rgb*.30+texture(b1,u).rgb*.27+texture(b2,u).rgb*.24+texture(b3,u).rgb*.19;
 c=mix(c,b,halo)+texture(trait,u).rgb*vec3(.35,.6,1.)*halo*.55;
 c*=expo*(1.-1.15*r2); c=aces(c);
 c=mix(c,vec3(.965),blanc)*(1.-noir);
 c=pow(c,vec3(1./2.2));
 float g=(h(gl_FragCoord.xy)+h(gl_FragCoord.xy+71.7)-1.);
 c+=g*mix(.010,.006,dot(c,vec3(.333)));
 o=vec4(c,1);}'''


class Moteur:
    def __init__(self, L=1920, H=800):
        self.L, self.H = L, H
        self.ctx = moderngl.create_standalone_context(backend='egl')
        self.tri = self.ctx.buffer(np.array([-1, -1, 3, -1, -1, 3], 'f4'))
        self.progs, self.tex = {}, {}
        mk = lambda l, h, d='f2': self._cible(l, h, d)
        tx = [self.ctx.texture((L, H), 4, dtype='f4') for _ in range(2)]
        for t in tx:
            t.filter = (moderngl.LINEAR, moderngl.LINEAR)
            t.repeat_x = t.repeat_y = False
        self.acc = self.ctx.framebuffer(tx)
        self.niv = []
        l, h = L, H
        for _ in range(6):
            l, h = max(1, l // 2), max(1, h // 2)
            self.niv.append((mk(l, h), mk(l, h)))
        self.fin = self.ctx.framebuffer([self.ctx.texture((L, H), 3)])
        self.p_red = self._prog(POST_REDUIT)
        self.p_flou = self._prog(POST_FLOU)
        self.p_fin = self._prog(POST_FINAL)

    def _cible(self, l, h, d):
        t = self.ctx.texture((l, h), 4, dtype=d)
        t.filter = (moderngl.LINEAR, moderngl.LINEAR)
        t.repeat_x = t.repeat_y = False
        return self.ctx.framebuffer([t])

    def _prog(self, fs):
        p = self.ctx.program(vertex_shader=VS, fragment_shader=fs)
        return p, self.ctx.vertex_array(p, [(self.tri, '2f', 'p')])

    def texture(self, nom):
        if nom not in self.tex:
            im = Image.open(os.path.join(TEXTURES, nom)).convert('RGB').transpose(Image.FLIP_TOP_BOTTOM)
            t = self.ctx.texture(im.size, 3, im.tobytes(), alignment=1)
            t.build_mipmaps()
            t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
            t.repeat_y = False
            self.tex[nom] = t
        return self.tex[nom]

    def plan(self, nom):
        if nom not in self.progs:
            com = open(os.path.join(ICI, 'commun.glsl')).read()
            src = open(os.path.join(ICI, 'plans', nom + '.glsl')).read()
            while '#inclus' in src:
                src = re.sub(r'#inclus (\S+)', lambda m: open(os.path.join(ICI, m[1])).read(), src)
            texs = re.findall(r'uniform sampler2D (\w+); *// *(\S+)', src)
            fs = '#version 330\n' + com + '\n#line 1\n' + src + '''
void main(){ vec2 u=(2.*(gl_FragCoord.xy+JIT)-R)/R.y; vec3 c=plan(u,T);
 if(any(isnan(c))||any(isinf(c)))c=vec3(0); c=max(c,0.);
 // deux moyennes : la vraie, pour le halo, et une où l'éclat est retenu, pour
 // l'image. Sans elle, un bord en plein soleil restait en escalier : une seule
 // sous-image très lumineuse suffisait à blanchir tout le pixel.
 sortie=vec4(c*POIDS,1); doux=vec4(c/(1.+max(c.r,max(c.g,c.b))/8.)*POIDS,1); }'''
            self.progs[nom] = (*self._prog(fs), texs)
        return self.progs[nom]

    def _dyn(self, nom, t):
        """Une texture calculée pour l'instant t (le compte à rebours)."""
        import compteur
        im = compteur.image(t)
        if nom not in self.tex:
            self.tex[nom] = self.ctx.texture(im.size, 3)
            self.tex[nom].filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR)
            self.tex[nom].repeat_x = self.tex[nom].repeat_y = False
            self.tex[nom].vieux = None
        tx = self.tex[nom]
        if tx.extra != id(im):
            tx.write(im.transpose(Image.FLIP_TOP_BOTTOM).tobytes(), alignment=1)
            tx.build_mipmaps()
            tx.extra = id(im)
        return tx

    def image(self, couches, t, n=4, graine=0, halo=.16, expo=1., noir=0., blanc=0.):
        """Une image du film à l'instant t (s). `couches` : [(plan, poids)]."""
        ctx = self.ctx
        self.acc.use()
        ctx.clear(0, 0, 0, 1)
        ctx.enable(moderngl.BLEND)
        ctx.blend_func = moderngl.ONE, moderngl.ONE
        for nom, poids in couches:
            if poids <= 0:
                continue
            p, vao, texs = self.plan(nom)
            for i, (u, fich) in enumerate(texs):
                (self._dyn(u, t) if fich == 'compteur' else self.texture(fich)).use(i)
                if u in p:
                    p[u] = i
            for k in range(n):
                # une suite à faible discrépance : les échantillons se répartissent
                a, b, c = ((.5 + (k + 1 + graine * n) * g) % 1. for g in (.7548776662, .5698402910, .6180339887))
                # filtre en tente, large d’un pixel à peine : plus large, une étoile
                # qui file se dessinait en « v », un point par sous-image
                tente = lambda x: .75 * ((math.sqrt(2 * x) - 1) if x < .5 else (1 - math.sqrt(2 - 2 * x)))
                val = {'R': (self.L, self.H), 'JIT': (tente(a), tente(b)), 'GR': c + graine * .618,
                       'T': t + ((k + c) / n - .5) * OBTURATION / FPS, 'POIDS': poids / n}
                for u, v in val.items():
                    if u in p:
                        p[u] = v
                vao.render()
        ctx.disable(moderngl.BLEND)
        # le halo : cinq réductions de moitié, chacune floutée, et un trait
        # horizontal d'objectif anamorphique tiré du troisième niveau
        src = self.acc.color_attachments[0]
        for a, b in self.niv:
            a.use(); src.use(0); self.p_red[0]['src'] = 0; self.p_red[1].render()
            src = a.color_attachments[0]
        for a, b in self.niv[1:]:
            self._flou(a, b, 6, 2.6)
        a, b = self.niv[2]
        self.trait = getattr(self, 'trait', None) or self._cible(*a.size, 'f2')
        self._passe(b, a.color_attachments[0], (1, 0), 60, 26.)
        self._passe(self.trait, b.color_attachments[0], (0, 1), 1, .6)
        self.fin.use()
        p, vao = self.p_fin
        for i, (u, tx) in enumerate([('src', self.acc.color_attachments[1])] +
                                    [(f'b{k}', self.niv[k + 1][0].color_attachments[0]) for k in range(4)] +
                                    [('trait', self.trait.color_attachments[0])]):
            tx.use(i); p[u] = i
        for u, v in dict(R=(self.L, self.H), halo=halo, expo=expo, graine=float(graine % 997), noir=noir, blanc=blanc).items():
            p[u] = v
        vao.render()
        d = self.fin.read(components=3, alignment=1)
        return np.frombuffer(d, 'u1').reshape(self.H, self.L, 3)[::-1]

    def _passe(self, cible, tex, sens, n, sigma):
        cible.use(); tex.use(0)
        p, vao = self.p_flou
        p['src'] = 0; p['dir'] = sens; p['n'] = n; p['sigma'] = sigma
        vao.render()

    def _flou(self, a, b, n, sigma):
        self._passe(b, a.color_attachments[0], (1, 0), n, sigma)
        self._passe(a, b.color_attachments[0], (0, 1), n, sigma)
