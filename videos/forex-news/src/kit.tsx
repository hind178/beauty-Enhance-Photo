import React, {useMemo} from 'react';
import {interpolate, Easing, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  bg: '#07112A', navy: '#0C1A3C', navy2: '#12244E',
  gold: '#F2B544', goldSoft: '#FFD98A', amber: '#FFC45C',
  cyan: '#38D9F2', pink: '#E8638A', white: '#EEF3FF', mute: '#8B9BC4',
};
export const KUFI = 'Kufi, sans-serif';
export const SANS = 'NSans, sans-serif';
export const INTER = 'InterX, sans-serif';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (t: number, a: number, b: number) => ease(clamp01((t - a) / (b - a)));

/** seconds since composition start (uses absolute frame passed from parent) */
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

/* ---------------- camera ---------------- */
export type Cam = {cx: number; cy: number; rot: number; tilt: number; zoom: number};
export const PERSP = 2000;
export const ORIGIN = {x: 540, y: 1020};

export const camAt = (t: number, keys: [number, Cam][]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t <= t1) {
      const k = Easing.inOut(Easing.cubic)(clamp01((t - t0) / (t1 - t0)));
      const m = (p: number, q: number) => p + (q - p) * k;
      return {cx: m(a.cx, b.cx), cy: m(a.cy, b.cy), rot: m(a.rot, b.rot), tilt: m(a.tilt, b.tilt), zoom: m(a.zoom, b.zoom)};
    }
  }
  return keys[keys.length - 1][1];
};

/** Project a world point to screen coordinates (matches the CSS transform of <City>). */
export const projectGround = (cam: Cam, x: number, y: number, z = 0) => {
  const r = (cam.rot * Math.PI) / 180, tl = (cam.tilt * Math.PI) / 180;
  const vx = x - cam.cx, vy = y - cam.cy, vz = z;
  const x1 = vx * Math.cos(r) - vy * Math.sin(r);
  const y1 = vx * Math.sin(r) + vy * Math.cos(r);
  const y2 = y1 * Math.cos(tl) - vz * Math.sin(tl);
  const z2 = y1 * Math.sin(tl) + vz * Math.cos(tl);
  const X = x1 * cam.zoom, Y = y2 * cam.zoom, Z = z2 * cam.zoom;
  const s = PERSP / (PERSP - Z);
  return {x: ORIGIN.x + X * s, y: ORIGIN.y + Y * s, s};
};

/* ---------------- facade textures ---------------- */
const facade = (seed: number, sideways: boolean) => {
  const R = rng(seed);
  const W = 120, H = 160, cols = 4, rows = 5;
  let rects = '';
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const lit = R() < 0.36;
      const col = lit ? (R() < 0.7 ? C.amber : C.goldSoft) : '#1A2B5C';
      const op = lit ? 0.55 + R() * 0.45 : 0.9;
      const x = 8 + i * 28, y = 10 + j * 30;
      rects += sideways
        ? `<rect x='${y}' y='${x}' width='18' height='14' fill='${col}' opacity='${op.toFixed(2)}'/>`
        : `<rect x='${x}' y='${y}' width='14' height='18' fill='${col}' opacity='${op.toFixed(2)}'/>`;
    }
  const w = sideways ? H : W, h = sideways ? W : H;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='${w}' height='${h}' fill='${C.navy}'/>${rects}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

type B = {x: number; y: number; w: number; d: number; h: number; tex: number};
export const S = 210; // block pitch
const buildCity = (): B[] => {
  const R = rng(7);
  const out: B[] = [];
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      if ((i === 0 && j === 0) || R() < 0.08) continue;
      const w = 90 + R() * 60, d = 90 + R() * 60;
      const dist = Math.hypot(i, j);
      const h = 70 + R() * 220 + Math.max(0, 4 - dist) * 45;
      out.push({x: i * S + (S - w) / 2 - S / 2, y: j * S + (S - d) / 2 - S / 2, w, d, h, tex: Math.floor(R() * 4)});
    }
  return out;
};

export type Path = {pts: [number, number][]; color: string; from: number; dur: number; width?: number};

