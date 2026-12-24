# The other pictures. Loaded by engrave.py.
STEEL='c9d6d8'
def coin_stack(n,name):
    global SCALE; SCALE=5.2; reset(); th=.2; R=.95
    x=y=0
    for i in range(n):
        x,y=random.uniform(-.07,.07),random.uniform(-.07,.07); m=mat(BRASS if i%2 else MARI2,'ang',1.6,cross='z')
        lathe([(0,0),(R-.03,0),(R,.03),(R,th-.03),(R-.03,th),(R-.12,th),(R-.14,th-.03),(0,th-.03)],(x,y,i*th),m)
    q=mat(RED,'x'); top=n*th; s=lambda pts:tube([(a*.62+x,b*.8+y,top) for a,b in pts],.055,q)
    s([(-.55,.62),(0,.62),(.6,.62)]); s([(-.55,.24),(0,.24),(.6,.24)]); s([(-.55,.62),(-.05,.62),(.36,.56),(.36,-.02),(-.05,-.12),(-.5,-.12)]); s([(-.42,-.12),(0,-.42),(.42,-.78)])
    ground(); camera((0,0,1.6),0,24,SCALE,1000,1000); shoot(name)
@scene
def coins5(): coin_stack(5,'coins5')
@scene
def coins10(): coin_stack(10,'coins10')
@scene
def coins15(): coin_stack(15,'coins15')

@scene
def mic():
    global SCALE; SCALE=5.4; reset()
    S=mat(STEEL,'x',1.); K=mat(NIGHT,'z'); B=mat(BRASS,'z',1.1); T=mat(TEAL,'z')
    prof=lambda s=1.:[(max(0,.98*s*math.sin(math.pi*i/40)**.42),-1.22*s*math.cos(math.pi*i/40)) for i in range(41)]
    head=[lathe(prof(.93),(0,0,0),K)]
    for k in range(-5,6):
        a=-math.pi/2+k*.27; head.append(tube([(r*math.cos(a),r*math.sin(a),z) for r,z in prof()[2:-2]],.062,S))
    for z,h in ((0,.36),): head.append(lathe([(1.0,-h/2),(1.07,-h/2+.04),(1.07,h/2-.04),(1.0,h/2)],(0,0,z),B))
    head+=flower((0,-1.12,0),.2,mat(ROSE,'rad'),mat(PAPER,'rad'),(math.pi/2,0,0))
    head.append(lathe([(0,1.1),(.42,1.12),(.46,1.2),(.3,1.3),(0,1.33)],(0,0,0),B))
    parent(head,(0,0,3.05),(math.radians(-10),math.radians(-9),0))
    tube([(-1.24,0,3.0),(-1.24,0,2.2),(-.9,0,1.62),(0,0,1.45),(.9,0,1.62),(1.24,0,2.2),(1.24,0,3.0)],.085,B)
    for x in (-1.2,1.2): cyl(.2,.22,(x,0,3.02),B,(0,math.pi/2,0),.03)
    cyl(.12,1.3,(0,0,.9),S); lathe([(.24,1.3),(.3,1.34),(.3,1.5),(.2,1.56)],(0,0,0),B)
    lathe([(0,.62),(.2,.6),(.3,.46),(.62,.34),(1.05,.26),(1.12,.16),(1.12,.0)],(0,0,0),T); ring(1.12,.06,(0,0,.06),B)
    ground(); camera((.1,0,2.2),10,10,SCALE,1150,1300); shoot('mic')

@scene
def inkpot():
    global SCALE; SCALE=5.3; reset()
    G=mat(TEAL,'z'); B=mat(BRASS,'z'); P=mat(PAPER,'x',gain=.6); K=mat(NIGHT,'rad')
    lathe([(0,0),(1.0,0),(1.12,.1),(1.14,.85),(1.0,1.12),(.6,1.28),(.5,1.34),(.5,1.5)],(0,0,0),G)
    lathe([(.5,1.46),(.62,1.48),(.64,1.62),(.5,1.68),(.42,1.66),(.4,1.5),(0,1.5)],(0,0,0),B); cyl(.4,.02,(0,0,1.54),K)
    lathe([(1.165,.24),(1.165,.76)],(0,0,0),mat(PAPER,'ang',.8,cross='z',gain=.6))
    flower((0,-1.2,.5),.22,mat(ROSE,'rad'),mat(BRASS,'rad'),(math.pi/2,0,0))
    pen=[lathe([(0,3.7),(.05,3.68),(.1,3.3),(.13,2.2),(.15,1.25),(.13,1.1)],(0,0,0),mat(ROSE,'z')),lathe([(.13,1.12),(.15,1.05),(.14,.8),(.1,.72)],(0,0,0),B),lathe([(.1,.75),(.12,.55),(.07,.25),(0,.0)],(0,0,0),mat(STEEL,'z'))]
    parent(pen,(-.2,0,.95),(math.radians(-8),math.radians(27),0))
    ball(.3,(1.75,-1.0,.0),mat(NIGHT,'z'),(1,1,.12)); ball(.12,(2.2,-.8,.0),mat(NIGHT,'z'),(1,1,.15))
    ground(); camera((.75,0,2.0),8,20,SCALE,1200,1200); shoot('inkpot')

