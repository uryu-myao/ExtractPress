// Where each large gear drawing's object sits on its 4 : 5 canvas
// (visual-assets.md B5 (a)), written to src/constants/gearArtBounds.json:
// { <file name>: [x, y, w, h] } as shares of the canvas, the white outline
// included. GearStack (From my shelf's Method row, 44a / 44b) uses it to show
// each object filling its piece box, as the boards draw it, not at its
// relative size on the canvas.
// Run: npm run gen:gearbounds (re-run after replacing or adding a drawing).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');

const DIR = new URL('../assets/gear/', import.meta.url);
const ALPHA = 8; // below this, resampling's faint fringe, not the object

const out: Record<string, number[]> = {};
for (const file of readdirSync(DIR).sort()) {
  const m = /^(.+)@3x\.png$/.exec(file);
  if (!m || m[1].endsWith('-small')) continue;
  const png = PNG.sync.read(readFileSync(new URL(file, DIR)));
  const { width: W, height: H, data } = png;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] < ALPHA) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) throw new Error(`${file}: empty`);
  const r = (v: number) => Math.round(v * 10000) / 10000;
  out[m[1]] = [r(x0 / W), r(y0 / H), r((x1 + 1 - x0) / W), r((y1 + 1 - y0) / H)];
}
writeFileSync(new URL('../src/constants/gearArtBounds.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(`${Object.keys(out).length} drawings`);
