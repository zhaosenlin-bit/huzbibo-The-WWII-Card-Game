/* ============================================================
   八年级几何课件 · 外壳运行时 v2
   每课只需提供 window.COURSE(内容声明) 和 window.COURSE_SCENE(场景)。
   ============================================================ */
(function () {
  'use strict';

  const COURSE = window.COURSE || {};
  // 注意：shell.js 先于 scene.js 执行，这里不能提前抓 window.COURSE_SCENE，
  // 否则拿到的是 undefined。initScene 里再取。
  function getSceneDef() { return window.COURSE_SCENE; }
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const ICONS = {
    pointer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3l14 8-6 1.5L10 19z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
    eraser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 20h11"/><path d="M4 16l7-7 5 5-6 6H6z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14"/></svg>',
    fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg>',
    params: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5c3-1 6-1 8 1v13c-2-2-5-2-8-1z"/><path d="M20 5c-3-1-6-1-8 1v13c2-2 5-2 8-1z"/></svg>',
    proof: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h10M4 18h7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h12M13 7l5 5-5 5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 5l11 7-11 7z"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v6h7V4M8 20v-6h8v6"/></svg>',
    exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 5H5v14h9M19 12H9M16 9l3 3-3 3"/></svg>'
  };
  const icon = (k) => ICONS[k] || '';

  /* ---------------- 顶栏 ---------------- */
  function buildTop() {
    const bar = el('header', 'row');
    bar.id = 'topbar';
    bar.innerHTML =
      '<div class="brand">' + (COURSE.title || '几何课件') + '</div>' +
      '<div class="sub">' + (COURSE.code ? COURSE.code + ' · ' : '') + (COURSE.domain || '') +
      (COURSE.chapter ? ' / ' + COURSE.chapter : '') + '</div>' +
      '<div class="spacer"></div>' +
      '<span class="tag' + (COURSE.version ? '' : ' hidden') + '" id="verTag">' + (COURSE.version || '') + '</span>' +
      '<span class="tag copper" id="chapterTag">' + (COURSE.chapter || '') + '</span>' +
      '<button id="helpBtn" title="使用说明">' + icon('tools') + '</button>';
    $('#app').prepend(bar);
    $('#helpBtn').onclick = () => toggleModal('#helpModal', true);
  }

  /* ---------------- 面板 ---------------- */
  const PANELS = [
    { key: 'params', label: '条件' },
    { key: 'proof', label: '推理' },
    { key: 'question', label: '题目' },
    { key: 'tools', label: '工具' }
  ];
  function buildPanels() {
    const home = el('aside');
    home.id = 'panelHome';
    const nav = el('nav'); nav.id = 'sideNav';
    PANELS.forEach((p, i) => {
      const b = el('button', i === 0 ? 'active' : '', p.label);
      b.dataset.side = p.key;
      b.onclick = () => showSide(p.key);
      nav.appendChild(b);
    });
    home.appendChild(nav);

    const mk = (key, title, bodyHTML) => {
      const s = el('section', 'sidePanel' + (key === 'params' ? ' on' : ''));
      s.id = key + 'Panel';
      s.innerHTML = '<div class="sideHead"><h3>' + title + '</h3>' +
        '<button class="panelClose" data-close-panel aria-label="收起">×</button></div>' + bodyHTML;
      return s;
    };
    home.appendChild(mk('params', '条件与操作',
      '<div id="paramsBody"></div>' +
      '<div class="readgrid"><div class="readout"><label id="r1Name">读数</label><b id="r1">—</b></div>' +
      '<div class="readout copper"><label id="r2Name">读数</label><b id="r2">—</b></div></div>' +
      '<div class="note" id="constraintNote"></div>' +
      '<div class="actions"><button data-action="reset">恢复本题</button><button data-action="proofPanel" class="copper">说明理由</button></div>'));
    home.appendChild(mk('proof', '从条件到理由',
      '<p id="proofIntro"></p><div id="proofLines"></div>' +
      '<div id="proofDiagram"></div>' +
      '<div class="actions"><button data-action="prev">上一步</button><button data-action="next" class="primary">展开一步</button>' +
      '<button data-action="hideProof" class="wide">收起理由与结论</button></div>'));
    home.appendChild(mk('question', '题目', '<div id="questionText"></div><div id="taskGrid" class="taskGrid"></div></div>'));
    home.appendChild(mk('tools', '工具',
      '<div class="note">左栏可切换<strong>选择 / 红笔 / 橡皮</strong>。红笔笔迹只做标注，不影响模型。' +
      '「保存快照」后可用「快照叠影」与当前画面对比。</div>' +
      '<div class="actions"><button data-action="save" class="copper">保存快照</button>' +
      '<button data-action="compareOff" class="wide" hidden>关闭快照叠影</button></div>' +
      '<div class="actions"><button data-action="exportPNG" class="wide">导出当前画面 PNG</button></div>'));
    $('#main').appendChild(home);
    $$('[data-close-panel]').forEach(b => b.onclick = () => { home.classList.add('closed'); $('#main').classList.remove('panelOpen'); });
    $('#main').classList.add('panelOpen');   // 面板默认是展开的
  }
  function showSide(key) {
    PANELS.forEach(p => {
      $('#' + p.key + 'Panel').classList.toggle('on', p.key === key);
      const nb = $('[data-side="' + p.key + '"]'); if (nb) nb.classList.toggle('active', p.key === key);
    });
    $('#panelHome').classList.remove('closed');
    $('#main').classList.add('panelOpen');
  }

  /* ---------------- 轨道 ---------------- */
  function buildRails() {
    const left = el('div', 'rail'); left.id = 'leftRail';
    const L = [
      ['select', '操作', 'pointer', ''],
      ['pen', '红笔', 'pen', ''],
      ['eraser', '橡皮', 'eraser', 'optional'],
      ['divider', '', '', ''],
      ['zoomIn', '放大', 'plus', 'optional'],
      ['zoomOut', '缩小', 'minus', 'optional'],
      ['fit', '归位', 'fit', 'optional'],
      ['tools', '工具', 'tools', ''],
      ['divider', '', '', ''],
      ['hideRails', '收起', 'collapse', 'push']
    ];
    L.forEach(([k, label, ic, cls]) => {
      if (k === 'divider') { left.appendChild(el('span', 'divider')); return; }
      const b = el('button', cls, icon(ic) + '<span>' + label + '</span>');
      if (k === 'select' || k === 'pen' || k === 'eraser') b.dataset.tool = k; else b.dataset.action = k;
      left.appendChild(b);
    });
    const right = el('div', 'rail right'); right.id = 'rightRail';
    const R = [
      ['params', '条件', 'params', ''], ['proof', '推理', 'proof', ''],
      ['question', '题目', 'book', ''], ['tools', '工具', 'tools', ''],
      ['divider', '', '', ''],
      ['next', '下一步', 'next', 'optional'], ['play', '演示', 'play', 'optional'],
      ['native', '全屏', 'full', 'optional'], ['save', '快照', 'save', 'optional'],
      ['exit', '退出', 'exit', 'push']
    ];
    R.forEach(([k, label, ic, cls]) => {
      if (k === 'divider') { right.appendChild(el('span', 'divider')); return; }
      const b = el('button', cls, icon(ic) + '<span>' + (k === 'play' ? '<span id="railPlayText">演示</span>' : label) + '</span>');
      if (['params', 'proof', 'question', 'tools'].includes(k)) b.dataset.panel = k; else b.dataset.action = k;
      right.appendChild(b);
    });
    $('#main').prepend(left); $('#main').appendChild(right);
  }

  /* ---------------- 舞台 ---------------- */
  function buildStage() {
    const col = el('div'); col.id = 'stageCol';
    const stage = el('section'); stage.id = 'stage';
    stage.innerHTML =
      '<div id="canvasWrap"><canvas id="scene"></canvas></div>' +
      '<canvas id="inkLayer"></canvas>' +
      '<div class="scenePill" id="scenePill">正视 · 等比例</div>' +
      '<div class="sceneMode" id="sceneMode"></div>' +
      '<div class="sceneHint" id="sceneHint"></div>' +
      '<div class="sceneStats"><div class="readout"><label id="r1NameStat"></label><b id="r1Stat">—</b></div>' +
      '<div class="readout copper"><label id="r2NameStat"></label><b id="r2Stat">—</b></div></div>' +
      '<div id="canvasError" hidden></div>';
    const bar = el('div'); bar.id = 'stageBar';
    bar.innerHTML =
      '<div class="row"><button id="revealBtn" data-action="reveal" class="primary">揭示</button>' +
      '<button id="measureBtn" data-action="measure">观测读数</button>' +
      '<button data-action="fit">恢复视角</button></div>' +
      '<div class="row"><button id="playBtn" data-action="play">连续演示</button>' +
      '<button data-action="save">保存快照</button></div>';
    const preset = el('div'); preset.id = 'presetbar';
    col.appendChild(stage); col.appendChild(bar); col.appendChild(preset);
    $('#main').appendChild(col);

    const strip = el('div'); strip.id = 'strip';
    strip.innerHTML = '<div><b id="stripTitle"></b><p id="stripNote"></p></div>' +
      '<div class="formula" id="stripEq"></div>';
    $('#app').appendChild(strip);
    // 提示条与帮助弹窗：CSS 和代码都引用了它们，必须真的在 DOM 里
    const toastEl = el('div'); toastEl.id = 'toast';
    $('#app').appendChild(toastEl);
    const help = el('div', 'modal'); help.id = 'helpModal';
    help.innerHTML = '<div class="box">' +
      '<div class="sideHead"><h3>怎么用</h3><button class="closeX panelClose">×</button></div>' +
      '<p class="note">左边是<b>操作</b>、<b>红笔</b>、<b>橡皮</b>和缩放；右边切<b>条件 / 推理 / 题目 / 工具</b>四个面板。</p>' +
      '<p class="note"><b>空格</b> 揭示下一步，<b>← →</b> 前后翻推理，<b>Esc</b> 退出红笔。</p>' +
      '<p class="note">红笔只做批注，不影响几何模型；「保存快照」后可以和当前画面叠影对比。</p>' +
      '</div>';
    $('#app').appendChild(help);
  }

  /* ---------------- 参数面板 ---------------- */
  function buildParams() {
    const body = $('#paramsBody');
    body.innerHTML = '';
    // 等距教具图：场景每次重算都会往里塞一张新的 SVG
    const figBox = el('div');
    figBox.id = 'figureBox';
    figBox.style.cssText = 'border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:12px;background:#fbf8f2';
    body.appendChild(figBox);
    (COURSE.params || []).forEach(p => {
      const wrap = el('div', '');
      wrap.id = 'wrap_' + p.id;
      wrap.style.marginBottom = '12px';
      const row = el('div', 'between tiny');
      row.innerHTML = '<span>' + p.label + '</span><span class="mono muted" id="pv_' + p.id + '"></span>';
      wrap.appendChild(row);
      let input;
      if (p.type === 'select') {
        input = el('select');
        (p.options || []).forEach(o => {
          const op = el('option', '', o.label || o);
          op.value = o.value != null ? o.value : o;
          if (String(op.value) === String(p.default)) op.selected = true;
          input.appendChild(op);
        });
      } else if (p.type === 'range') {
        input = el('input'); input.type = 'range';
        input.min = p.min; input.max = p.max; input.step = p.step; input.value = p.default;
      } else {
        input = el('input'); input.type = 'number';
        input.min = p.min; input.max = p.max; input.step = p.step; input.value = p.default;
      }
      input.id = 'p_' + p.id;
      wrap.appendChild(input);
      body.appendChild(wrap);
      showParamValue(p.id);
      input.addEventListener('input', () => { showParamValue(p.id); onParamChange(p.id, input.value); });
    });
    $('#constraintNote').innerHTML = COURSE.note || '';
    if (COURSE.strip) {
      $('#stripTitle').textContent = COURSE.strip.title || '';
      $('#stripNote').textContent = COURSE.strip.note || '';
      $('#stripEq').textContent = COURSE.strip.eq || '';
    }
    applyShowIf();
  }
  const state = { params: {} };
  function showParamValue(id) {
    const p = (COURSE.params || []).find(x => x.id === id);
    const n = $('#pv_' + id), input = $('#p_' + id);
    if (!p || !n || !input) return;
    const v = input.value;
    n.textContent = (p.type === 'select')
      ? ((p.options || []).find(o => String(o.value != null ? o.value : o) === String(v)) || {}).label || v
      : (p.unit ? v + ' ' + p.unit : v);
  }
  function applyParamValues(vals) {
    (COURSE.params || []).forEach(p => {
      if (vals[p.id] == null) return;
      const input = $('#p_' + p.id);
      if (input) { input.value = vals[p.id]; showParamValue(p.id); }
    });
  }
  function paramValues() {
    (COURSE.params || []).forEach(p => {
      const n = $('#p_' + p.id);
      if (n) state.params[p.id] = n.value;
    });
    return state.params;
  }
  function onParamChange(id, v) {
    // 场景可以要求把参数改回合法的范围（比如三角形两角之和不能超 180）。
    // 改完要把校正后的完整参数喂给场景——只喂被拖动的那个，场景手里的另一个还是旧值，
    // 算出来的三角形会退化（除零 → 相机 NaN → 画布全白）。
    let vals = paramValues();
    if (scene && scene.adjustParams) {
      const adj = scene.adjustParams(vals, id);
      if (adj) { applyParamValues(adj); vals = adj; }
    }
    if (scene && scene.onParam) scene.onParam(id, v, vals);
    applyShowIf();
    revealIndex = 0;   // 条件变了，已揭示的推理链就不再成立
    renderProof();
  }

  /** 参数的显示条件：showIf = { axis: ["yk","slant"] } —— 只有 axis 取这些值时才显示这一行 */
  function applyShowIf() {
    (COURSE.params || []).forEach(p => {
      const wrap = document.getElementById('wrap_' + p.id);
      if (!wrap) return;
      if (!p.showIf) { wrap.style.display = ''; return; }
      let ok = true;
      for (const [k, vs] of Object.entries(p.showIf)) {
        const inp = document.getElementById('p_' + k);
        const v = inp ? String(inp.value) : '';
        const arr = (Array.isArray(vs) ? vs : [vs]).map(String);
        if (!arr.includes(v)) { ok = false; break; }
      }
      wrap.style.display = ok ? '' : 'none';
    });
  }

  /* ---------------- 推理链 ---------------- */
  let revealIndex = 0;
  function proofSteps() {
    if (scene && scene.getProof) { const p = scene.getProof(); if (p && p.length) return p; }
    return COURSE.proof || [];
  }
  function renderProof() {
    const steps = proofSteps();
    const host = $('#proofLines'); if (!host) return;
    host.innerHTML = '';
    steps.forEach((s, i) => {
      const d = el('div', 'proofStep');
      d.innerHTML = '<div class="n">第 ' + (i + 1) + ' 步 / 共 ' + steps.length + ' 步</div>' +
        '<div class="t">' + (s.title || '') + '</div>' +
        '<div class="d">' + (s.text || '') + '</div>' +
        (s.eq ? '<div class="f">' + s.eq + '</div>' : '');
      host.appendChild(d);
    });
    $('#stepCount') && ($('#stepCount').textContent = '');
    $('#proofIntro').innerHTML = COURSE.proofIntro || '';
    applyReveal();
  }
  function applyReveal() {
    const steps = proofSteps();
    revealIndex = Math.max(0, Math.min(revealIndex, steps.length));
    $$('#proofLines .proofStep').forEach((n, i) => {
      n.style.opacity = i <= revealIndex ? '1' : '.32';
      n.style.filter = i <= revealIndex ? 'none' : 'grayscale(1)';
    });
    if (scene && scene.setReveal) scene.setReveal(revealIndex);
    const rb = $('#revealBtn');
    if (rb) rb.textContent = revealIndex >= steps.length ? '已揭示' : '揭示';
    const np = $('[data-action="next"]');
    if (np) np.disabled = revealIndex >= steps.length;
    const pp = $('[data-action="prev"]');
    if (pp) pp.disabled = revealIndex <= 0;
  }

  /* ---------------- 题目 ---------------- */
  /* ---------------- 填空 / 数值解答题 ----------------
    /** 把学生写的答案算成数值：允许 3/4、2√3、π、2^3 这类写法 */
    function evalNumber(raw) {
      let s = String(raw == null ? '' : raw).trim()
        // 排版符号：减号 U+2212 / U+2013、乘号 U+00D7、除号 U+00F7、平方 U+00B2
        .replace(/[−–—]/g, '-').replace(/[×✕]/g, '*').replace(/[÷]/g, '/')
        .replace(/[²]/g, '^2').replace(/[³]/g, '^3')
        .replace(/\s+/g, '').replace(/[，,]/g, '')
        .replace(/[（]/g, '(').replace(/[）]/g, ')')
        .replace(/π/g, 'PI').replace(/√/g, 'sqrt');
      // 只允许数字、运算符、括号，以及 PI / sqrt 这两个记号——不允许别的字母，
      // 所以不可能被当成任意代码执行
      if (!/^[0-9.+\-*/()^PIQRsqrt]+$/.test(s)) return null;
      try {
        s = s.replace(/([0-9.]*)sqrt\(([^)]+)\)/g, (m, a, b) => 'sqrt(' + b + ')' + (a ? '*' + a : ''));
        s = s.replace(/sqrt\((\d+(\.\d+)?)\)/g, 'SQRT($1)');
        s = s.replace(/\^/g, '**');
        if (!/^[0-9.+\-*/()PIRQRSqrt*]+$/.test(s)) return null;
        const v = Function('PI', 'R', 'SQRT', 'Math', '"use strict";return (' + s + ')')
          (Math.PI, 0, Math.sqrt, Math);
        return (typeof v === 'number' && isFinite(v)) ? v : null;
      } catch (e) { return null; }
    }

    /** 判填空题对错：数值（单值 / 区间 / 多值）或文本 */
    function checkAnswer(t, raw) {
      const norm = s => String(s).toLowerCase().replace(/\s+/g, '').replace(/[（]/g, '(').replace(/[）]/g, ')');
      if (t.acceptText) return [].concat(t.acceptText).map(norm).indexOf(norm(raw)) >= 0;
      const v = evalNumber(raw);
      if (v == null) return false;
      const tol = t.tol == null ? 0.005 : t.tol;
      const near = (x, y) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * tol);
      if (typeof t.accept === 'number') return near(v, t.accept);
      if (Array.isArray(t.acceptValues)) return t.acceptValues.some(x => near(v, x));
      if (Array.isArray(t.accept)) {
        if (t.accept.length === 2 && t.accept[0] <= t.accept[1]) {
          return v >= t.accept[0] - 1e-9 && v <= t.accept[1] + 1e-9;
        }
        return t.accept.some(x => near(v, x));
      }
      return false;
    }

    /** 渲染一道填空题 */
    function fillTask(box, t) {
      const row = el('div', 'taskInputRow');
      const inp = el('input', 'taskInput');
      inp.type = 'text';
      inp.placeholder = t.placeholder || '在这里填答案';
      inp.setAttribute('aria-label', t.prompt || '答案');
      const sub = el('button', 'taskSubmit', '提交');
      const fb = el('div', 'feedback');
      fb.style.display = 'none';
      const judge = () => {
        if (!String(inp.value || '').trim()) { toast('先填一个答案'); return; }
        const ok = checkAnswer(t, inp.value);
        inp.classList.toggle('correct', ok);
        inp.classList.toggle('wrong', !ok);
        fb.className = 'feedback' + (ok ? '' : ' bad');
        fb.innerHTML = (ok ? '答对了。' : '不对。') + (t.explain || '') +
          (ok ? '' : (t.accept != null || t.acceptValues != null || t.acceptText != null
            ? '<br>正确答案：' + answerText(t) : ''));
        fb.style.display = '';
        inp.disabled = true; sub.disabled = true;
      };
      sub.onclick = judge;
      inp.onkeydown = e => { if (e.key === 'Enter') judge(); };
      row.appendChild(inp);
      if (t.unit) row.appendChild(el('span', 'taskUnit', t.unit));
      row.appendChild(sub);
      box.appendChild(row);
      if (t.hint) box.appendChild(el('div', 'tiny muted', t.hint));
      box.appendChild(fb);
      return box;
    }

    /** 标准答案的文字形式（判错时给学生看） */
    function answerText(t) {
      if (t.acceptText) return [].concat(t.acceptText).join(' / ');
      const vals = [];
      if (typeof t.accept === 'number') vals.push(t.accept);
      if (Array.isArray(t.acceptValues)) vals.push.apply(vals, t.acceptValues);
      if (Array.isArray(t.accept) && t.accept.length !== 2) vals.push.apply(vals, t.accept);
      if (Array.isArray(t.accept) && t.accept.length === 2 && t.accept[0] < t.accept[1]) {
        return t.accept[0] + ' ~ ' + t.accept[1] + (t.unit || '');
      }
      return vals.map(v => (Number.isInteger(v) ? v : v.toFixed(2))).join(' 或 ') + (t.unit || '');
    }
  function buildTasks() {
    const tasks = COURSE.tasks || [];
    $('#questionText').innerHTML = COURSE.taskIntro || '';
    const grid = $('#taskGrid'); grid.innerHTML = '';
    tasks.forEach((t, ti) => {
      const box = el('div', '');
      box.innerHTML = '<div class="tiny" style="margin-bottom:6px">' + (t.prompt || '') + '</div>';
      if (t.type === 'input') { grid.appendChild(fillTask(box, t)); return; }
      const opts = el('div', 'row');
      (t.options || []).forEach((o, oi) => {
        const b = el('button', 'taskOpt', o);
        b.onclick = () => {
          const ok = oi === t.answer;
          b.classList.add(ok ? 'correct' : 'wrong');
          if (!ok) {
            const fb = el('div', 'feedback bad', '不对。' + (t.explain || ''));
            box.appendChild(fb);
          } else {
            const fb = el('div', 'feedback', '答对了。' + (t.explain || ''));
            box.appendChild(fb);
          }
          $$('.taskOpt', opts).forEach(x => x.disabled = true);
        };
        opts.appendChild(b);
      });
      box.appendChild(opts);
      grid.appendChild(box);
    });
  }

  /* ---------------- 红笔 ---------------- */
  const ink = { strokes: [], redo: [], color: '#C6372D', width: 3.5, active: false, mode: 'select' };
  function initInk() {
    const c = $('#inkLayer'), ctx = c.getContext('2d');
    const fit = () => {
      const r = c.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = r.width * dpr; c.height = r.height * dpr;
      c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawInk();
    };
    let cur = null;
    c.addEventListener('pointerdown', e => {
      if (ink.mode === 'select') return;
      if (ink.mode === 'eraser') { ink.strokes.pop(); redrawInk(); return; }
      cur = { x: e.offsetX, y: e.offsetY, pts: [[e.offsetX, e.offsetY]] };
      ink.strokes.push(cur); ink.redo = [];
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', e => {
      if (!cur) return;
      cur.pts.push([e.offsetX, e.offsetY]); redrawInk();
    });
    c.addEventListener('pointerup', () => { cur = null; });
    function redrawInk() {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ink.strokes.forEach(s => {
        if (s.pts.length < 2) return;
        ctx.strokeStyle = ink.color; ctx.lineWidth = ink.width;
        ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1]);
        ctx.stroke();
      });
    }
    window.addEventListener('resize', fit);
    setTimeout(fit, 60);
    fit();
    ink.redraw = redrawInk;
  }
  function setTool(t) {
    ink.mode = t;
    $('#inkLayer').classList.toggle('hidden', t === 'select');
    $$('#leftRail [data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === t));
    if (t === 'pen' || t === 'eraser') {
      const bar = $('#inkbar');
      if (!bar) {
        const b = el('div'); b.id = 'inkbar';
        b.innerHTML = '<span class="inktitle">红笔</span>' +
          '<button data-tool="pen">画笔</button><button data-tool="eraser">橡皮</button>' +
          '<select id="inkWidth"><option value="2">细</option><option value="3.5" selected>中</option><option value="6">粗</option></select>' +
          '<button data-action="undo">撤销</button><button data-action="redo">重做</button>' +
          '<button data-action="clear">清空</button><button data-action="hideInk">显隐</button>' +
          '<button data-tool="select">退出</button>';
        $('#stage').appendChild(b);
        b.addEventListener('click', e => {
          const btn = e.target.closest('button'); if (!btn) return;
          if (btn.dataset.tool) setTool(btn.dataset.tool);
          else if (btn.dataset.action === 'undo') { ink.strokes.pop(); ink.redraw(); }
          else if (btn.dataset.action === 'redo') { const s = ink.redo.pop(); if (s) { ink.strokes.push(s); ink.redraw(); } }
          else if (btn.dataset.action === 'clear') { ink.strokes = []; ink.redraw(); }
          else if (btn.dataset.action === 'hideInk') { $('#inkLayer').style.display = $('#inkLayer').style.display === 'none' ? 'block' : 'none'; }
        });
        $('#inkWidth').onchange = e => { ink.width = parseFloat(e.target.value); };
      }
    }
  }

  /* ---------------- 快照 ---------------- */
  let snapshotURL = null;
  function takeSnapshot() {
    const c = $('#scene');
    try {
      snapshotURL = c.toDataURL('image/png');
      const img = new Image();
      img.src = snapshotURL; img.className = 'snapLayer';
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.45;z-index:1';
      const old = $('.snapLayer'); if (old) old.remove();
      $('#stage').appendChild(img);
      const b = $('[data-action="compareOff"]'); if (b) b.hidden = false;
      toast('已保存快照');
    } catch (e) { toast('截图失败：' + e.message); }
  }
  function offSnapshot() {
    const old = $('.snapLayer'); if (old) old.remove();
    const b = $('[data-action="compareOff"]'); if (b) b.hidden = true;
  }

  /* ---------------- 杂项 ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;      // 元素缺失也不能让页面崩
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function toggleModal(sel, on) {
    const m = $(sel); if (!m) return;
    m.classList.toggle('on', on);
  }
  function exportPNG() {
    const c = $('#scene');
    const a = document.createElement('a');
    a.download = (COURSE.id || 'geometry') + '.png';
    a.href = c.toDataURL('image/png'); a.click();
  }

  /* ---------------- 场景 ---------------- */
  let scene = null;
  function initScene() {
    const SCENE_DEF = getSceneDef();
    if (!SCENE_DEF || !SCENE_DEF.create) { $('#canvasError').hidden = false; $('#canvasError').textContent = '本课未提供场景模块。'; return; }
    const canvas = $('#scene');
    const ctx = {
      canvas,
      course: COURSE,
      THREE: window.THREE,
      setReadout: (slot, name, value) => {
        const n = $('#r' + slot + 'Name'), v = $('#r' + slot);
        if (n) n.textContent = name || '';
        if (v) v.textContent = value == null ? '—' : value;
        const ns = $('#r' + slot + 'NameStat'), vs = $('#r' + slot + 'Stat');
        if (ns) ns.textContent = name || '';
        if (vs) vs.textContent = value == null ? '—' : value;
      },
      // 提示语是课件作者写的内容，允许 <b> 强调；不是用户输入
      setHint: (t) => { $('#sceneHint').innerHTML = t || ''; },
      // 顶部说明：内容随参数变时（例如换了情形），场景可以重写
      setNote: (t) => { const n = $('#constraintNote'); if (n) n.innerHTML = t || ''; },
      setMode: (t) => { $('#sceneMode').textContent = t || ''; },
      setPill: (t) => { $('#scenePill').textContent = t || ''; },
      setPreset: (list) => {
        const bar = $('#presetbar'); bar.innerHTML = '';
        (list || []).forEach(p => {
          const b = el('button', '', p.label);
          b.onclick = () => { if (scene && scene.applyPreset) scene.applyPreset(p); };
          bar.appendChild(b);
        });
      },
      setFigure: (svg) => {
        const box = $('#figureBox');
        if (box) box.innerHTML = svg || '';
      },
      toast: toast
    };
    try {
      scene = SCENE_DEF.create(ctx);
      if (scene && scene.onParam === undefined && scene.onParams) {
        scene.onParam = (id, v, all) => scene.onParams(all);
      }
    } catch (e) {
      $('#canvasError').hidden = false;
      $('#canvasError').textContent = '场景初始化失败：' + e.message;
      console.error(e);
    }
  }

  /* ---------------- 动作分发 ---------------- */
  function handleAction(a) {
    switch (a) {
      case 'reveal': revealIndex = Math.min(revealIndex + 1, proofSteps().length); applyReveal(); break;
      case 'next': revealIndex = Math.min(revealIndex + 1, proofSteps().length); applyReveal(); break;
      case 'prev': revealIndex = Math.max(revealIndex - 1, 0); applyReveal(); break;
      case 'hideProof': revealIndex = 0; applyReveal(); break;
      case 'proofPanel': showSide('proof'); revealIndex = proofSteps().length; applyReveal(); break;
      case 'reset': {
        if (scene && scene.reset) scene.reset();
        // 参数控件也要回到 spec 里的默认值：只重置场景内部状态的话，
        // 画面回到初始、但滑杆还停在改过的位置，两边对不上。
        (COURSE.params || []).forEach(p => {
          const inp = document.getElementById('p_' + p.id);
          if (!inp) return;
          inp.value = p.default;
          showParamValue(p.id);
        });
        if (scene && scene.onParam) {
          (COURSE.params || []).forEach(p => scene.onParam(p.id, p.default, paramValues()));
        }
        revealIndex = 0; applyReveal(); toast('已恢复本题');
        break;
      }
      case 'fit': if (scene && scene.fit) scene.fit(); break;
      case 'zoomIn': if (scene && scene.zoom) scene.zoom(1.2); break;
      case 'zoomOut': if (scene && scene.zoom) scene.zoom(1 / 1.2); break;
      case 'play': if (scene && scene.togglePlay) scene.togglePlay(); break;
      case 'save': takeSnapshot(); break;
      case 'compareOff': offSnapshot(); break;
      case 'exportPNG': exportPNG(); break;
      case 'native': {
        const s = $('#stage');
        if (document.fullscreenElement) document.exitFullscreen();
        else if (s.requestFullscreen) s.requestFullscreen();
        break;
      }
      case 'exit': if (document.fullscreenElement) document.exitFullscreen(); break;
      case 'hideRails': {
        const m = $('#main');
        m.style.gridTemplateColumns = document.getElementById('leftRail').style.display === 'none' ? '0 1fr 0' : 'var(--rail) 1fr var(--rail)';
        $('#leftRail').style.display = $('#leftRail').style.display === 'none' ? '' : 'none';
        $('#rightRail').style.display = $('#rightRail').style.display === 'none' ? '' : 'none';
        break;
      }
      case 'measure': {
        if (scene && scene.toggleMeasure) scene.toggleMeasure();
        break;
      }
    }
  }

  /* ---------------- 启动 ---------------- */
  function injectProofDiagram() {
    const holder = document.getElementById('proofDiagramData');
    const host = $('#proofDiagram');
    if (!holder || !host) return;
    let svg = '';
    try { svg = JSON.parse(holder.textContent || '""'); } catch (e) { svg = ''; }
    if (!svg) return;
    host.innerHTML = svg;
    const s = host.querySelector('svg');
    if (s) { s.removeAttribute('width'); s.removeAttribute('height'); }
  }

  function boot() {
    // 浏览器标签页用整串（厂家那套：八年级数学｜M8-07 课题名 · v1.0）
    document.title = COURSE.fullTitle || ((COURSE.title || '几何课件') + ' · ' + (COURSE.subtitle || ''));
    buildTop(); buildRails(); buildStage(); buildPanels();
    // #main 的列顺序必须是 [左栏, 舞台, 右栏]，面板绝对定位叠在右栏左边
    const main = $('#main');
    [ $('#leftRail'), $('#stageCol'), $('#rightRail'), $('#panelHome') ].forEach(n => n && main.appendChild(n));
    window.addEventListener('error', e => {
      const box = $('#canvasError'); if (!box) return;
      box.hidden = false; box.textContent = '运行出错：' + (e.message || e);
      console.error(e);
    });
    buildParams(); buildTasks(); renderProof();
    initInk(); initScene();
    renderProof();   // 场景建好后重渲推理链（推理文案由场景按判据动态提供）
    injectProofDiagram();
    // 帮助弹窗是在 buildStage 里建的，这里再接线（那时它才存在）
    $$('#helpModal .closeX').forEach(b => b.onclick = () => toggleModal('#helpModal', false));
    const hm = $('#helpModal');
    if (hm) hm.addEventListener('click', e => { if (e.target === hm) toggleModal('#helpModal', false); });

    document.addEventListener('click', e => {
      const btn = e.target.closest('button'); if (!btn) return;
      if (btn.dataset.action) handleAction(btn.dataset.action);
      else if (btn.dataset.panel) showSide(btn.dataset.panel);
      else if (btn.dataset.tool && btn.closest('#leftRail')) setTool(btn.dataset.tool);
    });
    window.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea,select')) return;
      if (e.key === ' ') { e.preventDefault(); handleAction('reveal'); }
      if (e.key === 'ArrowRight') handleAction('next');
      if (e.key === 'ArrowLeft') handleAction('prev');
      if (e.key === 'Escape') { offSnapshot(); setTool('select'); }
    });
    if (scene && scene.start) scene.start();
    renderProof();   // 场景 start() 之后才有三角形，推理文案这时才拿得到
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.SHELL = { toast, handleAction, showSide };
})();
