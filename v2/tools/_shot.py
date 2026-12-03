# Dev helper (not deployed): headless screenshot of index.html.
# usage: python _shot.py name W H pos theme [modal]
#   pos: 0..1  -> hero with the 3D stack forced to that assembly progress
#        #id   -> page with everything above that section hidden, so it sits at the top
import sys, subprocess, os
name, W, H, pos, theme = sys.argv[1:6]
modal = sys.argv[6] if len(sys.argv) > 6 else None
s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'), encoding='utf-8').read()
css = ''
if pos.startswith('#'):
    order = ['.pin', '.proof', '#skills', '#work', '#more', '#resume', '#contact']
    hide = []
    for sel in order:
        if sel == pos:
            break
        hide.append(sel)
    css = '<style>%s{display:none!important}.reveal,.tc{opacity:1!important;transform:none!important}</style>' % ','.join(hide)
    a = '0'
else:
    a = pos
s = s.replace('const a=reduce?1:pr;', 'const a=window.__A??(reduce?1:pr);')
inj = ("<script>window.__A=%s;localStorage.setItem('theme','%s');document.documentElement.dataset.theme='%s';"
       "addEventListener('load',()=>{%s});</script>%s") % (
    a, theme, theme, "setTimeout(()=>document.querySelector('.card[data-i=\"%s\"]').click(),400);" % modal if modal else "", css)
s = s.replace('<script src="assets/projects.js"></script>', inj + '<script src="assets/projects.js"></script>')
tmp = '_t_%s.html' % name
open(tmp, 'w', encoding='utf-8').write(s)
e = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if not os.path.exists(e):
    e = r'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
out = os.path.abspath('_s_%s.png' % name)
if int(W) < 500:  # headless windows have a ~500px minimum: frame the page in an iframe of the real width
    wrap = '_w_%s.html' % name
    open(wrap, 'w', encoding='utf-8').write('<body style="margin:0;background:#888"><iframe src="%s" style="border:0;width:%spx;height:%spx"></iframe>' % (tmp, W, H))
    tmp_shot, W = wrap, '520'
else:
    tmp_shot = tmp
subprocess.run([e, '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
                '--user-data-dir=%s\\eshot_%s' % (os.environ['TEMP'], name), '--window-size=%s,%s' % (W, H),
                '--virtual-time-budget=7000', '--screenshot=' + out,
                'file:///' + os.path.abspath(tmp_shot).replace('\\', '/')], timeout=150, capture_output=True)
os.remove(tmp)
if tmp_shot != tmp:
    os.remove(tmp_shot)
print(out, os.path.exists(out))

