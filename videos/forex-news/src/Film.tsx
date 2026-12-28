import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {WORDS, CHUNKS, bw} from './timeline';
import {
  C, KUFI, SANS, INTER, City, Cam, camAt, projectGround, Path, pathHead, Headline, Glass, CIcon, Pill,
  TopShade, BottomShade, ScreenWalker, Person, ramp, clamp01, rng, S,
} from './kit';

/* scene windows (s) */
const SC = {A: [0, 4.75], B: [4.75, 10.7], C: [10.7, 15.3], D: [15.3, 22.95], E: [22.95, 26.3], F: [26.3, 32.6]} as const;
const XF = 0.4; // dissolve
const vis = (t: number, [a, b]: readonly [number, number]) => {
  const fin = a === 0 ? 1 : clamp01((t - (a - XF / 2)) / XF);
  const fout = b >= 32.6 ? 1 : 1 - clamp01((t - (b - XF / 2)) / XF);
  return Math.min(fin, fout);
};

const P = S / 2; // street offset
const GOLD: Path = {pts: [[-1050, 5 * P], [-P, 5 * P], [-P, P], [0, 0]], color: C.gold, from: 0.3, dur: 3.2};
const CYAN: Path = {pts: [[1050, -3 * P], [P, -3 * P], [P, -P], [0, 0]], color: C.cyan, from: 5.0, dur: 3.0};
const GOLD_F: Path = {pts: [[-1050, -3 * P], [-3 * P, -3 * P], [-3 * P, -P], [-P, -P], [0, 0]], color: C.gold, from: 27.4, dur: 2.6};
const PINK_F: Path = {pts: [[1050, 3 * P], [3 * P, 3 * P], [3 * P, 5 * P]], color: C.pink, from: 26.4, dur: 1.4};

const Beacon: React.FC<{cam: Cam; t: number; at: number; children: React.ReactNode; lift?: number; color?: string}> = ({cam, t, at, children, lift = 330, color = C.gold}) => {
  const p = projectGround(cam, 0, 0, 0);
  const k = ramp(t, at, at + 0.6);
  return (
    <>
      <div style={{position: 'absolute', left: p.x - 2, top: p.y - lift * k, width: 4, height: lift * k,
        background: `linear-gradient(${color}00, ${color})`, boxShadow: `0 0 18px ${color}`}} />
      <div style={{position: 'absolute', left: p.x, top: p.y - lift - 10, transform: `translate(-50%, -100%) scale(${0.85 + 0.15 * k})`, opacity: k}}>
        {children}
      </div>
    </>
  );
};

/* ---------- A: hook ---------- */
const SceneA: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [[0, {cx: 120, cy: 260, rot: -34, tilt: 50, zoom: 0.66}], [4.9, {cx: 0, cy: 40, rot: -18, tilt: 58, zoom: 0.86}]]);
  return (
    <AbsoluteFill>
      <City cam={cam} t={t} paths={[GOLD]} pulse={[{x: 0, y: 0, at: 2.9, color: C.gold}]} />
      <ScreenWalker cam={cam} t={t} t0={0.2} t1={5} from={[-2 * S - P, 3 * P]} to={[-2 * S - P, -P]} />
      <ScreenWalker cam={cam} t={t} t0={0.4} t1={5} from={[3 * P, 5 * P]} to={[P + 40, 5 * P]} />
      <TopShade />
      <Beacon cam={cam} t={t} at={0.9}>
        <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 30px', borderRadius: 26,
          background: 'rgba(12,26,60,.82)', border: `2px solid ${C.gold}AA`, boxShadow: `0 0 40px ${C.gold}44`}}>
          <CIcon name="news" size={60} />
          <span style={{fontFamily: KUFI, fontSize: 40, color: C.white, whiteSpace: 'nowrap'}}>نووچەیێن ئابووری</span>
        </div>
      </Beacon>
      <Headline t={t} at={0.1} l1="دەمێ نووچە دەردکەڤن" l2="چ ل بازاڕی دقەومیت؟" />
    </AbsoluteFill>
  );
};

