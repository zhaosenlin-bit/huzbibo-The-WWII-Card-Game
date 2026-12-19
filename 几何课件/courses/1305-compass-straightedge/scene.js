/* ============================================================
   尺规作图 —— 场景模块
   ------------------------------------------------------------
   教材基本作图（人教八上 12.4）：
     ① 作一条线段等于已知线段
     ② 作一个角等于已知角
     ③ 作一个角的平分线
     ④ 作一条线段的垂直平分线
     ⑤ 作一条线段的中点
   关键限制：只能用<b>无刻度直尺</b>和<b>圆规</b>，不能用量角器。
   模型：选作图类型，按步骤回放，看圆弧怎么画、依据是什么。
   ------------------------------------------------------------
   数学要求（本版修掉的坑）：
     · 垂直平分线：弧的半径必须 **> ½AB**，否则两弧相切、交不出两点；
     · 角平分线：弧的圆心角 = 该角的真实度数（由射线方向算出，不写死）；
     · 等角：先在已知角上截取弦 MN，再把 **弦长** 搬到新角上，
       交点由两圆求交算出，不是手摆的。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { task: 'perp', step: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      /* ---------- 几何数据（每个作图任务的真实坐标） ---------- */
      const G = {
        perp: {
          A: { x: -2.6, y: 0 }, B: { x: 2.6, y: 0 }, r: 3.4,
          fit: [{ x: -4.2, y: -3.6 }, { x: 4.2, y: 3.8 }],
          title: '作线段 AB 的垂直平分线'
        },
        bisect: {
          O: { x: -1.2, y: 0 }, Q1: { x: 3.4, y: 0 }, Q2: { x: 1.6, y: 3.2 },
          r0: 2.0, r1: 1.5,
          fit: [{ x: -2.4, y: -2.4 }, { x: 4.2, y: 3.9 }]
        },
        equal: {
          O: { x: -3.8, y: 0 }, A1: { x: -1.0, y: 0 }, A2: { x: -2.4, y: 2.4249 },
          O2: { x: 1.4, y: 0 }, B1: { x: 4.2, y: 0 }, B2: { x: 2.8, y: 2.4249 },
          r0: 2.0,
          fit: [{ x: -4.5, y: -1.3 }, { x: 4.7, y: 3.3 }]
        }
        , copy: {
          A: { x: -3.4, y: 0 }, B: { x: -1.6, y: 0 },   // |AB| = 1.8
          O: { x: 1.0, y: 0 }, E: { x: 4.8, y: 0 },      // 目标射线
          fit: [{ x: -4.4, y: -2.8 }, { x: 5.4, y: 3.0 }]
        }
        , mid: {
          A: { x: -2.6, y: 0 }, B: { x: 2.6, y: 0 },     // |AB| = 5.2
          fit: [{ x: -3.8, y: -1.8 }, { x: 3.8, y: 5.4 }]
        }
      };

      /* ---------- 通用几何工具 ---------- */
      function arcPts(c, r, a0, a1) {
        const pts = [];
        const N = 44;
        for (let i = 0; i <= N; i++) {
          const a = (a0 + (a1 - a0) * i / N) * DEG;
          pts.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r });
        }
        return pts;
      }
      function arc(g, c, r, a0, a1, color, width) {
        const pts = arcPts(c, r, a0, a1);
        for (let i = 0; i < pts.length - 1; i++) g.add(S.edge(pts[i], pts[i + 1], width || .05, color));
      }
      function fullArc(g, c, r, color, width) {
        const pts = arcPts(c, r, 0, 360);
        for (let i = 0; i < pts.length - 1; i++) g.add(S.edge(pts[i], pts[i + 1], width || .045, color));
      }
      /** 只画指向 target 的那一段弧（像真的拿圆规划过去的一段），spread 为半张角 */
      function arcToward(g, c, r, target, spread, color, width) {
        const a = angleOf(c, target);
        arc(g, c, r, a - spread, a + spread, color, width);
      }
      function dot(g, p, color, r) { g.add(S.dot(p, color, r || .26)); }

      /** 两圆求交：返回 0~2 个交点 */
      function circIntersect(c1, r1, c2, r2) {
        const dx = c2.x - c1.x, dy = c2.y - c1.y;
        const d = Math.hypot(dx, dy);
        if (d === 0 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
        const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
        const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
        const xm = c1.x + a * dx / d, ym = c1.y + a * dy / d;
        return [
          { x: xm + h * dy / d, y: ym - h * dx / d },
          { x: xm - h * dy / d, y: ym + h * dx / d }
        ];
      }
      function polar(c, r, deg) {
        return { x: c.x + Math.cos(deg * DEG) * r, y: c.y + Math.sin(deg * DEG) * r };
      }
      function angleOf(c, p) {
        return Math.atan2(p.y - c.y, p.x - c.x) / DEG;
      }

      /* =============== 三个作图任务 =============== */
      function buildPerp(g) {
        const d = G.perp;
        const C = circIntersect(d.A, d.r, d.B, d.r);   // 两弧交点：上、下各一
        const Cu = C.length ? C.reduce((a, b) => (b.y > a.y ? b : a)) : null;
        const Cl = C.length ? C.reduce((a, b) => (b.y < a.y ? b : a)) : null;
        const M = { x: (d.A.x + d.B.x) / 2, y: (d.A.y + d.B.y) / 2 };

        g.add(S.edge(d.A, d.B, .09, BLUE));
        dot(g, d.A, BLUE, .3); dot(g, d.B, BLUE, .3);

        if (st.step >= 1) arc(g, d.A, d.r, 0, 90, COPPER, .05);          // 上半：以 A 为圆心
        if (st.step >= 2) {
          arc(g, d.B, d.r, 90, 180, COPPER, .05);                         // 上半：以 B 为圆心
          if (Cu) dot(g, Cu, COPPER, .26);
        }
        if (st.step >= 3) {
          arc(g, d.A, d.r, 270, 360, COPPER, .05);                       // 下半：以 A 为圆心
          arc(g, d.B, d.r, 180, 270, COPPER, .05);                       // 下半：以 B 为圆心
          if (Cl) dot(g, Cl, COPPER, .26);
        }
        if (st.step >= 4 && Cu && Cl) {
          g.add(S.edge(Cu, Cl, .07, PURPLE));                            // 连 CD
          dot(g, M, PURPLE, .3);
          const lp = S.label('CD 就是垂直平分线', '#6a5c92', .7);
          lp.position.set(0, -4.0, .3); g.add(lp);
          const lm = S.label('M 中点', '#6a5c92', .66);
          lm.position.set(.85, -.5, .3); g.add(lm);
          const lc = S.label('C', '#a67c4c', .7); lc.position.set(Cu.x + .55, Cu.y + .25, .3); g.add(lc);
          const ld = S.label('D', '#a67c4c', .7); ld.position.set(Cl.x + .55, Cl.y - .25, .3); g.add(ld);
        }
        return {
          title: d.title,
          steps: '① 以 A 为圆心、大于 ½AB 的长为半径，在 AB 上方画弧　'
            + '② 以 B 为圆心、同样半径画弧，两弧交于 C　'
            + '③ 以 A、B 为圆心、同样半径在下方画弧，交于 D　'
            + '④ 连 CD，就是 AB 的垂直平分线',
          basis: '依据：到线段两端距离相等的点，在这条垂直平分线上',
          fig: { A: d.A, B: d.B, M: M, C: Cu, D: Cl }
        };
      }

      function buildBisect(g) {
        const d = G.bisect;
        const ang = angleOf(d.O, d.Q2);          // 真实角（由射线方向算出）
        const M = polar(d.O, d.r0, 0);           // 弧与第一条边的交点
        const N = polar(d.O, d.r0, ang);         // 弧与第二条边的交点
        const ps = circIntersect(M, d.r1, N, d.r1);
        const P = ps.length ? ps.reduce((a, b) =>
          (Math.hypot(b.x - d.O.x, b.y - d.O.y) < Math.hypot(a.x - d.O.x, a.y - d.O.y) ? b : a)) : null;

        g.add(S.edge(d.O, d.Q1, .09, BLUE));
        g.add(S.edge(d.O, d.Q2, .09, BLUE));
        dot(g, d.O, BLUE, .3);

        if (st.step >= 1) arc(g, d.O, d.r0, 0, ang, COPPER, .05);
        if (st.step >= 2) { dot(g, M, COPPER, .26); dot(g, N, COPPER, .26); }
        if (st.step >= 3 && P) {
          arcToward(g, M, d.r1, P, 26, GREEN, .04);
          arcToward(g, N, d.r1, P, 26, GREEN, .04);
          dot(g, P, GREEN, .26);
        }
        if (st.step >= 4 && P) {
          g.add(S.edge(d.O, P, .08, PURPLE));
          const lp = S.label('OP 就是平分线', '#6a5c92', .7);
          lp.position.set(P.x - 1.5, P.y + .8, .3); g.add(lp);
          const lm = S.label('M', '#a67c4c', .7); lm.position.set(M.x + .3, M.y - .6, .3); g.add(lm);
          const ln = S.label('N', '#a67c4c', .7); ln.position.set(N.x - .6, N.y + .45, .3); g.add(ln);
        }
        return {
          title: '作 ∠AOB 的平分线',
          steps: '① 以 O 为圆心、任意长为半径画弧，交 OA、OB 于 M、N　'
            + '② 分别以 M、N 为圆心、大于 ½MN 的长为半径画弧，两弧在角内交于 P　'
            + '③ 连 OP，OP 就是 ∠AOB 的平分线',
          basis: '依据：到角两边距离相等的点，在角平分线上',
          fig: { O: d.O, Q1: d.Q1, Q2: d.Q2, M: M, N: N, P: P }
        };
      }

      function buildEqual(g) {
        const d = G.equal;
        const ang = angleOf(d.O, d.A2);            // 已知角
        const M = polar(d.O, d.r0, 0);            // 已知角上截取的弧的交点
        const N = polar(d.O, d.r0, ang);          // 另一个交点
        const chord = Math.hypot(N.x - M.x, N.y - M.y);
        const M2 = polar(d.O2, d.r0, 0);          // 新角上的同半径交点
        const ns = circIntersect(d.O2, d.r0, M2, chord);
        const N2 = ns.length ? ns.reduce((a, b) => (b.y > a.y ? b : a)) : null;

        g.add(S.edge(d.O, d.A1, .09, BLUE));
        g.add(S.edge(d.O, d.A2, .09, BLUE));
        g.add(S.edge(d.O2, d.B1, .09, COPPER));
        dot(g, d.O, BLUE, .3); dot(g, d.O2, COPPER, .3);

        if (st.step >= 1) {
          arc(g, d.O, d.r0, 0, ang, GREY, .05);
          arc(g, d.O2, d.r0, 0, ang, GREY, .05);
        }
        if (st.step >= 2) {
          dot(g, M, GREY, .26); dot(g, N, GREY, .26); dot(g, M2, GREY, .26);
        }
        if (st.step >= 3) {
          g.add(S.edge(M, N, .06, GREEN));                  // 已知角上截取的弦
          if (N2) arcToward(g, M2, chord, N2, 24, GREEN, .04);   // 以 M2 为圆心、弦长为半径画弧
          if (N2) dot(g, N2, GREEN, .28);
        }
        if (st.step >= 4 && N2) {
          g.add(S.edge(d.O2, N2, .08, PURPLE));              // 连 O2N2 → 作出相等的角
          const lp = S.label('作出 ∠B O₂ N₂', '#6a5c92', .7);
          lp.position.set(N2.x + 1.0, N2.y + .6, .3); g.add(lp);
          const l1 = S.label('MN（截取的弦）', '#3f7d52', .64);
          l1.position.set((M.x + N.x) / 2 - .3, (M.y + N.y) / 2 + .6, .3); g.add(l1);
        }
        return {
          title: '作一个角等于已知角',
          steps: '① 以已知角的顶点 O 为圆心画弧，交两边于 M、N　'
            + '② 以新角的顶点 O₂ 为圆心、同样半径画弧，交一边于 M₂　'
            + '③ 以 M₂ 为圆心、MN 的长为半径画弧，交第 ② 步的弧于 N₂　'
            + '④ 连 O₂N₂，就是所作的角',
          basis: '依据：同弧所对的弦相等（MN = M₂N₂）',
          fig: { O: d.O, A1: d.A1, A2: d.A2, O2: d.O2, B1: d.B1, B2: d.B2, M: M, N: N, M2: M2, N2: N2 }
        };
      }

      /** ① 作一条线段等于已知线段 */
      function buildCopy(g) {
        const d = G.copy;
        const r = Math.hypot(d.B.x - d.A.x, d.B.y - d.A.y);   // |AB|
        const C = { x: d.O.x + r, y: d.O.y };                   // 截取到的点

        g.add(S.edge(d.A, d.B, .09, BLUE));
        dot(g, d.A, BLUE, .3); dot(g, d.B, BLUE, .3);
        const l1 = S.label('已知 AB', '#355c8a', .7);
        l1.position.set((d.A.x + d.B.x) / 2, .66, .3); g.add(l1);
        g.add(S.edge(d.O, d.E, .05, GREY, .9));
        const l2 = S.label('目标射线', '#6b7a8c', .66);
        l2.position.set(d.E.x - .6, -.78, .3); g.add(l2);
        dot(g, d.O, GREY, .24);

        if (st.step >= 1) {
          arc(g, d.A, r, -34, 34, COPPER, .05);
          const ld = S.label('圆规开口 = AB', '#a67c4c', .64);
          ld.position.set(d.A.x + r * .55, -1.2, .3); g.add(ld);
        }
        if (st.step >= 2) {
          arc(g, d.O, r, -34, 34, COPPER, .05);
          dot(g, C, COPPER, .28);
          const lc = S.label('C', '#a67c4c', .7); lc.position.set(C.x + .1, C.y + .58, .3); g.add(lc);
        }
        if (st.step >= 3) {
          g.add(S.edge(d.O, C, .09, PURPLE));
          const m1 = { x: (d.A.x + d.B.x) / 2, y: (d.A.y + d.B.y) / 2 };
          const m2 = { x: (d.O.x + C.x) / 2, y: (d.O.y + C.y) / 2 };
          g.add(S.edge({ x: m1.x, y: m1.y - .34 }, { x: m1.x, y: m1.y + .34 }, .06, PURPLE));
          g.add(S.edge({ x: m2.x, y: m2.y - .34 }, { x: m2.x, y: m2.y + .34 }, .06, PURPLE));
          const lo = S.label('OC = AB = ' + r.toFixed(1), '#6a5c92', .68);
          lo.position.set(m2.x - .55, 1.15, .3); g.add(lo);
        }
        return {
          title: '作一条线段等于已知线段',
          steps: '① 以 A 为圆心、AB 长为半径画弧——把已知长度「记」在圆规上　'
            + '② 以 O 为圆心、同样长为半径画弧，交目标射线于 C　'
            + '③ 连 OC，则 OC = AB',
          basis: '依据：同一个圆上半径相等——OC 与 AB 都是同一个圆的半径',
          fig: { A: d.A, B: d.B, O: d.O, E: d.E, C: C }
        };
      }

      /** ⑤ 作一条线段的中点（用等边三角形） */
      function buildMid(g) {
        const d = G.mid;
        const r = Math.hypot(d.B.x - d.A.x, d.B.y - d.A.y);   // |AB|
        const ps = circIntersect(d.A, r, d.B, r);
        const C = ps.length ? ps.reduce((a, b) => (b.y > a.y ? b : a)) : null;
        const M = { x: (d.A.x + d.B.x) / 2, y: (d.A.y + d.B.y) / 2 };

        g.add(S.edge(d.A, d.B, .09, BLUE));
        dot(g, d.A, BLUE, .3); dot(g, d.B, BLUE, .3);

        if (st.step >= 1) arc(g, d.A, r, 0, 60, COPPER, .05);
        if (st.step >= 2) {
          arc(g, d.B, r, 120, 180, COPPER, .05);
          if (C) dot(g, C, COPPER, .28);
        }
        if (st.step >= 3 && C) {
          g.add(S.edge(M, C, .08, PURPLE));
          dot(g, M, PURPLE, .3);
          const lm = S.label('M 中点', '#6a5c92', .7); lm.position.set(M.x + .95, -.55, .3); g.add(lm);
          const lc = S.label('C', '#a67c4c', .7); lc.position.set(C.x + .55, C.y + .4, .3); g.add(lc);
        }
        return {
          title: '作一条线段的中点',
          steps: '① 以 A 为圆心、AB 长为半径画弧　'
            + '② 以 B 为圆心、AB 长为半径画弧，两弧交于 C　'
            + '③ 连 OC，交 AB 于 M，则 M 是 AB 的中点',
          basis: '依据：AC = BC = AB，△ABC 是等边三角形，OC 是中线也是中垂线',
          fig: { A: d.A, B: d.B, C: C, M: M }
        };
      }

      function build() {
        S.clear();
        const g = new ctx.THREE.Group();
        let info;
        if (st.task === 'perp') info = buildPerp(g);
        else if (st.task === 'bisect') info = buildBisect(g);
        else if (st.task === 'equal') info = buildEqual(g);
        else if (st.task === 'copy') info = buildCopy(g);
        else info = buildMid(g);

        S.root.add(g);
        const stepNames = ['准备', '第一步', '第二步', '第三步', '第四步'];
        ctx.setReadout(1, '作图', info.title);
        ctx.setReadout(2, '当前步骤', stepNames[Math.min(4, Math.max(0, st.step))]);
        ctx.setPill(info.basis);
        ctx.setHint(info.steps);
        buildFigure(st.task, info.fig);
        const fit = G[st.task] ? G[st.task].fit : G.perp.fit;
        S.setFitPts(fit); S.fit(fit);
      }

      function buildFigure(task, f) {
        const plates = [], marks = [], labels = [];
        if (task === 'perp') {
          plates.push(TRI.M.plate([[f.A.x, f.A.y], [f.B.x, f.B.y]], 'blue'));
          marks.push(TRI.M.line(f.A, f.B, 'blue', { width: 1.8 }));
          marks.push(TRI.M.dot(f.A, 'blue', 3.4)); marks.push(TRI.M.dot(f.B, 'blue', 3.4));
          if (f.C) { marks.push(TRI.M.dot(f.C, 'copper', 3.4)); labels.push(TRI.M.label(f.C, 'C', 'copper', { size: 11, dx: 8, dy: -8 })); }
          if (f.D) { marks.push(TRI.M.dot(f.D, 'copper', 3.4)); labels.push(TRI.M.label(f.D, 'D', 'copper', { size: 11, dx: 8, dy: 8 })); }
          if (f.C && f.D) {
            marks.push(TRI.M.line(f.C, f.D, 'purple', { width: 1.6 }));
            marks.push(TRI.M.dot(f.M, 'purple', 3.4));
            marks.push(TRI.M.right(f.M, { x: f.M.x, y: f.M.y + .6 }, { x: f.M.x + .6, y: f.M.y }, 'purple'));
            labels.push(TRI.M.label(f.M, 'M', 'purple', { size: 11, dx: -9, dy: 6 }));
          }
          labels.push(TRI.M.label(f.A, 'A', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.B, 'B', 'hi', { size: 11, dx: 8, dy: 8 }));
        } else if (task === 'bisect') {
          plates.push(TRI.M.plate([[f.O.x, f.O.y], [f.Q1.x, f.Q1.y], [f.Q2.x, f.Q2.y]], 'blue'));
          marks.push(TRI.M.line(f.O, f.Q1, 'blue', { width: 1.7 }));
          marks.push(TRI.M.line(f.O, f.Q2, 'blue', { width: 1.7 }));
          marks.push(TRI.M.dot(f.O, 'blue', 3.4));
          marks.push(TRI.M.dot(f.M, 'copper', 3.2)); marks.push(TRI.M.dot(f.N, 'copper', 3.2));
          labels.push(TRI.M.label(f.O, 'O', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.M, 'M', 'copper', { size: 10, dx: 8, dy: 6 }));
          labels.push(TRI.M.label(f.N, 'N', 'copper', { size: 10, dx: -7, dy: -7 }));
          if (f.P) {
            marks.push(TRI.M.line(f.O, f.P, 'purple', { width: 1.6 }));
            marks.push(TRI.M.dot(f.P, 'purple', 3.4));
            labels.push(TRI.M.label(f.P, 'P', 'purple', { size: 10, dx: 7, dy: -7 }));
          }
        } else if (task === 'equal') {
          plates.push(TRI.M.plate([[f.O.x, f.O.y], [f.A1.x, f.A1.y], [f.A2.x, f.A2.y]], 'blue'));
          plates.push(TRI.M.plate([[f.O2.x, f.O2.y], [f.B1.x, f.B1.y], [f.B2.x, f.B2.y]], 'copper'));
          marks.push(TRI.M.line(f.O, f.A1, 'blue', { width: 1.7 }));
          marks.push(TRI.M.line(f.O, f.A2, 'blue', { width: 1.7 }));
          marks.push(TRI.M.line(f.O2, f.B1, 'copper', { width: 1.7 }));
          marks.push(TRI.M.line(f.O2, f.B2, 'copper', { width: 1.7 }));
          marks.push(TRI.M.dot(f.O, 'blue', 3.4)); marks.push(TRI.M.dot(f.O2, 'copper', 3.4));
          marks.push(TRI.M.dot(f.M, 'green', 3.0)); marks.push(TRI.M.dot(f.N, 'green', 3.0));
          marks.push(TRI.M.dot(f.M2, 'green', 3.0));
          labels.push(TRI.M.label(f.O, 'O', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.O2, 'O₂', 'hi', { size: 11, dx: -9, dy: 8 }));
          labels.push(TRI.M.label(f.M, 'M', 'green', { size: 10, dx: 7, dy: 6 }));
          labels.push(TRI.M.label(f.N, 'N', 'green', { size: 10, dx: -7, dy: -7 }));
          labels.push(TRI.M.label(f.M2, 'M₂', 'green', { size: 10, dx: 7, dy: 6 }));
          if (f.N2) {
            marks.push(TRI.M.line(f.O2, f.N2, 'purple', { width: 1.7 }));
            marks.push(TRI.M.dot(f.N2, 'purple', 3.4));
            labels.push(TRI.M.label(f.N2, 'N₂', 'purple', { size: 10, dx: 8, dy: -7 }));
          }
        } else if (task === 'copy') {
          marks.push(TRI.M.line(f.A, f.B, 'blue', { width: 1.8 }));
          marks.push(TRI.M.line(f.O, f.E, 'hi', { width: 1.3, dash: true }));
          marks.push(TRI.M.line(f.O, f.C, 'copper', { width: 1.9 }));
          marks.push(TRI.M.dot(f.A, 'blue', 3.4)); marks.push(TRI.M.dot(f.B, 'blue', 3.4));
          marks.push(TRI.M.dot(f.O, 'hi', 3.0)); marks.push(TRI.M.dot(f.C, 'copper', 3.6));
          labels.push(TRI.M.label(f.A, 'A', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.B, 'B', 'hi', { size: 11, dx: 8, dy: 8 }));
          labels.push(TRI.M.label(f.O, 'O', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.C, 'C', 'copper', { size: 11, dx: 8, dy: -8 }));
        } else {
          marks.push(TRI.M.line(f.A, f.B, 'blue', { width: 1.8 }));
          if (f.C) {
            marks.push(TRI.M.line(f.M, f.C, 'purple', { width: 1.6 }));
            marks.push(TRI.M.dot(f.C, 'copper', 3.4));
            marks.push(TRI.M.dot(f.M, 'purple', 3.6));
            marks.push(TRI.M.right(f.M, { x: f.M.x, y: f.M.y + .6 }, { x: f.M.x + .6, y: f.M.y }, 'purple'));
            labels.push(TRI.M.label(f.C, 'C', 'copper', { size: 11, dx: 8, dy: -8 }));
            labels.push(TRI.M.label(f.M, 'M', 'purple', { size: 11, dx: -9, dy: 7 }));
          }
          marks.push(TRI.M.dot(f.A, 'blue', 3.4)); marks.push(TRI.M.dot(f.B, 'blue', 3.4));
          labels.push(TRI.M.label(f.A, 'A', 'hi', { size: 11, dx: -8, dy: 8 }));
          labels.push(TRI.M.label(f.B, 'B', 'hi', { size: 11, dx: 8, dy: 8 }));
        }
        const cap = task === 'perp' ? '两弧交于 C、D，连 CD 即垂直平分线'
          : task === 'bisect' ? '两弧交于 P，连 OP 即平分线'
            : task === 'equal' ? '把弦长搬到新角上：MN = M₂N₂'
              : task === 'copy' ? '把 AB 的长度搬到射线上：OC = AB'
                : '两弧交于 C，连 CM 交 AB 于中点 M';
        // 平面图形用正投影：等距会把直角压成 120°，角度就不真了
        ctx.setFigure(ISO.flat({ width: 300, height: 200, plates, marks, labels, caption: cap }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.task) st.task = String(all.task);
            if (all.step != null) st.step = Math.round(parseFloat(all.step));
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          return [
            {
              title: '尺规作图的两条规矩',
              text: '只能用<b>无刻度直尺</b>（画直线）和<b>圆规</b>（画圆和圆弧）。不能用量角器、不能量长度、不能直接画 90°。',
              eq: '直尺 + 圆规，仅此两件'
            },
            {
              title: '所有作图都是「构造」',
              text: '想作出什么，就先造出几个<b>已知相等</b>的量（同一个圆上的半径相等、同一个弧上的弦相等），再连线。',
              eq: '造等量 → 连线'
            },
            {
              title: '每个作图都有依据',
              text: '作等长线段靠「同一圆的半径相等」；垂直平分线靠「到两端等距的点在这条线上」；角平分线靠「到两边距离相等的点在这条线上」；作等角靠「同弧所对的弦相等」；作中点靠「等边三角形的三线合一」。<br>注意：作垂直平分线时弧的半径必须<b>大于</b> ½AB，否则两弧相切，交不出两个点。',
              eq: '作图 = 性质的逆用'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('拖「步骤」，看圆弧怎么一步步画出来') },
        reset() { st.task = 'perp'; st.step = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) { if (p) { if (p.task) st.task = p.task; if (p.step != null) st.step = p.step; build(); } }
      };
      window.__scene = api;
      return api;
    }
  };
})();
