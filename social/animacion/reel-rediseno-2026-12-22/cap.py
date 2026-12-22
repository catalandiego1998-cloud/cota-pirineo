from playwright.sync_api import sync_playwright
from PIL import Image
import json,io
W='https://cotapirineo.pages.dev';D=3;I={}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':720},device_scale_factor=D,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid');n=[0]
    def ext(r):
        u=r.request.url
        if 'open-meteo' in u or 'pages.dev' in u: return r.continue_()
        if r.request.resource_type=='image':
            if 'candanchu.com' in u or 'logo' in u.lower(): return r.continue_()
            n[0]+=1; return r.fulfill(path=f'cam{n[0]%3}.jpg',content_type='image/jpeg')
        if 'fonts.googleapis' in u: return r.fulfill(content_type='text/css',body=''.join(f"@font-face{{font-family:'Rethink Sans';font-weight:{a};src:url({W}/__f{f}.ttf)}}" for a,f in(('400 600',600),('700',700),('800',800))))
        r.abort()
    c.route('**/*',ext);c.route('**/__f*.ttf',lambda r:r.fulfill(path='rethink-'+r.request.url.split('__f')[1],content_type='font/ttf',headers={'access-control-allow-origin':'*'}))
    g=c.new_page();im=lambda **k:Image.open(io.BytesIO(g.screenshot(**k)))
    def abre(u):
        g.goto(W+u);g.wait_for_function("/cm/.test(document.body.innerText)&&!/Cargando la prev|Comprobando|Calculando|Consultando/.test(document.body.innerText)",timeout=60000);g.wait_for_timeout(2500);g.add_style_tag(content='*{transition:none!important;animation:none!important}.toast,.fcmini{display:none!important}')
        for i in range(0,5000,400):g.evaluate(f'scrollTo(0,{i})');g.wait_for_timeout(80)
        g.evaluate('scrollTo(0,0)');g.wait_for_timeout(500)
    R="e=>{const b=document.querySelector(e).getBoundingClientRect();return [b.x,b.y+scrollY,b.width,b.height]}"
    solo=lambda s:"html,body{background:transparent!important}body *{visibility:hidden!important}%s,%s *{visibility:visible!important}%s{box-shadow:none!important}dialog::backdrop{background:transparent!important;backdrop-filter:none!important}"%(s,s,s)
    def full(f,extra=''):
        s=g.add_style_tag(content='.bar,.dock{visibility:hidden!important}.bar *,.dock *{visibility:hidden!important}'+extra);g.screenshot(path=f,full_page=True);s.evaluate('e=>e.remove()')
    for u,k in(('/','home'),('/candanchu','can'),('/palarinsal','pal')):
        abre(u);im(clip={'x':0,'y':0,'width':390,'height':105}).save(f'bar-{k}.png')
        if k=='home':
            full('home.png');I['lupa']=g.evaluate(R,'#allSt');g.add_style_tag(content='#stPanel{max-height:none!important;height:auto!important;overflow:visible!important}');g.click('#allSt');g.wait_for_timeout(600);I['panel']=g.evaluate(R,'#stPanel')
            I['bt']=g.evaluate("()=>{const a=[...document.querySelectorAll('#stPanel a')].find(x=>/Pal Arinsal/.test(x.textContent)).getBoundingClientRect();return [a.x,a.y,a.width,a.height]}")
            s=g.add_style_tag(content=solo('#stPanel'));g.locator('#stPanel').screenshot(path='panel.png',omit_background=True)
        if k=='can':
            I['btn']={}
            for q in('alta','media','base'):
                g.evaluate(f"document.querySelector('#stack button[data-c={q}]').click()");g.wait_for_timeout(400);g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200)
                I['btn'][q]=g.evaluate(R,f'#stack button[data-c={q}]');s=g.add_style_tag(content='.dock,.bar{visibility:hidden!important}.bar *,.dock *{visibility:hidden!important}');g.screenshot(path=f'can-{q}.png');s.evaluate('e=>e.remove()')
        if k=='pal':
            g.wait_for_timeout(800);full('pal.png','#fcScroll,#cams,#fcScroll *,#cams *{visibility:hidden!important}')
            I['fc']=g.evaluate(R,'#fcScroll');I['cams']=g.evaluate(R,'#cams')
            I['h']={h.strip():y for h,y in g.evaluate("[...document.querySelectorAll('h2')].map(h=>[h.textContent,h.getBoundingClientRect().y+scrollY])")}
            g.evaluate("e=>{}",0);g.evaluate("scrollTo(0,document.querySelector('#fcScroll').getBoundingClientRect().y-120)");g.wait_for_timeout(500)
            sw=g.evaluate("document.querySelector('#fcScroll').scrollWidth");x,_,w,h=I['fc'];st=g.evaluate("document.querySelector('#fc tbody th, #fc th').getBoundingClientRect().width");I['sticky']=st;I['sw']=sw
            s=g.add_style_tag(content='.dock,.dock *,.bar,.bar *{visibility:hidden!important}#fcScroll,#fcScroll *{scroll-snap-type:none!important;scroll-snap-align:none!important;scroll-behavior:auto!important}');g.set_viewport_size({'width':390,'height':900});g.wait_for_timeout(300);g.evaluate("scrollTo(0,document.querySelector('#fcScroll').getBoundingClientRect().y+scrollY-60)");g.wait_for_timeout(300)
            T=Image.new('RGB',(round(sw*D),round(h*D)),'white');pos=0
            while True:
                g.evaluate(f"document.querySelector('#fcScroll').scrollLeft={pos}");g.wait_for_timeout(120);real=g.evaluate("document.querySelector('#fcScroll').scrollLeft");i=Image.open(io.BytesIO(g.locator('#fcScroll').screenshot()))
                a=0 if real==0 else round(st*D);T.paste(i.crop((a,0,i.width,i.height)),(round(real*D)+a,0))
                if real==0:i.crop((0,0,round(st*D),i.height)).save('tabla-izq.png')
                if real+w>=sw-1:break
                pos=real+w-st-4
            T.save('tabla.png')
            I['cam']=[]
            for q in range(3):
                l=g.locator('#cams figure').nth(q);I['cam'].append(l.evaluate("f=>[f.offsetLeft-f.parentElement.offsetLeft,f.offsetTop-f.parentElement.offsetTop,f.offsetWidth,f.offsetHeight]"));l.evaluate("f=>f.parentElement.scrollLeft=f.offsetLeft-16");g.wait_for_timeout(200);l.screenshot(path=f'w{q}.png')
            s.evaluate('e=>e.remove()');g.set_viewport_size({'width':390,'height':720});g.evaluate('scrollTo(0,900)');g.wait_for_timeout(700);I['dock']=g.evaluate("()=>{const b=document.querySelector('.dock').getBoundingClientRect();return [b.x,b.y,b.width,b.height]}")
            s=g.add_style_tag(content=solo('.dock'));g.locator('.dock').screenshot(path='dock.png',omit_background=True)
    json.dump(I,open('info.json','w'),ensure_ascii=False);print(json.dumps(I,ensure_ascii=False));b.close()
