import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
for (const u of ['afe-1204','afe-1207']) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto('http://localhost:4180/dist/' + u + '.html', { waitUntil: 'load' });
  await p.waitForTimeout(900);
  const r = await p.evaluate(() => ({
    标签页标题: document.title,
    顶栏主标题: document.querySelector('.brand').textContent,
    顶栏副标题: document.querySelector('.sub').textContent,
    版本标签: document.querySelector('#verTag').textContent
  }));
  console.log(u, JSON.stringify(r, null, 1));
  await p.close();
}
await b.close();
