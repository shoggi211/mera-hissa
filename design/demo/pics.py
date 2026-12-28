import sys,base64
from playwright.sync_api import sync_playwright
d,out=sys.argv[1:3]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,bypass_csp=True); g=c.new_page(); g.add_init_script(path=d+'/mic.js'); U='http://localhost:3100/'; shots={}
    snap=lambda n:(g.wait_for_timeout(600),shots.__setitem__(n,base64.b64encode(g.screenshot()).decode()))
    g.goto(U); g.evaluate('document.fonts.ready.then(()=>1)'); snap('start')
    g.click('[data-go=search]'); g.fill('[data-q]','Sunita Sharma'); g.click('.go[data-search]'); g.wait_for_selector('.clue'); g.fill('[data-clue]','302015'); g.click('[data-check]'); g.wait_for_function("document.querySelector('[data-check]').textContent.startsWith('Check')",timeout=60000); g.evaluate("document.querySelector('.clue').scrollIntoView()"); snap('match')
    g.goto(U); g.click('[data-sample]')
    for s in ['.go','.go','.go','[data-yn="whose:me"]','[data-yn="sign:no"]','.go','.go[data-compare]']: g.click(s); g.wait_for_timeout(200)
    g.wait_for_selector('.verdict.bad',timeout=30000); g.wait_for_timeout(700); g.evaluate("document.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0})"); snap('names')
    for _ in range(3): g.click('.go'); g.wait_for_timeout(250)
    snap('letter')
    g.goto(U); g.click('[data-go=other]'); g.click('[data-go=scheme]'); g.fill('[data-age]','45'); g.click('[data-yn="tax:no"]'); g.click('[data-is=land]'); g.click('.go'); g.select_option('[data-lang]','hi-IN'); g.wait_for_timeout(3000); snap('schemes')
    F='<link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600&family=Rozha+One&display=swap" rel="stylesheet"><style>*{margin:0;box-sizing:border-box}body{background:transparent;font-family:Hind;color:#3a0f2e}'
    q=b.new_context(viewport={'width':420,'height':876},device_scale_factor=1.6).new_page()
    for n in ('match','names','letter','schemes'):
        q.set_content(F+f'img{{position:absolute;left:4px;top:4px;width:398px;border:7px solid #3a0f2e;border-radius:34px;box-shadow:10px 10px 0 #3a0f2e}}</style><img src="data:image/png;base64,{shots[n]}">'); q.wait_for_timeout(300); q.screenshot(path=f'{out}/{n}.png',omit_background=True)
    q=b.new_context(viewport={'width':1600,'height':640},device_scale_factor=1.25).new_page(); q.goto('http://localhost:4100/stage.html')
    q.set_content(F+'''body{width:1600px;height:640px;overflow:hidden;background:#f8b62d;position:relative}h1{font:400 84px/1.04 "Rozha One";position:absolute;left:84px;top:190px;width:860px}p{position:absolute;left:88px}
    .m{top:76px;font:400 40px/1 "Rozha One","Noto Serif Devanagari"}.s{top:396px;font-size:32px;line-height:1.36;width:600px}.ph{position:absolute;width:300px;border:8px solid #3a0f2e;border-radius:34px;box-shadow:12px 12px 0 #3a0f2e}svg{position:absolute;opacity:.1}.t{position:absolute;height:285px;left:745px;bottom:22px}</style>
    <svg width="1600" height="640"><defs><pattern id="w" width="120" height="60" patternUnits="userSpaceOnUse"><g fill="none" stroke="#3a0f2e" stroke-width="2"><path d="M0 30q30-24 60 0t60 0"/><path d="M0 36q30-24 60 0t60 0"/><path d="M0 30q30 24 60 0t60 0"/></g></pattern></defs><rect width="1600" height="640" fill="url(#w)"/></svg>
    <p class="m">Mera Hissa &nbsp;मेरा हिस्सा</p><h1>Find the money your family forgot</h1><p class="s">Old shares and dividends, found by name and claimed right the first time.</p>'''+f'<img class="ph" style="right:70px;top:50px" src="data:image/png;base64,{shots["match"]}"><img class="ph" style="right:385px;top:120px;width:290px" src="data:image/png;base64,{shots["start"]}">'); q.evaluate('document.fonts.ready.then(()=>1)'); q.wait_for_timeout(700); q.screenshot(path=out+'/banner.png'); b.close()
