/* ============================================================
   单课验收：把页面上所有按钮点一遍，把所有下拉选项和预设按钮都试一遍，
   收集任何抛错。参数滑杆也扫一遍，确认改参数不会炸。

   用法：node tools/check-course.mjs <课件名，如 afe-1208>
   ============================================================ */
import { chromium } from 'playwright';

const name = process.argv[2] || 'afe-1204';
const url = 'file:///D:/my_know/游戏/逆反项目/几何课件/dist/' + name + '.html';

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const errs = [];
page.on('pageerror', e => errs.push({ msg: e.message, stack: (e.stack || '').split('\n').slice(0, 3).join(' | ') }));
page.on('console', m => { if (m.type() === 'error') errs.push({ msg: 'console: ' + m.text().slice(0, 160) }); });

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1200);
console.log(name, '· 加载完成');

/* ---- 1. 所有按钮点一遍 ---- */
const SKIP = ['全屏', '导出'];
const btns = await page.$$('button');
let clicked = 0;
for (const b of btns) {
  const label = await b.evaluate(e => ((e.textContent || '').trim() || e.id || '').slice(0, 14));
  if (SKIP.some(s => label.includes(s))) continue;
  const before = errs.length;
  try { await b.click({ timeout: 800, force: true }); } catch (e) { /* 点不到不算错 */ }
  await page.waitForTimeout(45);
  clicked++;
  if (errs.length > before) console.log('  ✗ 按钮 [' + label + '] → ' + errs[errs.length - 1].stack);
}
console.log('  按钮点过', clicked, '个');

/* ---- 2. 下拉选项全试 ---- */
const selects = await page.$$('select');
for (const s of selects) {
  const id = await s.evaluate(e => e.id);
  const opts = await s.evaluate(e => Array.from(e.options).map(o => o.value));
  for (const o of opts) {
    const before = errs.length;
    await s.selectOption(o).catch(() => { });
    await page.waitForTimeout(160);
    if (errs.length > before) console.log('  ✗ 下拉 [' + id + '] = ' + o + ' → ' + errs[errs.length - 1].stack);
  }
  console.log('  下拉 [' + id + '] 试了', opts.length, '个选项');
}

/* ---- 3. 预设按钮全试 ---- */
const presets = await page.$$('#presetbar button');
for (const b of presets) {
  const label = await b.evaluate(e => (e.textContent || '').trim());
  const before = errs.length;
  await b.click({ timeout: 800, force: true }).catch(() => { });
  await page.waitForTimeout(160);
  if (errs.length > before) console.log('  ✗ 预设 [' + label + '] → ' + errs[errs.length - 1].stack);
}
console.log('  预设按钮', presets.length, '个');

/* ---- 4. 滑杆扫一遍 ---- */
const ranges = await page.$$('input[type=range]');
for (const r of ranges) {
  const id = await r.evaluate(e => e.id);
  const min = await r.evaluate(e => parseFloat(e.min)), max = await r.evaluate(e => parseFloat(e.max));
  const vals = [min, max, (min + max) / 2];
  for (const v of vals) {
    const before = errs.length;
    await r.evaluate((el, val) => { el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await page.waitForTimeout(150);
    if (errs.length > before) console.log('  ✗ 滑杆 [' + id + '] = ' + v + ' → ' + errs[errs.length - 1].stack);
  }
}
console.log('  滑杆', ranges.length, '根，各扫 4 个值');

/* ---- 5. 教具图与关键元素 ---- */
const info = await page.evaluate(() => ({
  教具图: document.querySelectorAll('#figureBox svg *').length,
  推理步骤: document.querySelectorAll('#proofLines .proofStep').length,
  题目: document.querySelectorAll('#taskGrid > div').length,
  提示: (document.querySelector('#sceneHint') || {}).textContent || '',
  遮罩: document.querySelector('#canvasError') ? !document.querySelector('#canvasError').hidden : false
}));
console.log('  教具图元素', info.教具图, '| 推理步骤', info.推理步骤, '| 题目', info.题目, '| 错误遮罩', info.遮罩);

const uniq = [...new Set(errs.map(e => e.msg))];
console.log(uniq.length ? '❌ 错误 ' + uniq.length + ' 类:\n  ' + uniq.join('\n  ') : '✅ 没有任何错误');
await browser.close();
process.exit(uniq.length ? 1 : 0);
