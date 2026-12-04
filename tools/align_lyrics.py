"""Word-level lyric timing for the bundled songs.

For each song in music/tracks.js:
  1. take the lrclib.net lyrics whose length is closest to the file (synced if there are any);
  2. split the vocals from the music with Demucs;
  3. force-align the lyric text to the vocals with stable-ts (Whisper), which gives a start and end for every word;
  4. write music/lyrics/<name>.json, which the player loads instead of asking lrclib.

Needs a separate Python 3.11 env with torch, demucs, stable-ts and soundfile (see docs/content.md).
Run:  <env>/python tools/align_lyrics.py [name ...]
"""
import json, re, subprocess, sys, os, tempfile, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, 'music')
OUT = os.path.join(M, 'lyrics')
ID = ('Barasuara', 'Idgitaf', 'Peterpan', 'Sheila on 7', 'Tulus')  # sung in Indonesian

def clean(s):
    s = re.sub(r'\s*\(.*?\)|\s*\[.*?\]', '', s)
    s = re.sub(r'\s+(ft|feat)\.?\s.*$', '', s, flags=re.I)
    return re.split(r',| & | x ', s)[0].strip()

def duration(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'sadamverse-lyrics-align'})
    return json.load(urllib.request.urlopen(req, timeout=30))

def lyrics(t, d):
    A, T = clean(t['a']), clean(t['t'])
    r = get('https://lrclib.net/api/search?' + urllib.parse.urlencode({'artist_name': A, 'track_name': T}))
    r += get('https://lrclib.net/api/search?' + urllib.parse.urlencode({'q': A + ' ' + T}))
    syn = [x for x in r if x.get('syncedLyrics')]
    if syn:
        b = min(syn, key=lambda x: abs(x['duration'] - d))
        if abs(b['duration'] - d) <= 6:
            lines = []
            for l in b['syncedLyrics'].split('\n'):
                m = re.match(r'^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$', l)
                if m: lines.append({'s': int(m[1]) * 60 + float(m[2]), 'x': m[3].strip()})
            return lines
    pl = next((x for x in r if x.get('plainLyrics')), None)
    return [{'s': None, 'x': l.strip()} for l in pl['plainLyrics'].split('\n')] if pl else []

norm = lambda s: re.sub(r'[^\w]', '', s.lower())

def main(names):
    import stable_whisper, torch
    T = json.loads(open(os.path.join(M, 'tracks.js'), encoding='utf-8').read().split('window.TRACKS=')[1].rstrip().rstrip(';'))
    os.makedirs(OUT, exist_ok=True)
    dev = 'cuda' if torch.cuda.is_available() else 'cpu'
    model = stable_whisper.load_model('medium', device=dev)
    tmp = tempfile.mkdtemp()
    for t in T:
        name = os.path.splitext(os.path.basename(t['f']))[0]
        if names and name not in names: continue
        f = os.path.join(M, os.path.basename(t['f']))
        d = duration(f)
        lines = lyrics(t, d)
        sung = [l for l in lines if norm(l['x'])]
        if not sung:
            print(name, 'no lyrics, skipped'); continue
        subprocess.run([sys.executable, '-m', 'demucs', '--two-stems=vocals', '-d', dev, '-o', tmp, f], check=True, capture_output=True)
        voc = os.path.join(tmp, 'htdemucs', name, 'vocals.wav')
        res = model.align(voc, '\n'.join(l['x'] for l in sung), language='id' if t['a'].startswith(ID) else 'en')
        words = [w for s in res.segments for w in s.words]
        # hand the aligned words back to their lines by counting letters
        out, wi = [], 0
        for l in sung:
            need, got, ws = len(norm(l['x'])), 0, []
            while wi < len(words) and got < need:
                w = words[wi]; wi += 1
                got += len(norm(w.word))
                if w.word.strip(): ws.append([round(w.start, 2), round(w.end, 2), w.word.strip()])
            if not ws: continue
            out.append({'s': ws[0][0], 'e': ws[-1][1], 'x': l['x'], 'w': ws, 'r': l['s']})
        # Whisper sometimes drops a line onto a breath or into the music; where a line lands far from where
        # lrclib (human-timed) put it, trust lrclib for that line and spread its words evenly.
        fixed = 0
        for i, l in enumerate(out):
            if l['r'] is not None and abs(l['s'] - l['r']) > 2.5:
                nxt = out[i + 1]['r'] if i + 1 < len(out) and out[i + 1]['r'] is not None else l['r'] + 4
                span = max(.8, min(nxt - l['r'], 8) * .9); n = len(l['w'])
                l['w'] = [[round(l['r'] + span * k / n, 2), round(l['r'] + span * (k + 1) / n, 2), w[2]] for k, w in enumerate(l['w'])]
                l['s'], l['e'] = l['w'][0][0], l['w'][-1][1]; fixed += 1
        for l in out: del l['r']
        json.dump({'d': round(d, 1), 'src': 'lrclib.net text, timed by forced alignment', 'l': out},
                  open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f'{name}: {len(out)} lines, {sum(len(l["w"]) for l in out)} words, {fixed} lines fell back to lrclib timing')

if __name__ == '__main__':
    main(sys.argv[1:])
