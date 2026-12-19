import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
for (const n of ['afe-1219','afe-1220','afe-1210','afe-1206']) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/' + n + '.html', { waitUntil: 'load' });
  await p.waitForTimeout(1800);
  // 点三下揭示
  await p.evaluate(() => { const b2 = document.querySelector('#revealBtn'); for (let i=0;i<3;i++) b2.dispatchEvent(new MouseEvent('click',{bubbles:true})); });
  await p.waitForTimeout(900);
  await p.screenshot({ path: 'D:/my_know/游戏/逆反项目/out/g-' + n + '.png' });
  console.log(n, 'ok');
  await p.close();
}
await b.close();
