/* 用正则给 makePlayer 补统计字段（缩进不确定，正则更稳） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'game.js');
let t = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n');

// 找 makePlayer 的 return { ... }; 块
const re = /(function makePlayer\([^)]*\)\s*\{[\s\S]*?return\s*\{)([\s\S]*?)(\n\s*\};)/;
const m = t.match(re);
if (!m) { console.log('MISS 找不到 makePlayer'); process.exit(1); }
console.log('--- 现有 return 块 ---');
console.log(m[2]);

if (/cardsPlayed/.test(m[2])) {
  console.log('已有统计字段，跳过');
} else {
  const add = m[2].replace(/(\n)(\s*)(deck:\s*deck[^\n]*)/, '$1$2$3$1$2/* 本局统计：出牌数 / 道具数 / 造成伤害 */$1$2cardsPlayed: 0, itemsUsed: 0, dmgDealt: 0');
  t = t.replace(re, m[1] + add + m[3]);
  console.log('OK 统计字段已插入');
}
fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
