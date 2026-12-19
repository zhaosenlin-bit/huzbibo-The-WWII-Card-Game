/* ============================================================
   patch-heart-annotations.mjs
   ------------------------------------------------------------
   给 afe-792《3D心脏与血液循环交互课件》的注释加细：
     ① ii —— 16 条结构知识卡：结构功能写详细、血液流向写具体线路
     ② Rn —— 3 个心动周期阶段：瓣膜开闭 + 具体血流路线
     ③ kn —— 13 步教学旁白：每步点明它讲的那条线路
     ④ 3D 场景里的血氧标签注释
   用法: node tools/patch-heart-annotations.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const FILE = 'D:/my_know/游戏/逆反项目/student-class/mirror/leqixiang/courseware/afe-792.html';
const BAK = FILE + '.bak-anno';

let html = fs.readFileSync(FILE, 'utf8');
if (!fs.existsSync(BAK)) fs.copyFileSync(FILE, BAK);
else html = fs.readFileSync(BAK, 'utf8');   // 每次都从原始版本重新打补丁，保证可重入

/* ---------- ① 16 条结构知识卡 ---------- */
const KB = {
  rightAtrium: {
    function: '心脏四腔中位置最靠上的两个之一，位于心脏右上侧。它有三个入口：上腔静脉从上方汇入，下腔静脉从下方汇入，右心室在下方承接。它是体循环血液回到心脏的第一站，收到的全是含氧较少的静脉血，再靠心房收缩把这些血压进右心室。',
    connections: ['上腔静脉（来自头颈、上肢、胸壁）', '下腔静脉（来自腹部、盆腔、下肢）', '三尖瓣 → 右心室'],
    bloodFlow: '全身各处 → 上腔静脉 / 下腔静脉 → 右心房 → 三尖瓣 → 右心室（这一站是体循环的终点，下一站进入肺循环）',
    bloodState: '含氧较少（刚回到心脏的静脉血）',
    misconception: '右心房收的是全身回流的静脉血，不是动脉血；它只负责"收集"，真正把血泵出心脏的是右心室。',
    question: '血液从全身回到心脏，先进入哪个心腔？这一站之后经哪道瓣膜到哪里？',
    answer: '右心房；之后经三尖瓣进入右心室。'
  },
  rightVentricle: {
    function: '心脏四腔中位置最靠下的两个之一，位于心脏右前下方。入口是右心房和三尖瓣，出口是肺动脉和肺动脉瓣。心室壁比心房壁厚，收缩时能把血泵出心脏；它只负责把血送到肺，所以壁厚程度远不如左心室。',
    connections: ["右心房（三尖瓣）","肺动脉（肺动脉瓣）"],
    bloodFlow: '右心房 → 三尖瓣 → 右心室 → 肺动脉瓣 → 肺动脉 → 肺部毛细血管（肺循环从这里开始，下一站在肺泡换气）',
    bloodState: '含氧较少（还没到肺部换过气）',
    misconception: '右心室连的是动脉，但肺动脉里流的是含氧较少的血——判断动脉、静脉看的是血流方向，不是血的颜色。',
    question: '右心室收缩时，血液从哪个心腔出发、经过哪条血管、送到哪里？这一段属于哪条循环路线？',
    answer: '从右心室经肺动脉送到肺部毛细血管，属于肺循环。'
  },
  leftAtrium: {
    function: '心脏四腔中位置最靠上的两个之一，位于心脏左上侧，比右心房靠后。它只接收肺静脉送回的血液，是肺循环回到心脏的一站；收到的血已经在肺部换过气，含氧较丰富，再经二尖瓣压进左心室。',
    connections: ["肺静脉（来自肺部）","二尖瓣 → 左心室"],
    bloodFlow: '肺部毛细血管 → 肺静脉 → 左心房 → 二尖瓣 → 左心室（这一站是肺循环的终点，下一站进入体循环）',
    bloodState: '含氧较丰富（刚在肺部换过气）',
    misconception: '左心房连的是静脉，但肺静脉里流的是含氧丰富的血——这是最常考的例外。',
    question: '血液在肺部换过气后先回到哪个心腔？下一站去哪里？',
    answer: '左心房；下一站经二尖瓣进入左心室。'
  },
  leftVentricle: {
    function: '心脏四腔中位置最靠下的两个之一，位于心脏左后下方。入口是左心房和二尖瓣，出口是主动脉和主动脉瓣。心肌壁在四腔中最厚——它要把血送到全身各处，路程远、阻力大，需要最大的力量。',
    connections: ["左心房（二尖瓣）","主动脉（主动脉瓣）"],
    bloodFlow: '左心房 → 二尖瓣 → 左心室 → 主动脉瓣 → 主动脉 → 全身各级动脉 → 全身毛细血管（体循环从这里开始）',
    bloodState: '含氧较丰富（即将送往全身）',
    misconception: '左右心室壁的厚薄差别不是随意的：左心室壁最厚，右心室壁较薄，因为两条循环路线要走的距离完全不同。',
    question: '为什么左心室的心肌壁比右心室厚？',
    answer: '左心室要把血液泵到全身，路程远、阻力大，需要更大的压力。'
  },
  aorta: {
    function: '心脏发出的最粗的一条动脉，也是体循环的起点。它从左心室出发，先向上升到主动脉弓，再向下延伸；主动脉弓上分出供应头颈和上肢的分支。血液在主动脉里是搏动的——这个搏动就是摸到的脉搏。',
    connections: ["左心室（主动脉瓣）","主动脉弓分支（头颈、上肢）","胸主动脉","腹主动脉分支（肝、肾、肠道）","髂动脉 → 下肢"],
    bloodFlow: '左心室 → 主动脉瓣 → 主动脉 → 全身各级动脉 → 全身毛细血管 → 各级静脉 → 上、下腔静脉 → 右心房（体循环的一整圈）',
    bloodState: '含氧较丰富（由左心室刚泵出，尚未到组织交换）',
    misconception: '动脉、静脉是按血液相对心脏的<b>方向</b>命名的，不是按含氧多少——主动脉是动脉但含氧丰富，肺动脉是动脉但含氧较少。',
    question: '主动脉属于哪一条循环路线？它和全身毛细血管之间还隔着哪一段路？',
    answer: '体循环；隔着各级动脉。'
  },
  pulmonaryArtery: {
    function: '右心室发出的唯一出口，肺循环的动脉。它只把血液送到肺——注意，虽然名字里有"动脉"，但里面流的是含氧较少的静脉血，因为血液还没到肺部换气。',
    connections: ["右心室（肺动脉瓣）","肺部毛细血管"],
    bloodFlow: '右心室 → 肺动脉瓣 → 肺动脉 → 肺部毛细血管 → 在肺泡完成气体交换 → 肺静脉 → 左心房（肺循环的一整圈）',
    bloodState: '含氧较少（离开右心室时尚未换气）',
    misconception: '肺动脉是全身唯一一条流"静脉血"的动脉，也是"动脉不按含氧量命名"最直接的反例。',
    question: '肺动脉里的血和主动脉里的血，含氧量分别怎样？',
    answer: '肺动脉里含氧较少，主动脉里含氧较丰富。'
  },
  pulmonaryVein: {
    function: '把肺部含氧丰富的血液送回左心房的血管，是肺循环的"回收线"。它在肺部由许多小支汇合成左右两条。它是全身唯一流"动脉血"的静脉——血液在这里刚从肺泡拿到氧气。',
    connections: ["肺部毛细血管（肺泡附近）","左心房"],
    bloodFlow: '肺部毛细血管 → 肺静脉 → 左心房 → 二尖瓣 → 左心室 → 主动脉瓣 → 主动脉（接下来进入体循环）',
    bloodState: '含氧较丰富（刚在肺泡完成气体交换）',
    misconception: '肺静脉属于静脉却流含氧丰富的血，和肺动脉正好成一对"反例"，考试最爱在这里设陷阱。',
    question: '肺静脉把血液送回哪个心腔？它属于哪条循环路线？',
    answer: '左心房；肺循环。'
  },
  superiorVenaCava: {
    function: '把身体上半部回流的血液汇入右心房的大静脉。它由左右两条锁骨下静脉与颈静脉汇合而成，位置浅、靠前，收的是头颈、上肢和部分胸壁的静脉血。血液在这里是"低速回流"状态，靠心房收缩被"吸"进去。',
    connections: ["头颈与上肢的各级静脉","右心房"],
    bloodFlow: '头颈、上肢、胸壁的毛细血管 → 各级静脉 → 上腔静脉 → 右心房 → 三尖瓣 → 右心室（体循环的回流段）',
    bloodState: '含氧较少（从组织回流而来）',
    misconception: '上腔静脉收的是"身体上半部"，不是"上半身的血"；判断范围按体循环的回流分区。',
    question: '上腔静脉主要收集身体哪一部分的血液？收到后先进哪个心腔？',
    answer: '头部、上肢和胸部等上半部；先进右心房。'
  },
  inferiorVenaCava: {
    function: '把身体下半部回流的血液汇入右心房的大静脉，是全身最粗的静脉。它穿过膈上的孔洞进入胸腔，收的是腹部、盆腔和下肢的静脉血。它和上腔静脉一起，构成了体循环回心的"主干道"。',
    connections: ["腹部、盆腔与下肢的各级静脉","右心房"],
    bloodFlow: '腹部、盆腔、下肢的毛细血管 → 各级静脉 → 下腔静脉 → 右心房 → 三尖瓣 → 右心室（体循环的回流段）',
    bloodState: '含氧较少（从组织回流而来）',
    misconception: '判断静脉要看血液是否回到心脏，而不是看颜色；上下腔静脉都是回心的大静脉。',
    question: '下腔静脉把血液送回哪个心腔？它和上腔静脉的分工怎么分？',
    answer: '右心房；上腔静脉收上半部，下腔静脉收腹部、盆腔和下肢。'
  },
  tricuspidValve: {
    function: '位于右心房和右心室之间的房室瓣，由三片瓣叶组成，所以叫三尖瓣。它像一只单向门：心房收缩、心室舒张时打开，血液由右心房流向右心室；心室收缩时关闭，挡住右心室里的血倒流回右心房。',
    connections: ["右心房","右心室"],
    bloodFlow: '开放时：右心房 → 右心室（心房收缩期）；关闭时：右心室 → 右心房被挡住，防止含氧较少的血倒流回心房',
    misconception: '瓣膜不产生血液，它只是"单向门"，作用是保证血液只能按固定路线走。',
    question: '三尖瓣关闭时，血液被挡回哪里？',
    answer: '右心房（防止右心室里的血倒流回右心房）。'
  },
  mitralValve: {
    function: '位于左心房和左心室之间的房室瓣，只有两片瓣叶，所以叫二尖瓣（又叫僧帽瓣）。它与三尖瓣是一对"孪生兄弟"：心房收缩、心室舒张时打开让血进心室，心室收缩时关闭，防止含氧丰富的血倒流回左心房。',
    connections: ["左心房","左心室"],
    bloodFlow: '开放时：左心房 → 左心室（心房收缩期）；关闭时：左心室 → 左心房被挡住，防止含氧丰富的血倒流回心房',
    misconception: '房室瓣开闭时机记反最吃亏：心房收缩时房室瓣<b>打开</b>，心室收缩时房室瓣<b>关闭</b>，两道瓣膜的时机刚好相反。',
    question: '二尖瓣位于哪两个心腔之间？它关闭时防的是哪一侧倒流？',
    answer: '左心房和左心室之间；防止左心室的血液倒流回左心房。'
  },
  pulmonaryValve: {
    function: '位于右心室和肺动脉之间的动脉瓣。心室收缩时它被顶开，让血液冲进肺动脉；心室舒张时它关闭，挡住肺动脉里的血倒灌回右心室。它是"防倒灌的闸门"，防止刚泵出去的血压回心室。',
    connections: ["右心室","肺动脉"],
    bloodFlow: '开放时：右心室 → 肺动脉（心室收缩期）；关闭时：肺动脉 → 右心室被挡住，防止含氧较少的血倒流回右心室',
    misconception: '动脉瓣和房室瓣的开闭时机正好相反：心室收缩时房室瓣关、动脉瓣开。',
    question: '肺动脉瓣打开时血液从哪里流向哪里？关闭时又挡住哪一段？',
    answer: '从右心室流向肺动脉；关闭时挡住肺动脉的血液倒流回右心室。'
  },
  aorticValve: {
    function: '位于左心室和主动脉之间的动脉瓣，和肺动脉瓣是一对。心室收缩时打开，把含氧丰富的血泵入主动脉；心室舒张时关闭，防止主动脉里的血压回左心室。它保证主动脉里始终是"单向"的。',
    connections: ["左心室","主动脉"],
    bloodFlow: '开放时：左心室 → 主动脉（心室收缩期）；关闭时：主动脉 → 左心室被挡住，防止含氧丰富的血倒流回左心室',
    misconception: '主动脉瓣和肺动脉瓣合称"动脉瓣"，负责的是"出心"方向的单向通行；房室瓣负责"入心"方向。',
    question: '主动脉瓣防止血液倒流回哪个心腔？',
    answer: '左心室。'
  },
  atrialSeptum: {
    function: '分隔左心房和右心房的一层肌肉隔膜。它保证含氧丰富的血和含氧较少的血在心脏内部不会互相混合——如果胎儿期这个隔没有闭合，就会出现房间隔缺损。',
    connections: ["左心房","右心房"],
    bloodFlow: '它本身不参与血流，是"分道"的隔板：左心房的血只走左半边，右心房的血只走右半边',
    misconception: '有了房间隔，左右心房的血才不会混在一起；心脏里的血是按固定路线走的，不是乱流。',
    question: '房间隔分隔的是哪两个心腔？它分隔以后血液怎么走？',
    answer: '左心房和右心房；左心房的血走左侧、右心房的血走右侧，互不混合。'
  },
  ventricularSeptum: {
    function: '分隔左心室和右心室的隔膜，比房间隔更厚更结实。它保证右心室泵出的含氧较少的血和左心室泵出的含氧丰富的血在两室之间不会互相渗透——这是"分路"的关键结构。',
    connections: ["左心室","右心室"],
    bloodFlow: '它本身不参与血流：左心室只负责体循环、右心室只负责肺循环，两条路在心室这一层就被彻底分开',
    misconception: '左右心室各自把血泵向不同路线，靠的就是室间隔把它们彻底隔开。',
    question: '室间隔分隔的是哪两个心腔？为什么它比房间隔更厚？',
    answer: '左心室和右心室；它要承受左右心室压力差更大的搏动，负荷更重。'
  },
  myocardialWall: {
    function: '包裹在心脏最外面的肌肉层，是心脏"泵血"的动力来源。它由三层组成：外层是心室肌（收缩时把血挤出去），中层是环形的心房肌（收缩时把血挤进心室），内层是乳头肌和腱索（牵住瓣膜，防止瓣膜被血冲开）。左心室壁最厚，右心房壁最薄。',
    connections: ["四个心腔","心底发出的五条大血管"],
    bloodFlow: '心肌收缩 → 心腔内压升高 → 推动血液沿固定路线前进；心肌舒张 → 心腔内压降低 → 静脉血被"吸"回心房',
    misconception: '左心室壁最厚，是因为体循环路线远、阻力大，需要更大的压力，不是随意的。',
    question: '心脏泵血的动力来自哪种结构？它为什么有左心室厚、右心房薄之分？',
    answer: '心肌壁；因为左心室要把血泵到全身（远、阻力大），右心房只负责把血交给右心室。'
  }
};

