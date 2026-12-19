/* 只截 canvas 自身的像素，用来区分「场景没画出来」和「页面合成把它盖住了」 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const url = process.argv[2];
const out = process.argv[3] || 'canvas.png';
const hideInk = process.argv.includes('--hide-ink');

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(2500);

if (hideInk) {
  await page.evaluate(() => { const k = document.querySelector('#inkLayer'); if (k) k.style.display = 'none'; });
  await page.waitForTimeout(400);
}

const info = await page.evaluate(() => {
  const c = document.querySelector('#scene');
  const k = document.querySelector('#inkLayer');
  const cs = k ? getComputedStyle(k) : null;
  return {
    dataURL: c ? c.toDataURL('image/png') : '',
    ink: k ? { display: cs.display, opacity: cs.opacity, bg: cs.backgroundColor, z: cs.zIndex, w: k.width, h: k.height } : null,
    stage: (() => { const s = document.querySelector('#stage'); const c2 = getComputedStyle(s); return { bg: c2.backgroundColor, bgImage: c2.backgroundImage.slice(0, 60), opacity: c2.opacity, filter: c2.filter, z: c2.zIndex }; })(),
    canvasWrap: (() => { const w = document.querySelector('#canvasWrap'); const c2 = getComputedStyle(w); return { bg: c2.backgroundColor, opacity: c2.opacity, z: c2.zIndex }; })()
  };
});

if (info.dataURL) {
  fs.writeFileSync(out, Buffer.from(info.dataURL.split(',')[1], 'base64'));
  console.log('canvas ->', out, fs.statSync(out).size, 'bytes');
}
console.log('inkLayer  ', JSON.stringify(info.ink));
console.log('#stage   ', JSON.stringify(info.stage));
console.log('#canvasWrap', JSON.stringify(info.canvasWrap));
await browser.close();
