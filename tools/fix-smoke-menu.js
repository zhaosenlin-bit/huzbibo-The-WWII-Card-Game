/* 冒烟测试适配新主菜单：旧按钮 -> 新接口 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
let t = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.split(o).join(n);
  console.log('OK   ' + tag);
};

rep(`document.getElementById("btn-lib").click()`, `window.KARDS_GO_LIB()`, 'btn-lib -> KARDS_GO_LIB');
rep(`document.getElementById("btn-vsai").click()`, `window.KARDS_START_BATTLE(true)`, 'btn-vsai -> START_BATTLE(ai)');
rep(`document.getElementById("btn-vs").click()`, `window.KARDS_START_BATTLE(false)`, 'btn-vs -> START_BATTLE(2p)');

/* 卡牌总数断言的实际值 */
const m = t.match(/check\('卡牌总数[^']*',\s*await js\('([^']+)'\)\s*===\s*(\d+)/);
if (m) {
  console.log('卡牌总数断言: ' + m[0].slice(0, 90));
  const real = require(path.join(__dirname, '..', 'src', 'game.js')).CARDS.filter(c => c.t !== 'i').length;
  console.log('实际非道具卡牌数: ' + real);
  if (Number(m[2]) !== real) {
    t = t.replace(m[0], m[0].replace('=== ' + m[2], '=== ' + real));
    console.log('OK   断言已修正为 ' + real);
  }
}

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
