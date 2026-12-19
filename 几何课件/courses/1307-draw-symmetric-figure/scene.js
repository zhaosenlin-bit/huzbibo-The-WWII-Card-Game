/* ============================================================
   画轴对称图形 —— 场景模块
   ------------------------------------------------------------
   人教八上 13.2：
     · 作轴对称图形（依据：对应点连线被对称轴垂直平分）
     · 在网格上作对称图形
     · 用坐标表示轴对称
        关于 x 轴：(x, y) → (x, −y)
        关于 y 轴：(x, y) → (−x, y)
        关于直线 y = k：(x, y) → (x, 2k − y)
        关于过原点的斜线（方向角 θ）：
          (x, y) → (cos2θ·x + sin2θ·y, sin2θ·x − cos2θ·y)
   模型：左边原图、右边对称图，中间是对称轴；
        拖参数换图形/换对称轴，逐点看对应点连线怎么被垂直平分。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { figure: 'F', axis: 'x', k: 0, theta: 30, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      /* ---------- 图形定义（不对称的，才有对称的意义） ---------- */
      const FIG = {
        F: {
          name: '字母 F',
          // 顶点刻意不在坐标轴上，否则关于该轴对称时自己跟自己重合
          segs: [[{ x: 0.7, y: 0.7 }, { x: 0.7, y: 3.9 }],
          [{ x: 0.7, y: 3.9 }, { x: 2.4, y: 3.9 }],
          [{ x: 0.7, y: 2.4 }, { x: 2.0, y: 2.4 }]],
          pts: [{ x: 0.7, y: 0.7 }, { x: 0.7, y: 3.9 }, { x: 2.4, y: 3.9 }, { x: 0.7, y: 2.4 }, { x: 2.0, y: 2.4 }],
          labels: ['P₁', 'P₂', 'P₃', 'P₄', 'P₅']
        },
        poly: {
          name: '不规则四边形',
          segs: [[{ x: -2.2, y: 0.5 }, { x: 1.6, y: -0.3 }], [{ x: 1.6, y: -0.3 }, { x: 0.9, y: 2.9 }],
          [{ x: 0.9, y: 2.9 }, { x: -1.4, y: 2.4 }], [{ x: -1.4, y: 2.4 }, { x: -2.2, y: 0.5 }]],
          pts: [{ x: -2.2, y: 0.5 }, { x: 1.6, y: -0.3 }, { x: 0.9, y: 2.9 }, { x: -1.4, y: 2.4 }],
          labels: ['P₁', 'P₂', 'P₃', 'P₄']
        }
      };

      /* ---------- 对称轴 ---------- */
      const AXIS = {
        x: { name: 'x 轴', rule: '关于 x 轴：(x, y) → (x, −y)' },
        y: { name: 'y 轴', rule: '关于 y 轴：(x, y) → (−x, y)' },
        yk: { name: '直线 y = k', rule: '关于直线 y = k：(x, y) → (x, 2k − y)' },
        slant: { name: '过原点的斜线', rule: '关于方向角 θ 的直线：(x, y) → (cos2θ·x + sin2θ·y, sin2θ·x − cos2θ·y)' }
      };

      /* ---------- 镜像：真算，不用手摆 ---------- */
      function mirror(p) {
        if (st.axis === 'x') return { x: p.x, y: -p.y };
        if (st.axis === 'y') return { x: -p.x, y: p.y };
        if (st.axis === 'yk') return { x: p.x, y: 2 * st.k - p.y };
        const t = st.theta * DEG, c = Math.cos(2 * t), s = Math.sin(2 * t);
        return { x: c * p.x + s * p.y, y: s * p.x - c * p.y };
      }
      /** 点到对称轴的垂足 + 距离 */
      function foot(p) {
        if (st.axis === 'x') return { h: { x: p.x, y: 0 }, d: Math.abs(p.y), dir: { x: 0, y: p.y > 0 ? -1 : 1 } };
        if (st.axis === 'y') return { h: { x: 0, y: p.y }, d: Math.abs(p.x), dir: { x: p.x > 0 ? -1 : 1, y: 0 } };
        if (st.axis === 'yk') return { h: { x: p.x, y: st.k }, d: Math.abs(p.y - st.k), dir: { x: 0, y: p.y > st.k ? -1 : 1 } };
        const t = st.theta * DEG;
        const u = { x: Math.cos(t), y: Math.sin(t) };              // 轴的方向
        const n = { x: -Math.sin(t), y: Math.cos(t) };             // 轴的法向
        const h = { x: u.x * (p.x * u.x + p.y * u.y), y: u.y * (p.x * u.x + p.y * u.y) };
        const sgn = (p.x * n.x + p.y * n.y) >= 0 ? 1 : -1;
        return { h: h, d: Math.abs(p.x * n.x + p.y * n.y), dir: { x: n.x * sgn, y: n.y * sgn } };
      }
      /** 对称轴上的两个端点（画轴用） */
      function axisEnds() {
        const L = 6.2;
        if (st.axis === 'x') return [{ x: -L, y: 0 }, { x: L, y: 0 }];
        if (st.axis === 'y') return [{ x: 0, y: -L }, { x: 0, y: L }];
        if (st.axis === 'yk') return [{ x: -L, y: st.k }, { x: L, y: st.k }];
        const t = st.theta * DEG;
        return [{ x: -L * Math.cos(t), y: -L * Math.sin(t) }, { x: L * Math.cos(t), y: L * Math.sin(t) }];
      }

      function build() {
        S.clear();
        const fig = FIG[st.figure] || FIG.F;
        const ax = AXIS[st.axis] || AXIS.x;
        const g = new ctx.THREE.Group();

        /* 对称轴 */
        const [a0, a1] = axisEnds();
        g.add(S.edge(a0, a1, .08, GREEN));
        const l0 = S.label('对称轴 ' + ax.name, '#2f6b41', .68);
        l0.position.set(a0.x + (a1.x - a0.x) * .12, a0.y + (a1.y - a0.y) * .12 + .55, .3);
        g.add(l0);

        /* 原图 */
        fig.segs.forEach(sg => g.add(S.edge(sg[0], sg[1], .09, BLUE)));
        fig.pts.forEach((p, i) => {
          g.add(S.dot(p, BLUE, .28));
          const lb = S.label(fig.labels[i], '#355c8a', .66);
          lb.position.set(p.x - .5, p.y + .48, .3);
          g.add(lb);
        });

        /* 对称图（揭示后出现） */
        const mirrors = fig.pts.map(mirror);
        if (st.reveal >= 1) {
          fig.segs.forEach(sg => {
            const m1 = mirror(sg[0]), m2 = mirror(sg[1]);
            g.add(S.edge(m1, m2, .09, COPPER));
          });
          mirrors.forEach((p, i) => {
            g.add(S.dot(p, COPPER, .28));
            const lb = S.label(fig.labels[i] + '′', '#a67c4c', .66);
            lb.position.set(p.x + .8, p.y + .45, .3);
            g.add(lb);
          });
        }

        /* 对应点连线 */
        if (st.reveal >= 2) {
          fig.pts.forEach((p, i) => {
            const m = mirrors[i];
            const f = foot(p);
            g.add(S.edge(f.h, p, .035, GREY, .85));       // 垂足 → 原点
            g.add(S.edge(f.h, m, .035, GREY, .85));       // 垂足 → 对称点
            g.add(S.edge(p, m, .04, PURPLE, .8));         // 对应点连线
          });
        }

        /* 中点 + 直角 */
        /* ④ 验证：每条连线的中点都在轴上 */
        if (st.reveal >= 4) {
          let ok = true;
          fig.pts.forEach((p, i) => {
            const m = mirrors[i];
            const mid = { x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 };
            const f = foot(p);
            if (Math.hypot(mid.x - f.h.x, mid.y - f.h.y) > 1e-6) ok = false;
          });
          const lz = S.label(ok ? '每条连线的中点都在对称轴上 ✓' : '有连线的中点不在轴上 ✗', ok ? '#2f6b41' : '#c6372d', .7);
          lz.position.set(0, -3.9, .3); g.add(lz);
        }
        if (st.reveal >= 3) {
          fig.pts.forEach((p, i) => {
            const m = mirrors[i];
            const mid = { x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 };
            const f = foot(p);
            g.add(S.dot(mid, GREEN, .2));
            // 直角标记：在中点处，沿「轴方向」和「垂线方向」各走一小段
            const ux = { x: a1.x - a0.x, y: a1.y - a0.y };
            const ul = Math.hypot(ux.x, ux.y) || 1;
            const u = { x: ux.x / ul, y: ux.y / ul };
            const w = { x: f.dir.x, y: f.dir.y };
            const s = 0.42;
            g.add(S.edge({ x: mid.x + u.x * s, y: mid.y + u.y * s },
              { x: mid.x + u.x * s + w.x * s, y: mid.y + u.y * s + w.y * s }, .04, GREEN));
            g.add(S.edge({ x: mid.x + w.x * s, y: mid.y + w.y * s },
              { x: mid.x + u.x * s + w.x * s, y: mid.y + u.y * s + w.y * s }, .04, GREEN));
          });
        }

        S.root.add(g);

        /* ---------- 读数 ---------- */
        const p0 = fig.pts[0], m0 = mirrors[0];
        ctx.setReadout(1, fig.labels[0] + ' 与 ' + fig.labels[0] + '′',
          '(' + p0.x.toFixed(1) + ', ' + p0.y.toFixed(1) + ') → (' + m0.x.toFixed(1) + ', ' + m0.y.toFixed(1) + ')');
        ctx.setReadout(2, '连线是否被轴垂直平分', st.reveal >= 3 ? '是：连线的中点落在轴上' : '点「揭示」看验证');
        ctx.setMode('画轴对称图形');
        ctx.setPill(ax.rule);
        ctx.setHint(st.axis === 'slant'
          ? '斜轴的方向角 θ = ' + st.theta + '°。对应点的坐标要按反射公式算，不能靠眼睛估。'
          : st.axis === 'yk'
            ? '轴是 y = ' + st.k.toFixed(1) + '。对称点：横坐标不变，纵坐标变成 2k − y。'
            : '轴是' + ax.name + '。对应点：' + ax.rule);
        buildFigure(fig, mirrors, st.reveal);
        S.setFitPts([{ x: -5.2, y: -4.2 }, { x: 5.2, y: 4.6 }]);
        S.fit([{ x: -5.2, y: -4.2 }, { x: 5.2, y: 4.6 }]);
      }

      function buildFigure(fig, mirrors, reveal) {
        const plates = [], marks = [], labels = [];
        const [a0, a1] = axisEnds();
        marks.push(TRI.M.line(a0, a1, 'green', { width: 1.5 }));
        fig.segs.forEach(sg => marks.push(TRI.M.line(sg[0], sg[1], 'blue', { width: 1.9 })));
        fig.pts.forEach((p, i) => {
          marks.push(TRI.M.dot(p, 'blue', 3.4));
          labels.push(TRI.M.label(p, fig.labels[i], 'blue', { size: 10, dx: -7, dy: -7 }));
        });
        if (reveal >= 1) {
          fig.segs.forEach(sg => marks.push(TRI.M.line(mirror(sg[0]), mirror(sg[1]), 'copper', { width: 1.9 })));
          mirrors.forEach((p, i) => {
            marks.push(TRI.M.dot(p, 'copper', 3.4));
            labels.push(TRI.M.label(p, fig.labels[i] + '′', 'copper', { size: 10, dx: 8, dy: -7 }));
          });
        }
        if (reveal >= 2) {
          fig.pts.forEach((p, i) => {
            marks.push(TRI.M.line(p, mirrors[i], 'purple', { width: 1.3, dash: true }));
          });
        }
        if (reveal >= 3) {
          fig.pts.forEach((p, i) => {
            const mid = { x: (p.x + mirrors[i].x) / 2, y: (p.y + mirrors[i].y) / 2 };
            marks.push(TRI.M.dot(mid, 'green', 3.0));
          });
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: reveal >= 1 ? '对应点连线被对称轴垂直平分' : '先找对称点，再连线'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.figure) st.figure = String(all.figure);
            if (all.axis) st.axis = String(all.axis);
            if (all.k != null) st.k = parseFloat(all.k);
            if (all.theta != null) st.theta = parseFloat(all.theta);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const ax = AXIS[st.axis] || AXIS.x;
          return [
            {
              title: '作轴对称图形的三步',
              text: '① 在原图上取<b>关键点</b>（线段端点、多边形顶点）；<br>② 过每个点作对称轴的<b>垂线</b>，交对称轴于中点，在垂线上<b>等距</b>取对称点；<br>③ 按原图的连线顺序<b>连成对称图形</b>。',
              eq: '取点 → 作垂线取对称点 → 连线'
            },
            {
              title: '为什么这样作一定对',
              text: '对称轴是每个对应点连线的<b>垂直平分线</b>——这正是轴对称图形最核心的性质。<br>所以只要让每个对应点的连线都被轴垂直平分，得到的图形就一定是原图的轴对称图形。',
              eq: '对应点连线 ⟂ 对称轴，且被平分'
            },
            {
              title: '用坐标怎么想',
              text: '不用尺规，直接在坐标系里算：' + ax.rule + '。<br>对应点的横、纵坐标怎么变，就看它离<b>哪条轴</b>更近——离哪条轴远，那条方向的坐标就不变。<br>所以关于 x 轴对称：x 不变、y 变号；关于 y 轴对称：y 不变、x 变号。',
              eq: ax.rule
            },
            {
              title: '④ 验证与反过来用',
              text: '把每一对对应点的连线都检查一遍：都<b>垂直于</b>对称轴、且<b>中点在</b>轴上 → 作法正确 ✓。<br>反过来，这条性质也是<b>判定</b>工具：两组图形的对应点连线都被同一条线垂直平分，就说明它们是轴对称图形。<br>在方格纸上画对称图形也是同一个思路：把每个<b>格点</b>搬到它的对称格点，再照原图连线。',
              eq: '作图 · 判定 · 网格作图，同一条性质'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('换「图形」或「对称轴」，看对应点怎么变') },
        reset() { st.figure = 'F'; st.axis = 'x'; st.k = 0; st.theta = 30; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.figure) st.figure = p.figure;
          if (p.axis) st.axis = p.axis;
          if (p.k != null) st.k = parseFloat(p.k);
          if (p.theta != null) st.theta = parseFloat(p.theta);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
