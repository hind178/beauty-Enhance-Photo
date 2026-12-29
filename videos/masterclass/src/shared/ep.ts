export type W = {text: string; start: number; end: number; line: number};
export type L = {line: number; tag: string; start: number; end: number; text: string};
export type Ep = {duration: number; intro: number; words: W[]; lines: L[]};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const ramp = (t: number, a: number, b: number) => easeOut(clamp01((t - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const lineWords = (ep: Ep, line: number) => ep.words.filter((w) => w.line === line);
/** start time of the n-th occurrence (default first) of a word (prefix match, punctuation ignored) in a line */
export const wt = (ep: Ep, line: number, text: string, nth = 0) => {
  const ws = lineWords(ep, line).filter((w) => strip(w.text).startsWith(text));
  if (!ws[nth]) throw new Error(`word "${text}" #${nth} not in line ${line}`);
  return ws[nth].start;
};
export const strip = (s: string) => s.replace(/[،.!؟?,]/g, '');

/** caption chunks: split each line at commas/sentence ends, max 7 words */
export const chunks = (ep: Ep) => {
  const out: W[][] = [];
  for (const l of ep.lines) {
    let cur: W[] = [];
    for (const w of lineWords(ep, l.line)) {
      cur.push(w);
      const brk = /[،.!؟?]$/.test(w.text) && cur.length >= 3;
      if (brk || cur.length >= 7) { out.push(cur); cur = []; }
    }
    if (cur.length) {
      if (cur.length <= 2 && out.length && out[out.length - 1][0].line === l.line) out[out.length - 1].push(...cur);
      else out.push(cur);
    }
  }
  return out;
};
