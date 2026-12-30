import React, {useMemo} from 'react';
import {Ep, chunks, ramp} from './ep';

const isLatin = (s: string) => /[A-Za-z]/.test(s);
/** consecutive English words form one LTR unit so multi-word terms keep their order inside RTL text */
const groups = <T extends {text: string}>(ws: T[]) => ws.reduce<T[][]>((acc, w) => {
  const last = acc[acc.length - 1];
  if (last && isLatin(w.text) && isLatin(last[last.length - 1].text)) last.push(w); else acc.push([w]);
  return acc;
}, []);
/** Word-synced RTL captions; English terms isolated with <bdi>. Tags never appear (they are not in ep.words). */
export const Captions: React.FC<{ep: Ep; t: number; top: number; font: string; size: number; base: string; active: string; shadow?: string; box?: string}> = ({ep, t, top, font, size, base, active, shadow, box}) => {
  const cs = useMemo(() => chunks(ep), [ep]);
  const i = cs.findIndex((c, k) => {
    const s = c[0].start - 0.12;
    const nx = cs[k + 1] ? cs[k + 1][0].start - 0.12 : Infinity;
    return t >= s && t < Math.min(nx, c[c.length - 1].end + 0.7);
  });
  if (i < 0) return null;
  const c = cs[i];
  const k = ramp(t, c[0].start - 0.12, c[0].start + 0.1);
  return (
    <div dir="rtl" style={{position: 'absolute', left: 60, top, width: 960, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 12}px)`}}>
      <span style={{fontFamily: font, fontSize: size, lineHeight: 1.75, textShadow: shadow, background: box, borderRadius: 22, padding: box ? '6px 26px' : 0,
        boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {groups(c).map((g, j, gs) => {
          const nextStart = gs[j + 1]?.[0].start ?? g[g.length - 1].end + 0.4;
          const on = t >= g[0].start - 0.03 && t < nextStart;
          const txt = g.map((w) => w.text).join(' ');
          return (
            <span key={j} style={{color: on ? active : base}}>
              {isLatin(txt) ? <><bdi dir="ltr" style={{fontFamily: 'InterX, sans-serif', fontSize: size * 0.9}}>{txt.replace(/[،.!؟?,:]+$/, '')}</bdi>{(txt.match(/[،.!؟?,:]+$/) || [''])[0]}</> : txt}
              {j < gs.length - 1 && !gs[j + 1][0].text.startsWith('ـ') ? ' ' : ''}
            </span>
          );
        })}
      </span>
    </div>
  );
};

/** SRT text from the same chunks (tags never included). */
export const srt = (ep: Ep) => {
  const f = (s: number) => {
    const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
  };
  return chunks(ep).map((c, i) => `${i + 1}\n${f(c[0].start)} --> ${f(c[c.length - 1].end + 0.25)}\n${c.map((w, j) => w.text + (j < c.length - 1 && !c[j + 1].text.startsWith('ـ') ? ' ' : '')).join('')}\n`).join('\n');
};
