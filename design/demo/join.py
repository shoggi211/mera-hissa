import sys,json,subprocess,os
d,out=sys.argv[1:3]; t=json.load(open(d+'/take.json')); aud,T0,t0,end=t['aud'],t['T0'],t['t0'],t['end']; L=end-t0
v=subprocess.Popen(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',d+'/list.txt','-vf','fps=30,format=yuv420p','-t',str(L),'-c:v','libx264','-crf','21','-preset','fast',d+'/v.mp4'],stderr=subprocess.PIPE)
ins=[]; fl=[]
for k,x in enumerate(aud):
    ins+=(['-t',str(x[2])] if len(x)>2 else [])+['-i',x[1]]; at=int(max(0,x[0]+T0-t0)*1000)
    fl.append(f"[{k}:a]aresample=48000,{'afade=t=out:st=6.3:d=0.7,' if len(x)>2 else ''}adelay={at}|{at}[a{k}]")
fl.append(''.join(f'[a{k}]' for k in range(len(aud)))+f'amix=inputs={len(aud)}:normalize=0,loudnorm=I=-16:TP=-1.5[a]')
a=subprocess.run(['ffmpeg','-y','-v','error',*ins,'-filter_complex',';'.join(fl),'-map','[a]','-c:a','aac','-b:a','128k','-ar','48000',d+'/a.m4a'],capture_output=True,text=True)
e=v.communicate()[1].decode(); print('video',v.returncode,e[-300:],'audio',a.returncode,a.stderr[-300:])
subprocess.run(['ffmpeg','-y','-v','error','-i',d+'/v.mp4','-i',d+'/a.m4a','-c','copy','-movflags','+faststart',out],check=True); print('made',os.path.getsize(out)//1000,'KB')
