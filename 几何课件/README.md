# 八年级几何课件 · 规格 v2

> 块 1 交付物：**规格 v2** + **样板课《三角形全等的判定》**。
> 你审阅后若要改规格，改这里 + `shell.css` / `shell.js` / `build.mjs`，11 课都跟着走。

---

## 1. 一课 = 四层

编号：厂家那套 `M8-xx` 本地只能读出三个（M8-07 / M8-19 / M8-22），剩下 28 课的原始号在付费墙后，
读不出来也不该冒充。本地原创课一律用 **`L8-xx`（Local Grade 8），按教材顺序排**，自证不撞。
槽位仍用厂家的 `afe-XXXX`，这样能直接进本地课件库的目录体系。

| 层 | 用什么 | 负责 |
| --- | --- | --- |
| **构造层** | anatomy（`kit/audit.mjs` 证明几何正确） | 辅助线的分步引入、图形精确分解 |
| **动态层** | three.js（= machine skill 的引擎，`lab-kit` 的思路） | 参数化演示、叠合、剖切、慢放、标注、读数 |
| **推理层** | SeeCode（JSON spec → 交互图） | 证明步骤链、条件→结论、题目解析 |
| **过程层** | factory（离散事件仿真） | 多步过程、方案选择类应用题（**少数课才用**） |

外层「条件 / 推理 / 题目 / 工具」四面板外壳**自己写**，一次写好、17 课复用；
视觉令牌照抄精品课，新旧 14 课放一起不违和。

---

## 1.5 成品清单（18 门，全部通过自动验收）

| 本地号 | id | 课题 | 教材位置 |
| --- | --- | --- | --- |
| L8-01 | afe-1204 | 三角形的高与底高配对 | 八上 11.1 |
| L8-02 | afe-1205 | 三角形三边关系 | 八上 11.1 |
| L8-03 | afe-1207 | 三角形全等的判定 | 八上 12.2 |
| L8-04 | afe-1206 | SSA 反例与直角三角形 HL 判定 | 八上 12.2 |
| L8-05 | afe-1208 | 全等三角形的辅助线与证明 | 八上 12.2 |
| L8-06 | afe-1209 | 角平分线的性质 | 八上 12.3 |
| L8-07 | afe-1210 | 垂直平分线与等距点集 | 八上 12.3 |
| L8-08 | afe-1219 | 梯子滑动与长度约束 | 八上 17.1 应用 |
| L8-09 | afe-1218 | 勾股定理的逆定理 | 八上 17.2 |
| L8-10 | afe-1221 | 三角形中位线与中点四边形 | 八下 18.1 |
| L8-11 | afe-1220 | 矩形、菱形、正方形 | 八下 18.2 |
| L8-12 | loc-1301 | 等腰三角形 | 八上 13.3 |
| L8-13 | loc-1302 | 三角形内角和与外角 | 八上 11.1 |
| L8-14 | loc-1303 | 多边形内角和 | 八上 11.3 |
| L8-15 | loc-1304 | 轴对称 | 八上 13.1 |
| L8-16 | loc-1305 | 尺规作图 | 八上 12.4 |
| L8-17 | loc-1306 | 最短路径（将军饮马） | 八上 13.4 |
| L8-18 | loc-1307 | 画轴对称图形 | 八上 13.2 |

L8-01 ~ L8-11 占了厂家的目录槽位（afe-XXXX），L8-12 ~ L8-18 是新建条目（loc-XXXX）。
18 门全部已发布进乐启享本地站点（http://localhost:4173），并置顶到目录最前。
---

## 2. 目录

