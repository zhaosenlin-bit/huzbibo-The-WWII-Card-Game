import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
for (const u of ['file:///D:/my_know/游戏/逆反项目/几何课件/dist/index.html',
                 'http://localhost:4173/',
                 'file:///D:/my_know/游戏/逆反项目/几何课件/dist/loc-1301.html']) {
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  await p.goto(u, { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  console.log((await p.title()).padEnd(46), u.slice(0, 62));
  await p.close();
}
await b.close();
