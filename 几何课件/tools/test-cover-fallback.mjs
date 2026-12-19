/* ============================================================
   test-cover-fallback.mjs —— 验证"图片取不到时不出现裂图标"
   ------------------------------------------------------------
   做法：加载站点页面，把所有 /images/ 请求掐断（模拟服务刚重启、
   封面取不到），然后数一遍还有几张裂图、有几个占位块。
   用法: node tools/test-cover-fallback.mjs
   ============================================================ */
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.SITE_BASE || 'http://localhost:4173';

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.route('**/images/**', r => r.abort());
await page.goto(BASE + '/', { waitUntil: 'load', timeout: 45000 });
await page.waitForTimeout(2500);

const r = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll('img')];
  const broken = imgs.filter(i => i.complete && i.naturalWidth === 0).length;
  return {
    卡片: document.querySelectorAll('.product-card').length,
    占位块: document.querySelectorAll('.cover-fallback').length,
    裂图: broken
  };
});
console.log('  卡片 ' + r.卡片 + ' 张');
console.log((r.裂图 ? '✗ ' : '✓ ') + '裂图 ' + r.裂图 + ' 张' + (r.裂图 ? '（不该有）' : '（0）'));
console.log((r.占位块 ? '✓ ' : '! ') + '占位块 ' + r.占位块 + ' 个');

await page.screenshot({ path: path.join(HERE, '..', 'shots', 'cover-fallback-test.png') });
await browser.close();
process.exit(r.裂图 ? 1 : 0);
