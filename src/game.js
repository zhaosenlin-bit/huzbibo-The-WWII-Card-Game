/* ==========================================================
   KARDS Mini — 个人二战卡牌 · 规则引擎
   50 张卡牌（盟军 20 / 轴心 20 / 中立 10）+ 12 件道具
   纯逻辑层，不依赖 DOM，可在 Node 中直接测试
   ========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KARDS = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  /* ---------------- 卡池 ----------------
     t: 'u' 兵种 / 's' 法术 / 'i' 道具
     kw: taunt 嘲讽 / charge 冲锋 / stealth 隐蔽 / ephemeral 消耗 / blast 爆破
     fx: 效果标识，由 battlecry / spellFx / gearFx / reap 分派
  */
  var CARDS = [
    /* ---- 盟军 20 ---- */
    {id:'a01',f:'ally',t:'u',n:'步兵',c:1,a:1,h:2,d:'基础步兵。'},
    {id:'a02',f:'ally',t:'u',n:'步枪兵',c:2,a:3,h:2,d:'高攻低血，适合抢先手。'},
    {id:'a03',f:'ally',t:'u',n:'侦察兵',c:2,a:2,h:2,kw:['stealth'],d:'隐蔽：对方无法选中它。'},
    {id:'a04',f:'ally',t:'s',n:'情报部门',c:2,fx:'draw2',d:'抽 2 张牌。'},
    {id:'a05',f:'ally',t:'u',n:'工兵',c:3,a:2,h:3,kw:['blast'],d:'爆破：死亡时对敌方英雄造成 1 点伤害。'},
    {id:'a06',f:'ally',t:'u',n:'坦克组',c:3,a:2,h:4,fx:'crew',d:'战吼：相邻友方随从 +1/+1。'},
    {id:'a07',f:'ally',t:'u',n:'战地医生',c:3,a:1,h:4,fx:'healAll',d:'战吼：所有友方随从恢复 2 点生命。'},
    {id:'a08',f:'ally',t:'u',n:'侦察组长',c:3,a:3,h:3,fx:'draw1',d:'战吼：抽 1 张牌。'},
    {id:'a09',f:'ally',t:'u',n:'机枪手',c:3,a:4,h:3,d:'稳定的正面输出。'},
    {id:'a10',f:'ally',t:'s',n:'野战医院',c:3,fx:'heal6',d:'己方英雄恢复 6 点生命。'},
    {id:'a11',f:'ally',t:'s',n:'空袭',c:3,fx:'dmg2',need:'any',d:'对任意目标造成 2 点伤害。'},
    {id:'a12',f:'ally',t:'u',n:'突击兵',c:4,a:4,h:2,kw:['charge'],d:'冲锋：入场当回合即可攻击。'},
    {id:'a13',f:'ally',t:'u',n:'爆破专家',c:4,a:3,h:5,kw:['blast'],d:'爆破：死亡时对敌方英雄造成 1 点伤害。'},
    {id:'a14',f:'ally',t:'u',n:'狙击手',c:4,a:3,h:2,fx:'snipe',d:'战吼：消灭一个攻击力 ≤3 的敌方随从。'},
    {id:'a15',f:'ally',t:'u',n:'掷弹兵',c:4,a:3,h:4,kw:['artillery'],fx:'splash1',d:'战吼：对所有敌方随从造成 1 点伤害。炮兵：攻击任何单位都不受反击伤害。'},
    {id:'a16',f:'ally',t:'u',n:'反坦克炮',c:4,a:2,h:8,kw:['taunt','artillery'],d:'嘲讽：厚重的钢铁防线。炮兵：攻击任何单位都不受反击伤害。'},
    {id:'a17',f:'ally',t:'s',n:'空中支援',c:4,fx:'dmg3',need:'any',d:'对任意目标造成 3 点伤害。'},
    {id:'a18',f:'ally',t:'s',n:'火力支援',c:5,fx:'dmg3All',d:'对所有敌方随从造成 3 点伤害。'},
    {id:'a19',f:'ally',t:'u',n:'支援坦克',c:5,a:5,h:5,fx:'crew',d:'战吼：相邻友方随从 +1/+1。'},
    {id:'a20',f:'ally',t:'u',n:'盟军指挥官',c:6,a:5,h:6,fx:'buffAll',d:'战吼：所有友方随从 +1/+1。'},

    /* ---- 经典系列（保留初版手感） ---- */
    {id:'a21',f:'ally',t:'u',n:'战壕小组',c:2,a:0,h:4,kw:['taunt'],d:'嘲讽：廉价结实的防线，专挡大伤害。'},
    {id:'a22',f:'ally',t:'u',n:'中型坦克',c:4,a:4,h:5,d:'攻守均衡的主力装甲。'},
    {id:'a23',f:'ally',t:'u',n:'王牌飞行员',c:5,a:6,h:4,kw:['fighter'],d:'高攻脆皮，一击致命。战斗机：能反击轰炸机。'},
    {id:'a24',f:'ally',t:'s',n:'前线补给',c:1,fx:'mana1',d:'本回合 +1 法力。'},
    {id:'a25',f:'ally',t:'s',n:'动员令',c:2,fx:'draw2',d:'抽 2 张牌。'},
    {id:'a26',f:'ally',t:'u',n:'81mm 迫击炮',c:3,a:2,h:3,kw:['artillery'],d:'炮兵：攻击任何单位都不受反击伤害。'},
    {id:'a27',f:'ally',t:'u',n:'P-51 野马战斗机',c:4,a:3,h:3,kw:['fighter'],d:'战斗机：只有战斗机能反击轰炸机。'},
    {id:'a28',f:'ally',t:'u',n:'B-17 重型轰炸机',c:6,a:6,h:5,kw:['bomber'],d:'轰炸机：攻击非战斗机不受反击；别人攻击它也不受反击。'},

    /* ---- 轴心 20 ---- */
    {id:'x01',f:'axis',t:'u',n:'冲锋兵',c:2,a:3,h:1,kw:['charge'],d:'冲锋：以命换命的突进。'},
    {id:'x02',f:'axis',t:'u',n:'铁丝网',c:2,a:0,h:5,kw:['taunt'],d:'嘲讽：廉价的绊脚防线。'},
    {id:'x03',f:'axis',t:'u',n:'掷手兵',c:2,a:2,h:3,kw:['artillery'],fx:'splash1',d:'战吼：对所有敌方随从造成 1 点伤害。炮兵：攻击任何单位都不受反击伤害。'},
    {id:'x04',f:'axis',t:'u',n:'伞兵',c:3,a:2,h:3,kw:['charge'],d:'冲锋：空降切入敌后。'},
    {id:'x05',f:'axis',t:'u',n:'突击手',c:3,a:3,h:3,fx:'powAll',d:'战吼：所有友方随从 +1 攻击力。'},
    {id:'x06',f:'axis',t:'u',n:'工程兵',c:3,a:2,h:4,fx:'powAll',d:'战吼：所有友方随从 +1 攻击力。'},
    {id:'x07',f:'axis',t:'u',n:'火焰喷射器',c:4,a:5,h:3,fx:'splash1',d:'战吼：清理敌方小部队。'},
    {id:'x08',f:'axis',t:'u',n:'俯冲轰炸机',c:4,a:4,h:3,kw:['bomber'],fx:'splash2',d:'战吼：对所有敌方随从造成 2 点伤害。轰炸机：攻击非战斗机不受反击，攻击它也不受反击。'},
    {id:'x09',f:'axis',t:'s',n:'毒气战',c:3,fx:'dmg2All',d:'对所有敌方随从造成 2 点伤害。'},
    {id:'x10',f:'axis',t:'s',n:'焦土',c:3,fx:'dmg1All',d:'对场上所有随从造成 1 点伤害。'},
    {id:'x11',f:'axis',t:'s',n:'铁十字勋章',c:3,fx:'grant22',need:'own',d:'使一个友方随从 +2/+2。'},
    {id:'x12',f:'axis',t:'s',n:'宣传机器',c:4,fx:'pow2',d:'所有友方随从 +2 攻击力。'},
    {id:'x13',f:'axis',t:'u',n:'坦克王牌',c:5,a:6,h:6,d:'厚重的装甲拳头。'},
    {id:'x14',f:'axis',t:'s',n:'闪电战',c:5,fx:'dmg5draw',need:'foe',d:'对一个敌方随从造成 5 点伤害并抽 1 张牌。'},
    {id:'x15',f:'axis',t:'u',n:'海岸炮',c:5,a:3,h:8,kw:['taunt','artillery'],d:'嘲讽：封锁射界。炮兵：攻击任何单位都不受反击伤害。'},
    {id:'x16',f:'axis',t:'u',n:'风暴突击队',c:5,a:5,h:4,kw:['charge'],d:'冲锋。'},
    {id:'x17',f:'axis',t:'u',n:'装甲列车',c:6,a:6,h:6,kw:['taunt'],d:'嘲讽：移动的堡垒。'},
    {id:'x18',f:'axis',t:'u',n:'装甲师',c:6,a:5,h:7,kw:['taunt'],d:'嘲讽：钢铁洪流。'},
    {id:'x19',f:'axis',t:'u',n:'虎式坦克',c:7,a:8,h:8,d:'重型坦克王牌，难以阻挡。'},
    {id:'x20',f:'axis',t:'u',n:'间谍',c:2,a:1,h:2,kw:['stealth'],fx:'spyDeath',d:'隐蔽；亡语：抽 1 张牌。'},
    {id:'x21',f:'axis',t:'u',n:'150mm 攻城炮',c:5,a:4,h:6,kw:['artillery'],d:'炮兵：攻击任何单位都不受反击伤害。'},
    {id:'x22',f:'axis',t:'u',n:'BF 109 鹰式战斗机',c:4,a:3,h:3,kw:['fighter'],d:'战斗机：只有战斗机能反击轰炸机。'},
    {id:'x23',f:'axis',t:'u',n:'He 111 重型轰炸机',c:6,a:6,h:5,kw:['bomber'],d:'轰炸机：攻击非战斗机不受反击；别人攻击它也不受反击。'},

    /* ---- 中立 10 ---- */
    {id:'n01',f:'neutral',t:'u',n:'民兵',c:1,a:1,h:1,d:'人手不足也要上。'},
    {id:'n02',f:'neutral',t:'s',n:'征召令',c:1,fx:'draw1',d:'抽 1 张牌。'},
    {id:'n03',f:'neutral',t:'u',n:'流浪者',c:2,a:2,h:2,kw:['ephemeral'],d:'消耗：回合结束即死亡。'},
    {id:'n04',f:'neutral',t:'u',n:'商队',c:3,a:2,h:5,d:'皮糙肉厚。'},
    {id:'n05',f:'neutral',t:'u',n:'战地记者',c:3,a:2,h:3,fx:'draw1',d:'战吼：抽 1 张牌。'},
    {id:'n06',f:'neutral',t:'u',n:'医疗兵',c:3,a:1,h:4,fx:'healAll',d:'战吼：所有友方随从恢复 2 点生命。'},
    {id:'n07',f:'neutral',t:'s',n:'补给车队',c:4,fx:'mana2draw',d:'本回合 +2 法力，抽 1 张牌。'},
    {id:'n08',f:'neutral',t:'u',n:'老兵',c:4,a:4,h:4,fx:'crew',d:'战吼：相邻友方随从 +1/+1。'},
    {id:'n09',f:'neutral',t:'u',n:'无名士兵',c:5,a:5,h:5,kw:['blast'],d:'爆破：死亡时对敌方英雄造成 1 点伤害。'},
    {id:'n10',f:'neutral',t:'s',n:'停战协定',c:5,fx:'peace',d:'恢复 3 点生命，抽 1 张牌，本回合 +1 法力。'},
    {id:'n11',f:'neutral',t:'u',n:'野战炮',c:4,a:3,h:4,kw:['artillery'],d:'炮兵：攻击任何单位都不受反击伤害。'},
    {id:'n12',f:'neutral',t:'u',n:'轻型轰炸机',c:4,a:4,h:3,kw:['bomber'],d:'轰炸机：攻击非战斗机不受反击；别人攻击它也不受反击。'},
    {id:'n13',f:'neutral',t:'u',n:'民用战斗机',c:3,a:2,h:3,kw:['fighter'],d:'战斗机：只有战斗机能反击轰炸机。'},

    /* ---- 道具 12 ---- */
    {id:'i01',f:'item',t:'i',n:'刺刀',c:1,at:1,ah:0,d:'攻击力 +1。'},
    {id:'i02',f:'item',t:'i',n:'钢盔',c:1,at:0,ah:2,d:'生命值 +2。'},
    {id:'i03',f:'item',t:'i',n:'望远镜',c:1,at:1,ah:1,d:'攻击力 +1，生命值 +1。'},
    {id:'i04',f:'item',t:'i',n:'烟雾弹',c:1,fx:'gStealth',d:'使装备者获得隐蔽。'},
    {id:'i05',f:'item',t:'i',n:'破甲弹',c:2,at:2,ah:0,d:'攻击力 +2。'},
    {id:'i06',f:'item',t:'i',n:'钢板',c:2,at:0,ah:3,d:'生命值 +3。'},
    {id:'i07',f:'item',t:'i',n:'瞄准镜',c:2,at:1,ah:1,d:'攻击力 +1，生命值 +1。'},
    {id:'i08',f:'item',t:'i',n:'军用电台',c:2,fx:'gDraw',d:'装备时抽 1 张牌。'},
    {id:'i09',f:'item',t:'i',n:'急救包',c:2,fx:'gHeal',d:'装备时该随从恢复 3 点生命。'},
    {id:'i10',f:'item',t:'i',n:'铁丝钳',c:2,fx:'gSilence',need:'foe',d:'装备时沉默一个敌方随从。'},
    {id:'i11',f:'item',t:'i',n:'燃烧瓶',c:3,fx:'gBurn',d:'装备时对敌方英雄造成 2 点伤害。'},
    {id:'i12',f:'item',t:'i',n:'掘壕工具',c:3,at:2,ah:2,d:'攻击力 +2，生命值 +2。'},
    {id:'i13',f:'item',t:'i',n:'防弹衣',c:2,at:0,ah:3,d:'生命值 +3。'},
    {id:'i14',f:'item',t:'i',n:'止血绷带',c:1,at:0,ah:1,d:'生命值 +1。'},
    {id:'i15',f:'item',t:'i',n:'穿甲弹',c:3,at:3,ah:0,d:'攻击力 +3。'},
    {id:'i16',f:'item',t:'i',n:'信号弹',c:1,fx:'gDraw',d:'装备时抽 1 张牌。'},
    {id:'i17',f:'item',t:'i',n:'伪装网',c:2,fx:'gStealth',d:'使装备者获得隐蔽。'},
    {id:'i18',f:'item',t:'i',n:'铁拳手套',c:1,at:2,ah:0,d:'攻击力 +2。'}
  ];

  /* 各国卡池由 nations.js 提供（Node require / 浏览器读全局） */
  var NATION_CARDS = (typeof module === 'object' && module.exports && typeof require === 'function')
    ? require('./nations.js')
    : (typeof self !== 'undefined' && self.KARDS_NATIONS ? self.KARDS_NATIONS : {});
  Object.keys(NATION_CARDS).forEach(function (nid) {
    (NATION_CARDS[nid] || []).forEach(function (c) {
      c.f = nid;                       // 国家即阵营标识
      CARDS.push(c);
    });
  });

  /* ---------------- 国家 / 阵营 ----------------
     原有三个泛阵营保持不变；新增四个具体国家，各自 60 张专属卡池 */
  var NATIONS = {
    ally:    { name:'盟军', color:'#4ea1d3', order:1,
               desc:'机动灵活、火力集中。擅长狙击、爆破与空中支援。' },
    axis:    { name:'轴心', color:'#d35b4e', order:2,
               desc:'重装部队、装甲推进与火焰压制。靠嘲讽单位顶住前线。' },
    neutral: { name:'中立', color:'#8a8f9e', order:3,
               desc:'不属于任何阵营的散兵、商人与老兵，各国皆可选用。' },
    ussr:    { name:'苏联', color:'#c0392b', order:4,
               desc:'钢铁洪流。装甲、火力与冬季作战是他们的语言。' },
    uk:      { name:'英国', color:'#8e44ad', order:5,
               desc:'海空优等生。特种作战、情报与制海权是他们的长板。' },
    japan:   { name:'日本', color:'#e67e22', order:6,
               desc:'孤注一掷的舰队航空兵。海陆空同时压上，不留后手。' },
    germany: { name:'德国', color:'#7f8c8d', order:7,
               desc:'精锐装甲与实验性兵器。闪电战、突击工兵与喷气式战斗机。' }
  };
  var NATION_IDS = ['ally','axis','neutral','ussr','uk','japan','germany'];

  var KW = {taunt:'嘲讽', charge:'冲锋', stealth:'隐蔽', ephemeral:'消耗', blast:'爆破',
          bomber:'轰炸机', fighter:'战斗机', artillery:'炮兵'};
  var FNAME = {ally:'盟军', axis:'轴心', neutral:'中立'};
  var HERO_HP = 30, MAX_MANA = 10, START_HAND = 4, BOARD_MAX = 7, NEUTRAL_SLOTS = 8;

  var G = null;          // 当前对局
  var aim = null;        // {kind:'spell'|'gear'|'snipe', card, handIdx}
  var attacker = null;   // {side, idx}
  var onEvent = function () {};   // UI 回调钩子（浏览器里接 render）

  /* ---------------- 基础工具 ---------------- */
  var HAS_DOM = (typeof document !== 'undefined');
  function flip(i) { return i === 0 ? 1 : 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clone(c) {
    var o = {}; for (var k in c) o[k] = c[k];
    o.kw = c.kw ? c.kw.slice() : null;
    o.items = [];
    return o;
  }
  function byId(id) { for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i]; return null; }

  /* ---------------- 关键词 / 数值 ---------------- */
  function has(m, k) { return !!(m.kw && m.kw.indexOf(k) >= 0); }
  function give(m, k) { if (!m.kw) m.kw = []; if (m.kw.indexOf(k) < 0) m.kw.push(k); }
  function take(m, k) { if (m.kw) m.kw = m.kw.filter(function (x) { return x !== k; }); }
  function targetable(m) { return !has(m, 'stealth'); }
  function buff(m, a, h) { m.a += a; if (h) { m.h += h; m.maxh += h; } m.buffed = true; }
  function heal(m, n) { m.h = Math.min(m.maxh, m.h + n); }
  function silence(m) { m.a = 0; m.kw = null; m.items = []; m.muted = true; note(m.n + ' 被沉默', m.side); }

  function foe(i) { return G.players[flip(i)]; }
  function cur() { return G.players[G.turn]; }

  /* ---------------- 日志（无 DOM 时静默） ---------------- */
  function note(txt, side) { onEvent({ type: 'log', text: txt, side: side }); }
  /* 音效提示：引擎只报事件，实际发声交给 audio.js（浏览器里接 UI 回调） */
  function sfx(name) { onEvent({ type: 'sfx', name: name }); }

  /* ---------------- 抽牌 / 伤害 ---------------- */
  function draw(p, n) {
    n = n || 1;
    for (var k = 0; k < n; k++) {
      if (!p.deck.length) {
        p.fatigue++; p.hp -= p.fatigue;
        note(p.name + ' 牌库已空，疲劳造成 ' + p.fatigue + ' 点伤害', p.i);
      } else p.hand.push(p.deck.shift());
    }
    if (n) sfx('card');
  }
  /* 对英雄造成伤害，并计入来源方的伤害统计 */
  function dmgHero(p, n, fromSide) {
    p.hp -= n;
    if (fromSide !== undefined && G && G.players[fromSide]) G.players[fromSide].dmgDealt += n;
    if (n > 0) sfx('hero');
  }

  /* ---------------- 死亡结算 ---------------- */
  function reap(side) {
    var p = G.players[side];
    for (var i = p.board.length - 1; i >= 0; i--) {
      var m = p.board[i];
      if (m.h > 0) continue;
      p.board.splice(i, 1);
      sfx('death');
      note(p.name + ' 的 [' + m.n + '] 被消灭', side);
      if (m.fx === 'spyDeath') { draw(p, 1); note('[' + m.n + '] 亡语：抽 1 张牌', side); }
      if (has(m, 'blast')) {
        dmgHero(foe(side), 1, side);
        note('[' + m.n + '] 爆破：' + foe(side).name + ' 受到 1 点伤害', foe(side).i);
      }
    }
  }
  function reapAll() { reap(0); reap(1); }

  /* ---------------- 战吼 ---------------- */
  function battlecry(p, m) {
    sfx('buff');
    var i = p.board.indexOf(m);
    switch (m.fx) {
      case 'crew':
        if (p.board[i - 1]) buff(p.board[i - 1], 1, 1);
        if (p.board[i + 1]) buff(p.board[i + 1], 1, 1);
        note('[' + m.n + '] 战吼：相邻随从 +1/+1', p.i); break;
      case 'buffAll':
        p.board.forEach(function (x) { if (x !== m) buff(x, 1, 1); });
        note('[' + m.n + '] 战吼：所有友方随从 +1/+1', p.i); break;
      case 'powAll':
        p.board.forEach(function (x) { if (x !== m) buff(x, 1, 0); });
        note('[' + m.n + '] 战吼：所有友方随从 +1 攻击力', p.i); break;
      case 'healAll':
        p.board.forEach(function (x) { heal(x, 2); });
        note('[' + m.n + '] 战吼：友方随从恢复 2 点生命', p.i); break;
      case 'draw1': draw(p, 1); note('[' + m.n + '] 战吼：抽 1 张牌', p.i); break;
      case 'splash1':
        foe(p.i).board.forEach(function (x) { x.h -= 1; });
        note('[' + m.n + '] 战吼：敌方随从全体 -1', p.i); break;
      case 'splash2':
        foe(p.i).board.forEach(function (x) { x.h -= 2; });
        note('[' + m.n + '] 战吼：敌方随从全体 -2', p.i); break;
      case 'splash3':
      foe(p.i).board.forEach(function (x) { x.h -= 3; });
      note('[' + m.n + '] 战吼：敌方随从全体 -3', p.i); break;
    case 'powAll3':
      p.board.forEach(function (x) { if (x !== m) buff(x, 3, 0); });
      note('[' + m.n + '] 战吼：所有友方随从 +3 攻击力', p.i); break;
    case 'healAll4':
      p.board.forEach(function (x) { heal(x, 4); });
      note('[' + m.n + '] 战吼：友方随从恢复 4 点生命', p.i); break;
    case 'selfBuff':
      buff(m, 2, 2);
      note('[' + m.n + '] 战吼：自身 +2/+2', p.i); break;
    case 'killBC':
      if (canTarget('bc', m)) aim = { kind: 'bc', card: m, handIdx: -1 };
      else onEvent({ type: 'toast', text: '没有可选目标，战吼未发动' });
      break;
    case 'buffRand':
      var pool = foe(p.i).board.filter(function (x) { return targetable(x); });
      if (pool.length) {
        var r = pool[Math.floor(Math.random() * pool.length)];
        buff(r, -2, -2);
        note('[' + m.n + '] 战吼：敌方 [' + r.n + '] -2/-2', p.i);
      }
      break;
    case 'snipe':
        if (canTarget('snipe', m)) aim = { kind: 'snipe', card: m, handIdx: -1 };
        else onEvent({ type: 'toast', text: '没有可选目标，狙击手战吼未发动' });
        break;
    }
  }

  /* ---------------- 法术 ---------------- */
  function spellFx(p, card, tgt) {
    var f = foe(p.i);
    switch (card.fx) {
      case 'dmg2': if (tgt === 'hero') dmgHero(f, 2, p.i); else tgt.h -= 2; break;
      case 'dmg3': if (tgt === 'hero') dmgHero(f, 3, p.i); else tgt.h -= 3; break;
      case 'dmg5draw': if (tgt) { tgt.h -= 5; draw(p, 1); } break;
      case 'dmg2All': f.board.forEach(function (x) { x.h -= 2; }); note('毒气战：敌方随从全体 -2', f.i); break;
      case 'dmg3All': f.board.forEach(function (x) { x.h -= 3; }); note('火力支援：敌方随从全体 -3', f.i); break;
      case 'dmg1All':
        G.players.forEach(function (q) { q.board.forEach(function (x) { x.h -= 1; }); });
        note('焦土：全体随从 -1', -1); break;
      case 'pow2': p.board.forEach(function (x) { buff(x, 2, 0); }); note('宣传机器：友方随从 +2 攻击力', p.i); break;
      case 'grant22': if (tgt) { buff(tgt, 2, 2); note('铁十字勋章：[' + tgt.n + '] +2/+2', p.i); } break;
      case 'mana1': p.mana += 1; p.manaBonus += 1; note('前线补给：本回合 +1 法力', p.i); break;
      case 'mana2draw': p.mana += 2; p.manaBonus += 2; draw(p, 1); note('补给车队：+2 法力，抽 1 张牌', p.i); break;
      case 'peace':
        p.hp = Math.min(HERO_HP, p.hp + 3); draw(p, 1); p.mana += 1; p.manaBonus += 1;
        note('停战协定：恢复 3 生命，抽 1 张牌，+1 法力', p.i); break;
      case 'heal6': p.hp = Math.min(HERO_HP, p.hp + 6); note('野战医院：恢复 6 点生命', p.i); break;
      case 'dmg4': if (tgt === 'hero') dmgHero(f, 4, p.i); else tgt.h -= 4; break;
    case 'heal5': p.hp = Math.min(HERO_HP, p.hp + 5); note('恢复 5 点生命', p.i); break;
    case 'draw3': draw(p, 3); break;
    case 'buffAll2': p.board.forEach(function (x) { buff(x, 2, 2); }); note('所有友方随从 +2/+2', p.i); break;
    case 'kill': if (tgt) { var bi = f.board.indexOf(tgt); if (bi >= 0) { f.board.splice(bi, 1); note('[' + tgt.n + '] 被消灭', f.i); } } break;
    case 'drain':
      if (tgt) { tgt.h -= 3; p.hp = Math.min(HERO_HP, p.hp + 3); }
      break;
    case 'draw1': draw(p, 1); break;
      case 'draw2': draw(p, 2); break;
    }
  }

  /* ---------------- 道具 ---------------- */
  function gearFx(p, item, target) {
    var f = foe(p.i);
    switch (item.fx) {
      case 'gStealth': give(target, 'stealth'); note('[' + target.n + '] 获得隐蔽', p.i); break;
      case 'gDraw': draw(p, 1); note('军用电台：抽 1 张牌', p.i); break;
      case 'gHeal': heal(target, 3); note('急救包：[' + target.n + '] 恢复 3 点生命', p.i); break;
      case 'gBurn': dmgHero(f, 2, p.i); note('燃烧瓶：' + f.name + ' 受到 2 点伤害', f.i); break;
      case 'gSilence': silence(target); break;
    }
  }
  function gearOn(p, m, item) {
    if (!m || !item) return false;
    if (p) p.itemsUsed++;
    if (item.at || item.ah) buff(m, item.at || 0, item.ah || 0);
    m.items.push(item.n);
    if (item.fx) gearFx(p, item, m);
    else note(p.name + ' 给 [' + m.n + '] 装备 [' + item.n + ']', p.i);
    sfx('click');
  }

  /* ---------------- 出牌 ---------------- */
  function spend(p, card) {
    p.mana -= card.c;
    var i = p.hand.indexOf(card);
    if (i >= 0) p.hand.splice(i, 1);
  }

  function playUnit(p, card) {
    if (aim) return false;
    if (p.board.length >= BOARD_MAX) { onEvent({ type: 'toast', text: '战场已满（上限 7）' }); return false; }
    spend(p, card);
    p.cardsPlayed++;
    p.board.push({
      id: card.id, n: card.n, f: card.f, c: card.c, fx: card.fx, d: card.d,
      a: card.a, h: card.h, maxh: card.h,
      kw: card.kw ? card.kw.slice() : null,
      items: [], side: p.i, fresh: true, acted: false, buffed: false, muted: false
    });
    note(p.name + ' 召唤 [' + card.n + ']', p.i);
    sfx('unit');
    battlecry(p, p.board[p.board.length - 1]);
    return true;
  }

  function playSpell(p, card, handIdx) {
    if (aim) return false;
    if (card.need && !canTarget('spell', card)) {
      onEvent({ type: 'toast', text: '没有可选目标 —— ' + card.n + ' 打不出' });
      return false;
    }
    spend(p, card);
    p.cardsPlayed++;
    if (card.need) { aim = { kind: 'spell', card: card, handIdx: handIdx }; return true; }
    spellFx(p, card, null);
    sfx('play');
    return true;
  }

  function playGear(p, card, handIdx) {
    if (aim) return false;
    if (!canTarget('gear', card)) {
      onEvent({ type: 'toast', text: card.need === 'foe' ? '敌方没有可选目标 —— ' + card.n + ' 打不出' : '场上没有可装备的随从 —— ' + card.n + ' 用不了' });
      return false;
    }
    spend(p, card);
    aim = { kind: 'gear', card: card, handIdx: handIdx };
    sfx('click');
    return true;
  }

  /* ---------------- 目标合法性 ---------------- */
  /* 能否找到合法目标？用于在设置 aim 之前拦截「无目标可选」的死锁 */
  function canTarget(kind, card) {
    var me = G.turn, foeSide = flip(me);
    var mine = G.players[me].board, theirs = G.players[foeSide].board;
    function any(list, fn) {
      for (var i = 0; i < list.length; i++) if (fn(list[i])) return true;
      return false;
    }
    if (kind === 'snipe') return any(theirs, function (m) { return targetable(m) && m.a <= 3; });
    if (kind === 'bc') return any(theirs, targetable);
    if (kind === 'spell') {
      if (card.need === 'foe') return any(theirs, targetable);
      if (card.need === 'own') return any(mine, targetable);
      if (card.need === 'any') return true;   // 至少还能打英雄
      return true;
    }
    if (kind === 'gear') {
      if (card.need === 'foe') return any(theirs, targetable);
      return any(mine, targetable);
    }
    return true;
  }
  function aimOK(side, m) {
    if (!aim) return false;
    var c = aim.card;
    if (aim.kind === 'snipe') return side !== G.turn && targetable(m) && m.a <= 3;
    if (aim.kind === 'bc') return side !== G.turn && targetable(m);
    if (aim.kind === 'spell') {
      if (c.need === 'foe') return side !== G.turn && targetable(m);
      if (c.need === 'own') return side === G.turn && targetable(m);
      if (c.need === 'any') return targetable(m);
    }
    if (aim.kind === 'gear') {
      if (c.need === 'foe') return side !== G.turn && targetable(m);
      return side === G.turn && targetable(m);
    }
    return false;
  }

  /* ---------------- 攻击 ---------------- */
  function canSwing(m) { return (!m.fresh || has(m, 'charge')) && !m.acted; }
  function tauntIdx(p) {
    for (var i = 0; i < p.board.length; i++) if (has(p.board[i], 'taunt')) return i;
    return -1;
  }

  /* 反击伤害豁免判定。默认双方交战时同时按对方攻击力掉血（见 swing）。
     以下三种情况不产生反击伤害：
       1. 目标是轰炸机   —— 攻击轰炸机的一方不会被反击（轰炸机不会反击任何人）；
       2. 攻击者是轰炸机且目标不是战斗机 —— 轰炸机不受反击；</</text>
       3. 攻击者是炮兵   —— 炮兵在远处开火，不受反击。
     注意：炮兵被攻击时仍会正常反击对方。 */
  function noRetaliation(attacker, target) {
    if (has(target, 'bomber')) return true;
    if (has(attacker, 'bomber') && !has(target, 'fighter')) return true;
    if (has(attacker, 'artillery')) return true;
    return false;
  }

  function swing(side, ai, tj) {
    var p = G.players[side], f = foe(side), m = p.board[ai];
    if (!m || !canSwing(m)) return false;
    var tk = tauntIdx(f);
    if (tj === 'hero') {
      if (tk >= 0) { onEvent({ type: 'toast', text: '必须先攻击带嘲讽的随从' }); return false; }
      m.acted = true; take(m, 'stealth');
      dmgHero(f, m.a, side);
      note('[' + m.n + '] 攻击 ' + f.name + '，造成 ' + m.a + ' 点伤害', f.i);
      return true;
    }
    var t = f.board[tj];
    if (!t) return false;
    if (tk >= 0 && tj !== tk) { onEvent({ type: 'toast', text: '必须先攻击带嘲讽的随从' }); return false; }
    if (!targetable(t)) { onEvent({ type: 'toast', text: '目标处于隐蔽，无法选中' }); return false; }
    m.acted = true; take(m, 'stealth');
    var noRet = noRetaliation(m, t);
    sfx('hit');
    if (!noRet) sfx('counter');
    t.h -= m.a;                       // 攻击方按自身攻击力造成伤害
    if (!noRet) m.h -= t.a;           // 反击伤害（轰炸机 / 炮兵规则见 noRetaliation）
    note('[' + m.n + '] 与 [' + t.n + '] 交战' + (noRet ? '（无反击）' : ''), side);
    return true;
  }

  /* ---------------- 刷新 ---------------- */
  /* 当前 aim 是否还找得到合法目标 */
  function aimHasTarget() {
    if (!aim) return false;
    for (var side = 0; side < 2; side++) {
      var board = G.players[side].board;
      for (var i = 0; i < board.length; i++) if (aimOK(side, board[i])) return true;
    }
    if (aim.kind === 'spell' && aim.card.need === 'any') return true;  // 还能打英雄
    return false;
  }

  function flush() {
    reapAll();
    if (aim && !aimHasTarget()) {
      cancel();
      onEvent({ type: 'toast', text: '目标已消失，操作自动取消' });
    }
    if (checkOver()) return;
    onEvent({ type: 'render' });
  }

  /* ---------------- 回合 ---------------- */
  function beginTurn(i) {
    G.turn = i;
    var p = G.players[i];
    p.maxMana = Math.min(p.maxMana + 1, MAX_MANA);
    p.mana = p.maxMana;
    p.manaBonus = 0;     /* 本回合由法术额外获得的法力，回合开始时清零 */
    draw(p, 1);
    p.board.forEach(function (m) { m.fresh = false; m.acted = false; });   // 失调结束 + 重置攻击次数
    p.board.filter(function (m) { return has(m, 'ephemeral'); })
            .forEach(function (m) { m.h = 0; });                     // 消耗到期
    reapAll();
    aim = null; attacker = null;
    note('—— ' + p.name + ' 的回合 ——', i);
    onEvent({ type: 'turnStart', side: i });
    sfx('turn');
  }

  function endTurn() {
    if (!G || G.over) return;
    if (aim) { cancel(); onEvent({ type: 'toast', text: '已取消未完成的操作' }); }
    G.players.forEach(function (p) {
      p.board.filter(function (m) { return has(m, 'ephemeral'); })
              .forEach(function (m) { m.h = 0; });
    });
    reapAll();
    if (checkOver()) return;
    beginTurn(flip(G.turn));
  }

  function checkOver() {
    var a = G.players[0], b = G.players[1];
    if (a.hp > 0 && b.hp > 0) return false;
    if (!G.over) {
      G.over = true;
      onEvent({ type: 'over', winner: a.hp > b.hp ? 0 : 1, hp: [a.hp, b.hp] });
      sfx(a.hp > b.hp ? 'win' : 'lose');
    }
    return true;
  }

  /* ---------------- 牌库 / 开局 ---------------- */
  /* ---------------- 牌库 ----------------
     一副牌 60 张 = 48 张国家卡（每种最多 2 份）+ 12 件道具（各 1 份） */
  var DECK_SIZE = 60, MAX_COPIES = 2, ITEM_COUNT = 12, NATION_SLOTS = 48;

  function nationPool(nationId) {
    return CARDS.filter(function (c) { return c.f === nationId; });
  }
  function itemPool() {
    return CARDS.filter(function (c) { return c.f === 'item'; });
  }
  /* 从道具池随机取 ITEM_COUNT 件。道具池会随新道具增长，
     但每副牌仍固定 48 张国家卡 + 12 件道具 = 60 张，保持牌组强度不变。 */
  function pickItems(n) {
    var pool = itemPool();
    var count = n === undefined ? ITEM_COUNT : n;
    var bag = pool.slice();
    var out = [];
    while (out.length < count && bag.length) {
      out.push(bag.splice(rnd(bag.length), 1)[0]);
    }
    return out;
  }
  function combinedPool(nations) {
    var out = [];
    (nations || []).forEach(function (n) { out = out.concat(nationPool(n)); });
    return out;
  }
  /* 自动组牌：两国交替取牌，每种最多 2 份，满 48 张，再补 12 件道具 */
  function autoDeck(nations) {
    var pools = (nations || []).map(nationPool);
    var counts = {}, deck = [], guard = 0;
    var maxLen = 0;
    pools.forEach(function (p) { if (p.length > maxLen) maxLen = p.length; });
    while (deck.length < NATION_SLOTS && guard++ < 40) {
      var progressed = false;
      for (var j = 0; j < maxLen && deck.length < NATION_SLOTS; j++) {
        for (var i = 0; i < pools.length && deck.length < NATION_SLOTS; i++) {
          var card = pools[i][j];
          if (!card) continue;
          var key = card.id;
          if ((counts[key] || 0) < MAX_COPIES) {
            counts[key] = (counts[key] || 0) + 1;
            deck.push(clone(card));
            progressed = true;
          }
        }
      }
      if (!progressed) break;
    }
    /* 不足 48 张时，从其它国家卡池补齐（单国家也能组满） */
    if (deck.length < NATION_SLOTS) {
      var others = [];
      NATION_IDS.forEach(function (n) {
        if (pools.some(function (p) { return p.length && p[0].f === n; })) return;
        nationPool(n).forEach(function (c) { others.push(c); });
      });
      for (var g2 = 0; g2 < 4 && deck.length < NATION_SLOTS; g2++) {
        for (var k2 = 0; k2 < others.length && deck.length < NATION_SLOTS; k2++) {
          var cc = others[k2];
          if ((counts[cc.id] || 0) < MAX_COPIES) {
            counts[cc.id] = (counts[cc.id] || 0) + 1;
            deck.push(clone(cc));
          }
        }
      }
    }
    pickItems().forEach(function (c) { deck.push(clone(c)); });
    return shuffle(deck);
  }
  function countDeck(deck) {
    var m = {};
    deck.forEach(function (c) { m[c.id] = (m[c.id] || 0) + 1; });
    return m;
  }
  /* 手动组牌：加/减一件 */
  function togglePick(picks, cardId, maxCopies) {
    var cur = picks[cardId] || 0;
    if (cur > 0) { picks[cardId] = cur - 1; if (!picks[cardId]) delete picks[cardId]; return 'removed'; }
    if (cur >= (maxCopies || MAX_COPIES)) return 'full';
    picks[cardId] = cur + 1;
    return 'added';
  }
  function picksTotal(picks) {
    var t = 0;
    for (var k in picks) t += picks[k];
    return t;
  }
  function picksToDeck(picks) {
    var deck = [];
    for (var id in picks) {
      var c = byId(id);
      if (!c) continue;
      for (var i = 0; i < picks[id]; i++) deck.push(clone(c));
    }
    pickItems().forEach(function (c) { deck.push(clone(c)); });
    return shuffle(deck);
  }
  function makePlayer(i, deck, isAI, name, nations) {
      var nats = nations || [];
      return {
        i: i, nations: nats, faction: nats[0] || 'neutral',
        isAI: !!isAI, hp: HERO_HP, maxMana: 0, mana: 0, manaBonus: 0, fatigue: 0,
        deck: deck, hand: [], board: [], name: name,
        /* 本局统计：出牌数 / 道具数 / 造成伤害 */
        cardsPlayed: 0, itemsUsed: 0, dmgDealt: 0
      };
    }
    /* a/b 可以是国家 id（自动组牌），也可以直接传牌组数组 */
    function makeGame(a, b, aiFlag, nat0, nat1) {
      var nations0 = nat0 || (Array.isArray(a) ? [] : [a]);
      var nations1 = nat1 || (Array.isArray(b) ? [] : [b]);
      var deck0 = Array.isArray(a) ? a : autoDeck(nations0);
      var deck1 = Array.isArray(b) ? b : autoDeck(nations1);
      G = {
        players: [
          makePlayer(0, deck0, false, aiFlag ? '你' : '玩家 1', nations0),
          makePlayer(1, deck1, !!aiFlag, aiFlag ? '电脑' : '玩家 2', nations1)
        ],
        turn: 0, over: false
      };
      aim = null; attacker = null;
      draw(G.players[0], START_HAND);
      draw(G.players[1], START_HAND);
      return G;
    }
    /* ---------------- 玩家交互（UI 调用） ---------------- */
    function clickHand(side, idx) {
      if (!G || G.over || G.turn !== side || aim) return;
      var p = G.players[side], card = p.hand[idx];
      if (!card) return;
      if (card.c > p.mana) { onEvent({ type: 'toast', text: '法力不足' }); return; }
      if (card.t === 'i') { playGear(p, card, idx); onEvent({ type: 'render' }); return; }
      if (card.t === 's') { playSpell(p, card, idx); flush(); return; }
      playUnit(p, card); flush();
    }
    function clickBoard(side, idx) {
      if (!G || G.over) return;
      var p = G.players[side], m = p.board[idx];
      if (!m) return;

      /* 1) 正在选目标 */
      if (aim) {
        if (!aimOK(side, m)) return;
        var a = aim; aim = null;
        var p2 = cur();
        if (a.kind === 'bc') {
          var bi2 = p.board.indexOf(m);
          if (bi2 >= 0) { p.board.splice(bi2, 1); note('战吼消灭了 [' + m.n + ']', m.side); }
        } else if (a.kind === 'snipe') {
          foe(G.turn).board.splice(idx, 1);
          note('狙击手消灭了 [' + m.n + ']', m.side);
        } else if (a.kind === 'spell') {
          spellFx(p2, a.card, m);
        } else if (a.kind === 'gear') {
          gearOn(p2, m, a.card);
        }
        flush(); return;
      }


    var me = G.turn;
    if (side === me) {
      /* 自己的随从：选 / 取消攻击者 */
      if (!attacker) {
        if (canSwing(m)) { attacker = { side: side, idx: idx }; onEvent({ type: 'render' }); }
        else if (m.acted) onEvent({ type: 'toast', text: '该随从本回合已经攻击过了' });
        else onEvent({ type: 'toast', text: '该随从本回合还不能攻击（召唤失调）' });
      } else if (attacker.side === side && attacker.idx === idx) {
        attacker = null; onEvent({ type: 'render' });
      } else {
        onEvent({ type: 'toast', text: '请点击敌方随从，或点击敌方英雄' });
      }
      return;
    }
    /* 敌方随从：作为攻击目标 */
    if (!attacker) { onEvent({ type: 'toast', text: '请先点自己的随从选中攻击者' }); return; }
    if (attacker.side !== me) return;
    var at = attacker; attacker = null;
    swing(at.side, at.idx, idx);          // swing 的目标恒为对手，无需再传 side
    flush();
  }

  function clickHero(side) {
    if (!G || G.over) return;
    if (aim) {
      var a = aim;
      if (a.kind === 'spell' && a.card.need === 'any') {
        aim = null; spellFx(cur(), a.card, 'hero'); flush();
      } else if (a.kind === 'gear' && !a.card.need) {
        aim = null; onEvent({ type: 'toast', text: '请选择自己场上的随从装备' });
      }
      return;
    }
    if (!attacker) return;
    var at = attacker; attacker = null;
    swing(at.side, at.idx, 'hero');
    flush();
  }

  function cancel() {
    if (aim) {
      var p = cur();
      if (aim.handIdx >= 0) { p.mana += aim.card.c; p.hand.push(aim.card); }
      aim = null; onEvent({ type: 'render' });
      onEvent({ type: 'toast', text: '已取消' });
    } else if (attacker) { attacker = null; onEvent({ type: 'render' }); }
  }

  function concede() { if (!G || G.over) return; cur().hp = 0; flush(); }

  /* ---------------- 电脑 AI ---------------- */
  function aiTurn() {
    if (!G || G.over || G.turn !== 1) return;
    var p = G.players[1], f = G.players[0];

    for (var guard = 0; guard < 14; guard++) {
      if (G.over || G.turn !== 1) break;
      if (p.board.length >= BOARD_MAX && !p.hand.some(function (c) { return c.t === 'u' && c.c <= p.mana; })) break;

      var opts = p.hand.filter(function (c) { return c.c <= p.mana; })
                       .sort(function (a, b) { return b.c - a.c; });
      if (!opts.length) break;
      var card = opts[0];

      if (card.t === 'i') {
        if (!p.board.length) break;
        var ti = (card.fx === 'gHeal')
          ? p.board.findIndex(function (m) { return m.h < m.maxh; })
          : -1;
        if (ti >= 0) {
          if (playGear(p, card, 0)) { gearOn(p, p.board[ti], card); aim = null; }
        } else if (card.need === 'foe') {
          var ei = f.board.findIndex(targetable);
          if (ei < 0) break;
          if (playGear(p, card, 0)) { gearOn(p, f.board[ei], card); aim = null; }
        } else {
          if (playGear(p, card, 0)) { gearOn(p, p.board[0], card); aim = null; }
        }
        flush(); continue;
      }

      if (card.t === 's') {
        if (card.need === 'foe') {
          var bj = f.board.findIndex(targetable);
          if (bj < 0) break;
          playSpell(p, card, 0); spellFx(p, card, f.board[bj]); aim = null; flush(); continue;
        }
        if (card.need === 'any') {
          var bj2 = -1, bv = -1;
          f.board.forEach(function (m, j) {
            if (!targetable(m)) return;
            var v = m.a * 2 + m.h; if (v > bv) { bv = v; bj2 = j; }
          });
          playSpell(p, card, 0);
          spellFx(p, card, bj2 >= 0 ? f.board[bj2] : 'hero');
          aim = null; flush(); continue;
        }
        if (card.need === 'own') {
          if (!p.board.length) break;
          playSpell(p, card, 0); spellFx(p, card, p.board[0]); aim = null; flush(); continue;
        }
        playSpell(p, card, 0); spellFx(p, card, null); flush(); continue;
      }

      if (!playUnit(p, card)) break;
      if (aim && aim.kind === 'bc') {
      var bj4 = f.board.findIndex(function (m) { return targetable(m); });
      if (bj4 >= 0) { var t4 = f.board[bj4]; f.board.splice(bj4, 1); note('战吼消灭了 [' + t4.n + ']', t4.side); }
      aim = null;
    } else if (aim && aim.kind === 'snipe') {
        var sj = f.board.findIndex(function (m) { return targetable(m) && m.a <= 3; });
        if (sj >= 0) {
          var t = f.board[sj]; f.board.splice(sj, 1);
          note('狙击手消灭了 [' + t.n + ']', t.side);
        }
        aim = null;
      }
      flush();
    }

    for (var i = p.board.length - 1; i >= 0; i--) {
      if (G.over || G.turn !== 1) break;
      var m = p.board[i];
      if (!m || !canSwing(m)) continue;
      var tk = tauntIdx(f);
      if (tk >= 0) { swing(1, i, tk); flush(); continue; }
      var bj3 = -1, bs = 0;
      f.board.forEach(function (t, j) {
        if (!targetable(t)) return;
        var sc = (t.h <= m.a ? 3 : 0) + (m.h <= t.a ? -2 : 0) + (t.a >= 4 ? 2 : 0);
        if (sc > bs) { bs = sc; bj3 = j; }
      });
      if (bs > 0 && bj3 >= 0) { swing(1, i, bj3); flush(); }
      else { swing(1, i, 'hero'); flush(); }
    }

    if (aim) aim = null;              // 安全网：AI 不允许留悬空选目标
    if (!G.over && G.turn === 1) endTurn();
  }

  /* ---------------- 设置 / 查询 ---------------- */
  var pendingDecks = [null, null];
  function setDecks(d0, d1) { pendingDecks = [d0, d1]; }
  function startMatch() {
    var g = makeGame(pendingDecks[0] || 'ally', pendingDecks[1] || 'axis', false);
    beginTurn(0); return g;
  }
  var setupPick = [null, null];
  function setSetup(f0, f1) { setupPick = [f0, f1]; }
  function getState() { return { G: G, aim: aim, attacker: attacker }; }
  function setHook(fn) { onEvent = fn || function () {}; }

  return {
    CARDS: CARDS, KW: KW, FNAME: FNAME,
    HERO_HP: HERO_HP, MAX_MANA: MAX_MANA, START_HAND: START_HAND,
    BOARD_MAX: BOARD_MAX, NEUTRAL_SLOTS: NEUTRAL_SLOTS,
    makeGame: makeGame, startMatch: startMatch, setSetup: setSetup,
    beginTurn: beginTurn, endTurn: endTurn, checkOver: checkOver,
    clickHand: clickHand, clickBoard: clickBoard, clickHero: clickHero,
    cancel: cancel, concede: concede, aiTurn: aiTurn,
    playUnit: playUnit, playSpell: playSpell, playGear: playGear,
    gearOn: gearOn, spellFx: spellFx, battlecry: battlecry,
    swing: swing, canSwing: canSwing, tauntIdx: tauntIdx,
    aimOK: aimOK, reapAll: reapAll, flush: flush,
    canTarget: canTarget, aimHasTarget: aimHasTarget,
    has: has, give: give, take: take, buff: buff, heal: heal,
    draw: draw, byId: byId, clone: clone,
    autoDeck: autoDeck, nationPool: nationPool, itemPool: itemPool,
    combinedPool: combinedPool, countDeck: countDeck, togglePick: togglePick,
    picksTotal: picksTotal, picksToDeck: picksToDeck,
    NATIONS: NATIONS, NATION_IDS: NATION_IDS,
    DECK_SIZE: DECK_SIZE, MAX_COPIES: MAX_COPIES, NATION_SLOTS: NATION_SLOTS,
    ITEM_COUNT: ITEM_COUNT, itemPool: itemPool, pickItems: pickItems,
    getState: getState, setHook: setHook,
    getMatchStats: function () {
      if (!G) return null;
      return G.players.map(function (p) {
        return { dmg: p.dmgDealt, cards: p.cardsPlayed, items: p.itemsUsed };
      });
    },
    _clearAim: function () { aim = null; },
    _flip: flip, _foe: foe, _cur: cur
  };
});
