"""Draws the first design of this site as one SVG. Desktop, phone and motion notes go to agents/work/out/first-design.svg.

    python docs/design/first_design.py

The site has moved on since; agents/knowledge/design.md is how it looks now. Pictures come from public/assets.
"""
import base64,mimetypes,os
from xml.sax.saxutils import escape as E
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..','..'); IMG=os.path.join(ROOT,'public','assets')
BG,PANEL,LINE,TX,MU,AC,ACS,KEY,NUM,STR,INK='#f7f5ef','#ffffff','#d8d4c8','#1c1b19','#6b6860','#0f766e','#e3f1ee','#0550ae','#b35900','#0a3069','#141413'
MOT='#c2410c'
SANS="Inter";MONO="Liberation Mono"
o=[];defs=[];cid=[0]
def data(p):
    m=mimetypes.guess_type(p)[0] or 'image/png'
    return f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
def R(x,y,w,h,f=PANEL,s=None,r=0,sw=1,dash=None,op=1):
    o.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{f}" fill-opacity="{op}"'+(f' stroke="{s}" stroke-width="{sw}"' if s else '')+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
def T(x,y,t,size=16,c=TX,w=400,f=SANS,anchor='start',ls=0):
    o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{f}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="{anchor}" letter-spacing="{ls}">{E(t)}</text>')
def L(x1,y1,x2,y2,c=LINE,sw=1,dash=None): o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
def C(x,y,r,f): o.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>')
def G(n): o.append(f'<g id="{E(n)}">')
def EG(): o.append('</g>')
def img(p,x,y,w,h,r=0,fit='xMidYMin slice'):
    cid[0]+=1;i=f'clip{cid[0]}'
    defs.append(f'<clipPath id="{i}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/></clipPath>')
    o.append(f'<image clip-path="url(#{i})" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="{fit}" href="{data(p)}"/>')
def shot(n): return os.path.join(IMG,n)
def pill(x,y,t,fill=AC,c='#ffffff',size=12,pad=10):
    w=len(t)*size*0.62+pad*2; R(x,y,w,size+12,fill,r=4); T(x+pad,y+size+3,t,size,c,700,MONO); return w
def btn(x,y,t,primary=True,dark=False):
    w=len(t)*8.6+44
    if dark: R(x,y,w,48,'#7fd8c9',r=8); T(x+w/2,y+30,t,15,INK,700,anchor='middle')
    else: R(x,y,w,48,AC if primary else PANEL,None if primary else TX,r=8,sw=1.5); T(x+w/2,y+30,t,15,'#ffffff' if primary else TX,600,anchor='middle')
    return w
def note(x,y,t,w=None):
    """motion annotation"""
    w=w or len(t)*6.7+30; R(x,y,w,26,'#fff7ed',MOT,13,1,'4 3'); T(x+12,y+17,'◆ '+t,11.5,MOT,600,MONO)
def chip(x,y,t,on=False):
    w=len(t)*8.3+34; R(x,y,w,36,INK if on else PANEL,None if on else LINE,18); T(x+w/2,y+23,t,14,'#ffffff' if on else TX,500,anchor='middle'); return w
W=1440;X=120;CW=W-2*X
H=5080
o.append('<g id="Desktop 1440">'); R(0,0,W,H,BG)
# ---------- NAV ----------
G('Nav'); T(X,54,'sadamverse',20,TX,700,MONO); T(X+142,54,'/v1',20,AC,700,MONO)
for i,t in enumerate(['/about','/work','/experience','/contact']): T(540+i*130,52,t,15,TX if i==0 else MU,500,MONO)
R(1142,32,56,30,PANEL,LINE,15); C(1160,47,11,INK)
btn(1214,23,'Download CV',False); L(0,90,W,90); EG()
# ---------- HERO ----------
G('Hero'); y=160
w=pill(X,y,'GET'); T(X+w+12,y+18,'/engineers/sadamdi',15,MU,400,MONO); pill(X+w+196,y,'200 OK',ACS,AC)

