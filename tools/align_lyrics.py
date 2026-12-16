"""Word-level lyric timing for the bundled songs.

For each song in music/tracks.js:
  1. take the lrclib.net lyrics whose length is closest to the file (synced if there are any);
  2. split the vocals from the music with Demucs;
  3. force-align the lyric text to the vocals with stable-ts (Whisper), which gives a start and end for every word.
     With synced lyrics each line is aligned only in a small window around its lrclib time, so Whisper refines
     the words but cannot drift to another chorus;
  4. write music/lyrics/<name>.json, which the player loads instead of asking lrclib.

Needs a separate Python 3.11 env with torch, demucs, stable-ts and soundfile (see docs/content.md).
Run:  <env>/python tools/align_lyrics.py [name ...]
"""
import json, re, subprocess, sys, os, tempfile, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, 'public', 'music')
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
    dur = lambda x: x.get('duration') or 0
    syn = [x for x in r if x.get('syncedLyrics')]
    if syn:
        b = min(syn, key=lambda x: abs(dur(x) - d))
        if abs(dur(b) - d) <= 6:
            lines = []
            for l in b['syncedLyrics'].split('\n'):
                m = re.match(r'^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$', l)
                if m: lines.append({'s': int(m[1]) * 60 + float(m[2]), 'x': m[3].strip()})
            return lines
    pl = next((x for x in r if x.get('plainLyrics')), None)
    return [{'s': None, 'x': l.strip()} for l in pl['plainLyrics'].split('\n')] if pl else []


norm = lambda s: re.sub(r'[^\w]', '', s.lower())


def spread(a, b, x):
    ws = x.split(); n = len(ws) or 1; span = max(.8, (b - a) * .9)
    return [[round(a + span * k / n, 2), round(a + span * (k + 1) / n, 2), w] for k, w in enumerate(ws)]


def by_line(model, voc, sung, lang):
    import soundfile as sf, numpy as np
    a, sr = sf.read(voc, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    if sr != 16000:
        a = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype('float32'); sr = 16000
    out, fixed, diffs = [], 0, []
    for i, l in enumerate(sung):
        r = l['s']
        nxt = sung[i + 1]['s'] if i + 1 < len(sung) else r + 6
        nxt = min(max(nxt, r + 1), r + 12)
        lo, hi = max(0, r - 1.2, out[-1]['e'] if out else 0), nxt + .6
        ws = []
        try:
            res = model.align(a[int(lo * sr):int(hi * sr)], l['x'], language=lang)
            ws = [[round(w.start + lo, 2), round(w.end + lo, 2), w.word.strip()]
                  for s in res.segments for w in s.words if w.word.strip()]
        except Exception:
            pass
        if ws and abs(ws[0][0] - r) <= 1.5 and ws[-1][1] <= hi:
            diffs.append(abs(ws[0][0] - r))
        else:
            ws = spread(r, nxt, l['x']); fixed += 1
        out.append({'s': ws[0][0], 'e': ws[-1][1], 'x': l['x'], 'w': ws})
    return out, fixed, diffs


def whole(model, voc, sung, lang):
    """No line times (plain lyrics only): align the whole song in one pass."""
    res = model.align(voc, '\n'.join(l['x'] for l in sung), language=lang)
    words = [w for s in res.segments for w in s.words]
    out, wi = [], 0
    for l in sung:
        need, got, ws = len(norm(l['x'])), 0, []
        while wi < len(words) and got < need:
            w = words[wi]; wi += 1
            got += len(norm(w.word))
            if w.word.strip(): ws.append([round(w.start, 2), round(w.end, 2), w.word.strip()])
        if ws: out.append({'s': ws[0][0], 'e': ws[-1][1], 'x': l['x'], 'w': ws})
    return out, 0, []


def one(model, dev, tmp, t):
    name = os.path.splitext(os.path.basename(t['f']))[0]
    f = os.path.join(M, os.path.basename(t['f']))
    d = duration(f)
    sung = [l for l in lyrics(t, d) if norm(l['x'])]
    if not sung:
        print(name, 'no lyrics, skipped', flush=True); return
    subprocess.run([sys.executable, '-m', 'demucs', '--two-stems=vocals', '-d', dev, '-o', tmp, f], check=True, capture_output=True)
    voc = os.path.join(tmp, 'htdemucs', name, 'vocals.wav')
    lang = 'id' if t['a'].startswith(ID) else 'en'
    synced = all(l['s'] is not None for l in sung)
    out, fixed, diffs = (by_line if synced else whole)(model, voc, sung, lang)
    json.dump({'d': round(d, 1), 'src': 'lrclib.net text, timed by forced alignment', 'l': out},
              open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    med = sorted(diffs)[len(diffs) // 2] if diffs else 0
    print(f'{name}: {len(out)} lines, {sum(len(l["w"]) for l in out)} words, '
          f'{"synced" if synced else "plain"}, {fixed} lines kept lrclib timing, median shift {med:.2f}s', flush=True)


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
        try:
            one(model, dev, tmp, t)
        except Exception as e:
            print(name, 'error', repr(e), flush=True)


if __name__ == '__main__':
    main(sys.argv[1:])
