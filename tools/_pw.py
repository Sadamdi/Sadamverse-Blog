# Dev helper (not deployed): drive a local app with Playwright and save screenshots to tools/_cap/.
# usage: python tools/_pw.py URL prefix W H "step;step;..."
#   step: wait:ms | click:x,y | shot:name | type:text | key:Enter | scroll:dy | goto:url
import sys, os
from playwright.sync_api import sync_playwright
url, pre, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
steps = sys.argv[5].split(';') if len(sys.argv) > 5 else ['wait:6000', 'shot:0']
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_cap'); os.makedirs(d, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=W < 600, has_touch=W < 600)
    pg.goto(url, wait_until='load', timeout=60000)
    for s in steps:
        k, _, v = s.partition(':')
        if k == 'wait': pg.wait_for_timeout(int(v))
        elif k == 'click': x, y = map(float, v.split(',')); pg.mouse.click(x, y); pg.wait_for_timeout(900)
        elif k == 'type': pg.keyboard.type(v); pg.wait_for_timeout(300)
        elif k == 'key': pg.keyboard.press(v); pg.wait_for_timeout(600)
        elif k == 'scroll': pg.mouse.move(W / 2, H / 2); pg.mouse.wheel(0, float(v)); pg.wait_for_timeout(900)
        elif k == 'goto': pg.goto(v, wait_until='load'); pg.wait_for_timeout(3000)
        elif k == 'shot':
            out = os.path.join(d, f'{pre}-{v}.png'); pg.screenshot(path=out); print(out)
    b.close()
