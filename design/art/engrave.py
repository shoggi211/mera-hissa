"""Draws the Mera Hissa pictures: models an object in Blender, then prints it like a hand-tinted banknote engraving.
Run: blender -b --factory-startup -P engrave.py -- OUT_DIR [scene ...]"""
import bpy, sys, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Euler
A = sys.argv[sys.argv.index('--')+1:]; OUT = A[0]; ONLY = A[1:]
TMP = os.path.join(OUT, '_tmp'); os.makedirs(TMP, exist_ok=True)
INK = (0x33,0x0b,0x2a)
hexc = lambda h: tuple(int(h[i:i+2],16) for i in (0,2,4))
MATS = {}; SCALE = 6.0; SUN = None

def reset():
    global SUN
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.render.film_transparent = True
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value = .32
    l = bpy.data.lights.new('sun','SUN'); l.energy = 3.1; l.angle = .05
    SUN = bpy.data.objects.new('sun', l); SUN.rotation_euler = Euler((math.radians(36), math.radians(-24), 0)); s.collection.objects.link(SUN)
    random.seed(4); np.random.seed(4)

def mat(color, mode='z', mult=1., cross=None, gain=1.):
    """color: hex, or None for the ground (shadow lines only). mode: which way the engraved lines run."""
    key = (color,mode,mult,cross,gain)
    if key in MATS: return MATS[key]['m']
    m = bpy.data.materials.new(str(len(MATS)+1)); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); dif = N('ShaderNodeBsdfDiffuse'); dif.inputs[0].default_value = (.8,.8,.8,1)
    tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sp.inputs[0])
    def math_(op,a,b=None):
        n = N('ShaderNodeMath'); n.operation = op
        for i,v in enumerate((a,b)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    X,Y,Z = sp.outputs
    def coord(md):
        if md in 'xyz' and len(md)==1: v = {'x':X,'y':Y,'z':Z}[md]
        elif md=='d': v = math_('ADD', math_('MULTIPLY',X,.7), math_('MULTIPLY',Z,.7))
        elif md=='dy': v = math_('ADD', math_('MULTIPLY',X,.7), math_('MULTIPLY',Y,.7))
        elif md=='rad': v = math_('SQRT', math_('ADD', math_('MULTIPLY',X,X), math_('MULTIPLY',Y,Y)))
        elif md=='ang': v = math_('MULTIPLY', math_('ARCTAN2',Y,X), .8)
        return math_('ADD', math_('MULTIPLY', v, 150/SCALE*mult), 500.)
    cx = cross or {'z':'d','x':'z','y':'x','rad':'ang','ang':'rad','d':'z','dy':'x'}[mode]
    comb = N('ShaderNodeCombineXYZ'); L(coord(mode), comb.inputs[0]); L(coord(cx), comb.inputs[1])
    eh = N('ShaderNodeEmission'); L(comb.outputs[0], eh.inputs[0])
    ei = N('ShaderNodeEmission'); ei.inputs[0].default_value = (len(MATS)+1,0,0,1)
    oi = N('ShaderNodeObjectInfo'); ci = N('ShaderNodeCombineXYZ'); ci.inputs[0].default_value = len(MATS)+1; L(oi.outputs['Object Index'], ci.inputs[1]); L(ci.outputs[0], ei.inputs[0])
    ge = N('ShaderNodeNewGeometry'); vm = N('ShaderNodeVectorMath'); vm.operation='ADD'; vm.inputs[1].default_value=(2,2,2); L(ge.outputs['Normal'], vm.inputs[0])
    en = N('ShaderNodeEmission'); L(vm.outputs[0], en.inputs[0])
    MATS[key] = dict(m=m,out=out,id=len(MATS)+1,color=color,gain=gain,p=dict(light=dif,hatch=eh,id=ei,normal=en)); return m

IDX = [0]
def add(o, m, bevel=0, smooth=True, seg=3):
    if o.name not in bpy.context.scene.collection.objects and not o.users_collection: bpy.context.scene.collection.objects.link(o)
    IDX[0] += 1; o.pass_index = IDX[0]
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b','BEVEL'); b.width = bevel; b.segments = seg; b.limit_method='ANGLE'
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth = True
        if not bevel and o.name[0]!='b' and o.name[0]!='p': o.data.set_sharp_from_angle(angle=.7)
    return o
def apply_scale(o):
    o.data.transform(Matrix.Diagonal((*o.scale,1))); o.scale=(1,1,1)
def box(sz, loc, m, rot=(0,0,0), bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o=bpy.context.object; o.scale=sz; apply_scale(o); return add(o,m,bevel)
def cyl(r,h,loc,m,rot=(0,0,0),bevel=0,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=96, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); return add(bpy.context.object,m,bevel)
def ball(r,loc,m,sc=(1,1,1),rot=(0,0,0)):
    v,f=sphere_data(); o=mesh('b',v,f); o.data.transform(Matrix.Diagonal((r*sc[0],r*sc[1],r*sc[2],1))); o.location=loc; o.rotation_euler=rot; return add(o,m)
_S=[]
def sphere_data(a=40,b=20):
    if not _S:
        v=[(math.sin(math.pi*j/b)*math.cos(2*math.pi*i/a),math.sin(math.pi*j/b)*math.sin(2*math.pi*i/a),math.cos(math.pi*j/b)) for i in range(a) for j in range(b+1)]
        _S.extend((v,[(i*(b+1)+j,i*(b+1)+j+1,((i+1)%a)*(b+1)+j+1,((i+1)%a)*(b+1)+j) for i in range(a) for j in range(b)]))
    return _S
def ring(R,r,loc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=128, minor_segments=24, major_radius=R, minor_radius=r, location=loc, rotation=rot); return add(bpy.context.object,m)
def mesh(name,v,f): 
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update(); o=bpy.data.objects.new(name,d); bpy.context.scene.collection.objects.link(o); return o
def lathe(prof, loc, m, rot=(0,0,0), n=128):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1):
            a=i*k+j;b=((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    o=mesh('lathe',v,f); o.location=loc; o.rotation_euler=rot; return add(o,m)
def tube(pts,r,m,closed=False,taper=None):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius = 1 if taper is None else taper[i]
    s.use_endpoint_u=True; s.order_u=3; s.use_cyclic_u=closed; s.resolution_u=12
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.select_set(False); return add(o,m)
def text(s,size,loc,m,rot=(0,0,0),ext=.03,font='C:/Windows/Fonts/Nirmala.ttc'):
    c=bpy.data.curves.new('x','FONT'); c.body=s; c.size=size; c.extrude=ext; c.bevel_depth=.006; c.align_x='CENTER'; c.align_y='CENTER'
    for fnt in (font,'C:/Windows/Fonts/seguisb.ttf'):
        try: c.font=bpy.data.fonts.load(fnt); break
        except Exception: pass
    o=bpy.data.objects.new('x',c); o.location=loc; o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.select_set(False); return add(o,m,smooth=False)
def parent(objs, loc=(0,0,0), rot=(0,0,0)):
    M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()
    for o in objs: o.matrix_basis = M @ o.matrix_basis
def ground(z=0,size=60): 
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0,0,z)); return add(bpy.context.object, mat(None,'y',1.0,'dy'))
def camera(target, az, el, scale, w, h):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    o.location=Vector(target)+d*30; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); c.clip_end=200
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100

