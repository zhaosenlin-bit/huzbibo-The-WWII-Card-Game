import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
for (const u of ['afe-1204','afe-1205']) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message + ' | ' + (e.stack||'').split('\n')[1]));
  await p.goto('http://localhost:4180/dist/' + u + '.html', { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  console.log(u, '错误:', errs.length ? errs : '无',
    '| 教具图元素:', await p.evaluate(() => document.querySelectorAll('#figureBox svg *').length),
    '| 提示:', (await p.evaluate(() => document.querySelector('#sceneHint').textContent)).slice(0, 46));
  if (u === 'afe-1205') await p.screenshot({ path: 'D:/my_know/游戏/逆反项目/out/geo-1205.png' });
  await p.close();
}
await b.close();
