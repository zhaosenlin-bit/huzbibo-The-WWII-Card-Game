/* ============================================================
   check-content.mjs —— 内容自检（不看渲染，只看"写得对不对"）
   ------------------------------------------------------------
   查这几类问题：
     ① 选项重复 / 空选项 / 选项少于 2 个
     ② answer 索引越界
     ③ 解析为空或太短
     ④ **解析里找不到正确答案** —— 题干说 A、解析却在讲 B
     ⑤ 解析完全没提任何一个错项 —— 错项没有辨析，通常是解析偷懒
     ⑥ 每道题的答案都在同一个位置 —— 学生只要一直选 A
     ⑦ 内容里有形如 <x 的字符串 —— 渲染时会被浏览器当成 HTML 标签吃掉
     ⑧ 知识点列表为空 / 题目少于 3 道

   用法: node tools/check-content.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');

/* 只去掉已知标签：解析里有数学不等号（如 x < 11），用 <[^>]+> 会把内容误删 */
const strip = (s) => String(s == null ? '' : s)
  .replace(/<\/?(b|i|br|em|strong|u|sub|sup)\s*\/?>/gi, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, '');

/* 取一个选项的特征字：去掉标点，只留汉字数字字母 */
const signature = (s) => strip(s).replace(/[（）()，。、：；？！,.:;?!「」“”"'…—·\-\s]/g, '');

/* 特征字里有多少比例出现在解析中 */
const coverage = (opt, explain) => {
  const sig = signature(opt);
  if (!sig) return 1;
  let hit = 0;
  for (const ch of sig) if (explain.includes(ch)) hit++;
  return hit / sig.length;
};

let problems = 0;
let warn = 0;
const rows = [];

for (const dir of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, dir, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const spec = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = spec.course || {};
  const issues = [];
  const warns = [];

  if (!c.topics || !c.topics.length) issues.push('知识点列表为空');
  if (!c.tasks || c.tasks.length < 3) issues.push('题目少于 3 道');

  /* 潜在的 HTML 陷阱：内容里出现 <字母 会被 innerHTML 当成标签吃掉 */
  const rawText = JSON.stringify(c.tasks || []) + JSON.stringify(c.note || '') + JSON.stringify(c.strip || '');
  const badTag = rawText.match(/<(?!\/?(b|i|br|em|strong|u|sub|sup)\s*\/?>)[A-Za-z][^>]*>/);
  if (badTag) issues.push('内容里有 ' + badTag[0] + ' —— 渲染时会被当成 HTML 标签吃掉');

  const answerPositions = [];
  (c.tasks || []).forEach((t, i) => {
    const tag = '第' + (i + 1) + '题';
    const opts = t.options || [];
    const ex = strip(t.explain || '');
    /* 填空 / 数值解答题 */
    if (t.type === 'input') {
      const has = t.accept != null || t.acceptValues != null || t.acceptText != null;
      if (!has) bad.push(tag + '：填空题没有给出标准答案（accept / acceptValues / acceptText）');
      if (!ex) { bad.push(tag + '：解析为空'); return; }
      const vals = [];
      if (typeof t.accept === 'number') vals.push(t.accept);
      if (Array.isArray(t.acceptValues)) vals.push.apply(vals, t.acceptValues);
      if (Array.isArray(t.accept) && t.accept.length !== 2) vals.push.apply(vals, t.accept);
      if (vals.length) {
        const exN = ex.replace(/[−–—]/g, '-');   // 排版减号当成普通减号
        const shown = vals.some(v => {
          const forms = [String(v), v.toFixed(2), String(Math.round(v * 100) / 100)];
          return forms.some(f => exN.includes(f));
        });
        if (!shown) warns.push(tag + '：解析里没写出标准答案，学生对完答案不知道自己该填什么');
      }
      return;
    }
    if (opts.length < 2) { issues.push(tag + '：选项少于 2 个'); return; }
    if (opts.some(o => !strip(o))) issues.push(tag + '：有空选项');
    const uniq = new Set(opts.map(o => strip(o)));
    if (uniq.size !== opts.length) issues.push(tag + '：有重复选项');
    if (typeof t.answer !== 'number' || t.answer < 0 || t.answer >= opts.length) {
      issues.push(tag + '：answer 索引越界（' + t.answer + '）');
      return;
    }
    answerPositions.push(t.answer);
    if (!ex) { issues.push(tag + '：解析为空'); return; }
    if (ex.length < 25) warns.push(tag + '：解析偏短（' + ex.length + ' 字）');

    /* 解析里必须能认出正确答案 */
    const cov = coverage(opts[t.answer], ex);
    if (cov < 0.6) {
      issues.push(tag + '：解析没认出正确答案「' + strip(opts[t.answer]).slice(0, 18) + '」');
    }
    /* 错项要有辨析：至少一个错项在解析里被提到 */
    const wrongCov = opts
      .map((o, j) => (j === t.answer ? 2 : coverage(o, ex)))
      .some(v => v >= 0.6);
    if (!wrongCov && ex.length < 120) {
      warns.push(tag + '：解析没提任何错项（可能只讲了正确答案）');
    }
  });

  /* 答案位置是否全一样 */
  if (answerPositions.length >= 3 && new Set(answerPositions).size === 1) {
    warns.push('所有题目的答案都在第 ' + (answerPositions[0] + 1) + ' 个选项（学生一直选同一个就对了）');
  }

  if (issues.length || warns.length) {
    rows.push({ id: c.id, code: c.code, title: c.title, issues, warns });
    problems += issues.length;
    warn += warns.length;
  }
}

for (const r of rows) {
  console.log('\n[' + r.code + '] ' + r.title + '  (' + r.id + ')');
  r.issues.forEach(x => console.log('   ✗ ' + x));
  r.warns.forEach(x => console.log('   ! ' + x));
}

console.log('\n────────────────────────────────');
console.log('内容自检：' + (problems ? '✗ ' + problems + ' 个错误' : '✓ 无错误') +
  '，' + (warn ? warn + ' 个提醒' : '无提醒'));
process.exit(problems ? 1 : 0);
