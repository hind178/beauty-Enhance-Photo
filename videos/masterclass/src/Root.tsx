import React from 'react';
import {Composition, Still, continueRender, delayRender, staticFile} from 'remotion';
import {FC01} from './fc/FC01';
import {IV01} from './iv/IV01';
import {FCCover, IVCover} from './Covers';
import {Episode} from './engine/Episode';
import {WithCta, ctaDuration} from './engine/Cta';
import {SPECS, COVERS} from './specs';
import {Ep} from './shared/ep';
import fc01 from '../data/fc01.json';
import iv01 from '../data/iv01.json';
import fc02 from '../data/fc02.json';
import fc03 from '../data/fc03.json';
import fc04 from '../data/fc04.json';
import fc05 from '../data/fc05.json';
import fc06 from '../data/fc06.json';
import fc07 from '../data/fc07.json';
import fc08 from '../data/fc08.json';
import fc09 from '../data/fc09.json';
import fc10 from '../data/fc10.json';
import iv02 from '../data/iv02.json';
import iv03 from '../data/iv03.json';
import iv04 from '../data/iv04.json';
import iv05 from '../data/iv05.json';
import iv06 from '../data/iv06.json';
import iv07 from '../data/iv07.json';
import iv08 from '../data/iv08.json';
import iv09 from '../data/iv09.json';
import iv10 from '../data/iv10.json';

const DATA: Record<string, Ep> = {fc01, iv01, fc02, fc03, fc04, fc05, fc06, fc07, fc08, fc09, fc10, iv02, iv03, iv04, iv05, iv06, iv07, iv08, iv09, iv10} as any;

const fonts: [string, string, string][] = [['Kufi', 'fonts/kufi800.woff2', '800'], ['NSans', 'fonts/sans700.woff2', '700'], ['InterX', 'fonts/inter800.woff2', '800']];
if (typeof window !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(fonts.map(([fam, src, w]) => new FontFace(fam, `url(${staticFile(src)}) format('woff2')`, {weight: w}).load().then((x) => (document as any).fonts.add(x))))
    .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
}
const D = (d: number) => Math.ceil(d * 30);

const FC01C: React.FC = () => <WithCta brand="fc" data={DATA.fc01}><FC01 /></WithCta>;
const IV01C: React.FC = () => <WithCta brand="iv" data={DATA.iv01}><IV01 /></WithCta>;
const comps = SPECS.map((s) => ({s, C: (() => <WithCta brand={s.brand} data={DATA[s.id]}><Episode spec={s} data={DATA[s.id]} /></WithCta>) as React.FC}));

export const Root: React.FC = () => (
  <>
    <Composition id="FC01" component={FC01C} durationInFrames={D(ctaDuration(DATA.fc01, 'fc'))} fps={30} width={1080} height={1920} />
    <Composition id="IV01" component={IV01C} durationInFrames={D(ctaDuration(DATA.iv01, 'iv'))} fps={30} width={1080} height={1920} />
    {comps.map(({s, C}) => <Composition key={s.id} id={s.id.toUpperCase()} component={C} durationInFrames={D(ctaDuration(DATA[s.id], s.brand))} fps={30} width={1080} height={1920} />)}
    <Still id="FC01Cover" component={FCCover} width={1080} height={1920} defaultProps={{ep: 'EP 01', title: 'MARKET STRUCTURE', kurdish: 'بازار بەرەڤ ژۆر یان بەرەڤ خوار؟'}} />
    <Still id="IV01Cover" component={IVCover} width={1080} height={1920} defaultProps={{ep: 'EP 01', title: 'MARKET STRUCTURE', kurdish: COVERS.iv01}} />
    {SPECS.map((s) => <Still key={s.id} id={`${s.id.toUpperCase()}Cover`} component={s.brand === 'fc' ? FCCover : IVCover} width={1080} height={1920} defaultProps={{ep: s.ep, title: s.title, kurdish: COVERS[s.id]}} />)}
  </>
);
