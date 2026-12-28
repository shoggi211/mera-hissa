import sys,time,base64,json,os,subprocess,threading
from playwright.sync_api import sync_playwright
d,out=sys.argv[1:3]; os.makedirs(d+'/fr',exist_ok=True)
for f in os.listdir(d+'/fr'): os.remove(d+'/fr/'+f)
dur=lambda f: float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
b64=lambda f: base64.b64encode(open(f,'rb').read()).decode()
aud=[]; frames=[]; spoke=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':1920,'height':1080},bypass_csp=True); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); c.add_init_script(path=d+'/mic.js')
    def strip(r):
        x=r.fetch(); h={k:v for k,v in x.headers.items() if k.lower()!='content-security-policy'}; r.fulfill(response=x,headers=h)
    c.route('http://localhost:3100/',strip)
    def got(r):
        if '/api/speak' in r.url: spoke.append(r.body())
    c.on('response',got)
    g.goto('http://localhost:4100/stage.html'); g.wait_for_timeout(300); g.evaluate("document.getElementById('app').src='http://localhost:3100/'"); g.wait_for_timeout(2000); a=g.frames[1]; g.evaluate('document.fonts.ready.then(()=>1)')
    g.evaluate('x=>scene(...x)',['#f8b62d','','Find the money your family forgot','Old shares and dividends, found by name and claimed right the first time.','trunk']); g.wait_for_timeout(1500)
    s=c.new_cdp_session(g)
    def fr(e):
        n=f"{d}/fr/{len(frames):05d}.jpg"; open(n,'wb').write(base64.b64decode(e['data'])); frames.append((e['metadata']['timestamp'],n)); s.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
    s.on('Page.screencastFrame',fr); s.send('Page.startScreencast',{'format':'jpeg','quality':93,'maxWidth':1920,'maxHeight':1080,'everyNthFrame':2}); T0=time.time()
    w=lambda ms:g.wait_for_timeout(ms); now=lambda:time.time()-T0
    def scene(*x): g.evaluate('x=>scene(...x)',list(x))
    def play(f): aud.append((now(),f)); return dur(f)*1000
    def tap(sel,wait=450):
        e=a.wait_for_selector(sel,timeout=60000); e.scroll_into_view_if_needed(); w(120); q=e.bounding_box(); g.evaluate('([x,y])=>tapAt(x,y)',[q['x']+q['width']/2,q['y']+q['height']/2]); w(270); e.click(); w(wait)
    def sv(*x): g.evaluate('x=>sv(...x)',list(x))
    def say(f,who,t,job,then):
        a.evaluate('x=>window.__say=x',b64(f'{d}/say-{f}.mp3')); tap('[data-mic]',0); g.evaluate('x=>says(...x)',[who,t]); play(f'{d}/say-{f}.mp3'); sv('Saaras',job); w(dur(f'{d}/say-{f}.mp3')*1000+550); tap('[data-mic]',0)
        a.wait_for_selector('.mic.busy'); then and sv(*then); a.wait_for_selector('.mic.busy',state='detached',timeout=40000)
    w(300); w(play(d+'/n1.mp3')+300)
    scene('#cddb5f','Step 1','Say a name','In your own language. You can type it too.',''); L=play(d+'/n2.mp3'); tap('[data-go=search]'); w(max(0,L-900)); say('name','In Hindi','सुनीता शर्मा','hears the name, in English letters',('105B','picks out the name')); w(900); tap('.go[data-search]',0); a.wait_for_selector('.clue',timeout=40000); g.evaluate('hush()'); w(play(d+'/n3.mp3')+300)
    scene('#cddb5f','Step 2','Which one is yours?','Give one clue: an old PIN code, a town, or a father’s or husband’s name.','magnifier'); w(play(d+'/n4.mp3')); say('pin','In Hindi','पिन कोड तीन शून्य दो शून्य एक पाँच','hears the numbers as digits',None); w(1100); sv(''); L=play(d+'/n5.mp3'); t=now(); tap('[data-check]',0); a.wait_for_function("document.querySelector('[data-check]').textContent.startsWith('Check')",timeout=60000); w(max(900,L-(now()-t)*1000+500))
    
    a.goto('http://localhost:3100/'); scene('#a5d27a','Step 3','See what it could be worth','An estimate, with the bonus shares since then counted in.','coins15'); L=play(d+'/n6.mp3'); t=now(); tap('[data-sample]',900); tap('.go',900); tap('.go',0); w(max(0,L-(now()-t)*1000+500))
    scene('#c3aeea','Step 4','Fix the names before you file','Two papers, two surnames. That can sink a claim.','specs'); L=play(d+'/n7.mp3'); t=now()
    tap('.go',300); tap('[data-yn="whose:me"]',250); tap('[data-yn="sign:no"]',250); tap('.go',500); tap('.go[data-compare]',0); sv('Prism','decides how the names differ'); a.wait_for_selector('.verdict.bad',timeout=40000); w(1700); sv('Translate','puts the advice in Hindi'); a.select_option('[data-lang]','hi-IN'); w(max(300,L-(now()-t)*1000)); a.evaluate("document.querySelector('.verdict').scrollIntoView({block:'nearest'})"); tap('[data-hear=advice]',0)
    a.wait_for_function("document.querySelector('[data-hear=advice] span').textContent=='Stop'",timeout=30000); sv('Bulbul','reads it aloud'); aud.append((now(),d+'/hear.mp3',7.0)); g.evaluate('x=>says(...x)',['The app, in Hindi',' '.join(a.inner_text('.verdict p').split()[:13])+'…']); w(7000); a.click('[data-hear=advice]')
    tap('.go',350); tap('.go',350); scene('#f6c546','Step 5','Send the letter','It fills in what it knows and leaves the private parts for you.',''); L=play(d+'/n8.mp3'); t=now(); tap('.go',700); e=a.wait_for_selector('.send'); q=e.bounding_box(); w(max(0,L-(now()-t)*1000-700)); g.evaluate('([x,y])=>tapAt(x,y)',[q['x']+q['width']/2,q['y']+q['height']/2]); w(1500)
    a.goto('http://localhost:3100/'); scene('#ff9fb5','And more','Other money you may be owed','Government schemes, late refunds, and insurance after a death in the family.',''); L=play(d+'/n9.mp3'); t=now(); tap('[data-go=other]',500); tap('[data-go=scheme]',300); w(max(0,L-(now()-t)*1000+200)); say('about','In Hindi','मैं पैंतालीस साल की हूँ, मेरी दो एकड़ ज़मीन है…','hears you describe yourself',('105B','turns it into answers')); w(400); play(d+'/n9b.mp3'); w(1300); tap('.go',1800); a.evaluate("document.querySelector('.main').scrollBy({top:330,behavior:'smooth'})"); w(1700)
    scene('#e8cf62','New','Solar panels and electric scooters','What the government pays towards them, and what has closed.',''); L=play(d+'/n11.mp3'); t=now(); tap('[data-home]',900); tap('[data-go=other]',700); tap('[data-go=solar]',900); sv('Translate','has put it in 10 Indian languages'); a.select_option('[data-lang]','ta-IN'); w(max(900,L-(now()-t)*1000+200)); tap('[data-hear="g.roof"]',0)
    a.wait_for_function("document.querySelector('[data-hear=\"g.roof\"] span').textContent=='Stop'",timeout=30000); sv('Bulbul','reads it aloud, in Tamil'); aud.append((now(),d+'/hear2.mp3',7.0)); g.evaluate('x=>says(...x)',['The app, in Tamil',' '.join(a.inner_text('.hit p[lang]').split()[:9])+'…']); w(7000); a.click('[data-hear="g.roof"]')
    a.goto('http://localhost:3100/'); scene('#f8b62d','mera-hissa-production.up.railway.app','Mera Hissa मेरा हिस्सा','Saaras hears. 105B sorts. Prism compares names. Translate and Bulbul answer in your language.','lotus'); w(500); sv('all','five models, one conversation'); w(play(d+'/n10.mp3')+1500); end=time.time(); s.send('Page.stopScreencast'); w(200); b.close()
print('errors',errs,'frames',len(frames),'seconds',end-T0)
frames[0]=(T0,frames[0][1]); t0=T0; # nothing is sent until something moves, so the first picture stands for the start
json.dump({'aud':aud,'T0':T0,'t0':t0,'end':end},open(d+'/take.json','w'))
with open(d+'/list.txt','w') as f:
    for (t,n),(u,_) in zip(frames,frames[1:]+[(end,'')]): f.write(f"file '{n}'\nduration {max(u-t,0.001):.4f}\n")
    f.write(f"file '{frames[-1][1]}'\n")
