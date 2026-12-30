"""Fetch every public, non-fork repo of the owner with its README and write assets/projects.js.
Usage: python tools/build_projects.py            (needs the GitHub CLI `gh`, logged in)
       python tools/build_projects.py --images   (offline: only puts the pictures from LOCAL into the current projects.js)
       python tools/build_projects.py --readmes  (offline: takes mail addresses out of the current readmes.js)"""
import json,subprocess,re,os,base64,sys
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','public','assets','projects.js')
USER='Sadamdi'
def gh(*a,inp=None):
    r=subprocess.run(['gh',*a],input=inp,capture_output=True)
    return r.stdout.decode('utf-8') if r.returncode==0 else None
# local screenshots win over README images; curated category and blurbs
LOCAL={'smart':'assets/smart.webp','SekitarKampus':'assets/sekitarkampus.webp','TalentHub':'assets/talenthub.jpg','APK-Resep-AI':'assets/resepai.webp',
 'smartcook':'assets/smartcook.svg','GDGOC-Ecommerce':'assets/gdgoc-ecommerce.svg','BGN':'assets/bgn.svg','DOT_Challenge':'assets/bengkel-api.svg',
 'image-organize':'assets/photo-organizer.svg','hmps':'assets/himatif-berita.webp'}
CAT={'hmps':'web ai','smart':'ai mobile web','smartcook':'mobile backend ai','kaneo-mcp':'ai backend','GDGOC-Ecommerce':'backend web','BGN':'backend web',
 'TalentHub':'backend mobile','DOT_Challenge':'backend','SekitarKampus':'web','APK-Resep-AI':'mobile ai','deep-notes':'ai web','SKAKMAT':'web','gandengin':'ai mobile backend',
 'moltbook-agentic-ai':'ai','image-organize':'ai','SahabatBuku':'web','smartcook-backend':'backend','smartcook-frontend':'mobile','deepseek-chat':'ai web',
 'comgraph':'other','arduino-songs':'other','DATSTRUK_UAS':'other','Sadamverse-Blog':'web','APK-Resep-Online':'mobile','APK-Resep-Offline':'mobile',
 'software-engineering-Kel-2-Web-App-Evaluasi-Pembelajaran':'web','hasil-oprec-gdgoc':'web'}
NAME={'APK-Resep-AI':'Tastify','DOT_Challenge':'Bengkel Service API','BGN':'SIPGN-BGN','image-organize':'Smart Photo Organizer','hmps':'HIMATIF Encoder platform',
 'moltbook-agentic-ai':'Moltbook Agent','smart':'SMART','software-engineering-Kel-2-Web-App-Evaluasi-Pembelajaran':'Web App Evaluasi Pembelajaran'}
BLURB={'gandengin':'AI agent for affiliate marketers who work from a phone, Tech League 2026/27 GDGoC IPB',
 'smart':'Scholarship monitoring and recommendations with machine learning','deep-notes':'AI study notebook that answers only from your group’s sources, STACK 2026 GDGoC ITB',
 'SKAKMAT':'Group decision support system for consultative chess, final project','TalentHub':'Talent management for job seekers and companies, 1st Best Team Maliki Tech Fest 2025',
 'BGN':'Monitoring for the national free-meal program','SekitarKampus':'Directory of small businesses around campus, Web In Action 2025',
 'image-organize':'Desktop app that sorts photos with CLIP embeddings and face recognition','smartcook':'Recipes, fridge tracking and an AI chatbot',
 'APK-Resep-AI':'AI recipe app, Best Project GDSC UIN Malang 2024','GDGOC-Ecommerce':'Store built for Study Jam 2026, GDGOC UIN Malang',
 'DOT_Challenge':'Vehicle service records API, DOT Malang technical challenge 2026','moltbook-agentic-ai':'Autonomous Gemini agent with a live dashboard',
 'SahabatBuku':'Book lending and catalogue platform','hmps':'Full-stack organisation platform: news, events, store, admin panel and a 40-tool AI agent','comgraph':'Computer graphics coursework and a 90-second animation'}
SKIP={'Sadamdi','hasil-oprec-gdgoc','smartcook-backend','moltbook-agentic-ai','deepseek-chat','DATSTRUK_UAS','comgraph','APK-Resep-Offline','APK-Resep-Online',
 'shield-up','smartcook-uas-multiplatform','smartcook-uas-mobile','sipeka-lab','Sadamdi.github.io'}  # kept off the portfolio on purpose
