import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import ep from '../../data/iv01.json';
import {Ep, ramp, wt, clamp01, lerp} from '../shared/ep';
import {Captions} from '../shared/Captions';
import {Sfx, Cue} from '../shared/Sfx';

export const IV = {bg: '#F4F8FB', teal: '#018191', tealSoft: '#D6EEF1', navy: '#002248', ink: '#0F2A47', mute: '#6B7E96', coral: '#E4572E', amber: '#F2A900', white: '#FFFFFF'};
const KUFI = 'Kufi, sans-serif', SANS = 'NSans, sans-serif', INTER = 'InterX, sans-serif';
const E = ep as Ep;
const L = (i: number) => E.lines[i];
const T = (i: number, w: string, n = 0) => wt(E, i, w, n);
const win = (t: number, a: number, b: number, x = 0.2) => Math.min(clamp01((t - a + x / 2) / x), 1 - clamp01((t - b + x / 2) / x));
export const pop = (t: number, at: number) => { const k = clamp01((t - at) / 0.45); if (k <= 0) return 0; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

/* ---------- kit ---------- */
export const Bg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: IV.bg, overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: `radial-gradient(${IV.teal}22 2px, transparent 2px)`, backgroundSize: '44px 44px', backgroundPosition: `${(t * 6) % 44}px 0`}} />
    {[[-120, 300, 420, IV.teal], [780, 1500, 380, IV.navy], [820, 180, 220, IV.amber]].map(([x, y, r, c], i) => (
      <div key={i} style={{position: 'absolute', left: (x as number) + Math.sin(t * 0.4 + i) * 20, top: (y as number) + Math.cos(t * 0.3 + i) * 20, width: r as number, height: r as number, borderRadius: '50%', background: c as string, opacity: 0.07}} />
    ))}
  </AbsoluteFill>
);
export const Head: React.FC<{t: number; at: number; l1?: string; l2: string; c2?: string}> = ({t, at, l1, l2, c2 = IV.teal}) => {
  const lat = (s: string) => /^[A-Za-z0-9\s·]+$/.test(s);
  const a = ramp(t, at - 0.3, at + 0.05), b = ramp(t, at - 0.25, at + 0.12);
  const st = (s: string, size: number, color: string, k: number): React.CSSProperties => ({fontFamily: lat(s) ? INTER : KUFI, fontSize: lat(s) ? Math.min(size * 0.92, 1500 / (s.length * 0.62)) : Math.min(size, 1650 / s.length), color, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, lineHeight: 1.45, whiteSpace: 'nowrap'});
  return (
    <div dir="rtl" style={{position: 'absolute', top: 190, left: 30, width: 1020, textAlign: 'center'}}>
      {l1 && <div style={st(l1, 54, IV.ink, a)}>{l1}</div>}
      <div style={st(l2, 80, c2, b)}>{l2}</div>
    </div>
  );
};
export const Card: React.FC<{x: number; y: number; w: number; h: number; k: number; children?: React.ReactNode; border?: string}> = ({x, y, w, h, k, children, border = IV.tealSoft}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, background: IV.white, border: `3px solid ${border}`, boxShadow: '0 24px 60px rgba(0,34,72,.12)',
    opacity: clamp01(k * 1.5), transform: `scale(${Math.max(0.001, k)})`, overflow: 'hidden'}}>{children}</div>
);
export const Pill: React.FC<{text: string; color: string; size?: number}> = ({text, color, size = 46}) => (
  <span style={{display: 'inline-block', fontFamily: INTER, fontSize: size, color: IV.white, background: color, borderRadius: 999, padding: '10px 34px', boxShadow: `0 12px 30px ${color}55`}}>{text}</span>
);
export const Sim: React.FC = () => <div style={{position: 'absolute', right: 30, top: 24, fontFamily: INTER, fontSize: 22, letterSpacing: 3, color: IV.mute, background: '#EEF3F7', borderRadius: 14, padding: '4px 14px'}}>SIMULATION</div>;
export const Logo: React.FC<{w: number}> = ({w}) => <Img src={staticFile('brand/invesstep.png')} style={{width: w, display: 'block'}} />;

