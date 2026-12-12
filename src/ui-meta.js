/* ==========================================================
   ui-meta.js — 元游戏界面（主菜单 / 收藏 / 商店 / 军需箱 / 任务 / 锦标赛）
   依赖：window.KARDS（引擎）、window.KARDS_PROFILE（存档）、window.KARDS_ART（美术）
   ========================================================== */
(function () {
  'use strict';
  var K = window.KARDS, PR = window.KARDS_PROFILE, ART = window.KARDS_ART;
  /* 音效（可选模块，没加载也不影响游戏） */
  function sfx(name) { if (window.KARDS_AUDIO) window.KARDS_AUDIO.sfx(name); }

  var $ = function (id) { return document.getElementById(id); };
  function mk(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  var P = null;          // 当前存档
  var ST = null;         // 存储适配器
  var metaMode = 'collection';
  var lastPack = null;   // 最近一次开箱结果

  /* ---------------- 卡背样式（原创，按阵营） ---------------- */
  var BACKS = [
    { id: 'ussr',    label: '苏联', mark: '★', c1: '#8c2f22', c2: '#3a1512', ink: '#e8c15a' },
    { id: 'uk',      label: '英国', mark: '✚', c1: '#2f4d6b', c2: '#14243a', ink: '#e6e2d4' },
    { id: 'japan',   label: '日本', mark: '◈', c1: '#5c4a2a', c2: '#241d12', ink: '#e8dcc0' },
    { id: 'germany', label: '德国', mark: '✠', c1: '#3a4242', c2: '#181c1c', ink: '#dfe4e4' },
    { id: 'ally',    label: '盟军', mark: '✦', c1: '#2f5f4a', c2: '#14261e', ink: '#e4ece4' }
  ];

  function backEl(b, w, h, rot) {
    var d = el('div', 'cardback');
    d.style.width = w + 'px'; d.style.height = h + 'px';
    d.style.setProperty('--b1', b.c1);
    d.style.setProperty('--b2', b.c2);
    d.style.setProperty('--bi', b.ink);
    d.style.transform = 'rotate(' + (rot || 0) + 'deg)';
    d.innerHTML = '<div class="cb-inner"><span class="cb-mark">' + b.mark + '</span></div>';
    return d;
  }

  /* ---------------- 资源条 ---------------- */
  function renderTopBar() {
    var s = PR.summary(P);
    var bar = $('topbar');
    if (!bar) return;
    bar.innerHTML = '';
    var seg = function (cls, html) { var d = mk('div', 'tb-seg ' + cls, ''); d.innerHTML = html; return d; };

    bar.appendChild(seg('tb-id', '' +
      '<div class="tb-avatar"><span class="tb-lv">' + s.level + '</span></div>' +
      '<div class="tb-idtext"><div class="tb-name">' + P.name + '</div>' +
      '<div class="tb-tag">KARDS 指挥官</div></div>'));

    bar.appendChild(seg('tb-res', '<span class="tb-ic ic-card"></span><b>' + s.total + '</b><span class="tb-lab">卡牌</span>'));
    bar.appendChild(seg('tb-res', '<span class="tb-ic ic-star"></span><b>' + s.coins + '</b><span class="tb-lab">星章</span>'));
    bar.appendChild(seg('tb-res', '<span class="tb-ic ic-gem"></span><b>' + s.gems + '</b><span class="tb-lab">钻石</span>'));
    bar.appendChild(seg('tb-res', '<span class="tb-ic ic-fleur"></span><b>' + s.honor + '</b><span class="tb-lab">荣誉</span>'));
    var right = seg('tb-right', '');
    var mkMini = function (label, fn) {
      var b = mk('button', 'tb-mini', label);
      b.onclick = function () { sfx('click'); fn(); };
      right.appendChild(b);
    };
    mkMini('卡牌图鉴', function () { if (window.KARDS_GO_LIB) window.KARDS_GO_LIB(); });
    mkMini('玩法指南', function () { if (window.KARDS_GO_HELP) window.KARDS_GO_HELP(); });
    /* 音效 / 音乐开关 */
    if (window.KARDS_AUDIO) {
      var ast = window.KARDS_AUDIO.state();
      var sb = mk('button', 'tb-mini', ast.sfx ? '音效 开' : '音效 关');
      sb.onclick = function () { window.KARDS_AUDIO.toggleSfx(); renderTopBar(); };
      right.appendChild(sb);
      var mb = mk('button', 'tb-mini', ast.music ? '音乐 开' : '音乐 关');
      mb.onclick = function () { window.KARDS_AUDIO.toggleMusic(); renderTopBar(); };
      right.appendChild(mb);
    }
    right.appendChild(mk('span', 'tb-ic ic-gear'));
    bar.appendChild(right);
  }

  /* ---------------- 侧边栏 ---------------- */
  var MENU_ITEMS = [
    { id: 'play',    icon: '▶', label: '开始' },
    { id: 'collection', icon: '♠', label: '卡牌' },
    { id: 'shop',    icon: '$', label: '商店' },
    { id: 'missions',icon: '✓', label: '任务' },
    { id: 'crates',  icon: '▣', label: '军需箱' }
  ];

  function renderSide() {
    var side = $('sidenav');
    if (!side) return;
    side.innerHTML = '';
    MENU_ITEMS.forEach(function (it) {
      var b = el('button', 'side-btn' + (menuSel === it.id ? ' on' : ''),
        '<span class="side-ic">' + it.icon + '</span><span class="side-lab">' + it.label + '</span>' +
        (it.id === 'crates' && P.wallet.packs > 0 ? '<span class="side-badge">' + P.wallet.packs + '</span>' : ''));
      b.onclick = function () {
        sfx('click');
        if (it.id === 'play') { menuSel = 'play'; renderMenu(); }
        else if (window.KARDS_META_ACTION) window.KARDS_META_ACTION(it.id);
      };
      side.appendChild(b);
    });
  }

  /* ---------------- 主菜单 ---------------- */
  var menuSel = 'play';

  function renderMenu() {
    renderTopBar();
    renderSide();
    var stage = $('menustage');
    if (!stage) return;
    stage.innerHTML = '';

    if (menuSel === 'play') {
      /* 卡背扇形 */
      var fan = el('div', 'fan');
      BACKS.forEach(function (b, i) {
        var rot = (i - 2) * 9;
        var d = backEl(b, 132, 186, rot);
        d.style.marginLeft = (i === 0 ? 0 : -46);
        d.style.zIndex = String(10 - Math.abs(i - 2));
        fan.appendChild(d);
      });
      stage.appendChild(fan);

      var info = el('div', 'menu-caption',
        '<div class="menu-title">最新卡组列表</div>' +
        '<div class="menu-sub">需要一套实用的卡组，或是想要获得卡组构筑想法？</div>');
      stage.appendChild(info);

      /* 右侧模式入口 —— 原有对战入口保留 */
      var right = el('div', 'menu-right');
      var mkTile = function (cls, art, txt, fn) {
        var b = el('button', 'mode-tile ' + cls,
          '<div class="tile-art">' + art + '</div><div class="tile-txt">' + txt + '</div>');
        b.onclick = function () { sfx('click'); fn(); };
        right.appendChild(b);
      };
      mkTile('vs', '▶', '双人对战', function () { startBattle(false); });
      mkTile('ai', '⚔', '人机对战', function () { startBattle(true); });
      mkTile('brawl', '✦', '乱斗锦标赛', function () { openMeta('brawl'); });
      mkTile('pack', '▣', '打开卡包', function () { openMeta('crates'); });
      stage.appendChild(right);

      /* 底部进度轨 */
      var bottom = el('div', 'menu-bottom');
      var crate = el('div', 'mb-block',
        '<div class="mb-t">军需箱</div>' +
        '<div class="mb-crate">▣</div>' +
        '<div class="mb-prog"><i style="width:' + Math.min(100, P.wallet.packs * 12) + '%"></i></div>' +
        '<div class="mb-n">还有 ' + P.wallet.packs + ' 个未开启</div>');
      crate.onclick = function () { openMeta('crates'); };
      bottom.appendChild(crate);

      var mis = el('div', 'mb-block mb-mid',
        '<div class="mb-t">任务</div>' +
        '<div class="mb-tasks">' + dailyMini() + '</div>');
      mis.onclick = function () { openMeta('missions'); };
      bottom.appendChild(mis);

      var track = el('div', 'mb-track');
      var steps = [
        { n: 19, k: 'st' }, { k: 'st' }, { k: 'cd' }, { k: 'cd' }, { k: 'pk' }
      ];
      steps.forEach(function (s) {
        track.appendChild(el('div', 'mb-step ' + s.k, s.n !== undefined ? '<b>' + s.n + '</b>' : ''));
      });
      bottom.appendChild(track);
      stage.appendChild(bottom);
    } else {
      openMeta(menuSel);
    }
  }

  function dailyMini() {
    var out = [];
    PR.DAILY.forEach(function (d) {
      var m = PR.missionProgress(P, 'daily', d);
      out.push('<div class="mb-task' + (m.complete ? ' done' : '') + '">' +
        (m.complete ? '✓ ' : '○ ') + d.name + '</div>');
    });
    return out.slice(0, 3).join('');
  }

  /* ---------------- 元游戏通用屏 ---------------- */
  function openMeta(mode) {
    metaMode = mode;
    if (window.KARDS_GO) window.KARDS_GO('meta');
    renderMeta();
  }

  function renderMeta() {
    var host = $('metabody');
    if (!host) return;
    host.innerHTML = '';
    var head = $('metahead');
    var TITLES = { collection: '我的卡牌', shop: '商店', missions: '任务', crates: '军需箱', brawl: '乱斗锦标赛' };
    if (head) head.textContent = TITLES[metaMode] || '';
    renderTopBar();

    if (metaMode === 'collection') renderCollection(host);
    else if (metaMode === 'shop') renderShop(host);
    else if (metaMode === 'missions') renderMissions(host);
    else if (metaMode === 'crates') renderCrates(host);
    else if (metaMode === 'brawl') renderBrawl(host);
  }

  /* --- 收藏 --- */
  function renderCollection(host) {
    var owned = P.owned;
    var all = K.CARDS;
    var bar = el('div', 'meta-filter');
    var nations = ['ally', 'axis', 'neutral', 'ussr', 'uk', 'japan', 'germany'];
    var filt = collFilter || 'all';
    var mkChip = function (id, label) {
      var c = mk('button', 'chip' + (filt === id ? ' on' : ''), label);
      c.onclick = function () { collFilter = id; renderMeta(); };
      return c;
    };
    bar.appendChild(mkChip('all', '全部'));
    nations.forEach(function (n) { bar.appendChild(mkChip(n, K.NATIONS[n].name)); });
    host.appendChild(bar);

    var ownedIds = Object.keys(owned);
    var list = ownedIds.length ? ownedIds.map(function (id) { return K.byId(id); }).filter(Boolean) : [];
    if (filt !== 'all') list = list.filter(function (c) { return c.f === filt; });
    list.sort(function (a, b) { return a.c - b.c; });

    var info = el('div', 'meta-info',
      '已收集 <b>' + Object.keys(owned).length + '</b> / ' + all.length + ' 种卡牌（' +
      PR.summary(P).total + ' 张）');
    host.appendChild(info);

    var grid = el('div', 'meta-grid');
    if (!list.length) {
      grid.appendChild(el('div', 'meta-empty', '还没有卡牌 —— 去开军需箱赢一些吧'));
    }
    list.forEach(function (c) {
      var d = KARDS_CARD(c);
      var wrap = el('div', 'own-card');
      wrap.appendChild(d);
      wrap.appendChild(el('div', 'own-count', '×' + owned[c.id]));
      grid.appendChild(wrap);
    });
    host.appendChild(grid);
  }
  var collFilter = 'all';

  /* --- 商店 --- */
  function renderShop(host) {
    var grid = el('div', 'shop-grid');
    PR.SHOP.forEach(function (item) {
      var costTxt = Object.keys(item.cost).map(function (k) {
        return '<span class="cost-' + k + '">' + item.cost[k] + '</span>';
      }).join('');
      var card = el('div', 'shop-item',
        '<div class="shop-ic">' + (item.weight === 'honor' ? '✠' : '▣') + '</div>' +
        '<div class="shop-name">' + item.name + '</div>' +
        '<div class="shop-desc">' + item.desc + '</div>' +
        '<div class="shop-cost">' + costTxt + '</div>' +
        '<button class="btn shop-buy">购买</button>');
      card.querySelector('.shop-buy').onclick = function () {
        var r = PR.buy(P, item.id);
        toast(r.msg);
        if (r.ok) { sfx('buy'); PR.save(ST, P); renderMeta(); renderMenu(); }
      };
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  /* --- 任务 --- */
  function renderMissions(host) {
    PR.refreshMissions(P);
    ['daily', 'campaign'].forEach(function (kind) {
      var list = kind === 'daily' ? PR.DAILY : PR.CAMPAIGN;
      host.appendChild(el('div', 'meta-sec', kind === 'daily' ? '每日任务' : '战役任务'));
      var box = el('div', 'mission-list');
      list.forEach(function (d) {
        var m = PR.missionProgress(P, kind, d);
        var claimed = !!P.missions[kind]['c_' + d.id];
        var row = el('div', 'mission' + (claimed ? ' claimed' : (m.complete ? ' done' : '')),
          '<div class="ms-t">' + d.name + '</div>' +
          '<div class="ms-d">' + d.desc + '（' + Math.min(m.done, m.goal) + '/' + m.goal + '）</div>' +
          '<div class="ms-r">' + Object.keys(d.reward).map(function (k) {
            var N = { coins: '星章', gems: '钻石', honor: '荣誉', packs: '军需箱', xp: '经验' };
            return '<span class="cost-' + k + '">' + d.reward[k] + ' ' + (N[k] || k) + '</span>';
          }).join('') + '</div>' +
          '<button class="btn ms-btn">' + (claimed ? '已领取' : (m.complete ? '领取' : '未完成')) + '</button>');
        if (!claimed && m.complete) {
          row.querySelector('.ms-btn').onclick = function () {
            var r = PR.claimMission(P, kind, d.id);
            toast(r.msg);
            PR.save(ST, P);
            renderMeta(); renderMenu();
          };
        } else {
          row.querySelector('.ms-btn').disabled = true;
        }
        box.appendChild(row);
      });
      host.appendChild(box);
    });
  }

  /* --- 军需箱 --- */
  function renderCrates(host) {
    var s = PR.summary(P);
    var head = el('div', 'crate-head',
      '<div class="crate-big">▣</div>' +
      '<div class="crate-info">你拥有 <b>' + s.packs + '</b> 个军需箱<br>' +
      '<span class="hint">每个军需箱开出 5 张卡，至少 1 张史诗</span></div>' +
      '<button class="btn primary crate-open"' + (s.packs ? '' : ' disabled') + '>开启一个</button>');
    var openBtn = head.querySelector('.crate-open');
    if (openBtn) openBtn.onclick = function () { API.doOpenPack(); };
    host.appendChild(head);

    if (lastPack) {
      var res = el('div', 'pack-result');
      res.appendChild(el('div', 'pk-title', '开箱结果'));
      var row = el('div', 'pk-row');
      lastPack.cards.forEach(function (c, i) {
        var card = KARDS_CARD(K.byId(c.id));
        if (!card) return;
        card.classList.add('pk-card', 'r-' + c.rarity);
        card.style.animationDelay = (i * 0.09) + 's';
        row.appendChild(card);
      });
      res.appendChild(row);
      host.appendChild(res);
    }

    var rar = el('div', 'rarity-legend');
    PR.RARITY.forEach(function (r) {
      var it = el('div', 'rl-item r-' + r.key);
      it.appendChild(el('span', 'rl-dot'));
      it.appendChild(el('span', 'rl-t', r.name));
      it.appendChild(el('span', 'rl-p', r.w + '%'));
      rar.appendChild(it);
    });
    host.appendChild(rar);
  }

  function doOpenPack() {
    var pool = K.CARDS.map(function (c) {
      return { id: c.id, rarity: rarityOf(c) };
    });
    var r = PR.openPack(P, pool);
    if (!r.ok) { toast(r.msg); return; }
    lastPack = r;
    sfx('crate');
    PR.save(ST, P);
    toast('开箱成功！获得 ' + r.cards.length + ' 张卡');
    renderMeta(); renderMenu();
  }

  /* 稀有度：按费用粗分（费用越高越稀有），让开箱有层次 */
  function rarityOf(c) {
    if (c.c >= 7) return 'legendary';
    if (c.c >= 6) return 'epic';
    if (c.c >= 4) return 'rare';
    return 'common';
  }

  /* --- 锦标赛 --- */
  var TIERS = [
    { id: 1, name: '青铜赛段', foe: 'axis' },
    { id: 2, name: '白银赛段', foe: 'japan' },
    { id: 3, name: '黄金赛段', foe: 'ussr' },
    { id: 4, name: '铂金赛段', foe: 'uk' },
    { id: 5, name: '王者赛段', foe: 'germany' }
  ];
  /* 奖励取自 profile.js 的唯一来源，避免两处不一致 */
  function tierReward(id) { return (PR.TIER_REWARDS && PR.TIER_REWARDS[id]) || { coins: 100 }; }

  function renderBrawl(host) {
    var best = P.progress.brawlBest || 0;
    host.appendChild(el('div', 'meta-info',
      '当前最高连胜：<b>' + best + '</b> 场 —— 赢下一场即可推进赛段'));
    var list = el('div', 'brawl-list');
    TIERS.forEach(function (t) {
      var unlocked = t.id <= best + 1;
      var row = el('div', 'brawl' + (unlocked ? '' : ' locked'),
        '<div class="bl-t">' + t.name + '</div>' +
        '<div class="bl-f">对手阵营：' + K.NATIONS[t.foe].name + '</div>' +
        '<div class="bl-r">' + Object.keys(tierReward(t.id)).map(function (k) {
          var rw = tierReward(t.id);
          var N = { coins: '星章', gems: '钻石', honor: '荣誉', packs: '军需箱' };
          return '<span class="cost-' + k + '">' + rw[k] + ' ' + (N[k] || k) + '</span>';
        }).join('') + '</div>' +
        '<button class="btn bl-btn">' + (unlocked ? '挑战' : '未解锁') + '</button>');
      if (unlocked) {
        row.querySelector('.bl-btn').onclick = function () {
          window.KARDS_BRAWL = { tier: t };
          toast('锦标赛：挑战 ' + t.name);
          window.KARDS_GO && window.KARDS_GO('setup');
        };
      } else row.querySelector('.bl-btn').disabled = true;
      list.appendChild(row);
    });
    host.appendChild(list);
  }

  /* ---------------- 卡牌 DOM 构造（复用主界面的样式） ---------------- */
  function KARDS_CARD(c) {
    if (!c) return el('div', 'card');
    var PALETTE = window.KARDS_PALETTE || {};
    var p = PALETTE[c.f] || PALETTE.item || ['#5aa8d8', '#2c5f80', '#d3e4f4', '#152a3c'];
    var d = el('div', 'card f-' + c.f + (c.t === 's' ? ' t-spell' : ''));
    d.style.setProperty('--art1', p[0]);
    d.style.setProperty('--art2', p[1]);
    d.style.setProperty('--art3', p[2]);
    d.style.setProperty('--art4', p[3]);
    var box = el('div', 'artbox');
    box.innerHTML = ART.svgFor(c);
    box.appendChild(el('div', 'cost', c.c));
    if (c.t === 'i') box.appendChild(el('div', 'tagline', '道具'));
    else if (c.f !== 'item' && K.FNAME[c.f]) box.appendChild(el('div', 'fbadge', K.FNAME[c.f]));
    d.appendChild(box);
    var body = el('div', 'cbody');
    body.appendChild(el('div', 'nm', c.n));
    body.appendChild(el('div', 'tx', c.d || ''));
    if (c.kw && c.kw.length) body.appendChild(el('div', 'kw', c.kw.map(function (k) { return K.KW[k] || k; }).join(' · ')));
    d.appendChild(body);
    if (c.t === 'u' && c.a !== undefined) {
      d.appendChild(el('div', 'atk', c.a));
      d.appendChild(el('div', 'hp', c.h));
    }
    return d;
  }

  /* ---------------- toast ---------------- */
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = mk('div', 'toast'); document.body.appendChild(t); }
    t.textContent = msg;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.remove(); }, 1800);
  }

  /* 启动对战（由 index.html 注入的实现） */
  function startBattle(ai, tier) {
    if (window.KARDS_START_BATTLE) window.KARDS_START_BATTLE(ai, tier);
  }

  /* ---------------- 对外接口 ---------------- */
  var API = {
    init: function (storage) {
      ST = storage;
      P = PR.load(ST);
      PR.refreshMissions(P);
      PR.save(ST, P);
      renderMenu();
    },
    profile: function () { return P; },
    renderMenu: renderMenu,
    renderMeta: renderMeta,
    openMeta: openMeta,
    doOpenPack: doOpenPack,
    toast: toast,
    /* 对战结算回调 */
    settle: function (res) {
      var r = PR.recordBattle(P, res);
      PR.save(ST, P);
      renderMenu();
      return r;
    }
  };

  window.KARDS_META = API;
})();
