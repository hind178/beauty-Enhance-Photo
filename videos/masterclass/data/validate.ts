import {SPECS} from '../src/specs';
import fs from 'fs';
const KEYS = /^(at|risk|reward|ratio|c1|c2|c3|gap|hi|lo|floor|ceil|chart|brk|weak|pb|lvl|box|pct|tagAt|subAt|slipAt|outAt|at2|pathAt)$/;
const strip = (s: string) => s.replace(/[،.!؟?,]/g, '');
let bad = 0;
for (const sp of SPECS) {
  const d = JSON.parse(fs.readFileSync(`data/${sp.id}.json`, 'utf8'));
  let li = 0;
  sp.beats.forEach((b, k) => {
    const n = b.n ?? 1, ws = d.words.filter((w: any) => w.line >= li && w.line < li + n).map((w: any) => strip(w.text));
    const check = (x: any) => {
      if (typeof x !== 'string') return;
      const [w, nth] = x.split('#'); const c = ws.filter((q: string) => q.startsWith(w)).length;
      if (c < (nth ? +nth : 1)) { bad++; console.log(`${sp.id} beat ${k} (lines ${li}-${li + n - 1}): "${x}" missing; words: ${ws.join(' ')}`); }
    };
    const walk = (o: any, key = '') => {
      if (Array.isArray(o)) { if (key === 'steps' || key === 'focus' || key === 'buyers' || key === 'price' || key === 'spread' || key === 'goods' || key === 'rows') o.forEach((e) => Array.isArray(e) ? check(e[0]) : check(e)); else o.forEach((e) => walk(e, key)); return; }
      if (o && typeof o === 'object') { for (const [kk, v] of Object.entries(o)) walk(v, kk); return; }
      if (KEYS.test(key)) check(o);
    };
    walk(b.v);
    li += n;
  });
  if (li !== d.lines.length) { bad++; console.log(sp.id, 'covers', li, 'of', d.lines.length, 'lines'); }
}
console.log(bad ? `${bad} problems` : 'all triggers ok');
