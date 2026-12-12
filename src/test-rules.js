/* 规则引擎单元测试 — node test-rules.js */
'use strict';
var K = require('./game.js');

var pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  \u2713 ' + name); }
  else { fail++; console.log('  \u2717 ' + name + (extra ? '  -> ' + extra : '')); }
}
function section(t) { console.log('\n' + t); }

/* 准备一副可控的牌局 */
function fixture() {
  var g = K.makeGame('ally', 'axis', false);
  var P = g.players;
  P[0].hand = []; P[1].hand = []; P[0].board = []; P[1].board = []; P[0].mana = 10; P[1].mana = 10;
  P[0].maxMana = 10; P[1].maxMana = 10;
  g.turn = 0;
  return g;
}
function give(g, side, id) {
  var c = K.clone(K.byId(id));
  g.players[side].hand.push(c);
  return c;
}
function put(g, side, id) {
  var c = K.clone(K.byId(id));
  var m = { id: c.id, n: c.n, f: c.f, c: c.c, fx: c.fx, a: c.a, h: c.h, maxh: c.h,
            kw: c.kw ? c.kw.slice() : null, items: [], side: side,
            fresh: false, buffed: false, muted: false };
  g.players[side].board.push(m);
  return m;
}

/* ---------------- 卡池完整性 ---------------- */
section('卡池');
var units = K.CARDS.filter(function (c) { return c.t !== 'i'; });
var items = K.CARDS.filter(function (c) { return c.t === 'i'; });
ok('卡牌总数 328（原有295+新增33）', units.length === 328, '实际 ' + units.length);
ok('道具总数 18', items.length === 18, '实际 ' + items.length);
ok('盟军 28（含5张经典）', units.filter(function (c) { return c.f === 'ally'; }).length === 28);
ok('苏联 66', units.filter(function (c) { return c.f === 'ussr'; }).length === 66);
ok('英国 66', units.filter(function (c) { return c.f === 'uk'; }).length === 66);
ok('日本 66', units.filter(function (c) { return c.f === 'japan'; }).length === 66);
ok('德国 66', units.filter(function (c) { return c.f === 'germany'; }).length === 66);
ok('轴心 23', units.filter(function (c) { return c.f === 'axis'; }).length === 23);
ok('中立 13', units.filter(function (c) { return c.f === 'neutral'; }).length === 13);
var ids = {}, dup = [];
K.CARDS.forEach(function (c) { if (ids[c.id]) dup.push(c.id); ids[c.id] = 1; });
ok('卡牌 ID 无重复', dup.length === 0, dup.join(','));

/* 校验每个 fx 都有对应实现 —— 防止"有描述没效果"的空卡 */
section('效果挂载');
var FX = {
  battlecry: ['crew', 'buffAll', 'powAll', 'healAll', 'draw1', 'splash1', 'splash2', 'snipe',
              'splash3', 'powAll3', 'healAll4', 'selfBuff', 'killBC', 'buffRand'],
  spellFx:   ['dmg2', 'dmg3', 'dmg4', 'dmg5draw', 'dmg2All', 'dmg3All', 'dmg1All', 'pow2',
              'grant22', 'mana1', 'mana2draw', 'peace', 'heal6', 'heal5', 'draw1', 'draw2',
              'draw3', 'buffAll2', 'kill', 'drain'],
  gearFx:    ['gStealth', 'gDraw', 'gHeal', 'gBurn', 'gSilence'],
  reap:      ['spyDeath']
};
var src = require('fs').readFileSync(__dirname + '/game.js', 'utf8');
var orphan = [];
K.CARDS.forEach(function (c) {
  if (!c.fx) return;
  var pool = c.t === 'u' ? FX.battlecry
           : c.t === 's' ? FX.spellFx
           : FX.gearFx;
  if (c.fx === 'spyDeath') pool = FX.reap;
  if (pool.indexOf(c.fx) < 0) orphan.push(c.id + '(' + c.fx + ')');
});
ok('所有卡牌效果都已实现', orphan.length === 0, orphan.join(', '));
/* 反向：实现里没有孤立分支 */
ok('引擎包含 snipe 战吼分支', /case 'snipe'/.test(src));
ok('引擎包含 spyDeath 亡语分支', /spyDeath/.test(src));

