# Reads old .xls files (the BIFF format): text and numbers only. It never runs anything inside the file.
import struct
def stream(b):
    u=struct.unpack_from
    ss=1<<u('<H',b,30)[0]; sec=lambda n:b[(n+1)*ss:(n+2)*ss]
    dif=list(u('<109I',b,76)); nx=u('<I',b,68)[0]
    while nx<0xFFFFFFFA:
        s=u(f'<{ss//4}I',sec(nx)); dif+=s[:-1]; nx=s[-1]
    fat=[]
    for d in dif:
        if d<0xFFFFFFFA: fat+=u(f'<{ss//4}I',sec(d))
    def chain(n):
        o=[]
        while n<0xFFFFFFFA and len(o)<len(fat): o.append(sec(n)); n=fat[n]
        return b''.join(o)
    D=chain(u('<I',b,48)[0])
    for i in range(0,len(D),128):
        n=u('<H',D,i+64)[0]; name=D[i:i+max(0,n-2)].decode('utf-16le','ignore')
        if name in('Workbook','Book'): return chain(u('<I',D,i+116)[0])[:u('<I',D,i+120)[0]]
def rk(v):
    x=(v>>2)-(1<<30 if v&0x80000000 else 0) if v&2 else struct.unpack('<d',b'\0\0\0\0'+struct.pack('<I',v&0xFFFFFFFC))[0]
    return x/100 if v&1 else x
def sst(parts):
    out=[];pi=0;p=8;tot=struct.unpack_from('<I',parts[0],4)[0]
    def need():
        nonlocal pi,p
        while p>=len(parts[pi]) and pi+1<len(parts): p-=len(parts[pi]); pi+=1
    for _ in range(tot):
        need();d=parts[pi]; n,f=struct.unpack_from('<HB',d,p);p+=3;r=e=0
        if f&8:r=struct.unpack_from('<H',d,p)[0];p+=2
        if f&4:e=struct.unpack_from('<I',d,p)[0];p+=4
        w=f&1;s=''
        while n:
            d=parts[pi];k=min(n,(len(d)-p)//(2 if w else 1));q=p+k*(2 if w else 1)
            s+=d[p:q].decode('utf-16le' if w else 'latin1','replace');p=q;n-=k
            if n: pi+=1;w=parts[pi][0]&1;p=1
        p+=4*r+e;out.append(s)
    return out
def sheets(data):
    S=stream(data);i=0;rec=[]
    while i+4<=len(S):
        t,l=struct.unpack_from('<HH',S,i);rec.append((t,S[i+4:i+4+l],i));i+=4+l
    names={};T=[]
    for j,(t,d,o) in enumerate(rec):
        if t==0x85: names[struct.unpack_from('<I',d)[0]]=d[8:8+d[6]*(1+(d[7]&1))].decode('utf-16le' if d[7]&1 else 'latin1')
        if t==0xFC:
            P=[d];k=j+1
            while rec[k][0]==0x3C:P.append(rec[k][1]);k+=1
            T=sst(P)
    out={};cur=None
    for t,d,o in rec:
        if t==0x809: cur=out.setdefault(names[o],{}) if o in names else None
        if cur is None: continue
        if t==0xFD: r,c,x,s=struct.unpack('<HHHI',d);cur.setdefault(r,{})[c]=T[s]
        elif t==0x203: r,c,x,v=struct.unpack('<HHHd',d);cur.setdefault(r,{})[c]=v
        elif t==0x27E: r,c,x,v=struct.unpack('<HHHI',d);cur.setdefault(r,{})[c]=rk(v)
        elif t==0xBD:
            r,c=struct.unpack_from('<HH',d)
            for k in range((len(d)-6)//6): cur.setdefault(r,{})[c+k]=rk(struct.unpack_from('<I',d,6+6*k)[0])
    return out