/* ---------- ② 3 个心动周期阶段 ---------- */
const RN = [
  {
    id: 'atrialSystole', name: '心房收缩', start: 0, end: .28,
    chamberHighlight: ['rightAtrium', 'leftAtrium'],
    valveState: '房室瓣打开（三尖瓣、二尖瓣），动脉瓣关闭（肺动脉瓣、主动脉瓣）',
    flowDirection: '上、下腔静脉 → 右心房 → 三尖瓣 → 右心室；肺静脉 → 左心房 → 二尖瓣 → 左心室',
    explanation: '心房收缩，心房内压升高，把刚回到心脏的血液挤进心室：右心房把含氧较少的血送进右心室，左心房把含氧丰富的血送进左心室。此时动脉瓣仍然关闭，所以不会有血从主动脉或肺动脉倒灌回来。'
  },
  {
    id: 'ventricularSystole', name: '心室收缩', start: .28, end: .68,
    chamberHighlight: ['rightVentricle', 'leftVentricle'],
    valveState: '房室瓣关闭，动脉瓣打开（肺动脉瓣、主动脉瓣）',
    flowDirection: '右心室 → 肺动脉瓣 → 肺动脉 → 肺部；左心室 → 主动脉瓣 → 主动脉 → 全身',
    explanation: '心室收缩，心室内压超过心房和动脉，房室瓣被压闭以挡住倒回心房的血，动脉瓣被顶开：右心室把血泵进肺动脉开始肺循环，左心室把血泵进主动脉开始体循环。这一步是心脏做功最大的一步。'
  },
  {
    id: 'diastole', name: '全心舒张', start: .68, end: 1,
    chamberHighlight: ['rightAtrium', 'rightVentricle', 'leftAtrium', 'leftVentricle'],
    valveState: '动脉瓣关闭，房室瓣开放',
    flowDirection: '上、下腔静脉 → 右心房 → 右心室；肺静脉 → 左心房 → 左心室',
    explanation: '心房和心室同时舒张，动脉瓣关闭防止动脉血倒流，心房内压随之下降，静脉血在体循环和肺循环的推动下流回心房并灌满心室，为下一次收缩做好准备。'
  }
];

