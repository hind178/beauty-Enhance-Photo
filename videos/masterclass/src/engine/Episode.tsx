import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ep, clamp01, ramp, strip, lineWords} from '../shared/ep';
import {Captions} from '../shared/Captions';
import {Sfx, Cue} from '../shared/Sfx';
import {themes, Theme, SANS, INTER, pop, col} from './theme';
import {VIS, Trig, At} from './visuals';

export type Beat = {
  n?: number; // number of narration lines this scene covers (default 1)
  h: [string, string, string?]; // headline line 1, line 2, colour of line 2
  v: {k: string; [key: string]: any};
  frame?: boolean; // glass panel / white card behind the visual (default: true except cards)
  fx?: [Trig, string, number?][]; // extra sound cues
};
export type Spec = {id: string; brand: 'fc' | 'iv'; title: string; ep: string; beats: Beat[]};

const win = (t: number, a: number, b: number, x = 0.2) => Math.min(clamp01((t - a + x / 2) / x), 1 - clamp01((t - b + x / 2) / x));

/** resolve a trigger: number = seconds after the scene's first line starts; "word" / "word#2" = that word inside the scene's lines */
export const makeAt = (E: Ep, first: number, n: number, s: number): At => (x, def) => {
  if (x === undefined) return def ?? s - 1;
  if (typeof x === 'number') return s + x;
  const [w, nth] = x.split('#');
  const want = nth ? Number(nth) - 1 : 0;
  let c = 0;
  for (let i = first; i < first + n; i++) for (const ww of lineWords(E, i)) if (strip(ww.text).startsWith(w)) { if (c === want) return ww.start; c++; }
  throw new Error(`trigger "${x}" not found in lines ${first}..${first + n - 1}`);
};

/** every explicit word trigger in a visual spec gets a soft pop; badges get a hit */
const autoCues = (v: any, at: At, th: Theme): Cue[] => {
  const out: Cue[] = [];
  const walk = (o: any, key = '') => {
    if (Array.isArray(o)) { o.forEach((x) => walk(x, key)); return; }
    if (o && typeof o === 'object') { for (const [k, x] of Object.entries(o)) walk(x, k); return; }
    if (typeof o === 'string' && /^(at|risk|reward|ratio|c1|c2|c3|gap|hi|lo|floor|ceil|chart|brk|weak|pb|lvl|box|pct|tagAt|subAt|slipAt|outAt|at2)$/.test(key) && /[\u0600-\u06FFA-Za-z]/.test(o)) {
      try { out.push([at(o), key === 'ratio' || key === 'brk' ? th.sfx.hit : th.sfx.pop, 0.32]); } catch { /* validated elsewhere */ }
    }
  };
  walk(v);
  // de-duplicate cues closer than 0.25 s
  return out.sort((a, b) => a[0] - b[0]).filter((c, i, a) => i === 0 || c[0] - a[i - 1][0] > 0.25);
};

const Outro: React.FC<{t: number; t0: number; th: Theme; title: string; ep: string}> = ({t, t0, th, title, ep}) => {
  const k = th.id === 'iv' ? pop(t, t0) : ramp(t, t0, t0 + 0.9);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: Math.min(1, k * 1.5), transform: `scale(${th.id === 'iv' ? Math.max(0.001, k) : 0.85 + 0.15 * k})`}}><th.Logo w={th.id === 'iv' ? 720 : 520} /></div>
      <div style={{marginTop: 60, fontFamily: INTER, fontSize: title.length > 20 ? 44 : 54, color: th.c.txt, letterSpacing: 3, opacity: ramp(t, t0 + 0.5, t0 + 1.1), whiteSpace: 'nowrap'}}>{title}</div>
      <div style={{marginTop: 14, fontFamily: INTER, fontSize: 30, color: th.c.a, letterSpacing: 8, opacity: ramp(t, t0 + 0.7, t0 + 1.3)}}>MASTERCLASS · {ep}</div>
      <div style={{marginTop: 80, fontFamily: INTER, fontSize: 24, color: th.c.dim, letterSpacing: 3, opacity: ramp(t, t0 + 1, t0 + 1.6)}}>EDUCATIONAL SIMULATION · NOT FINANCIAL ADVICE</div>
    </AbsoluteFill>
  );
};