@scene
def specs():
    global SCALE; SCALE=5.6; reset()
    C=mat(RED,'x',1.); PG=mat(PAPER,'z',1.5,gain=.9); B=mat(BRASS,'x'); G=mat('d5f0f2','d',.7,gain=.45)
    bk=[box((3.9,2.7,.09),(0,0,.05),C,bevel=.03),box((3.7,2.55,.5),(-.02,.02,.34),PG,bevel=.01),box((3.9,2.7,.09),(0,0,.64),C,bevel=.03),box((.09,2.7,.62),(-1.95,0,.345),C,bevel=.04)]
    for x in (-1.45,-1.6): bk.append(box((.05,2.72,.1),(x,0,.65),B,bevel=.01))
    for x,y in ((1.75,-1.15),): bk.append(box((.46,.46,.12),(x,y,.64),B,(0,0,0),.02))
    parent(bk,(0,0,0),(0,0,math.radians(-7)))
    g=[]
    for s in (-1,1):
        g+=[ring(.6,.062,(s*.76,0,.64),B,(math.pi/2,0,0)),cyl(.58,.03,(s*.76,0,.64),G,(math.pi/2,0,0)),ball(.1,(s*1.4,0,.78),B)]
        g.append(tube([(s*1.42,.02,.78),(s*1.42,.7,.8),(s*1.36,1.3,.78),(s*1.28,1.62,.55),(s*1.24,1.72,.2)],.05,B))
    g.append(tube([(-.19,0,.74),(-.1,-.03,.88),(.1,-.03,.88),(.19,0,.74)],.055,B))
    parent(g,(.1,-.35,.68),(math.radians(-13),0,math.radians(9)))
    marigold((-2.1,-1.35,.13),.28,mat(MARI,'rad',1.1),(.3,0,0)); marigold((-1.6,-1.72,.1),.22,mat(MARI2,'rad',1.1),(.4,.2,0))
    ground(); camera((0,0,.95),6,24,SCALE,1300,950); shoot('specs')

@scene
def lotus():
    global SCALE; SCALE=6.0; reset()
    def petal(L_,w,el,curl,az,m,z=0):
        v=[];f=[];nu,nv=22,13
        for i in range(nu+1):
            u=i/nu
            for j in range(nv):
                q=-1+2*j/(nv-1); hw=w*math.sin(math.pi*min(1,.06+u*.94)**.85)**.8 if u<1 else 0; y=q*hw
                v.append((u*L_*math.cos(el*u**.4),y,u*L_*math.sin(el)*(1+curl*u)+.5*q*q*hw))
        for i in range(nu):
            for j in range(nv-1): a=i*nv+j; f.append((a,a+1,a+nv+1,a+nv))
        o=mesh('p',v,f); o.location=(0,0,z); o.rotation_euler=(0,0,az); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.035; return add(o,m)
    P1,P2,P3=mat(ROSE,'y',1.),mat('ff7ba0','y',1.),mat(PINK,'y',1.)
    for i in range(10): petal(2.3,.62,.16,.35,2*math.pi*i/10,P1)
    for i in range(9): petal(2.1,.6,.55,.12,2*math.pi*(i+.5)/9,P2,.05)
    for i in range(8): petal(1.9,.55,.95,.02,2*math.pi*i/8+.2,P3,.1)
    for i in range(6): petal(1.55,.46,1.25,-.05,2*math.pi*i/6+.5,P3,.15)
    lathe([(0,.0),(.3,.2),(.45,.8),(.42,.86),(0,.84)],(0,0,.1),mat(MARI2,'z'))
    for x,y,r in ((-1.6,-.6,1.6),(1.7,-.5,1.5),(0,1.4,1.6)): cyl(r,.05,(x,y,-.12),mat(LEAF,'ang',1.,cross='rad'),bevel=.02)
    camera((0,0,.85),4,20,SCALE,1300,900); shoot('lotus')