```
几何课件/
  shell.css                 外壳样式（令牌沿用精品课）
  shell.js                  外壳运行时（面板 / 推理链 / 题目 / 红笔 / 快照）
  build.mjs                 编译器：spec + scene + 外壳 → 单文件 HTML
  serve.mjs                 本地预览服务
  vendor/
    three.module.js         three r170（内联进产物，离线可开）
    OrbitControls.js
  courses/
    1207-congruent-triangles/
      spec.json             本课的内容声明
      scene.js              本课的场景模块
  tools/
    diag.mjs                诊断：页面错误 / canvas 尺寸 / 像素统计
    snap-canvas.mjs         只截 canvas 原始像素（区分「没画出来」和「被盖住」）
    walkthrough.mjs         交互验收：走一遍揭示三步 + 切 SSA + 各面板截图
|    click-all.mjs           把页面上的按钮点一遍，看有没有抛错（能抓到「元素漏建」这类问题）|
    check-all.mjs           自动验收：点遍按钮 / 下拉 / 滑杆，报页面错误 + 统计三层图
    publish-to-site.mjs     发布进乐启享站点：装课件 + 生成封面 + 写目录条目 + 置顶
    make-index.mjs          生成 dist/index.html 画廊
    shot.mjs                按参数截图（node tools/shot.mjs loc-1306 "variant=same,p=0.25"）
    check-content.mjs       内容自检：选项/答案索引/解析自相矛盾/答案位置全一样（不看渲染，只看写得对不对）
    site-check.mjs          站点体检：服务在不在、18 门封面/课件体能不能取到
    test-cover-fallback.mjs 验证封面取不到时不出现裂图标（掐掉图片请求来测）
    css-balance.mjs         查 CSS 括号配不配对（镜像站点有现成的坑）
    scene-lint.mjs          场景体检：揭示没接上 / 参数没接上 / reset 没复位 / 平面图误用等距投影
    test-input-tasks.mjs    填空题判分测试：填错要拦、填对要过、还要给出正确答案
    keep-site.ps1          给站点装一个「挂了自动重起」的看门狗（需管理员）
    shuffle-answers.mjs     把每道题的正确答案打散到不同位置（学生不能一直选 A）
  dist/
    afe-1207.html           产出：完全自包含，1.5 MB，双击即可开
```

## 3. 每课要交两样东西

**`spec.json`** —— 内容声明（外壳读它渲染面板）：

```jsonc
{
  "course": {
    "id": "afe-1207", "code": "M8-05",
    "title": "三角形全等的判定", "subtitle": "…", "version": "v1.0",
    "domain": "八年级上册", "chapter": "全等三角形",
    "topics": ["SSS","SAS","ASA","AAS","HL","SSA 反例"],
    "note": "面板顶部的说明",
    "strip": { "title": "…", "note": "…", "eq": "△ABC ≌ △DEF" },
    "params": [ { "id": "crit", "label": "判定方式", "type": "select", "default": "SSS", "options": [] } ],
    "tasks":  [ { "prompt": "…", "options": [], "answer": 0, "explain": "…" } ]
    "tasks":  [
      { "type": "choice", "prompt": "…", "options": ["…"], "answer": 0, "explain": "…" },
      { "type": "input",  "prompt": "…", "accept": 13, "unit": "cm", "hint": "…", "explain": "…" }
    ]

题目有两种：**选择题**（`options` + `answer` 索引）和**填空/数值解答题**（`type: "input"`）。
填空题的标准答案可以写成：
- `"accept": 13` —— 单个数值（相对容差 0.5%，可用 `tol` 调）
- `"accept": [3, 11]` —— 区间
- `"acceptValues": [5, -5]` —— 多个可接受值
- `"acceptText": ["是", "yes"]` —— 文本答案（忽略大小写和空格）
学生可以填 `3/4`、`2√3`、`π`、`2^3` 这类写法（外壳会换算）。判错时会把正确答案一起显示出来。
  },
  "diagram": { "seecode": { "type": "flowchart", "nodes": [], "edges": [] } }
}
```

**`scene.js`** —— 场景模块。契约：

```js
window.COURSE_SCENE = {
  create(ctx) {           // ctx: { canvas, THREE, course, setReadout, setHint,
    ...                    //        setMode, setPill, setPreset, toast }
    return {
      start(),             // 建场景、起渲染循环
      onParam(id, v, all),// 参数变了（换判据 / 拖滑杆）
      setReveal(i),        // 揭示到第 i 步
      getProof(),          // 返回本课当前的推理链（可随参数变化）
      togglePlay(),        // 连续演示
      toggleMeasure(),     // 观测读数
      reset(), fit(), zoom(k),
      applyPreset(p)
    };
  }
};
```