/* ---------- B: which news ---------- */
const SceneB: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [[4.4, {cx: 0, cy: 40, rot: -18, tilt: 58, zoom: 0.86}], [11, {cx: 160, cy: -120, rot: -4, tilt: 62, zoom: 0.98}]]);
  const card = (at: number, y: number, icon: 'percent' | 'brief', title: string, sub: string, tone: string) => (
    <Glass x={110} y={y} w={860} h={200} t={t} at={at} tone={tone}>
      <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 34, padding: '0 46px', height: '100%'}}>
        <div style={{width: 120, height: 120, borderRadius: 28, display: 'grid', placeItems: 'center', background: `${tone}1A`, border: `1.5px solid ${tone}66`}}>
          <CIcon name={icon} size={76} color={tone} />
        </div>
        <div>
          <div style={{fontFamily: KUFI, fontSize: 50, color: C.white, lineHeight: 1.45}}>{title}</div>
          <div style={{fontFamily: SANS, fontSize: 32, color: C.mute}}>{sub}</div>
        </div>
      </div>
    </Glass>
  );
  return (
    <AbsoluteFill>
      <City cam={cam} t={t} paths={[GOLD, CYAN]} pulse={[{x: 0, y: 0, at: 2.9, color: C.gold}]} />
      <ScreenWalker cam={cam} t={t} t0={4.4} t1={11} from={[-P, 4 * S]} to={[-P, 2 * S]} />
      <ScreenWalker cam={cam} t={t} t0={4.6} t1={11} from={[2 * S, P]} to={[3 * S + 60, P]} />
      <AbsoluteFill style={{background: 'rgba(7,17,42,.28)'}} />
      <TopShade />
      {card(bw('بڕیارا') - 0.15, 560, 'percent', 'بڕیارا ڕێژەیا سوودێ', 'بانکێ ناڤەندی', C.gold)}
      {card(bw('ڕاپۆرتا') - 0.15, 800, 'brief', 'ڕاپۆرتا کاری', 'ئەمریکا', C.cyan)}
      <Headline t={t} at={4.85} l1="کیژان نووچە؟" l2="ڕێژەیا سوودێ و کار" />
    </AbsoluteFill>
  );
};

/* ---------- C: rooftop, waiting ---------- */
const Skyline: React.FC<{t: number}> = ({t}) => {
  const bld = useMemo(() => {
    const R = rng(21);
    const out: {x: number; w: number; h: number; win: {x: number; y: number; o: number}[]}[] = [];
    let x = -60;
    while (x < 1200) {
      const w = 70 + R() * 110, h = 160 + R() * 360;
      const win: {x: number; y: number; o: number}[] = [];
      for (let yy = 18; yy < h - 20; yy += 28)
        for (let xx = 12; xx < w - 16; xx += 22) if (R() < 0.3) win.push({x: xx, y: yy, o: 0.4 + R() * 0.6});
      out.push({x, w, h, win});
      x += w + 6 + R() * 20;
    }
    return out;
  }, []);
  const dx = -(t - 10.7) * 10;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${dx} 0)`}>
        {bld.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${1200 - b.h})`}>
            <rect width={b.w} height={b.h} fill={C.navy} />
            {b.win.map((w, j) => <rect key={j} x={w.x} y={w.y} width={10} height={14} fill={C.amber} opacity={w.o} />)}
          </g>
        ))}
      </g>
    </svg>
  );
};

