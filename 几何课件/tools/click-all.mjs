/* ============================================================
   点遍页面上的每一个按钮，看有没有抛错。
   这是外壳层的兜底验收：能抓到「引用了但没在 DOM 里建的元素」这类问题
   （例如 toast / helpModal 只写在 CSS 和代码里，元素本身漏建了）。

   用法：node tools/click-all.mjs <课件 URL>
   ============================================================ */
import { chromium } from 'playwright';

const url = process.argv[2];
const DEADLINE = 90000;                        // 总时限，超了就停
const SKIP = ['全屏', '导出', 'exit'];           // 无头环境里会挂住的按钮

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const problems = [];
page.on('pageerror', e => problems.push({ msg: e.message, stack: (e.stack || '').split('\n').slice(0, 4).join(' | ') }));

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1200);
console.log('加载后:', problems.length ? '有错误' : '无错误');

const btns = await page.$$('button');
const t0 = Date.now();
let clicked = 0;

for (let i = 0; i < btns.length; i++) {
  if (Date.now() - t0 > DEADLINE) { console.log('（到达时限，停止）'); break; }
  const label = await btns[i].evaluate(e => ((e.textContent || '').trim() || e.id || e.className).slice(0, 16));
  if (SKIP.some(s => label.includes(s))) { console.log('  跳过', label); continue; }
  const before = problems.length;
  try { await btns[i].click({ timeout: 1200, force: true }); } catch (e) { /* 点不到不算错 */ }
  await page.waitForTimeout(150);
  clicked++;
  if (problems.length > before) {
    console.log('  ✗ [' + label + '] ' + problems[problems.length - 1].stack);
  }
}

console.log('点过 ' + clicked + ' 个按钮');
const uniq = [...new Set(problems.map(p => p.msg))];
console.log(uniq.length ? '❌ 错误 ' + uniq.length + ' 类:\n  ' + uniq.join('\n  ') : '✅ 没有任何错误');
await browser.close();
process.exit(uniq.length ? 1 : 0);
