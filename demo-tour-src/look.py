# The real live demo in a browser, with only the new files swapped in. Every non-GET call is blocked, so nothing is written.
import re
from playwright.sync_api import sync_playwright
N='/w/new/'
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,o in (('d',dict(viewport={'width':1440,'height':900})),('m',dict(p.devices['iPhone 13']))):
        o.pop('default_browser_type',None); c=b.new_context(**o); g=c.new_page(); errs=[]; bad=[]
        g.on('pageerror',lambda e:errs.append(str(e)[:160])); g.on('response',lambda r:bad.append((r.status,r.url[-60:])) if 'demo' in r.url and r.status>=400 else None)
        def route(r):
            u=r.request.url.split('?')[0]
            if r.request.method not in('GET','HEAD','OPTIONS'): print(name,'blocked',r.request.method,u[-40:]); return r.fulfill(status=200,content_type='application/json',body='{}')
            if u.endswith('/app.js') and 'app.xeronest.com' in u: return r.fulfill(path=N+'app.js',content_type='text/javascript')
            if u.endswith('/demo-tour.mjs'): return r.fulfill(path=N+'demo-tour.mjs',content_type='text/javascript')
            m=re.search(r'/media/demo/([\w-]+\.jpg)$',u)
            return r.fulfill(path=N+'media/demo/'+m[1]) if m else r.continue_()
        c.route('**/*',route)
        g.goto('https://app.xeronest.com/forge-api/demo/start?shop=us'); g.wait_for_selector('#xn-demo-tour',state='attached',timeout=40000); g.wait_for_timeout(2500); g.screenshot(path=f'/w/s_{name}1.png')
        print(name,'welcome open',g.evaluate("!!document.getElementById('xn-demo-tour').shadowRoot.querySelector('.wel[open]')"))
        g.click('text=Let me explore'); g.wait_for_timeout(1500); g.screenshot(path=f'/w/s_{name}2.png')
        bar=g.evaluate("(()=>{const q=document.getElementById('xn-demo-bar').getBoundingClientRect();return [q.left,q.right,q.width,q.height,innerWidth].map(Math.round)})()"); print(name,'bar',bar)
        g.click('#xn-demo-bar >> text=/^(Tour|Take the tour)$/'); g.wait_for_timeout(700); g.click('.hot'); g.wait_for_timeout(5200); g.screenshot(path=f'/w/s_{name}3.png')
        g.keyboard.press('/'); g.keyboard.press('Escape'); g.wait_for_timeout(300); print(name,'closed by Esc',g.evaluate("!document.getElementById('xn-demo-tour').shadowRoot.querySelector('dialog[open]')"))
        g.evaluate("location.hash='quotes'"); g.wait_for_timeout(2500); g.reload(); g.wait_for_timeout(4500); print(name,'welcome again after reload',g.evaluate("!!document.getElementById('xn-demo-tour')?.shadowRoot.querySelector('.wel[open]')"))
        g.click('#xn-demo-bar >> text=/Make it mine/'); g.wait_for_timeout(3500); print(name,'mine ->',g.url,'|',g.title()); g.screenshot(path=f'/w/s_{name}4.png')
        print(name,'errors',errs,'bad',bad); c.close()
    b.close()