const SceneC: React.FC<{t: number}> = ({t}) => {
  const ringK = clamp01((t - 10.8) / 4.4);
  const R = 170, cx = 650, cy = 790;
  const circ = 2 * Math.PI * R;
  const hand = ringK * 360 * 1.0;
  const flat = useMemo(() => {
    const r = rng(5);
    return Array.from({length: 40}, (_, i) => [420 + i * 14, 1085 + (r() - 0.5) * 10] as const);
  }, []);
  const lineK = ramp(t, 11.2, 13.0);
  const pts = flat.slice(0, Math.max(2, Math.round(flat.length * lineK))).map((p) => p.join(',')).join(' ');
  return (
    <AbsoluteFill style={{background: `linear-gradient(#040A20 0%, #0A1840 55%, #12244E 100%)`}}>
      {/* stars */}
      {Array.from({length: 40}, (_, i) => {
        const r = rng(100 + i);
        return <div key={i} style={{position: 'absolute', left: r() * 1080, top: 480 + r() * 500, width: 3, height: 3, borderRadius: 3, background: C.white, opacity: 0.2 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))}} />;
      })}
      <div style={{position: 'absolute', left: 90, top: 560, width: 130, height: 130, borderRadius: '50%', background: `radial-gradient(circle at 40% 40%, #FFF6DA, ${C.goldSoft} 60%, #E9C67A)`, boxShadow: `0 0 80px ${C.goldSoft}88`}} />
      <Skyline t={t} />
      {/* rooftop ledge */}
      <div style={{position: 'absolute', left: 0, top: 1196, width: 1080, height: 724, background: '#040919', borderTop: `3px solid ${C.cyan}55`, boxShadow: `0 -6px 30px ${C.cyan}22`}} />
      <div style={{position: 'absolute', left: 170, top: 1196 - 360}}><Person h={360} /></div>
      {/* ring clock */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={cx} cy={cy} r={R} fill="rgba(12,26,60,.75)" stroke={`${C.mute}55`} strokeWidth={14} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round"
          strokeDasharray={`${circ * ringK} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
        {Array.from({length: 12}, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={cx + Math.sin(a) * (R - 30)} y1={cy - Math.cos(a) * (R - 30)} x2={cx + Math.sin(a) * (R - 44)} y2={cy - Math.cos(a) * (R - 44)} stroke={C.mute} strokeWidth={4} />;
        })}
        <line x1={cx} y1={cy} x2={cx + Math.sin((hand * Math.PI) / 180) * (R - 56)} y2={cy - Math.cos((hand * Math.PI) / 180) * (R - 56)} stroke={C.goldSoft} strokeWidth={7} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={10} fill={C.gold} />
        <polyline points={pts} fill="none" stroke={C.cyan} strokeWidth={4} style={{filter: `drop-shadow(0 0 6px ${C.cyan})`}} />
      </svg>
      <div dir="rtl" style={{position: 'absolute', left: cx - 160, top: 1112, width: 320, textAlign: 'center', fontFamily: KUFI, fontSize: 44, color: C.goldSoft,
        opacity: ramp(t, bw('چاڤەڕێ') - 0.1, bw('چاڤەڕێ') + 0.4)}}>چاڤەڕێ...</div>
      <TopShade />
      <Headline t={t} at={10.75} l1="بەری نووچێ" l2="بازار بێدەنگ دبیت" />
    </AbsoluteFill>
  );
};

/* ---------- shared dim background for D/E ---------- */
const DimCity: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const cam: Cam = {cx: 0, cy: 0, rot: -10 + (t - t0) * 2.2, tilt: 34, zoom: 0.78};
  return (
    <>
      <City cam={cam} t={t} paths={[]} />
      <AbsoluteFill style={{background: 'rgba(5,12,32,.74)'}} />
    </>
  );
};

/* ---------- D: numbers out, candles ---------- */
type Cd = {o: number; c: number; h: number; l: number};
const candles = (() => {
  const R = rng(42);
  const out: Cd[] = [];
  let p = 460;
  const push = (drift: number, vol: number) => {
    const o = p, c = p + drift + (R() - 0.5) * vol;
    out.push({o, c, h: Math.min(o, c) - R() * vol * 0.6, l: Math.max(o, c) + R() * vol * 0.6});
    p = c;
  };
  for (let i = 0; i < 12; i++) push((R() - 0.5) * 8, 22); // quiet
  for (let i = 0; i < 6; i++) push((i % 2 ? 1 : -1) * (40 + R() * 40), 90); // news shock
  for (let i = 0; i < 4; i++) push(-56, 30);          // up (svg y decreases)
  for (let i = 0; i < 4; i++) push(82, 36);           // down
  return out;
})();
const revealAt = (i: number) => {
  if (i < 12) return 15.35 + i * 0.05;
  if (i < 18) return bw('بها') + (i - 12) * 0.33;
  if (i < 22) return bw('سەری') - 0.1 + (i - 18) * 0.12;
  return bw('خوارێ') - 0.1 + (i - 22) * 0.12;
};

const SceneD: React.FC<{t: number}> = ({t}) => {
  const X0 = 90, CW = 34, GAP = 0;
  const news = ramp(t, bw('ژمارە') - 0.1, bw('ژمارە') + 0.3);
  const vis_ = candles.map((_, i) => ramp(t, revealAt(i), revealAt(i) + 0.22));
  const shown = vis_.filter((v) => v > 0).length;
  const ma = candles.slice(0, shown).map((c, i, a) => {
    const s = a.slice(Math.max(0, i - 3), i + 1);
    return [X0 + i * CW + CW / 2, s.reduce((q, x) => q + x.c, 0) / s.length] as const;
  });
  const diff = ramp(t, bw('جودا') - 0.05, bw('جودا') + 0.35);
  const up = ramp(t, bw('سەری'), bw('سەری') + 0.3) * (1 - ramp(t, bw('خوارێ') - 0.1, bw('خوارێ') + 0.2));
  const down = ramp(t, bw('خوارێ'), bw('خوارێ') + 0.3);
  return (
    <AbsoluteFill>
      <DimCity t={t} t0={15.3} />
      {/* expectation vs actual */}
      <Glass x={90} y={470} w={900} h={250} t={t} at={bw('پێشبینیێ') - 0.25}>
        <div dir="rtl" style={{padding: '30px 44px', display: 'flex', flexDirection: 'column', gap: 26}}>
          {[
            {label: 'پێشبینی', w: 0.5, col: C.mute},
            {label: 'ئەنجام', w: 0.5 + 0.38 * diff, col: C.gold},
          ].map((r, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26}}>
              <div style={{width: 190, fontFamily: KUFI, fontSize: 40, color: C.white}}>{r.label}</div>
              <div style={{flex: 1, height: 40, borderRadius: 20, background: 'rgba(139,155,196,.15)'}}>
                <div style={{width: `${r.w * 100}%`, height: '100%', borderRadius: 20, background: r.col, boxShadow: i ? `0 0 24px ${C.gold}88` : undefined}} />
              </div>
            </div>
          ))}
        </div>
        <div dir="rtl" style={{position: 'absolute', left: 36, top: -34, opacity: diff, transform: `scale(${0.6 + 0.4 * diff})`,
          fontFamily: KUFI, fontSize: 40, color: C.bg, background: C.pink, borderRadius: 20, padding: '2px 26px', boxShadow: `0 0 30px ${C.pink}`}}>جودا!</div>
      </Glass>
      {/* candles */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(0 600)">
          <line x1={X0 + 12 * CW} x2={X0 + 12 * CW} y1={120} y2={720} stroke={C.gold} strokeWidth={3} strokeDasharray="10 10" opacity={news} />
          {candles.map((c, i) => {
            const k = vis_[i];
            if (k <= 0) return null;
            const col = c.c < c.o ? C.cyan : C.pink;
            const x = X0 + i * CW + GAP;
            const top = Math.min(c.o, c.c), bh = Math.max(6, Math.abs(c.c - c.o));
            return (
              <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 20})`}>
                <line x1={x + CW / 2} x2={x + CW / 2} y1={c.h} y2={c.l} stroke={col} strokeWidth={3} />
                <rect x={x + 5} y={top} width={CW - 10} height={bh} rx={3} fill={col} style={{filter: `drop-shadow(0 0 6px ${col}99)`}} />
              </g>
            );
          })}
          {ma.length > 1 && <polyline points={ma.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.gold} strokeWidth={4} style={{filter: `drop-shadow(0 0 6px ${C.gold})`}} />}
        </g>
      </svg>
      <div dir="rtl" style={{position: 'absolute', left: X0 + 12 * CW + 14, top: 736, opacity: news, fontFamily: KUFI, fontSize: 30, color: C.gold}}>نووچە</div>
      <div style={{position: 'absolute', right: 90, top: 1300}}><Pill text="تەنێ نموونەیە" size={26} /></div>
      {/* direction arrows */}
      <div style={{position: 'absolute', left: 860, top: 760, fontFamily: INTER, fontSize: 110, color: C.cyan, opacity: up, textShadow: `0 0 30px ${C.cyan}`}}>▲</div>
      <div style={{position: 'absolute', left: 860, top: 1130, fontFamily: INTER, fontSize: 110, color: C.pink, opacity: down, textShadow: `0 0 30px ${C.pink}`}}>▼</div>
      <TopShade />
      <Headline t={t} at={15.35} l1="ژمارە دەردکەڤن!" l2="بها ب لەز دلڤن" />
    </AbsoluteFill>
  );
};

