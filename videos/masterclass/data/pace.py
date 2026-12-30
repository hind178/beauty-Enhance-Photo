"""Split narration at Audio-Tag line boundaries and re-time it with pauses.
Usage: python3 pace.py EP INTRO OUTRO GAP [GAP_AFTER_SHORT_PAUSE]
Writes public/EP_vo.wav and data/EP.json (words without tags, sentence ids, timings)."""
import json, subprocess, sys
ep, intro, outro, gap = sys.argv[1], *map(float, sys.argv[2:5])
gap_sp = float(sys.argv[5]) if len(sys.argv) > 5 else gap + 0.8
raw = [l.rsplit(' ', 2) for l in open(f'{ep}_raw.txt', encoding='utf-8').read().strip().split('\n')]
raw = [(t, float(a), float(b)) for t, a, b in raw]
lines, cur, sp_before = [], None, False
for t, a, b in raw:
    if t.startswith('['):
        if t == '[short_pause]': sp_before = True; continue
        cur = {'words': [], 'tag': t.strip('[]'), 'after_pause': sp_before}; lines.append(cur); sp_before = False
        continue
    cur['words'].append([t, a, b])
src = f'../public/{ep}_raw.mp3'
# --- measure real speech in the raw take: cut in real silences, not at TTS timestamps
import numpy as np
SR = 16000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
db = 10 * np.log10(np.convolve(x ** 2, np.ones(320) / 320, 'same') + 1e-10); db -= db.max()
loud = db > -38
def quiet_mid(a, b):
    """middle of the longest quiet run between a and b seconds"""
    i0, i1 = int(max(a, 0) * SR), int(min(b, len(x) / SR) * SR); q = ~loud[i0:i1]
    best, cur, bs = (0, i0), 0, i0
    for k, v in enumerate(q):
        if v: cur += 1; bs = bs if cur > 1 else i0 + k
        else: cur = 0
        if cur > best[0]: best = (cur, bs)
    return (best[1] + best[0] / 2) / SR
cuts = [0.0] + [quiet_mid(lines[i]['words'][-1][2] - 0.7, lines[i + 1]['words'][0][1] + 0.7) for i in range(len(lines) - 1)] + [len(x) / SR]
parts, words, sents, t = [], [], [], intro
filt = []
for i, L in enumerate(lines):
    if i > 0: t += gap_sp if L['after_pause'] else gap
    seg = np.where(loud[int(cuts[i] * SR):int(cuts[i + 1] * SR)])[0]
    on, off = cuts[i] + seg[0] / SR, cuts[i] + seg[-1] / SR          # real speech extent
    a0, a1 = max(cuts[i], on - 0.05), min(cuts[i + 1], off + 0.10)
    j0, j1 = L['words'][0][1], L['words'][-1][2]
    k = (off - on) / (j1 - j0)                                         # fit TTS word times to real speech
    for w, a, b in L['words']:
        words.append({'text': w, 'start': round(t + (on - a0) + (a - j0) * k, 3), 'end': round(t + (on - a0) + (b - j0) * k, 3), 'line': i})
    sents.append({'line': i, 'tag': L['tag'], 'start': round(t, 3), 'end': round(t + a1 - a0, 3), 'text': ' '.join(w[0] for w in L['words'])})
    filt.append(f"[0:a]atrim={a0:.4f}:{a1:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={a1-a0-0.04:.4f}:d=0.04,adelay={int(round(t*1000))}|{int(round(t*1000))}[s{i}]")
    print(f'  L{i}: cut {a0:.2f}-{a1:.2f}  speech {on:.2f}-{off:.2f}  tts {j0:.2f}-{j1:.2f}  fit x{k:.2f}')
    t += a1 - a0
total = round(t + outro, 3)
fc = ';'.join(filt) + ';' + ''.join(f'[s{i}]' for i in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0,apad=whole_dur={total}[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-filter_complex', fc, '-map', '[o]', '-ac', '1', '-ar', '44100', f'../public/{ep}_vo.wav'], check=True)
json.dump({'duration': total, 'intro': intro, 'words': words, 'lines': sents}, open(f'{ep}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(ep, 'duration', total, 'lines', len(lines))
