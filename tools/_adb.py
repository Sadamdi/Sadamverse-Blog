# Dev helper (not deployed): drive the Android emulator and save screenshots to tools/_cap/.
# usage: python tools/_adb.py prefix "step;step"   step: wait:ms | tap:x,y | text:abc | key:CODE | swipe:x1,y1,x2,y2 | shot:name
import sys, os, subprocess, time
pre = sys.argv[1]; steps = sys.argv[2].split(';')
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_cap'); os.makedirs(d, exist_ok=True)
sh = lambda *a: subprocess.run(['adb', 'shell', *a], capture_output=True)
for s in steps:
    k, _, v = s.partition(':')
    if k == 'wait': time.sleep(int(v) / 1000)
    elif k == 'tap': sh('input', 'tap', *v.split(',')); time.sleep(1.2)
    elif k == 'text': sh('input', 'text', v.replace(' ', '%s')); time.sleep(.6)
    elif k == 'key': sh('input', 'keyevent', v); time.sleep(.8)
    elif k == 'swipe': sh('input', 'swipe', *v.split(','), '400'); time.sleep(1.2)
    elif k == 'shot':
        sh('screencap', '-p', '/sdcard/_s.png'); out = os.path.join(d, f'{pre}-{v}.png')
        subprocess.run(['adb', 'pull', '/sdcard/_s.png', out], capture_output=True); print(out)