@scene
def postbox():
    global SCALE; SCALE=5.6; reset()
    R_=mat(RED,'z',1.); K=mat(NIGHT,'z'); P=mat(PAPER,'x',.9,gain=.6); B=mat(BRASS,'x')
    lathe([(0,0),(1.16,0),(1.18,.06),(1.18,.42),(1.08,.5)],(0,0,0),K)
    lathe([(1.0,.48),(1.0,3.3)],(0,0,0),R_); ring(1.02,.06,(0,0,.58),R_); ring(1.02,.05,(0,0,3.05),R_)
    lathe([(1.0,3.28),(1.22,3.32),(1.28,3.42),(1.28,3.56),(1.2,3.64),(.98,3.78),(.6,3.98),(.2,4.08),(0,4.1)],(0,0,0),R_); lathe([(.2,4.06),(.24,4.12),(.12,4.2),(.17,4.3),(.1,4.42),(0,4.45)],(0,0,0),B)
    box((1.05,.34,.12),(0,-.98,2.84),R_,(math.radians(14),0,0),.03); box((.86,.2,.2),(0,-.96,2.68),K,bevel=.02)
    e=[box((.95,.03,.62),(0,0,0),P,bevel=.005),box((.17,.02,.2),(.32,-.02,.13),mat(ROSE,'x'),bevel=0),box((.4,.02,.03),(-.15,-.02,-.05),K,bevel=0),box((.3,.02,.03),(-.2,-.02,-.15),K,bevel=0)]
    parent(e,(.05,-1.16,2.5),(math.radians(-16),math.radians(9),0))
    box((.98,.12,1.12),(0,-.97,1.35),R_,bevel=.05); box((.66,.05,.42),(0,-1.045,1.55),P,bevel=.02)
    for z,w in ((1.63,.44),(1.54,.5),(1.45,.36)): box((w,.03,.03),(0,-1.07,z),K,bevel=0)
    cyl(.07,.08,(.3,-1.06,1.08),B,(math.pi/2,0,0),.01)
    marigold((-1.5,-.9,.12),.24,mat(MARI2,'rad',1.1),(.35,0,0)); marigold((-1.12,-1.3,.12),.2,mat(MARI,'rad',1.1),(.35,0,0))
    ground(); camera((.1,0,2.15),14,12,SCALE,1000,1300); shoot('postbox')

@scene
def magnifier():
    global SCALE; SCALE=5.6; reset()
    P=mat(PAPER,'y',.8,gain=.6); K=mat('8b6a84','x'); B=mat(BRASS,'ang',1.2); D=mat(NIGHT,'x')
    for i,(dx,dy,a) in enumerate(((.3,.2,9),(-.1,.05,-5),(0,0,3))):
        q=[box((3.3,4.1,.04),(0,0,0),P,bevel=.005)]
        if i==2:
            q.append(box((1.9,.13,.03),(0,1.68,.02),D,bevel=0))
            for r in range(11):
                y=1.3-r*.29
                for x,w in ((-.95,1.0+.25*((r*7)%3)/2),(.42,.55),(1.15,.45)): q.append(box((w,.075,.03),(x,y,.02),K,bevel=0))
        parent(q,(dx,dy,i*.05),(0,0,math.radians(a)))
    c=(.15,-.2,.5); cyl(1.02,.05,c,mat('e3f6f4','dy',.7,gain=.45)); ring(1.08,.11,c,B)
    a=math.radians(3); text('Sunita',.62,(c[0],c[1]+.05,.54),mat(RED,'x'),(0,0,a),.01,'C:/Windows/Fonts/georgiab.ttf')
    for y in (.62,-.5): box((1.1,.14,.02),(c[0],c[1]+y,.54),K,(0,0,a),0)
    h=[cyl(.12,.4,(0,0,.2),mat(BRASS,'z')),lathe([(.13,.35),(.2,.45),(.22,1.0),(.19,1.7),(.24,2.1),(.18,2.3),(0,2.33)],(0,0,0),mat(TEAL,'z'))]
    parent(h,(c[0]+.8,c[1]-.8,.5),(math.radians(90),0,math.radians(45)))
    ground(-.05); camera((.35,-.35,0),0,56,SCALE,1200,1150); shoot('magnifier')

@scene
def file():
    global SCALE; SCALE=5.6; reset()
    C=mat(MARI2,'dy',1.); T=mat(RED,'x',1.2); T2=mat(RED,'y',1.2); PG=mat(PAPER,'z',1.5,gain=.9)
    b=[box((3.7,2.7,.06),(0,0,.03),C,bevel=.02)]
    for i in range(7): b.append(box((3.45+random.uniform(-.1,.14),2.45,.07),(random.uniform(-.07,.07),random.uniform(-.06,.06),.1+i*.075),PG,(0,0,random.uniform(-.03,.03)),.005))
    b+=[box((3.7,2.7,.06),(0,0,.65),C,bevel=.02),box((1.5,.6,.03),(.75,.72,.69),mat(PAPER,'x',gain=.6),bevel=.01)]
    for y,w in ((.84,1.1),(.72,1.2),(.6,.8)): b.append(box((w,.04,.02),(.72,y,.71),mat(NIGHT,'x'),bevel=0))
    b+=[box((.2,2.78,.74),(-.5,0,.35),T2,bevel=.02),box((3.78,.2,.74),(0,-.35,.35),T,bevel=.02)]
    for s in (-1,1):
        b.append(tube([(-.5,-.35,.76),(-.5+s*.4,-.35+.28,1.02),(-.5+s*.92,-.35+.32,1.0),(-.5+s*1.02,-.35-.02,.88),(-.5+s*.6,-.35-.2,.9),(-.5,-.35,.78)],.075,T))
        b.append(tube([(-.5,-.35,.78),(-.5+s*.3,-.8,.8),(-.5+s*.62,-1.2,.76),(-.5+s*.5,-1.42,.6)],.07,T))
    b.append(ball(.17,(-.5,-.35,.84),T)); parent(b,(0,0,0),(0,0,math.radians(9)))
    ground(); camera((0,-.1,.35),0,33,SCALE,1300,900); shoot('file')
