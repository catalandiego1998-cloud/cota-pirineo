from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True)
    g.goto('https://cotapirineo.pages.dev/formigal',wait_until='load',timeout=60000);g.wait_for_timeout(9000);g.screenshot(path='ficha-f.png')
    g.evaluate("()=>{const e=document.getElementById('aludH');scrollTo(0,scrollY+e.getBoundingClientRect().top-260)}");g.wait_for_timeout(1200);g.screenshot(path='alud-f.png');b.close()
