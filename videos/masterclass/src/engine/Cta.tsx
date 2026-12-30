import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ep, ramp} from '../shared/ep';
import {Captions} from '../shared/Captions';
import {themes, SANS, KUFI, pop} from './theme';
import ctaFc from '../../data/cta_fc.json';
import ctaIv from '../../data/cta_iv.json';

/** follow call that closes every episode: Badini for Forex City, Arabic for INVESSTEP */
export const CTA = {fc: ctaFc as Ep, iv: ctaIv as Ep};
const BTN = {fc: 'فۆلۆ بکە', iv: 'تابعنا'};
export const ctaAt = (d: Ep) => d.lines[d.lines.length - 1].end + 0.8;
export const ctaDuration = (d: Ep, brand: 'fc' | 'iv') => ctaAt(d) + CTA[brand].lines[0].end - CTA[brand].intro + 1.3;
/** the CTA words moved onto the episode's clock, for captions and SRT */
export const ctaShifted = (d: Ep, brand: 'fc' | 'iv'): Ep => {
  const c = CTA[brand], off = ctaAt(d) - c.intro, n = d.lines.length;
  return {duration: 0, intro: 0, words: c.words.map((w) => ({...w, start: w.start + off, end: w.end + off, line: n})),
    lines: c.lines.map((l) => ({...l, line: n, start: l.start + off, end: l.end + off}))};
};

export const WithCta: React.FC<{brand: 'fc' | 'iv'; data: Ep; children: React.ReactNode}> = ({brand, data, children}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const th = themes[brand];
  const at = ctaAt(data), c = CTA[brand];
  const k = th.id === 'iv' ? pop(t, at - 0.1) : ramp(t, at - 0.2, at + 0.4);
  const beat = 1 + 0.04 * Math.sin(Math.max(0, t - at) * 6);
  return (
    <AbsoluteFill>
      {children}
      {t > at - 0.4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: Math.min(1, k * 1.4), transform: `scale(${Math.max(0.001, k) * beat})`}}>
          <span dir="rtl" style={{display: 'inline-flex', alignItems: 'center', gap: 22, padding: '18px 52px', borderRadius: 60, fontFamily: KUFI, fontSize: 54,
            background: th.c.a, color: th.dark ? '#061026' : '#fff', boxShadow: th.dark ? `0 0 50px ${th.c.a}88` : '0 14px 34px rgba(0,34,72,.22)'}}>
            <span style={{fontSize: 60, lineHeight: 1}}>+</span>{BTN[brand]}
          </span>
        </div>
      )}
      <Captions ep={ctaShifted(data, brand)} t={t} font={SANS} {...th.cap} />
      <Sequence from={Math.round((at - c.intro) * fps)} layout="none">
        <Audio src={staticFile(`cta_${brand}_vo.wav`)} />
      </Sequence>
    </AbsoluteFill>
  );
};
