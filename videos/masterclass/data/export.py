"""Assemble an episode's deliverables into the export folder.
Usage: python3 data/export.py fc01|iv01"""
import json, os, re, shutil, subprocess, sys
ep = sys.argv[1]
brand, num = ('FOREX_CITY_MASTERCLASS', ep[2:]) if ep.startswith('fc') else ('INVESSTEP_MASTERCLASS', ep[2:])
d = json.load(open(f'data/{ep}.json', encoding='utf-8'))
fc = ep.startswith('fc'); lang = 'badini' if fc else 'arabic'
# append the follow call (same timing as src/engine/Cta.tsx: last line end + 0.8)
c = json.load(open(f"data/cta_{'fc' if fc else 'iv'}.json", encoding='utf-8'))
at = d['lines'][-1]['end'] + 0.8; off = at - c['intro']; n = len(d['lines'])
d['words'] += [{**w, 'start': w['start'] + off, 'end': w['end'] + off, 'line': n} for w in c['words']]
d['lines'] += [{**l, 'line': n, 'start': l['start'] + off, 'end': l['end'] + off} for l in c['lines']]
d['duration'] = at + c['lines'][0]['end'] - c['intro'] + 1.3
out = f'exports/{brand}/EP{num}'; os.makedirs(out, exist_ok=True)
# caption chunks: same rules as src/shared/ep.ts chunks()
chunks = []
for L in d['lines']:
    cur = []
    for w in [w for w in d['words'] if w['line'] == L['line']]:
        cur.append(w)
        if (re.search(r'[،.!؟?]$', w['text']) and len(cur) >= 3) or len(cur) >= 7: chunks.append(cur); cur = []
    if cur:
        if len(cur) <= 2 and chunks and chunks[-1][0]['line'] == L['line']: chunks[-1] += cur
        else: chunks.append(cur)
def ts(s):
    ms = round(s * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def join(c): return ''.join(w['text'] + ('' if i == len(c) - 1 or c[i + 1]['text'].startswith('ـ') else ' ') for i, w in enumerate(c))
ends = [min(c[-1]['end'] + 0.25, chunks[i + 1][0]['start'] - 0.04) if i + 1 < len(chunks) else c[-1]['end'] + 0.25 for i, c in enumerate(chunks)]
srt = '\n'.join(f"{i+1}\n{ts(c[0]['start'])} --> {ts(ends[i])}\n{join(c)}\n" for i, c in enumerate(chunks))
assert '[' not in srt, 'audio tag leaked into captions'
open(f'{out}/EP{num}_{lang}.srt', 'w', encoding='utf-8').write(srt)
shutil.copy(f'out/{ep}_final.mp4', f'{out}/EP{num}.mp4')
cta = f"public/cta_{'fc' if fc else 'iv'}_vo.wav"
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'public/{ep}_vo.wav', '-i', cta, '-filter_complex', f'[1]adelay={round(off*1000)}|{round(off*1000)}[c];[0][c]amix=2:duration=longest:normalize=0', '-c:a', 'libmp3lame', '-b:a', '192k', f'{out}/EP{num}_voiceover_{lang}.mp3'], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'out/{ep}_cover.png', '-q:v', '2', f'{out}/EP{num}_cover.jpg'], check=True)
shutil.copy(f'data/captions/{ep}.txt', f'{out}/EP{num}_social_caption_{lang}.txt')
comp = ep.upper()
open(f'{out}/README.md', 'w', encoding='utf-8').write(f"""# {brand.replace('_', ' ').title()} — EP{num}

| File | |
|---|---|
| `EP{num}.mp4` | Final video, 1080×1920, 30 fps, H.264 + AAC, {d['duration']:.1f} s |
| `EP{num}_voiceover_{lang}.mp3` | Male {'Badini Kurdish' if fc else 'Arabic'} narration + follow call (ElevenLabs eleven_v4) |
| `EP{num}_{lang}.srt` | Word-timed captions (no Audio Tags) |
| `EP{num}_cover.jpg` | Shorts / Reels / TikTok cover |
| `EP{num}_social_caption_{lang}.txt` | Social caption |

## Editable source
Remotion project: `videos/masterclass/` — composition `{comp}`, cover still `{comp}Cover`.

    cd videos/masterclass && npm install
    npx remotion studio src/index.ts      # edit / preview
    npx remotion render src/index.ts {comp} out/{ep}.mp4

Scenes: `{'src/fc/FC01.tsx' if ep=='fc01' else 'src/iv/IV01.tsx' if ep=='iv01' else 'src/specs.ts (' + ep + ') + src/engine/'}` · narration timing: `data/{ep}.json` · music & SFX synth: `data/synth.py`.
""")
print('exported', out, len(chunks), 'caption cues')