/** Night city in CSS 3D. Only south + east faces and roofs are drawn. */
export const City: React.FC<{cam: Cam; t: number; paths?: Path[]; pulse?: {x: number; y: number; at: number; color: string}[]}> = ({cam, t, paths = [], pulse = []}) => {
  const city = useMemo(buildCity, []);
  const tex = useMemo(() => [0, 1, 2, 3].map((k) => ({s: facade(11 + k * 13, false), e: facade(11 + k * 13, true)})), []);
  return (
    <div style={{position: 'absolute', inset: 0, perspective: PERSP, perspectiveOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute', left: ORIGIN.x, top: ORIGIN.y, width: 0, height: 0, transformStyle: 'preserve-3d',
          transform: `scale3d(${cam.zoom},${cam.zoom},${cam.zoom}) rotateX(${cam.tilt}deg) rotateZ(${cam.rot}deg) translate(${-cam.cx}px, ${-cam.cy}px)`,
        }}
      >
        {/* ground */}
        <div
          style={{
            position: 'absolute', left: -1400, top: -1400, width: 2800, height: 2800,
            background: `radial-gradient(circle at 50% 50%, #0E1F48 0%, ${C.bg} 70%)`,
            backgroundColor: C.bg,
          }}
        >
          <div style={{position: 'absolute', inset: 0, opacity: 0.55,
            backgroundImage: `repeating-linear-gradient(0deg, transparent 0 ${S - 3}px, #1B3170 ${S - 3}px ${S}px), repeating-linear-gradient(90deg, transparent 0 ${S - 3}px, #1B3170 ${S - 3}px ${S}px)`,
            backgroundPosition: `${1400 - S / 2 + 1}px ${1400 - S / 2 + 1}px`}} />
        </div>
        {/* glowing paths */}
        {paths.map((p, pi) => <GroundPath key={pi} p={p} t={t} />)}
        {pulse.map((p, i) => <Radar key={i} {...p} t={t} />)}
        {city.map((b, i) => (
          <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.d, transformStyle: 'preserve-3d'}}>
            <div style={{position: 'absolute', left: 0, top: b.d, width: b.w, height: b.h, transformOrigin: 'top center', transform: 'rotateX(90deg)', backgroundImage: tex[b.tex].s, backgroundSize: '120px 160px'}} />
            <div style={{position: 'absolute', left: b.w, top: 0, width: b.h, height: b.d, transformOrigin: 'left center', transform: 'rotateY(-90deg)', backgroundImage: `linear-gradient(rgba(3,8,25,.45), rgba(3,8,25,.45)), ${tex[b.tex].e}`, backgroundSize: 'auto, 160px 120px'}} />
            <div style={{position: 'absolute', inset: 0, transform: `translateZ(${b.h}px)`, background: C.navy2, boxShadow: `inset 0 0 0 2px #1E3A7A`}} />
          </div>
        ))}
      </div>
    </div>
  );
};

const GroundPath: React.FC<{p: Path; t: number}> = ({p, t}) => {
  const segs = p.pts.slice(1).map((b, i) => [p.pts[i], b] as const);
  const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const total = lens.reduce((s, l) => s + l, 0);
  let done = clamp01((t - p.from) / p.dur) * total;
  const w = p.width ?? 10;
  return (
    <>
      {segs.map(([a, b], i) => {
        const L = lens[i];
        const k = clamp01(done / L);
        done -= L;
        if (k <= 0) return null;
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        return (
          <div key={i} style={{position: 'absolute', left: a[0], top: a[1] - w / 2, width: L * k, height: w, borderRadius: w,
            transformOrigin: `0 ${w / 2}px`, transform: `rotate(${ang}rad) translateZ(3px)`,
            background: p.color, boxShadow: `0 0 18px 6px ${p.color}AA, 0 0 50px 14px ${p.color}55`}} />
        );
      })}
    </>
  );
};

export const pathHead = (p: Path, t: number): [number, number] => {
  const segs = p.pts.slice(1).map((b, i) => [p.pts[i], b] as const);
  const lens = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  let d = clamp01((t - p.from) / p.dur) * lens.reduce((s, l) => s + l, 0);
  for (let i = 0; i < segs.length; i++) {
    if (d <= lens[i]) {
      const [a, b] = segs[i];
      const k = d / lens[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    d -= lens[i];
  }
  return p.pts[p.pts.length - 1];
};

const Radar: React.FC<{x: number; y: number; at: number; color: string; t: number}> = ({x, y, at, color, t}) => {
  if (t < at) return null;
  return (
    <>
      {[0, 0.7, 1.4].map((o, i) => {
        const k = ((t - at + o) % 2.1) / 2.1;
        const r = 40 + k * 420;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
          border: `6px solid ${color}`, opacity: (1 - k) * 0.85, transform: 'translateZ(4px)', boxShadow: `0 0 30px ${color}`}} />;
      })}
    </>
  );
};

/* ---------------- people ---------------- */
export const Person: React.FC<{h: number; walk?: number; pose?: 'stand' | 'walk'; flip?: boolean}> = ({h, walk = 0, pose = 'stand', flip}) => {
  const sw = pose === 'walk' ? Math.sin(walk * Math.PI * 2) * 16 : 0;
  return (
    <svg width={h * 0.42} height={h} viewBox="0 0 42 100" style={{overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined,
      filter: `drop-shadow(1.5px 0 0 ${C.cyan}) drop-shadow(0 0 6px ${C.cyan}99)`}}>
      <g fill="#050A1C">
        <circle cx="21" cy="10" r="8" />
        <path d="M11 22 Q21 17 31 22 L33 56 L9 56 Z" />
        <g transform={`rotate(${sw} 21 55)`}><rect x="13" y="54" width="7" height="44" rx="3" /></g>
        <g transform={`rotate(${-sw} 21 55)`}><rect x="22" y="54" width="7" height="44" rx="3" /></g>
        <g transform={`rotate(${-sw * 0.8} 12 24)`}><rect x="6" y="23" width="6" height="32" rx="3" /></g>
        <g transform={`rotate(${sw * 0.8} 30 24)`}><rect x="30" y="23" width="6" height="32" rx="3" /></g>
      </g>
    </svg>
  );
};

