/* 复现截图局面：逐张手牌测，看哪个操作会卡死 */
'use strict';
var K = require('./game.js');

function mkUnit(id, side) {
  var c = K.byId(id);
  return { id: c.id, n: c.n, f: c.f, c: c.c, fx: c.fx, a: c.a, h: c.h, maxh: c.h,
           kw: c.kw ? c.kw.slice() : null, items: [], side: side,
           fresh: false, acted: false, buffed: false, muted: false };
}
function mkCard(id) {
  var c = K.byId(id);
  return { id: c.id, n: c.n, f: c.f, t: c.t, c: c.c, fx: c.fx, need: c.need,
           a: c.a, h: c.h, at: c.at, ah: c.ah, d: c.d, kw: c.kw ? c.kw.slice() : null, items: [] };
}
function scenario(opts) {
  opts = opts || {};
  var g = K.makeGame('axis', 'ally', true);
  g.turn = 0;
  var p = g.players[0], f = g.players[1];
  p.mana = 5; p.maxMana = 10;
  p.board = opts.emptyBoard ? [] : [mkUnit('n06', 0)];
  p.hand = opts.handIds.map(mkCard);
  f.board = [mkUnit('a20', 1), mkUnit('x03', 1)];
  f.mana = 0; f.maxMana = 10;
  return g;
}
function snap(g) {
  var st = K.getState();
  var valid = [];
  if (st.aim) {
    for (var s = 0; s < 2; s++)
      for (var i = 0; i < g.players[s].board.length; i++)
        if (K.aimOK(s, g.players[s].board[i])) valid.push((s === 0 ? '我' : '敌') + i);
  }
  return { aim: st.aim, valid: valid };
}

function tryResolve(g, afterPlay) {
  // 依次尝试所有合法目标 + 打脸
  for (var s = 0; s < 2; s++) {
    for (var i = 0; i < g.players[s].board.length; i++) {
      if (!K.aimOK(s, g.players[s].board[i])) continue;
      var g2 = scenario({ handIds: HAND, emptyBoard: EMPTY });
      K.clickHand(0, HAND_IDX);
      K.clickBoard(s, i);
      if (!K.getState().aim) return '点' + (s === 0 ? '我方' : '敌方') + i;
    }
  }
  var g3 = scenario({ handIds: HAND, emptyBoard: EMPTY });
  K.clickHand(0, HAND_IDX);
  K.clickHero(1);
  if (!K.getState().aim) return '打脸';
  return null;
}

var HAND, HAND_IDX, EMPTY;

console.log('=== 场景A：我方 1 个随从，手牌 5 张道具/法术 ===');
HAND = ['i11', 'i10', 'x11', 'i12', 'i03'];
EMPTY = false;
HAND.forEach(function (hid, idx) {
  HAND_IDX = idx;
  var g = scenario({ handIds: HAND });
  K.clickHand(0, idx);
  var st = snap(g);
  var card = g.players[0].hand.length ? null : null;
  var info = st.aim ? (st.aim.kind + ' need=' + (st.aim.card.need || '-')) : 'null';
  var res = st.aim ? tryResolve(g) : 'n/a';
  console.log('  ' + K.byId(hid).n + ' (' + hid + ') → aim=' + info +
    ' | 合法目标=[' + st.valid.join(',') + '] | ' + (res ? '可解开(' + res + ')' : '★解不开★'));
});

console.log('\n=== 场景B：我方场上空无随从 ===');
HAND = ['i11', 'i10', 'x11', 'i12', 'i03'];
EMPTY = true;
HAND.forEach(function (hid, idx) {
  HAND_IDX = idx;
  var g = scenario({ handIds: HAND, emptyBoard: true });
  K.clickHand(0, idx);
  var st = snap(g);
  var info = st.aim ? (st.aim.kind + ' need=' + (st.aim.card.need || '-')) : 'null';
  var res = st.aim ? tryResolve(g) : 'n/a';
  console.log('  ' + K.byId(hid).n + ' (' + hid + ') → aim=' + info +
    ' | 合法目标=[' + st.valid.join(',') + '] | ' + (res ? '可解开(' + res + ')' : '★解不开★'));
});

console.log('\n=== 场景C：打出道具后，场上随从被打死 ===');
HAND = ['i11']; EMPTY = false; HAND_IDX = 0;
var g = scenario({ handIds: HAND });
K.clickHand(0, 0);
console.log('  打出燃烧瓶 → aim=' + (K.getState().aim ? 'set' : 'null'));
g.players[0].board = [];                      // 目标随从没了
K.reapAll();
var st2 = snap(g);
K.flush();
var st2b = snap(g);
console.log('  随从消失 + flush → aim=' + (st2b.aim ? 'set' : 'null') + ' | 合法目标=[' + st2b.valid.join(',') + ']');
console.log('  >>> ' + (!st2b.aim ? '已自动撤销（不再死锁）' : '★仍悬空★'));

console.log('\n=== 场景D：打出 need:foe 法术后，敌方随从全灭 ===');
HAND = ['x14']; EMPTY = false; HAND_IDX = 0;
var g2 = scenario({ handIds: HAND });
K.clickHand(0, 0);
g2.players[1].board = [];
var st3 = snap(g2);
console.log('  打出闪电战 → aim=' + (st3.aim ? 'set' : 'null') + ' | 合法目标=[' + st3.valid.join(',') + ']');
K.flush();
var st3b = snap(g2);
console.log('  >>> ' + (!st3b.aim ? '已自动撤销（不再死锁）' : '★仍悬空★'));
console.log('');
console.log('=== 场景E：即便 aim 悬空，结束回合也能走（兜底） ===');
var g4 = scenario({ handIds: ['x11'], emptyBoard: true });
K.clickHand(0, 0);
g4.players[0].board = [];
g4.players[1].board = [];
K.beginTurn(0);
var st4 = snap(g4);
console.log('  人为制造悬空后 aim=' + (st4.aim ? 'set' : 'null'));
K.endTurn();
console.log('  调用 endTurn 后 → aim=' + (K.getState().aim ? 'set' : 'null') + '，回合是否推进=' + (g4.turn === 1));
console.log('  >>> ' + (g4.turn === 1 ? '★回合正常推进，不会卡死★' : '★仍卡死★'));