`getProof()` 由场景提供，所以**推理链能随判据变化**（SSS 三步、SAS 三步、SSA 三步各不一样）。

## 4. 编译与验收

```powershell
node build.mjs courses/1207-congruent-triangles          # 编译（顺带 node --check 语法预检）
node serve.mjs 4180                                      # 本地预览
node tools/walkthrough.mjs                               # 交互验收，截图存 out/geo-shots/
```

验收标准（每课都按这个查）：

- [ ] 无页面错误、无 console error
- [ ] canvas 尺寸 = CSS 尺寸；`非背景像素比` 不是 0
- [ ] 图形**完整落在画布内**（取景按内容包围盒自动算）
- [ ] 揭示第 1 步：已知条件标记出现；第 2 步：图形叠合；第 3 步：结论
- [ ] 切换参数后揭示进度归零
- [ ] 推理面板有步骤、有 SeeCode 推理图
- [ ] 题目面板能作答并给出解释

## 5. 做这批课件时踩过的坑（都已在代码里修掉）

1. **`hidden` 属性会被 `display:grid` 覆盖** —— 少写一条 `[hidden]{display:none!important}`，
   错误提示框就变成一块 96% 不透明的遮罩，**一直盖在画布上**。看起来像「场景没画出来」，
   其实是合成层问题。判断方法：`document.elementFromPoint()`。
2. **`shell.js` 先于 `scene.js` 执行** —— `const SCENE_DEF = window.COURSE_SCENE` 在
   模块加载时就取值，拿到的是 `undefined`。必须在用的时候再取。
3. **WebGL 的 `linewidth` 不生效** —— 1px 的边线在投影上几乎看不见。边要做成
   **有厚度的窄带**（真实几何体）。
4. **`GridHelper` 默认在 XZ 平面** —— 我们的图形画在 XY 平面，要 `rotation.x = Math.PI/2`。
5. **相机不能固定视锥** —— 图形挪动后会切出画布。要按**内容包围盒**自动取景，
   并且叠合时**镜头跟着一起推近**。
6. **SeeCode 的 `kind` 只认固定枚举**（backend/focal/store/external/input/optional/security/muted），
   不能自己起 `ok`/`bad`。
7. **路径里有空格会让 curl 直接拒绝 URL** —— `URL rejected: Malformed input`，
   且不重试、不换镜像，表现为「这批怎么都下不齐」。
8. **`button:hover:not(:disabled)` 比 `.primary` 特异性高** —— 鼠标一停上去，
   主按钮就被洗成白色。三个变体（primary / copper / pen）都要各写一条 hover 规则。
9. **参数要能互相约束** —— 三角形两个角之和不能超 180。场景可以提供
   `adjustParams(vals, changedId)` 返回校正后的完整参数，**外壳必须把校正后的全部参数
   喂给场景**（只喂被拖动的那个，场景手里的另一个还是旧值 → 三角形退化 → 相机 NaN →
   画布全白）。
10. **标注要每次都清** —— 揭示步数回退时，旧的测量标注不会自己消失，
    `applyReveal()` 里要无条件调用清理函数。
11. **CSS 里有、代码里引用了，但 DOM 里从没建的元素** —— `#toast` 和 `#helpModal` 就是这样。
    点「观测读数」直接抛 `Cannot set properties of null (setting 'textContent')`，
    错误遮罩一盖，整页看上去像「场景没画出来」。
    **教训：验收不能只跑主流程，要点遍每一个按钮** —— 见 `tools/click-all.mjs`。
