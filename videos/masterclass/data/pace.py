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
parts, words, sents, t = [], [], [], intro
filt = []
for i, L in enumerate(lines):
    if i > 0: t += gap_sp if L['after_pause'] else gap
    a0 = max(0, L['words'][0][1] - 0.06); a1 = L['words'][-1][2] + 0.12
    off = t - a0
    for w, a, b in L['words']: words.append({'text': w, 'start': round(a + off, 3), 'end': round(b + off, 3), 'line': i})
    sents.append({'line': i, 'tag': L['tag'], 'start': round(t, 3), 'end': round(t + a1 - a0, 3), 'text': ' '.join(w[0] for w in L['words'])})
    filt.append(f"[0:a]atrim={a0}:{a1},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={a1-a0-0.05}:d=0.05,adelay={int(t*1000)}|{int(t*1000)}[s{i}]")
    t += a1 - a0
total = round(t + outro, 3)
fc = ';'.join(filt) + ';' + ''.join(f'[s{i}]' for i in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0,apad=whole_dur={total}[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-filter_complex', fc, '-map', '[o]', '-ac', '1', '-ar', '44100', f'../public/{ep}_vo.wav'], check=True)
json.dump({'duration': total, 'intro': intro, 'words': words, 'lines': sents}, open(f'{ep}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(ep, 'duration', total, 'lines', len(lines))
