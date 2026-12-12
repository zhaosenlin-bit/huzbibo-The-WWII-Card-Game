/* 结算用真实统计 + 锦标赛接通对手阵营与赛段奖励 */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');

/* ---------- profile.js：赛段奖励表 + 发放 ---------- */
{
  const F = path.join(SRC, 'profile.js');
  let t = fs.readFileSync(F, 'utf8');
  const rep = (o, n, tag) => {
    if (!t.includes(o)) { console.log('MISS profile.js :: ' + tag); return; }
    t = t.replace(o, n); console.log('OK   profile.js :: ' + tag);
  };

  rep(`  function recordBattle(p, res) {`,
`  /* 锦标赛赛段奖励（与 UI 的赛段表一致） */
  var TIER_REWARDS = {
    1: { coins: 200, honor: 1 },
    2: { coins: 350, honor: 2 },
    3: { coins: 600, gems: 2 },
    4: { coins: 900, gems: 4 },
    5: { coins: 1500, gems: 8, packs: 3 }
  };

  function recordBattle(p, res) {`,
'赛段奖励表');

  rep(`    if (res.win && res.brawl) { reward.coins += 80; reward.gems += 1; }`,
`    if (res.win && res.brawl) {
      reward.coins += 80; reward.gems += 1;
      /* 赛段额外奖励 */
      var tr = (res.tier && TIER_REWARDS[res.tier.id]) || null;
      if (tr) {
        if (tr.coins) reward.coins += tr.coins;
        if (tr.gems) reward.gems += tr.gems;
        if (tr.honor) reward.honor += tr.honor;
        if (tr.packs) reward.packs += tr.packs;
      }
    }`,
'赛段奖励发放');

  rep(`    DAILY: DAILY,`, `    DAILY: DAILY,\n    TIER_REWARDS: TIER_REWARDS,`, '导出赛段奖励');

  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- index.html：真实统计 + 锦标赛接线 ---------- */
{
  const F = path.join(SRC, 'index.html');
  let t = fs.readFileSync(F, 'utf8');
  const rep = (o, n, tag) => {
    if (!t.includes(o)) { console.log('MISS index.html :: ' + tag); return; }
    t = t.replace(o, n); console.log('OK   index.html :: ' + tag);
  };

  /* 结算：用引擎的真实统计 */
  rep(`        var win = ev.winner === 0;
        var rs = KARDS_META.settle({
          win: win, dmg: 0, cardsPlayed: 0, itemsUsed: 0,
          brawl: !!(window.KARDS_BRAWL && window.KARDS_BRAWL.tier)
        });`,
`        var win = ev.winner === 0;
        var ms = KARDS.getMatchStats();
        var st = (ms && ms[0]) || { dmg: 0, cards: 0, items: 0 };
        var rs = KARDS_META.settle({
          win: win, dmg: st.dmg, cardsPlayed: st.cards, itemsUsed: st.items,
          brawl: !!(window.KARDS_BRAWL && window.KARDS_BRAWL.tier),
          tier: (window.KARDS_BRAWL && window.KARDS_BRAWL.tier) || null
        });`,
'结算用真实统计');

  /* 锦标赛：AI 对手阵营固定为该赛段 */
  rep(`  $('setupGo').onclick = function () {
    if (vsAI) setupPick[1] = randomNations();`,
`  $('setupGo').onclick = function () {
    var tier = window.KARDS_BRAWL && window.KARDS_BRAWL.tier;
    if (tier) {
      /* 锦标赛：对手国家固定为该赛段指定阵营 */
      setupPick[1] = [tier.foe, randomOneNation()];
    } else if (vsAI) {
      setupPick[1] = randomNations();
    }`,
'锦标赛对手阵营');

  /* randomOneNation 辅助 */
  rep(`  function randomNations() {`,
`  function randomOneNation() {
    var pool = KARDS.NATION_IDS.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    return pool[0];
  }
  function randomNations() {`,
'randomOneNation');

  /* 选阵营页：锦标赛模式下只让玩家选自己 */
  rep(`    var ready = vsAI ? setupPick[0].length === 2 : (setupPick[0].length === 2 && setupPick[1].length === 2);`,
`    var brawlMode = !!(window.KARDS_BRAWL && window.KARDS_BRAWL.tier);
    var ready = brawlMode ? setupPick[0].length === 2
      : (vsAI ? setupPick[0].length === 2 : (setupPick[0].length === 2 && setupPick[1].length === 2));`,
'锦标赛就绪条件');

  rep(`    $('setupHint').textContent = '每人选 2 个国家作为卡组组件 · 牌库 60 张（48 张国家卡 + 12 件道具）';`,
`    var tierNow = window.KARDS_BRAWL && window.KARDS_BRAWL.tier;
    $('setupHint').textContent = tierNow
      ? ('乱斗锦标赛 · ' + tierNow.name + '：对手使用「' + KARDS.NATIONS[tierNow.foe].name + '」阵营，你选 2 个国家')
      : '每人选 2 个国家作为卡组组件 · 牌库 60 张（48 张国家卡 + 12 件道具）';`,
'锦标赛提示文案');

  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- ui-meta.js：赛段奖励取自 profile ---------- */
{
  const F = path.join(SRC, 'ui-meta.js');
  let t = fs.readFileSync(F, 'utf8');
  const rep = (o, n, tag) => {
    if (!t.includes(o)) { console.log('MISS ui-meta.js :: ' + tag); return; }
    t = t.replace(o, n); console.log('OK   ui-meta.js :: ' + tag);
  };

  rep(`  var TIERS = [
    { id: 1, name: '青铜赛段', foe: '轴心',  reward: { coins: 200, honor: 1 } },
    { id: 2, name: '白银赛段', foe: '日本',  reward: { coins: 350, honor: 2 } },
    { id: 3, name: '黄金赛段', foe: '苏联',  reward: { coins: 600, gems: 2 } },
    { id: 4, name: '铂金赛段', foe: '英国',  reward: { coins: 900, gems: 4 } },
    { id: 5, name: '王者赛段', foe: '德国',  reward: { coins: 1500, gems: 8, packs: 3 } }
  ];`,
`  var TIERS = [
    { id: 1, name: '青铜赛段', foe: 'axis' },
    { id: 2, name: '白银赛段', foe: 'japan' },
    { id: 3, name: '黄金赛段', foe: 'ussr' },
    { id: 4, name: '铂金赛段', foe: 'uk' },
    { id: 5, name: '王者赛段', foe: 'germany' }
  ];
  /* 奖励取自 profile.js 的唯一来源，避免两处不一致 */
  function tierReward(id) { return (PR.TIER_REWARDS && PR.TIER_REWARDS[id]) || { coins: 100 }; }`,
'赛段表改用国家 id');

  rep(`        '<div class="bl-f">对手阵营：' + K.NATIONS[t.foe].name + '</div>' +
        '<div class="bl-r">' + Object.keys(t.reward).map(function (k) {`,
`        '<div class="bl-f">对手阵营：' + K.NATIONS[t.foe].name + '</div>' +
        '<div class="bl-r">' + Object.keys(tierReward(t.id)).map(function (k) {
          var rw = tierReward(t.id);`,
'赛段奖励渲染');

  rep(`          return '<span class="cost-' + k + '">' + t.reward[k] + ' ' + (N[k] || k) + '</span>';
        }).join('') + '</div>' +`,
`          return '<span class="cost-' + k + '">' + rw[k] + ' ' + (N[k] || k) + '</span>';
        }).join('') + '</div>' +`,
'赛段奖励取值');

  fs.writeFileSync(F, t, 'utf8');
}
console.log('完成。');