12. **提示栏走 `textContent`，HTML 标签会原样显示** —— 写 `ctx.setHint('…<b>重点</b>…')` 会看到一串尖括号。改法：提示语是课件作者写的内容，不是用户输入，可以安全走 `innerHTML`（已改 `shell.js`）；或者干脆别写标签。
13. **等距投影会把直角压成 120°** —— 平面几何课件的「教具图」如果用等距投影，画出来的垂直平分线看着是斜的、直角标记也是假的。所以给 `tools/iso-figure.js` 加了 **`ISO.flat()`（正投影）**：立体构造继续用 `ISO.svg()`，平面图形一律用 `ISO.flat()`（已改：1305 / 1306 / 1206 / 1218）。
14. **尺规作图的两条硬约束** —— ① 作垂直平分线时弧的半径必须 **> ½AB**，等于时两弧相切、交不出两点；② 作等角时搬到新角上的是**弦长**，不是半径。场景里的交点全部用两圆求交算出来，不能手摆坐标。
15. **`const` 的暂时性死区（TDZ）** —— 同一作用域里先引用后声明会直接抛 `Cannot access 'X' before initialization`。场景代码里变量名容易撞（`P`、`A`），`node --check` 查不出这个，必须跑 `tools/check-all.mjs`。
16. **答案不能全在同一个位置** —— 原来 5 门课的答案全在第一个选项，学生一直点 A 就对了。`tools/shuffle-answers.mjs` 会把正确选项挪到不同位置（其余选项保持相对顺序）。
17. **自动化只能查"解析提到了正确答案"，查不出"解析自己说反了"** —— 本轮人工逐题核对，查出 5 处真错：L8-01 直角三角形那题<b>答案说「三条高都落在形外」而解析说没有高落在形外</b>；L8-03 把 SSA 当成 SAS；L8-03 把 ASA 当成 AAS；L8-05 用 SAS 证「三线合一」属于<b>循环论证</b>；L8-08 题干问「至少」而答案其实是「最远」。所以 `check-content.mjs` 只是第一道闸，<b>每课还得人读一遍</b>。
18. **角平分线 / 垂直平分线的证明，角的位置最容易写错** —— 角平分线性质里相等的是<b>顶点 O 处</b>的 ∠EOP 与 ∠POF（OP 平分 ∠AOB 得来的），不是 P 处的 ∠OPE 与 ∠OPF，也<b>不是对顶角</b>；垂直平分线性质要用「垂直平分线过中点」得 AC = CB 走 SAS，不能直接说 ∠PAC 与 ∠PBC 是对顶角。
19. **题干里的「至少」和「最远」别搞反** —— 梯子题「梯底至少离墙多远才够得着墙头」，答案 4m 其实是<b>最远</b>距离（再远就够不着了），题干要写「最远」。
20. **给 HTML 插属性时别把引号吃掉** —— 正则把 `src="\$\{esc\(p\.cover[^"]*\}` 整段换掉时忘了带上右引号，结果变成 `src="xxx.png onerror="..."`，**src 的值里混进了 onerror**，浏览器去请求了一个不存在的地址，封面全裂。改完要在浏览器里看网络面板的真实请求 URL。
21. **镜像站点的 lq-catalog.css 第 57 行有一个多余的 `{`** —— 后面 20 多条规则全被套进了嵌套作用域，<b>新加在文件末尾的规则不生效</b>。所以新规则要加在<b>文件顶部</b>；要查这类问题用 `tools/css-balance.mjs`。
22. **本站的服务会被系统回收** —— 服务一死，页面上的封面就全变裂图。已经装了看门狗：`student-class\server\start-hidden.vbs`（隐藏启动，挂了 5 秒内重起）。手动拉起就双击 `student-class\server\start-site.bat`。
23. **「揭示」必须真的驱动画面** —— 场景把 `st.reveal` 存下来却不用它，点「揭示」就只动推理链、3D 一点不变；更坑的是「用 st.reveal 但 setReveal 不重建」，画面直接卡住。用 `tools/scene-lint.mjs` 扫。
24. **「恢复本题」要连参数控件一起复位** —— 只重置场景内部状态，画面回到初始、滑杆还停在改过的位置，两边对不上。改在 shell.js 里做（`inp.value = p.default`），一次修好全部课。
25. **角平分线 / 垂直平分线的证明，角的位置最容易写错** —— 相等的是<b>顶点 O 处</b>的 ∠EOP 与 ∠POF（平分线分出来的两半），不是 P 处的角，更不是对顶角；垂直平分线那题里「AC = CB」是因为 C 是<b>中点</b>，也不是对顶角。
26. **中线法用 SSS，不是 SAS** —— 用 SAS 需要的 ∠ADB = ∠ADC 正是待证的「三线合一」，拿它当已知就是<b>循环论证</b>。这一处错误在场景、题目、解析里各出现过一次。
27. **排版减号 ≠ ASCII 减号** —— 答案写成「−5」（U+2212）时，学生照着屏幕敲「−5」，解析器只认 ASCII 的「-」，直接判错。<br>所以填空题的解析里要把 U+2212 / U+2013 / × / ÷ 统一换成 ASCII 再算。
28. **函数要按「括号配对」搬，不能靠正则截** —— 用 `bodyOf(src, 'name')` 这种按大括号深度取函数体的方式，才不会在嵌套大括号里截断。<br>同理，往文件里插代码时，锚点必须<b>唯一</b>：上下文行在文件里出现多次时，工具会插到后面那个去，结果函数被插到 IIFE 外面，报「st is not defined」。