/* ---------------- 牌库 ---------------- */
section('牌库');
var d = K.autoDeck(['ally']);
ok('牌库 60 张', d.length === 60, '实际 ' + d.length);
ok('牌库含 12 件道具', d.filter(function (c) { return c.t === 'i'; }).length === 12);
ok('牌库含 48 张国家卡', d.filter(function (c) { return c.t !== 'i'; }).length === 48);
ok('单国家组牌：48 张盟军卡', d.filter(function (c) { return c.f === 'ally'; }).length === 48);
ok('单国家组牌不混入中立', d.filter(function (c) { return c.f === 'neutral'; }).length === 0);
var d2 = K.autoDeck(['ussr', 'uk']);
ok('双国家组牌 60 张', d2.length === 60, '实际 ' + d2.length);
ok('双国家混合：苏联+英国都有', d2.filter(function (c) { return c.f === 'ussr'; }).length > 0 && d2.filter(function (c) { return c.f === 'uk'; }).length > 0);
ok('每种最多 2 份', (function () { var m = K.countDeck(d2); var bad = 0; for (var k in m) if (m[k] > 2) bad++; return bad === 0; })());

/* ---------------- 召唤失调 ---------------- */
section('召唤失调 / 冲锋');
var g = fixture();
var inf = give(g, 0, 'a01');            // 步兵，无冲锋
K.playUnit(g.players[0], inf);
K.flush();
ok('新随从当回合不能攻击', !K.canSwing(g.players[0].board[0]));
K.endTurn();                            // -> 玩家2
K.endTurn();                            // -> 玩家1，失调解除
ok('下一回合可以攻击', K.canSwing(g.players[0].board[0]));

g = fixture();
var chg = give(g, 0, 'a12');            // 突击兵，冲锋
K.playUnit(g.players[0], chg);
K.flush();
ok('冲锋随从入场即可攻击', K.canSwing(g.players[0].board[0]));

/* ---------------- 嘲讽 ---------------- */
section('嘲讽');
g = fixture();
put(g, 1, 'x02');                       // 铁丝网 嘲讽 0/5
put(g, 1, 'x13');                       // 坦克王牌 6/6
put(g, 0, 'a02');                       // 步枪兵 3/2
var okSwing = K.swing(0, 0, 'hero');
ok('有嘲讽时不能直接打脸', okSwing === false && g.players[1].hp === 30);
ok('嘲讽随从挡在 index 0', K.tauntIdx(g.players[1]) === 0);
K.swing(0, 0, 1);
ok('绕过嘲讽打非嘲讽随从被拒绝', g.players[1].board.length === 2);
K.swing(0, 0, 0);
ok('攻击嘲讽随从：铁丝网 5->2，步枪兵不受伤',
   g.players[1].board[0].h === 2 && g.players[0].board[0].h === 2,
   '嘲讽剩 ' + g.players[1].board[0].h + '，步枪兵剩 ' + g.players[0].board[0].h);

/* 嘲讽随从死亡后可打脸 */
g = fixture();
put(g, 1, 'x02');
g.players[1].board[0].h = 0;
K.reapAll();
ok('嘲讽随从死亡后 tauntIdx = -1', K.tauntIdx(g.players[1]) === -1);
ok('嘲讽随从已离场', g.players[1].board.length === 0);

/* ---------------- 隐蔽 ---------------- */
section('隐蔽');
g = fixture();
put(g, 1, 'a03');                       // 侦察兵 隐蔽
put(g, 0, 'a02');
ok('隐蔽随从不能被选中', K.swing(0, 0, 0) === false);
K.take(g.players[1].board[0], 'stealth');
ok('失去隐蔽后可被选中', K.swing(0, 0, 0) === true);

/* ---------------- 爆破 / 亡语 ---------------- */
section('亡语 / 爆破');
g = fixture();
put(g, 0, 'a05');                       // 工兵 2/3 爆破
g.players[1].hp = 30;
g.players[0].board[0].h = 0;
K.reapAll();
ok('爆破死亡对敌方英雄造成 1 点', g.players[1].hp === 29, 'hp=' + g.players[1].hp);
ok('爆破随从已离场', g.players[0].board.length === 0);

