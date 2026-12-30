export type Candle = {o: number; h: number; l: number; c: number};
const rng = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

/** Simulated OHLC that walks through the given swing pivots. Returns candles + index of each pivot candle. */
export const zigzag = (pivots: number[], perLeg: number | number[], seed = 1, noise = 1.6, wick = 1.2) => {
  const R = rng(seed);
  const out: Candle[] = [];
  const pivIdx: number[] = [0];
  let prev = pivots[0];
  for (let i = 0; i < pivots.length - 1; i++) {
    const a = pivots[i], b = pivots[i + 1];
    const n = Array.isArray(perLeg) ? perLeg[i] : perLeg;
    for (let k = 1; k <= n; k++) {
      const target = a + ((b - a) * k) / n;
      const c = k === n ? b : target + (R() - 0.5) * noise * 2;
      const o = prev;
      out.push({o, c, h: Math.max(o, c) + R() * wick, l: Math.min(o, c) - R() * wick});
      prev = c;
    }
    const pi = out.length - 1;
    const up = b > a;
    // make the pivot candle carry the extreme
    if (up) out[pi].h = b + 0.6 + R() * 0.4; else out[pi].l = b - 0.6 - R() * 0.4;
    if (out[pi + 0]) pivIdx.push(pi);
  }
  return {candles: out, pivIdx};
};

export const bounds = (cs: Candle[], pad = 4) => {
  const lo = Math.min(...cs.map((c) => c.l)) - pad, hi = Math.max(...cs.map((c) => c.h)) + pad;
  return {lo, hi};
};
