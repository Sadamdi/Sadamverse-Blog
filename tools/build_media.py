"""Collect real screenshots, design renders and demo clips for each project into assets/shots/
and write assets/media.js (window.MEDIA = {project key: [{src, kind, cap}]}).
Sources: local project folders next to this repo, files committed in the public repos (via gh).
kind: web (16:10 crop from the top), mobile (phone screen), video, logo, art, diagram, design (FigCraft render).
usage: python tools/build_media.py                 every project
       python tools/build_media.py smart SKAKMAT   only these, the others stay as they are in media.js"""
import os, io, re, json, base64, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..'); OUT=os.path.join(ROOT,'public','assets','shots')
A=next(p for p in __import__('pathlib').Path(__file__).resolve().parents if (p/'.git').exists()).parent.as_posix()+'/'
KOP=A+'koperasi/docs/local/qa-evidence/ec-full-e2e-2026-10-06/screenshots/'
KEV=A+'Kelilink/documents/06-testing/evidence-2026-09-14/'
SHP=A+'SmartAI/SMART/design/render/hp/'; SDR=A+'SmartAI/SMART/design/render/'
CAP=os.path.join(HERE,'_cap','').replace('\\','/')  # screens captured from locally built apps (tools/_pw.py, tools/_cap.py)
KLV=A+'Kelilink/documents/promo-video/out/'; KLR=A+'Kelilink/documents/promo-video/public/rec/'
DNE=A+'deep-notes/docs/version/evidence/v20261128-figcraft-reactive-bubi/'
M={
 'Soko':[(A+'koperasi/Dokument/images/arsitektur-overview.png','diagram','Architecture overview'),
   (CAP+'sk-b-home.png','web','Member store: home (local run, own test data)'),(CAP+'sk-b-home2.png','web','Popular products'),
   (CAP+'sk-b-products.png','web','Catalogue with filters'),(CAP+'sk-b-detail.png','web','Product detail'),(CAP+'sk-home.png','web','Member sign-in')],
 'Kelilink':[(KLV+'kelilink-v2-16x9-ringan.mp4','video','Promo film, 90 s'),
   ('rec:b0-home','mobile','Buyer home: vendors nearby'),('rec:b1-map','mobile','Live vendor map'),('rec:b2-shop','mobile','Vendor menu'),('rec:b3-order','mobile','Order'),
   ('rec:b4-chat','mobile','Chat with the vendor'),('rec:b5-status','mobile','Calls and order status'),('rec:s1-home','mobile','Vendor: go live'),('rec:s2-heat','mobile','Demand heatmap'),
   ('rec:s3-saran','mobile','Where to sell next'),('rec:s4-ask','mobile','Sales summary + AI assistant'),('rec:s6-menu','mobile','Menu & stock'),('rec:s7-spots','mobile','Regular spots'),
   (A+'Kelilink/logo/Logo only.png','logo','Kelilink')],
 'smart':[('duo:web:s3:hp:s8','design','Sign in, web and Android app (FigCraft)'),('duo:web:s6:hp:s12','design','Home, web and Android app (FigCraft)'),(A+'SmartAI/SMART/design/logo/ikon-512.png','logo','SMART'),
   ('proto:web:s6','design','Web home (FigCraft)'),('proto:web:s32','design','Web: scholarships on a globe (FigCraft)'),('proto:web:s13','design','Web recommendations (FigCraft)'),
   ('proto:web:s25','design','Web: scholarship detail (FigCraft)'),('proto:web:s17','design','Web assistant (FigCraft)'),('proto:web:s30','design','Web calendar (FigCraft)'),
   (CAP+'sm-2.png','web','Live web: sign in'),
   ('proto:hp:s12','mobile','Home (FigCraft)'),('proto:hp:s23','mobile','Recommendations (FigCraft)'),('proto:hp:s47','mobile','Scholarships on a globe (FigCraft)'),
   ('proto:hp:s42','mobile','Scholarship detail (FigCraft)'),('proto:hp:s49','mobile','Calendar (FigCraft)'),('proto:hp:s28','mobile','Assistant (FigCraft)')],
 'gandengin':[('crop:48','mobile','Home'),('crop:466','mobile','Search results with the agent’s reasons'),('crop:884','mobile','Programme details'),('crop:1302','mobile','Studio: scripts and claim check'),('crop:1720','mobile','Teleprompter while recording'),('crop:2138','mobile','Commission log')],
 'deep-notes':[(DNE+'companion-study-flow-desktop-1440.webm','video','Study flow with Bubi'),('site:assets/deepnotes.webp','web','Home'),(DNE+'workspaces-desktop-1440.png','web','Notebooks'),
   (DNE+'workspace-detail-desktop-1440.png','web','Notebook detail'),(DNE+'game-round-reaction-mobile-390.webm','video','Quiz round, mobile'),(DNE+'home-mobile-390.png','mobile','Home, mobile'),
   (DNE+'companion-citation-mobile-390.png','mobile','Answer with citations')],
 'SKAKMAT':[('gh:SKAKMAT:docs/gambar/v2/12_semua_terkirim_penanda.jpg','web','Board with every member’s proposal'),('gh:SKAKMAT:docs/gambar/v2/13_penilaian_c1_c5.jpg','web','Individual scoring C1–C5'),
   ('gh:SKAKMAT:docs/gambar/v2/17a_hasil_atas.jpg','web','Round result with TOPSIS'),('gh:SKAKMAT:docs/gambar/v2/17b_borda.jpg','web','Group decision with Borda'),
   ('gh:SKAKMAT:docs/gambar/v2/03_lobi.jpg','web','Match lobby'),('gh:SKAKMAT:docs/gambar/erd_skakmat.png','diagram','ERD')],
 'TalentHub':[(CAP+'th-1.png','mobile','Home: search, categories, picks for you'),(CAP+'th-2.png','mobile','Job detail with sticky apply bar'),
   (CAP+'th-4.png','mobile','Application tracker with progress steps'),(CAP+'th-3.png','mobile','Talent profile'),
   (CAP+'th-0.png','mobile','Sign in'),('gh:TalentHub:Talent Hub.png','art','TalentHub')],
 'APK-Resep-AI':[(CAP+'tf-0.png','mobile','Welcome'),(CAP+'tf-1.png','mobile','What is in your kitchen?'),(CAP+'tf-2.png','mobile','Recipe detail'),
   ('gh:APK-Resep-AI:img/APP.png','art','Tastify')],
 'GDGOC-Ecommerce':[(CAP+'gd-0.png','web','Storefront, local run with seed data'),(CAP+'gd-1.png','web','Catalogue')],
 'SekitarKampus':[(CAP+'skp-home.png','web','Home: find small businesses around campus'),('site:assets/shots/sekitarkampus/01.webp','web','Interactive map (Leaflet)'),
   ('site:assets/shots/sekitarkampus/02.webp','web','Directory cards'),('site:assets/shots/sekitarkampus/03.webp','web','Filter by campus and category')],
 'BGN':[(CAP+'bgn-login.png','web','Sign in, live on Vercel')],
 'SahabatBuku':[('gh:SahabatBuku:preview.png','web','SahabatBuku')],
 'smartcook':[(CAP+'sc-8.png','mobile','Home: what shall we cook today?'),(CAP+'sc-12.png','mobile','Recipe search'),(CAP+'sc-13.png','mobile','Recipe detail + ingredients'),
   (CAP+'sc-10.png','mobile','SmartChef AI chatbot'),(CAP+'sc-5.png','mobile','Taste preferences'),(CAP+'sc-6.png','mobile','Kitchen equipment'),
   (CAP+'sc-2.png','mobile','Onboarding'),(CAP+'sc-1.png','mobile','Sign up'),(CAP+'sc-11.png','mobile','Profile & settings'),
   ('gh:smartcook-frontend:image/mainLogo.jpg','logo','SmartCook')],
}
# a picture that is on the server already is never sent again, so new pictures for a project go in a new folder
FOLDER={'smart':'smart-2','SKAKMAT':'skakmat-2','SekitarKampus':'sekitarkampus-2'}
PROTO={}
def proto(which,sid):  # one screen out of SMART's clickable prototype, which holds every screen as a picture
    if which not in PROTO: PROTO[which]=open(A+f'SmartAI/SMART/design/prototipe-{which}.html',encoding='utf-8').read()
    return base64.b64decode(re.search(rf'<section id="{sid}"[^>]*>\s*<img[^>]*?src="data:image/\w+;base64,([^"]+)"',PROTO[which])[1])