export const Episode: React.FC<{spec: Spec; data: Ep}> = ({spec, data: E}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const th = themes[spec.brand];
  const L = (i: number) => E.lines[i];
  const outroAt = L(E.lines.length - 1).end + 0.35;

  // lay out scenes
  let li = 0;
  const scenes = spec.beats.map((bt, k) => {
    const n = bt.n ?? 1, first = li;
    li += n;
    const s = L(first).start, e = L(first + n - 1).end;
    return {bt, k, first, n, s, e, a: k === 0 ? 0 : s - 0.2, at: makeAt(E, first, n, k === 0 ? 0 : s)};
  });
  if (li !== E.lines.length) throw new Error(`${spec.id}: beats cover ${li} lines, narration has ${E.lines.length}`);
  const ends = scenes.map((sc, k) => (k < scenes.length - 1 ? scenes[k + 1].a : outroAt));

  const cues: Cue[] = [[0.02, th.sfx.start, 0.6]];
  scenes.forEach((sc, k) => {
    if (k > 0) cues.push([sc.a - 0.25, 'sfx_whoosh.wav', th.sfx.whoosh]);
    cues.push(...autoCues(sc.bt.v, sc.at, th));
    for (const [tr, file, vol] of sc.bt.fx ?? []) cues.push([sc.at(tr), file, vol ?? 0.4]);
  });
  cues.push([outroAt, 'sfx_chime.wav', 0.4]);

  return (
    <AbsoluteFill style={{background: th.c.bg}}>
      <th.Bg t={t} />
      {scenes.map((sc, k) => {
        const b = ends[k];
        const o = k === 0 ? 1 - clamp01((t - b + 0.1) / 0.2) : win(t, sc.a, b);
        if (o <= 0) return null;
        const V = VIS[sc.bt.v.k];
        if (!V) throw new Error(`unknown visual ${sc.bt.v.k}`);
        const framed = sc.bt.frame ?? sc.bt.v.k !== 'cards';
        const prevFramed = k > 0 && (scenes[k - 1].bt.frame ?? scenes[k - 1].bt.v.k !== 'cards');
        const sTime = k === 0 ? 0 : sc.s;
        const body = <V t={t} s={sTime} e={sc.e} at={sc.at} th={th} v={sc.bt.v} />;
        const [l1, l2, c2] = sc.bt.h;
        return (
          <AbsoluteFill key={k} style={{opacity: o}}>
            <th.Head t={t} at={k === 0 ? -0.45 : sc.s - 0.1} l1={l1} l2={l2} col2={c2 ? col(th, c2) : undefined} />
            {framed ? <th.Frame t={t} t0={sc.s - 0.3} enter={k > 0 && !prevFramed}>{body}</th.Frame> : body}
          </AbsoluteFill>
        );
      })}
      {scenes.length > 0 && t >= outroAt - 0.2 && <AbsoluteFill style={{opacity: clamp01((t - outroAt + 0.1) / 0.2)}}><Outro t={t} t0={outroAt} th={th} title={spec.title} ep={spec.ep} /></AbsoluteFill>}
      <div style={{position: 'absolute', left: th.logoTop[0], top: th.logoTop[1], opacity: win(t, -1, outroAt) * (th.dark ? 0.85 : 1)}}><th.Logo w={th.logoTop[2]} /></div>
      <Captions ep={E} t={t} font={SANS} {...th.cap} />
      <Audio src={staticFile(`${spec.id}_vo.wav`)} />
      <Audio src={staticFile(th.bed)} volume={th.bedVol} />
      <Sfx cues={cues} fps={fps} />
    </AbsoluteFill>
  );
};
