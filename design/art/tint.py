"""Second half of engrave.py: turns the Blender passes into ink lines over flat colour plates. Usage: python tint.py OUT_DIR [name ...]"""
import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT=sys.argv[1]; names=sys.argv[2:] or [os.path.basename(f)[:-4] for f in glob.glob(OUT+'/_tmp/*.npz')]
INK=np.array([0x33,0x0b,0x2a],float)
def line(h,w):
    """coverage of a line pattern with period 1 in h and line width w, smoothed to one pixel"""
    gy,gx=np.gradient(h); fw=np.clip(np.hypot(gx,gy),1e-4,None); fw=np.where(fw>1.5,.06,fw)
    d=np.abs((h%1)-.5); return np.clip((w/2-d)/fw+.5,0,1)*(w>.03), fw
for n in names:
    z=np.load(f'{OUT}/_tmp/{n}.npz'); L,H,I,N=z['light'],z['hatch'],z['id'],z['normal']; C=z['colors']
    a=I[...,3]>.5; mid=np.where(a,np.rint(I[...,0]),0).astype(int); obj=np.where(a,np.rint(I[...,1]),0)
    lum=nd.gaussian_filter(L[...,0]/np.maximum(L[...,3],.05),.8); solid=C[mid,3]>0; gr=a&~solid
    D=1-np.clip(lum/.92,0,1)**.8; g=C[mid,4]; Ds=np.clip((D-.13)*1.3*g,0,.8)
    k1,_=line(H[...,0],Ds); k2,_=line(H[...,1],np.clip((D-.6)*1.5*g,0,.6)); ink=np.maximum(k1,k2)*solid
    # ground: shadow lines only
    ref=np.percentile(lum[gr],92) if gr.any() else 1; S=np.clip(1-lum/ref-.1,0,1); s1,_=line(H[...,0],np.clip(S*1.25,0,.66)); ink=np.where(gr,s1,ink)
    hh,ww=a.shape; yy,xx=np.mgrid[0:hh,0:ww]; sx=np.where(solid.any(0))[0]; sy=np.where(solid.any(1))[0]
    fade=np.clip((min(ww-1,sx[-1]+.2*ww)-xx)/(.2*ww),0,1)*np.clip((hh-yy)/(.06*hh),0,1); ink=np.where(gr,line(H[...,0],np.clip(S*1.25,0,.66)*fade**.8)[0],ink)
    # contours
    nn=N[...,:3]-2; e=np.zeros(a.shape)
    for ax in (0,1):
        for sh in (1,-1):
            o2,m2,n2,s2=[np.roll(v,sh,ax) for v in (obj,mid,nn,solid)]
            e=np.maximum(e,((o2!=obj)&(solid|s2))*1.); e=np.maximum(e,(((nn*n2).sum(-1)<.55)&solid&s2)*.9)
    e[:3]=e[-3:]=0; e[:,:3]=e[:,-3:]=0
    e=np.clip(nd.gaussian_filter(e,.9)*1.75,0,1); ink=np.maximum(ink,e)
    # colour plate, printed a hair out of register with paper-white highlights
    col=C[mid,:3]; hi=np.clip((lum-.8)/.2,0,1)[...,None]*.42; col=col*(1-hi)+np.array([255,250,235])*hi; lo=np.clip((D-.55)*1.1,0,.4)[...,None]; col=col*(1-lo)+col*np.array([.55,.45,.6])*lo
    A=solid.astype(float); sh=(1.6,1.6)
    plate=np.stack([nd.shift(nd.gaussian_filter(col[...,i]*A,.6),sh,order=1) for i in range(3)],-1); A=nd.shift(nd.gaussian_filter(A,.6),sh,order=1); plate/=np.maximum(A,1e-3)[...,None]
    al=ink+A*(1-ink); rgb=(INK*ink[...,None]+plate*(A*(1-ink))[...,None])/np.maximum(al,1e-3)[...,None]
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype(np.uint8),'RGBA')
    bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); im=im.crop(bb); im.save(f'{OUT}/{n}.webp',quality=78,method=6,alpha_quality=80); print(n,im.size,os.path.getsize(f'{OUT}/{n}.webp')//1024,'KB')
