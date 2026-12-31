"""Certificates for the Resume section: one webp each in public/assets/certs/, from the owner's own folder of certificates.
Signatures, stamps, staff and student numbers and QR codes are blurred here, before anything goes into the public repo.
usage: CERTS_DIR=<folder> python tools/build_certs.py [id ...]      then for each new one: node agents/tools/picture_to_php.mjs <picture>
The texts are in src/data/certs.js. A changed picture needs a new id: the deploy never sends a picture twice."""
import os, sys, glob
from PIL import Image, ImageFilter, ImageDraw
SRC=os.environ.get('CERTS_DIR') or sys.exit('set CERTS_DIR to the folder with the certificates'); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets','certs')
# id: (file below CERTS_DIR, boxes to blur as left, top, right, bottom in parts of the picture)
C={
 'stack-2026':('2026/STACK*/*.png',[(.21,.672,.43,.822),(.57,.672,.78,.822)]),
 'roar-2026':('2026/ROAR*/*Panitia*.png',[(.09,.655,.92,.915)]),
 'it-incubation-2026-speaker':('2026/*(Pemateri)/*.png',[(.01,.63,.75,.88)]),
 'it-incubation-2026-committee':('2026/*(Panitia)/Sertif Panitia IT Incubation 2026.png',[(.01,.634,.75,.88)]),
 'hackerrank-problem-solving':('2026/HackerRank*/*.png',[(.67,.74,.85,.832)]),
 'seminar-dot-2026':('2026/Seminar DOT/*.png',[(.12,.662,.87,.925)]),
 'flutter-fusion-2026':('2026/Flutter*/*.png',[(.42,.66,.57,.745)]),
 'google-student-ambassador':('2026/Google Student*/*.png',[]),
 'vibes-coding-2025':('2025/AI Talks*/*.png',[(.19,.725,.41,.825),(.62,.725,.81,.825)]),
 'web-in-action-2025':('2025/Multimedia*/*.png',[(.08,.722,.88,.93)]),
 'code-to-impact-2025':('2025/Seminar Code*/*.png',[(.11,.71,.83,.9)]),
 'gsa-mini-bootcamp-2025':('2025/GSA*/*.png',[]),
 'berinovasi-dengan-ai':('2025/Google AI*/Berinovasi dengan AI_p1.png',[(.45,.665,.62,.772),(.83,.77,1,1)]),
 'gemini-certified-student':('2025/Google AI*/Gemini*.png',[]),
 'kajian-islami-2025':('2025/Kajian*/*.png',[(.12,.7,.87,.9)]),
 'it-incubation-2025-speaker':('2025/IT Incubation*/*.png',[(.23,.7,.77,.885)]),
 'maliki-tech-fest-winner':('2025/Maliki*/Mtf Sertif.png',[(.06,.672,.82,.935)]),
 'maliki-tech-fest-express':('2025/Maliki*/Mtf Express.png',[(.06,.672,.82,.935)]),
 'maliki-tech-fest-webinar':('2025/Maliki*/Webinar Mtf.png',[(.06,.672,.82,.935)]),
 'arabic-programme-2025':('2025/PKPBA/*.png',[(.01,.015,.23,.04),(.33,.395,.53,.42),(.34,.71,.77,.86)]),
 'mti-webinar-2025':('2025/Webinar MTI*/*.png',[(.04,.728,.9,.885)]),
 'tech-for-good-2025':('2025/Tech for Good*/Sulthan Adam gdsc AI.png',[(.09,.645,.92,.89)]),
 'it-incubation-2024-best-project':('2024/IT Incubation*/*BEST PROJECT.png',[(.1,.655,.76,.885)]),
 'amd-classroom-2024':('2024/AMD*/Sertifikat*.png',[(.43,.705,.57,.89)]),
 'animate-book-2024':('2024/Bedah*/*.png',[(.3,.72,.69,.94)]),
 'computational-thinking-2024':('2024/Webinar AI*/SERTI*.png',[(.38,.815,.61,.955)]),
 'blockchain-2024':('2024/Kuliah Tamu*/Sertifikat*.png',[(.37,.795,.62,.99)]),
 'dicoding-web-2019':('2019/Dicoding*/*.png',[(.2,.54,.34,.632),(.62,.55,.95,.74)]),
}
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k,(pat,boxes) in C.items():
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        f=glob.glob(os.path.join(SRC,*[p if '*' in p else glob.escape(p) for p in pat.split('/')]))
        if len(f)!=1: sys.exit(f'{k}: {len(f)} files for {pat}')
        im=Image.open(f[0]).convert('RGB'); im.thumbnail((1200,1200),Image.LANCZOS); W,H=im.size
        for l,t,r,b in boxes:
            box=tuple(round(v) for v in (l*W,t*H,r*W,b*H)); m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle(box,10,fill=255)
            # shrink first: what is left has too few pixels to be sharpened back into a number
            s=im.crop(box); tiny=s.resize((max(1,s.width//26),max(1,s.height//26)),Image.BOX).resize(s.size,Image.BICUBIC).filter(ImageFilter.GaussianBlur(9))
            o=im.copy(); o.paste(tiny,box[:2]); im.paste(o,(0,0),m)
        p=os.path.join(OUT,k+'.webp'); im.save(p,quality=76,method=6); print(k,im.size,os.path.getsize(p)//1024,'KB')