for i,l in enumerate(['I build the backends','that cooperatives,','street vendors and','campuses run on.']): T(X,y+170+i*68,l,60,TX,700,ls=-2)
T(X,y+470,'Backend engineer in Malang. Go, TypeScript and Node.js, from schema',19,MU)
T(X,y+498,'design to production deploys. Lead GDGOC UIN Malang 2026/2027.',19,MU)
bw=btn(X,y+536,'See selected work'); btn(X+bw+14,y+536,'Get in touch',False)
note(X,y+604,'headline types in, words reveal 40ms apart')
# hero visual: 3D scene + photo + response card
hx=800
R(hx,y-10,520,640,'#f7f5ef',LINE,28,1,'6 5')
img(os.path.join(HERE,'stack.webp'),hx,y+10,520,430,28,'xMidYMid slice')



# photo badge
R(hx+30,y+480,300,120,PANEL,LINE,16)
R(hx+46,y+496,88,88,'#e8e4da',r=44); img(os.path.join(IMG,'foto.png'),hx+50,y+500,80,80,40,'xMidYMid slice')
T(hx+148,y+530,'Sulthan Adam',18,TX,700); T(hx+148,y+554,'Backend Engineer',14,MU)
C(hx+154,y+574,4,AC); T(hx+164,y+579,'Malang, ID',12,AC,600,MONO)
# response card
R(hx+330,y+440,220,170,INK,r=14)
T(hx+348,y+470,'200 OK',12,'#7fd8c9',700,MONO)
for i,(k,v) in enumerate([('endpoints','638'),('ai_tools','40'),('services','5')]):
    T(hx+348,y+502+i*32,v,22,'#ffffff',700); T(hx+408,y+502+i*32,k,12,'#9ca3af',400,MONO)
note(hx+240,y-46,'three.js: 5 Soko services float, lock into a stack on scroll',380)
note(hx+330,y+624,'numbers count up on load')
EG()
# ---------- MARQUEE ----------
G('Stack marquee'); y=860; R(0,y,W,64,INK)
stack='Go  ✦  Fiber  ✦  TypeScript  ✦  Node.js  ✦  PostgreSQL  ✦  PostGIS  ✦  Redis  ✦  MongoDB  ✦  Prisma  ✦  Socket.IO  ✦  Flutter  ✦  Gemini  ✦  MCP  ✦  Docker'
T(40,y+40,stack,17,'#e6edf3',500,MONO)
note(W-330,y+76,'marquee scrolls, pauses on hover',300)
EG()
# ---------- PROOF ----------
G('Proof'); y=990
stats=[('gear_3d.png','553','REST endpoints','5 Go services · Soko'),('round_pushpin_3d.png','85','endpoints, 15 modules','PostGIS · Kelilink'),
       ('robot_3d.png','40','AI agent tools','layered permission checks'),('trophy_3d.png','1 of 800','Google Student Ambassador','2025, first cohort')]
cw4=(CW-60)/4
for i,(ic,n,l1,l2) in enumerate(stats):
    cx=X+i*(cw4+20); R(cx,y,cw4,190,PANEL,LINE,18);
    T(cx+26,y+104,n,42,TX,700,ls=-1); T(cx+26,y+136,l1,15,TX,500); T(cx+26,y+160,l2,12.5,MU,400,MONO)
