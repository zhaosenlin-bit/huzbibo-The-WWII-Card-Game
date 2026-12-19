import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/afe-1207.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
console.log('载入 ok');
console.log('选项:', await p.evaluate(() => Array.from(document.querySelector('#p_crit').options).map(o=>o.value)));
for (const v of ['SSS','SAS','ASA','AAS','HL','SSA']) {
  const t0 = Date.now();
  await p.selectOption('#p_crit', v);
  await p.waitForTimeout(400);
  console.log('切到', v, '耗时', Date.now()-t0, 'ms 提示:', (await p.evaluate(()=>document.querySelector('#sceneHint').textContent)).slice(0,40));
}
console.log('全部切完');
await b.close();