DEMO={'gandengin':'https://gandengin.vercel.app','BGN':'https://bgn-xi.vercel.app','smart':'https://smart-web-three.vercel.app','deep-notes':'https://deepnotes-app.vercel.app','kaneo-mcp':None}
NAME.update({'gandengin':'Gandengin','deep-notes':'Deep Notes','smartcook':'SmartCook','kaneo-mcp':'kaneo-mcp','SKAKMAT':'SKAKMAT','smartcook-backend':'SmartCook API'})
LOCAL['deep-notes']='assets/deepnotes.webp'; LOCAL['gandengin']='assets/gandengin.webp'; LOCAL['SKAKMAT']='assets/shots/skakmat/00.webp'; LOCAL['Sadamverse-Blog']='assets/og-sadamverse-2.jpg'
def no_mail(html):
    """a README may give a mail address; the page never shows one, visitors use the contact form"""
    html=re.sub(r'<a [^>]*href="mailto:[^"]*"[^>]*>.*?</a>','(contact form)',html,flags=re.S)
    return re.sub(r'\b[\w.+-]+@(?!github\.com|example\.)[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|id|dev|io)\b','(contact form)',html)
if '--readmes' in sys.argv:  # the filter again on the READMEs that are here, without going online
    f=os.path.join(os.path.dirname(OUT),'readmes.js')
    rm=json.loads(open(f,encoding='utf-8').read().removeprefix('window.READMES=').rstrip().removesuffix(';')); new={k:no_mail(v) for k,v in rm.items()}
    open(f,'w',encoding='utf-8',newline='\n').write('window.READMES='+json.dumps(new,ensure_ascii=False,separators=(',',':'))+';')
    sys.exit(print('changed:',', '.join(k for k in rm if rm[k]!=new[k]) or 'nothing'))
if '--images' in sys.argv:
    cur=json.loads(open(OUT,encoding='utf-8').read().removeprefix('window.PROJECTS=').rstrip().removesuffix(';'))
    for p in cur:
        if p['repo'] in LOCAL: p['img']=LOCAL[p['repo']]
    open(OUT,'w',encoding='utf-8',newline='\n').write('window.PROJECTS='+json.dumps(cur,ensure_ascii=False,separators=(',',':'))+';')
    sys.exit(print('pictures updated ->',OUT))
repos=json.loads(gh('api',f'users/{USER}/repos?per_page=100&type=owner&sort=updated'))
# when each project started (first commit, or what the resume says); the page shows the newest first
START={'gandengin':'2026-12-24','deep-notes':'2026-11-19','SKAKMAT':'2026-11-17','smart':'2026-10-27','kaneo-mcp':'2026-07-02','Kelilink':'2026-06-23',
 'DOT_Challenge':'2026-06-15','GDGOC-Ecommerce':'2026-05-04','BGN':'2026-04-28','Soko':'2026-03','smartcook':'2026-02-17','SahabatBuku':'2026-01-19',
 'image-organize':'2025-11-23','SekitarKampus':'2025-10','Asisten Cilik':'2025-09','TalentHub':'2025-08','hmps':'2025-03','APK-Resep-AI':'2024-10-26','Sadamverse-Blog':'2024-10-25'}
PRIVATE=[
 {'repo':None,'name':'Soko','desc':'Digital cooperative aggregator: five Go services (core, aggregator, supply chain, savings and loans, accounting) on one shared infrastructure.','private':True,
  'langs':['Go','PostgreSQL','Redis','MinIO'],'cat':'backend','img':'assets/soko.svg','facts':[['553','REST endpoints'],['240+','SQL migrations'],['5','Go services']],'role':'Backend engineer · Mar 2026 – now'},
 {'repo':None,'name':'Kelilink','desc':'Location-based platform that connects street vendors with nearby customers, with radius search and realtime tracking.','private':True,
  'langs':['TypeScript','PostGIS','Socket.IO','Prisma'],'cat':'backend mobile','img':'assets/kelilink.svg','facts':[['15','modules'],['85','endpoints'],['19','tables']],'role':'Backend engineer · Jun 2026 – now'},
 {'repo':None,'name':'Asisten Cilik','desc':'Educational AR app for children with an AI virtual assistant.','private':True,
  'langs':['Flutter','Node.js','Gemini'],'cat':'mobile ai','img':'assets/asistencilik.svg','facts':[],'role':'Mobile developer'}]