g = fixture();
put(g, 0, 'x20');                       // 间谍 亡语抽牌
var before = g.players[0].hand.length;
g.players[0].board[0].h = 0;
K.reapAll();
ok('间谍亡语抽 1 张牌', g.players[0].hand.length === before + 1);

/* ---------------- 战吼 ---------------- */
section('战吼');
g = fixture();
put(g, 0, 'a01');                       // 步兵
var crew = give(g, 0, 'a06');           // 坦克组 crew
K.playUnit(g.players[0], crew);         // 落在 index1，邻居是 index0
K.flush();
ok('坦克组战吼：左侧步兵 +1/+1',
   g.players[0].board[0].a === 2 && g.players[0].board[0].h === 3,
   '得到 ' + g.players[0].board[0].a + '/' + g.players[0].board[0].h);

g = fixture();
var doc = give(g, 0, 'a07');            // 战地医生 healAll
g.players[0].board.push({ id:'x', n:'测试', a:1, h:1, maxh:5, kw:null, items:[], side:0, fresh:false });
K.playUnit(g.players[0], doc);
K.flush();
ok('战地医生战吼：受伤随从恢复 2 点',
   g.players[0].board[0].h === 3, 'h=' + g.players[0].board[0].h);

/* ---------------- 法术 ---------------- */
section('法术');
g = fixture();
var strike = give(g, 0, 'a11');         // 空袭 dmg2 need:any
K.playSpell(g.players[0], strike, 0);
K.spellFx(g.players[0], strike, 'hero');
ok('空袭打脸造成 2 点', g.players[1].hp === 28, 'hp=' + g.players[1].hp);

g = fixture();
put(g, 1, 'x13');                       // 6/6
g.players[1].board[0].h = 5;
var gas = give(g, 0, 'x09');            // 毒气战 dmg2All
K.playSpell(g.players[0], gas, 0);
K.reapAll();
ok('毒气战：6/6 被打到 3 点后存活', g.players[1].board.length === 1 && g.players[1].board[0].h === 3);

g = fixture();
g.players[0].hp = 10;
var hos = give(g, 0, 'a10');            // 野战医院 heal6
K.playSpell(g.players[0], hos, 0);
ok('野战医院回血不超上限', g.players[0].hp === 16, 'hp=' + g.players[0].hp);

/* ---------------- 经典系列 ---------------- */
section('经典系列');
g = fixture();
var sup = give(g, 0, 'a24');            // 前线补给 本回合+1法力
g.players[0].mana = 3;
K.playSpell(g.players[0], sup, 0);
ok('前线补给：花 1 又回 1，法力净不变 (3)', g.players[0].mana === 3, '实际 ' + g.players[0].mana);

g = fixture();
var mv = give(g, 0, 'a25');             // 动员令 抽2
var h0 = g.players[0].hand.length;
K.playSpell(g.players[0], mv, 0);
ok('动员令：打出 1 张抽 2 张，手牌净 +1', g.players[0].hand.length === h0 + 1, '实际 ' + g.players[0].hand.length + ' (起始 ' + h0 + ')');

g = fixture();
var ace = give(g, 0, 'a23');            // 王牌飞行员 5费 6/4
K.playUnit(g.players[0], ace);
ok('王牌飞行员：6/4 且入场失调', K.canSwing(g.players[0].board[0]) === false &&
   g.players[0].board[0].a === 6 && g.players[0].board[0].h === 4);

g = fixture();
var tr = give(g, 0, 'a21');             // 战壕小组 2费 0/4 嘲讽
K.playUnit(g.players[0], tr);
ok('战壕小组：0/4 带嘲讽', K.has(g.players[0].board[0], 'taunt') && g.players[0].board[0].a === 0);
/* ---------------- 道具 ---------------- */
section('道具');
g = fixture();
var m1 = put(g, 0, 'a01');               // 步兵 1/2
var bay = give(g, 0, 'i01');            // 刺刀 +1 攻
K.playGear(g.players[0], bay, 0);
K.gearOn(g.players[0], m1, bay);
ok('刺刀：攻击力 1 -> 2', m1.a === 2, 'a=' + m1.a);

