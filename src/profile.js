/* ==========================================================
   profile.js — 存档 / 经济 / 收集 系统
   ------------------------------------------------------------
   纯逻辑，不碰 DOM。存储通过注入的 storage 适配器完成，
   浏览器里走 localStorage，Electron 里走 userData/profile.json。
   ========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KARDS_PROFILE = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  var KEY = 'kards.profile.v1';

  /* ---------------- 默认档 ---------------- */
  function defaultProfile() {
    return {
      v: 1,
      name: '指挥官',
      wallet: { coins: 1340, gems: 5, honor: 0, packs: 3 },
      owned: {},              // cardId -> 拥有份数
      missions: { daily: {}, campaign: {} },
      stats: { plays: 0, wins: 0, losses: 0, damage: 0, cardsPlayed: 0, itemsUsed: 0, packsOpened: 0 },
      progress: { level: 1, xp: 0, brawlWins: 0, brawlBest: 0 },
      tutorialSeen: false
    };
  }

  /* ---------------- 存储 ---------------- */
  function memoryStorage() {
    var m = {};
    return {
      get: function (k) { return m[k] || null; },
      set: function (k, v) { m[k] = v; return true; }
    };
  }

  function makeStorage(bridge) {
    if (bridge && typeof bridge.load === 'function') {
      return {
        get: function () {
          try { return bridge.load(); } catch (e) { return null; }
        },
        set: function (v) {
          try { bridge.save(v); } catch (e) {}
          return true;
        }
      };
    }
    /* localStorage 兜底 */
    var hasLS = (typeof localStorage !== 'undefined');
    return {
      get: function () {
        if (!hasLS) return null;
        try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
      },
      set: function (v) {
        if (!hasLS) return false;
        try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
        return true;
      }
    };
  }

  function load(storage) {
    var raw = storage.get();
    if (!raw || raw.v !== 1) return defaultProfile();
    var d = defaultProfile();
    /* 浅合并 + 逐字段兜底，兼容旧档 */
    for (var k in d) if (!(k in raw)) raw[k] = d[k];
    for (var w in d.wallet) if (raw.wallet[w] === undefined) raw.wallet[w] = d.wallet[w];
    for (var s in d.stats) if (raw.stats[s] === undefined) raw.stats[s] = d.stats[s];
    for (var p in d.progress) if (raw.progress[p] === undefined) raw.progress[p] = d.progress[p];
    if (!raw.owned) raw.owned = {};
    if (!raw.missions) raw.missions = { daily: {}, campaign: {} };
    if (!raw.missions.daily) raw.missions.daily = {};
    if (!raw.missions.campaign) raw.missions.campaign = {};
    return raw;
  }

  function save(storage, p) { storage.set(p); return p; }

  /* ---------------- 等级 ---------------- */
  function xpForLevel(lv) { return 120 * lv; }
  function applyXp(p, amount) {
    p.progress.xp += amount;
    var leveled = 0;
    while (p.progress.xp >= xpForLevel(p.progress.level)) {
      p.progress.xp -= xpForLevel(p.progress.level);
      p.progress.level++;
      leveled++;
    }
    return leveled;
  }

  /* ---------------- 任务 ---------------- */
  var DAILY = [
    { id: 'd_play',  name: '初试锋芒',   desc: '打出 5 张卡',          goal: 5,   stat: 'cardsPlayed', reward: { coins: 60 } },
    { id: 'd_win',   name: '首场胜利',   desc: '赢下一场对战',          goal: 1,   stat: 'wins',        reward: { coins: 100, honor: 1 } },
    { id: 'd_dmg',   name: '重炮轰鸣',   desc: '造成 25 点伤害',        goal: 25,  stat: 'damage',      reward: { coins: 80 } },
    { id: 'd_item',  name: '装备专家',   desc: '使用 3 件道具',         goal: 3,   stat: 'itemsUsed',   reward: { coins: 70 } },
    { id: 'd_brawl', name: '锦标赛之路', desc: '锦标赛胜利 1 场',       goal: 1,   stat: 'brawlWins',   reward: { gems: 2 } }
  ];

  var CAMPAIGN = [
    { id: 'c1', name: '第一章 · 边境摩擦', desc: '完成 1 场对战',   goal: 1, stat: 'plays',    reward: { coins: 200, packs: 1 } },
    { id: 'c2', name: '第二章 · 钢铁洪流', desc: '累计赢得 3 场',   goal: 3, stat: 'wins',     reward: { coins: 400, packs: 2 } },
    { id: 'c3', name: '第三章 · 战略资源', desc: '打开 3 个军需箱', goal: 3, stat: 'packsOpened', reward: { coins: 600, gems: 3 } },
    { id: 'c4', name: '第四章 · 区域霸权', desc: '锦标赛累计赢 5 场', goal: 5, stat: 'brawlWins', reward: { coins: 800, gems: 5 } },
    { id: 'c5', name: '第五章 · 战争之影', desc: '累计进行 20 场对战', goal: 20, stat: 'plays',   reward: { coins: 1500, packs: 5 } }
  ];

  function missionState(p, kind, def) {
    var done = p.missions[kind][def.id];
    if (done === undefined) {
      /* 从统计快照取当前进度 */
      var base = p.stats[def.stat] || 0;
      if (def.stat === 'brawlWins') base = p.progress.brawlWins || 0;
      done = Math.min(base, def.goal);
      p.missions[kind][def.id] = done;
    }
    return done;
  }

  function missionProgress(p, kind, def) {
    var done = missionState(p, kind, def);
    return { def: def, done: done, goal: def.goal, complete: done >= def.goal,
             claimed: !!(p.missions[kind]['c_' + def.id]) };
  }

  function refreshMissions(p) {
    var all = DAILY.concat(CAMPAIGN);
    all.forEach(function (def) {
      var kind = DAILY.indexOf(def) >= 0 ? 'daily' : 'campaign';
      var cur = p.stats[def.stat] || 0;
      if (def.stat === 'brawlWins') cur = p.progress.brawlWins || 0;
      var prev = p.missions[kind][def.id] || 0;
      if (!p.missions[kind]['c_' + def.id]) {
        p.missions[kind][def.id] = Math.min(cur, def.goal);
      }
    });
  }

  function claimMission(p, kind, id) {
    var list = kind === 'daily' ? DAILY : CAMPAIGN;
    var def = null;
    list.forEach(function (d) { if (d.id === id) def = d; });
    if (!def) return { ok: false, msg: '任务不存在' };
    if (p.missions[kind]['c_' + id]) return { ok: false, msg: '奖励已领取' };
    refreshMissions(p);
    var done = p.missions[kind][id] || 0;
    if (done < def.goal) return { ok: false, msg: '任务未完成' };
    p.missions[kind]['c_' + id] = 1;
    grant(p, def.reward);
    return { ok: true, msg: '已领取奖励', reward: def.reward };
  }

  /* ---------------- 钱包 ---------------- */
  function grant(p, r) {
    if (!r) return;
    if (r.coins) p.wallet.coins += r.coins;
    if (r.gems) p.wallet.gems += r.gems;
    if (r.honor) p.wallet.honor += r.honor;
    if (r.packs) p.wallet.packs += r.packs;
    if (r.xp) applyXp(p, r.xp);
  }

  function spend(p, cost) {
    for (var k in cost) {
      if ((p.wallet[k] || 0) < cost[k]) return false;
    }
    for (var j in cost) p.wallet[j] -= cost[j];
    return true;
  }

  /* ---------------- 商店 ---------------- */
  var SHOP = [
    { id: 'pack1',  name: '军需箱',       desc: '5 张卡，含 1 张史诗及以上', cost: { coins: 300 },  weight: 'normal' },
    { id: 'pack5',  name: '军需箱 ×5',    desc: '一次获得 5 个军需箱',        cost: { coins: 1400 }, weight: 'bulk' },
    { id: 'epic',   name: '高级军需箱',   desc: '5 张卡，含 1 张传说',        cost: { gems: 30 },   weight: 'epic' },
    { id: 'honor1', name: '荣誉徽章',     desc: '永久获得 1 点荣誉',          cost: { coins: 900 },  weight: 'honor' }
  ];

  function buy(p, itemId) {
    var item = null;
    SHOP.forEach(function (s) { if (s.id === itemId) item = s; });
    if (!item) return { ok: false, msg: '商品不存在' };
    if (item.weight === 'bulk') {
      if (!spend(p, item.cost)) return { ok: false, msg: '资源不足' };
      p.wallet.packs += 5;
      return { ok: true, msg: '获得 5 个军需箱', item: item };
    }
    if (!spend(p, item.cost)) return { ok: false, msg: '资源不足' };
    if (item.weight === 'honor') { p.wallet.honor += 1; return { ok: true, msg: '获得 1 点荣誉', item: item }; }
    p.wallet.packs += 1;
    return { ok: true, msg: '获得 1 个军需箱', item: item };
  }

  /* ---------------- 开箱 ---------------- */
  var RARITY = [
    { key: 'common',    name: '普通', w: 60 },
    { key: 'rare',      name: '稀有', w: 27 },
    { key: 'epic',      name: '史诗', w: 10 },
    { key: 'legendary', name: '传说', w: 3 }
  ];

  function rollRarity(force) {
    if (force) return force;
    var total = RARITY.reduce(function (a, r) { return a + r.w; }, 0);
    var x = Math.random() * total;
    for (var i = 0; i < RARITY.length; i++) { x -= RARITY[i].w; if (x <= 0) return RARITY[i].key; }
    return 'common';
  }

  function openPack(p, cardPool, opts) {
    opts = opts || {};
    if (p.wallet.packs <= 0) return { ok: false, msg: '没有军需箱' };
    p.wallet.packs--;
    p.stats.packsOpened++;
    var n = opts.count || 5;
    var got = [];
    for (var i = 0; i < n; i++) {
      /* 至少一张史诗；高级箱保底传说 */
      var force = null;
      if (i === n - 1) force = opts.epic ? 'legendary' : 'epic';
      var pick = null;
      var guard = 0;
      while (!pick && guard++ < 40) {
        var r = rollRarity(force);
        var cands = cardPool.filter(function (c) { return (c.rarity || 'common') === r; });
        if (!cands.length) cands = cardPool;
        if (cands.length) pick = cands[Math.floor(Math.random() * cands.length)];
        if (!pick) force = null;
      }
      if (!pick) continue;
      got.push({ id: pick.id, rarity: pick.rarity || 'common' });
      p.owned[pick.id] = (p.owned[pick.id] || 0) + 1;
    }
    return { ok: true, msg: '开箱成功', cards: got };
  }

  /* ---------------- 战斗结算 ---------------- */
  /* 锦标赛赛段奖励（与 UI 的赛段表一致） */
  var TIER_REWARDS = {
    1: { coins: 200, honor: 1 },
    2: { coins: 350, honor: 2 },
    3: { coins: 600, gems: 2 },
    4: { coins: 900, gems: 4 },
    5: { coins: 1500, gems: 8, packs: 3 }
  };

  function recordBattle(p, res) {
    /* res: {win:bool, dmg:number, cardsPlayed:number, itemsUsed:number, brawl:bool} */
    p.stats.plays++;
    if (res.win) p.stats.wins++; else p.stats.losses++;
    p.stats.damage += res.dmg || 0;
    p.stats.cardsPlayed += res.cardsPlayed || 0;
    p.stats.itemsUsed += res.itemsUsed || 0;
    if (res.brawl) {
      if (res.win) p.progress.brawlWins++;
      if (res.win) p.progress.brawlBest = Math.max(p.progress.brawlBest, p.progress.brawlWins);
    }
    var reward = res.win
      ? { coins: 120, xp: 60, packs: 1 }
      : { coins: 35, xp: 20 };
    if (res.win && res.brawl) {
      reward.coins += 80; reward.gems += 1;
      /* 赛段额外奖励 */
      var tr = (res.tier && TIER_REWARDS[res.tier.id]) || null;
      if (tr) {
        if (tr.coins) reward.coins += tr.coins;
        if (tr.gems) reward.gems += tr.gems;
        if (tr.honor) reward.honor += tr.honor;
        if (tr.packs) reward.packs += tr.packs;
      }
    }
    grant(p, reward);
    refreshMissions(p);
    return { reward: reward, level: p.progress.level };
  }

  /* ---------------- 统计视图 ---------------- */
  function summary(p) {
    var total = Object.keys(p.owned).reduce(function (a, k) { return a + p.owned[k]; }, 0);
    return {
      unique: Object.keys(p.owned).length,
      total: total,
      coins: p.wallet.coins,
      gems: p.wallet.gems,
      honor: p.wallet.honor,
      packs: p.wallet.packs,
      level: p.progress.level,
      xp: p.progress.xp,
      xpNeed: xpForLevel(p.progress.level),
      wins: p.stats.wins,
      losses: p.stats.losses
    };
  }

  return {
    KEY: KEY,
    defaultProfile: defaultProfile,
    makeStorage: makeStorage,
    memoryStorage: memoryStorage,
    load: load,
    save: save,
    summary: summary,
    applyXp: applyXp,
    xpForLevel: xpForLevel,
    grant: grant,
    spend: spend,
    buy: buy,
    openPack: openPack,
    recordBattle: recordBattle,
    claimMission: claimMission,
    missionProgress: missionProgress,
    refreshMissions: refreshMissions,
    DAILY: DAILY,
    TIER_REWARDS: TIER_REWARDS,
    CAMPAIGN: CAMPAIGN,
    SHOP: SHOP,
    RARITY: RARITY
  };
});
