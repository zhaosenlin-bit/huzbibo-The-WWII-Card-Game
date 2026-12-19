/* css-balance.mjs —— 找出 CSS 里括号不配对的位置
   用法: node tools/css-balance.mjs <file.css>
   背景: 有个 CSS 文件少了一个 }，导致后面新加的规则被解析器吞掉
        （规则看着在文件里，浏览器却不认）。 */
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('用法: node tools/css-balance.mjs <file.css>'); process.exit(1); }
const t = fs.readFileSync(file, 'utf8');

let depth = 0, inComment = false, inStr = null;
const opens = [];
const lineOf = (idx) => t.slice(0, idx).split('\n').length;

for (let i = 0; i < t.length; i++) {
  const ch = t[i], nx = t[i + 1];
  if (inComment) { if (ch === '*' && nx === '/') { inComment = false; i++; } continue; }
  if (inStr) { if (ch === '\\') { i++; continue; } if (ch === inStr) inStr = null; continue; }
  if (ch === '/' && nx === '*') { inComment = true; i++; continue; }
  if (ch === '"' || ch === "'") { inStr = ch; continue; }
  if (ch === '{') { depth++; opens.push({ line: lineOf(i), depth }); }
  if (ch === '}') {
    depth--;
    if (depth < 0) { console.log('第 ' + lineOf(i) + ' 行：多了一个 }'); depth = 0; }
    if (depth === 0) opens.length = 0;
  }
}
console.log('最终深度: ' + depth + (depth === 0 ? '（配对）' : '（**不配对，有 ' + depth + ' 个 { 没闭合**）'));
if (depth > 0) {
  console.log('没闭合的 { 在这些行：');
  opens.slice(-depth).forEach(o => console.log('  第 ' + o.line + ' 行'));
}
process.exit(depth === 0 ? 0 : 1);