EG()
# ---------- SELECTED WORK ----------
G('Selected work'); y=1290
T(X,y,'GET /work?featured=true',15,AC,700,MONO); T(X,y+52,'Selected work',48,TX,700,ls=-1.5); T(X+CW,y+52,'3 of 17 projects',15,MU,400,MONO,'end')
y+=100
def services_diagram(x,y,w,h):
    R(x,y,w,h,INK,r=14); T(x+22,y+32,'architecture · private repo',12,'#9ca3af',400,MONO)
    gx=x+w/2-90; R(gx,y+52,180,40,'#1f2937','#7fd8c9',8); T(gx+90,y+77,'web + mobile clients',13,'#e6edf3',600,anchor='middle')
    names=['core','aggregator','scm','savings','accounting']
    bw=(w-60)/5
    for i,nm in enumerate(names):
        bx=x+20+i*(bw+5); L(gx+90,y+92,bx+bw/2,y+140,'#4b5563',1.2)
        R(bx,y+140,bw,46,'#111827','#374151',8); lab=nm if bw>80 else {'aggregator':'aggr','accounting':'acct','savings':'loan'}.get(nm,nm); T(bx+bw/2,y+168,lab,12 if bw>80 else 10,'#e6edf3',500,MONO,'middle')
        L(bx+bw/2,y+186,x+w/2,y+228,'#4b5563',1.2)
    for j,db in enumerate(['PostgreSQL','Redis','MinIO']):
        dw=min(100,(w-60)/3); dx=x+w/2-(dw*1.5+15)+j*(dw+15); R(dx,y+228,dw,34,'#0f2f2b','#2dd4bf',17); T(dx+dw/2,y+250,db,12 if dw>90 else 10,'#7fd8c9',600,MONO,'middle')
def radius_diagram(x,y,w,h):
    R(x,y,w,h,'#e9f0ec',r=14)
    for k in range(0,int(w),40): L(x+k,y,x+k,y+h,'#d6e2dc')
    for k in range(0,int(h),40): L(x,y+k,x+w,y+k,'#d6e2dc')
    cx,cy=x+w/2,y+h/2+10
    for r_,op in [(120,.10),(80,.16),(40,.24)]: o.append(f'<circle cx="{cx}" cy="{cy}" r="{r_}" fill="{AC}" fill-opacity="{op}" stroke="{AC}" stroke-dasharray="4 4"/>')

    for dx,dy in [(-90,-40),(70,-70),(95,45),(-60,80),(20,95)]: C(cx+dx,cy+dy,9,'#f59e0b'); C(cx+dx,cy+dy,4,'#ffffff')
    R(x+16,y+16,170,30,PANEL,LINE,15); T(x+30,y+36,'ST_DWithin(r = 1 km)',12,AC,600,MONO)
items=[('Soko','Cooperative aggregator','Backend engineer & system architect · Jan 2026 – now','PRIVATE',
        ['Five Go services, from core to accounting','One shared infrastructure serving many cooperatives','QRIS BCA SNAP, deploys and ops on production VPS'],
        [('553','endpoints'),('240+','migrations'),('5','services')],'Go · Fiber · GORM · PostgreSQL · Redis · MinIO',services_diagram),
       ('Kelilink','Location-based platform for street vendors','Backend engineer · 2026 – now','PRIVATE',
        ['Radius search for nearby vendors with PostGIS','Live tracking and chat over Socket.IO, FCM push','routes → controller → service → repository'],
        [('15','modules'),('85','endpoints'),('19','tables')],'TypeScript · Express · Prisma · PostGIS · Socket.IO',radius_diagram),
       ('HIMATIF AI agent','Tool-calling agent on himatif-encoder.com','Owner, PM & full-stack · 2025 – now','LIVE',
        ['Searches the web, drafts news, events, products','Tool list filtered by the user’s permissions','Permission and ownership re-checked on every call'],
        [('40','tools'),('2','providers'),('3,260','lines')],'TypeScript · Express · MongoDB · Gemini · OpenAI',None)]