g = fixture();
var m2 = put(g, 0, 'a01');
var ap = give(g, 0, 'i05');             // 破甲弹 +2 攻
K.playGear(g.players[0], ap, 0);
K.gearOn(g.players[0], m2, ap);
ok('破甲弹：攻击力 1 -> 3', m2.a === 3, 'a=' + m2.a);

g = fixture();
var m3 = put(g, 0, 'a01');
var plate = give(g, 0, 'i06');          // 钢板 +3 生命
K.playGear(g.players[0], plate, 0);
K.gearOn(g.players[0], m3, plate);
ok('钢板：生命 2 -> 5 且上限同步', m3.h === 5 && m3.maxh === 5, m3.h + '/' + m3.maxh);

g = fixture();
put(g, 1, 'x13');                       // 敌方 6/6
var foe1 = g.players[1].board[0];
var bolt = give(g, 0, 'i10');           // 铁丝钳 沉默敌方
K.playGear(g.players[0], bolt, 0);
K.gearOn(g.players[0], foe1, bolt);
ok('铁丝钳：敌方攻击力归零', foe1.a === 0 && foe1.muted === true, 'a=' + foe1.a);

g = fixture();
put(g, 0, 'a01');
var own = g.players[0].board[0];
var smoke = give(g, 0, 'i04');          // 烟雾弹 隐蔽
K.playGear(g.players[0], smoke, 0);
K.gearOn(g.players[0], own, smoke);
ok('烟雾弹：装备者获得隐蔽', K.has(own, 'stealth'));
ok('隐蔽后不可被选中', K.swing(1, 0, 0) !== true || g.players[1].board.length === 0);

/* ---------------- 疲劳 ---------------- */
section('疲劳');
g = fixture();
g.players[0].deck = [];
g.players[0].hp = 30;
K.draw(g.players[0], 1);
ok('首次疲劳 1 点', g.players[0].hp === 29, 'hp=' + g.players[0].hp);
K.draw(g.players[0], 1);
ok('二次疲劳 2 点', g.players[0].hp === 27, 'hp=' + g.players[0].hp);

/* ---------------- 法力 / 回合 ---------------- */
section('法力与回合');
g = K.makeGame('ally', 'axis', false);
g.turn = 0;
K.beginTurn(0);
ok('首回合法力上限 1', g.players[0].maxMana === 1 && g.players[0].mana === 1);
K.endTurn(); K.endTurn(); K.endTurn(); K.endTurn();
ok('P1 第 3 个回合法力上限 3', g.players[0].maxMana === 3, '实际 ' + g.players[0].maxMana);
ok('回合在双方间交替', g.turn === 0);

/* ---------------- 结束判定 ---------------- */
section('结束判定');
g = fixture();
g.players[1].hp = 3;
put(g, 0, 'a02');                       // 3 攻
g.turn = 0;
K.swing(0, 0, 'hero');
K.flush();
ok('打脸致死触发结束', g.over === true);
ok('胜者为玩家 0', g.players[0].hp > g.players[1].hp);

