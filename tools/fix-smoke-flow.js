/* 修正 smoke.js 的选阵营/对局流程以适配新 UI */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
const lines = fs.readFileSync(F, 'utf8').split(/\r?\n/);

// 1) 卡牌总数断言：307 含道具，不含道具是 295
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("check('卡牌总数 307'")) {
    lines[i] = "  check('卡牌总数 295（不含道具）', await js('KARDS.CARDS.filter(c=>c.t!==\"i\").length') === 295);";
    console.log('OK 卡牌总数断言');
  }
}

// 2) 选阵营段：玩家1 选 2 个 -> 自动切换 -> 玩家2 选 2 个
const iSel = lines.findIndex(l => l.includes('check(\'双方选完后开始按钮可用\''));
if (iSel > 0) {
  // 往上找点击 ally / axis 的两行
  let s = iSel;
  while (s > 0 && !lines[s].includes('fpick[data-f="ally"]')) s--;
  const block = [
    "  await js('document.querySelector(\\'.fpick[data-f=\"ally\"]\\').click()'); await wait(150);",
    "  await js('document.querySelector(\\'.fpick[data-f=\"axis\"]\\').click()'); await wait(150);",
    "  check('选满 2 个国家后自动切到玩家 2',",
    "    await js('document.getElementById(\"setupWho\").textContent.indexOf(\"玩家 2\") >= 0'));",
    "  await js('document.querySelector(\\'.fpick[data-f=\"ussr\"]\\').click()'); await wait(150);",
    "  await js('document.querySelector(\\'.fpick[data-f=\"uk\"]\\').click()'); await wait(150);",
    "  check('双方各选 2 个国家后开始按钮可用', await js('document.getElementById(\"setupGo\").disabled') === false);"
  ];
  lines.splice(s, iSel - s + 1, ...block);
  console.log('OK 选阵营段');
}

// 3) 对局段：setupGo -> 组卡页 -> 组牌 -> 对战
const iGo = lines.findIndex(l => l.includes("await js('document.getElementById(\"setupGo\").click()'); await wait(600);"));
if (iGo > 0) {
  lines.splice(iGo, 1,
    "  await js('document.getElementById(\"setupGo\").click()'); await wait(500);",
    "  check('进入组卡界面', await js('!document.getElementById(\"screen-deck\").classList.contains(\"hidden\")'));",
    "  await js('document.getElementById(\"deckAuto\").click()'); await wait(400);",
    "  await js('document.querySelectorAll(\".nation-tab\")[1].click()'); await wait(250);",
    "  await js('document.getElementById(\"deckAuto\").click()'); await wait(400);",
    "  await js('document.getElementById(\"deckGo\").click()'); await wait(700);");
  console.log('OK 对局段');
}

fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('完成。');
