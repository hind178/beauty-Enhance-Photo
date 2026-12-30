import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ramp} from '../shared/ep';

export const FC = {
  bg: '#060E24', navy: '#0C1A3C', navy2: '#12244E', gold: '#F2B544', goldSoft: '#FFD98A',
  cyan: '#38D9F2', pink: '#E8638A', white: '#EEF3FF', mute: '#8B9BC4', mute2: '#55658F',
  green: '#22D39B', red: '#F0566E',
};
export const KUFI = 'Kufi, sans-serif';
export const SANS = 'NSans, sans-serif';
export const INTER = 'InterX, sans-serif';

const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** Cinematic 2.5D backdrop: perspective grid floor, skyline, volumetric glow, bokeh, slow camera drift. */
export const Stage: React.FC<{t: number}> = ({t}) => {
  const bokeh = useMemo(() => { const R = rng(9); return Array.from({length: 34}, () => ({x: R() * 1080, y: R() * 1920, r: 6 + R() * 34, z: 0.2 + R() * 0.8, c: R() < 0.5 ? FC.gold : FC.cyan})); }, []);
  const sky = useMemo(() => { const R = rng(4); const out: {x: number; w: number; h: number}[] = []; let x = -40; while (x < 1200) { const w = 50 + R() * 90; out.push({x, w, h: 80 + R() * 260}); x += w + 4; } return out; }, []);
  const dx = Math.sin(t * 0.25) * 30, dy = Math.cos(t * 0.2) * 16;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, #16306A 0%, ${FC.bg} 62%)`}} />
      {/* skyline */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translate(${dx * 0.3}px, ${dy * 0.3}px)`, opacity: 0.55}}>
        {sky.map((b, i) => <rect key={i} x={b.x} y={1250 - b.h} width={b.w} height={b.h} fill="#0B1A40" />)}
        {sky.map((b, i) => Array.from({length: Math.floor(b.h / 26)}, (_, j) => ((i * 7 + j * 3) % 5 === 0 ? <rect key={`${i}-${j}`} x={b.x + 10 + ((i + j) % 3) * 14} y={1250 - b.h + 14 + j * 26} width={8} height={11} fill={FC.goldSoft} opacity={0.5} /> : null)))}
      </svg>
      {/* perspective floor */}
      <div style={{position: 'absolute', left: -600, top: 1250, width: 2280, height: 1400, transformOrigin: '50% 0%', transform: `perspective(900px) rotateX(72deg) translateX(${dx}px)`,
        backgroundImage: `repeating-linear-gradient(90deg, ${FC.cyan}33 0 2px, transparent 2px 120px), repeating-linear-gradient(0deg, ${FC.cyan}33 0 2px, transparent 2px 120px)`,
        backgroundPosition: `0 ${(t * 60) % 120}px`, maskImage: 'linear-gradient(transparent, black 30%)', WebkitMaskImage: 'linear-gradient(transparent, black 30%)'}} />
      <div style={{position: 'absolute', left: 0, top: 1180, width: 1080, height: 160, background: `radial-gradient(ellipse at 50% 50%, ${FC.cyan}30, transparent 70%)`}} />
      {/* light beam */}
      <div style={{position: 'absolute', left: 140 + dx, top: -200, width: 800, height: 1600, background: `linear-gradient(180deg, ${FC.gold}12, transparent 70%)`, transform: 'skewX(-12deg)', filter: 'blur(30px)'}} />
      {bokeh.map((b, i) => (
        <div key={i} style={{position: 'absolute', left: b.x + dx * b.z * 2, top: (b.y - t * 14 * b.z + 1920) % 1920, width: b.r, height: b.r, borderRadius: '50%',
          background: b.c, opacity: 0.08 + 0.12 * b.z, filter: `blur(${(1 - b.z) * 6 + 1}px)`}} />
      ))}
      <AbsoluteFill style={{background: `linear-gradient(${FC.bg}EE 0%, transparent 28%, transparent 70%, ${FC.bg}F2 88%)`}} />
    </AbsoluteFill>
  );
};

export const Headline: React.FC<{t: number; at: number; l1: string; l2: string; latin?: boolean; col2?: string; k2?: number}> = ({t, at, l1, l2, latin, col2 = FC.gold, k2}) => {
  const a = ramp(t, at - 0.3, at + 0.05), b = k2 ?? ramp(t, at - 0.25, at + 0.12);
  const isLat = (s: string) => /^[A-Z0-9·\s↗↘↔]+$/.test(s);
  const st = (s: string, size: number, color: string, k: number): React.CSSProperties => ({
    fontFamily: isLat(s) ? INTER : KUFI, fontSize: isLat(s) ? Math.min(size * 0.92, 1500 / (s.length * 0.62)) : Math.min(size, 1650 / s.length), letterSpacing: isLat(s) ? 3 : 0, color, opacity: k,
    transform: `translateY(${(1 - k) * 28}px)`, lineHeight: 1.45, whiteSpace: 'nowrap', textShadow: `0 4px 30px ${FC.bg}`,
  });
  return (
    <div dir="rtl" style={{position: 'absolute', top: 175, left: 30, width: 1020, textAlign: 'center'}}>
      <div style={st(l1, 58, FC.white, a)}>{l1}</div>
      <div style={st(l2, latin ? 84 : 74, col2, b)}>{l2}</div>
    </div>
  );
};

/** 2.5D glass panel that swings in and keeps a slow parallax tilt. */
export const Panel: React.FC<{t: number; t0: number; children: React.ReactNode; tilt?: number; enter?: boolean}> = ({t, t0, children, tilt = 1, enter = false}) => {
  const k = enter ? ramp(t, t0, t0 + 0.6) : 1;
  const ry = (1 - k) * 28 * tilt + Math.sin(t * 0.5) * 4, rx = 6 + Math.cos(t * 0.4) * 2;
  const z = (1 - k) * -300 + Math.sin(t * 0.3) * 20;
  return (
    <div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 780, perspective: 1600}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`, opacity: k, borderRadius: 36,
        background: 'linear-gradient(160deg, rgba(26,48,104,.62), rgba(6,14,36,.82))', border: `2px solid ${FC.gold}55`,
        boxShadow: `0 40px 120px rgba(0,0,0,.6), 0 0 60px ${FC.cyan}1A, inset 0 1px 0 rgba(255,255,255,.08)`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(0deg, rgba(139,155,196,.08) 0 1px, transparent 1px 80px), repeating-linear-gradient(90deg, rgba(139,155,196,.08) 0 1px, transparent 1px 80px)`}} />
        {children}
      </div>
    </div>
  );
};

export const SimTag: React.FC = () => (
  <div style={{position: 'absolute', left: 34, top: 28, fontFamily: INTER, fontSize: 22, letterSpacing: 4, color: FC.mute, border: `1.5px solid ${FC.mute}66`, borderRadius: 20, padding: '4px 16px'}}>SIMULATION</div>
);

export const Badge: React.FC<{text: string; color: string; small?: boolean}> = ({text, color, small}) => (
  <span style={{display: 'inline-block', fontFamily: INTER, fontSize: small ? 30 : 44, letterSpacing: 2, color: '#061026', background: color, borderRadius: 18,
    padding: small ? '6px 20px' : '10px 30px', boxShadow: `0 0 40px ${color}88`}}>{text}</span>
);

export const Logo: React.FC<{w: number}> = ({w}) => <Img src={staticFile('brand/forexcity.png')} style={{width: w, display: 'block', filter: 'drop-shadow(0 0 24px rgba(242,181,68,.25))'}} />;
