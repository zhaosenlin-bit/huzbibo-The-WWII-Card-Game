/* 给指定课程补第 4 道题（保持 JSON.stringify 的排版风格） */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');

const ADD = {
  /* 填空 / 数值解答题的试点 */
  'afe-1218': {
    type: 'input',
    prompt: '直角三角形的两条直角边长分别是 5 和 12，斜边长是多少？',
    placeholder: '填斜边长',
    unit: '',
    accept: 13,
    hint: '用勾股定理：两直角边的平方和 = 斜边的平方。',
    explain: '<b>13。</b>由勾股定理：斜边 = √(5² + 12²) = √(25 + 144) = √169 = <b>13</b>。<br>5、12、13 是最常用的勾股数组；本课的舞台就是把这个平方比较的过程做成可拖的。'
  },
  'loc-1303': {
    type: 'input',
    prompt: '一个多边形的内角和是 1080°，它是几边形？请填边数。',
    placeholder: '填边数',
    unit: '边形',
    accept: 8,
    hint: '内角和 = (n − 2) × 180°，先求 n − 2。',
    explain: '<b>8 边形。</b>(n − 2) × 180° = 1080° ⇒ n − 2 = 1080 ÷ 180 = 6 ⇒ n = <b>8</b>。<br>⚠️ 最容易错的是把 (n − 2) 写成 n：n = 6 算出来的是「6 个三角形」，不是「六边形」。'
  },
  'loc-1306': {
    type: 'input',
    prompt: '在「A、C 在同一岸」的情形里，最短路径 AP + PC 的最小值是多少？',
    placeholder: '填最小值',
    accept: 5,
    hint: '作 C 关于河岸的对称点 C′，最小值 = AC′。',
    explain: '<b>5。</b>作 C 关于河岸的对称点 C′，则 AP + PC = AP + PC′ ≥ <b>AC′</b>。<br>本课舞台里 A = (−2, 3)、C = (1, 1)，所以 C′ = (1, −1)，AC′ = √(3² + 4²) = <b>5</b>。<br>当 A、P、C′ 三点共线时取到等号——那就是最短路径。'
  },
  'afe-1221': {
    type: 'input',
    prompt: '△ABC 中 BC = 10，D、E 分别是 AB、AC 的中点。DE 长是多少？',
    placeholder: '填 DE 的长',
    accept: 5,
    hint: '中位线等于第三边的一半。',
    explain: '<b>5。</b>中位线定理：三角形两边中点的连线平行于第三边，且<b>等于第三边的一半</b>。<br>所以 DE = BC ÷ 2 = 10 ÷ 2 = <b>5</b>。<br>本课的舞台里拖「D、E 在 AB、AC 上的位置」，把两个点都拖到中点，就看到 DE 稳定在 5。'
  },
  'afe-1204': {
    type: 'input',
    prompt: '一个三角形的一条底长 4cm，这条底上的高是 6cm。它的面积是多少？',
    placeholder: '填面积',
    unit: 'cm²',
    accept: 12,
    hint: '三角形的面积 = 底 × 高 ÷ 2。',
    explain: '<b>12 cm²。</b>三角形面积 = 底 × 高 ÷ 2 = 4 × 6 ÷ 2 = <b>12</b>。<br>⚠️ 别忘了<b>除以 2</b>——平行四边形的面积才是底 × 高。'
  },
  'afe-1205': {
    type: 'input',
    prompt: '三角形的两边长分别是 5 和 7，第三边长 x 是整数。x 最小可以取多少？',
    placeholder: '填最小值',
    accept: 3,
    hint: '两边之差 < 第三边 < 两边之和。',
    explain: '<b>3。</b>由三边关系：|5 − 7| < x < 5 + 7，即 2 < x < 12。<br>x 取整数，最小是 <b>3</b>。<br>⚠️ x = 2 不行：2 + 5 = 7，三点共线、退化成一条线段。'
  },
  'afe-1206': {
    type: 'input',
    prompt: '直角三角形的斜边长 13，一条直角边长 5，另一条直角边长是多少？',
    placeholder: '填直角边长',
    accept: 12,
    hint: '直角三角形里斜边最长，用勾股定理。',
    explain: '<b>12。</b>斜边是最长边，用勾股定理：直角边 = √(13² − 5²) = √(169 − 25) = √144 = <b>12</b>。<br>5、12、13 是最常用的勾股数组。'
  },
  'afe-1207': {
    type: 'input',
    prompt: '两个全等三角形的周长都是 24cm，其中一个三角形的两边长是 7cm 和 9cm，第三边长是多少？',
    placeholder: '填第三边长',
    unit: 'cm',
    accept: 8,
    hint: '三边之和 = 周长。',
    explain: '<b>8 cm。</b>周长 = 三边之和，所以第三边 = 24 − 7 − 9 = <b>8</b>。<br>全等三角形<b>对应边相等</b>，所以两个三角形的周长也一样——这就是「周长相等」能帮我们识别全等的道理。'
  },
  'afe-1208': {
    type: 'input',
    prompt: '等腰三角形 ABC 中 AB = AC，AD 平分 ∠A。已知 BC = 12cm，D 是 BC 的中点，BD 长是多少？',
    placeholder: '填 BD',
    unit: 'cm',
    accept: 6,
    hint: 'D 是中点。',
    explain: '<b>6 cm。</b>D 是 BC 的中点，所以 BD = DC = BC ÷ 2 = 12 ÷ 2 = <b>6</b>。<br>顺带一提：由 △ABD ≌ △ACD 还能得到 ∠ADB = 90°，所以 AD 就是底边上的高——<b>三线合一</b>。'
  },
  'afe-1209': {
    type: 'input',
    prompt: '∠AOB = 60°，OP 平分 ∠AOB。那么 ∠AOP 等于多少度？',
    placeholder: '填角度',
    unit: '°',
    accept: 30,
    hint: '角平分线把角分成两个相等的角。',
    explain: '<b>30°。</b>角平分线把 ∠AOB 分成两个<b>相等</b>的角：∠AOP = ∠POB = 60° ÷ 2 = <b>30°</b>。'
  },
  'afe-1210': {
    type: 'input',
    prompt: '线段 AB 长 10cm，它的垂直平分线与 AB 交于点 C。AC 长是多少？',
    placeholder: '填 AC',
    unit: 'cm',
    accept: 5,
    hint: '垂直平分线过线段的中点。',
    explain: '<b>5 cm。</b>垂直平分线<b>经过线段的中点</b>，所以 C 就是 AB 的中点，AC = CB = AB ÷ 2 = <b>5</b>。<br>这一步是「垂直平分线上的点与两端等距」这条性质的根据。'
  },
  'afe-1219': {
    type: 'input',
    prompt: '梯子长 5m 靠在高 3m 的墙上。梯底离墙多远时，梯顶<b>刚好</b>够着墙顶？',
    placeholder: '填距离',
    unit: 'm',
    accept: 4,
    hint: '刚好够着时，梯顶高度正好等于墙高 3。',
    explain: '<b>4 m。</b>刚好够着时梯顶高度 = 墙高 = 3，由勾股定理：x² + 3² = 5² ⇒ x² = 25 − 9 = 16 ⇒ x = <b>4</b>。<br>这个 x 就是<b>临界位置</b>：再往远处滑一点，梯顶就永远够不着墙顶了。'
  },
  'afe-1220': {
    type: 'input',
    prompt: '一个菱形的两条对角线长分别是 6 和 8，它的面积是多少？',
    placeholder: '填面积',
    unit: '',
    accept: 24,
    hint: '菱形的面积 = 两条对角线乘积的一半。',
    explain: '<b>24。</b>菱形的面积 = ½ × 对角线乘积 = ½ × 6 × 8 = <b>24</b>。<br>为什么可以这么算？把菱形沿一条对角线分成两个全等的直角三角形，每个的面积 = ½ × (对角线的一半) × 另一条对角线，两个加起来正好是 ½ × d₁ × d₂。'
  },
  'loc-1301': {
    type: 'input',
    prompt: '等腰三角形的顶角是 40°，它的一个底角是多少度？',
    placeholder: '填角度',
    unit: '°',
    accept: 70,
    hint: '先用「等边对等角」，再用内角和 180°。',
    explain: '<b>70°。</b>等腰三角形<b>两底角相等</b>，设底角为 x：<br>40° + x + x = 180° ⇒ 2x = 140° ⇒ x = <b>70°</b>。'
  },
  'loc-1302': {
    type: 'input',
    prompt: '△ABC 中 ∠A = 50°，∠B = 60°。∠C 的外角是多少度？',
    placeholder: '填外角度数',
    unit: '°',
    accept: 110,
    hint: '外角 = 180° − 它的邻补角；也等于不相邻两内角之和。',
    explain: '<b>110°。</b>先求 ∠C = 180° − 50° − 60° = <b>70°</b>。<br>∠C 的外角与 ∠C 互补，所以外角 = 180° − 70° = <b>110°</b>。<br>也可以直接用外角定理：外角 = 不相邻两内角之和 = 50° + 60° = <b>110°</b>——两个都对。'
  },
  'loc-1304': {
    type: 'input',
    prompt: '点 P(3, 5) 关于 x 轴的对称点，它的纵坐标是多少？',
    placeholder: '填纵坐标',
    accept: -5,
    hint: '关于 x 轴对称：横坐标不变，纵坐标变号。',
    explain: '<b>−5。</b>关于 x 轴对称时，<b>横坐标不变、纵坐标变号</b>，所以 P(3, 5) 的对称点是 (3, <b>−5</b>)。<br>记法：离哪条轴远，那一维就不变——点离 x 轴的距离是 5，所以 x = 3 不变，y 变成 −5。'
  },
  'loc-1305': {
    type: 'input',
    prompt: '已知线段 AB = 6cm。用尺规作它的垂直平分线时，弧的半径至少要大于多少厘米？',
    placeholder: '填厘米数',
    unit: 'cm',
    accept: 3,
    hint: '半径必须大于 AB 的一半，两弧才交得出来。',
    explain: '<b>3 cm。</b>弧的半径必须<b>大于 ½AB</b> = 6 ÷ 2 = <b>3</b>。<br>⚠️ 等于 3 就不行：两个圆恰好<b>相切</b>，只能得到一个交点，连不成直线。'
  },
  'loc-1307': {
    type: 'input',
    prompt: '点 P(3, 5) 关于 y 轴的对称点，它的横坐标是多少？',
    placeholder: '填横坐标',
    accept: -3,
    hint: '关于 y 轴对称：纵坐标不变，横坐标变号。',
    explain: '<b>−3。</b>关于 y 轴对称时，<b>纵坐标不变、横坐标变号</b>，所以 P(3, 5) 的对称点是 (<b>−3</b>, 5)。<br>对比一下：关于 x 轴对称是 (3, −5)，关于 y 轴对称是 (−3, 5)——变的永远是「离轴远」的那一维。'
  }
};

for (const [id, task] of Object.entries(ADD)) {
  for (const d of fs.readdirSync(COURSES)) {
    const sp = path.join(COURSES, d, 'spec.json');
    if (!fs.existsSync(sp)) continue;
    const j = JSON.parse(fs.readFileSync(sp, 'utf8'));
    if (j.course.id !== id) continue;
    if ((j.course.tasks || []).some(x => x.type === 'input')) { console.log(id + ' 已有填空题，跳过'); break; }
    j.course.tasks.push(task);
    fs.writeFileSync(sp, JSON.stringify(j, null, 2) + '\n', 'utf8');
    console.log(id + ' 补到 ' + j.course.tasks.length + ' 题');
    break;
  }
}