def shoot(name):
    s=bpy.context.scene; cy=s.cycles; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='32'
    s.view_settings.view_transform='Raw' if 'Raw' in s.view_settings.bl_rna.properties['view_transform'].enum_items else 'Standard'
    try:
        p=bpy.context.preferences.addons['cycles'].preferences
        for t in ('OPTIX','CUDA'):
            try: p.compute_device_type=t; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; cy.device='GPU'; break
            except Exception: pass
    except Exception: pass
    buf={}
    for ps in ('light','hatch','id','normal'):
        for k in MATS.values(): k['m'].node_tree.links.new(k['p'][ps].outputs[0], k['out'].inputs[0])
        cy.samples = 64 if ps=='light' else 1; cy.use_denoising = False; cy.use_adaptive_sampling=False
        cy.pixel_filter_type='BOX'; cy.filter_width = 1.0 if ps=='light' else .01; cy.max_bounces = 3
        f=os.path.join(TMP,f'{name}_{ps}.exr'); s.render.filepath=f; bpy.ops.render.render(write_still=True)
        im=bpy.data.images.load(f); im.colorspace_settings.name='Non-Color'; w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); buf[ps]=a.reshape(h,w,4)[::-1].copy(); bpy.data.images.remove(im)
    np.savez_compressed(os.path.join(TMP,name+'.npz'), colors=np.array([[0,0,0,0,1]]+[[*(hexc(k['color']) if k['color'] else (0,0,0)), 1 if k['color'] else 0, k['gain']] for k in MATS.values()],np.float32), **buf)
    print('SHOT',name)

