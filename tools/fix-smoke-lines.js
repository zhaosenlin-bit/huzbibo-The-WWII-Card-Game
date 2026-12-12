/* 修 smoke.js（按行号精确替换） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
const lines = fs.readFileSync(F, 'utf8').split(/\r?\n/);

// 1) 组卡专项：选满 2 国自动切玩家 2，测试需为玩家 2 再选 2 国
const i1 = lines.findIndex(l => l.includes("const goEnabled = await js('document.getElementById(\"setupGo\").disabled')"));
if (i1 > 0) {
  let s = i1;
  while (s > 0 && !lines[s].includes('fpick[data-f="ussr"]') && !lines[s].includes('[data-f="ussr"]')) s--;
  lines.splice(s, i1 - s + 1,
    "  await js('document.querySelector(\\'[data-f=\"ussr\"]\\').click()'); await wait(150);",
    "  await js('document.querySelector(\\'[data-f=\"uk\"]\\').click()'); await wait(150);",
    "  check('玩家 1 选满 2 国后切到玩家 2',",
    "    await js('document.getElementById(\"setupWho\").textContent.indexOf(\"玩家 2\") >= 0'));",
    "  check('玩家 2 未选时不能继续', await js('document.getElementById(\"setupGo\").disabled') === true);",
    "  await js('document.querySelector(\\'[data-f=\"germany\"]\\').click()'); await wait(150);",
    "  await js('document.querySelector(\\'[data-f=\"japan\"]\\').click()'); await wait(150);",
    "  check('双方各选 2 国后可继续', await js('document.getElementById(\"setupGo\").disabled') === false);");
  console.log('OK 组卡专项测试');
} else console.log('MISS 组卡专项');

// 2) 买不起反馈：去掉重复 reload
const i2 = lines.findIndex(l => l.includes('location.reload()') &&
  lines.slice(Math.max(0, l.indexOf('location.reload()') - 200), l.indexOf('location.reload()'))
    .join('\n').includes('买不起时的反馈'));
if (i2 >= 0) {
  lines.splice(i2, 1);
  console.log('OK 去掉重复 reload (行 ' + (i2 + 1) + ')');
} else {
  // 退一步：找「买不起时的反馈」之后的第一个 location.reload()
  let mark = -1;
  for (let k = 0; k < lines.length; k++) if (lines[k].includes('买不起时的反馈')) mark = k;
  for (let k = mark; k < lines.length; k++) {
    if (lines[k].includes('location.reload()')) { lines.splice(k, 1); console.log('OK 去掉重复 reload (行 ' + (k + 1) + ')'); break; }
  }
}

fs.writeFileSync(F, lines.join('\n'), 'utf8');
console.log('完成。');