# frontend / backend split shown on every card and in the detail view
FEBE={'Soko':('Web & mobile clients (team)','Go · Fiber · GORM · PostgreSQL · Redis · MinIO'),
 'Kelilink':('Flutter app (Android)','Express · Prisma · PostGIS · Socket.IO · FCM'),
 'Asisten Cilik':('Flutter · AR','Node.js · Gemini'),
 'gandengin':('Flutter · go_router','Express 5 · TypeScript · PostgreSQL · AI agent'),
 'deep-notes':('React 19 · Vite · three.js','Express 5 · PostgreSQL · Vitest'),
 'smart':('Flutter app + web','Python API · ML recommendations'),
 'smartcook':('Flutter mobile · offline cache','Express · MongoDB · JWT'),
 'hmps':('React 18 · TypeScript · TanStack Query','Express · MongoDB · Gemini/OpenAI agent'),
 'kaneo-mcp':('Used from Claude / Cursor','TypeScript · Node.js · MCP SDK'),
 'TalentHub':('Flutter · Provider · Dio','Node.js · Express'),
 'BGN':('React','Express · Prisma · PostgreSQL · Redis'),
 'GDGOC-Ecommerce':('React','Go net/http · Clean Architecture · MongoDB Atlas'),
 'SekitarKampus':('React · interactive maps','Static, GitHub Pages'),
 'DOT_Challenge':('API only','NestJS · Prisma · PostgreSQL · JWT · Swagger'),
 'APK-Resep-AI':('Flutter','DummyJSON API · Google Generative AI'),
 'SKAKMAT':('HTML · CSS · JavaScript','FastAPI · SQLite · python-chess'),
 'moltbook-agentic-ai':('Live dashboard','Node.js · Gemini agent loop'),
 'SahabatBuku':('PHP views · CSS · JS','PHP 7'),
 'smartcook-backend':('API only','Express · MongoDB · JWT'),
 'APK-Resep-Online':('Flutter','DummyJSON API'),'APK-Resep-Offline':('Flutter','Local recipe data')}
GALLERY={'Kelilink':[f'assets/shots/kelilink/{n}.webp' for n in ['1-status','2-peta','3-chat','4-rute','5-insight','6-profil']]}
for p in PRIVATE:
    if p['name'] in FEBE: p['fe'],p['be']=FEBE[p['name']]
    if p['name'] in GALLERY: p['gallery']=GALLERY[p['name']]; p['img']=GALLERY[p['name']][1]
out=[]
for r in repos:
    if r['fork'] or r['private'] or r['name'] in SKIP: continue
    n=r['name']; langs=json.loads(gh('api',f'repos/{USER}/{n}/languages') or '{}')
    md=gh('api',f'repos/{USER}/{n}/readme','--jq','.content')
    html=''; img=None
    if md:
        text=base64.b64decode(md).decode('utf-8','replace')
        html=gh('api','-X','POST','markdown','--input','-',inp=json.dumps({'text':text,'mode':'gfm','context':f'{USER}/{n}'}).encode()) or ''
        # README paths like design/logo.png only work on github.com: point them at the raw file
        html=re.sub(r'(<img[^>]*?\ssrc=")(?!https?:|data:|#)([^"]+)"',lambda m:m.group(1)+f'https://raw.githubusercontent.com/{USER}/{n}/HEAD/'+re.sub(r'^\./','',m.group(2))+'"',html)
        html=re.sub(r'(<a[^>]*?\shref=")(?!https?:|mailto:|#)([^"]+)"',lambda m:m.group(1)+f'https://github.com/{USER}/{n}/blob/HEAD/'+re.sub(r'^\./','',m.group(2))+'"',html)
        html=no_mail(html).replace('<a ','<a target="_blank" rel="noopener" ')
        m=re.search(r'<img[^>]+src="(https://[^"]+\.(?:png|jpe?g|gif|webp))"',html,re.I)
        if m and not any(x in m.group(1) for x in ['shields.io','badge','github.com/'+'Sadamdi.png','avatars']) and not re.match(r'https://github.com/[^/]+\.png',m.group(1)): img=m.group(1)
    out.append({'repo':n,'name':NAME.get(n,n),'desc':BLURB.get(n) or r['description'] or '',
      'url':r['html_url'],'demo':DEMO.get(n,r['homepage'] or None),'stars':r['stargazers_count'],'updated':r['pushed_at'][:10],
      'langs':list(langs)[:4],'topics':r.get('topics',[]),'cat':CAT.get(n,'other'),'img':LOCAL.get(n) or img,'readme':html,
      **({'fe':FEBE[n][0],'be':FEBE[n][1]} if n in FEBE else {})})
    print(n, 'readme' if html else '-', 'demo' if r['homepage'] else '')
out=sorted(PRIVATE+out,key=lambda p:START.get(p['repo'] or p['name'],''),reverse=True)  # a repo without a date goes last
# the READMEs are most of the weight and only show in the project dialog, so they go in their own file, loaded on open
rm={}
for p in out:
    if p.get('readme'): rm[p['repo']]=p['readme']; p['readme']=1
    elif 'readme' in p: p['readme']=0
open(OUT,'w',encoding='utf-8').write('window.PROJECTS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';')
open(os.path.join(os.path.dirname(OUT),'readmes.js'),'w',encoding='utf-8').write('window.READMES='+json.dumps(rm,ensure_ascii=False,separators=(',',':'))+';')
print(len(out),'projects ->',OUT)
