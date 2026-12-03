# Dev helper (not deployed): run the page headless and report JS errors, card count and layout widths.
import subprocess, os, re, sys
W = sys.argv[1] if len(sys.argv) > 1 else '1440'
s = open('index.html', encoding='utf-8').read()
hook = ("<script>window.__errs=[];addEventListener('error',e=>{__errs.push((e.message||'')+' @'+(e.lineno||''))});"
        "addEventListener('unhandledrejection',e=>__errs.push('rej '+e.reason));"
        "setTimeout(()=>{const b=document.body;b.setAttribute('data-errs',JSON.stringify(__errs));"
        "b.setAttribute('data-cards',document.querySelectorAll('.card').length);"
        "b.setAttribute('data-w',innerWidth+'/'+document.documentElement.scrollWidth+'/'+document.querySelector('.hero .copy').offsetWidth)},4000)</script>")
s = s.replace('<head>', '<head>' + hook, 1)
open('_e.html', 'w', encoding='utf-8').write(s)
e = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if not os.path.exists(e):
    e = r'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
r = subprocess.run([e, '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=%s,844' % W,
                    '--user-data-dir=%s\\eshot_err' % os.environ['TEMP'], '--virtual-time-budget=6000', '--dump-dom',
                    'file:///' + os.path.abspath('_e.html').replace('\\', '/')], capture_output=True, text=True, encoding='utf-8', timeout=120)
m = re.search(r'<body[^>]*>', r.stdout)
print(m.group(0)[:1500] if m else r.stdout[:500])
os.remove('_e.html')
