// QA: render one frame per scene (+ CTA) for the given compositions, using a single bundle.
// usage: node data/qa.mjs OUTDIR FC02 IV02 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const [out, ...ids] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const id of ids) {
  const d = JSON.parse(fs.readFileSync(`data/${id.toLowerCase()}.json`));
  const comp = await selectComposition({serveUrl, id, browserExecutable});
  const ts = d.lines.map((l) => (l.start + l.end) / 2);
  ts.push(d.lines.at(-1).end + 2.5, comp.durationInFrames / 30 - 0.6);
  for (const [i, t] of ts.entries()) {
    await renderStill({serveUrl, composition: comp, frame: Math.min(comp.durationInFrames - 1, Math.round(t * 30)), output: `${out}/${id}_${String(i).padStart(2, '0')}.png`, browserExecutable, scale: 0.25});
  }
  console.log(id, 'ok', ts.length, (comp.durationInFrames / 30).toFixed(1) + 's');
}