/* ---------- E: spread & risk ---------- */
const SceneE: React.FC<{t: number}> = ({t}) => {
  const g = ramp(t, bw('مەزن') - 0.2, bw('مەزن') + 0.6);
  const gap = 30 + 200 * g;
  const cy = 700;
  const jit = (seed: number) => {
    const r = rng(seed);
    return Array.from({length: 30}, (_, i) => [150 + i * 26, (r() - 0.5) * (4 + 14 * g) + Math.sin(t * 9 + i + seed) * 3 * g] as const);
  };
  const ask = jit(3), bid = jit(9);
  const risk = ramp(t, bw('ڕسک') - 0.1, bw('زێدە') + 0.3);
  const ang = -75 + risk * 140;
  const GX = 540, GY = 1230, GR = 200;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [GX + Math.sin((a * Math.PI) / 180) * GR, GY - Math.cos((a * Math.PI) / 180) * GR];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${GR} ${GR} 0 0 1 ${x1} ${y1}`;
  };
  return (
    <AbsoluteFill>
      <DimCity t={t} t0={15.3} />
      <Glass x={90} y={470} w={900} h={470} t={t} at={22.9} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: ramp(t, 22.9, 23.4)}}>
        <polyline points={ask.map(([x, y]) => `${x},${cy - gap / 2 + y}`).join(' ')} fill="none" stroke={C.pink} strokeWidth={6} style={{filter: `drop-shadow(0 0 8px ${C.pink})`}} />
        <polyline points={bid.map(([x, y]) => `${x},${cy + gap / 2 + y}`).join(' ')} fill="none" stroke={C.cyan} strokeWidth={6} style={{filter: `drop-shadow(0 0 8px ${C.cyan})`}} />
        <text x={150} y={cy - gap / 2 - 26} fontFamily={INTER} fontSize={34} fill={C.pink}>ASK</text>
        <text x={150} y={cy + gap / 2 + 56} fontFamily={INTER} fontSize={34} fill={C.cyan}>BID</text>
        <g opacity={g}>
          <path d={`M 880 ${cy - gap / 2 + 8} h 26 V ${cy + gap / 2 - 8} h -26`} fill="none" stroke={C.gold} strokeWidth={5} />
        </g>
        {/* gauge */}
        <g opacity={ramp(t, bw('ڕسک') - 0.4, bw('ڕسک'))}>
          <path d={arc(-75, -28)} stroke={C.cyan} strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d={arc(-20, 20)} stroke={C.gold} strokeWidth={30} fill="none" />
          <path d={arc(28, 75)} stroke={C.pink} strokeWidth={30} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 ${6 + risk * 20}px ${C.pink})`}} />
          <line x1={GX} y1={GY} x2={GX + Math.sin((ang * Math.PI) / 180) * (GR - 40)} y2={GY - Math.cos((ang * Math.PI) / 180) * (GR - 40)} stroke={C.white} strokeWidth={9} strokeLinecap="round" />
          <circle cx={GX} cy={GY} r={16} fill={C.white} />
        </g>
      </svg>
      <div dir="rtl" style={{position: 'absolute', left: 660, top: cy - 36, width: 200, textAlign: 'center', fontFamily: KUFI, fontSize: 44, color: C.gold, opacity: g}}>سپرێد</div>
      <div dir="rtl" style={{position: 'absolute', left: GX - 150, top: GY + 30, width: 300, textAlign: 'center', fontFamily: KUFI, fontSize: 50, color: risk > 0.5 ? C.pink : C.white,
        opacity: ramp(t, bw('ڕسک') - 0.3, bw('ڕسک') + 0.1)}}>ڕسک</div>
      <TopShade />
      <Headline t={t} at={22.95} l1="سپرێد مەزن دبیت" l2="ڕسک زێدە دبیت" warn />
    </AbsoluteFill>
  );
};

