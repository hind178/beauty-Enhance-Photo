import React from 'react';
import {Candle} from './chart';

export type Label = {idx: number; text: string; color: string; at: number; pos: 'top' | 'bottom'};
type P = {
  cs: Candle[]; reveal: number; w: number; h: number; lo: number; hi: number;
  up: string; down: string; t: number; labels?: Label[]; font: string; labelSize?: number;
  glow?: boolean; line?: {pts: number[]; color: string; k: number}; candleGap?: number;
  levels?: {v: number; color: string; k: number; label?: string}[];
};
export const Candles: React.FC<P> = ({cs, reveal, w, h, lo, hi, up, down, t, labels = [], font, labelSize = 34, glow, line, candleGap = 0.28, levels = []}) => {
  const n = cs.length, cw = w / n;
  const y = (v: number) => h - ((v - lo) / (hi - lo)) * h;
  const x = (i: number) => i * cw + cw / 2;
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      {levels.map((L, i) => (
        <g key={i} opacity={L.k}>
          <line x1={0} x2={w * L.k} y1={y(L.v)} y2={y(L.v)} stroke={L.color} strokeWidth={4} strokeDasharray="16 12" />
          {L.label && <text x={w - 4} y={y(L.v) - 14} textAnchor="end" fontFamily={font} fontSize={labelSize * 0.8} fill={L.color}>{L.label}</text>}
        </g>
      ))}
      {cs.map((c, i) => {
        const k = Math.max(0, Math.min(1, reveal - i));
        if (k <= 0) return null;
        const col = c.c >= c.o ? up : down;
        const top = y(Math.max(c.o, c.c)), bh = Math.max(4, Math.abs(y(c.o) - y(c.c)));
        return (
          <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 18})`}>
            <line x1={x(i)} x2={x(i)} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth={Math.max(2, cw * 0.09)} />
            <rect x={x(i) - cw * (0.5 - candleGap / 2)} y={top} width={cw * (1 - candleGap)} height={bh} rx={Math.min(5, cw * 0.12)} fill={col}
              style={glow ? {filter: `drop-shadow(0 0 8px ${col}99)`} : undefined} />
          </g>
        );
      })}
      {line && line.k > 0 && (
        <polyline points={line.pts.slice(0, Math.max(2, Math.ceil(line.pts.length * line.k))).map((v, i) => `${x(i)},${y(v)}`).join(' ')}
          fill="none" stroke={line.color} strokeWidth={5} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 8px ${line.color})`}} />
      )}
      {labels.map((L, i) => {
        const k = Math.max(0, Math.min(1, (t - L.at) / 0.35));
        if (k <= 0 || L.idx >= reveal + 0.5) return null;
        const c = cs[L.idx];
        const yy = L.pos === 'top' ? y(c.h) - 30 : y(c.l) + 30;
        return (
          <g key={i} opacity={k} transform={`translate(${x(L.idx)} ${yy}) scale(${0.6 + 0.4 * k})`}>
            <rect x={-Math.max(1.05, L.text.length * 0.36 + 0.3) * labelSize} y={-labelSize * 0.72} width={Math.max(2.1, L.text.length * 0.72 + 0.6) * labelSize} height={labelSize * 1.44} rx={labelSize * 0.4} fill={L.color} />
            <text x={0} y={labelSize * 0.36} textAnchor="middle" fontFamily={font} fontSize={labelSize} fontWeight={800} fill="#061026">{L.text}</text>
          </g>
        );
      })}
    </svg>
  );
};
