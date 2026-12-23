from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True)
    g.goto('https://cotapirineo.pages.dev/candanchu',wait_until='networkidle',timeout=60000);g.wait_for_timeout(3000)
    print(g.evaluate("""()=>[...document.querySelectorAll('*')].filter(e=>/^Cota de nieve/.test((e.textContent||'').trim())&&e.children.length<3).slice(0,6).map(e=>[e.tagName,e.className,e.textContent.trim().slice(0,60),e.getBoundingClientRect().top|0,e.parentElement.className])"""))
    y=g.evaluate("""()=>{const e=[...document.querySelectorAll('*')].filter(e=>/^Cota de nieve/.test((e.textContent||'').trim())&&e.children.length<3)[0];scrollTo(0,scrollY+e.getBoundingClientRect().top-420);return scrollY}""")
    g.wait_for_timeout(900);g.screenshot(path='web.png');b.close()
