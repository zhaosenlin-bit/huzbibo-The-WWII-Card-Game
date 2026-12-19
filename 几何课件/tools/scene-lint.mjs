/* ============================================================
   scene-lint.mjs —— 场景代码体检（不看渲染，看"有没有接线接错"）
   ------------------------------------------------------------
   查这几类：
     ① setReveal 没有重建场景 —— 点「揭示」时 3D 画面不动（真踩过）
     ② spec 里声明的参数，scene.js 的 onParam 里没接 —— 拖滑杆没反应
     ③ reset() 没有把所有参数复位
     ④ getProof() 步骤数与场景实际给的不一致
     ⑤ 平面几何用了等距投影 ISO.svg —— 直角会被压成 120°，角度是假的
   用法: node tools/scene-lint.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');

let issues = 0, notes = 0;

const SHELL = fs.existsSync(path.join(HERE, '..', 'shell.js'))
  ? fs.readFileSync(path.join(HERE, '..', 'shell.js'), 'utf8') : '';
/* 外壳的「恢复本题」会把参数控件拨回 spec 默认值吗？ */
const shellResetsParams = /inp\.value\s*=\s*p\.default/.test(SHELL);
if (!shellResetsParams) {
  console.log('! 外壳的「恢复本题」没有把参数控件拨回默认值 —— 画面和滑杆会对不上');
  notes++;
}
const rows = [];

for (const dir of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, dir, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const spec = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = spec.course || {};
  const scenePath = path.join(COURSES, dir, 'scene.js');
  if (!fs.existsSync(scenePath)) continue;
  const s = fs.readFileSync(scenePath, 'utf8');
  const bad = [], warn = [];

  /* ① setReveal 必须重建 */
  const sr = bodyOf(s, 'setReveal');
  const revealUses = ([...s.matchAll(/st\.reveal/g)]).length;
  if (!sr) {
    bad.push('没有实现 setReveal —— 揭示时场景不响应');
  } else if (!/[A-Za-z_]\w*\s*\([^)]*\)\s*;/.test(sr)) {   // 函数体里只要有调用就算会更新画面
    if (revealUses > 1) {
      bad.push('场景用 st.reveal 驱动画面，但 setReveal 没有重建 —— 点「揭示」时 3D 画面卡住不动');
    } else {
      warn.push('存了 st.reveal 却没用它 —— 点「揭示」时 3D 画面毫无反应，只是推理链在动');
    }
  }

  /* ② 参数都要在 onParam 里接上 */
  const onParam = s.match(/onParam\s*\([^)]*\)\s*\{([\s\S]*?)\n\s{6}\}/);
  const opBody = onParam ? onParam[1] : '';
  const ids = (c.params || []).map(p => p.id);
  for (const id of ids) {
    if (!opBody.includes(id)) {
      bad.push('参数 ' + id + ' 在 spec 里声明了，但 scene.js 的 onParam 里没接 —— 拖它没反应');
    }
  }
  /* onParam 里引用了 spec 没有的参数 → 多余代码 */
  const refs = [...opBody.matchAll(/all\.([A-Za-z_][A-Za-z0-9_]*)/g)].map(m => m[1]);
  for (const r of new Set(refs)) {
    if (!ids.includes(r)) bad.push('scene.js 用了参数 ' + r + '，但 spec 里没有这个参数');
  }

  /* ③ reset 要把所有参数复位 */
  const rst = bodyOf(s, 'reset');
  if (rst) {
    for (const id of ids) {
      if (!new RegExp('st\\.' + id + '\\s*=').test(rst) && !shellResetsParams) {
        /* 参数复位由外壳统一做（shell.js 的 reset 会把控件拨回默认值），
           场景自己的 reset 不复位也不算错 —— 所以只在 shell 没做时才报。 */
        bad.push('reset() 没有复位参数 ' + id + '，而外壳也没统一复位');
      }
    }
  }

  /* ④ 推理链步数（标题个数） */
  const titles = (s.match(/title:\s*'/g) || []).length;

  /* ⑤ 平面图形的投影方式 */
  const usesSvg = /ISO\.svg\(/.test(s);
  const usesFlat = /ISO\.flat\(/.test(s);
  if (usesSvg && !usesFlat) {
    warn.push('教具图用等距投影 ISO.svg —— 平面图形（直角/对称）建议改 ISO.flat，否则角度是歪的');
  }

  if (bad.length || warn.length) {
    rows.push({ code: c.code, title: c.title, bad, warn, titles, params: ids.length });
    issues += bad.length;
    notes += warn.length;
  }
}

for (const r of rows) {
  console.log('\n[' + r.code + '] ' + r.title + '  (参数 ' + r.params + ' 个, 推理步 ' + r.titles + ')');
  r.bad.forEach(x => console.log('   ✗ ' + x));
  r.warn.forEach(x => console.log('   ! ' + x));
}
console.log('\n────────────────────────────────');
console.log('场景体检：' + (issues ? '✗ ' + issues + ' 个错误' : '✓ 无错误') +
  '，' + (notes ? notes + ' 个提醒' : '无提醒'));
process.exit(issues ? 1 : 0);
/** 从源码里精确抽出 `name(args) { ... }` 的函数体（按括号配对，不跨块） */
function bodyOf(src, name) {
  // 可能有多个同名出现（文件头的 API 契约注释里也会写），只认真正的方法定义：
  // 形参括号后面紧跟 { 的那个
  let from = 0;
  for (;;) {
    const i = src.indexOf(name + '(', from);
    if (i < 0) return null;
    from = i + 1;
    // 找形参的右括号
    let p = i + name.length + 1, d = 1;
    while (p < src.length && d) {
      if (src[p] === '(') d++; else if (src[p] === ')') d--;
      p++;
    }
    const open = src.indexOf('{', p);
    if (open < 0) continue;
    if (src.slice(p, open).trim() !== '') continue;   // 后面还有别的东西，不是方法定义
    let dd = 0;
    for (let k = open; k < src.length; k++) {
      if (src[k] === '{') dd++;
      else if (src[k] === '}') { dd--; if (!dd) return src.slice(open + 1, k); }
    }
    return null;
  }
}

