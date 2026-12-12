/* UI 点击层模糊测试：随机点，检测「aim 悬空 / 无法推进」的死锁 */
'use strict';
var K = require('./game.js');

function anyValidTarget(st) {
  var G = st.G, aim = st.aim;
  if (!aim) return false;
  for (var side = 0; side < 2; side++) {
    for (var i = 0; i < G.players[side].board.length; i++) {
      if (K.aimOK(side, G.players[side].board[i])) return true;
    }
  }
  // 打脸也算合法目标（need:'any' 的法术）
  if (aim.kind === 'spell' && aim.card.need === 'any') return true;
  return false;
}

function deadLocks() {
  var found = [];
  for (var n = 0; n < 400; n++) {
    var g = K.makeGame(n % 2 ? 'ally' : 'axis', n % 2 ? 'axis' : 'ally', false);
    K.beginTurn(0);
    var guard = 0;
    while (!g.over && guard++ < 250) {
      var st = K.getState();
      var me = g.turn;
      var p = g.players[me];

      // —— 随机点一个合法目标 ——
      if (st.aim) {
        var cand = [];
        for (var s2 = 0; s2 < 2; s2++)
          for (var j = 0; j < g.players[s2].board.length; j++)
            if (K.aimOK(s2, g.players[s2].board[j])) cand.push([s2, j]);
        if (cand.length) {
          var c = cand[Math.floor(Math.random() * cand.length)];
          K.clickBoard(c[0], c[1]);
        } else if (st.aim.kind === 'spell' && st.aim.card.need === 'any') {
          K.clickHero(1 - me);
        } else {
          // 无合法目标 —— 死锁候选
          found.push({
            game: n, turn: me, kind: st.aim.kind,
            need: st.aim.card.need, card: st.aim.card.n,
            handIdx: st.aim.handIdx,
            myBoard: p.board.length, foeBoard: g.players[1 - me].board.length,
            mana: p.mana
          });
          K.cancel();   // 逃生，继续测下一局
        }
      } else if (g.turn === 1) {
        K.aiTurn();
      } else {
        // 玩家 0：随机出牌 / 攻击
        var act = 0;
        var playable = [];
        p.hand.forEach(function (c, i) { if (c.c <= p.mana) playable.push(i); });
        if (playable.length && Math.random() < 0.75) {
          var hi = playable[Math.floor(Math.random() * playable.length)];
          K.clickHand(me, hi);
          act = 1;
        }
        if (!act) {
          var swingable = [];
          p.board.forEach(function (m, i) { if (K.canSwing(m)) swingable.push(i); });
          if (swingable.length) {
            var si = swingable[Math.floor(Math.random() * swingable.length)];
            K.clickBoard(me, si);          // 选攻击者
            var st2 = K.getState();
            if (st2.attacker) {
              var targets = [];
              g.players[1 - me].board.forEach(function (m, i) { if (K.targetable(m)) targets.push(i); });
              if (targets.length && Math.random() < 0.7) {
                K.clickBoard(1 - me, targets[Math.floor(Math.random() * targets.length)]);
              } else {
                K.clickHero(1 - me);
              }
            }
          }
        }
        K.flush();
      }

      // 死锁检测：aim 悬空且无任何合法目标
      var st3 = K.getState();
      if (st3.aim && !anyValidTarget(st3)) {
        found.push({
          game: n, turn: g.turn, kind: st3.aim.kind,
          need: st3.aim.card.need, card: st3.aim.card.n,
          handIdx: st3.aim.handIdx,
          myBoard: g.players[g.turn].board.length,
          foeBoard: g.players[1 - g.turn].board.length,
          mana: g.players[g.turn].mana
        });
        K.cancel();
      }
    }
  }
  return found;
}

var dl = deadLocks();
console.log('检测到的死锁次数: ' + dl.length);
var uniq = {};
dl.forEach(function (d) {
  var k = d.kind + '/' + (d.need || '-') + '/手牌' + d.handIdx + '/我方' + d.myBoard + '敌' + d.foeBoard;
  uniq[k] = (uniq[k] || 0) + 1;
});
Object.keys(uniq).forEach(function (k) { console.log('  ' + k + '   x' + uniq[k]); });
if (dl.length) {
  console.log('\n样例:');
  dl.slice(0, 4).forEach(function (d) { console.log('  ' + JSON.stringify(d)); });
}