for k,(name,tag,role,status,bul,met,stack,vis) in enumerate(items):
    R(X,y,CW,420,PANEL,LINE,20)
    vx,vy,vw,vh=X+CW-560,y+24,536,372
    if vis: vis(vx,vy,vw,vh)
    else: img(shot('himatif-enco.webp'),vx,vy,vw,vh,14,'xMidYMid slice'); R(vx+16,vy+vh-46,250,30,INK,r=15,op=.85); T(vx+30,vy+vh-26,'himatif-encoder.com ↗',12,'#ffffff',600,MONO)
    lx=X+40
    pill(lx,y+40,status,ACS if status=='LIVE' else '#efece4',AC if status=='LIVE' else MU,11)
    T(lx,y+120,name,40,TX,700,ls=-1); T(lx,y+152,tag,17,MU); T(lx,y+182,role,13,MU,400,MONO)
    for i,b in enumerate(bul): C(lx+4,y+226+i*32,3.5,AC); T(lx+18,y+231+i*32,b,16,TX)
    for i,(v,kk) in enumerate(met): T(lx+i*150,y+358,v,32,TX,700,ls=-.5); T(lx+i*150,y+380,kk,12,MU,400,MONO)
    L(lx,y+318,lx+520,y+318)
    if k==0: note(X+CW-400,y-14,'card tilts 3° toward cursor, diagram lines draw in',370)
    y+=448
EG()
# ---------- ALSO BUILT ----------
G('Also built'); y+=60
T(X,y,'GET /work?page=2',15,AC,700,MONO); T(X,y+52,'Also built',48,TX,700,ls=-1.5)
fx=X; yy=y+86
for i,c in enumerate(['All','Backend','Mobile','AI','Web']): fx+=chip(fx,yy,c,i==0)+10
note(fx+20,yy+5,'filter animates with FLIP layout shift')
cards=[('SMART','Scholarship recommendations with ML','Python · Flutter','live',('shot','smart.webp')),
       ('SekitarKampus','Campus UMKM directory, Lomba MIA 2025','React · Leaflet','live',('shot','sekitarkampus.webp')),
       ('TalentHub','1st Best Team, Maliki Tech Fest 2025','Node.js · Flutter','award',('img','talenthub.jpg')),
       ('kaneo-mcp','MCP server for the Kaneo API','TypeScript · MCP','npm',('term',None)),
       ('Tastify','AI recipes, Best Project GDSC 2024','Flutter · Gemini','award',('img','resepai.webp')),
       ('SmartCook','Recipes, fridge tracking, AI chat','Flutter · Node.js','repo',('img','smartcook.svg'))]
