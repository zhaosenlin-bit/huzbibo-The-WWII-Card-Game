/* 诊断：加载课件页面，报告页面错误、控制台错误、canvas 实际尺寸与像素统计 */
import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:4180/dist/afe-1207.html';
const shot = process.argv[3] || '';

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const errors = [], logs = [];
page.on('pageerror', e => errors.push(String(e.message || e)));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('requestfailed', r => logs.push('REQFAIL ' + r.url().slice(0, 160) + ' ' + (r.failure()?.errorText || '')));

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(3000);

const diag = await page.evaluate(() => {
  const c = document.querySelector('#scene');
  const r = c ? c.getBoundingClientRect() : null;
  const err = document.querySelector('#canvasError');
    let nonBlank = null;
    let pixels = null;
    if (c && c.width && c.height) {
      try {
        // 像素统计：数一数跟背景色不同的像素占比，判定“不是空白图”
        const cv = document.createElement('canvas');
        const W = 220, H = Math.max(1, Math.round(W * c.height / c.width));
        cv.width = W; cv.height = H;
        const g2 = cv.getContext('2d');
        g2.drawImage(c, 0, 0, W, H);
        const d = g2.getImageData(0, 0, W, H).data;
        const bg = [d[0], d[1], d[2]];
        let diff = 0, colored = 0;
        for (let i = 0; i < d.length; i += 4) {
          const dr = Math.abs(d[i] - bg[0]), dg = Math.abs(d[i + 1] - bg[1]), db = Math.abs(d[i + 2] - bg[2]);
          if (dr + dg + db > 24) diff++;
          if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 26) colored++;
        }
        pixels = { 取样: W + 'x' + H, 非背景像素比: +(diff / (d.length / 4) * 100).toFixed(2), 有彩色像素比: +(colored / (d.length / 4) * 100).toFixed(2) };
      } catch (e) { pixels = { 取样失败: e.message }; }
    try {
      const g = c.getContext('webgl2') || c.getContext('webgl');
      nonBlank = g ? '有 webgl 上下文' : '无 webgl 上下文';
    } catch (e) { nonBlank = '取上下文失败:' + e.message; }
  }
  return {
    hasCanvas: !!c,
    canvasAttr: c ? { w: c.width, h: c.height } : null,
    canvasCss: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null,
    errorText: err ? (err.hidden ? '(隐藏)' : err.textContent) : '(无 canvasError 元素)',
    webgl: nonBlank,
    pixels,
    hasTHREE: typeof window.THREE !== 'undefined',
    hasScene: typeof window.COURSE_SCENE !== 'undefined',
    gridChildren: document.querySelector('#main') ? document.querySelector('#main').children.length : 0,
    gridCols: document.querySelector('#main') ? getComputedStyle(document.querySelector('#main')).gridTemplateColumns : ''
  };
});

console.log('URL      ', url);
console.log('诊断      ', JSON.stringify(diag, null, 2));
console.log('页面错误  ', errors.length ? errors : '无');
console.log('控制台    ', logs.length ? logs.slice(0, 10) : '无');

if (shot) { await page.screenshot({ path: shot }); console.log('截图 ->', shot); }
await browser.close();
