import React from 'react';
import {FC, KUFI, SANS, INTER, Stage, Headline, Panel, Badge as FCBadge, Logo as FCLogo, SimTag} from '../fc/kit';
import {IV, Bg as IVBg, Head as IVHead, Pill, Sim as IVSim, Logo as IVLogo, pop} from '../iv/IV01';
import {ramp} from '../shared/ep';

export {KUFI, SANS, INTER};

/** Shared frame rect for both brands (panel / card). Content area inside it: left 50, top 120, 800×500. */
export const FR = {x: 90, y: 520, w: 900, h: 780};

export type Theme = {
  id: 'fc' | 'iv';
  dark: boolean;
  c: Record<string, string>; // semantic colors: a b w up dn m m2 x txt dim bg card
  Bg: React.FC<{t: number}>;
  Head: React.FC<{t: number; at: number; l1: string; l2: string; col2?: string}>;
  Frame: React.FC<{t: number; t0: number; enter?: boolean; children: React.ReactNode}>;
  Badge: React.FC<{text: string; color: string; small?: boolean}>;
  Sim: React.FC;
  Logo: React.FC<{w: number}>;
  cap: {top: number; size: number; base: string; active: string; shadow?: string; box?: string};
  bed: string; bedVol: number; logoTop: [number, number, number];
  sfx: {start: string; whoosh: number; hit: string; pop: string; popLo: string};
};

const IVFrame: Theme['Frame'] = ({t, t0, enter, children}) => {
  const k = enter ? pop(t, t0) : 1;
  const fy = Math.sin(t * 0.6) * 6;
  return (
    <div style={{position: 'absolute', left: FR.x, top: FR.y + fy, width: FR.w, height: FR.h, borderRadius: 40, background: IV.white, border: `3px solid ${IV.tealSoft}`,
      boxShadow: '0 28px 70px rgba(0,34,72,.13)', overflow: 'hidden', transform: `scale(${Math.max(0.001, k)})`, opacity: Math.min(1, k * 1.5)}}>
      {children}
    </div>
  );
};

export const themes: Record<'fc' | 'iv', Theme> = {
  fc: {
    id: 'fc', dark: true,
    c: {a: FC.gold, b: FC.cyan, w: FC.pink, up: FC.green, dn: FC.red, m: FC.mute, m2: FC.mute2, x: FC.goldSoft, txt: FC.white, dim: FC.mute, bg: FC.bg, card: 'rgba(12,26,60,.85)', line: FC.white},
    Bg: Stage,
    Head: ({t, at, l1, l2, col2}) => <Headline t={t} at={at} l1={l1} l2={l2} latin={/^[A-Za-z0-9·\s↗↘↔:%$&-]+$/.test(l2)} col2={col2 ?? FC.gold} />,
    Frame: ({t, t0, enter, children}) => <Panel t={t} t0={t0} enter={enter}>{children}</Panel>,
    Badge: FCBadge, Sim: SimTag, Logo: FCLogo,
    cap: {top: 1440, size: 46, base: 'rgba(238,243,255,.88)', active: FC.gold, shadow: `0 2px 18px ${FC.bg}, 0 0 6px ${FC.bg}`},
    bed: 'bed_fc.wav', bedVol: 0.32, logoTop: [60, 64, 170],
    sfx: {start: 'sfx_impact.wav', whoosh: 0.05, hit: 'sfx_impact.wav', pop: 'sfx_pop.wav', popLo: 'sfx_pop_lo.wav'},
  },
  iv: {
    id: 'iv', dark: false,
    c: {a: IV.teal, b: IV.navy, w: IV.coral, up: IV.teal, dn: IV.coral, m: '#9AAABD', m2: '#C5D0DC', x: IV.amber, txt: IV.ink, dim: IV.mute, bg: IV.bg, card: IV.white, line: IV.navy},
    Bg: IVBg,
    Head: ({t, at, l1, l2, col2}) => <IVHead t={t} at={at} l1={l1} l2={l2} c2={col2 ?? IV.teal} />,
    Frame: IVFrame,
    Badge: ({text, color, small}) => <Pill text={text} color={color} size={small ? 30 : 44} />,
    Sim: IVSim,
    Logo: IVLogo,
    cap: {top: 1450, size: 44, base: IV.ink, active: IV.teal, box: 'rgba(255,255,255,.92)'},
    bed: 'bed_iv.wav', bedVol: 0.22, logoTop: [54, 70, 260],
    sfx: {start: 'sfx_pop.wav', whoosh: 0.04, hit: 'sfx_pop_lo.wav', pop: 'sfx_pop.wav', popLo: 'sfx_pop_lo.wav'},
  },
};

/** colour token → hex ('a' accent, 'b' second, 'w' warning, 'up', 'dn', 'm' mute, 'x' amber/goldsoft, 'txt') or raw hex */
export const col = (th: Theme, c?: string) => (c ? th.c[c] ?? c : th.c.a);
export {ramp, pop};