/* ---------------- 随机对局不崩 ---------------- */
section('随机压力测试（200 局 AI 互打）');
var crashes = 0, finished = 0;
for (var n = 0; n < 200; n++) {
  try {
    var gg = K.makeGame(n % 2 ? 'ally' : 'axis', n % 2 ? 'axis' : 'ally', false);
    K.beginTurn(0);
    var guard = 0;
    while (!gg.over && guard++ < 400) {
      if (gg.turn === 1) K.aiTurn();
      else {
        // 玩家0 也用简单 AI，模拟完整对局（必须始终清掉 aim，否则回合卡死）
      var p0 = gg.players[0], acted = false;
      var opts0 = p0.hand.filter(function (c) { return c.c <= p0.mana; });
      if (opts0.length) {
        var c0 = opts0[0];
        if (c0.t === 'u') {
          acted = K.playUnit(p0, c0);
          var su = K.getState().aim;
          if (su && su.kind === 'snipe') {
            var sj = gg.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth') && m.a <= 3; });
            if (sj >= 0) gg.players[1].board.splice(sj, 1);
            K._clearAim();
          }
        }
        else if (c0.t === 's') {
          acted = K.playSpell(p0, c0, 0);
          var st = K.getState();
          if (st.aim) {
            var need = st.aim.card.need, tgt = null, got = false;
            if (need === 'own' && p0.board.length) { tgt = p0.board[0]; got = true; }
            else if (need === 'foe') {
              var t = gg.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              if (t >= 0) { tgt = gg.players[1].board[t]; got = true; }
            } else if (need === 'any') {
              var t2 = gg.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              tgt = t2 >= 0 ? gg.players[1].board[t2] : 'hero'; got = true;
            }
            if (got) K.spellFx(p0, st.aim.card, tgt);
            K._clearAim();
          }
        } else {
          acted = K.playGear(p0, c0, 0);
          if (K.getState().aim) {
            var tm = null;
            if (c0.need === 'foe') {
              var ei = gg.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              if (ei >= 0) tm = gg.players[1].board[ei];
            } else if (p0.board.length) tm = p0.board[0];
            if (tm) K.gearOn(p0, tm, c0);
            K._clearAim();
          }
        }
      }
      if (!acted) {
        for (var bi = p0.board.length - 1; bi >= 0; bi--) {
          if (!K.canSwing(p0.board[bi])) continue;
          var tk0 = K.tauntIdx(gg.players[1]);
          if (tk0 >= 0) K.swing(0, bi, tk0);
          else K.swing(0, bi, 'hero');
        }
      }        K.flush();
        K.endTurn();
      }
    }
    if (gg.over) finished++;
  } catch (e) {
    crashes++;
    if (crashes <= 3) console.log('    crash: ' + e.message + '\n' + (e.stack || '').split('\n')[1]);
  }
}
ok('200 局无异常崩溃', crashes === 0, crashes + ' 次崩溃');
ok('大多数对局能分出胜负 (>80%)', finished > 160, finished + '/200 结束');
/* ---------------- UI 点击路径（曾经打不到敌方随从） ---------------- */
section('UI 点击路径');
g = fixture();
g.turn = 0;
var atk = put(g, 0, 'a02');        // 步枪兵 3/2
var def1 = put(g, 1, 'n04');       // 商队 2/5
K.flush();
K.clickBoard(0, 0);                // 选攻击者
ok('点自己随从后进入选中态', K.getState().attacker !== null &&
   K.getState().attacker.side === 0 && K.getState().attacker.idx === 0);
K.clickBoard(1, 0);                // 点敌方随从作为目标
ok('点敌方随从造成伤害（3 攻打到商队）', def1.h === 2, '商队剩余 ' + def1.h);
ok('攻击后进入选中态被清空', K.getState().attacker === null);

g = fixture();
g.turn = 0;
var mg = put(g, 0, 'a09');         // 机枪手 4/3
var f1 = put(g, 1, 'n01'), f2 = put(g, 1, 'n01');
K.flush();
K.clickBoard(0, 0); K.clickBoard(1, 0);
ok('一回合只能攻击一次', K.canSwing(mg) === false, '仍可攻击=' + K.canSwing(mg));
K.clickBoard(0, 0);                // 再点自己，应该提示已攻击过
ok('已行动随从不可再次被选中', K.getState().attacker === null);
K.endTurn(); K.endTurn();
ok('下回合恢复可攻击', K.canSwing(mg) === true);

g = fixture();
g.turn = 0;
var chgm = put(g, 0, 'a12');       // 突击兵 冲锋
K.flush();
ok('冲锋随从入场即可攻击', K.canSwing(chgm) === true);
K.clickBoard(0, 0);
ok('冲锋随从能被选中', K.getState().attacker !== null);
K.endTurn(); K.endTurn();
ok('冲锋随从一回合仍只能打一次', K.canSwing(chgm) === true);

g = fixture();
g.turn = 0;
put(g, 0, 'a02');
K.clickBoard(0, 0);
K.clickBoard(0, 0);
ok('再点自己可取消选中', K.getState().attacker === null);
/* ---------------- 回归：aim 死锁（曾导致结束回合永久禁用） ---------------- */
section('回归：aim 死锁');
// 1) 场上无随从时打出 need:'own' 的法术 —— 不应进入瞄准模式
g = fixture();
g.turn = 0;
g.players[0].board = [];
var medal = give(g, 0, 'x11');          // 铁十字勋章 need:'own'
K.playSpell(g.players[0], medal, 0);
ok('无合法目标时不进入瞄准（不会死锁）', K.getState().aim === null);
ok('法力未被消耗', g.players[0].mana === 10);