/** 2D walker overlay placed on the projected ground point (never inside the 3D city). */
export const ScreenWalker: React.FC<{cam: Cam; from: [number, number]; to: [number, number]; t: number; t0: number; t1: number; size?: number}> = ({cam, from, to, t, t0, t1, size = 120}) => {
  const k = clamp01((t - t0) / (t1 - t0));
  const x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k;
  const p = projectGround(cam, x, y);
  const h = size * p.s * cam.zoom;
  const sx = projectGround(cam, to[0], to[1]).x - projectGround(cam, from[0], from[1]).x;
  if (p.y < 520 || p.y > 1360) return null; // keep out of headline & caption zones
  return (
    <div style={{position: 'absolute', left: p.x - h * 0.21, top: p.y - h, opacity: clamp01((t - t0) * 3)}}>
      <Person h={h} pose="walk" walk={(t - t0) * 1.6} flip={sx < 0} />
    </div>
  );
};

/* ---------------- UI ---------------- */
export const TopShade: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 620,
    background: `linear-gradient(${C.bg} 0%, ${C.bg}E6 35%, ${C.bg}00 100%)`}} />
);
export const BottomShade: React.FC = () => (
  <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 700,
    background: `linear-gradient(${C.bg}00 0%, ${C.bg}D9 55%, ${C.bg} 100%)`}} />
);

export const Headline: React.FC<{l1: string; l2: string; t: number; at: number; warn?: boolean; size?: number}> = ({l1, l2, t, at, warn, size = 80}) => {
  const a = ramp(t, at, at + 0.6), b = ramp(t, at + 0.18, at + 0.8);
  const line = (s: string, k: number, color: string, fs: number) => (
    <div style={{opacity: k, transform: `translateY(${(1 - k) * 30}px)`, color, fontFamily: KUFI, fontSize: fs, lineHeight: 1.5,
      textShadow: `0 4px 30px ${C.bg}`, whiteSpace: 'nowrap'}}>{s}</div>
  );
  return (
    <div dir="rtl" style={{position: 'absolute', top: 150, left: 40, width: 1000, textAlign: 'center'}}>
      {line(l1, a, C.white, size * 0.82)}
      {line(l2, b, warn ? C.pink : C.gold, size)}
    </div>
  );
};

export const Glass: React.FC<{x: number; y: number; w: number; h?: number; t: number; at: number; children: React.ReactNode; tone?: string}> = ({x, y, w, h, t, at, children, tone = C.gold}) => {
  const k = ramp(t, at, at + 0.55);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: k,
      transform: `translateY(${(1 - k) * 40}px) scale(${0.96 + 0.04 * k})`,
      background: 'linear-gradient(160deg, rgba(28,52,108,0.72), rgba(10,22,52,0.78))',
      border: `2px solid ${tone}99`, borderRadius: 30, backdropFilter: 'blur(14px)',
      boxShadow: `0 20px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08), 0 0 40px ${tone}22`}}>
      {children}
    </div>
  );
};

export const Pill: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.mute, size = 28}) => (
  <span dir="rtl" style={{fontFamily: SANS, fontSize: size, color, border: `1.5px solid ${color}66`, borderRadius: 40, padding: '4px 20px', background: 'rgba(7,17,42,.6)'}}>{text}</span>
);

export const CIcon: React.FC<{name: 'percent' | 'brief' | 'news' | 'check' | 'shield' | 'clock'; size?: number; color?: string}> = ({name, size = 64, color = C.gold}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{filter: `drop-shadow(0 0 8px ${color}88)`}}>
      {name === 'percent' && (<><circle cx="10" cy="10" r="3.5" {...p} /><circle cx="22" cy="22" r="3.5" {...p} /><path d="M24 8 L8 24" {...p} /></>)}
      {name === 'brief' && (<><rect x="4" y="10" width="24" height="16" rx="3" {...p} /><path d="M12 10 V7 h8 v3 M4 17 h24" {...p} /></>)}
      {name === 'news' && (<><rect x="5" y="6" width="22" height="20" rx="2.5" {...p} /><path d="M9 12 h14 M9 16 h14 M9 20 h8" {...p} /></>)}
      {name === 'check' && (<><circle cx="16" cy="16" r="12" {...p} /><path d="M10 16.5 l4 4 l8 -9" {...p} /></>)}
      {name === 'shield' && (<><path d="M16 4 L26 8 V15 C26 22 21 26 16 28 C11 26 6 22 6 15 V8 Z" {...p} /><path d="M11 16 l3.5 3.5 l6.5 -7" {...p} /></>)}
      {name === 'clock' && (<><circle cx="16" cy="16" r="12" {...p} /><path d="M16 9 V16 L21 19" {...p} /></>)}
    </svg>
  );
};

export const sp = (frame: number, fps: number, atS: number) => spring({frame: frame - atS * fps, fps, config: {damping: 14, mass: 0.7}});
export const lerp = (k: number, a: number, b: number) => interpolate(k, [0, 1], [a, b]);
