/* ============================================================
   三角形的高与底高配对 —— 场景模块
   ------------------------------------------------------------
   教学目标：
     · 以一条边为底，从对顶点作垂线，垂足就是「这条底上的高」，高只有一条
     · 底和高是配套的：换了底，高也跟着换
     · 任意一对边都能互为底和高
     · 钝角三角形有两条高落在形外（垂足在边的延长线上）

   几何约定：△ABC，边 a=BC b=CA c=AB，角 A/B/C
   ============================================================ */
(function () {
  'use strict';

  const DEG = Math.PI / 180;
  const sin = (d) => Math.sin(d * DEG);
  const cos = (d) => Math.cos(d * DEG);
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  window.COURSE_SCENE = {
    create(ctx) {
      const T = ctx.THREE;
      const canvas = ctx.canvas;

      /* ---------------- 渲染器 / 相机 ---------------- */
      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setClearColor(0xf8f6f1, 1);
      const scene = new T.Scene();
      scene.background = new T.Color(0xf8f6f1);
      const camera = new T.OrthographicCamera(-13, 13, 13, -13, 0.1, 200);
      scene.add(new T.AmbientLight(0xffffff, 1.6));
      const d1 = new T.DirectionalLight(0xffffff, 1.0); d1.position.set(6, 10, 22); scene.add(d1);

      const root = new T.Group(); scene.add(root);
      const grid = new T.GridHelper(40, 40, 0xdde5ec, 0xeff1f4);
      grid.rotation.x = Math.PI / 2; grid.position.z = -1.4; root.add(grid);

      /* ---------------- 工具 ---------------- */
      function label(text, color, scale) {
        const pad = 12, fs = 46;
        const c = document.createElement('canvas');
        const g = c.getContext('2d');
        g.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
        const w = Math.ceil(g.measureText(text).width) + pad * 2;
        c.width = w; c.height = fs + pad * 2;
        const g2 = c.getContext('2d');
        g2.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
        g2.fillStyle = 'rgba(255,252,247,.93)';
        g2.strokeStyle = 'rgba(120,140,160,.35)'; g2.lineWidth = 3;
        const r = 14;
        g2.beginPath();
        g2.moveTo(r, 0); g2.arcTo(c.width, 0, c.width, c.height, r);
        g2.arcTo(c.width, c.height, 0, c.height, r); g2.arcTo(0, c.height, 0, 0, r);
        g2.arcTo(0, 0, c.width, 0, r); g2.closePath(); g2.fill(); g2.stroke();
        g2.fillStyle = color; g2.textBaseline = 'middle'; g2.textAlign = 'center';
        g2.fillText(text, c.width / 2, c.height / 2 + 2);
        const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
        const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
        const _r = canvas.parentElement.getBoundingClientRect();
      const _h = (30 * (scale || 1)) / Math.max(1, _r.height) * (camera.top - camera.bottom);
      spr.scale.set((c.width / c.height) * _h, _h, 1);
        spr.renderOrder = 10;
        return spr;
      }
      function edgeRibbon(p, q, width, color, dash) {
        const len = dist(p, q);
        const m = new T.Mesh(new T.PlaneGeometry(len, width),
          new T.MeshBasicMaterial({ color, depthTest: false, transparent: !!dash, opacity: dash ? .55 : 1 }));
        m.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, .04);
        m.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
        m.renderOrder = 5;
        return m;
      }
      function triMesh(pts, fill, stroke, opacity) {
        const g = new T.Group();
        const shape = new T.Shape();
        shape.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y);
        shape.closePath();
        g.add(new T.Mesh(new T.ShapeGeometry(shape),
          new T.MeshBasicMaterial({ color: fill, transparent: true, opacity: opacity == null ? .22 : opacity, depthWrite: false })));
        for (let i = 0; i < pts.length; i++) g.add(edgeRibbon(pts[i], pts[(i + 1) % pts.length], .085, stroke));
        return g;
      }
      function dots(pts, color, r) {
        const g = new T.Group();
        pts.forEach(p => {
          const d = new T.Mesh(new T.CircleGeometry(r || .34, 24), new T.MeshBasicMaterial({ color, depthTest: false }));
          d.position.set(p.x, p.y, .06); d.renderOrder = 6; g.add(d);
        });
        return g;
      }
      // 垂直标记：垂足处画一个小方框
      function rightAngleMark(foot, dir1, dir2, color, size) {
        const s = size || .45;
        const a = { x: foot.x + dir1.x * s, y: foot.y + dir1.y * s };
        const b = { x: foot.x + dir1.x * s + dir2.x * s, y: foot.y + dir1.y * s + dir2.y * s };
        const c = { x: foot.x + dir2.x * s, y: foot.y + dir2.y * s };
        const g = new T.Group();
        [a, b, c].forEach((p, i) => {
          if (i === 2) return;
          g.add(edgeRibbon(i === 0 ? a : b, i === 0 ? b : c, .07, color));
        });
        return g;
      }

      /* ---------------- 状态 ---------------- */
      const st = { angA: 60, angB: 70, sideC: 7, base: 'a', reveal: 0, measure: false, tri: null, measureLabels: [] };
      const P = (x, y) => ({ x, y });

      /* ---------------- 计算 ---------------- */
      function compute() {
        const t = TRI.compute({ angA: st.angA, angB: st.angB, sideC: st.sideC });
        t.baseLen = { a: t.a, b: t.b, c: t.c };
        return t;
      }

      /* ---------------- 建模 ---------------- */
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, GREY = 0x9fb0c0, RED = 0xc6372d;
      let groups = {};

      function build() {
        // 清场
        root.children.slice().forEach(c => {
          root.remove(c);
          c.traverse && c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
        });
        root.add(grid);

        const t = compute();
        st.tri = t;
        groups = {};

        /* --- 三角形 --- */
        const g = new T.Group();
        g.add(triMesh([t.A, t.B, t.C], BLUE, BLUE, .2));
        g.add(dots([t.A, t.B, t.C], BLUE, .36));
        [['A', t.A], ['B', t.B], ['C', t.C]].forEach(([n, p]) => {
          const ctr = new T.Vector3((t.A.x + t.B.x + t.C.x) / 3, (t.A.y + t.B.y + t.C.y) / 3, 0);
          const dir = new T.Vector3(p.x - ctr.x, p.y - ctr.y, 0).normalize();
          const s = label(n, '#2b3a52', .92);
          s.position.set(p.x + dir.x * 1.45, p.y + dir.y * 1.45, .3);
          g.add(s);
        });
        root.add(g);
        groups.tri = g;

        /* --- 三条高 --- */
        groups.alts = {};
        ['a', 'b', 'c'].forEach(key => {
          const A = t.alt[key];
          const grp = new T.Group();
          // 高线（从顶点到垂足）
          grp.add(edgeRibbon(A.p, A.f, .07, A.on ? GREY : RED, !A.on));
          // 底边（或其延长线）
          const base = key === 'a' ? [t.B, t.C] : key === 'b' ? [t.C, t.A] : [t.A, t.B];
          grp.add(edgeRibbon(base[0], base[1], .06, GREY, true));
          // 垂足
          grp.add(dots([A.f], A.on ? GREEN : RED, .26));
          // 垂直标记
          const along = { x: A.r.x - A.q.x, y: A.r.y - A.q.y };
          const L = Math.hypot(along.x, along.y) || 1;
          const u = { x: along.x / L, y: along.y / L };
          const vp = { x: A.p.x - A.f.x, y: A.p.y - A.f.y };
          const Lv = Math.hypot(vp.x, vp.y) || 1;
          const v = { x: vp.x / Lv, y: vp.y / Lv };
          grp.add(rightAngleMark(A.f, u, v, A.on ? GREEN : RED, .42));
          root.add(grp);
          groups.alts[key] = grp;
        });

        /* --- 当前选中的底与高，加粗强调 --- */
        const cur = t.alt[st.base];
        groups.hi = new T.Group();
        groups.hi.add(edgeRibbon(cur.p, cur.f, .1, GREEN));
        const basePts = st.base === 'a' ? [t.B, t.C] : st.base === 'b' ? [t.C, t.A] : [t.A, t.B];
        groups.hi.add(edgeRibbon(basePts[0], basePts[1], .1, GREEN));
        root.add(groups.hi);

        // 底边延长线：凡垂足落在形外的那条高，都要把它所在的边的延长线画出来，
        // 否则学生看不出「垂足为什么在外面」。
        groups.ext = new T.Group();
        ['a', 'b', 'c'].forEach(key => {
          const A = t.alt[key];
          if (A.on) return;
          const q = A.q, r = A.r;
          const ux = r.x - q.x, uy = r.y - q.y;
          const L = Math.hypot(ux, uy) || 1;
          const ext = A.f.t < 0
            ? [q, { x: q.x - ux / L * 4.5, y: q.y - uy / L * 4.5 }]
            : [r, { x: r.x + ux / L * 4.5, y: r.y + uy / L * 4.5 }];
          groups.ext.add(edgeRibbon(ext[0], ext[1], .07, COPPER, true));
          const lbl = label('延长线', '#8a6238', .62);
          lbl.position.set((ext[0].x + ext[1].x) / 2, (ext[0].y + ext[1].y) / 2, .3);
          groups.ext.add(lbl);
        });
        if (groups.ext.children.length) root.add(groups.ext);

        updateReadouts();
        updateHint();
        applyReveal();
        buildFigure();
        fit();
      }

      /* ---------------- 取景 ---------------- */
      function fit() {
        const t = st.tri; if (!t) return;
        const pts = [t.A, t.B, t.C];
        Object.keys(t.alt).forEach(k => {
          const A = t.alt[k];
          pts.push(A.f);
          if (A.on) return;
          const ux = A.r.x - A.q.x, uy = A.r.y - A.q.y;
          const L = Math.hypot(ux, uy) || 1;
          const e = A.f.t < 0
            ? { x: A.q.x - ux / L * 4.5, y: A.q.y - uy / L * 4.5 }
            : { x: A.r.x + ux / L * 4.5, y: A.r.y + uy / L * 4.5 };
          pts.push(e);
        });
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        const b = { minX: Math.min(...xs) - 1.6, maxX: Math.max(...xs) + 1.6, minY: Math.min(...ys) - 1.6, maxY: Math.max(...ys) + 1.6 };
        const r = canvas.parentElement.getBoundingClientRect();
        const aspect = Math.max(0.2, r.width / Math.max(1, r.height));
        const need = Math.max(b.maxY - b.minY, (b.maxX - b.minX) / aspect) * 1.24;
        camera.top = need / 2; camera.bottom = -need / 2;
        camera.left = -need * aspect / 2; camera.right = need * aspect / 2;
        const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
        camera.position.set(cx, cy, 60); camera.lookAt(cx, cy, 0);
        camera.updateProjectionMatrix();
      }
      function resize() {
        const r = canvas.parentElement.getBoundingClientRect();
        renderer.setSize(r.width, r.height, false);
        fit();
      }
      window.addEventListener('resize', resize);
      setTimeout(resize, 30);
      function render() { renderer.render(scene, camera); requestAnimationFrame(render); }

      /* ---------------- 读数 / 提示 ---------------- */
      function updateReadouts() {
        const t = st.tri; if (!t) return;
        const cur = t.alt[st.base];
        ctx.setReadout(1, '底 ' + cur.name + ' 的长', t.baseLen[st.base].toFixed(2) + ' cm');
        ctx.setReadout(2, '对应的高', cur.len.toFixed(2) + ' cm');
      }
      function updateHint() {
        const t = st.tri; if (!t) return;
        const cur = t.alt[st.base];
        const others = ['a', 'b', 'c'].filter(k => k !== st.base);
        const outside = others.filter(k => !t.alt[k].on);
        let msg = '底是 ' + cur.name + '，对应的高从 ' + vertexOf(st.base) + ' 出发；'
          + (cur.on ? '垂足落在边上。' : '垂足落在边的延长线上。');
        if (outside.length) msg += ' 这个三角形是钝角三角形，另外' + outside.length + '条高落在形外。';
        ctx.setHint(msg);
      }
      function vertexOf(key) { return key === 'a' ? 'A' : key === 'b' ? 'B' : 'C'; }

      /* ---------------- 等距教具图 ---------------- */
      function buildFigure() {
        const t = st.tri; if (!t) return;
        const plates = [TRI.M.plate([[t.A.x, t.A.y], [t.B.x, t.B.y], [t.C.x, t.C.y]], 'blue')];
        const marks = [];
        ['a', 'b', 'c'].forEach(k => {
          if (k === st.base) return;
          const A = t.alt[k];
          marks.push(TRI.M.line(A.p, A.f, 'lo', { width: 1.3, dash: true }));
        });
        marks.push.apply(marks, TRI.altMarks(t, st.base, 'green'));
        marks.push.apply(marks, TRI.baseMarks(t, st.base, 'copper'));
        ctx.setFigure(ISO.flat({
          width: 300, height: 208, plates, marks, labels: TRI.vlabels(t),
          caption: '底 = ' + t.alt[st.base].name + '，高从 ' + vertexOf(st.base) + ' 出发'
        }));
      }

      /* ---------------- 揭示 ---------------- */
      function applyReveal() {
        if (!groups.alts) return;
        const r = st.reveal;
        // 0: 只有三角形；1: 三条高都画出来（淡）；2: 当前底与高加粗；3: 延长线与标注
        Object.keys(groups.alts).forEach(k => { groups.alts[k].visible = r >= 1; });
        if (groups.hi) groups.hi.visible = r >= 2;
        if (groups.ext) groups.ext.visible = r >= 3;
        applyMeasure();   // 总是调用：它会先清掉旧标注，再按当前揭示步数决定要不要画
      }
      function applyMeasure() {
        st.measureLabels.forEach(l => l.parent && l.parent.remove(l));
        st.measureLabels = [];
        if (st.reveal < 3) return;
        const t = st.tri; if (!t) return;
        const add = (txt, p, color) => {
          const s = label(txt, color, .74);
          s.position.set(p.x, p.y, .25);
          root.add(s); st.measureLabels.push(s);
        };
        const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
        add(t.c.toFixed(2) + ' cm', mid(t.A, t.B), '#2b3a52');
        add(t.b.toFixed(2) + ' cm', mid(t.A, t.C), '#2b3a52');
        add(t.a.toFixed(2) + ' cm', mid(t.B, t.C), '#2b3a52');
        const cur = t.alt[st.base];
        add(cur.len.toFixed(2) + ' cm', mid(cur.p, cur.f), '#2f6b41');
        add('H', cur.f, '#2f6b41');
      }

      /* ---------------- 对外 ---------------- */
      // 舞台下的预设：换一个底，高随之改变
      function initPresets() {
        ctx.setPreset([
          { label: '底 = BC（高从 A）', base: 'a' },
          { label: '底 = CA（高从 B）', base: 'b' },
          { label: '底 = AB（高从 C）', base: 'c' }
        ]);
      }

      const api = {
        start() { resize(); initPresets(); build(); render(); },
        // 三角形两角之和必须小于 180：改一个角就压另一个，返回改好的值让外壳同步滑杆
        adjustParams(vals, changedId) {
          const a = parseFloat(vals.angA), b = parseFloat(vals.angB);
          const LIMIT = 160;   // 留 20° 给角 C，不然三角形会退化成一条线
          if (a + b <= LIMIT) return null;
          // 被拖动的那个角保留用户给的值，另一个角自动让位
          if (changedId === 'angA') return Object.assign({}, vals, { angB: Math.max(20, LIMIT - a) });
          return Object.assign({}, vals, { angA: Math.max(20, LIMIT - b) });
        },
        onParam(id, v, all) {
          // all 是外壳校正过的完整参数，两个角都要取
          if (all) {
            st.angA = parseFloat(all.angA);
            st.angB = parseFloat(all.angB);
            st.sideC = parseFloat(all.sideC);
          } else {
            if (id === 'angA' || id === 'angB') st[id] = parseFloat(v);
            else if (id === 'sideC') st.sideC = parseFloat(v);
          }
          build();
        },
        setReveal(i) { st.reveal = i; applyReveal(); },
        getProof() {
          const t = st.tri; if (!t) return [];
          const cur = t.alt[st.base];
          const others = ['a', 'b', 'c'].filter(k => k !== st.base);
          const outside = others.filter(k => !t.alt[k].on);
          return [
            {
              title: '以 ' + cur.name + ' 为底',
              text: '底确定了，高才有意义：过对顶点 ' + vertexOf(st.base) + ' 作 ' + cur.name + ' 所在直线的垂线，'
                + '垂足 H 就是这条底上的高。',
              eq: '底 ' + cur.name + ' ↔ 高 ' + vertexOf(st.base) + 'H'
            },
            {
              title: '高只有一条',
              text: '过一点作一条直线的垂线只有一条，所以' + cur.name + ' 作底时，这条高是唯一的。',
              eq: 'AH ⟂ ' + cur.name
            },
            {
              title: outside.length ? '换个底，高就换一条' : '任意一对边都能互为底和高',
              text: outside.length
                ? '这个三角形是钝角三角形，有' + outside.length + '条高落在形外——'
                  + '垂足要落在边的延长线上，别只画到边上。'
                : 'BC、CA、AB 任意一条都能作底，对应的高分别是 A、B、C 到对边的垂线段。',
              eq: outside.length ? '钝角三角形：两条高落在形外' : '三条边 ↔ 三条高，一一配套'
            }
          ];
        },
        togglePlay() { /* 本课没有连续演示 */ },
        toggleMeasure() {
          st.measure = !st.measure;
          applyMeasure();
          ctx.toast(st.measure ? '已显示长度标注' : '已关闭长度标注');
        },
        reset() { st.base = 'a'; st.reveal = 0; build(); },
        fit,
        zoom(k) {
          const cur = camera.top - camera.bottom;
          const nh = cur * k;
          const aspect = camera.right - camera.left;
          camera.top = nh / 2; camera.bottom = -nh / 2;
          camera.left = -nh * aspect / 2; camera.right = nh * aspect / 2;
          camera.updateProjectionMatrix();
        },
        applyPreset(p) {
          if (!p || !p.base) return;
          st.base = p.base;
          build();
        }
      };
      window.__scene = api;
      api.debugState = () => ({ base: st.base, reveal: st.reveal, angA: st.angA, angB: st.angB });
      return api;
    }
  };
})();
