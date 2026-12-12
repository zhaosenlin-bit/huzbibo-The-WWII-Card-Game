/* 端到端：打一场真实对局，验证统计与任务/锦标赛结算 */
'use strict';
var K = require('./game.js');
var PR = require('./profile.js');

var pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  \u2713 ' + name); }
  else { fail++; console.log('  \u2717 ' + name + (extra ? '  -> ' + extra : '')); }
}

console.log('\n战斗统计');
var g = K.makeGame('ally', 'axis', false);
g.turn = 0;
var p = g.players[0], f = g.players[1];

// 造一手牌：步兵、狙击手、铁丝钳(道具)
p.hand = [K.clone(K.byId('a01')), K.clone(K.byId('a14')), K.clone(K.byId('i10'))];
p.mana = 10; p.maxMana = 10;

// 1) 出兵种
K.clickHand(0, 0);
ok('出牌后 cardsPlayed=1', p.cardsPlayed === 1, '实际 ' + p.cardsPlayed);

// 2) 出带战吼的兵种（狙击手：战吼选目标）—— 打出步兵后 hand = [a14, i10]，所以是下标 0
f.board = [];
f.board.push({
  id: 'x', n: '靶子', f: 'axis', t: 'u', c: 1, a: 2, h: 5, maxh: 5,
  kw: null, items: [], side: 1, fresh: false, acted: false
});
K.clickHand(0, 0);
ok('出狙击手后 cardsPlayed=2', p.cardsPlayed === 2, '实际 ' + p.cardsPlayed);
ok('战吼进入瞄准状态', K.getState().aim && K.getState().aim.kind === 'snipe');
// 目标攻击力 2 <= 3，可被狙击
K.clickBoard(1, 0);
ok('狙击手消灭了目标', f.board.length === 0, '剩 ' + f.board.length);
ok('击杀后无悬空瞄准', !K.getState().aim);

// 3) 用道具（铁丝钳：需点敌方随从）
f.board = [{
  id: 'y', n: '靶子2', f: 'axis', t: 'u', c: 1, a: 3, h: 4, maxh: 4,
  kw: null, items: [], side: 1, fresh: false, acted: false
}];
p.hand = [K.clone(K.byId('i10'))];
p.mana = 10;
K.clickHand(0, 0);   // 装备铁丝钳（需选敌方随从）
ok('道具进入瞄准', K.getState().aim && K.getState().aim.kind === 'gear');
K.clickBoard(1, 0);
ok('装备后 itemsUsed=1', p.itemsUsed === 1, '实际 ' + p.itemsUsed);
ok('目标被沉默（攻=0）', f.board[0] && f.board[0].a === 0, '攻=' + (f.board[0] && f.board[0].a));

// 4) 攻击造成英雄伤害
var m = p.board[0];
m.fresh = false; m.a = 4;
K.clickBoard(0, 0);
K.clickHero(1);
ok('打脸计入伤害统计', p.dmgDealt === 4, '实际 ' + p.dmgDealt);
ok('敌方英雄掉血', f.hp === 26, 'hp=' + f.hp);

// 5) getMatchStats 对外可用
var ms = K.getMatchStats();
ok('getMatchStats 暴露双方统计', ms && ms.length === 2 && ms[0].dmg === 4, JSON.stringify(ms));

console.log('\n任务可完成性');
var pr = PR.defaultProfile();
pr.stats.plays = 1; pr.stats.wins = 1; pr.stats.damage = 30;
pr.stats.cardsPlayed = 7; pr.stats.itemsUsed = 3;
PR.refreshMissions(pr);
function prog(id) {
  var d = PR.DAILY.filter(function (x) { return x.id === id; })[0];
  return PR.missionProgress(pr, 'daily', d);
}
ok('「打出 5 张卡」可完成', prog('d_play').complete === true);
ok('「造成 25 点伤害」可完成', prog('d_dmg').complete === true);
ok('「使用 3 件道具」可完成', prog('d_item').complete === true);
ok('「赢下一场对战」可完成', prog('d_win').complete === true);
var cl = PR.claimMission(pr, 'daily', 'd_dmg');
ok('完成任务可领奖', cl.ok === true && pr.wallet.coins > 1340);

console.log('\n锦标赛奖励');
var bp = PR.defaultProfile();
var before = bp.wallet.coins;
var rr = PR.recordBattle(bp, { win: true, dmg: 10, cardsPlayed: 2, itemsUsed: 0, brawl: true, tier: { id: 1 } });
ok('锦标赛胜利发放赛段奖励', bp.wallet.coins > before + 120, 'coins=' + bp.wallet.coins);
ok('锦标赛胜利累计连胜', bp.progress.brawlWins === 1);
ok('锦标赛发钻石', bp.wallet.gems >= 1, 'gems=' + bp.wallet.gems);

console.log('\n' + '='.repeat(46));
console.log('  通过 ' + pass + ' / ' + (pass + fail) + (fail ? '   失败 ' + fail : ''));
console.log('='.repeat(46));
process.exit(fail ? 1 : 0);