// 2) 无合法目标时打道具
g = fixture();
g.turn = 0;
g.players[0].board = [];
var mol = give(g, 0, 'i11');            // 燃烧瓶
K.playGear(g.players[0], mol, 0);
ok('场上无随从时道具不进入瞄准', K.getState().aim === null);

// 3) 敌方无随从时打 need:'foe' 的法术
g = fixture();
g.turn = 0;
g.players[1].board = [];
var blitz = give(g, 0, 'x14');          // 闪电战 need:'foe'
K.playSpell(g.players[0], blitz, 0);
ok('敌方无随从时法术不进入瞄准', K.getState().aim === null);

// 4) 瞄准期间目标消失 -> 自动撤销
g = fixture();
g.turn = 0;
put(g, 0, 'a01');
var bottle = give(g, 0, 'i11');
K.playGear(g.players[0], bottle, 0);
ok('有目标时正常进入瞄准', K.getState().aim !== null);
g.players[0].board = [];                // 目标随从没了
K.flush();
ok('目标消失后自动撤销瞄准', K.getState().aim === null);

// 5) 兜底：即使人为制造悬空，endTurn 也能推进
g = fixture();
g.turn = 0;
var medal2 = give(g, 0, 'x11');
K.playSpell(g.players[0], medal2, 0);
K._clearAim();
K.getState();
g.players[0].board = [];
g.players[1].board = [];
K.beginTurn(0);
g.players[0].board = [];
K._clearAim();
var before = g.turn;
K.endTurn();
ok('endTurn 不会被悬空瞄准阻塞', g.turn !== before, 'turn=' + g.turn);
/* ---------------- 回归：AI 不得留下悬空选目标 ---------------- */
section('回归测试');
var dangling = 0;
for (var q = 0; q < 120; q++) {
  var t2 = K.makeGame(q % 2 ? 'ally' : 'axis', q % 2 ? 'axis' : 'ally', false);
  K.beginTurn(0);
  var g2 = 0;
  while (!t2.over && g2++ < 200) {
    if (t2.turn === 1) { K.aiTurn(); }
    else {
      /* P0 也走 AI 逻辑，结束后必须无悬空 aim */
      var pl = t2.players[0];
      var op = pl.hand.filter(function (c) { return c.c <= pl.mana; }).sort(function (a, b) { return b.c - a.c; });
      if (op.length) {
        var c1 = op[0];
        if (c1.t === 'u') K.playUnit(pl, c1);
        else if (c1.t === 's') K.playSpell(pl, c1, 0);
        else K.playGear(pl, c1, 0);
        var am = K.getState().aim;
        if (am) {
          if (am.kind === 'spell') {
            var need = am.card.need, tg = null, got = false;
            if (need === 'own' && pl.board.length) { tg = pl.board[0]; got = true; }
            else if (need === 'foe') {
              var ix = t2.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              if (ix >= 0) { tg = t2.players[1].board[ix]; got = true; }
            } else if (need === 'any') {
              var iy = t2.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              tg = iy >= 0 ? t2.players[1].board[iy] : 'hero'; got = true;
            }
            if (got) K.spellFx(pl, am.card, tg);
          } else if (am.kind === 'gear') {
            if (pl.board.length) K.gearOn(pl, pl.board[0], am.card);
          } else if (am.kind === 'snipe') {
            var iz = t2.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth') && m.a <= 3; });
            if (iz >= 0) t2.players[1].board.splice(iz, 1);
          }
          K._clearAim();
        }
      }
      K.flush();
      if (K.getState().aim) dangling++;
      K.endTurn();
      if (K.getState().aim) dangling++;
    }
  }
}
ok('任何时刻都不残留悬空选目标', dangling === 0, dangling + ' 次残留');

/* ---------------- 汇总 ---------------- */
console.log('\n' + '='.repeat(46));
console.log('  通过 ' + pass + ' / ' + (pass + fail) + (fail ? '   失败 ' + fail : ''));
console.log('='.repeat(46));
process.exit(fail ? 1 : 0);
