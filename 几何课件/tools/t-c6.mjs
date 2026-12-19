import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message + ' | ' + (e.stack||'').split('\n')[1]));
await p.goto('http://localhost:4180/dist/afe-1206.html', { waitUntil: 'load' });
await p.waitForTimeout(1200);
console.log('错误:', errs.length ? errs : '无');
console.log('提示:', await p.evaluate(() => document.querySelector('#sceneHint').textContent));
console.log('解数:', await p.evaluate(() => document.querySelector('#r2').textContent));
// 切到 HL
await p.selectOption('#p_mode', 'HL');
await p.waitForTimeout(600);
console.log('切 HL 后:', await p.evaluate(() => document.querySelector('#sceneHint').textContent).then(s=>s.slice(0,40)));
console.log('教具图元素:', await p.evaluate(() => document.querySelectorAll('#figureBox svg *').length));
await p.screenshot({ path: 'D:/my_know/游戏/逆反项目/out/geo-1206.png' });
await b.close();