## 6. 当前状态（2026-11-20）

八年级几何交互课件共 **17 门已全部完成**：原计划的 11 课（占了厂家目录槽位）+ 补上的 6 门缺口课
（等腰三角形 / 三角形内角和与外角 / 多边形内角和 / 轴对称 / 尺规作图 / 最短路径）。

每课三层图都在：**three.js 正视数学模型**（可拖参数）+ **等距教具图**（平面课用正投影）+ **SeeCode 推理图**（内联 SVG）。

```powershell
node build.mjs courses/1306-shortest-path        # 编译单课
node tools/check-all.mjs loc-1305 loc-1306        # 自动验收（点遍按钮/下拉/滑杆）
node tools/check-content.mjs                     # 内容自检（答案索引 / 解析矛盾 / 答案位置）
node tools/site-check.mjs                        # 站点体检（服务 / 封面 / 课件体）
node tools/scene-lint.mjs                       # 场景体检（揭示接线 / 参数接线 / 投影方式）
node tools/publish-to-site.mjs                   # 发布进乐启享站点（装课件+封面+目录置顶）
node tools/make-index.mjs                        # 重建 dist/index.html 画廊
node tools/shot.mjs loc-1306 "variant=same,p=0.25"  # 按参数截图
```

看效果：
- **三种新交互模型**（不是换皮的滑杆）：**折纸**（L8-17 把写着 C 的纸片沿河岸翻过去，PC 变成 PC′）、**搬角**（L8-13 两个角从底边飞到顶点 A，拼成平角）、**外切圆**（L8-14 每个顶点对应一段圆弧，n 段弧填满一整圈 ⇒ 外角和 360°）

⚠️ **站点服务会被系统回收**：服务一死，页面上的封面图就全变裂图（页面上半部分还在、图裂开，就是这个原因）。已经装上看门狗：

```powershell
wscript student-class\server\start-hidden.vbs   # 隐藏启动看门狗（服务挂了 5 秒内自动重起）
node tools/site-check.mjs                      # 体检：服务/封面/课件体是不是都好
```

想开机自启：管理员 PowerShell 跑 `tools\keep-site.ps1`（注册计划任务，需要提权；普通权限会报 Access denied）。
手动拉起也可以双击 `student-class\server\start-site.bat`。页面裂图时先按 Ctrl+F5 刷新。
- **待办（仍在八年级范围内）**：① 把 6 门薄课补到样板课密度（L8-06 角平分线 / L8-07 垂直平分线 / L8-08 梯子滑动 / L8-09 勾股逆定理 / L8-10 中位线 / L8-11 特殊平行四边形）；② 加「填空 / 数值解答题」题型；③ 教师侧讲评模式。
- 乐启享站点：http://localhost:4173 （本地课置顶，共 541 门）
- 课件画廊：双击 `几何课件\dist\index.html`（17 课，自包含单文件）
- 单课：双击 `几何课件\dist\loc-1306.html` 等，离线可开

镜像已下完（6329/6329，2864.7MB）；`craft-anything` 的 Rust 可执行文件仍未编译（内存不够），但静态读码的**结果**已入库在
`student-class\recon\craft-js-app-map-*.json`，直接读 JSON 就行。