cw3=(CW-48)/3
for i,(n,d,s,b,(kind,src)) in enumerate(cards):
    cx=X+(i%3)*(cw3+24); cy=yy+66+(i//3)*384
    R(cx,cy,cw3,360,PANEL,LINE,18)
    tx,ty,tw,th=cx+12,cy+12,cw3-24,210
    if kind=='shot': img(shot(src),tx,ty,tw,th,12)
    elif kind=='img': R(tx,ty,tw,th,'#ece8de',r=12); img(os.path.join(IMG,src),tx,ty,tw,th,12,'xMidYMid slice' if src!='smartcook.svg' else 'xMidYMid meet')
    else:
        R(tx,ty,tw,th,INK,r=12)
        for j,(c_,l_) in enumerate([('#7fd8c9','$ npx kaneo-mcp'),('#9ca3af','✓ connected to Kaneo API'),('#9ca3af','tools: projects, tasks, boards,'),('#9ca3af','       comments, labels'),('#e6edf3','> create task "Fix login" ▍')]):
            T(tx+20,ty+40+j*30,l_,13,c_,400,MONO)
    R(cx+cw3-84,cy+24,60,24,INK,r=12,op=.8); T(cx+cw3-54,cy+40,b,11,'#ffffff',700,MONO,'middle')
    T(cx+24,cy+262,n,22,TX,700); T(cx+24,cy+290,d,14.5,MU); T(cx+24,cy+332,s,12.5,MU,400,MONO); T(cx+cw3-26,cy+334,'↗',18,TX,600,anchor='end')
y=yy+66+768+24; T(X+CW/2,y,'Show all 17 projects  →',15,TX,600,MONO,'middle'); EG()
# ---------- EXPERIENCE ----------
G('Experience'); y+=110
T(X,y,'GET /experience',15,AC,700,MONO); T(X,y+52,'Experience & community',48,TX,700,ls=-1.5)
colw=(CW-48)/2
for ci,(title,ic,rows) in enumerate([('Work','laptop_3d.png',[('Backend Engineer, Kelilink','2026 – now'),('Backend Engineer & Architect, Soko','2026 – now'),('Owner & PM, himatif-encoder.com','2025 – now'),('Owner & Lead Dev, SekitarKampus','2025')]),
                                      ('Community & awards','graduation_cap_3d.png',[('Lead, GDGOC UIN Malang','2026 – 2027'),('Lead Devspeak, Mocap','2026 – 2027'),('Google Student Ambassador, first cohort','2025'),('1st Best Team, Maliki Tech Fest','2025')])]):
    cx=X+ci*(colw+48); R(cx,y+90,colw,360,PANEL,LINE,18);
    T(cx+28,y+136,title.upper(),13,MU,700,MONO,ls=1)
    for i,(a,b) in enumerate(rows):
        ry=y+176+i*64; C(cx+32,ry+26,5,AC if i<2 else LINE);
        if i<3: L(cx+32,ry+31,cx+32,ry+85,LINE,2)
        T(cx+52,ry+32,a,17,TX,500); T(cx+colw-28,ry+32,b,13,MU,400,MONO,'end')
note(X,y+466,'rows reveal on scroll, active dot pulses')
EG()
# ---------- CONTACT ----------
G('Contact'); y+=560
R(X,y,CW,560,INK,r=24)

T(X+56,y+72,'POST /contact',15,'#7fd8c9',700,MONO); T(X+56,y+138,'Have a backend to build?',48,'#ffffff',700,ls=-1.5)
T(X+56,y+176,'Send a request. It lands in my inbox, I reply within two days.',17,'#9ca3af')
# request body form
fx,fy,fw=X+56,y+216,640
R(fx,fy,fw,290,'#1c1c1a','#2e2e2b',14)
T(fx+22,fy+34,'request body · application/json',12,'#9ca3af',400,MONO)
fields=[('"name"','Your name'),('"email"','you@example.com'),('"message"','Tell me about the project…')]
for i,(k,ph) in enumerate(fields):
    ry=fy+56+i*62; T(fx+22,ry+28,k,14,'#79c0ff',500,MONO)
    R(fx+130,ry+4,fw-152,i==2 and 44 or 40,'#262624','#3a3a36',8); T(fx+146,ry+29,ph,14,'#6b7280')
btn(fx+22,fy+232,'Send request  →',dark=True)
# response preview
rx=X+736; R(rx,fy,CW-736-56+X-X,290,'#0f2f2b','#1f5f56',14)
T(rx+22,fy+34,'response',12,'#7fd8c9',400,MONO)
T(rx+22,fy+80,'201 Created',28,'#7fd8c9',700,MONO)
for i,l_ in enumerate(['{','  "status": "received",','  "reply_within": "48h",','  "from": "Sulthan Adam"','}']):
    T(rx+22,fy+122+i*26,l_,14,'#e6edf3',400,MONO)
for i,t in enumerate(['GitHub ↗','LinkedIn ↗','Instagram ↗']): T(X+56+i*140,y+536,t,15,'#ffffff',500)
note(rx,fy+302,'button → loading dots → 201 card slides in',330)
EG()
T(X,H-50,'© 2026 Sulthan Adam Rahmadi',13,MU,400,MONO); T(X+CW,H-50,'Built by hand, served from Malang',13,MU,400,MONO,'end')
o.append('</g>')
# ---------- MOBILE ----------
MX=W+100;MW=390;MH=1720;mx=MX+24;cwm=MW-48
o.append('<g id="Mobile 390">'); R(MX,0,MW,MH,BG)
T(mx,48,'sadamverse',17,TX,700,MONO); T(MX+MW-24,48,'≡',24,TX,400,anchor='end'); L(MX,72,MX+MW,72)
img(os.path.join(HERE,'stack.webp'),mx,96,cwm,260,22,'xMidYMid slice')

w=pill(mx,382,'GET',size=11); T(mx+w+10,398,'/engineers/sadamdi',13,MU,400,MONO)
for i,l in enumerate(['I build the','backends that','cooperatives,','street vendors','and campuses','run on.']): T(mx,460+i*44,l,38,TX,700,ls=-1.2)
T(mx,744,'Backend engineer in Malang.',16,MU); T(mx,768,'Go, TypeScript, Node.js.',16,MU)
R(mx,796,cwm,50,AC,r=8); T(MX+MW/2,827,'See selected work',15,'#ffffff',600,anchor='middle')
R(mx,856,cwm,50,PANEL,TX,8,1.5); T(MX+MW/2,887,'Get in touch',15,TX,600,anchor='middle')
for i,(ic,n,l) in enumerate([('gear_3d.png','553','endpoints · Soko'),('round_pushpin_3d.png','85','endpoints · Kelilink'),('robot_3d.png','40','AI agent tools'),('trophy_3d.png','1/800','GSA 2025')]):
    cx=mx+(i%2)*(cwm/2+6); cy=940+(i//2)*124; R(cx,cy,cwm/2-6,112,PANEL,LINE,14);
    T(cx+16,cy+70,n,28,TX,700); T(cx+16,cy+94,l,11,MU,400,MONO)
T(mx,1230,'GET /work?featured=true',12,AC,700,MONO); T(mx,1270,'Selected work',30,TX,700,ls=-.6)
R(mx,1292,cwm,400,PANEL,LINE,18); services_diagram(mx+12,1304,cwm-24,280)
T(mx+20,1626,'Soko',24,TX,700); T(mx+20,1652,'Cooperative aggregator · 553 endpoints',13,MU)
o.append('</g>')

# ---------- MOTION SPEC ----------
SX=MX; SY=MH+80
o.append('<g id="Motion spec">'); R(SX,SY,MW,1100,PANEL,LINE,18)
T(SX+24,SY+48,'Motion spec',24,TX,700); T(SX+24,SY+74,'all motion respects prefers-reduced-motion',12,MU,400,MONO)
spec=[('Page load','Headline words rise in, 40ms stagger, 500ms ease-out'),('3D stack','three.js slabs float apart, lock into one stack on scroll; drag to orbit'),('Counters','553 / 85 / 40 count up once, 1.2s, on first view'),
      ('Marquee','Stack list scrolls 40s loop, pauses on hover'),('Cards','Tilt up to 3°, lift 4px, screenshot zooms 1.03'),('Diagrams','SVG lines draw in with stroke-dashoffset on scroll'),
      ('Filters','FLIP re-layout, 300ms'),('Contact','Send → 3 dots → 201 card slides up, 400ms'),('Cursor','Blinking caret after the GET path in the hero')]
for i,(a,b) in enumerate(spec):
    yy=SY+118+i*104; L(SX+24,yy-18,SX+MW-24,yy-18)
    note(SX+24,yy-4,a,len(a)*7.2+36); T(SX+24,yy+46,b,13.5,TX)
o.append('</g>')
TW=MX+MW+100; TH=max(H,SY+1100+80)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{TW}" height="{TH}" viewBox="0 0 {TW} {TH}"><defs>{"".join(defs)}</defs>'+''.join(o)+'</svg>'
out=os.path.join(ROOT,'agents','work','out'); os.makedirs(out,exist_ok=True)
open(os.path.join(out,'first-design.svg'),'w',encoding='utf-8').write(svg)
print('ok',TW,TH)