SCENES={}
def scene(f): SCENES[f.__name__]=f; return f

# ---- colours ----
TEAL,TEAL2='0f7a72','0a5a58'; BRASS='e9a21b'; ROSE='e8437a'; MARI='f58a07'; MARI2='ffb81c'; PAPER='fff6dc'; RED='d62a1e'; LEAF='3f8f3a'; NIGHT='4a2145'; SKY='9fd3e6'; PINK='ffc2cf'

def flower(loc, r, m1, m2, rot, n=8):
    objs=[]
    for i in range(n):
        a=2*math.pi*i/n; objs.append(ball(r*.42,(math.cos(a)*r*.62,math.sin(a)*r*.62,0),m1,(1,.62,.22),(0,0,a)))
    objs.append(ball(r*.3,(0,0,.02),m2,(1,1,.5))); parent(objs,loc,rot); return objs
def marigold(loc, r, m, rot=(0,0,0)):
    objs=[]
    for lay,(rr,z,n,s) in enumerate(((.78,0,13,.34),(.6,.2,11,.33),(.4,.36,8,.3),(.17,.46,5,.26))):
        for i in range(n):
            a=2*math.pi*(i+lay*.5)/n+random.uniform(-.08,.08); objs.append(ball(r*s,(math.cos(a)*r*rr,math.sin(a)*r*rr,r*z),m,(1,.75,.5),(0,-.5+lay*.1,a)))
    parent(objs,loc,rot); return objs
def certificate(w,h,loc,rot,seal=RED,tint=PAPER):
    P=mat(tint,'d',.8,gain=.55); I=mat(NIGHT,'x'); objs=[box((w,.03,h),(0,0,0),P,bevel=.005)]
    def fr(k,t):
        W,H=w*k,h-(w-w*k)
        for x,z,a,b in ((0,H/2,W,t),(0,-H/2,W,t),(-W/2,0,t,H),(W/2,0,t,H)): objs.append(box((a+t if a==W else a,.02,b),(x,-.018,z),I,bevel=0))
    fr(.9,.035); fr(.82,.012)
    objs.append(box((w*.5,.02,.07),(0,-.018,h*.27),I,bevel=0))
    for i,k in enumerate((.6,.6,.42)): objs.append(box((w*k,.02,.022),(-(w*.6-w*k)/2,-.018,h*.12-i*.13),I,bevel=0))
    objs.append(cyl(.13,.03,(w*.24,-.03,-h*.25),mat(seal,'x'),(math.pi/2,0,0)))
    parent(objs,loc,rot); return objs