/* ---------- ③ 13 步教学旁白 ---------- */
const KN = [
  { id: 'where-heart', title: '心脏在哪里', module: 'intro', narration: '心脏位于胸腔中央偏左、两肺之间的纵隔里，被胸骨和肋骨保护，大小约等于自己的拳头。它是推动血液循环的"生命泵站"——心脏一停，血液就不再流动。' },
  { id: 'four-chambers', title: '认识四个心腔', module: 'structure', focusId: 'rightAtrium', narration: '心脏有右心房、右心室、左心房、左心室四个腔。上面两个是心房，负责"收集"血液；下面两个是心室，负责"泵出"血液。右边两个只管送到肺，左边两个只管送到全身。' },
  { id: 'major-vessels', title: '认识主要血管', module: 'structure', focusId: 'aorta', narration: '与心脏直接相连的主要血管有五条：主动脉、肺动脉把血从心脏送出，肺静脉、上腔静脉、下腔静脉把血收回心脏。记住动脉、静脉是按血液相对心脏的方向命名的，不是按血的颜色。' },
  { id: 'rule', title: '房连静、室连动', module: 'structure', focusId: 'leftAtrium', narration: '心房与静脉相连，心室与动脉相连：右心房←上、下腔静脉，右心室→肺动脉，左心房←肺静脉，左心室→主动脉。这是判断"某个血管连着哪个心腔"最有用的一条线。' },
  { id: 'valves', title: '瓣膜防止血液倒流', module: 'structure', focusId: 'tricuspidValve', narration: '四组瓣膜像四道单向门：房室瓣（三尖瓣、二尖瓣）保证血只从心房流向心室；动脉瓣（肺动脉瓣、主动脉瓣）保证血只从心室流向动脉。心室收缩时房室瓣关、动脉瓣开；舒张时相反。' },
  { id: 'atrial-systole', title: '心房收缩', module: 'heart-work', focusId: 'rightAtrium', narration: '心房收缩：上、下腔静脉把全身回流的血送进右心房，肺静脉把肺部的血送进左心房；房室瓣打开，心房把血挤进对应的心室，动脉瓣仍关闭。' },
  { id: 'ventricular-systole', title: '心室收缩', module: 'heart-work', focusId: 'leftVentricle', narration: '心室收缩：房室瓣关闭挡住倒回心房的血，动脉瓣打开；右心室把血泵进肺动脉（左路），左心室把血泵进主动脉（右路），两条循环同时开始。' },
  { id: 'diastole', title: '全心舒张', module: 'heart-work', narration: '全心舒张：动脉瓣关闭防止倒灌，心房内压下降，静脉血流回心房并灌满心室，等下一次收缩把血泵出去。' },
  { id: 'pulmonary', title: '肺循环', module: 'pulmonary', focusId: 'pulmonaryArtery', narration: '肺循环（右心室 → 肺动脉 → 肺部毛细血管 → 肺静脉 → 左心房）：血液在肺部与肺泡进行气体交换，拿到氧气、排出二氧化碳，然后回到左心房。' },
  { id: 'systemic', title: '体循环', module: 'systemic', focusId: 'aorta', narration: '体循环（左心室 → 主动脉 → 全身毛细血管 → 上、下腔静脉 → 右心房）：血液把氧气和营养物质送到全身组织，再把二氧化碳和代谢废物带回来。' },
  { id: 'complete', title: '完整循环', module: 'complete', narration: '两条循环同时进行，在心脏处首尾相接成完整路线：左心室 → 主动脉 → 全身 → 右心房 → 右心室 → 肺动脉 → 肺部 → 左心房 → 左心室，一圈又一圈。' },
  { id: 'misconception', title: '易错点', module: 'complete', narration: '动脉和静脉按血液相对心脏的方向命名，不按含氧量命名：主动脉是动脉却含氧丰富，肺动脉是动脉却含氧较少；肺静脉是静脉却含氧丰富。' },
  { id: 'challenge', title: '课堂挑战', module: 'challenge', narration: '通过路线排序、结构配对和判断纠错，巩固"房连静、室连动"和两条循环的完整路线。' }
];

