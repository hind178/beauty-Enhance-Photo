import React, {useMemo} from 'react';
import {Theme, col, ramp, pop, KUFI, INTER, FR} from './theme';
import {clamp01, lerp} from '../shared/ep';
import {zigzag, bounds, Candle} from '../shared/chart';
import {Candles, Label} from '../shared/Candles';

export type Trig = string | number | undefined;
export type At = (x: Trig, def?: number) => number;
export type VP<S> = {t: number; s: number; e: number; at: At; th: Theme; v: S};

const isLat = (s: string) => !/[\u0600-\u06FF]/.test(s);
const fontOf = (s: string) => (isLat(s) ? INTER : KUFI);
const kOf = (t: number, a: number, d = 0.45) => ramp(t, a - 0.1, a + d);

/* ============================== CHART ============================== */
export type ChartSpec = {
  piv: number[]; leg?: number | number[]; seed?: number; noise?: number; wick?: number;
  r0?: number; full?: boolean; steps?: [Trig, number][];
  levels?: {v: number; c?: string; label?: string; at?: Trig; x0?: number; x1?: number}[];
  zones?: {a: number; b: number; c?: string; label?: string; at?: Trig; x0?: number; x1?: number}[];
  labels?: {p: number; text: string; c?: string; pos?: 'top' | 'bottom'; at?: Trig}[];
  path?: {ps: number[]; use: 'h' | 'l'; c?: string; at?: Trig};
  badge?: {text: string; c?: string; at?: Trig; pos?: 'bc' | 'tc' | 'tr' | 'br' | 'bl'};
  mono?: boolean; pad?: number;
};
type Geo = {w: number; h: number; x: number; y: number};
const useChart = (v: ChartSpec) => useMemo(() => {
  const z = zigzag(v.piv, v.leg ?? 4, v.seed ?? 7, v.noise ?? 1.5, v.wick ?? 1.2);
  const extra = [...(v.levels ?? []).map((l) => l.v), ...(v.zones ?? []).flatMap((q) => [q.a, q.b])];
  const b = bounds(z.candles, v.pad ?? 6);
  return {...z, lo: Math.min(b.lo, ...extra.map((x) => x - 3)), hi: Math.max(b.hi, ...extra.map((x) => x + 3))};
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [JSON.stringify(v)]);

export const ChartCore: React.FC<VP<ChartSpec> & {g?: Geo; labelSize?: number}> = ({t, s, e, at, th, v, g = {w: 800, h: 500, x: 50, y: 120}, labelSize = 34}) => {
  const z = useChart(v);
  const n = z.candles.length;
  let frac: number;
  if (v.full) frac = 1;
  else if (v.steps) { frac = v.r0 ?? 0.3; for (const [tr, f] of v.steps) { const a = at(tr); frac = lerp(frac, f, ramp(t, a - 0.05, a + 0.7)); } }
  else { const r0 = v.r0 ?? 0.35; frac = r0 + (1 - r0) * clamp01((t - s + 0.2) / Math.max(1, e - s - 0.6)); }
  const y = (p: number) => g.h - ((p - z.lo) / (z.hi - z.lo)) * g.h;
  const cw = g.w / n, x = (i: number) => i * cw + cw / 2;
  const labels: Label[] = (v.labels ?? []).map((L) => ({idx: z.pivIdx[L.p], text: L.text, color: col(th, L.c), pos: L.pos ?? 'top', at: at(L.at)}));
  const up = v.mono ? th.c.m : th.c.up, dn = v.mono ? th.c.m2 : th.c.dn;
  const pk = v.path ? kOf(t, at(v.path.at), 0.9) : 0;
  return (
    <div style={{position: 'absolute', left: g.x, top: g.y, width: g.w, height: g.h}}>
      <svg width={g.w} height={g.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {(v.zones ?? []).map((q, i) => {
          const k = kOf(t, at(q.at), 0.5), c = col(th, q.c ?? 'b');
          const x0 = (q.x0 ?? 0) * g.w, x1 = (q.x1 ?? 1) * g.w;
          return (
            <g key={i} opacity={k}>
              <rect x={x0} y={y(Math.max(q.a, q.b))} width={(x1 - x0) * (0.3 + 0.7 * k)} height={Math.abs(y(q.a) - y(q.b))} fill={c} opacity={th.dark ? 0.2 : 0.16} rx={8} />
              <rect x={x0} y={y(Math.max(q.a, q.b))} width={(x1 - x0) * (0.3 + 0.7 * k)} height={Math.abs(y(q.a) - y(q.b))} fill="none" stroke={c} strokeWidth={2.5} strokeDasharray="10 8" rx={8} />
              {q.label && <text x={x1 - 14} y={y(Math.max(q.a, q.b)) + 38} textAnchor="end" fontFamily={fontOf(q.label)} fontSize={30} fill={c}>{q.label}</text>}
            </g>
          );
        })}
        {(v.levels ?? []).map((L, i) => {
          const k = kOf(t, at(L.at), 0.6), c = col(th, L.c);
          const x0 = (L.x0 ?? 0) * g.w, x1 = (L.x1 ?? 1) * g.w;
          return (
            <g key={i} opacity={k}>
              <line x1={x0} x2={x0 + (x1 - x0) * k} y1={y(L.v)} y2={y(L.v)} stroke={c} strokeWidth={4} strokeDasharray="16 12" style={th.dark ? {filter: `drop-shadow(0 0 6px ${c})`} : undefined} />
              {L.label && <text x={x1 - 6} y={y(L.v) - 14} textAnchor="end" fontFamily={fontOf(L.label)} fontSize={labelSize * 0.82} fill={c}>{L.label}</text>}
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', inset: 0}}>
        <Candles cs={z.candles} reveal={frac * n} w={g.w} h={g.h} lo={z.lo} hi={z.hi} up={up} down={dn} t={t} font={INTER} labels={labels} glow={th.dark} labelSize={labelSize} />
      </div>
      {v.path && pk > 0 && (
        <svg width={g.w} height={g.h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <polyline points={v.path.ps.map((p) => { const i = z.pivIdx[p]; const c = z.candles[i]; return `${x(i)},${y(v.path!.use === 'h' ? c.h : c.l)}`; }).join(' ')}
            fill="none" stroke={col(th, v.path.c)} strokeWidth={5} strokeDasharray={`${1600 * pk} 1600`} strokeLinecap="round" style={th.dark ? {filter: `drop-shadow(0 0 10px ${col(th, v.path.c)})`} : undefined} />
        </svg>
      )}
    </div>
  );
};

const BadgeAt: React.FC<{t: number; a: number; th: Theme; text: string; c?: string; pos?: string; small?: boolean}> = ({t, a, th, text, c, pos = 'bc', small}) => {
  const k = th.id === 'iv' ? pop(t, a) : kOf(t, a, 0.35);
  if (k <= 0) return null;
  const st: React.CSSProperties = {position: 'absolute', opacity: Math.min(1, k * 1.5), transform: `scale(${th.id === 'iv' ? k : 0.7 + 0.3 * k})`, whiteSpace: 'nowrap'};
  if (pos === 'bc') Object.assign(st, {left: 0, right: 0, bottom: 34, textAlign: 'center'});
  if (pos === 'tc') Object.assign(st, {left: 0, right: 0, top: 70, textAlign: 'center'});
  if (pos === 'tr') Object.assign(st, {right: 40, top: 80});
  if (pos === 'br') Object.assign(st, {right: 40, bottom: 40});
  if (pos === 'bl') Object.assign(st, {left: 40, bottom: 40});
  return <div style={st}><th.Badge text={text} color={col(th, c)} small={small} /></div>;
};

export const Chart: React.FC<VP<ChartSpec>> = (p) => (
  <>
    <p.th.Sim />
    <ChartCore {...p} />
    {p.v.badge && <BadgeAt t={p.t} a={p.at(p.v.badge.at)} th={p.th} text={p.v.badge.text} c={p.v.badge.c} pos={p.v.badge.pos} />}
  </>
);

/* ============================== SPLIT ============================== */
export type SplitSpec = {L: ChartSpec & {title: string; tc?: string; tag?: string; tagAt?: Trig}; R: ChartSpec & {title: string; tc?: string; tag?: string; tagAt?: Trig}; focus?: [Trig, 'L' | 'R' | 'both'][]};
export const Split: React.FC<VP<SplitSpec>> = ({t, s, e, at, th, v}) => {
  let fL = 1, fR = 1;
  for (const [tr, side] of v.focus ?? []) { const k = ramp(t, at(tr) - 0.1, at(tr) + 0.4); fL = lerp(fL, side === 'R' ? 0.3 : 1, k); fR = lerp(fR, side === 'L' ? 0.3 : 1, k); }
  const half = (S: SplitSpec['L'], x: number, f: number) => (
    <div style={{position: 'absolute', left: x, top: 0, width: 430, height: FR.h, opacity: f}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', fontFamily: fontOf(S.title), fontSize: 40, color: col(th, S.tc ?? 'txt')}}>{S.title}</div>
      <ChartCore t={t} s={s} e={e} at={at} th={th} v={S} g={{w: 380, h: 440, x: 25, y: 170}} labelSize={26} />
      {S.tag && <BadgeAt t={t} a={at(S.tagAt)} th={th} text={S.tag} c={S.tc} pos="bc" small />}
    </div>
  );
  return (
    <>
      <th.Sim />
      {half(v.L, 10, fL)}
      <div style={{position: 'absolute', left: 449, top: 90, width: 2, height: 620, background: th.dark ? 'rgba(139,155,196,.35)' : '#DDE6EE'}} />
      {half(v.R, 460, fR)}
    </>
  );
};

/* ============================== CARDS (no frame) ============================== */
export type CardsSpec = {items: {text: string; c?: string; sub?: string; at?: Trig}[]; at?: Trig};
export const Cards: React.FC<VP<CardsSpec>> = ({t, at, th, v}) => {
  const n = v.items.length, H = n >= 4 ? 170 : 220, G = n >= 4 ? 30 : 40;
  const top = 560 + (3 - Math.min(n, 3)) * 60;
  const a0 = at(v.at);
  return (
    <>
      {v.items.map((it, i) => {
        const a = it.at !== undefined ? at(it.at) : a0 + i * 0.3;
        const k = th.id === 'iv' ? pop(t, a - 0.15) : ramp(t, a - 0.2, a + 0.3);
        const c = col(th, it.c);
        return (
          <div key={i} style={{position: 'absolute', left: 110, top: top + i * (H + G), width: 860, height: H, borderRadius: 30, opacity: clamp01(k * 1.4),
            transform: th.id === 'iv' ? `scale(${Math.max(0.001, k)})` : `perspective(1400px) rotateY(${(1 - k) * 40}deg) translateX(${(1 - k) * 120}px)`,
            background: th.dark ? 'linear-gradient(160deg, rgba(26,48,104,.8), rgba(8,18,46,.88))' : '#fff', border: `${th.dark ? 2 : 4}px solid ${c}${th.dark ? '99' : ''}`,
            boxShadow: th.dark ? `0 20px 60px rgba(0,0,0,.5), 0 0 40px ${c}22` : '0 18px 44px rgba(0,34,72,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
            <div dir="rtl" style={{fontFamily: fontOf(it.text), fontSize: Math.min(n >= 4 ? 52 : 60, 1500 / it.text.length), color: c, whiteSpace: 'nowrap', letterSpacing: isLat(it.text) ? 2 : 0}}>{it.text}</div>
            {it.sub && <div dir="rtl" style={{marginTop: 6, fontFamily: fontOf(it.sub), fontSize: 32, color: th.c.dim, whiteSpace: 'nowrap'}}>{it.sub}</div>}
          </div>
        );
      })}
    </>
  );
};

/* ============================== BIG ============================== */
export type BigSpec = {text: string; c?: string; size?: number; sub?: string; subc?: string; at?: Trig; subAt?: Trig; ghost?: ChartSpec};
export const Big: React.FC<VP<BigSpec>> = (p) => {
  const {t, at, th, v} = p;
  const k = th.id === 'iv' ? pop(t, at(v.at)) : kOf(t, at(v.at), 0.4);
  const c = col(th, v.c);
  return (
    <>
      <th.Sim />
      {v.ghost && <div style={{position: 'absolute', inset: 0, opacity: 0.22}}><ChartCore {...p} v={{...v.ghost, mono: true}} /></div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: v.sub ? 170 : 230, textAlign: 'center', opacity: clamp01(k * 1.5), transform: `scale(${Math.max(0.001, th.id === 'iv' ? k : 0.6 + 0.4 * k)})`}}>
        <div dir={isLat(v.text) ? 'ltr' : 'rtl'} style={{fontFamily: fontOf(v.text), fontSize: v.size ?? Math.min(260, 1500 / (v.text.length * 0.65)), color: c, lineHeight: 1.15, whiteSpace: 'nowrap', textShadow: th.dark ? `0 0 50px ${c}88` : undefined}}>{v.text}</div>
      </div>
      {v.sub && <BadgeAt t={t} a={at(v.subAt ?? v.at) + 0.15} th={th} text={v.sub} c={v.subc ?? v.c} pos="bc" />}
    </>
  );
};

/* ============================== RISK : REWARD ============================== */
export type RRSpec = {risk?: Trig; reward?: Trig; ratio?: Trig; path?: 'win' | 'slip' | 'flat'; pathAt?: Trig; slipAt?: Trig; riskTxt?: string; rewardTxt?: string; badge?: string; badgeC?: string};
export const RR: React.FC<VP<RRSpec>> = ({t, s, e, at, th, v}) => {
  const EY = 400, U = 120, X0 = 330, X1 = 860; // entry y, 1R in px
  const rk = kOf(t, at(v.risk), 0.5), wk = kOf(t, at(v.reward), 0.5), bk = at(v.ratio);
  const pathK = clamp01((t - at(v.pathAt ?? s) + 0.1) / Math.max(1, e - at(v.pathAt ?? s) - 0.5));
  const pre: [number, number][] = [[90, 470], [150, 430], [200, 450], [260, 395], [X0, EY]];
  const post: [number, number][] = v.path === 'win' ? [[420, 360], [480, 430], [560, 320], [640, 350], [740, 240], [820, EY - 2 * U]]
    : v.path === 'slip' ? [[420, 430], [480, 390], [560, 470], [600, EY + U - 20], [610, EY + U + 90], [700, EY + U + 110], [800, EY + U + 70]] : [];
  const pts = [...pre, ...post];
  const nShow = pre.length + Math.round(post.length * pathK);
  const lbl = (y: number, txt: string, c: string, k: number) => (
    <g opacity={k}><rect x={X1 - 230} y={y - 30} width={220} height={58} rx={16} fill={c} /><text x={X1 - 120} y={y + 12} textAnchor="middle" fontFamily={INTER} fontSize={30} fill={th.dark ? '#061026' : '#fff'}>{txt}</text></g>
  );
  const slipK = v.slipAt !== undefined ? kOf(t, at(v.slipAt), 0.4) : 0;
  return (
    <>
      <th.Sim />
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        <rect x={X0} y={EY - 2 * U} width={(X1 - X0) * wk} height={2 * U} fill={th.c.up} opacity={0.18} />
        <rect x={X0} y={EY} width={(X1 - X0) * rk} height={U} fill={th.c.dn} opacity={0.2} />
        <line x1={60} x2={X1} y1={EY} y2={EY} stroke={th.c.line} strokeWidth={3} strokeDasharray="12 10" opacity={0.7} />
        <text x={70} y={EY - 16} fontFamily={INTER} fontSize={26} fill={th.c.dim}>ENTRY</text>
        <line x1={X0} x2={X0 + (X1 - X0) * wk} y1={EY - 2 * U} y2={EY - 2 * U} stroke={th.c.up} strokeWidth={5} />
        <line x1={X0} x2={X0 + (X1 - X0) * rk} y1={EY + U} y2={EY + U} stroke={th.c.dn} strokeWidth={5} />
        {lbl(EY - 2 * U - 40, v.rewardTxt ?? 'TP  +$20', th.c.up, wk)}
        {lbl(EY + U + 46, v.riskTxt ?? 'SL  −$10', th.c.dn, rk)}
        <polyline points={pts.slice(0, nShow).map((p) => p.join(',')).join(' ')} fill="none" stroke={th.dark ? th.c.x : th.c.b} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        {slipK > 0 && (
          <g opacity={slipK}>
            <line x1={612} x2={612} y1={EY + U} y2={EY + U + 90} stroke={th.c.w} strokeWidth={5} />
            <text x={630} y={EY + U + 60} fontFamily={INTER} fontSize={30} fill={th.c.w}>SLIPPAGE</text>
          </g>
        )}
      </svg>
      {v.ratio !== undefined && <BadgeAt t={t} a={bk} th={th} text={v.badge ?? 'RISK : REWARD = 1 : 2'} c={v.badgeC ?? 'a'} pos="tc" small />}
    </>
  );
};

/* ============================== LEVERAGE ============================== */
export type LevSpec = {at?: Trig; at2?: Trig};
export const Leverage: React.FC<VP<LevSpec>> = ({t, at, th, v}) => {
  const k1 = kOf(t, at(v.at), 0.6), k2 = kOf(t, at(v.at2), 0.8);
  const row = (y: number, lab: string, m: number, k: number) => (
    <g opacity={clamp01(k * 2)}>
      <text x={70} y={y + 14} fontFamily={INTER} fontSize={52} fill={th.c.txt}>{lab}</text>
      <rect x={450} y={y - 70} width={34 * m * k} height={56} rx={12} fill={th.c.up} transform={`translate(${-34 * m * k} 0)`} />
      <rect x={470} y={y + 10} width={34 * m * k} height={56} rx={12} fill={th.c.dn} />
      <text x={450 - 34 * m * k - 14} y={y - 30} textAnchor="end" fontFamily={INTER} fontSize={30} fill={th.c.up}>+</text>
      <text x={470 + 34 * m * k + 14} y={y + 50} fontFamily={INTER} fontSize={30} fill={th.c.dn}>−</text>
    </g>
  );
  return (
    <>
      <th.Sim />
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        <line x1={460} x2={460} y1={150} y2={700} stroke={th.c.dim} strokeWidth={2} opacity={0.5} />
        {row(290, '1x', 1.2, k1)}
        {row(560, '10x', 11, k2)}
      </svg>
      <BadgeAt t={t} a={at(v.at2) + 0.3} th={th} text="LEVERAGE" c="w" pos="bc" small />
    </>
  );
};

/* ============================== MULTI-TIMEFRAME ============================== */
export type TFSpec = {rows: [Trig, Trig, Trig]; box?: Trig; pb?: Trig; labels?: [string, string, string]};
const agg = (cs: Candle[], g: number) => Array.from({length: Math.ceil(cs.length / g)}, (_, i) => {
  const q = cs.slice(i * g, i * g + g);
  return {o: q[0].o, c: q[q.length - 1].c, h: Math.max(...q.map((x) => x.h)), l: Math.min(...q.map((x) => x.l))};
});
export const TF: React.FC<VP<TFSpec>> = ({t, at, th, v}) => {
  const d = useMemo(() => {
    const m15 = zigzag([20, 34, 28, 44, 37, 52, 46, 60, 50], [12, 12, 12, 12, 12, 12, 12, 12], 17, 1.1, 0.8).candles;
    return {m15: m15.slice(-24), h1: agg(m15, 4), h4: agg(m15, 16)};
  }, []);
  const rows: [string, Candle[], number][] = [[v.labels?.[0] ?? 'H4', d.h4, 6], [v.labels?.[1] ?? 'H1', d.h1, 24], [v.labels?.[2] ?? 'M15', d.m15, 24]];
  const bk = v.box !== undefined ? kOf(t, at(v.box), 0.5) : 0, pk = v.pb !== undefined ? kOf(t, at(v.pb), 0.5) : 0;
  return (
    <>
      <th.Sim />
      {rows.map(([name, cs, nSlots], i) => {
        const k = kOf(t, at(v.rows[i]), 0.5);
        const b = bounds(cs, 1.5);
        const W = 660, H = 190, top = 90 + i * 225;
        const winW = i === 0 ? W * (1.5 / 6) : i === 1 ? W * (6 / 24) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: 30, top, width: 840, height: 205, opacity: 0.15 + 0.85 * k, transform: `translateX(${(1 - k) * 40}px)`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 120, height: 205, borderRadius: 22, background: th.dark ? 'rgba(56,217,242,.12)' : '#EEF6F7', display: 'grid', placeItems: 'center', fontFamily: INTER, fontSize: 44, color: th.c.a}}>{name}</div>
            <div style={{position: 'absolute', left: 150, top: 8}}>
              <Candles cs={cs} reveal={cs.length * (0.4 + 0.6 * k)} w={cs.length === 6 ? W * 0.5 : W} h={H} lo={b.lo} hi={b.hi} up={th.c.up} down={th.c.dn} t={t} font={INTER} candleGap={cs.length === 6 ? 0.35 : 0.28} />
              {cs.length === 6 && <div style={{position: 'absolute', left: W * 0.52, top: 60, fontFamily: INTER, fontSize: 52, color: th.c.up, opacity: k}}>↗</div>}
              {winW > 0 && bk > 0 && <div style={{position: 'absolute', left: (cs.length === 6 ? W * 0.5 : W) - (cs.length === 6 ? W * 0.5 * (1.5 / 6) : winW), top: -6, width: cs.length === 6 ? W * 0.5 * (1.5 / 6) : winW, height: H + 12, border: `3px dashed ${th.c.x}`, borderRadius: 12, opacity: bk}} />}
              {i === 2 && pk > 0 && <div style={{position: 'absolute', right: -170, top: 50, opacity: pk}}><th.Badge text="PULLBACK" color={th.c.w} small /></div>}
              {void nSlots}
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ============================== FVG ============================== */
export type FVGSpec = {c1?: Trig; c2?: Trig; c3?: Trig; hi?: Trig; lo?: Trig; gap?: Trig; num?: boolean; out?: 'fill' | 'nofill'; outAt?: Trig; badge?: {text: string; c?: string; at?: Trig}};
export const FVG: React.FC<VP<FVGSpec>> = ({t, s, e, at, th, v}) => {
  const main: Candle[] = [{o: 40, c: 50, h: 54, l: 37}, {o: 50, c: 78, h: 80, l: 48}, {o: 77, c: 84, h: 88, l: 62}];
  const fill: Candle[] = [{o: 84, c: 79, h: 86, l: 76}, {o: 79, c: 70, h: 80, l: 67}, {o: 70, c: 60, h: 71, l: 57}, {o: 60, c: 68, h: 69, l: 58}, {o: 68, c: 76, h: 78, l: 66}];
  const nof: Candle[] = [{o: 84, c: 88, h: 90, l: 81}, {o: 88, c: 85, h: 91, l: 83}, {o: 85, c: 93, h: 95, l: 84}, {o: 93, c: 97, h: 100, l: 91}, {o: 97, c: 102, h: 104, l: 95}];
  const ext = v.out === 'fill' ? fill : v.out === 'nofill' ? nof : [];
  const lo = 30, hi = v.out === 'nofill' ? 108 : 94, W = 800, H = 520, X = 50, Y = 140;
  const y = (p: number) => H - ((p - lo) / (hi - lo)) * H;
  const slot = ext.length ? 95 : 160, x0 = ext.length ? 70 : 170;
  const cx = (i: number) => x0 + i * slot;
  const ks = [v.c1, v.c2, v.c3].map((tr) => kOf(t, at(tr), 0.35));
  const gk = kOf(t, at(v.gap), 0.5), hk = v.hi !== undefined ? kOf(t, at(v.hi), 0.4) : 0, lk = v.lo !== undefined ? kOf(t, at(v.lo), 0.4) : 0;
  const ok = at(v.outAt ?? s);
  const nExt = Math.floor(ext.length * clamp01((t - ok + 0.2) / Math.max(1.2, e - ok - 0.6)) + 0.999);
  const cand = (c: Candle, i: number, k: number, big: boolean) => {
    const colr = c.c >= c.o ? th.c.up : th.c.dn, bw = big ? (ext.length ? 62 : 96) : 50;
    return (
      <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
        <line x1={cx(i)} x2={cx(i)} y1={y(c.h)} y2={y(c.l)} stroke={colr} strokeWidth={big ? 7 : 5} />
        <rect x={cx(i) - bw / 2} y={y(Math.max(c.o, c.c))} width={bw} height={Math.abs(y(c.o) - y(c.c))} rx={8} fill={colr} style={th.dark ? {filter: `drop-shadow(0 0 10px ${colr}99)`} : undefined} />
      </g>
    );
  };
  const gc = th.c.x;
  return (
    <>
      <th.Sim />
      <svg width={W} height={H} style={{position: 'absolute', left: X, top: Y, overflow: 'visible'}}>
        <rect x={cx(0) - 40} y={y(62)} width={(W - cx(0) + 20) * gk} height={y(54) - y(62)} fill={gc} opacity={0.3 * gk} rx={6} />
        <rect x={cx(0) - 40} y={y(62)} width={(W - cx(0) + 20) * gk} height={y(54) - y(62)} fill="none" stroke={gc} strokeWidth={3} strokeDasharray="10 8" opacity={gk} rx={6} />
        {gk > 0 && <text x={W - 10} y={y(58) + 13} textAnchor="end" fontFamily={INTER} fontSize={38} fill={gc} opacity={gk}>FVG</text>}
        {hk > 0 && <g opacity={hk}><line x1={cx(0)} x2={cx(2) + 70} y1={y(54)} y2={y(54)} stroke={th.c.b} strokeWidth={3} strokeDasharray="8 8" /><circle cx={cx(0)} cy={y(54)} r={10} fill={th.c.b} /></g>}
        {lk > 0 && <g opacity={lk}><line x1={cx(0) - 30} x2={cx(2)} y1={y(62)} y2={y(62)} stroke={th.c.w} strokeWidth={3} strokeDasharray="8 8" /><circle cx={cx(2)} cy={y(62)} r={10} fill={th.c.w} /></g>}
        {main.map((c, i) => cand(c, i, ks[i], true))}
        {ext.slice(0, nExt).map((c, i) => cand(c, i + 3, 1, false))}
        {v.num && main.map((c, i) => (
          <g key={`n${i}`} opacity={ks[i]} transform={`translate(${cx(i)} ${y(c.l) + 50})`}>
            <circle r={30} fill={th.dark ? th.c.bg : '#fff'} stroke={th.c.a} strokeWidth={4} />
            <text y={12} textAnchor="middle" fontFamily={INTER} fontSize={34} fill={th.c.a}>{i + 1}</text>
          </g>
        ))}
      </svg>
      {v.badge && <BadgeAt t={t} a={at(v.badge.at)} th={th} text={v.badge.text} c={v.badge.c} pos="tc" small />}
    </>
  );
};

/* ============================== IV: people & props ============================== */
const Person: React.FC<{x: number; y: number; s?: number; c: string; k?: number}> = ({x, y, s = 1, c, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * Math.max(0.001, k)})`} opacity={clamp01(k * 1.5)}>
    <circle cx={0} cy={-92} r={22} fill={c} />
    <rect x={-26} y={-64} width={52} height={64} rx={24} fill={c} />
  </g>
);

/* ---- bouncing ball room ---- */
export type BallSpec = {floor?: Trig; ceil?: Trig; chart?: Trig; weak?: Trig; brk?: Trig; floorTxt?: string; ceilTxt?: string; mode?: 'floor' | 'ceil' | 'both'};
export const Ball: React.FC<VP<BallSpec>> = ({t, s, at, th, v}) => {
  const F = 600, C = 190, X0 = 70, X1 = 830, P = 1.5;
  const fk = v.floor !== undefined ? kOf(t, at(v.floor), 0.4) : 0, ck = v.ceil !== undefined ? kOf(t, at(v.ceil), 0.4) : 0;
  const chk = v.chart !== undefined ? kOf(t, at(v.chart), 0.8) : 0;
  const wk = v.weak !== undefined ? kOf(t, at(v.weak), 0.4) : 0;
  const brkT = v.brk !== undefined ? at(v.brk) : Infinity;
  const ph = (tt: number) => ((tt - s + 10 * P) / P) % 1; // 0..1
  const by = (tt: number) => { const p = ph(tt); const tri = p < 0.5 ? p * 2 : 2 - p * 2; return F - 40 - tri * (F - C - 80); };
  const bx = (tt: number) => X0 + 40 + (((tt - s + 50) * 90) % (X1 - X0 - 80));
  let ballY = by(t), ballX = bx(t);
  if (t > brkT) { const d = t - brkT; ballY = Math.min(F - 40 + d * 520, FR.h + 60); ballX = bx(brkT) + d * 60; }
  const trail = Array.from({length: 26}, (_, i) => t - i * 0.06).filter((tt) => tt > s - 1 && tt < brkT);
  const crack = t > brkT ? ramp(t, brkT - 0.05, brkT + 0.3) : 0;
  const cy = (p: number) => p; // candle overlay derived from bounce extremes
  const cs: [number, number][] = [[200, F - 40], [320, C + 40], [440, F - 40], [560, C + 40], [680, F - 40], [800, C + 40]];
  void cy;
  const fc = col(th, 'a'), cc = col(th, 'w');
  return (
    <>
      <th.Sim />
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        <rect x={X0} y={C} width={X1 - X0} height={F - C} fill={th.dark ? 'rgba(56,217,242,.05)' : '#F7FBFC'} />
        <line x1={X0} x2={X1} y1={C} y2={C} stroke={ck > 0 ? cc : th.c.m} strokeWidth={6 + 6 * ck} strokeDasharray={wk > 0 ? `${40 - 20 * wk} ${20 * wk}` : undefined} />
        {[0, 1].map((h) => (
          <line key={h} x1={h ? (X0 + X1) / 2 + crack * 30 : X0} x2={h ? X1 : (X0 + X1) / 2 - crack * 30} y1={F + crack * 40 * (h ? 1 : 0.6)} y2={F + crack * 60 * (h ? 0.4 : 1)}
            stroke={fk > 0 ? fc : th.c.m} strokeWidth={6 + 6 * fk} strokeDasharray={wk > 0 ? `${40 - 20 * wk} ${20 * wk}` : undefined} />
        ))}
        {chk > 0 && cs.map(([x, yy], i) => {
          const upC = i % 2 === 1;
          const top = upC ? yy : yy - 150, h = 150;
          return <g key={i} opacity={chk * 0.9}><line x1={x} x2={x} y1={top - 20} y2={top + h + 20} stroke={upC ? th.c.up : th.c.dn} strokeWidth={5} /><rect x={x - 26} y={top} width={52} height={h} rx={8} fill={upC ? th.c.up : th.c.dn} /></g>;
        })}
        {trail.map((tt, i) => <circle key={i} cx={bx(tt)} cy={by(tt)} r={6} fill={th.c.x} opacity={(1 - i / 26) * 0.5 * (1 - chk)} />)}
        <circle cx={ballX} cy={ballY} r={38} fill={th.c.x} stroke={th.c.b} strokeWidth={5} opacity={1 - chk * 0.6} />
        {fk > 0 && <text x={X1 - 10} y={F + 56} textAnchor="end" fontFamily={INTER} fontSize={40} fill={fc} opacity={fk}>{v.floorTxt ?? 'SUPPORT'}</text>}
        {ck > 0 && <text x={X1 - 10} y={C - 22} textAnchor="end" fontFamily={INTER} fontSize={40} fill={cc} opacity={ck}>{v.ceilTxt ?? 'RESISTANCE'}</text>}
      </svg>
    </>
  );
};

/* ---- hill climber ---- */
export type HillSpec = {chart?: Trig; pb?: Trig; retest?: Trig; lvl?: Trig; lvlTxt?: string};
const HP: [number, number][] = [[60, 650], [190, 520], [250, 570], [380, 420], [440, 470], [560, 330], [620, 380], [740, 230], [840, 160]];
export const Hill: React.FC<VP<HillSpec>> = ({t, s, e, at, th, v}) => {
  const seg = HP.slice(1).map((p, i) => Math.hypot(p[0] - HP[i][0], p[1] - HP[i][1]));
  const tot = seg.reduce((a, b) => a + b, 0);
  const prog = clamp01((t - s + 0.3) / Math.max(1.5, e - s)) * tot;
  let d = prog, i = 0;
  while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const f = clamp01(d / seg[i]);
  const px = lerp(HP[i][0], HP[i + 1][0], f), py = lerp(HP[i][1], HP[i + 1][1], f);
  const chk = v.chart !== undefined ? kOf(t, at(v.chart), 0.8) : 0;
  const pk = v.pb !== undefined ? kOf(t, at(v.pb), 0.5) : 0;
  const lk = v.lvl !== undefined ? kOf(t, at(v.lvl), 0.5) : 0;
  const ground = `M ${HP[0][0]} ${FR.h} ` + HP.map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ` L ${HP[HP.length - 1][0]} ${FR.h} Z`;
  const sw = Math.sin(t * 9) * 20;
  return (
    <>
      <th.Sim />
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        <path d={ground} fill={th.c.a} opacity={0.1 * (1 - chk)} />
        <polyline points={HP.map((p) => p.join(',')).join(' ')} fill="none" stroke={th.c.a} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" opacity={1 - chk * 0.7} />
        {chk > 0 && HP.slice(1).map((p, j) => {
          const a = HP[j], upC = p[1] < a[1];
          return <g key={j} opacity={chk}><line x1={(a[0] + p[0]) / 2} x2={(a[0] + p[0]) / 2} y1={Math.min(a[1], p[1]) - 18} y2={Math.max(a[1], p[1]) + 18} stroke={upC ? th.c.up : th.c.dn} strokeWidth={5} />
            <rect x={(a[0] + p[0]) / 2 - 24} y={Math.min(a[1], p[1])} width={48} height={Math.abs(a[1] - p[1])} rx={8} fill={upC ? th.c.up : th.c.dn} /></g>;
        })}
        {pk > 0 && [[250, 570], [440, 470], [620, 380]].map(([x, y], j) => (
          <g key={j} opacity={pk} transform={`translate(${x} ${y + 60})`}><rect x={-80} y={-26} width={160} height={46} rx={23} fill={th.c.w} /><text y={8} textAnchor="middle" fontFamily={INTER} fontSize={24} fill="#fff">PULLBACK</text></g>
        ))}
        {lk > 0 && <g opacity={lk}><line x1={60} x2={860} y1={420} y2={420} stroke={th.c.x} strokeWidth={4} strokeDasharray="14 10" /><text x={70} y={406} fontFamily={INTER} fontSize={28} fill={th.c.x}>{v.lvlTxt ?? 'RETEST ZONE'}</text></g>}
        {chk < 1 && (
          <g transform={`translate(${px} ${py})`} opacity={1 - chk}>
            <circle cx={0} cy={-128} r={18} fill={th.c.b} />
            <rect x={-17} y={-108} width={34} height={60} rx={16} fill={th.c.a} />
            <g transform={`rotate(${sw} 0 -50)`}><rect x={-11} y={-52} width={11} height={52} rx={5} fill={th.c.b} /></g>
            <g transform={`rotate(${-sw} 0 -50)`}><rect x={1} y={-52} width={11} height={52} rx={5} fill={th.c.b} /></g>
          </g>
        )}
        <g transform="translate(840 160)"><line x1={0} x2={0} y1={0} y2={-80} stroke={th.c.b} strokeWidth={5} /><path d="M 0 -80 L 50 -66 L 0 -52 Z" fill={th.c.x} /></g>
      </svg>
    </>
  );
};

/* ---- marketplace ---- */
export type MarketSpec = {buyers: [Trig, number][]; price?: [Trig, string][]; spread?: [Trig, number][]; sellers?: number; badge?: {text: string; c?: string; at?: Trig}};
export const Market: React.FC<VP<MarketSpec>> = ({t, at, th, v}) => {
  let n = 0; for (const [tr, m] of v.buyers) if (t >= at(tr) - 0.1) n = m;
  let price = ''; for (const [tr, p] of v.price ?? []) if (t >= at(tr) - 0.1) price = p;
  let sp = -1; if (v.spread) { sp = v.spread[0][1]; for (const [tr, w] of v.spread) sp = lerp(sp, w, ramp(t, at(tr) - 0.1, at(tr) + 0.6)); }
  const slots: [number, number][] = [[150, 690], [250, 700], [650, 700], [750, 690], [100, 600], [800, 600], [200, 610], [700, 610], [330, 720], [570, 720]];
  const firstAt = (j: number) => { for (const [tr, m] of v.buyers) if (m > j) return at(tr) + j * 0.08; return 999; };
  return (
    <>
      <th.Sim />
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        {/* stall */}
        <rect x={300} y={330} width={300} height={260} rx={14} fill={th.c.b} opacity={0.9} />
        {Array.from({length: 6}, (_, i) => <path key={i} d={`M ${290 + i * 53.3} 300 L ${343 + i * 53.3} 300 L ${343 + i * 53.3} 340 Q ${316 + i * 53.3} 370 ${290 + i * 53.3} 340 Z`} fill={i % 2 ? '#fff' : th.c.a} />)}
        <rect x={280} y={270} width={340} height={36} rx={10} fill={th.c.a} />
        <Person x={450} y={560} s={1.1} c={th.c.x} />
        {[0, 1, 2].map((i) => <rect key={i} x={330 + i * 85} y={470} width={70} height={60} rx={10} fill={th.c.x} opacity={0.85} />)}
        {slots.map(([x, y], j) => <Person key={j} x={x} y={y} s={0.95} c={j % 2 ? th.c.a : th.c.dim} k={j < n ? pop(t, firstAt(j)) : 0} />)}
        {price && <g><rect x={370} y={150} width={160} height={84} rx={20} fill={th.c.w} /><text x={450} y={208} textAnchor="middle" fontFamily={INTER} fontSize={46} fill="#fff">{price}</text></g>}
        {sp >= 0 && (
          <g>
            <rect x={450 - sp / 2 - 190} y={130} width={180} height={84} rx={20} fill={th.c.up} /><text x={450 - sp / 2 - 100} y={185} textAnchor="middle" fontFamily={INTER} fontSize={36} fill="#fff">BID</text>
            <rect x={450 + sp / 2 + 10} y={130} width={180} height={84} rx={20} fill={th.c.dn} /><text x={450 + sp / 2 + 100} y={185} textAnchor="middle" fontFamily={INTER} fontSize={36} fill="#fff">ASK</text>
            <line x1={450 - sp / 2} x2={450 + sp / 2} y1={172} y2={172} stroke={th.c.x} strokeWidth={6} />
            {sp > 60 && <text x={450} y={250} textAnchor="middle" fontFamily={INTER} fontSize={30} fill={th.c.x}>SPREAD</text>}
          </g>
        )}
      </svg>
      {v.badge && <BadgeAt t={t} a={at(v.badge.at)} th={th} text={v.badge.text} c={v.badge.c} pos="bc" small />}
    </>
  );
};

/* ---- supply & demand ---- */
export type SDSpec = {goods: [Trig, number][]; buyers: [Trig, number][]; price: [Trig, string, 'up' | 'down' | '='][]};
export const SD: React.FC<VP<SDSpec>> = ({t, at, th, v}) => {
  const cur = <T,>(arr: [Trig, T][]) => { let x = arr[0][1]; for (const [tr, m] of arr) if (t >= at(tr) - 0.1) x = m; return x; };
  const g = cur(v.goods), b = cur(v.buyers);
  let pr = v.price[0], pAt = -9; for (const p of v.price) if (t >= at(p[0]) - 0.1) { pr = p; pAt = at(p[0]); }
  const pk = pop(t, pAt);
  const arrow = pr[2] === 'up' ? '▲' : pr[2] === 'down' ? '▼' : '';
  const ac = pr[2] === 'up' ? th.c.up : th.c.dn;
  return (
    <>
      <th.Sim />
      <div style={{position: 'absolute', left: 60, top: 90, width: 340, textAlign: 'center', fontFamily: INTER, fontSize: 38, color: th.c.b}}>SUPPLY</div>
      <div style={{position: 'absolute', right: 60, top: 90, width: 340, textAlign: 'center', fontFamily: INTER, fontSize: 38, color: th.c.a}}>DEMAND</div>
      <svg width={FR.w} height={FR.h} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 9}, (_, j) => <rect key={j} x={90 + (j % 3) * 95} y={560 - Math.floor(j / 3) * 95} width={80} height={80} rx={12} fill={th.c.b}
          opacity={j < g ? 0.9 : 0} transform={`translate(0 ${j < g ? 0 : 20})`} />)}
        {Array.from({length: 9}, (_, j) => <Person key={j} x={560 + (j % 3) * 95} y={660 - Math.floor(j / 3) * 120} s={0.8} c={th.c.a} k={j < b ? 1 : 0} />)}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', transform: `scale(${Math.max(0.001, pk || 1)})`}}>
        <div style={{display: 'inline-block', background: th.c.x, borderRadius: 24, padding: '10px 30px', fontFamily: INTER, fontSize: 64, color: '#fff'}}>{pr[1]} <span style={{color: ac}}>{arrow}</span></div>
      </div>
    </>
  );
};

/* ---- candles merge (OHLC aggregation) ---- */
export type MergeSpec = {n: number; g: number; from: string; to?: string; at?: Trig; seed?: number; ohlc?: boolean};
export const Merge: React.FC<VP<MergeSpec>> = ({t, at, th, v}) => {
  const src = useMemo(() => zigzag(v.n === 12 ? [40, 52, 46, 58, 50, 62] : [40, 52, 47, 58, 64], v.n === 12 ? [3, 2, 3, 2, 2] : 1, v.seed ?? 5, 1.2, 1).candles.slice(0, v.n), [v.n, v.seed]);
  const grp = agg(src, v.g);
  const b = bounds(src, 3);
  const W = 780, H = 460, X = 60, Y = 150;
  const y = (p: number) => H - ((p - b.lo) / (b.hi - b.lo)) * H;
  const m = v.at !== undefined ? ramp(t, at(v.at) - 0.1, at(v.at) + 0.9) : 0;
  const cw = W / src.length, gw = W / grp.length;
  const draw = (c: Candle, x: number, w: number, k: number, key: string) => {
    const cc = c.c >= c.o ? th.c.up : th.c.dn;
    return <g key={key} opacity={k}><line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={cc} strokeWidth={Math.max(4, w * 0.08)} /><rect x={x - w * 0.36} y={y(Math.max(c.o, c.c))} width={w * 0.72} height={Math.max(5, Math.abs(y(c.o) - y(c.c)))} rx={8} fill={cc} /></g>;
  };
  const one = grp.length === 1 ? grp[0] : null;
  const lk = v.ohlc && one ? ramp(t, at(v.at) + 0.7, at(v.at) + 1.2) : 0;
  return (
    <>
      <th.Sim />
      <svg width={W} height={H} style={{position: 'absolute', left: X, top: Y, overflow: 'visible'}}>
        {grp.map((_, gi) => m < 1 && <rect key={`b${gi}`} x={gi * gw + 6} y={-20} width={gw - 12} height={H + 40} rx={16} fill="none" stroke={th.c.x} strokeWidth={3} strokeDasharray="10 8" opacity={(v.at !== undefined ? ramp(t, at(v.at) - 0.8, at(v.at) - 0.3) : 0) * (1 - m)} />)}
        {src.map((c, i) => {
          const gi = Math.floor(i / v.g), tx = lerp(i * cw + cw / 2, gi * gw + gw / 2, m);
          return draw(c, tx, lerp(cw, cw * 0.6, m), 1 - m, `s${i}`);
        })}
        {grp.map((c, gi) => draw(c, gi * gw + gw / 2, Math.min(gw * 0.6, 220), m, `g${gi}`))}
        {one && lk > 0 && (() => {
          const xx = W / 2 + 140;
          const rows: [string, number][] = [['H', one.h], ['O', one.o], ['C', one.c], ['L', one.l]];
          return rows.map(([lab, val]) => <g key={lab} opacity={lk}><line x1={W / 2 + 85} x2={xx - 10} y1={y(val)} y2={y(val)} stroke={th.c.dim} strokeWidth={2} strokeDasharray="6 6" /><text x={xx} y={y(val) + 12} fontFamily={INTER} fontSize={34} fill={th.c.txt}>{lab}</text></g>);
        })()}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: INTER, fontSize: 40, color: th.c.a}}>
        {m < 0.5 ? `${v.n} × ${v.from}` : `${grp.length} × ${v.to}`}
      </div>
    </>
  );
};

/* ---- demo account ---- */
export type AccSpec = {risk?: Trig; pct?: Trig};
export const Account: React.FC<VP<AccSpec>> = ({t, at, th, v}) => {
  const rk = v.risk !== undefined ? pop(t, at(v.risk)) : 0, pk = v.pct !== undefined ? ramp(t, at(v.pct) - 0.1, at(v.pct) + 0.8) : 0;
  return (
    <>
      <th.Sim />
      <div style={{position: 'absolute', left: 90, top: 110, width: 720, height: 300, borderRadius: 34, background: `linear-gradient(135deg, ${th.c.b}, ${th.c.a})`, color: '#fff', boxShadow: '0 20px 50px rgba(0,34,72,.25)'}}>
        <div style={{position: 'absolute', left: 44, top: 36, fontFamily: INTER, fontSize: 32, letterSpacing: 4, opacity: 0.85}}>DEMO ACCOUNT</div>
        <div style={{position: 'absolute', left: 44, top: 110, fontFamily: INTER, fontSize: 120}}>$1,000</div>
      </div>
      <div style={{position: 'absolute', left: 90, top: 470, width: 720, height: 70, borderRadius: 35, background: th.dark ? '#1a2a50' : '#EEF3F7', overflow: 'hidden'}}>
        <div style={{width: `${1 + 99 * (1 - pk)}%`, height: '100%', background: th.c.w, opacity: rk ? 1 : 0, borderRadius: 35}} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 570, width: 720, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: clamp01(rk * 1.5)}}>
        <span style={{transform: `scale(${Math.max(0.001, rk)})`}}><th.Badge text="RISK  $10" color={th.c.w} /></span>
        <span style={{fontFamily: INTER, fontSize: 80, color: th.c.w, opacity: pk}}>= 1%</span>
      </div>
    </>
  );
};

export const VIS: Record<string, React.FC<VP<any>>> = {chart: Chart, split: Split, cards: Cards, big: Big, rr: RR, lev: Leverage, tf: TF, fvg: FVG, ball: Ball, hill: Hill, market: Market, sd: SD, merge: Merge, acc: Account};