def duo(web,phone):  # the web page with the phone app in front of it, on the app's own evening sky
    W,H,Z=1280,800,2; stops=[(0,(10,18,64)),(.55,(74,47,150)),(.82,(196,80,146)),(1,(84,48,140))]
    sky=Image.new('RGB',(1,H*Z))
    for y in range(H*Z):
        p=y/(H*Z-1); k=max(i for i in range(len(stops)-1) if stops[i][0]<=p); (a,c),(b,d)=stops[k],stops[k+1]; f=(p-a)/(b-a); sky.putpixel((0,y),tuple(round(m+(n-m)*f) for m,n in zip(c,d)))
    o=sky.resize((W*Z,H*Z)).convert('RGBA')
    for b,(w,x,y,r) in ((web,(1010,56,84,18)),(phone,(300,916,128,38))):
        im=Image.open(io.BytesIO(b)).convert('RGB'); h=round(im.height*w/im.width); im=im.resize((w*Z,h*Z),Image.LANCZOS)
        m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,im.width-1,im.height-1),r*Z,fill=255)
        sh=Image.new('RGBA',o.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x*Z,(y+16)*Z,(x+w)*Z,(y+16+h)*Z),r*Z,fill=(6,8,34,150)); o=Image.alpha_composite(o,sh.filter(ImageFilter.GaussianBlur(26*Z)))
        o.paste(im,(x*Z,y*Z),m)
    out=io.BytesIO(); o.convert('RGB').save(out,'PNG'); return out.getvalue()
