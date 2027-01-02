"""Certificates for the Resume section: one webp each in public/assets/certs-2/, from the owner's own folder of certificates.
They are shown as they are, nothing blurred: the owner's decision of 2 January 2027.
usage: CERTS_DIR=<folder> python tools/build_certs.py [id ...]      then for each new one: node agents/tools/picture_to_php.mjs <picture>
The texts are in src/data/certs.js. A changed picture needs a new id: the deploy never sends a picture twice."""
import os, sys, glob
from PIL import Image
SRC=os.environ.get('CERTS_DIR') or sys.exit('set CERTS_DIR to the folder with the certificates'); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets','certs-2')
# id: file below CERTS_DIR
C={
 'stack-2026':'2026/STACK*/*.png',
 'roar-2026':'2026/ROAR*/*Panitia*.png',
 'it-incubation-2026-speaker':'2026/*(Pemateri)/*.png',
 'it-incubation-2026-committee':'2026/*(Panitia)/Sertif Panitia IT Incubation 2026.png',
 'hackerrank-problem-solving':'2026/HackerRank*/*.png',
 'seminar-dot-2026':'2026/Seminar DOT/*.png',
 'flutter-fusion-2026':'2026/Flutter*/*.png',
 'google-student-ambassador':'2026/Google Student*/*.png',
 'vibes-coding-2025':'2025/AI Talks*/*.png',
 'web-in-action-2025':'2025/Multimedia*/*.png',
 'code-to-impact-2025':'2025/Seminar Code*/*.png',
 'gsa-mini-bootcamp-2025':'2025/GSA*/*.png',
 'berinovasi-dengan-ai':'2025/Google AI*/Berinovasi dengan AI_p1.png',
 'gemini-certified-student':'2025/Google AI*/Gemini*.png',
 'kajian-islami-2025':'2025/Kajian*/*.png',
 'it-incubation-2025-speaker':'2025/IT Incubation*/*.png',
 'maliki-tech-fest-winner':'2025/Maliki*/Mtf Sertif.png',
 'maliki-tech-fest-express':'2025/Maliki*/Mtf Express.png',
 'maliki-tech-fest-webinar':'2025/Maliki*/Webinar Mtf.png',
 'arabic-programme-2025':'2025/PKPBA/*.png',
 'mti-webinar-2025':'2025/Webinar MTI*/*.png',
 'tech-for-good-2025':'2025/Tech for Good*/Sulthan Adam gdsc AI.png',
 'it-incubation-2024-best-project':'2024/IT Incubation*/*BEST PROJECT.png',
 'amd-classroom-2024':'2024/AMD*/Sertifikat*.png',
 'animate-book-2024':'2024/Bedah*/*.png',
 'computational-thinking-2024':'2024/Webinar AI*/SERTI*.png',
 'blockchain-2024':'2024/Kuliah Tamu*/Sertifikat*.png',
 'dicoding-web-2019':'2019/Dicoding*/*.png',
}
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k,pat in C.items():
        if sys.argv[1:] and k not in sys.argv[1:]: continue
        f=glob.glob(os.path.join(SRC,*[p if '*' in p else glob.escape(p) for p in pat.split('/')]))
        if len(f)!=1: sys.exit(f'{k}: {len(f)} files for {pat}')
        im=Image.open(f[0]).convert('RGB'); im.thumbnail((1200,1200),Image.LANCZOS)
        p=os.path.join(OUT,k+'.webp'); im.save(p,quality=76,method=6); print(k,im.size,os.path.getsize(p)//1024,'KB')
