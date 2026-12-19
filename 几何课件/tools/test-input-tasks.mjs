/* ============================================================
   test-input-tasks.mjs —— 验证填空/数值解答题的判分逻辑
   ------------------------------------------------------------
   对每一道填空题做两件事：
     ① 填一个错答案 → 必须判错、并显示正确答案
     ② 填一个正确答案 → 必须判对
   用法: node tools/test-input-tasks.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');
const BASE = 'file:///' + path.join(HERE, '..', 'dist').replace(/\\/g, '/');

/* 从 spec 里取一道填空题的一个「正确答案写法」 */
function rightAnswer(t) {
  if (t.acceptText) return [].concat(t.acceptText)[0];
  if (typeof t.accept === 'number') return String(t.accept);
  if (Array.isArray(t.acceptValues)) return String(t.acceptValues[0]);
  if (Array.isArray(t.accept) && t.accept.length !== 2) return String(t.accept[0]);
  return null;
}

const targets = [];
for (const d of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, d, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const j = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const inputs = (j.course.tasks || []).filter(t => t.type === 'input');
  if (inputs.length) targets.push({ id: j.course.id, code: j.course.code, title: j.course.title, inputs });
}
if (!targets.length) { console.log('没有填空题'); process.exit(0); }

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
let bad = 0;

for (const c of targets) {
  for (const t of c.inputs) {
    const ok = rightAnswer(t);
    /* ① 错答案 */
    {
      const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
      await page.goto(BASE + '/' + c.id + '.html', { waitUntil: 'load', timeout: 45000 });
      await page.waitForTimeout(700);
      const res = await page.evaluate(() => {
        const inp = document.querySelector('.taskInput');
        if (!inp) return { err: '没有输入框' };
        inp.value = '-99999';
        const row = inp.parentElement;
        const btn = row.querySelector('.taskSubmit');
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const fb = row.parentElement.querySelector('.feedback');
        return { text: fb ? fb.textContent : '', cls: fb ? fb.className : '' };
      });
      const wrongOk = res.cls && res.cls.indexOf('bad') >= 0 && res.text.indexOf('不对') >= 0;
      const showsAnswer = res.text.indexOf('正确答案') >= 0;
      console.log((wrongOk ? '✓' : '✗') + ' ' + c.code + ' 填错判错 ' + (wrongOk ? '' : JSON.stringify(res)) +
        (showsAnswer ? '（并给出正确答案）' : '（⚠️ 没显示正确答案）'));
      if (!wrongOk || !showsAnswer) bad++;
      await page.close();
    }
    /* ② 正确答案 */
    {
      const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
      await page.goto(BASE + '/' + c.id + '.html', { waitUntil: 'load', timeout: 45000 });
      await page.waitForTimeout(700);
      const res = await page.evaluate((val) => {
        const inp = document.querySelector('.taskInput');
        if (!inp) return { err: '没有输入框' };
        inp.value = val;
        const row = inp.parentElement;
        row.querySelector('.taskSubmit').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const fb = row.parentElement.querySelector('.feedback');
        return { text: fb ? fb.textContent : '', cls: fb ? fb.className : '' };
      }, ok == null ? '' : ok);
      const rightOk = res.cls && res.cls.indexOf('bad') < 0 && res.text.indexOf('答对了') >= 0;
      console.log((rightOk ? '✓' : '✗') + ' ' + c.code + ' 填「' + ok + '」判对' + (rightOk ? '' : ' ' + JSON.stringify(res)));
      if (!rightOk) bad++;
      await page.close();
    }
  }
}

await browser.close();
console.log('\n填空题判分：' + (bad ? '✗ ' + bad + ' 个问题' : '✓ 全部正确'));
process.exit(bad ? 1 : 0);
