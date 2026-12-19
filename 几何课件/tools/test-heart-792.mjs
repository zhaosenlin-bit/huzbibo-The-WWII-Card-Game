/* 验证 afe-792 的心脏知识卡：能不能打开、注释有没有换上去、有没有报错 */
import { chromium } from 'playwright';

const URL = 'http://localhost:4173/courseware/afe-792.html';
const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + String(e.message).slice(0, 140)));
page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });

await page.goto(URL, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(6000);

const has = await page.evaluate(() => ({
  title: document.title,
  hasKnowledge: !!document.querySelector('.knowledge-panel'),
  canvas: !!document.querySelector('canvas')
}));
console.log('标题:', has.title);
console.log('知识卡面板:', has.hasKnowledge ? '有' : '无', '| canvas:', has.canvas ? '有' : '无');

/* 点一个心脏结构，看注释 */
/* 先切到「探索结构」，结构热点才会出现 */
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').trim() === '探索结构');
  if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});
await page.waitForTimeout(2500);

const picked = await page.evaluate(() => {
  const cand = [...document.querySelectorAll('button,[role=button],label,div,span')]
    .filter(e => /^(右心房|主动脉|肺动脉|左心室)$/.test((e.textContent || '').trim()));
  const hit = cand.find(e => e.onclick || e.getAttribute('role') === 'button' || e.tagName === 'BUTTON' || e.tagName === 'LABEL') || cand[0];
  if (!hit) return null;
  hit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return (hit.textContent || '').trim();
});
console.log('选中的结构:', picked || '没找到热点');
await page.waitForTimeout(1500);

const card = await page.evaluate(() => {
  const p = document.querySelector('.knowledge-panel');
  if (!p) return null;
  const dts = [...p.querySelectorAll('dt')].map(d => d.textContent.trim());
  const dds = [...p.querySelectorAll('dd')].map(d => d.textContent.trim());
  const h2 = p.querySelector('h2');
  const mc = p.querySelector('.misconception');
  const qq = p.querySelector('.quick-question');
  return { name: h2 ? h2.textContent.trim() : '', dts, dds, misconception: mc ? mc.textContent.trim() : '', q: qq ? qq.textContent.trim() : '' };
});
if (card) {
  console.log('\n=== 知识卡 ===');
  console.log('标题:', card.name);
  card.dts.forEach((t, i) => console.log('  ' + t + '：' + card.dds[i]));
  console.log('  易错点：' + card.misconception);
  console.log('  自测：' + card.q);
} else {
  console.log('没抓到知识卡');
}

await page.screenshot({ path: 'D:/my_know/游戏/逆反项目/几何课件/shots/heart-792.png' });
console.log('\n报错 ' + errs.length + ' 条');
errs.slice(0, 6).forEach(e => console.log('  ' + e));
await browser.close();