/* ---------- ④ 3D 标签注释 ---------- */
const NOTES = {
  '静脉收集含氧较少的血液。': '各级静脉把各组织回流的血液汇成大静脉，血液在这里含氧较少。',
  '上、下腔静脉把血液送回右心房。': '上腔静脉收上半部、下腔静脉收腹部和下肢，两条大静脉都汇入右心房。',
  '血液回到右心房。': '体循环的血液经上、下腔静脉回到右心房，含氧较少。',
  '从全身回流的血液进入右心房。': '体循环一圈回来：上、下腔静脉 → 右心房，血液含氧较少。',
  '右心室把血液泵向肺。': '右心室 → 肺动脉瓣 → 肺动脉 → 肺部毛细血管，肺循环从这里开始。',
  '肺动脉内是含氧较少的血液。': '肺动脉是右心室通向肺部的动脉，里面流的是含氧较少的血。',
  '在肺部由蓝变红。': '血液在肺部毛细血管与肺泡交换气体，吸收氧气、排出二氧化碳，由含氧少变成含氧丰富。',
  '肺静脉把含氧较丰富的血液送回左心房。': '肺静脉把在肺部换过气的血送回左心房，是肺循环的回收段。',
  '含氧较丰富的血液进入左心房。': '肺静脉 → 左心房，血液含氧丰富，下一站进入左心室。',
  '左心室把血液泵向全身。': '左心室 → 主动脉瓣 → 主动脉 → 全身各级动脉，体循环从这里开始。',
  '主动脉是体循环的起始大血管。': '主动脉是全身最粗的动脉，左心室泵出的血由它送往全身各处。',
  '在组织处由红变蓝。': '血液在全身毛细血管与组织细胞交换物质，氧气交给组织、带走二氧化碳，含氧变少。',
  '静脉把血液送回心脏。': '各级静脉把血液汇入上、下腔静脉，送回右心房。',
  '循环回到右心房并重新开始。': '体循环一圈完成，血液回到右心房，接着进入右心室开始肺循环。'
};

