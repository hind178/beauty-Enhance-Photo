import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import ep from '../../data/fc01.json';
import {Ep, ramp, wt, clamp01} from '../shared/ep';
import {zigzag, bounds} from '../shared/chart';
import {Candles, Label} from '../shared/Candles';
import {Captions} from '../shared/Captions';
import {Sfx, Cue} from '../shared/Sfx';
import {FC, KUFI, SANS, INTER, Stage, Headline, Panel, Badge, Logo, SimTag} from './kit';

const E = ep as Ep;
const L = (i: number) => E.lines[i];
const T = (i: number, w: string, n = 0) => wt(E, i, w, n);

const win = (t: number, a: number, b: number, x = 0.2) => Math.min(clamp01((t - a + x / 2) / x), 1 - clamp01((t - b + x / 2) / x));

/* -------- scenes -------- */
const Intro: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, 0.2, 1.4), sweep = clamp01((t - 0.9) / 1.0);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', transform: `scale(${0.8 + 0.2 * k}) translateZ(0)`, opacity: k, filter: `blur(${(1 - k) * 12}px)`}}>
        <Logo w={560} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep * 140 - 40}%, rgba(255,255,255,.55) ${sweep * 140 - 25}%, transparent ${sweep * 140 - 10}%)`, mixBlendMode: 'overlay'}} />
      </div>
      <div style={{marginTop: 70, fontFamily: INTER, fontSize: 78, color: FC.white, letterSpacing: 6, opacity: ramp(t, 1.3, 1.9), transform: `translateY(${(1 - ramp(t, 1.3, 1.9)) * 30}px)`}}>MARKET STRUCTURE</div>
      <div style={{marginTop: 18, fontFamily: INTER, fontSize: 34, color: FC.gold, letterSpacing: 10, opacity: ramp(t, 1.8, 2.4)}}>MASTERCLASS · EP 01</div>
    </AbsoluteFill>
  );
};

const Q: React.FC<{t: number}> = ({t}) => {
  const {candles: cs, lo, hi} = useMemo(() => { const z = zigzag([50, 58, 46, 60, 44, 57, 49, 55], 4, 11, 2.5); return {...z, ...bounds(z.candles, 8)}; }, []);
  const a = ramp(t, T(0, 'ژۆر') - 0.1, T(0, 'ژۆر') + 0.3), b = ramp(t, T(0, 'خوار') - 0.1, T(0, 'خوار') + 0.3);
  const pulse = 1 + 0.06 * Math.sin(t * 6);
  return (
    <>
      <Headline t={t} at={-0.45} l1="بازار" l2="بەرەڤ ژۆر یان بەرەڤ خوار؟" />
      <Panel t={t} t0={-0.7}>
        <SimTag />
        <div style={{position: 'absolute', left: 50, top: 120, opacity: 0.55}}>
          <Candles cs={cs} reveal={(t + 2.4) * 9} w={800} h={460} lo={lo} hi={hi} up={FC.mute} down={FC.mute2} t={t} font={INTER} />
        </div>
        <div style={{position: 'absolute', left: 80, top: 150, fontFamily: INTER, fontSize: 220, color: FC.green, opacity: a, transform: `translateY(${(1 - a) * 60}px)`, textShadow: `0 0 50px ${FC.green}`}}>▲</div>
        <div style={{position: 'absolute', right: 80, top: 300, fontFamily: INTER, fontSize: 220, color: FC.red, opacity: b, transform: `translateY(${(b - 1) * 60}px)`, textShadow: `0 0 50px ${FC.red}`}}>▼</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: INTER, fontSize: 200, color: FC.gold, opacity: b, transform: `scale(${pulse})`, textShadow: `0 0 40px ${FC.gold}`}}>?</div>
      </Panel>
    </>
  );
};

const OneCandle: React.FC<{t: number}> = ({t}) => {
  const g = ramp(t, L(1).start - 0.3, L(1).start + 0.05), r = ramp(t, T(1, 'سۆر') - 0.1, T(1, 'سۆر') + 0.4), x = ramp(t, T(1, 'نکاریت') - 0.05, T(1, 'نکاریت') + 0.35);
  const candle = (col: string, k: number, left: number, upC: boolean) => (
    <div style={{position: 'absolute', left, top: 110, width: 200, height: 560, opacity: k, transform: `translateY(${(1 - k) * 80}px) scale(${0.8 + 0.2 * k})`}}>
      <div style={{position: 'absolute', left: 95, top: 0, width: 10, height: 560, background: col, borderRadius: 5}} />
      <div style={{position: 'absolute', left: 20, top: upC ? 120 : 160, width: 160, height: 300, background: col, borderRadius: 14, boxShadow: `0 0 60px ${col}88`}} />
    </div>
  );
  return (
    <>
      <Headline t={t} at={L(1).start - 0.1} l1="تەنێ" l2="شەمەکا کەسک یان سۆر" />
      <Panel t={t} t0={L(1).start - 0.25}>
        <SimTag />
        {candle(FC.green, g, 170, true)}
        {candle(FC.red, r, 530, false)}
        <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: x}}>
          <div style={{fontFamily: INTER, fontSize: 380, color: FC.pink, lineHeight: 1, transform: `scale(${0.6 + 0.4 * x}) rotate(${(1 - x) * -20}deg)`, textShadow: `0 0 50px ${FC.pink}`}}>✕</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', opacity: x}}><Badge text="1 CANDLE ≠ TREND" color={FC.pink} /></div>
      </Panel>
    </>
  );
};

const HighsLows: React.FC<{t: number}> = ({t}) => {
  const z = useMemo(() => { const q = zigzag([40, 62, 46, 70, 50, 66, 44, 60], 4, 5, 1.8); return {...q, ...bounds(q.candles, 10)}; }, []);
  const hk = ramp(t, T(2, 'بلند') - 0.1, T(2, 'بلند') + 0.5), lk = ramp(t, T(2, 'نزم') - 0.1, T(2, 'نزم') + 0.5);
  const labels: Label[] = z.pivIdx.slice(1).map((idx, i) => ({idx, text: i % 2 === 0 ? 'H' : 'L', color: i % 2 === 0 ? FC.gold : FC.cyan, pos: i % 2 === 0 ? 'top' : 'bottom', at: (i % 2 === 0 ? T(2, 'بلند') : T(2, 'نزم')) + Math.floor(i / 2) * 0.18}));
  return (
    <>
      <Headline t={t} at={L(2).start - 0.1} l1="سەرەدانا" l2="نرخێن بلند و نزم" />
      <Panel t={t} t0={L(2).start - 0.25}>
        <SimTag />
        <div style={{position: 'absolute', left: 50, top: 110}}>
          <Candles cs={z.candles} reveal={(t - L(2).start + 1.6) * 14} w={800} h={520} lo={z.lo} hi={z.hi} up={FC.green} down={FC.red} t={t} font={INTER} labels={labels} glow />
        </div>
        <div style={{position: 'absolute', left: 60, bottom: 40, display: 'flex', gap: 20}}>
          <span style={{opacity: hk}}><Badge text="HIGHS" color={FC.gold} small /></span>
          <span style={{opacity: lk}}><Badge text="LOWS" color={FC.cyan} small /></span>
        </div>
      </Panel>
    </>
  );
};

const Trend: React.FC<{t: number; kind: 'up' | 'down'}> = ({t, kind}) => {
  const up = kind === 'up';
  const li = up ? 3 : 4;
  const z = useMemo(() => {
    const p = up ? [22, 40, 31, 52, 43, 66, 56, 80] : [80, 62, 70, 50, 58, 38, 46, 22];
    const q = zigzag(p, 4, up ? 21 : 33, 1.6); return {...q, ...bounds(q.candles, 8)};
  }, [up]);
  const s = L(li).start, e = L(li).end;
  const reveal = (0.3 + 0.7 * clamp01((t - s + 0.2) / (e - s - 0.8))) * z.candles.length;
  const tHi = up ? T(3, 'بلندتر', 0) : T(4, 'لووتکە'), tLo = up ? T(3, 'بلندتر', 1) : T(4, 'نزمگەه');
  const labels: Label[] = z.pivIdx.slice(2).map((idx, i) => {
    const peak = up ? i % 2 === 1 : i % 2 === 0;
    const text = up ? (peak ? 'HH' : 'HL') : (peak ? 'LH' : 'LL');
    return {idx, text, color: peak ? FC.gold : FC.cyan, pos: peak ? 'top' : 'bottom', at: Math.max(peak ? tHi : tLo, 0)};
  });
  const word = up ? 'Uptrend' : 'Downtrend';
  const bk = ramp(t, T(li, word) - 0.1, T(li, word) + 0.35);
  const col = up ? FC.green : FC.red;
  const lows = z.pivIdx.filter((_, i) => (up ? i % 2 === 0 : i % 2 === 1));
  return (
    <>
      <Headline t={t} at={s} l1={up ? 'HH · HL' : 'LH · LL'} l2={up ? 'UPTREND' : 'DOWNTREND'} latin col2={col} />
      <Panel t={t} t0={s - 0.2} tilt={up ? -1 : 1}>
        <SimTag />
        <div style={{position: 'absolute', left: 50, top: 120}}>
          <Candles cs={z.candles} reveal={reveal} w={800} h={500} lo={z.lo} hi={z.hi} up={FC.green} down={FC.red} t={t} font={INTER} labels={labels} glow
            levels={[]} />
          <svg width={800} height={500} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: bk}}>
            {(() => {
              const n = z.candles.length, cw = 800 / n, y = (v: number) => 500 - ((v - z.lo) / (z.hi - z.lo)) * 500;
              const pts = (up ? lows : z.pivIdx.filter((_, i) => i % 2 === 0 && i > 0)).map((i) => [i * cw + cw / 2, y(up ? z.candles[i].l : z.candles[i].h)]);
              return <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={col} strokeWidth={5} strokeDasharray={`${1400 * bk} 1400`} style={{filter: `drop-shadow(0 0 10px ${col})`}} />;
            })()}
          </svg>
        </div>
        <div style={{position: 'absolute', right: 40, top: up ? 30 : undefined, bottom: up ? undefined : 30, opacity: bk, transform: `scale(${0.7 + 0.3 * bk})`}}>
          <Badge text={up ? 'UPTREND ↗' : 'DOWNTREND ↘'} color={col} />
        </div>
      </Panel>
    </>
  );
};

const Sideways: React.FC<{t: number}> = ({t}) => {
  const z = useMemo(() => { const q = zigzag([42, 61, 41, 62, 40, 61, 42, 60, 44], 4, 8, 1.6); return {...q, ...bounds(q.candles, 10)}; }, []);
  const s = L(5).start;
  const lv = ramp(t, T(5, 'دوو') - 0.1, T(5, 'دوو') + 0.6);
  const bk = ramp(t, T(5, 'Sideways') - 0.1, T(5, 'Sideways') + 0.35);
  return (
    <>
      <Headline t={t} at={s} l1="د ناڤبەرا دوو ئاستادا" l2="SIDEWAYS MARKET" latin col2={FC.gold} />
      <Panel t={t} t0={s - 0.2}>
        <SimTag />
        <div style={{position: 'absolute', left: 50, top: 120}}>
          <Candles cs={z.candles} reveal={(t - s + 1.4) * 7} w={800} h={500} lo={z.lo} hi={z.hi} up={FC.green} down={FC.red} t={t} font={INTER} glow
            levels={[{v: 62.6, color: FC.gold, k: lv}, {v: 39.6, color: FC.gold, k: lv}]} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', opacity: bk, transform: `scale(${0.7 + 0.3 * bk})`}}><Badge text="RANGE ↔" color={FC.gold} /></div>
      </Panel>
    </>
  );
};

const Three: React.FC<{t: number}> = ({t}) => {
  const s = L(6).start;
  const at = T(6, 'سێ');
  const mk = ramp(t, T(6, 'Market') - 0.1, T(6, 'Market') + 0.4);
  const rows: [string, string, number[]][] = [['UPTREND', FC.green, [10, 40, 25, 60, 45, 90]], ['DOWNTREND', FC.red, [90, 60, 75, 40, 55, 10]], ['SIDEWAYS', FC.gold, [30, 70, 30, 70, 30, 70]]];
  return (
    <>
      <Headline t={t} at={s} l1="ئەڤ سێ شێوازە" l2="MARKET STRUCTURE" latin col2={FC.gold} k2={mk} />
      {rows.map(([name, col, pts], i) => {
        const k = ramp(t, at - 0.2 + i * 0.3, at + 0.3 + i * 0.3);
        return (
          <div key={i} style={{position: 'absolute', left: 110, top: 520 + i * 260, width: 860, height: 220, borderRadius: 30, opacity: k,
            transform: `perspective(1400px) rotateY(${(1 - k) * 40}deg) translateX(${(1 - k) * 120}px)`,
            background: 'linear-gradient(160deg, rgba(26,48,104,.78), rgba(8,18,46,.85))', border: `2px solid ${col}88`, boxShadow: `0 20px 60px rgba(0,0,0,.5), 0 0 40px ${col}22`}}>
            <svg width={360} height={160} style={{position: 'absolute', left: 40, top: 30}}>
              <polyline points={pts.map((v, j) => `${j * 70},${150 - v * 1.4}`).join(' ')} fill="none" stroke={col} strokeWidth={8} strokeLinejoin="round"
                strokeDasharray={`${700 * k} 700`} style={{filter: `drop-shadow(0 0 10px ${col})`}} />
            </svg>
            <div style={{position: 'absolute', right: 50, top: 70, fontFamily: INTER, fontSize: 60, color: col, letterSpacing: 2}}>{name}</div>
          </div>
        );
      })}
    </>
  );
};

const NoForever: React.FC<{t: number}> = ({t}) => {
  const z = useMemo(() => { const q = zigzag([24, 44, 35, 58, 48, 70, 28], [4, 4, 4, 4, 4, 5], 44, 1.6); return {...q, ...bounds(q.candles, 8)}; }, []);
  const s = L(7).start;
  const rev = (0.35 + 0.65 * clamp01((t - s + 0.2) / 2.4)) * z.candles.length;
  const nk = ramp(t, T(7, 'نابیت') - 0.1, T(7, 'نابیت') + 0.4);
  return (
    <>
      <Headline t={t} at={s - 0.1} l1="هیچ ئاڕاستەیەک" l2="هەمیشە بەردەوام نابیت" col2={FC.pink} />
      <Panel t={t} t0={s - 0.3} enter>
        <SimTag />
        <div style={{position: 'absolute', left: 50, top: 120}}>
          <Candles cs={z.candles} reveal={rev} w={800} h={500} lo={z.lo} hi={z.hi} up={FC.green} down={FC.red} t={t} font={INTER} glow />
        </div>
        <div style={{position: 'absolute', right: 60, bottom: 60, opacity: nk, transform: `scale(${0.6 + 0.4 * nk})`}}><Badge text="TREND CHANGE ⚠" color={FC.pink} /></div>
      </Panel>
    </>
  );
};

const Outro: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const k = ramp(t, t0, t0 + 0.9);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: k, transform: `scale(${0.85 + 0.15 * k})`}}><Logo w={520} /></div>
      <div style={{marginTop: 60, fontFamily: INTER, fontSize: 54, color: FC.white, letterSpacing: 4, opacity: ramp(t, t0 + 0.5, t0 + 1.1)}}>MARKET STRUCTURE</div>
      <div style={{marginTop: 14, fontFamily: INTER, fontSize: 30, color: FC.gold, letterSpacing: 8, opacity: ramp(t, t0 + 0.7, t0 + 1.3)}}>MASTERCLASS · EP 01</div>
      <div style={{marginTop: 80, fontFamily: INTER, fontSize: 24, color: FC.mute, letterSpacing: 3, opacity: ramp(t, t0 + 1, t0 + 1.6)}}>EDUCATIONAL SIMULATION · NOT FINANCIAL ADVICE</div>
    </AbsoluteFill>
  );
};

export const FC01: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const outroAt = L(7).end + 0.35;
  const b = (i: number) => L(i).start - 0.2;
  const scenes: [number, number, React.ReactNode][] = [
    [0, b(1), <Q t={t} />],
    [b(1), b(2), <OneCandle t={t} />],
    [b(2), b(3), <HighsLows t={t} />],
    [b(3), b(4), <Trend t={t} kind="up" />],
    [b(4), b(5), <Trend t={t} kind="down" />],
    [b(5), b(6), <Sideways t={t} />],
    [b(6), b(7), <Three t={t} />],
    [b(7), outroAt, <NoForever t={t} />],
    [outroAt, E.duration + 30, <Outro t={t} t0={outroAt} />],
  ];
  const cues: Cue[] = [
    [0.02, 'sfx_impact.wav', 0.6],
    ...scenes.slice(1).map(([a]) => [a - 0.25, 'sfx_whoosh.wav', 0.05] as Cue),
    [T(0, 'ژۆر'), 'sfx_pop.wav', 0.4], [T(0, 'خوار'), 'sfx_pop_lo.wav', 0.4],
    [T(1, 'کەسک'), 'sfx_pop.wav', 0.4], [T(1, 'سۆر'), 'sfx_pop_lo.wav', 0.4], [T(1, 'نکاریت'), 'sfx_impact.wav', 0.35],
    [T(3, 'Uptrend'), 'sfx_chime.wav', 0.35], [T(4, 'Downtrend'), 'sfx_impact.wav', 0.4], [T(5, 'Sideways'), 'sfx_chime.wav', 0.3],
    [T(6, 'Market'), 'sfx_impact.wav', 0.45], [T(7, 'نابیت'), 'sfx_impact.wav', 0.4], [outroAt, 'sfx_chime.wav', 0.4],
  ];
  return (
    <AbsoluteFill style={{background: FC.bg}}>
      <Stage t={t} />
      {scenes.map(([a, b, node], i) => {
        const o = i === 0 ? 1 - clamp01((t - b + 0.1) / 0.2) : win(t, a, b);
        if (o <= 0) return null;
        return <AbsoluteFill key={i} style={{opacity: o}}>{node}</AbsoluteFill>;
      })}
      <div style={{position: 'absolute', left: 60, top: 64, opacity: win(t, -1, outroAt) * 0.85}}><Logo w={170} /></div>
      <Captions ep={E} t={t} top={1440} font={SANS} size={46} base="rgba(238,243,255,.88)" active={FC.gold} shadow={`0 2px 18px ${FC.bg}, 0 0 6px ${FC.bg}`} />
      <Audio src={staticFile('fc01_vo.wav')} />
      <Audio src={staticFile('bed_fc.wav')} volume={0.32} />
      <Sfx cues={cues} fps={fps} />
    </AbsoluteFill>
  );
};
