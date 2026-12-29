import React from 'react';
import {Composition, Still, continueRender, delayRender, staticFile} from 'remotion';
import {FC01} from './fc/FC01';
import {IV01} from './iv/IV01';
import {FCCover, IVCover} from './Covers';
import fc01 from '../data/fc01.json';
import iv01 from '../data/iv01.json';

const fonts: [string, string, string][] = [['Kufi', 'fonts/kufi800.woff2', '800'], ['NSans', 'fonts/sans700.woff2', '700'], ['InterX', 'fonts/inter800.woff2', '800']];
if (typeof window !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(fonts.map(([fam, src, w]) => new FontFace(fam, `url(${staticFile(src)}) format('woff2')`, {weight: w}).load().then((x) => (document as any).fonts.add(x))))
    .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
const D = (d: number) => Math.ceil(d * 30);

export const Root: React.FC = () => (
  <>
    <Composition id="FC01" component={FC01} durationInFrames={D(fc01.duration)} fps={30} width={1080} height={1920} />
    <Composition id="IV01" component={IV01} durationInFrames={D(iv01.duration)} fps={30} width={1080} height={1920} />
    <Still id="FC01Cover" component={FCCover} width={1080} height={1920} defaultProps={{ep: 'EP 01', title: 'MARKET STRUCTURE', kurdish: 'بازار بەرەڤ ژۆر یان بەرەڤ خوار؟'}} />
    <Still id="IV01Cover" component={IVCover} width={1080} height={1920} defaultProps={{ep: 'EP 01', title: 'MARKET STRUCTURE', kurdish: 'ب شێوازەکێ زۆر ئاسان'}} />
  </>
);