/* ================= 执行替换 ================= */
let changed = 0;

/* ① ii */
const iiStart = html.indexOf('const ii={rightAtrium:');
if (iiStart < 0) throw new Error('找不到 ii 知识表');
let depth = 0, iiEnd = -1;
for (let k = iiStart + 'const ii='.length; k < html.length; k++) {
  if (html[k] === '{') depth++;
  else if (html[k] === '}') { depth--; if (!depth) { iiEnd = k + 1; break; } }
}
const oldIi = html.slice(iiStart, iiEnd);
/* 只改写字段的值，id/name/category 和字段顺序全部保留 */
let newIi = oldIi;
for (const [id, fields] of Object.entries(KB)) {
  const at = newIi.indexOf('id:"' + id + '"');
  if (at < 0) { console.log('  ! 知识表里没有 ' + id + '，跳过'); continue; }
  /* 往前找到这条目的起始 '{'，再按深度配对找结尾 */
  let open = newIi.lastIndexOf('{', at);
  let d = 0, end = -1;
  for (let k = open; k < newIi.length; k++) {
    if (newIi[k] === '{') d++;
    else if (newIi[k] === '}') { d--; if (!d) { end = k; break; } }
  }
  if (end < 0) { console.log('  ! ' + id + ' 的块没闭合，跳过'); continue; }
  let block = newIi.slice(at, end + 1);
  for (const [key, val] of Object.entries(fields)) {
    if (Array.isArray(val)) {
      const re = new RegExp('(' + key + ':)\\[[^\\]]*\\]');
      if (!re.test(block)) { console.log('  ! ' + id + ' 没有数组字段 ' + key); continue; }
      block = block.replace(re, '$1' + JSON.stringify(val));
    } else {
      const re = new RegExp('(' + key + ':)"((?:[^"\\\\]|\\\\.)*)"');
      if (!re.test(block)) { console.log('  ! ' + id + ' 没有字段 ' + key); continue; }
      block = block.replace(re, '$1' + JSON.stringify(val));
    }
  }
  newIi = newIi.slice(0, at) + block + newIi.slice(end + 1);
}
html = html.slice(0, iiStart) + newIi + html.slice(iiEnd);
changed++;