export const Walker: React.FC<{x: number; y: number; s?: number; phase: number}> = ({x, y, s = 1, phase}) => {
  const sw = Math.sin(phase * Math.PI * 2) * 22;
  return (
    <svg width={90 * s} height={170 * s} viewBox="0 0 90 170" style={{position: 'absolute', left: x - 45 * s, top: y - 170 * s, overflow: 'visible'}}>
      <circle cx="45" cy="22" r="18" fill={IV.navy} />
      <rect x="28" y="44" width="34" height="62" rx="16" fill={IV.teal} />
      <g transform={`rotate(${sw} 45 104)`}><rect x="34" y="100" width="11" height="62" rx="5" fill={IV.navy} /></g>
      <g transform={`rotate(${-sw} 45 104)`}><rect x="46" y="100" width="11" height="62" rx="5" fill={IV.navy} /></g>
      <g transform={`rotate(${-sw} 45 50)`}><rect x="16" y="48" width="10" height="48" rx="5" fill={IV.teal} /></g>
    </svg>
  );
};

/* stairs geometry shared by the stairs + morph scenes */
const SX = 140, SY = 1270, SW = 160, SR = 110, N = 5;
const stairPts = (down = false) => {
  const p: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const y = down ? SY - (N - i) * SR : SY - (i + 1) * SR;
    p.push([SX + i * SW, y], [SX + (i + 1) * SW, y]);
  }
  return p;
};
const zigUp: [number, number][] = [[140, 1180], [300, 1020], [380, 1090], [540, 900], [620, 980], [780, 780], [860, 860], [1000, 640], [1000, 640], [1000, 640]];
const zigDown: [number, number][] = [[140, 640], [300, 820], [380, 760], [540, 950], [620, 880], [780, 1080], [860, 1010], [1000, 1220], [1000, 1220], [1000, 1220]];

/* ---------- scenes ---------- */
const Intro: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{transform: `scale(${pop(t, 0.2)})`}}><Logo w={760} /></div>
    <div style={{marginTop: 70, fontFamily: INTER, fontSize: 76, color: IV.navy, letterSpacing: 3, opacity: ramp(t, 1.2, 1.7), transform: `translateY(${(1 - ramp(t, 1.2, 1.7)) * 30}px)`}}>MARKET STRUCTURE</div>
    <div style={{marginTop: 22, opacity: ramp(t, 1.6, 2.1)}}><Pill text="MASTERCLASS · EP 01" color={IV.teal} size={34} /></div>
  </AbsoluteFill>
);

