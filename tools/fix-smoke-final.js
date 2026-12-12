/* 修 smoke.js：去掉重复 reload、修正组卡专项测试的期望 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

// 1) 买不起反馈场景：gotoGame 内部已 reload，这里不用再 reload
rep(
`  // 开一局全新的，避免污染上面已结束的残局
  await js('location.reload()');
  await wait(1000);
  await gotoGame('ally', 'axis');`,
`  // 开一局全新的，避免污染上面已结束的残局（gotoGame 内部会 reload）
  await gotoGame('ally', 'axis');`,
'去掉重复 reload');

// 2) 组卡专项：选满 2 国会自动切到玩家 2，测试要接着为玩家 2 再选 2 个
rep(
`  await js('document.querySelector(\\'.fpick[data-f="ussr"]\\').click()'); await wait(150);
  await js('document.querySelector(\\'.fpick[data-f="uk"]\\').click()'); await wait(150);
  const goEnabled = await js('document.getElementById("setupGo").disabled') === false;
  check('选满 2 个国家后可继续', goEnabled);
  await js('document.querySelector(\\'.fpick[data-f="germany"]\\').click()'); await wait(150);
  const stillTwo = await js('document.getElementById("setupGo").disabled') === false;
  check('超过 2 个国家时按钮仍可用（当前玩家已满会提示）', stillTwo);`,
`  await js('document.querySelector(\\'.fpick[data-f="ussr"]\\').click()'); await wait(150);
  await js('document.querySelector(\\'.fpick[data-f="uk"]\\').click()'); await wait(150);
  check('玩家 1 选满 2 国后切到玩家 2',
    await js('document.getElementById("setupWho").textContent.indexOf("玩家 2") >= 0'));
  check('玩家 2 未选时不能继续', await js('document.getElementById("setupGo").disabled') === true);
  await js('document.querySelector(\\'.fpick[data-f="germany"]\\').click()'); await wait(150);
  await js('document.querySelector(\\'.fpick[data-f="japan"]\\').click()'); await wait(150);
  check('双方各选 2 国后可继续', await js('document.getElementById("setupGo").disabled') === false);`,
'组卡专项测试期望');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
