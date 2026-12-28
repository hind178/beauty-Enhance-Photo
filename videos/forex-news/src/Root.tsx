import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Film} from './Film';
import {FPS, DURATION_S} from './timeline';

const fonts: [string, string, string][] = [
  ['Kufi', 'fonts/kufi800.woff2', '800'],
  ['NSans', 'fonts/sans700.woff2', '700'],
  ['InterX', 'fonts/inter800.woff2', '800'],
];
if (typeof window !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(fonts.map(([fam, src, w]) => {
    const ff = new FontFace(fam, `url(${staticFile(src)}) format('woff2')`, {weight: w});
    return ff.load().then((x) => (document as any).fonts.add(x));
  })).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}

export const Root: React.FC = () => (
  <Composition id="ForexNews" component={Film} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
);