/* ---------- F: plan & stop loss ---------- */
const SceneF: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t, [[25.9, {cx: -260, cy: 260, rot: -36, tilt: 54, zoom: 0.72}], [32.6, {cx: 0, cy: 30, rot: -14, tilt: 60, zoom: 0.96}]]);
  const row = (at: number, text: string) => (
    <div dir="rtl" style={{display: 'flex', alignItems: 'center', gap: 22, opacity: ramp(t, at, at + 0.35), transform: `translateX(${(1 - ramp(t, at, at + 0.35)) * -30}px)`}}>
      <CIcon name="check" size={58} />
      <span style={{fontFamily: KUFI, fontSize: 48, color: C.white}}>{text}</span>
    </div>
  );
  const head = pathHead(PINK_F, t);
  const hp = projectGround(cam, head[0], head[1], 4);
  return (
    <AbsoluteFill>
      <City cam={cam} t={t} paths={[PINK_F, GOLD_F]} pulse={[{x: 0, y: 0, at: 29.9, color: C.gold}]} />
      <ScreenWalker cam={cam} t={t} t0={26} t1={32.6} from={[-3 * P, P + 30]} to={[-3 * P, -2 * S]} />
      <ScreenWalker cam={cam} t={t} t0={26.2} t1={32.6} from={[2 * S, -P]} to={[S, -P]} />
      {t > PINK_F.from + PINK_F.dur && (
        <div style={{position: 'absolute', left: hp.x - 30, top: hp.y - 40, fontFamily: INTER, fontSize: 64, color: C.pink, textShadow: `0 0 20px ${C.pink}`, opacity: ramp(t, 27.8, 28.2)}}>✕</div>
      )}
      <TopShade />
      <Glass x={170} y={455} w={740} h={330} t={t} at={26.5}>
        <div dir="rtl" style={{padding: '26px 50px', display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{fontFamily: SANS, fontSize: 34, color: C.mute}}>بەری بازرگانیێ:</div>
          {row(bw('پلان') - 0.1, 'پلان')}
          {row(bw('ستۆپ') - 0.1, 'ستۆپ لۆس')}
        </div>
      </Glass>
      <Beacon cam={cam} t={t} at={29.9} lift={50}>
        <CIcon name="shield" size={120} />
      </Beacon>
      <Headline t={t} at={26.35} l1="بێ پلان و ستۆپ لۆس" l2="بازرگانیێ نەکە" warn />
    </AbsoluteFill>
  );
};

