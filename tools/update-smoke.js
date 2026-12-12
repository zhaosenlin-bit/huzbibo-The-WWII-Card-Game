/* 更新冒烟测试：适配「选2个国家 -> 组卡 -> 对战」新流程 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* 1) 所有「选阵营 -> 直接进游戏」的流程改成「选2国家 -> 组卡 -> 对战」 */
const helper = `
  /* 新流程：选国家 -> 组卡 -> 对战 */
  async function gotoGame(natA, natB) {
    await js('location.reload()');
    await wait(900);
    await js('document.getElementById("btn-vsai").click()');
    await wait(250);
    await js('document.querySelector(\\'[data-f="' + natA + '"]\\').click()');
    await wait(150);
    if (natB) { await js('document.querySelector(\\'[data-f="' + natB + '"]\\').click()'); await wait(150); }
    await js('document.getElementById("setupGo").click()');
    await wait(500);
    await js('document.getElementById("deckAuto").click()');
    await wait(400);
    await js('document.getElementById("deckGo").click()');
    await wait(700);
  }
`;

rep(`  const js = code => win.webContents.executeJavaScript(code);`,
`  const js = code => win.webContents.executeJavaScript(code);${helper}`,
'注入 gotoGame 辅助函数');

/* 2) 原本的「选阵营 -> 开始对战」段落替换成新流程 */
rep(`  await js('document.getElementById("btn-vsai").click()'); await wait(250);
  await js('document.querySelector(\\'.fpick[data-f="ally"]\\').click()'); await wait(200);
  await js('document.getElementById("setupGo").click()'); await wait(700);`,
`  await gotoGame('ally', 'ussr');`,
'主流程改用 gotoGame');

/* 3) 其它直接点 setupGo 的地方也替换 */
rep(`  await js('document.getElementById("btn-vsai").click()'); await wait(250);
  await js('document.querySelector(\\'.fpick[data-f="ally"]\\').click()'); await wait(200);
  await js('document.getElementById("setupGo").click()'); await wait(600);`,
`  await gotoGame('ussr', 'uk');`,
'买不起反馈场景');

rep(`  await js('document.getElementById("btn-vsai").click()'); await wait(250);
  await js('document.querySelector(\\'.fpick[data-f="ally"]\\').click()'); await wait(200);
  await js('document.getElementById("setupGo").click()'); await wait(700);
  await js(\`(function(){`,
`  await gotoGame('japan', 'germany');
  await js(\`(function(){`,
'卡面文字场景');

rep(`  await js('document.getElementById("btn-vsai").click()'); await wait(250);
  await js('document.querySelector(\\'.fpick[data-f="ally"]\\').click()'); await wait(200);
  await js('document.getElementById("setupGo").click()'); await wait(700);
  await js(\`(function(){
    var g = KARDS.getState().G, p = g.players[0], f = g.players[1];`,
`  await gotoGame('ally', 'axis');
  await js(\`(function(){
    var g = KARDS.getState().G, p = g.players[0], f = g.players[1];`,
'攻击交互场景');

/* 4) 新增：组卡界面专项测试 */
rep(`  console.log('\\n卡面效果说明');`,
`  console.log('\\n组卡界面（组件卡组）');
  await js('location.reload()');
  await wait(900);
  await js('document.getElementById("btn-vs").click()'); await wait(300);
  const nationCount = await js('document.querySelectorAll("#setupBody .fpick").length');
  check('选国家页显示 7 个国家', nationCount === 7, '实际 ' + nationCount);
  await js('document.querySelector(\\'[data-f="ussr"]\\').click()'); await wait(150);
  await js('document.querySelector(\\'[data-f="uk"]\\').click()'); await wait(150);
  const goEnabled = await js('document.getElementById("setupGo").disabled') === false;
  check('选满 2 个国家后可继续', goEnabled);
  await js('document.querySelector(\\'[data-f="germany"]\\').click()'); await wait(150);
  const stillTwo = await js('document.getElementById("setupGo").disabled') === false;
  check('超过 2 个国家时按钮仍可用（当前玩家已满会提示）', stillTwo);
  await js('document.getElementById("setupGo").click()'); await wait(400);
  check('进入组卡界面', await js('!document.getElementById("screen-deck").classList.contains("hidden")'));
  const poolCards = await js('document.querySelectorAll("#deckPool .dcard").length');
  check('卡池显示两个国家的全部卡', poolCards === 120, '实际 ' + poolCards);
  await js('document.getElementById("deckAuto").click()'); await wait(400);
  const deckRows = await js('document.querySelectorAll("#deckList .drow").length');
  const deckTotal = await js('KARDS.picksTotal(KARDS.getState && 0) || 0');
  check('自动填满产生牌组条目', deckRows > 0, '条目 ' + deckRows);
  const countText = await js('document.getElementById("deckCount").textContent');
  check('牌组计数显示 48/48', /48 \\/ 48/.test(countText), countText);
  await shot('13-deck-builder');

  console.log('\\n卡面效果说明');`,
'组卡界面专项测试');

fs.writeFileSync(F, t, 'utf8');
console.log('\n完成。');
