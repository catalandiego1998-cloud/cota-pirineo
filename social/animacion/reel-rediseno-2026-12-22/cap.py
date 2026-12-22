from playwright.sync_api import sync_playwright
import json
W='https://cotapirineo.pages.dev'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True,locale='es-ES',timezone_id='Europe/Madrid');n=[0]
    def ext(r):
        u=r.request.url
        if 'open-meteo' in u or 'pages.dev' in u: return r.continue_()
        if r.request.resource_type=='image': n[0]+=1; return r.fulfill(path=f'cam{n[0]%3}.jpg',content_type='image/jpeg')
        if 'fonts.googleapis' in u:
            return r.fulfill(content_type='text/css',body=''.join(f"@font-face{{font-family:'Rethink Sans';font-weight:{a};src:url({W}/__f{f}.ttf)}}" for a,f in(('400 600',600),('700',700),('800',800))))
        r.abort()
    c.route('**/*',ext);c.route('**/__f*.ttf',lambda r:r.fulfill(path='rethink-'+r.request.url.split('__f')[1],content_type='font/ttf',headers={'access-control-allow-origin':'*'}))
    g=c.new_page()
    def abre(u):
        g.goto(W+u);g.wait_for_function("/cm/.test(document.body.innerText)&&!/Cargando la prev|Comprobando|Calculando|Consultando/.test(document.body.innerText)",timeout=60000);g.wait_for_timeout(2500);g.add_style_tag(content='*{transition:none!important;animation:none!important}.dock,.toast,.fcmini{display:none!important}')
    abre('/');g.screenshot(path='home.png');g.screenshot(path='home-full.png',full_page=True)
    abre('/palarinsal');g.screenshot(path='pal.png')
    print(g.evaluate("document.fonts.check('700 20px \"Rethink Sans\"')"))
    g.evaluate("document.querySelector('.bar').style.position='static'")
    for i in range(0,6000,500):g.evaluate(f'scrollTo(0,{i})');g.wait_for_timeout(120)
    g.evaluate('scrollTo(0,0)');g.wait_for_timeout(400);g.screenshot(path='pal-full.png',full_page=True)
    g.locator('#stack').screenshot(path='stack.png')
    t=g.evaluate("document.body.innerText");open('pal.txt','w').write(t)
    b.close()
