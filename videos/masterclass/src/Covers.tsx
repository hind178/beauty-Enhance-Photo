import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FC, KUFI, INTER, Stage} from './fc/kit';
import {IV} from './iv/IV01';
import {zigzag, bounds} from './shared/chart';
import {Candles} from './shared/Candles';

export const FCCover: React.FC<{ep: string; title: string; kurdish: string}> = ({ep, title, kurdish}) => {
  const z = useMemo(() => { const q = zigzag([22, 40, 31, 52, 43, 66, 56, 80], 4, 21, 1.6); return {...q, ...bounds(q.candles, 8)}; }, []);
  return (
    <AbsoluteFill style={{background: FC.bg}}>
      <Stage t={2} />
      <Img src={staticFile('brand/forexcity.png')} style={{position: 'absolute', left: 290, top: 150, width: 500}} />
      <div style={{position: 'absolute', left: 100, top: 560, width: 880, height: 640, perspective: 1600}}>
        <div style={{position: 'absolute', inset: 0, transform: 'rotateX(8deg) rotateY(-14deg)', borderRadius: 36, background: 'linear-gradient(160deg, rgba(26,48,104,.7), rgba(6,14,36,.9))', border: `2px solid ${FC.gold}66`, boxShadow: `0 40px 120px rgba(0,0,0,.6)`}}>
          <div style={{position: 'absolute', left: 40, top: 60}}><Candles cs={z.candles} reveal={99} w={800} h={520} lo={z.lo} hi={z.hi} up={FC.green} down={FC.red} t={9} font={INTER} glow /></div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1290, width: 1080, textAlign: 'center', fontFamily: INTER, fontSize: title.length > 17 ? 76 : 96, color: FC.white, letterSpacing: 2, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{title}</div>
      <div dir="rtl" style={{position: 'absolute', top: 1430, width: 1080, textAlign: 'center', fontFamily: KUFI, fontSize: 54, color: FC.gold}}>{kurdish}</div>
      <div style={{position: 'absolute', top: 1600, width: 1080, textAlign: 'center'}}>
        <span style={{fontFamily: INTER, fontSize: 40, letterSpacing: 8, color: '#061026', background: FC.gold, borderRadius: 16, padding: '10px 30px'}}>MASTERCLASS · {ep}</span>
      </div>
    </AbsoluteFill>
  );
};

export const IVCover: React.FC<{ep: string; title: string; kurdish: string}> = ({ep, title, kurdish}) => (
  <AbsoluteFill style={{background: IV.bg}}>
    <AbsoluteFill style={{backgroundImage: `radial-gradient(${IV.teal}22 2px, transparent 2px)`, backgroundSize: '44px 44px'}} />
    <Img src={staticFile('brand/invesstep.png')} style={{position: 'absolute', left: 190, top: 170, width: 700}} />
    <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 640, borderRadius: 40, background: IV.white, boxShadow: '0 24px 60px rgba(0,34,72,.14)', border: `3px solid ${IV.tealSoft}`}}>
      <svg width={800} height={640}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={90 + i * 125} y={520 - (i + 1) * 85} width={125} height={(i + 1) * 85} fill={i % 2 ? IV.navy : IV.teal} />)}
        <polyline points="90,470 215,350 280,400 465,220 530,270 715,70" fill="none" stroke={IV.amber} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
    <div style={{position: 'absolute', top: 1290, width: 1080, textAlign: 'center', fontFamily: INTER, fontSize: title.length > 17 ? 76 : 96, color: IV.navy, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{title}</div>
    <div dir="rtl" style={{position: 'absolute', top: 1430, width: 1080, textAlign: 'center', fontFamily: KUFI, fontSize: 54, color: IV.teal}}>{kurdish}</div>
    <div style={{position: 'absolute', top: 1600, width: 1080, textAlign: 'center'}}>
      <span style={{fontFamily: INTER, fontSize: 40, color: IV.white, background: IV.teal, borderRadius: 999, padding: '12px 40px'}}>MASTERCLASS · {ep}</span>
    </div>
  </AbsoluteFill>
);
