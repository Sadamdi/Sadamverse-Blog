"""Collect real screenshots, design renders and demo clips for each project into assets/shots/
and write assets/media.js (window.MEDIA = {project key: [{src, kind, cap}]}).
Sources: local project folders next to this repo, files committed in the public repos (via gh).
kind: web (16:10 crop from the top), mobile (phone screen), video, logo, art, diagram, design (FigCraft render).
usage: python tools/build_media.py"""
import os, io, json, shutil, subprocess, sys
from PIL import Image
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
 'smart':[(A+'SmartAI/SMART/design/logo-smart-512.png','logo','SMART'),(SHP+'e04.png','mobile','Sign in'),(SHP+'01.png','mobile','Home'),(SHP+'02-rekom.png','mobile','Recommendations'),
   (SHP+'03-jelajah.png','mobile','Explore scholarships'),(SHP+'04-kalender.png','mobile','Calendar & checklist'),(SHP+'05-profil.png','mobile','Profile'),
   (A+'SmartAI/SMART/design/screenshot/chat-model-ponsel.png','mobile','On-device AI chat'),
   (SDR+'W4 Detail Beasiswa Web.png','design','Scholarship detail (FigCraft)'),
   (SDR+'W5 Kalender Web.png','design','Deadline calendar (FigCraft)'),(SDR+'W7 Dokumen Web.png','design','Documents (FigCraft)'),
   (SDR+'W1 Dashboard Web.png','design','Web dashboard (FigCraft)'),(SDR+'W3 Rekomendasi Web.png','design','Web recommendations (FigCraft)'),(SDR+'W8 Chat Web.png','design','Web chat (FigCraft)'),(CAP+'sm-0.png','web','Live web: sign in')],
 'gandengin':[('crop:48','mobile','Home'),('crop:466','mobile','Search results with the agent’s reasons'),('crop:884','mobile','Programme details'),('crop:1302','mobile','Studio: scripts and claim check'),('crop:1720','mobile','Teleprompter while recording'),('crop:2138','mobile','Commission log')],
 'deep-notes':[(DNE+'companion-study-flow-desktop-1440.webm','video','Study flow with Bubi'),(DNE+'home-desktop-1440.png','web','Home'),(DNE+'workspaces-desktop-1440.png','web','Notebooks'),
   (DNE+'workspace-detail-desktop-1440.png','web','Notebook detail'),(DNE+'game-round-reaction-mobile-390.webm','video','Quiz round, mobile'),(DNE+'home-mobile-390.png','mobile','Home, mobile'),
   (DNE+'companion-citation-mobile-390.png','mobile','Answer with citations')],
 'SKAKMAT':[('gh:SKAKMAT:docs/gambar/14_lobi_daftar_pertandingan.jpg','web','Match lobby'),('gh:SKAKMAT:docs/gambar/02_papan_ronde1_ketua.jpg','web','Round 1 board, team lead'),
   ('gh:SKAKMAT:docs/gambar/05_penilaian_individual_c1_c5.jpg','web','Individual scoring C1–C5'),('gh:SKAKMAT:docs/gambar/08_hasil_penilaian.jpg','web','TOPSIS + Borda result'),
   ('gh:SKAKMAT:docs/gambar/15_panel_pertandingan_ketua_dan_anggota.jpg','web','Lead and member panels'),('gh:SKAKMAT:docs/gambar/erd_skakmat.png','diagram','ERD')],
 'TalentHub':[(CAP+'th-1.png','mobile','Home: search, categories, picks for you'),(CAP+'th-2.png','mobile','Job detail with sticky apply bar'),
   (CAP+'th-4.png','mobile','Application tracker with progress steps'),(CAP+'th-3.png','mobile','Talent profile'),
   (CAP+'th-0.png','mobile','Sign in'),('gh:TalentHub:Talent Hub.png','art','TalentHub')],
 'APK-Resep-AI':[(CAP+'tf-0.png','mobile','Welcome'),(CAP+'tf-1.png','mobile','What is in your kitchen?'),(CAP+'tf-2.png','mobile','Recipe detail'),
   ('gh:APK-Resep-AI:img/APP.png','art','Tastify')],
 'GDGOC-Ecommerce':[(CAP+'gd-0.png','web','Storefront, local run with seed data'),(CAP+'gd-1.png','web','Catalogue')],
 'Asisten Cilik':[(CAP+'ac-1.png','mobile','Pick a learning mode'),(CAP+'ac-2.png','mobile','Ask Ceria AI'),(CAP+'ac-0.png','mobile','Splash')],
 'SekitarKampus':[(CAP+'skp-0.png','web','Home: find small businesses around campus'),(CAP+'skp-map.png','web','Interactive map (Leaflet)'),
   (CAP+'skp-1.png','web','Directory cards'),(CAP+'skp-2.png','web','Filter by campus and category')],
 'BGN':[(CAP+'bgn-login.png','web','Sign in, live on Vercel')],
 'SahabatBuku':[('gh:SahabatBuku:preview.png','web','SahabatBuku')],
 'smartcook':[(CAP+'sc-8.png','mobile','Home: what shall we cook today?'),(CAP+'sc-12.png','mobile','Recipe search'),(CAP+'sc-13.png','mobile','Recipe detail + ingredients'),
   (CAP+'sc-10.png','mobile','SmartChef AI chatbot'),(CAP+'sc-5.png','mobile','Taste preferences'),(CAP+'sc-6.png','mobile','Kitchen equipment'),
   (CAP+'sc-2.png','mobile','Onboarding'),(CAP+'sc-1.png','mobile','Sign up'),(CAP+'sc-11.png','mobile','Profile & settings'),
   ('gh:smartcook-frontend:image/mainLogo.jpg','logo','SmartCook')],
}
def load(src):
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
slug=lambda k:k.lower().replace(' ','-')
media={}
for key,items in M.items():
    d=os.path.join(OUT,slug(key)); os.makedirs(d,exist_ok=True); lst=[]
    for i,(src,kind,cap) in enumerate(items):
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
open(os.path.join(ROOT,'public','assets','media.js'),'w',encoding='utf-8').write('window.MEDIA='+json.dumps(media,ensure_ascii=False)+';')
print('done',sum(len(v) for v in media.values()))
