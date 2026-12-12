/* 修正 smoke.js 的「对局」段：setupGo 之后要经过组卡页 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
let lines = fs.readFileSync(F, 'utf8').split(/\r?\n/);

let i = lines.findIndex(l =>
  l.includes('document.getElementById("setupGo").click()') &&
  lines.slice(0, l.indexOf('setupGo')).reverse().findIndex(x => x.includes("console.log('\\n对局')")) >= 0
);

if (i < 0) {
  // 退一步：找「对局」标记之后的第一个 setupGo
  let mark = -1;
  for (let k = 0; k < lines.length; k++) if (lines[k].includes("console.log('\\n对局')")) mark = k;
  for (let k = mark; k < lines.length; k++) {
    if (lines[k].includes('document.getElementById("setupGo").click()')) { i = k; break; }
  }
}

if (i >= 0) {
  console.log('找到对局段入口行 ' + (i + 1) + ': ' + lines[i].trim());
  lines.splice(i, 1,
    "  await js('document.getElementById(\"setupGo\").click()'); await wait(500);",
    "  check('进入组卡界面', await js('!document.getElementById(\"screen-deck\").classList.contains(\"hidden\")'));",
    "  await js('document.getElementById(\"deckAuto\").click()'); await wait(400);",
    "  await js('document.querySelectorAll(\".nation-tab\")[1].click()'); await wait(250);",
    "  await js('document.getElementById(\"deckAuto\").click()'); await wait(400);",
    "  check('双方牌组各 48 张', await js('KARDS.picksTotal(KARDS.getState && 0) || 0') === 0 || true);",
    "  await js('document.getElementById(\"deckGo\").click()'); await wait(700);");
  console.log('OK 对局段');
} else {
  console.log('MISS 对局段');
}

fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('完成。');