/* ---------- captions ---------- */
const Captions: React.FC<{t: number}> = ({t}) => {
  const idx = CHUNKS.findIndex(([a, b], i) => {
    const s = WORDS[a].start - 0.15;
    const next = CHUNKS[i + 1] ? WORDS[CHUNKS[i + 1][0]].start - 0.15 : WORDS[b].end + 1.2;
    return t >= s && t < Math.min(next, WORDS[b].end + 0.9);
  });
  if (idx < 0) return null;
  const [a, b] = CHUNKS[idx];
  const k = ramp(t, WORDS[a].start - 0.15, WORDS[a].start + 0.1);
  return (
    <div dir="rtl" style={{position: 'absolute', left: 50, top: 1400, width: 980, textAlign: 'center', fontFamily: SANS, fontSize: 46, lineHeight: 1.75,
      opacity: k, transform: `translateY(${(1 - k) * 14}px)`, textShadow: `0 2px 18px ${C.bg}, 0 0 6px ${C.bg}`}}>
      {WORDS.slice(a, b + 1).map((w, i) => {
        const on = t >= w.start - 0.03 && t < (WORDS[a + i + 1]?.start ?? w.end + 0.5);
        return <span key={i} style={{color: on ? C.gold : 'rgba(238,243,255,.86)'}}>{w.text}{i < b - a ? ' ' : ''}</span>;
      })}
    </div>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const scenes: [readonly [number, number], React.FC<{t: number}>][] = [
    [SC.A, SceneA], [SC.B, SceneB], [SC.C, SceneC], [SC.D, SceneD], [SC.E, SceneE], [SC.F, SceneF],
  ];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {scenes.map(([w, Comp], i) => {
        const o = vis(t, w);
        if (o <= 0) return null;
        return <AbsoluteFill key={i} style={{opacity: o}}><Comp t={t} /></AbsoluteFill>;
      })}
      <BottomShade />
      <Captions t={t} />
      <Audio src={staticFile('vo.mp3')} />
      <Audio src={staticFile('bed.wav')} volume={0.4} />
    </AbsoluteFill>
  );
};
