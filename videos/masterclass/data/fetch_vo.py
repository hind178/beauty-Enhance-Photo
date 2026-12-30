"""Pull finished ElevenLabs results (word timestamps + audio) out of the session log.
Usage: python3 data/fetch_vo.py   (run from videos/masterclass)"""
import glob, json, os, subprocess
scripts = {}
for p in sorted(glob.glob('data/scripts/*.txt')):
    body = '\n'.join(l for l in open(p, encoding='utf-8').read().split('\n') if l and not l.startswith('#')).strip()
    scripts[body] = os.path.basename(p)[:-4]
found = {}
for f in glob.glob('/root/.claude/projects/-home-user-beauty-Enhance-Photo/*.jsonl'):
    for line in open(f, encoding='utf-8'):
        if '"words"' not in line or 'fallback_download_url' not in line: continue
        try: o = json.loads(line)
        except Exception: continue
        for c in (o.get('message', {}).get('content') or []):
            if not isinstance(c, dict) or c.get('type') != 'tool_result': continue
            t = c['content'] if isinstance(c['content'], str) else ''.join(x.get('text', '') for x in c['content'])
            try: j = json.loads(t)
            except Exception: continue
            for m in j.get('media', []):
                ep = scripts.get(m.get('prompt', '').strip())
                if ep and m.get('words'):
                    url = next(g['fallback_download_url'] for g in j['generation_links'] if g['generation_id'] == m['generation_id'])
                    found[ep] = (m['words'], url)
for ep, (words, url) in sorted(found.items()):
    txt = f'data/{ep}_raw.txt'; mp3 = f'public/{ep}_raw.mp3'
    out, i = [], 0
    while i < len(words):           # join "[short" + "pause]" into one tag token
        w = words[i]
        if w['text'] == '[short' and i + 1 < len(words): out.append(('[short_pause]', w['start'], words[i + 1]['end'])); i += 2; continue
        out.append((w['text'], w['start'], w['end'])); i += 1
    open(txt, 'w', encoding='utf-8').write('\n'.join(f'{a} {b} {c}' for a, b, c in out) + '\n')
    if not os.path.exists(mp3):
        subprocess.run(['curl', '-sS', '-o', mp3, url], check=True)
    print(ep, len(out), 'tokens', os.path.getsize(mp3), 'bytes')
print('missing:', sorted(set(scripts.values()) - set(found)))
