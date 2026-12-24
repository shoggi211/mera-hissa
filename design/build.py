"""Packs screens.src.html and the pictures into one file, prototype.html, that opens anywhere."""
import base64, os, re
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); t=open(D+'/screens.src.html',encoding='utf-8').read()
names=[f[:-5] for f in os.listdir(D+'/art') if f.endswith('.webp')]
t=re.sub(r'@(coins\d+)@',lambda m:str(Image.open(f'{D}/art/{m[1]}.webp').width),t)
data=','.join(f"{n}:'data:image/webp;base64,{base64.b64encode(open(f'{D}/art/{n}.webp','rb').read()).decode()}'" for n in names)
t=t.replace('src="art/${n}.webp"','src="${ART[n]}"').replace("const art=(n",'const ART={'+data+'};\nconst art=(n')
open(D+'/prototype.html','w',encoding='utf-8',newline='\n').write(t); print(len(t)//1024,'KB')
