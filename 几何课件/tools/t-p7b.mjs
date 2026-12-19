import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('  ERR', e.message));
await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/afe-1207.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const count = () => p.evaluate(() => document.querySelectorAll('#proofLines .proofStep').length);
console.log('初始步数', await count());
const labels = await p.evaluate(() => Array.from(document.querySelectorAll('button')).map(b => ((b.textContent||'').trim()||b.id||'').slice(0,12)));
for (const label of labels) {
  await p.evaluate(l => {
    const b = Array.from(document.querySelectorAll('button')).find(x => (((x.textContent||'').trim()||x.id||'')).slice(0,12) === l);
    if (b && !l.includes('全屏') && !l.includes('导出')) b.dispatchEvent(new MouseEvent('click', {bubbles:true}));
  }, label);
  await p.waitForTimeout(80);
  const n = await count();
  if (n === 0) { console.log('  ✗ 点 [' + label + '] 之后步数变 0'); }
}
console.log('最终步数', await count());
await b.close();