@scene
def trunk():
    global SCALE; SCALE=6.6; reset()
    T,T2=mat(TEAL,'z'),mat(TEAL2,'x'); B=mat(BRASS,'x',1.1); IN=mat(NIGHT,'z',gain=1.25)
    W,D,H,t=3.7,2.1,1.55,.09
    box((W,t,H),(0,-D/2,H/2),T); box((W,t,H),(0,D/2,H/2),T); box((t,D,H),(-W/2,0,H/2),T2); box((t,D,H),(W/2,0,H/2),T2); box((W,D,t),(0,0,.06),IN)
    for x in (-W/2,W/2):
        for y in (-D/2,D/2): box((.2,.2,H+.05),(x,y,H/2),B,bevel=.05)
    for z in (.1,H-.06): box((W+.12,.14,.13),(0,-D/2-.02,z),B); box((.14,D+.1,.13),(W/2+.02,0,z),B); box((.14,D+.1,.13),(-W/2-.02,0,z),B)
    box((W+.1,.12,.11),(0,D/2,H-.05),B)
    # lid, tipped back
    lid=[box((W+.06,D,.1),(0,-D/2,.36),T),box((W+.06,.1,.4),(0,-D,.18),T),box((.1,D,.4),(-W/2,-D/2,.18),T2),box((.1,D,.4),(W/2,-D/2,.18),T2),box((W-.1,D-.1,.02),(0,-D/2,.3),mat(PINK,'x',.9,gain=.8))]
    for x in (-W/2,W/2): lid.append(box((.16,D+.1,.13),(x,-D/2,.02),B))
    lid.append(box((W+.16,.15,.14),(0,-D,.02),B))
    for x in (-1.15,0,1.15): lid+=flower((x,-D*.5,.285),.42 if x==0 else .3,mat(ROSE,'rad',.9),mat(BRASS,'rad'),(math.pi,0,0))
    parent(lid,(0,D/2+.02,H),(math.radians(-104),0,0))
    # painted front
    for x,r in ((-1.08,.34),(1.08,.34)): flower((x,-D/2-.06,.8),r,mat(ROSE,'rad',.9),mat(BRASS,'rad'),(math.pi/2,0,0))
    G=mat(LEAF,'x')
    for x in (-1.08,1.08):
        for a in (.5,2.64,-.5,-2.64): ball(.17,(x+math.cos(a)*.5,-D/2-.05,.8+math.sin(a)*.36),G,(1,.2,.42),(0,-a,0))
    box((.4,.08,.5),(0,-D/2-.09,H-.22),B); cyl(.17,.1,(0,-D/2-.16,H-.5),B,(math.pi/2,0,0),.02); cyl(.05,.12,(0,-D/2-.2,H-.48),mat(NIGHT,'z'),(math.pi/2,0,0))
    # inside
    certificate(1.55,1.25,(-.62,.45,H+.38),(math.radians(-14),math.radians(-7),math.radians(4)))
    certificate(1.55,1.25,(.7,.62,H+.3),(math.radians(-16),math.radians(9),math.radians(-5)),tint=PINK)
    certificate(1.5,1.2,(.1,.02,H+.2),(math.radians(-13),math.radians(2),0),tint='dff0cf')
    for x,y,a,c in ((-1.35,-.35,12,PAPER),(1.42,-.25,-14,PAPER)):
        q=[cyl(.15,1.5,(0,0,0),mat(c,'z',1.,gain=.7),bevel=.02),cyl(.162,.12,(0,0,.1),mat(RED,'z'))]; parent(q,(x,y,H+.05),(math.radians(-8),math.radians(a),0))
    # marigold string over the front edge
    n=15
    for i in range(n):
        u=i/(n-1); x=-1.75+3.5*u; z=H+.1-.52*math.sin(math.pi*u)**.8 if 0<u<1 else H+.12
        marigold((x,-D/2-.22,z),.19,mat(MARI if i%2 else MARI2,'rad',1.1),(math.pi/2+random.uniform(-.3,.2),random.uniform(-.3,.3),0))
    for x,y in ((-2.15,-1.75),(-1.75,-2.0),(2.2,-1.6)): marigold((x,y,.12),.23,mat(MARI if x<-2 else MARI2,'rad',1.1),(.35,.1,0))
    ground(); camera((.1,0,1.62),17,17,SCALE,1450,1330); shoot('trunk')

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'objects.py'),encoding='utf-8').read()) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'objects.py')) else None
for n,f in SCENES.items():
    if not ONLY or n in ONLY: f()
