/* ============================================================
   shuffle-answers.mjs —— 把每道题的正确答案打散到不同位置
   ------------------------------------------------------------
   为什么：原来 5 门课的答案全在第一个选项，学生一直点 A 就对了。
   改法：把正确选项挪到指定位置，其余选项保持相对顺序不变，
        解析里不出现"第一个"这类指位置的话就不会被改坏。
   用法: node tools/shuffle-answers.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');

// id -> 每道题答案要挪到第几个（0 起）
const PLAN = {
  'afe-1219': [2, 0, 1],
  'loc-1304': [1, 2, 0],
  'loc-1305': [2, 3, 0, 1],
  'loc-1306': [2, 0, 3, 1],
  'loc-1307': [1, 3, 0, 2]
};

// 解析里指位置的话，改成按内容指
const REWORD = {
  'loc-1307': {
    1: (s) => s.replace('选<b>第一个</b>。',
      '正确做法是<b>「过原图上每个点作对称轴的垂线，在垂线上等距取对称点，再按原图顺序连线」</b>那一种。')
  }
};

for (const dir of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, dir, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const spec = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = spec.course || {};
  const plan = PLAN[c.id];
  if (!plan) continue;

  (c.tasks || []).forEach((t, i) => {
    const target = plan[i];
    if (target == null || target === t.answer) return;
    const correct = t.options[t.answer];
    const others = t.options.filter((_, j) => j !== t.answer);
    const out = others.slice();
    out.splice(target, 0, correct);
    t.options = out;
    t.answer = target;
  });

  const rw = REWORD[c.id];
  if (rw) {
    (c.tasks || []).forEach((t, i) => {
      if (rw[i] && t.explain) t.explain = rw[i](t.explain);
    });
  }

  fs.writeFileSync(sp, JSON.stringify(spec, null, 2) + '\n', 'utf8');
  console.log('已打散：' + c.code + ' ' + c.title + '  答案位置 → ' +
    (c.tasks || []).map(t => t.answer + 1).join(','));
}
