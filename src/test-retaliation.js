/* 反击伤害规则单元测试 — node test-retaliation.js
   ------------------------------------------------------------
   规则（来自设计约定）：
     默认交战时双方同时按对方攻击力掉血（反击伤害）。
     例外三种情况不产生反击伤害：
       1. 目标是轰炸机            -> 攻击轰炸机的一方不被反击
       2. 攻击者是轰炸机且目标不是战斗机 -> 轰炸机不被反击
       3. 攻击者是炮兵            -> 炮兵不被反击
     炮兵被攻击时仍会正常反击。
*/
'use strict';
var K = require('./game.js');

var pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  \u2713 ' + name); }
  else { fail++; console.log('  \u2717 ' + name + (extra ? '  -> ' + extra : '')); }
}
function section(t) { console.log('\n' + t); }

/* 造一副干净的牌局，双方场上都清空 */
function fixture() {
  var g = K.makeGame('ally', 'axis', false);
  var P = g.players;
  P[0].hand = []; P[1].hand = []; P[0].board = []; P[1].board = [];
  P[0].mana = 10; P[1].mana = 10;
  P[0].maxMana = 10; P[1].maxMana = 10;
  g.turn = 0;
  return g;
}
function put(g, side, id) {
  var c = K.clone(K.byId(id));
  var m = { id: c.id, n: c.n, f: c.f, c: c.c, fx: c.fx, a: c.a, h: c.h, maxh: c.h,
            kw: c.kw ? c.kw.slice() : null, items: [], side: side,
            fresh: false, buffed: false, muted: false };
  g.players[side].board.push(m);
  return m;
}

/* 攻击方 side 0 的 board[ai] 打 side 1 的 board[ti] */
function duel(attackerId, targetId) {
  var g = fixture();
  var a = put(g, 0, attackerId);
  var t = put(g, 1, targetId);
  var ah0 = a.h, th0 = t.h;
  var okSwing = K.swing(0, 0, 0);
  return {
    ok: okSwing,
    attacker: { name: a.n, atk: a.a, hp0: ah0, hp: a.h, lost: ah0 - a.h },
    target: { name: t.n, atk: t.a, hp0: th0, hp: t.h, lost: th0 - t.h }
  };
}

var BOMBER = 'a28';    /* B-17 重型轰炸机  6/5 */
var FIGHTER = 'a27';   /* P-51 野马战斗机  3/3 */
var ARTILLERY = 'a26'; /* 81mm 迫击炮     2/3 */
var PLAIN = 'a09';     /* 机枪手          4/3 */
var MELEE = 'a01';     /* 步兵            1/2 */

section('关键词表');
ok('轰炸机 / 战斗机 / 炮兵 已登记', !!K.KW.bomber && !!K.KW.fighter && !!K.KW.artillery,
   JSON.stringify(K.KW));

section('默认交战：双方都受反击伤害');
var d = duel(PLAIN, MELEE);
ok('普通攻击命中目标', d.target.lost === 4, '目标实际掉血 ' + d.target.lost);
ok('普通攻击触发反击', d.attacker.lost === 1, '攻击方实际掉血 ' + d.attacker.lost);

section('轰炸机');
d = duel(BOMBER, PLAIN);
ok('轰炸机攻击非战斗机：目标掉血', d.target.lost === 6, '目标实际掉血 ' + d.target.lost);
ok('轰炸机攻击非战斗机：不受反击', d.attacker.lost === 0, '轰炸机实际掉血 ' + d.attacker.lost);

d = duel(BOMBER, FIGHTER);
ok('轰炸机攻击战斗机：目标掉血', d.target.lost === 6, '目标实际掉血 ' + d.target.lost);
ok('轰炸机攻击战斗机：受到反击', d.attacker.lost === 3, '轰炸机实际掉血 ' + d.attacker.lost);

d = duel(PLAIN, BOMBER);
ok('攻击轰炸机：目标掉血', d.target.lost === 4, '目标实际掉血 ' + d.target.lost);
ok('攻击轰炸机：攻击方不受反击', d.attacker.lost === 0, '攻击方实际掉血 ' + d.attacker.lost);

d = duel(FIGHTER, BOMBER);
ok('战斗机攻击轰炸机：目标掉血', d.target.lost === 3, '目标实际掉血 ' + d.target.lost);
ok('战斗机攻击轰炸机：攻击方不受反击', d.attacker.lost === 0, '攻击方实际掉血 ' + d.attacker.lost);

section('炮兵');
d = duel(ARTILLERY, PLAIN);
ok('炮兵攻击普通单位：目标掉血', d.target.lost === 2, '目标实际掉血 ' + d.target.lost);
ok('炮兵攻击普通单位：不受反击', d.attacker.lost === 0, '炮兵实际掉血 ' + d.attacker.lost);

d = duel(ARTILLERY, BOMBER);
ok('炮兵攻击轰炸机：目标掉血', d.target.lost === 2, '目标实际掉血 ' + d.target.lost);
ok('炮兵攻击轰炸机：不受反击', d.attacker.lost === 0, '炮兵实际掉血 ' + d.attacker.lost);

d = duel(PLAIN, ARTILLERY);
ok('攻击炮兵：目标掉血', d.target.lost === 4, '目标实际掉血 ' + d.target.lost);
ok('攻击炮兵：攻击方仍然受到反击', d.attacker.lost === 2, '攻击方实际掉血 ' + d.attacker.lost);

d = duel(FIGHTER, ARTILLERY);
ok('战斗机攻击炮兵：攻击方仍然受到反击', d.attacker.lost === 2, '攻击方实际掉血 ' + d.attacker.lost);

section('组合规则');
d = duel(BOMBER, BOMBER);
ok('轰炸机互殴：双方都不受反击', d.attacker.lost === 0 && d.target.lost === 6,
   '攻 ' + d.attacker.lost + ' / 守 ' + d.target.lost);

section('卡池中的新单位');
['a26', 'a27', 'a28', 'x21', 'x22', 'x23', 'n11', 'n12', 'n13'].forEach(function (id) {
  ok('新卡 ' + id + ' 存在', !!K.byId(id));
});
var tagged = K.CARDS.filter(function (c) {
  return c.kw && (c.kw.indexOf('bomber') >= 0 || c.kw.indexOf('fighter') >= 0 || c.kw.indexOf('artillery') >= 0);
});
ok('旧关键词 runner 已彻底移除', !K.KW.runner && !K.CARDS.some(function (c) { return c.kw && c.kw.indexOf('runner') >= 0; }));
var guns = K.CARDS.filter(function (c) { return c.kw && c.kw.indexOf('artillery') >= 0; });
ok('带炮兵标签的卡 >= 20 张', guns.length >= 20, '实际 ' + guns.length);
ok('带新关键词的卡牌 >= 20 张', tagged.length >= 20, '实际 ' + tagged.length);

console.log('');
console.log(fail === 0 ? ('\u5168\u90e8\u901a\u8fc7 \u2705  (' + pass + ')')
                       : (fail + ' \u9879\u5931\u8d25 \u274c  (' + pass + ' \u901a\u8fc7)'));
process.exit(fail === 0 ? 0 : 1);