def load(src):
    if src.startswith('proto:'): return proto(*src.split(':')[1:])
    if src.startswith('duo:'): _,a,b,c,d=src.split(':'); return duo(proto(a,b),proto(c,d))
    if src.startswith('rec:'):  # newest Kelilink build, frame 3/4 into each screen recording
        d=KLR+src[4:]; fs=sorted(os.listdir(d)); return open(os.path.join(d,fs[int(len(fs)*.75)]),'rb').read()
    if src.startswith('crop:'):  # one phone out of the gandengin overview picture
        x=int(src[5:]); b=io.BytesIO(); Image.open(A+'pecut-eyay/gandengin/design/render/Aplikasi.png').convert('RGB').crop((x,55,x+390,899)).save(b,'PNG'); return b.getvalue()
    if src.startswith('gh:'):
        _,repo,path=src.split(':',2)
        r=subprocess.run(['gh','api',f'repos/Sadamdi/{repo}/contents/{path}','-H','Accept: application/vnd.github.raw'],capture_output=True)
        if r.returncode: raise RuntimeError(r.stderr.decode()[:200])
        return r.stdout
    return open(src,'rb').read()
slug=lambda k:FOLDER.get(k) or k.lower().replace(' ','-')
ONLY=sys.argv[1:]; MJS=os.path.join(ROOT,'public','assets','media.js')
old=json.loads(open(MJS,encoding='utf-8').read().removeprefix('window.MEDIA=').rstrip().removesuffix(';')) if ONLY else {}
media={}
for key,items in M.items():
    if ONLY and key not in ONLY: media[key]=old[key]; continue
    d=os.path.join(OUT,slug(key)); os.makedirs(d,exist_ok=True); lst=[]
    for i,(src,kind,cap) in enumerate(items):
        if src.startswith('site:'): lst.append({'src':src[5:],'kind':kind,'cap':cap}); continue  # a picture the site has already
        try: b=load(src)
        except Exception as e: print('skip',key,src,e); continue
        if kind=='video':
            name=f'{i:02d}.webm'; dst=os.path.join(d,name)
            if src.endswith('.webm'): open(dst,'wb').write(b)
            else:  # H.264 does not play in every browser build: re-encode to VP9 and grab a poster frame
                subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-c:v','libvpx-vp9','-b:v','0','-crf','42','-row-mt','1','-deadline','good','-cpu-used','4','-vf','scale=1280:-2','-c:a','libopus','-b:a','64k',dst],check=True)
                subprocess.run(['ffmpeg','-y','-v','error','-ss','8','-i',src,'-frames:v','1','-vf','scale=1280:-2',os.path.join(d,f'{i:02d}.jpg')],check=True)
                subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-c:v','libx264','-crf','28','-preset','slow','-vf','scale=1280:-2','-c:a','aac','-b:a','96k','-movflags','+faststart',os.path.join(d,f'{i:02d}.mp4')],check=True)
                lst.append({'src':f'assets/shots/{slug(key)}/{name}','mp4':f'assets/shots/{slug(key)}/{i:02d}.mp4','kind':kind,'cap':cap,'poster':f'assets/shots/{slug(key)}/{i:02d}.jpg'}); print(key,name,kind); continue
        else:
            im=Image.open(io.BytesIO(b)).convert('RGBA' if kind in ('logo','art') else 'RGB')
            if kind=='web':
                w=1280; im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS); im=im.crop((0,0,w,min(im.height,800)))
            elif kind=='mobile': w=420; im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
            else: im.thumbnail((1280,1280))
            name=f'{i:02d}.webp'; im.save(os.path.join(d,name),quality=80)
        lst.append({'src':f'assets/shots/{slug(key)}/{name}','kind':kind,'cap':cap}); print(key,name,kind)
    media[key]=lst
open(MJS,'w',encoding='utf-8',newline='\n').write('window.MEDIA='+json.dumps(media,ensure_ascii=False)+';')
print('done',sum(len(v) for v in media.values()))
