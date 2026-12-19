import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:4180/dist/afe-1204.html', { waitUntil: 'load' });
await p.waitForTimeout(1200);
// 复现用户那一下：点「观测读数」
await p.click('#measureBtn');
await p.waitForTimeout(400);
for (let i = 0; i < 3; i++) { await p.click('#revealBtn'); await p.waitForTimeout(350); }
await p.waitForTimeout(400);
console.log('错误:', errs.length ? errs : '无');
console.log('错误遮罩是否隐藏:', await p.evaluate(() => document.querySelector('#canvasError').hidden));
console.log('toast 提示:', await p.evaluate(() => document.querySelector('#toast').textContent));
await p.screenshot({ path: 'D:/my_know/游戏/逆反项目/out/geo-fixed.png' });
await b.close();
