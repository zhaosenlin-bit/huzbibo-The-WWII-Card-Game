/* 修 index.html 的 tab 闭包 bug：var q 被所有闭包共享，循环后变成 2 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');

const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

rep(
"      tab.onclick = function () { deckTab = q; renderDeck(); };",
"      tab.onclick = (function (qq) { return function () { deckTab = qq; renderDeck(); }; })(q);",
'tab 闭包');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