const Today: React.FC<{t: number}> = ({t}) => {
  const k = pop(t, -0.3), ms = pop(t, T(0, 'Market') - 0.1);
  return (
    <>
      <Head t={t} at={-0.4} l1="ئەڤرۆ" l2="ب شێوازەکێ زۆر ئاسان" />
      <Card x={140} y={560} w={800} h={700} k={k}>
        <svg width={800} height={460} viewBox="0 0 800 460">
          {[0, 1, 2, 3].map((i) => <rect key={i} x={170 + i * 120} y={360 - i * 80} width={110} height={80 + i * 80} rx={14} fill={i % 2 ? IV.navy : IV.teal} opacity={ramp(t, -0.5 + i * 0.12, -0.2 + i * 0.12)} />)}
          <path d="M 150 330 L 290 250 L 410 280 L 650 90" fill="none" stroke={IV.amber} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${720 * ramp(t, 0.15, 1.5)} 900`} />
          <circle cx={650} cy={90} r={20} fill={IV.amber} opacity={ramp(t, 1.35, 1.65)} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', transform: `scale(${ms})`}}><Pill text="Market Structure" color={IV.navy} size={56} /></div>
      </Card>
    </>
  );
};

const Stairs: React.FC<{t: number}> = ({t}) => {
  const pts = stairPts();
  const s1 = L(1).start, s2 = L(2).start;
  const draw = ramp(t, L(1).start - 0.2, L(1).start + 0.8);
  const prog = clamp01((t - s1 + 0.2) / (L(2).end - s1 + 0.6)) * (N - 0.01);
  const i = Math.floor(prog), f = prog - i;
  const hop = Math.sin(f * Math.PI) * 50;
  const px = SX + i * SW + SW * (0.25 + 0.5 * f), py = SY - (i + 1) * SR - hop + (f > 0.5 ? -SR * (f - 0.5) * 2 * 0 : 0);
  const path = `M ${SX} ${SY} ` + pts.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L ${SX + N * SW} ${SY} Z`;
  return (
    <>
      <Head t={t} at={L(1).start - 0.1} l1="خەیال بکە" l2="تو ب پلەکان بەرەڤ ژۆر دچی" />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={path} fill={IV.tealSoft} opacity={draw} />
        <polyline points={`${SX},${SY} ` + pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={IV.teal} strokeWidth={10} strokeLinejoin="round" strokeDasharray={`${2000 * draw} 2000`} />
        {Array.from({length: N}, (_, j) => {
          const k = ramp(t, s2 + j * 0.35, s2 + j * 0.35 + 0.3);
          return (
            <g key={j} opacity={k} transform={`translate(${SX + j * SW + SW / 2} ${SY - (j + 1) * SR + 60}) scale(${0.5 + 0.5 * k})`}>
              <circle r={30} fill={IV.white} stroke={IV.teal} strokeWidth={4} />
              <text y={12} textAnchor="middle" fontFamily={INTER} fontSize={34} fill={IV.navy}>{j + 1}</text>
            </g>
          );
        })}
        {Array.from({length: N - 1}, (_, j) => {
          const k = ramp(t, s2 + 0.2 + j * 0.35, s2 + 0.5 + j * 0.35);
          return <text key={j} x={SX + (j + 1) * SW + 4} y={SY - (j + 1) * SR - 30} fontFamily={INTER} fontSize={48} fill={IV.amber} opacity={k}>▲</text>;
        })}
      </svg>
      <Walker x={px} y={py} s={0.95} phase={prog * 2} />
    </>
  );
};

const Morph: React.FC<{t: number}> = ({t}) => {
  const s = L(3).start;
  const k = ramp(t, s - 0.1, s + 1.8);
  const sp = stairPts();
  const pts = sp.map(([x, y], i) => [lerp(x, zigUp[i][0], k), lerp(y, zigUp[i][1], k)]);
  return (
    <>
      <Head t={t} at={L(3).start - 0.1} l1="نرخ ژی" l2="ب هەمان شێوازی دجووڵیت" />
      <Card x={90} y={540} w={900} h={790} k={ramp(t, L(3).start - 0.25, L(3).start + 0.15)} border="#E5EDF3"><Sim /></Card>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={k < 0.5 ? IV.teal : IV.navy} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        {pts.slice(0, 8).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={12 * k} fill={i % 2 ? IV.teal : IV.coral} />)}
      </svg>
    </>
  );
};

const Trend: React.FC<{t: number; up: boolean}> = ({t, up}) => {
  const li = up ? 4 : 5;
  const s = L(li).start;
  const zig = (up ? zigUp : zigDown).slice(0, 8);
  const draw = up ? 1 : 0.25 + 0.75 * ramp(t, s - 0.2, s + 1.4);
  const segLen = zig.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - zig[i][0], p[1] - zig[i][1]), 0);
  const word = up ? 'Uptrend' : 'Downtrend';
  const bk = pop(t, T(li, word) - 0.1);
  const tPeak = up ? T(4, 'لووتکەیێن') : T(5, 'پلە'), tTrough = up ? T(4, 'نزمگەهێن') : T(5, 'خوار');
  const col = up ? IV.teal : IV.coral;
  return (
    <>
      <Head t={t} at={s - 0.05} l1={up ? 'HH · HL' : 'LH · LL'} l2={word} c2={col} />
      <Card x={90} y={540} w={900} h={790} k={1} border="#E5EDF3"><Sim /></Card>
      {!up && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35 * ramp(t, s - 0.3, s + 0.3)}}>
          <polyline points={stairPts(true).map((p) => p.join(',')).join(' ')} fill="none" stroke={IV.coral} strokeWidth={8} />
        </svg>
      )}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <polyline points={zig.map((p) => p.join(',')).join(' ')} fill="none" stroke={IV.navy} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${segLen * draw} ${segLen + 10}`} />
        {zig.map(([x, y], i) => {
          if (i < 2) return null;
          const peak = up ? i % 2 === 1 : i % 2 === 0;
          const at = (peak ? tPeak : tTrough) + Math.floor((i - 2) / 2) * 0.25;
          const k = pop(t, at);
          if (k <= 0) return null;
          const txt = up ? (peak ? 'HH' : 'HL') : (peak ? 'LH' : 'LL');
          const c = peak ? IV.teal : IV.amber;
          return (
            <g key={i} transform={`translate(${x} ${y + (peak ? -64 : 64)}) scale(${k})`}>
              <rect x={-52} y={-30} width={104} height={60} rx={30} fill={c} />
              <text y={14} textAnchor="middle" fontFamily={INTER} fontSize={36} fill={IV.white}>{txt}</text>
              <circle cy={peak ? 64 : -64} r={13} fill={c} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: up ? 1180 : 600, textAlign: 'center', transform: `scale(${bk})`}}><Pill text={up ? 'Uptrend ↗' : 'Downtrend ↘'} color={col} size={52} /></div>
    </>
  );
};

const Side: React.FC<{t: number}> = ({t}) => {
  const s = L(6).start;
  const lv = ramp(t, s - 0.3, s + 0.3);
  const top = 760, bot = 1160;
  const prog = 0.15 + 0.85 * clamp01((t - s) / 4.8);
  const N2 = 7, pts: [number, number][] = [];
  for (let i = 0; i <= N2; i++) pts.push([150 + i * 110, i % 2 ? top + 18 : bot - 18]);
  const total = N2 * Math.hypot(110, bot - top - 36);
  const head = prog * N2, hi = Math.min(N2 - 1, Math.floor(head)), hf = head - hi;
  const bx = lerp(pts[hi][0], pts[hi + 1][0], hf), by = lerp(pts[hi][1], pts[hi + 1][1], hf);
  const bk = pop(t, T(6, 'Sideways') - 0.1);
  return (
    <>
      <Head t={t} at={s - 0.05} l1="د ناڤبەرا دوو ئاستاندا" l2="Sideways Market" c2={IV.amber} />
      <Card x={90} y={540} w={900} h={790} k={1} border="#E5EDF3"><Sim /></Card>
      <div style={{position: 'absolute', left: 130, top: top - 18, width: 820 * lv, height: 18, borderRadius: 9, background: IV.navy}} />
      <div style={{position: 'absolute', left: 130, top: bot, width: 820 * lv, height: 18, borderRadius: 9, background: IV.teal}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={IV.amber} strokeWidth={8} strokeLinejoin="round" strokeDasharray={`${total * prog} ${total + 10}`} />
        <circle cx={bx} cy={by} r={26} fill={IV.coral} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', transform: `scale(${bk})`}}><Pill text="Sideways ↔" color={IV.amber} size={52} /></div>
    </>
  );
};

const Three: React.FC<{t: number}> = ({t}) => {
  const items: [string, string, string, number][] = [['↗', 'Uptrend', IV.teal, T(7, 'بلندبوون')], ['↘', 'Downtrend', IV.coral, T(7, 'نزمبوون')], ['↔', 'Sideways', IV.amber, T(7, 'جووڵە')]];
  return (
    <>
      <Head t={t} at={L(7).start - 0.1} l2="بلندبوون، نزمبوون و جووڵە" c2={IV.navy} />
      {items.map(([ic, name, col, at], i) => (
        <Card key={i} x={150} y={520 + i * 260} w={780} h={220} k={pop(t, at - 0.1)} border={col}>
          <div style={{position: 'absolute', left: 40, top: 30, width: 160, height: 160, borderRadius: 80, background: col, color: IV.white, fontFamily: INTER, fontSize: 100, display: 'grid', placeItems: 'center'}}>{ic}</div>
          <div style={{position: 'absolute', left: 250, top: 66, fontFamily: INTER, fontSize: 64, color: IV.navy}}>{name}</div>
        </Card>
      ))}
    </>
  );
};

const Summary: React.FC<{t: number}> = ({t}) => {
  const s = L(8).start;
  const k = pop(t, T(8, 'Market') - 0.15);
  return (
    <>
      <Head t={t} at={s - 0.1} l1="ئەڤە بنەمایێ" l2="Market Structure" c2={IV.teal} />
      <Card x={140} y={600} w={800} h={560} k={k} border={IV.teal}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 40, marginTop: 90}}>
          {[['↗', IV.teal], ['↘', IV.coral], ['↔', IV.amber]].map(([ic, c], i) => (
            <div key={i} style={{width: 170, height: 170, borderRadius: 85, background: c, color: IV.white, fontFamily: INTER, fontSize: 96, display: 'grid', placeItems: 'center', transform: `scale(${pop(t, T(8, 'Market') + 0.1 + i * 0.15)})`}}>{ic}</div>
          ))}
        </div>
        <div style={{textAlign: 'center', marginTop: 70, fontFamily: INTER, fontSize: 62, color: IV.navy}}>MARKET STRUCTURE ✓</div>
      </Card>
    </>
  );
};

const Outro: React.FC<{t: number; t0: number}> = ({t, t0}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{transform: `scale(${pop(t, t0)})`}}><Logo w={720} /></div>
    <div style={{marginTop: 60, fontFamily: INTER, fontSize: 54, color: IV.navy, opacity: ramp(t, t0 + 0.5, t0 + 1)}}>MARKET STRUCTURE · EP 01</div>
    <div style={{marginTop: 70, fontFamily: INTER, fontSize: 24, color: IV.mute, letterSpacing: 3, opacity: ramp(t, t0 + 0.9, t0 + 1.4)}}>EDUCATIONAL SIMULATION · NOT FINANCIAL ADVICE</div>
  </AbsoluteFill>
);

export const IV01: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const outroAt = L(8).end + 0.35;
  const b = (i: number) => L(i).start - 0.2;
  const scenes: [number, number, React.ReactNode][] = [
    [0, b(1), <Today t={t} />],
    [b(1), b(3), <Stairs t={t} />],
    [b(3), b(4), <Morph t={t} />],
    [b(4), b(5), <Trend t={t} up />],
    [b(5), b(6), <Trend t={t} up={false} />],
    [b(6), b(7), <Side t={t} />],
    [b(7), b(8), <Three t={t} />],
    [b(8), outroAt, <Summary t={t} />],
    [outroAt, E.duration + 1, <Outro t={t} t0={outroAt} />],
  ];
  const cues: Cue[] = [
    [0.02, 'sfx_pop.wav', 0.55],
    ...scenes.slice(1).map(([a]) => [a - 0.2, 'sfx_whoosh.wav', 0.25] as Cue),
    ...[0, 1, 2, 3, 4].map((j) => [L(2).start + j * 0.35, 'sfx_tick.wav', 0.5] as Cue),
    [T(4, 'Uptrend'), 'sfx_chime.wav', 0.35], [T(5, 'Downtrend'), 'sfx_pop_lo.wav', 0.5], [T(6, 'Sideways'), 'sfx_chime.wav', 0.3],
    [T(7, 'بلندبوون'), 'sfx_pop.wav', 0.4], [T(7, 'نزمبوون'), 'sfx_pop_lo.wav', 0.4], [T(7, 'جووڵە'), 'sfx_pop.wav', 0.4],
    [T(8, 'Market'), 'sfx_chime.wav', 0.45], [outroAt, 'sfx_pop.wav', 0.5],
  ];
  return (
    <AbsoluteFill>
      <Bg t={t} />
      {scenes.map(([a, b, node], i) => {
        const o = i === 0 ? 1 - clamp01((t - b + 0.1) / 0.2) : win(t, a, b);
        if (o <= 0) return null;
        return <AbsoluteFill key={i} style={{opacity: o}}>{node}</AbsoluteFill>;
      })}
      <div style={{position: 'absolute', left: 54, top: 70, opacity: win(t, -1, outroAt)}}><Logo w={260} /></div>
      <Captions ep={E} t={t} top={1450} font={SANS} size={44} base={IV.ink} active={IV.teal} box="rgba(255,255,255,.92)" />
      <Audio src={staticFile('iv01_vo.wav')} />
      <Audio src={staticFile('bed_iv.wav')} volume={0.22} />
      <Sfx cues={cues} fps={fps} />
    </AbsoluteFill>
  );
};
