/* 交互验收：走一遍「揭示」三步，再切到 SSA 看反例，每步截图 + 像素统计 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const url = process.argv[2] || 'http://localhost:4180/dist/afe-1207.html';
const outDir = process.argv[3] || 'D:/my_know/游戏/逆反项目/out/geo-shots';
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e.message || e)));

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1800);

async function stats() {
  return await page.evaluate(() => {
    const c = document.querySelector('#scene');
    const W = 240, H = Math.max(1, Math.round(W * c.height / c.width));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.drawImage(c, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    const bg = [d[0], d[1], d[2]];
    let diff = 0, colored = 0, blue = 0, copper = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gg = d[i + 1], b = d[i + 2];
      if (Math.abs(r - bg[0]) + Math.abs(gg - bg[1]) + Math.abs(b - bg[2]) > 24) diff++;
      if (Math.max(r, gg, b) - Math.min(r, gg, b) > 26) colored++;
      if (b > r + 22 && b > gg + 10) blue++;
      if (r > b + 22 && r > gg + 18) copper++;
    }
    const n = d.length / 4;
    return { 非背景: +(diff / n * 100).toFixed(2), 彩色: +(colored / n * 100).toFixed(2), 蓝像素: blue, 铜像素: copper };
  });
}
async function shot(name) {
  await page.screenshot({ path: `${outDir}/${name}.png` });
  const st = await page.evaluate(() => {
    const s = window.__scene;
    return {
      按钮: (document.querySelector('#revealBtn') || {}).textContent,
      reveal: s ? s.debugState().reveal : null,
      标记可见: s ? s.debugState().marksVisible : null,
      g2位置: s ? s.debugState().g2 : null
    };
  });
  const s2 = await stats();
  console.log(name.padEnd(18), JSON.stringify(s2), JSON.stringify(st));
  return s2;
}

await shot('01-初始-SSS');

// 揭示三步
for (let i = 1; i <= 3; i++) {
  await page.click('#revealBtn');
  await page.waitForTimeout(1200);
  await shot('0' + (i + 1) + '-揭示第' + i + '步');
}

// 换一种参数/预设（按课而不同）
const hasCrit = await page.$('#p_crit') !== null;
if (hasCrit) {
  await page.selectOption('#p_crit', 'SSA');
  await page.waitForTimeout(900);
  await shot('05-切到SSA');
  for (let i = 1; i <= 3; i++) {
    await page.click('#revealBtn');
    await page.waitForTimeout(1100);
    await shot('0' + (5 + i) + '-SSA-揭示' + i);
  }
} else {
  // 没有下拉选择器的课：改角度（找一个钝角），再点预设按钮换底
  const angA = await page.$('#p_angA');
  if (angA) {
    await angA.evaluate((el) => { el.value = '110'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.waitForTimeout(700);
    await shot('05-改成钝角');
  }
  const presets = await page.$$('#presetbar button');
  if (presets.length > 2) {
    for (let i = 0; i < Math.min(3, presets.length); i++) {
      await presets[i].click();
      // 换底后把揭示重新走一遍，才看得到「底换了、高也换了」
      for (let k = 0; k < 3; k++) { await page.click('#revealBtn'); await page.waitForTimeout(250); }
      await page.waitForTimeout(700);
      await shot('0' + (6 + i) + '-预设' + (i + 1));
    }
  }
}

// 推理面板
await page.click('[data-side="proof"]');
await page.waitForTimeout(500);
await shot('09-推理面板');

// 题目面板
await page.click('[data-side="question"]');
await page.waitForTimeout(400);
await shot('10-题目面板');

console.log('页面错误:', errors.length ? errors : '无');
await browser.close();
