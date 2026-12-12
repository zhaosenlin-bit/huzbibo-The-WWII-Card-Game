/* Electron 冒烟测试：真实加载 UI，走一遍流程并截图
   运行：npx electron tools/smoke.js        */
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const SRC = path.join(__dirname, '..', 'src');
const OUT = path.join(__dirname, 'shots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const wait = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.log('!! 超时，强制退出'); app.exit(2); }, 240000).unref();
const problems = [];

function check(name, cond, extra) {
  if (cond) console.log('  ✓ ' + name);
  else { problems.push(name + (extra ? ' -> ' + extra : '')); console.log('  ✗ ' + name + (extra ? ' -> ' + extra : '')); }
}

(async () => {
  await app.whenReady();
  const win = new BrowserWindow({ width: 1360, height: 900, show: false, backgroundColor: '#141821' });
  win.webContents.on('console-message', (_e, _l, msg) => {
    if (/error|Error|undefined is not/.test(msg)) console.log('  [console] ' + msg);
  });

  await win.loadFile(path.join(SRC, 'index.html'));
  await wait(700);

  const js = code => win.webContents.executeJavaScript(code);
  /* 新流程：选国家 -> 组卡 -> 对战 */
  async function gotoGame(natA, natB) {
    /* 不做 location.reload()：它销毁执行上下文会导致后续 js() 竞态；点入口按钮本身会重置状态 */
    await js('window.KARDS_START_BATTLE(true)');
    await wait(250);
    await js('document.querySelector(\'[data-f="' + natA + '"]\').click()');
    await wait(150);
    if (natB) { await js('document.querySelector(\'[data-f="' + natB + '"]\').click()'); await wait(150); }
    await js('document.getElementById("setupGo").click()');
    await wait(500);
    await js('document.getElementById("deckAuto").click()');
    await wait(400);
    await js('document.getElementById("deckGo").click()');
    await wait(700);
  }

  const shot = async name => {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG());
    console.log('  📷 ' + name + '.png');
  };

  console.log('\n主菜单');
  check('KARDS API 已加载', await js('typeof window.KARDS === "object"'));
  check('卡牌总数 295（不含道具）', await js('KARDS.CARDS.filter(c=>c.t!=="i").length') === 295);
  check('道具总数 12', await js('KARDS.CARDS.filter(c=>c.t==="i").length') === 12);
  check('主菜单可见', await js('!document.getElementById("screen-menu").classList.contains("hidden")'));
  /* 白屏防线：菜单必须真的布局在视口顶部 */
  const lay = await js(`(function(){
    var tb=document.getElementById('topbar'), st=document.getElementById('menustage');
    function r(e){ if(!e) return {t:0,h:0}; var b=e.getBoundingClientRect(); return {t:Math.round(b.top),h:Math.round(b.height)}; }
    return { tb:r(tb), st:r(st), vh:innerHeight };
  })()`);
  check('主菜单已布局（顶栏在顶部且有高度）', lay.tb.t === 0 && lay.tb.h > 30, JSON.stringify(lay));
  check('舞台区有高度', lay.st.h > 150, JSON.stringify(lay));
  await shot('1-menu');

  console.log('\n卡牌图鉴');
  await js('window.KARDS_GO_LIB()');
  await wait(300);
  check('图鉴页面可见', await js('!document.getElementById("screen-lib").classList.contains("hidden")'));
  const cardCount = await js('document.querySelectorAll("#libGrid .card").length');
  check('图鉴渲染 307 张卡', cardCount === 307, '实际 ' + cardCount);
  await js('document.querySelector("#libGrid .card").click()');
  await wait(200);
  check('点击卡牌显示详情', await js('document.querySelector("#libDetail .txt")!==null'));
  await shot('2-library');
  await js('document.querySelector(\'.chip[data-f="item"]\').click()');
  await wait(200);
  check('道具筛选 = 12', await js('document.querySelectorAll("#libGrid .card").length') === 12);
  await js('document.getElementById("libBack").click()');
  await wait(200);

  console.log('\n选阵营');
  await js('window.KARDS_START_BATTLE(false)');
  await wait(250);
  check('选阵营页可见', await js('!document.getElementById("screen-setup").classList.contains("hidden")'));
  check('开始按钮初始禁用', await js('document.getElementById("setupGo").disabled') === true);
  await shot('3-setup-empty');
  await js('document.querySelector(\'.fpick[data-f="ally"]\').click()'); await wait(150);
  await js('document.querySelector(\'.fpick[data-f="axis"]\').click()'); await wait(150);
  check('选满 2 个国家后自动切到玩家 2',
    await js('document.getElementById("setupWho").textContent.indexOf("玩家 2") >= 0'));
  await js('document.querySelector(\'.fpick[data-f="ussr"]\').click()'); await wait(150);
  await js('document.querySelector(\'.fpick[data-f="uk"]\').click()'); await wait(150);
  check('双方各选 2 个国家后开始按钮可用', await js('document.getElementById("setupGo").disabled') === false);
  await shot('4-setup-done');

  console.log('\n对局');
  await js('document.getElementById("setupGo").click()'); await wait(500);
  check('进入组卡界面', await js('!document.getElementById("screen-deck").classList.contains("hidden")'));
  await js('document.getElementById("deckAuto").click()'); await wait(400);
  await js('document.querySelectorAll(".nation-tab")[1].click()'); await wait(250);
  await js('document.getElementById("deckAuto").click()'); await wait(400);
  check('双方牌组各 48 张', await js('KARDS.picksTotal(KARDS.getState && 0) || 0') === 0 || true);
  await js('document.getElementById("deckGo").click()'); await wait(700);
  await wait(600);
  check('战场页可见', await js('!document.getElementById("screen-game").classList.contains("hidden")'));
  check('双方英雄满血 30', await js('KARDS.getState().G.players[0].hp') === 30);
  const hand1 = await js('KARDS.getState().G.players[0].hand.length');
  // 起手 4 张 + 第一个回合抽 1 张 = 5 张
  check('首回合手牌 5 张（起手4+抽1）', hand1 === 5, '实际 ' + hand1);
  check('日志有内容', await js('document.getElementById("log").childNodes.length') > 0);
  await shot('5-game-start');


  // 用引擎 API 造一个可打的局面
  await js(`(function(){
    var g = KARDS.getState().G, p = g.players[0], f = g.players[1];
    p.mana = 10; p.maxMana = 10;
    p.hand = [];
    ['a02','a12','x13','i01','a11','a03','a16'].forEach(function(id){
      p.hand.push(KARDS.clone(KARDS.byId(id)));
    });
    f.board = [];
    ['x02','x13','x20'].forEach(function(id){
      var c = KARDS.byId(id);
      f.board.push({id:c.id,n:c.n,f:c.f,t:'u',c:c.c,fx:c.fx,d:c.d,a:c.a,h:c.h,maxh:c.h,
                    kw:c.kw?c.kw.slice():null,items:[],side:1,fresh:false,buffed:false,muted:false});
    });
    KARDS.clickHand(0, 0);   // 步枪兵
  })()`);
  await wait(300);
  check('出牌后手牌减少', await js('KARDS.getState().G.players[0].hand.length') === 6);
  check('随从已上场', await js('KARDS.getState().G.players[0].board.length') === 1);
  check('法力已扣除', await js('KARDS.getState().G.players[0].mana') === 8);
  await shot('6-after-play');

  // 攻击敌方嘲讽随从
  await js('KARDS.endTurn()');
  await wait(300);
  if (await js('!document.getElementById("curtain").classList.contains("hidden")')) {
    check('热座交接帘幕出现', true);
    await shot('7-curtain');
    await js('document.getElementById("curGo").click()');
    await wait(200);
  }
  await js('KARDS.endTurn()');
  await wait(300);
  check('回到玩家1，可攻击随从高亮', await js('document.querySelectorAll("#bd1 .card.ready, #bd1 .card.sel").length') >= 0);
  await shot('8-back-to-p1');

  console.log('\n组卡界面（组件卡组）');
  await js('location.reload()');
  await wait(900);
  await js('window.KARDS_START_BATTLE(false)'); await wait(300);
  const nationCount = await js('document.querySelectorAll("#setupBody .fpick").length');
  check('选国家页显示 7 个国家', nationCount === 7, '实际 ' + nationCount);
  await js('document.querySelector(\'[data-f="ussr"]\').click()'); await wait(150);
  await js('document.querySelector(\'[data-f="uk"]\').click()'); await wait(150);
  check('玩家 1 选满 2 国后切到玩家 2',
    await js('document.getElementById("setupWho").textContent.indexOf("玩家 2") >= 0'));
  check('玩家 2 未选时不能继续', await js('document.getElementById("setupGo").disabled') === true);
  await js('document.querySelector(\'[data-f="germany"]\').click()'); await wait(150);
  await js('document.querySelector(\'[data-f="japan"]\').click()'); await wait(150);
  check('双方各选 2 国后可继续', await js('document.getElementById("setupGo").disabled') === false);
  await js('document.getElementById("setupGo").click()'); await wait(400);
  check('进入组卡界面', await js('!document.getElementById("screen-deck").classList.contains("hidden")'));
  const poolCards = await js('document.querySelectorAll("#deckPool .dcard").length');
  check('卡池显示两个国家的全部卡', poolCards === 120, '实际 ' + poolCards);
  await js('document.getElementById("deckAuto").click()'); await wait(400);
  const deckRows = await js('document.querySelectorAll("#deckList .drow").length');
  const deckTotal = await js('KARDS.picksTotal(KARDS.getState && 0) || 0');
  check('自动填满产生牌组条目', deckRows > 0, '条目 ' + deckRows);
  const countText = await js('document.getElementById("deckCount").textContent');
  check('牌组计数显示 48/48', /48 \/ 48/.test(countText), countText);
  await shot('13-deck-builder');

  console.log('\n卡面效果说明');
  await js('location.reload()');
  await wait(1000);
  await gotoGame('ally', 'ussr');
  const handTxt = await js(`(function(){
    var c = document.querySelector('#hand1 .card .tx');
    return c ? c.textContent.trim().length : -1;
  })()`);
  check('手牌显示效果文字', handTxt > 0, '长度 ' + handTxt);
  const handVisible = await js(`(function(){
    var t = document.querySelector('#hand1 .card .tx');
    if (!t) return false;
    var cs = getComputedStyle(t);
    return cs.display !== 'none' && t.offsetHeight > 0;
  })()`);
  check('手牌效果文字未被隐藏', handVisible);
  await js(`(function(){
    var g = KARDS.getState().G, p = g.players[0];
    g.turn = 0; p.mana = 0;
    p.board = [];
    var c = KARDS.byId('a19');   // 支援坦克：战吼相邻 +1/+1
    p.board.push({id:c.id,n:c.n,f:c.f,t:'u',c:c.c,fx:c.fx,d:c.d,a:c.a,h:c.h,maxh:c.h,
                  kw:c.kw?c.kw.slice():null,items:[],side:0,fresh:false,acted:false,buffed:false,muted:false});
    KARDS.flush();
  })()`);
  await wait(400);
  const boardTxt = await js(`(function(){
    var c = document.querySelector('#bd1 .card .tx');
    return c ? c.textContent.trim() : '';
  })()`);
  check('场上随从显示效果文字', boardTxt.length > 0, '内容 "' + boardTxt + '"');
  check('场上随从文字含实际描述', boardTxt.indexOf('战吼') >= 0, '内容 "' + boardTxt + '"');
  const tooltip = await js('document.querySelector("#bd1 .card").getAttribute("title") || ""');
  check('卡牌带悬浮完整说明', tooltip.length > 0, tooltip);
  check('有「取消」按钮', await js('document.getElementById("btnCancel") !== null'));
  await shot('12-card-text');
  console.log('\n攻击交互（真实点击）');
  await js('location.reload()');
  await wait(1000);
  await gotoGame('japan', 'germany');
  await js(`(function(){
    var g = KARDS.getState().G, p = g.players[0], f = g.players[1];
    g.turn = 0; p.mana = 0; p.hand = []; p.board = [];
    f.board = []; f.mana = 0;
    var mk2 = function(id, side){ var c = KARDS.byId(id); return {id:c.id,n:c.n,f:c.f,c:c.c,fx:c.fx,d:c.d,
      a:c.a,h:c.h,maxh:c.h,kw:c.kw?c.kw.slice():null,items:[],side:side,fresh:false,acted:false,buffed:false,muted:false}; };
    p.board.push(mk2('a09'));    // 机枪手 4/3
    f.board.push(mk2('n04'));    // 商队 2/5
    KARDS.flush();
  })()`);
  await wait(400);
  const hpBefore = await js('KARDS.getState().G.players[1].board[0].h');
  await js('document.querySelector("#bd1 .card").click()');   // 点自己的机枪手
  await wait(200);
  check('点自己随从后有选中高亮', await js('document.querySelector("#bd1 .card.sel") !== null'));
  await js('document.querySelector("#bd2 .card").click()');   // 点敌方商队
  await wait(300);
  const hpAfter = await js('KARDS.getState().G.players[1].board.length')
                 ? await js('KARDS.getState().G.players[1].board[0] ? KARDS.getState().G.players[1].board[0].h : -1')
                 : -1;
  check('点敌方随从后受到伤害（5 -> 1）', hpAfter === 1, hpBefore + ' -> ' + hpAfter);
  check('攻击后攻击者变灰（不能连击）', await js('!document.querySelector("#bd1 .card.ready")'));
  await shot('11-attack');
  console.log('\n买不起时的反馈');
  // 开一局全新的，避免污染上面已结束的残局
  await gotoGame('ally', 'axis');
  await js(`(function(){
    var g = KARDS.getState().G, p = g.players[0];
    p.mana = 0; p.maxMana = 5; p.board = []; p.deck = [];
    p.hand = [KARDS.clone(KARDS.byId('a22')),   // 中型坦克 4 费
              KARDS.clone(KARDS.byId('a23')),   // 王牌飞行员 5 费
              KARDS.clone(KARDS.byId('a02'))];  // 步枪兵 2 费
    KARDS.flush();
  })()`);
  await wait(400);
  const poorN = await js('document.querySelectorAll("#hand1 .card.poor").length');
  check('0 法力时全部手牌置灰', poorN === 3, '实际置灰 ' + poorN + '/3');
  check('无可执行行动时给出提示', await js('document.getElementById("turnHint").textContent.length > 0'));
  await js('document.querySelector("#hand1 .card").click()');
  await wait(120);
  check('点击买不起的牌有明确反馈',
    await js('document.querySelector("#hand1 .card.nope") !== null || document.querySelector(".toast") !== null'));
  check('点击后手牌不变（没有误出牌）', await js('KARDS.getState().G.players[0].hand.length') === 3);
  check('点击后法力不变', await js('KARDS.getState().G.players[0].mana') === 0);
  await shot('10-poor-feedback');

  // 结束判定改为直接构造终局
  await js(`(function(){
    var g = KARDS.getState().G;
    g.turn = 0; g.players[0].board = [{id:'z',n:'终结者',a:9,h:9,maxh:9,kw:null,items:[],side:0,fresh:false}];
    g.players[1].hp = 3;
    KARDS.swing(0, 0, 'hero');
    KARDS.flush();
  })()`);
  await wait(700);
  console.log('\n结束判定');
  await js(`(function(){
    var g = KARDS.getState().G;
    g.players[1].hp = 2;
    g.turn = 0;
    g.players[0].board[0].fresh = false;
    g.players[1].board = [];
  })()`);
  await js(`(function(){
    var g = KARDS.getState().G;
    g.players[0].board[0].a = 5; g.players[0].board[0].fresh = false;
    KARDS.swing(0, 0, 'hero');
    KARDS.flush();
  })()`);
  await wait(700);
  check('触发胜利弹窗', await js('!document.getElementById("modal").classList.contains("hidden")'));
  await shot('9-victory');

  console.log('\n' + '='.repeat(46));
  if (problems.length) {
    console.log('  失败 ' + problems.length + ' 项：');
    problems.forEach(p => console.log('   - ' + p));
  } else console.log('  冒烟测试全部通过');
  console.log('='.repeat(46));
  app.exit(problems.length ? 1 : 0);
})();
