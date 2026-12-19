import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto('http://localhost:4180/dist/afe-1204.html', { waitUntil: 'load' });
await p.waitForTimeout(1200);
const r = await p.evaluate(() => {
  const svg = document.querySelector('#figureBox svg');
  if (!svg) return { err: 'no svg' };
  const bb = svg.getBBox();
  return { len: svg.outerHTML.length, bb: { x: bb.x, y: bb.y, w: bb.width, h: bb.height },
           head: svg.outerHTML.slice(0, 700) };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
