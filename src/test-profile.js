/* profile.js 单元测试 */
'use strict';
var P = require('./profile.js');

var pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  \u2713 ' + name); }
  else { fail++; console.log('  \u2717 ' + name + (extra ? '  -> ' + extra : '')); }
}

console.log('\n存档');
var st = P.memoryStorage();
var p = P.load(st);
ok('新档默认值', p.wallet.coins === 1340 && p.wallet.gems === 5 && p.progress.level === 1);
P.save(st, p);
var p2 = P.load(st);
ok('存取往返一致', p2.wallet.coins === p.wallet.coins && p2.progress.level === 1);
var p3 = P.load(P.memoryStorage());
ok('空存储返回新档', p3.wallet.coins === 1340);

console.log('\n等级 / 经验');
var q = P.defaultProfile();
var lv = P.applyXp(q, 120);
ok('120 经验升 1 级', lv === 1 && q.progress.level === 2, 'lv=' + lv + ' level=' + q.progress.level);
ok('升级后经验清零', q.progress.xp === 0);
var lv2 = P.applyXp(q, 1000);
ok('一次给 1000 经验连续升级 (曲线递增)', lv2 === 2 && q.progress.level === 4, 'lv=' + lv2 + ' level=' + q.progress.level);

console.log('\n钱包');
var r = P.defaultProfile();
P.grant(r, { coins: 100, gems: 2, packs: 3, honor: 1 });
ok('发放资源', r.wallet.coins === 1440 && r.wallet.gems === 7 && r.wallet.packs === 6 && r.wallet.honor === 1);
ok('资源不足时扣费失败', P.spend(r, { coins: 999999 }) === false && r.wallet.coins === 1440);
ok('扣费成功', P.spend(r, { coins: 400 }) === true && r.wallet.coins === 1040);

console.log('\n商店');
var s = P.defaultProfile();
var b1 = P.buy(s, 'pack1');
ok('买军需箱', b1.ok === true && s.wallet.packs === 4 && s.wallet.coins === 1340 - 300);
s.wallet.coins = 2000;
var b2 = P.buy(s, 'pack5');
ok('买 5 连箱', b2.ok === true && s.wallet.packs === 9, 'packs=' + s.wallet.packs);
var b3 = P.buy(s, 'epic');
ok('钻石不够时买高级箱失败', b3.ok === false && s.wallet.gems === 5);
s.wallet.gems = 50;
var b4 = P.buy(s, 'epic');
ok('钻石够时买高级箱', b4.ok === true && s.wallet.gems === 20);

console.log('\n开箱');
var c = P.defaultProfile();
var pool = [];
['a01','a02','a03','x01','x02','x03','n01','n02','n03'].forEach(function (id, i) {
  pool.push({ id: id, rarity: ['common','common','common','rare','rare','epic','common','rare','legendary'][i] });
});
var op = P.openPack(c, pool);
ok('开箱成功', op.ok === true && op.cards.length === 5, '拿到 ' + (op.cards || []).length);
ok('开箱消耗 1 个箱', c.wallet.packs === 2);
var ownedTotal = Object.keys(c.owned).reduce(function (a, k) { return a + c.owned[k]; }, 0);
ok('开箱后卡牌计入收藏（份数合计 5）', ownedTotal === 5, '份数=' + ownedTotal);
ok('开箱统计+1', c.stats.packsOpened === 1);
var op2 = P.openPack(c, pool, { epic: true });
ok('高级箱保底传说', (op2.cards[4] || {}).rarity === 'legendary');
var c2 = P.defaultProfile(); c2.wallet.packs = 0;
ok('没箱时开箱失败', P.openPack(c2, pool).ok === false);

console.log('\n战斗结算');
var b = P.defaultProfile();
var coinsBefore = b.wallet.coins;
var res = P.recordBattle(b, { win: true, dmg: 30, cardsPlayed: 6, itemsUsed: 2, brawl: false });
ok('胜利发奖', b.wallet.coins > coinsBefore && b.stats.wins === 1 && b.stats.plays === 1);
ok('胜利掉箱', b.wallet.packs === 4);
var loss = P.defaultProfile();
P.recordBattle(loss, { win: false, dmg: 5, cardsPlayed: 2, itemsUsed: 0 });
ok('失败也有少量奖励', loss.wallet.coins > 1340 && loss.stats.losses === 1);

console.log('\n任务');
var m = P.defaultProfile();
P.recordBattle(m, { win: true, dmg: 40, cardsPlayed: 8, itemsUsed: 4 });
P.refreshMissions(m);
var dwin = P.missionProgress(m, 'daily', P.DAILY.filter(function (x) { return x.id === 'd_win'; })[0]);
ok('打赢后「首场胜利」完成', dwin.complete === true, JSON.stringify(dwin));
var cl = P.claimMission(m, 'daily', 'd_win');
ok('领取任务奖励', cl.ok === true && m.wallet.coins > 1340);
var cl2 = P.claimMission(m, 'daily', 'd_win');
ok('不能重复领取', cl2.ok === false);
var dplay = P.missionProgress(m, 'daily', P.DAILY.filter(function (x) { return x.id === 'd_play'; })[0]);
ok('打出 8 张卡满足「打出5张」', dplay.complete === true);

console.log('\n汇总视图');
var sum = P.summary(m);
ok('汇总字段齐全', sum.coins !== undefined && sum.level >= 1 && sum.unique >= 0);

console.log('\n' + '='.repeat(46));
console.log('  通过 ' + pass + ' / ' + (pass + fail) + (fail ? '   失败 ' + fail : ''));
console.log('='.repeat(46));
process.exit(fail ? 1 : 0);
