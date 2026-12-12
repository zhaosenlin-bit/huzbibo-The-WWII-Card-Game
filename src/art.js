/* ==========================================================
   art.js — 卡牌美术原型库
   ------------------------------------------------------------
   每个原型是一段 100x100 的 SVG 剪影，使用 CSS 变量着色：
     --art1 主体色（阵营色）
     --art2 暗部
     --art3 金属/高光
     --art4 背景色
   同一套剪影按阵营换色即可得到各国专属卡图。
   ========================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KARDS_ART = api;
})(typeof self !== 'undefined' ? self : globalThis, function () {
  'use strict';

  var S = 'viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"';

  /* ---------- 人物类 ---------- */
  var INFANTRY = '<g fill="var(--art2)"><circle cx="50" cy="26" r="11"/><path d="M39 26a11 8 0 0122 0z" fill="var(--art1)"/>' +
    '<path d="M36 42h28l5 30H31z" fill="var(--art1)"/><path d="M36 42h28l3 16H33z" fill="var(--art3)" opacity=".45"/>' +
    '<path d="M31 72h38v6H31zM40 78h6v14h-7zM54 78h6v14h-7z" fill="var(--art2)"/>' +
    '<path d="M64 46l22 4v5L64 52z" fill="var(--art3)"/></g>';

  var RIFLE = '<g fill="var(--art2)"><circle cx="46" cy="24" r="10"/><path d="M36 24a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M33 38h26l4 28H29z" fill="var(--art1)"/><path d="M29 66h34v6H29zM38 72h6v16h-6zM50 72h6v16h-6z" fill="var(--art2)"/>' +
    '<path d="M58 40l34 3v4L58 45z" fill="var(--art3)"/><path d="M58 40h4v10h-4z" fill="var(--art3)"/></g>';

  var SNIPER = '<g fill="var(--art2)"><circle cx="42" cy="26" r="9"/><path d="M33 26a9 6 0 0118 0z" fill="var(--art1)"/>' +
    '<path d="M30 40h24l4 26H26z" fill="var(--art1)"/><path d="M26 66h32v6H26zM35 72h6v16h-6zM47 72h6v16h-6z" fill="var(--art2)"/>' +
    '<path d="M54 42l38 2v4L54 46z" fill="var(--art3)"/><circle cx="66" cy="40" r="5" fill="none" stroke="var(--art3)" stroke-width="2.5"/></g>';

  var GUNNER = '<g fill="var(--art2)"><circle cx="48" cy="24" r="10"/><path d="M38 24a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M35 38h26l5 28H30z" fill="var(--art1)"/><path d="M30 66h36v6H30zM40 72h6v16h-6zM52 72h6v16h-6z" fill="var(--art2)"/>' +
    '<path d="M60 40l30 4v4L60 46z" fill="var(--art3)"/><path d="M84 44l-6 18M84 44l6 18" stroke="var(--art3)" stroke-width="2.5"/></g>';

  var OFFICER = '<g fill="var(--art2)"><circle cx="50" cy="24" r="11"/><path d="M37 24h26v5H37z" fill="var(--art1)"/>' +
    '<path d="M39 18h22l-4 6H43z" fill="var(--art1)"/><path d="M35 40h30l4 30H31z" fill="var(--art1)"/>' +
    '<path d="M31 70h38v6H31zM40 76h6v16h-7zM52 76h6v16h-7z" fill="var(--art2)"/>' +
    '<circle cx="66" cy="20" r="6" fill="none" stroke="var(--art3)" stroke-width="2.5"/><path d="M60 20h-6M72 20h6" stroke="var(--art3)" stroke-width="2.5"/></g>';

  var MEDIC = '<g fill="var(--art2)"><circle cx="50" cy="24" r="11"/><path d="M39 24a11 7 0 0122 0z" fill="var(--art1)"/>' +
    '<path d="M35 40h30l4 30H31z" fill="var(--art1)"/><path d="M31 70h38v6H31zM40 76h6v16h-7zM52 76h6v16h-7z" fill="var(--art2)"/>' +
    '<path d="M68 44h14v22H68z" fill="var(--art3)"/><path d="M73 48h4v14h-4zM68 53h14v4H68z" fill="var(--art1)"/></g>';

  var ENGINEER = '<g fill="var(--art2)"><circle cx="48" cy="24" r="10"/><path d="M38 24a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M34 40h28l5 28H29z" fill="var(--art1)"/><path d="M29 68h34v6H29zM38 74h6v16h-6zM50 74h6v16h-6z" fill="var(--art2)"/>' +
    '<path d="M62 52l18-14 5 6-18 14z" fill="var(--art3)"/><path d="M80 38a7 7 0 108 8z" fill="none" stroke="var(--art3)" stroke-width="3"/></g>';

  var SCOUT = '<g fill="var(--art2)"><circle cx="48" cy="24" r="10"/><path d="M38 24a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M34 40h28l5 28H29z" fill="var(--art1)"/><path d="M29 68h34v6H29zM38 74h6v16h-6zM50 74h6v16h-6z" fill="var(--art2)"/>' +
    '<circle cx="68" cy="46" r="8" fill="none" stroke="var(--art3)" stroke-width="3"/><circle cx="84" cy="46" r="8" fill="none" stroke="var(--art3)" stroke-width="3"/>' +
    '<path d="M76 44h0" stroke="var(--art3)" stroke-width="3"/></g>';

  var PARATROOPER = '<g fill="none" stroke="var(--art3)" stroke-width="2.5" opacity=".75">' +
    '<path d="M50 6v18M50 6c-14 0-26 8-30 16M50 6c14 0 26 8 30 16"/></g>' +
    '<g fill="var(--art2)"><circle cx="50" cy="40" r="10"/><path d="M40 40a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M37 54h26l4 22H33z" fill="var(--art1)"/><path d="M33 76h34v6H33zM41 82h6v12h-6zM52 82h6v12h-6z" fill="var(--art2)"/>' +
    '<path d="M60 56l22 4v4L60 60z" fill="var(--art3)"/></g>';

  var COMMANDO = '<g fill="var(--art2)"><circle cx="46" cy="26" r="10"/><path d="M36 26a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M32 40h26l5 28H27z" fill="var(--art1)"/><path d="M27 68h36v6H27zM36 74h6v16h-6zM48 74h6v16h-6z" fill="var(--art2)"/>' +
    '<path d="M58 46l24-6 2 6-24 8z" fill="var(--art3)"/><path d="M58 46l-4 12 6-2z" fill="var(--art3)"/></g>';

  var SPY = '<g fill="var(--art2)"><path d="M50 14c14 0 22 12 22 28s-8 24-22 24-22-8-22-24 8-28 22-28z" fill="var(--art1)"/>' +
    '<ellipse cx="50" cy="46" rx="10" ry="13" fill="var(--art4)"/><circle cx="46" cy="44" r="2.5" fill="var(--art2)"/>' +
    '<circle cx="54" cy="44" r="2.5" fill="var(--art2)"/><path d="M28 34c8-6 36-6 44 0" stroke="var(--art2)" stroke-width="3" fill="none"/></g>';

  var RADIO = '<g fill="var(--art2)"><circle cx="44" cy="24" r="10"/><path d="M34 24a10 7 0 0120 0z" fill="var(--art1)"/>' +
    '<path d="M31 40h26l4 26H27z" fill="var(--art1)"/><path d="M27 66h34v6H27zM36 72h6v16h-6zM48 72h6v16h-6z" fill="var(--art2)"/>' +
    '<rect x="62" y="44" width="22" height="26" rx="3" fill="var(--art3)"/>' +
    '<path d="M68 44V22M68 22l12-6M68 26l14 2" stroke="var(--art3)" stroke-width="2.5" fill="none"/></g>';

  /* ---------- 载具类 ---------- */
  var TANK = '<g fill="var(--art2)"><rect x="10" y="58" width="80" height="22" rx="6"/>' +
    '<rect x="16" y="62" width="68" height="14" rx="4" fill="var(--art3)" opacity=".35"/>' +
    '<circle cx="26" cy="80" r="9" fill="var(--art4)"/><circle cx="46" cy="80" r="9" fill="var(--art4)"/>' +
    '<circle cx="66" cy="80" r="9" fill="var(--art4)"/><circle cx="84" cy="80" r="9" fill="var(--art4)"/>' +
    '<path d="M28 58h34l4-18H34z" fill="var(--art1)"/><path d="M60 44h34v10H60z" fill="var(--art3)"/>' +
    '<circle cx="45" cy="40" r="8" fill="var(--art3)"/></g>';

  var HEAVYTANK = '<g fill="var(--art2)"><rect x="6" y="56" width="88" height="26" rx="7"/>' +
    '<rect x="13" y="61" width="74" height="16" rx="5" fill="var(--art3)" opacity=".35"/>' +
    '<circle cx="20" cy="82" r="11" fill="var(--art4)"/><circle cx="42" cy="82" r="11" fill="var(--art4)"/>' +
    '<circle cx="64" cy="82" r="11" fill="var(--art4)"/><circle cx="85" cy="82" r="11" fill="var(--art4)"/>' +
    '<path d="M22 56h44l6-24H30z" fill="var(--art1)"/><path d="M70 36h30v12H70z" fill="var(--art3)"/>' +
    '<circle cx="46" cy="34" r="10" fill="var(--art3)"/></g>';

  var SPG = '<g fill="var(--art2)"><rect x="8" y="60" width="84" height="22" rx="6"/>' +
    '<circle cx="24" cy="82" r="10" fill="var(--art4)"/><circle cx="46" cy="82" r="10" fill="var(--art4)"/>' +
    '<circle cx="70" cy="82" r="10" fill="var(--art4)"/><circle cx="88" cy="82" r="10" fill="var(--art4)"/>' +
    '<path d="M26 60h40l6-26H34z" fill="var(--art1)"/><path d="M56 36h30l4 10H56z" fill="var(--art3)"/></g>';

  var ARTILLERY = '<g fill="var(--art2)"><rect x="10" y="76" width="80" height="8" rx="3"/>' +
    '<path d="M22 76l34-46 8 6-34 46z" fill="var(--art3)"/><circle cx="26" cy="84" r="10" fill="var(--art4)"/>' +
    '<circle cx="76" cy="84" r="10" fill="var(--art4)"/><path d="M48 70l10 14H38z" fill="var(--art1)"/></g>';

  var ROCKET = '<g fill="var(--art2)"><rect x="8" y="62" width="52" height="20" rx="5"/>' +
    '<circle cx="20" cy="82" r="9" fill="var(--art4)"/><circle cx="44" cy="82" r="9" fill="var(--4)"/>' +
    '<path d="M60 66l34-8v12l-34-4z" fill="var(--art3)"/><path d="M84 54l12-4v16l-12-4z" fill="var(--art1)"/>' +
    '<path d="M62 74l10 14H52z" fill="var(--art1)"/></g>';

  var FIGHTER = '<g fill="var(--art1)"><path d="M50 6l8 44h-4l10 28-4 2-10-26-10 26-4-2 10-28h-4z"/>' +
    '<path d="M50 50l26 16-2 4-24-12-24 12-2-4z" fill="var(--art3)"/></g>' +
    '<circle cx="50" cy="50" r="6" fill="var(--art4)"/>';

  var BOMBER = '<g fill="var(--art1)"><path d="M50 10c6 0 8 6 8 12v20h22l10 10-10 6v18H40V58l-10-6 10-10h18V22c0-6 2-12 2-12z"/>' +
    '<path d="M18 42h20v6H18zM62 42h20v6H62z" fill="var(--art3)"/>' +
    '<ellipse cx="26" cy="76" rx="9" ry="5" fill="var(--art3)"/><ellipse cx="74" cy="76" rx="9" ry="5" fill="var(--art3)"/></g>';

  var DIVE = '<g fill="var(--art1)"><path d="M62 4l14 8-10 46-8 4-4-42z"/>' +
    '<path d="M54 50l-30 22-4-4 26-26z" fill="var(--art3)"/><path d="M56 60l-16 34-6-2 12-38z" fill="var(--art3)"/></g>';

  var DESTROYER = '<g fill="var(--art2)"><path d="M8 62h84l-8 16H16z"/>' +
    '<rect x="28" y="48" width="24" height="14" rx="2" fill="var(--art1)"/>' +
    '<path d="M64 50l22 2v4l-22 2z" fill="var(--art3)"/><rect x="40" y="40" width="3" height="10" fill="var(--art3)"/></g>';

  var BATTLESHIP = '<g fill="var(--art2)"><path d="M4 62h92l-10 18H14z"/>' +
    '<rect x="34" y="44" width="34" height="18" rx="2" fill="var(--art1)"/>' +
    '<path d="M38 44l4-12h20l4 12z" fill="var(--art3)"/>' +
    '<path d="M12 54l22 2v4l-22 2z" fill="var(--art3)"/><path d="M60 52l26 2v4l-26 2z" fill="var(--art3)"/>' +
    '<rect x="48" y="30" width="3" height="16" fill="var(--art3)"/></g>';

  var CARRIER = '<g fill="var(--art2)"><path d="M6 60h88l-10 20H16z"/>' +
    '<path d="M22 54h60v8H22z" fill="var(--art3)"/><rect x="60" y="42" width="18" height="14" rx="2" fill="var(--art1)"/>' +
    '<path d="M30 44l8-10 6 2-6 12z" fill="var(--art1)"/><path d="M46 44l10-12 6 2-8 14z" fill="var(--art1)"/></g>';

  var SUBMARINE = '<g fill="var(--art2)"><ellipse cx="50" cy="58" rx="42" ry="15"/>' +
    '<rect x="42" y="38" width="16" height="12" rx="3" fill="var(--art1)"/>' +
    '<path d="M50 38V26M50 26l10-4" stroke="var(--art3)" stroke-width="3" fill="none"/>' +
    '<circle cx="30" cy="58" r="4" fill="var(--art3)"/><circle cx="70" cy="58" r="4" fill="var(--art3)"/></g>';

  var TRUCK = '<g fill="var(--art2)"><rect x="10" y="46" width="46" height="26" rx="3"/>' +
    '<rect x="56" y="36" width="30" height="36" rx="4" fill="var(--art1)"/>' +
    '<rect x="60" y="42" width="22" height="12" rx="2" fill="var(--art4)"/>' +
    '<circle cx="24" cy="76" r="9" fill="var(--art4)"/><circle cx="50" cy="76" r="9" fill="var(--art4)"/>' +
    '<circle cx="74" cy="76" r="9" fill="var(--art4)"/></g>';

  var WIRE = '<g fill="none" stroke="var(--art3)" stroke-width="2.5">' +
    '<path d="M6 70h88M6 80h88"/><path d="M20 70V40M50 70V40M80 70V40"/>' +
    '<path d="M20 40c8 6 8 12 0 18M50 40c8 6 8 12 0 18M80 40c8 6 8 12 0 18"/></g>' +
    '<g fill="var(--art1)"><circle cx="20" cy="48" r="3"/><circle cx="50" cy="48" r="3"/><circle cx="80" cy="48" r="3"/></g>';

  /* ---------- 象征类（法术/道具/关键词） ---------- */
  var BOMB = '<g fill="var(--art1)"><circle cx="50" cy="58" r="26"/>' +
    '<path d="M50 30v-12h8v6h-4v6z" fill="var(--art3)"/>' +
    '<circle cx="42" cy="50" r="7" fill="var(--art4)" opacity=".35"/></g>' +
    '<g fill="var(--art3)"><path d="M18 34l-10-6 2 12zM82 34l10-6-2 12zM14 84l-10 6 2-12zM86 84l10 6-2-12z"/></g>';

  var BOLT = '<path d="M58 4L24 52h20l-6 44 38-54H54z" fill="var(--art1)" stroke="var(--art3)" stroke-width="3"/>';

  var SKULL = '<g fill="var(--art1)"><path d="M50 16c18 0 30 13 30 30 0 12-5 18-10 22v10H30V68c-5-4-10-10-10-22 0-17 12-30 30-30z"/>' +
    '<ellipse cx="38" cy="46" rx="8" ry="9" fill="var(--art4)"/><ellipse cx="62" cy="46" rx="8" ry="9" fill="var(--art4)"/>' +
    '<path d="M46 68h8l-4 8z" fill="var(--art4)"/></g>';

  var CROSS = '<g fill="var(--art1)"><rect x="38" y="16" width="24" height="68" rx="4"/>' +
    '<rect x="16" y="38" width="68" height="24" rx="4"/></g>' +
    '<circle cx="50" cy="50" r="26" fill="none" stroke="var(--art3)" stroke-width="3"/>';

  var SHIELD = '<path d="M50 8l34 12v26c0 22-16 38-34 46C32 84 16 68 16 46V20z" fill="var(--art1)" stroke="var(--art3)" stroke-width="4"/>' +
    '<path d="M50 26l8 16 18 3-13 13 3 18-16-9-16 9 3-18-13-13 18-3z" fill="var(--art3)"/>';

  var WING = '<g fill="var(--art1)">' +
    '<path d="M48 14C34 18 20 28 8 42l-4 8 10 2 6-8c10-11 21-19 30-23z"/>' +
    '<path d="M52 14c14 4 28 14 40 28l4 8-10 2-6-8C70 33 59 25 50 21z"/></g>' +
    '<path d="M46 26h8v56h-8z" fill="var(--art3)"/>' +
    '<path d="M50 40c-6 8-14 14-24 18l-8 3 3 7 9-3c9-3 16-8 22-15z" fill="var(--art3)" opacity=".85"/>';

  var EYE = '<g fill="none" stroke="var(--art1)" stroke-width="5">' +
    '<path d="M8 50c14-20 28-30 42-30s28 10 42 30c-14 20-28 30-42 30S22 70 8 50z"/>' +
    '<circle cx="50" cy="50" r="14"/></g><circle cx="50" cy="50" r="7" fill="var(--art3)"/>';

  var FLAME = '<path d="M50 6c4 16-12 20-12 34 0 8 4 12 8 16-4-14 12-16 14-28 12 10 20 22 20 34 0 16-14 30-30 30S10 78 10 62c0-24 24-32 40-56z" fill="var(--art1)"/>' +
    '<path d="M50 46c2 10-6 12-6 20 0 6 3 9 6 11-2-9 6-11 7-18 7 6 12 13 12 20 0 10-8 18-18 18s-18-8-18-18c0-13 11-18 17-33z" fill="var(--art3)"/>';

  var STAR = '<path d="M50 6l12 28 30 3-22 21 6 30-26-15-26 15 6-30L8 37l30-3z" fill="var(--art1)" stroke="var(--art3)" stroke-width="3"/>';

  var CRATE = '<g fill="var(--art1)"><rect x="14" y="26" width="72" height="52" rx="3"/>' +
    '<rect x="14" y="26" width="72" height="52" rx="3" fill="none" stroke="var(--art3)" stroke-width="4"/>' +
    '<path d="M14 26l72 52M86 26L14 78" stroke="var(--art3)" stroke-width="4"/></g>';

  var MAP = '<g fill="var(--art1)"><path d="M12 22l24-8 28 8 24-8v64l-24 8-28-8-24 8z"/>' +
    '<path d="M36 14v64M64 22v64" stroke="var(--art3)" stroke-width="3" fill="none"/>' +
    '<circle cx="50" cy="48" r="9" fill="var(--art3)"/></g>';

  var KEY = '<g fill="var(--art3)"><circle cx="28" cy="48" r="16"/>' +
    '<circle cx="28" cy="48" r="7" fill="var(--art4)"/><path d="M44 44h44v8H60v8h-8v-8h-8z"/></g>';

  /* ---------- 原型表 ---------- */
  var ART = {
    infantry: INFANTRY, rifleman: RIFLE, sniper: SNIPER, gunner: GUNNER,
    officer: OFFICER, medic: MEDIC, engineer: ENGINEER, scout: SCOUT,
    paratrooper: PARATROOPER, commando: COMMANDO, spy: SPY, radio: RADIO,
    tank: TANK, heavytank: HEAVYTANK, spg: SPG, artillery: ARTILLERY,
    rocket: ROCKET, fighter: FIGHTER, bomber: BOMBER, dive: DIVE,
    destroyer: DESTROYER, battleship: BATTLESHIP, carrier: CARRIER,
    submarine: SUBMARINE, truck: TRUCK, wire: WIRE,
    bomb: BOMB, bolt: BOLT, skull: SKULL, cross: CROSS,
    shield: SHIELD, wing: WING, eye: EYE, flame: FLAME,
    star: STAR, crate: CRATE, map: MAP, key: KEY
  };

  /* ---------- 按卡牌判定原型 ---------- */
  var RULES = [
    [/炮|火箭炮|榴弹|迫击/, 'artillery'],
    [/火箭炮/, 'rocket'],
    [/自行|突击炮|战车|摩托化/, 'spg'],
    [/坦克|坦|装甲师|装甲师|装甲集群|重坦|重坦/, 'tank'],
    [/虎式|豹式|虎王|装甲歼灭|装甲王座|超级重/, 'heavytank'],
    [/轰炸机|战略轰炸/, 'bomber'],
    [/强击机|俯冲|俯冲轰炸|神风|零式|战斗机|喷气式/, 'fighter'],
    [/航空母舰|航母/, 'carrier'],
    [/战列舰|旗舰|舰队|巡洋/, 'battleship'],
    [/驱逐舰|潜艇|核潜艇|舰/, 'destroyer'],
    [/狙击/, 'sniper'],
    [/机枪|重机枪|掷弹兵|掷手兵/, 'gunner'],
    [/步枪|步兵|民兵|步兵师|排|连|师|部队/, 'infantry'],
    [/伞兵|空降/, 'paratrooper'],
    [/工兵|工程|维修|抢修|架桥|掘壕/, 'engineer'],
    [/军医|医疗|医生|卫生|野战医院|医院/, 'medic'],
    [/侦察|探照|观察|哨兵/, 'scout'],
    [/间谍|特种|渗透|突击队|破坏|敢死|特攻/, 'commando'],
    [/指挥官|司令|政委|大将|统领|总部/, 'officer'],
    [/通讯|电台|交通|通信/, 'radio'],
    [/运输|卡车|补给|车队|物资/, 'truck'],
    [/铁丝网|工事|地堡|碉堡|铁丝/, 'wire'],
    [/军官|旗帜/, 'officer'],
    [/炸弹|空袭|爆破|轰/, 'bomb'],
    [/闪电|雷|电/, 'bolt'],
    [/亡语|死亡|死/, 'skull'],
    [/治疗|恢复|回血|医院|医疗/, 'cross'],
    [/嘲讽|防线|护盾|要塞/, 'shield'],
    [/冲锋|突进|突击|冲锋队/, 'wing'],
    [/隐蔽|潜行|间谍|伪装/, 'eye'],
    [/火焰|燃烧|纵火|火/, 'flame'],
    [/星级|英雄|王牌|精英/, 'star'],
    [/补给|物资|箱/, 'crate'],
    [/情报|地图|侦察|密码|情报/, 'map'],
    [/密码|钥匙|间谍|情报/, 'key'],
    [/抽|牌|手牌|征召|动员/, 'crate']
  ];

  /* 兵种/道具类别兜底 */
  function fallbackFor(card) {
    if (card.t === 'i') return 'crate';
    if (card.t === 's') return 'bolt';
    var n = card.n || '';
    if (/艇|舰|船|港/.test(n)) return 'destroyer';
    if (/机|空/.test(n)) return 'fighter';
    if (/车|坦|装甲/.test(n)) return 'tank';
    if (/炮/.test(n)) return 'artillery';
    if (/医|护/.test(n)) return 'medic';
    if (/工|程|桥/.test(n)) return 'engineer';
    if (/兵|步兵|兵/.test(n)) return 'infantry';
    return 'infantry';
  }

  function artFor(card) {
    var name = card.n || '';
    /* 第一轮：只看卡名 —— 名称最可靠 */
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(name)) return RULES[i][1];
    }
    /* 第二轮：名称 + 说明（兜底） */
    var full = name + ' ' + (card.d || '') + ' ' + (card.text || '');
    for (var j = 0; j < RULES.length; j++) {
      if (RULES[j][0].test(full)) return RULES[j][1];
    }
    return fallbackFor(card);
  }

  function svgFor(card, cls) {
    var key = artFor(card);
    var body = ART[key] || ART.infantry;
    return '<svg class="' + (cls || 'art') + '" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      body + '</svg>';
  }

  return { ART: ART, RULES: RULES, artFor: artFor, svgFor: svgFor };
});