/* ② Rn */
const rnStart = html.indexOf('const Rn=[{id:"atrialSystole"');
if (rnStart < 0) throw new Error('找不到 Rn 阶段表');
/* ⚠️ 不能用正则找结尾：Rn 数组后面紧跟的是 function Q0(...)，没有 "];"，
   非贪婪正则会一路扫到几千行后的某个 "];"，把中间的代码全吞掉。 */
let rd = 0;
let rnEnd = -1;
for (let k = rnStart + 'const Rn='.length; k < html.length; k++) {
  if (html[k] === '[') rd++;
  else if (html[k] === ']') { rd--; if (!rd) { rnEnd = k + 1; break; } }
}
if (rnEnd < 0) throw new Error('Rn 数组没闭合');
const newRn = 'const Rn=' + JSON.stringify(RN).replace(/"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1:');
html = html.slice(0, rnStart) + newRn + html.slice(rnEnd);
changed++;

/* ③ kn */
const knStart = html.indexOf('const kn=[{id:"where-heart"');
if (knStart < 0) throw new Error('找不到 kn 旁白表');
let kd = 0;
let knEnd = -1;
for (let k = knStart + 'const kn='.length; k < html.length; k++) {
  if (html[k] === '[') kd++;
  else if (html[k] === ']') { kd--; if (!kd) { knEnd = k + 1; break; } }
}
if (knEnd < 0) throw new Error('kn 数组没闭合');
const newKn = 'const kn=' + JSON.stringify(KN).replace(/"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1:');
html = html.slice(0, knStart) + newKn + html.slice(knEnd);
changed++;

/* ④ 标签注释 */
for (const [from, to] of Object.entries(NOTES)) {
  const n = html.split(from).length - 1;
  if (n) { html = html.split(from).join(to); changed += n; }
}

fs.writeFileSync(FILE, html, 'utf8');
console.log('已改写 ' + changed + ' 处注释 → ' + FILE);
console.log('原文件备份：' + BAK);
