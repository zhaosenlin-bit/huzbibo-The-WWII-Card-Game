import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto('http://localhost:4180/dist/afe-1204.html', { waitUntil: 'load' });
await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(() => {
  const t = window.TRI ? TRI.compute({ angA: 60, angB: 70, sideC: 7 }) : null;
  return {
    hasTRI: !!window.TRI, hasISO: !!window.ISO,
    tri: t ? { A: t.A, B: t.B, C: t.C, a: t.a, altA: t.alt.a } : null,
    sceneTri: window.__scene ? 'scene 存在' : 'no scene'
  };
}), null, 1));
await b.close();
