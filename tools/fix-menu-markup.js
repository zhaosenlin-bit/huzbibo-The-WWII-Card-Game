/* 按行替换主菜单 markup（避开 CRLF/LF 差异） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
const lines = fs.readFileSync(F, 'utf8').split(/\r?\n/);

const start = lines.findIndex(l => l.indexOf('id="screen-menu"') >= 0);
if (start < 0) { console.log('MISS 找不到 screen-menu'); process.exit(1); }
// 找到该块的结束（缩进为 0 的 </div>）
let end = start;
for (let i = start + 1; i < lines.length; i++) {
  if (lines[i] === '</div>') { end = i; break; }
}
console.log('替换第 ' + (start + 1) + '~' + (end + 1) + ' 行');

const block = [
  '<div id="screen-menu" class="page hidden">',
  '  <div id="topbar" class="topbar"></div>',
  '  <div class="menu-body">',
  '    <nav id="sidenav" class="sidenav"></nav>',
  '    <div id="menustage" class="menustage"></div>',
  '  </div>',
  '</div>',
  '',
  '<div id="screen-meta" class="page hidden">',
  '  <div class="page-head">',
  '    <button class="btn" id="metaBack">← 主菜单</button>',
  '    <h2 id="metahead">我的卡牌</h2><div class="spacer"></div>',
  '  </div>',
  '  <div id="metabody" class="metabody"></div>',
  '</div>'
];

lines.splice(start, end - start + 1, ...block);
fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('完成。');
