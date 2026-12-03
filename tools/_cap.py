# Dev helper (not deployed): headless screenshot of any URL into tools/_cap/.
# usage: python tools/_cap.py URL name [W H] [wait_ms]
import sys, subprocess, os
url, name = sys.argv[1:3]
W, H = (sys.argv[3], sys.argv[4]) if len(sys.argv) > 4 else ('1440', '900')
wait = sys.argv[5] if len(sys.argv) > 5 else '9000'
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_cap'); os.makedirs(d, exist_ok=True)
e = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if not os.path.exists(e): e = r'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
out = os.path.join(d, name + '.png')
subprocess.run([e, '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
                '--user-data-dir=%s\\ecap_%s' % (os.environ['TEMP'], name), '--window-size=%s,%s' % (W, H),
                '--virtual-time-budget=' + wait, '--screenshot=' + out, url], timeout=150, capture_output=True)
print(out, os.path.exists(out))
