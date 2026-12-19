/* ============================================================
   SSA 反例 与 直角三角形 HL 判定 —— 场景模块
   ------------------------------------------------------------
   SSA：已知角 θ（在 D）、它的对边 d、邻边 e（非夹角）。
        由正弦定理 sinE = e·sinθ / d 求 E：
          · e·sinθ > d  → 一个三角形也做不出来
          · 否则 E1 = arcsin(...)；
            若 θ + E1 < 180° 还能有第二个解 E2 = 180° − E1，
            两个解形状不同 → SSA 不能判定全等。
   HL ：直角三角形里，斜边 + 一条直角边 + 直角 ⇒ 全等（HL 是 SAS 的特例）。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { mode: 'SSA', angD: 25, d: 6, e: 8, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, PURPLE = 0x7a6ba8, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0;
      const DEG = Math.PI / 180;

      function ssaSolutions() {
        const th = st.angD, d = st.d, e = st.e;
        const s = e * Math.sin(th * DEG) / d;
        if (s > 1) return { sols: [], reason: '边不够长，一个三角形也做不出来' };
        const E1 = Math.asin(s) / DEG;
        const out = [];
        const mk = angE => {
          const angF = 180 - th - angE;
          if (angF <= 0) return null;
          const f = d * Math.sin(angF * DEG) / Math.sin(th * DEG);
          return { D: { x: 0, y: 0 }, E: { x: f, y: 0 }, F: { x: e * Math.cos(th * DEG), y: e * Math.sin(th * DEG) }, angE, angF, f };
        };
        const s1 = mk(E1); if (s1) out.push(s1);
        if (th + E1 < 180 - 1e-6) { const s2 = mk(180 - E1); if (s2) out.push(s2); }
        return { sols: out, reason: out.length > 1 ? '有两个解，形状不同' : '只有一个解' };
      }
      function hlSolution() {
        // 直角在 D，斜边 d，直角边 e
        const d = st.d, e = Math.min(st.e, d);
        const f = Math.sqrt(Math.max(0, d * d - e * e));
        return { D: { x: 0, y: 0 }, E: { x: f, y: 0 }, F: { x: 0, y: e } };
      }

      function build() {
        S.clear();
        if (st.mode === 'HL') buildHL(); else buildSSA();
      }

      function buildHL() {
        const t = hlSolution();
        const g = new ctx.THREE.Group();
        // 参考三角形（蓝）：直角在 O，斜边 d
        const O = { x: 0, y: 0 }, P = { x: t.E.x, y: 0 }, Q = { x: 0, y: t.F.y };
        g.add(S.fill([O, P, Q], BLUE, .18));
        g.add(S.edge(O, P, .09, BLUE)); g.add(S.edge(O, Q, .09, BLUE)); g.add(S.edge(P, Q, .09, BLUE));
        g.add(S.dot(O, BLUE, .32)); g.add(S.dot(P, BLUE, .32)); g.add(S.dot(Q, BLUE, .32));
        /* ① 已知：斜边 d 与一条直角边 e（先标出来） */
        if (st.reveal >= 1) {
          g.add(S.edge({ x: P.x / 2, y: P.y / 2 }, { x: P.x / 2 + .3, y: P.y / 2 + .3 }, .06, GREEN));
          const lk = S.label('已知：斜边 d、一条直角边 e', '#2f6b41', .68);
          lk.position.set(t.E.x / 2, t.F.y / 2 + 1.5, .3); g.add(lk);
        }
        /* ② 两个直角 */
        if (st.reveal >= 2) {
          g.add(S.edge({ x: 0.9, y: 0 }, { x: 0.9, y: 0.9 }, .07, GREEN));
          g.add(S.edge({ x: 0, y: 0.9 }, { x: 0.9, y: 0.9 }, .07, GREEN));
        }
        /* ③ 把第二个直角三角形复制过来（斜边、直角边都相同） */
        if (st.reveal >= 3) {
          const dx = 0, dy = 0;
          g.add(S.edge({ x: P.x + dx, y: P.y + dy }, { x: Q.x + dx, y: Q.y + dy }, .09, COPPER));
          g.add(S.edge({ x: O.x + dx, y: O.y + dy }, { x: Q.x + dx, y: Q.y + dy }, .09, COPPER));
          g.add(S.edge({ x: O.x + dx, y: O.y + dy }, { x: P.x + dx, y: P.y + dy }, .09, COPPER));
        }
        /* ④ 结论 */
        if (st.reveal >= 4) {
          const lz = S.label('HL：斜边 + 直角边 + 直角 ⇒ 全等 ✓', '#2f6b41', .74);
          lz.position.set(t.E.x / 2, -1.7, .3); g.add(lz);
        }
        const l1 = S.label('斜边 ' + st.d.toFixed(1), '#2b3a52', .74); l1.position.set(t.E.x / 2, t.E.y / 2 + .8, .3); g.add(l1);
        const l2 = S.label('直角边 ' + st.e.toFixed(1), '#2b3a52', .74); l2.position.set(-.9, t.F.y / 2, .3); g.add(l2);
        const l3 = S.label('HL：斜边 + 直角边 + 直角', '#2f6b41', .8); l3.position.set(t.E.x / 2, -1.2, .3); g.add(l3);
        S.root.add(g);
        ctx.setReadout(1, '斜边', st.d.toFixed(2) + ' cm');
        ctx.setReadout(2, '直角边', st.e.toFixed(2) + ' cm');
        ctx.setHint('两个直角三角形，斜边相等、一条直角边相等、还有一个直角——由 HL 判定全等。HL 就是 SAS 在直角情形下的特例。');
        buildFigureHL(t);
        S.setFitPts([O, P, Q]); S.fit([O, P, Q]);
      }

      function buildSSA() {
        const r = ssaSolutions();
        const g = new ctx.THREE.Group();
        const colors = [COPPER, PURPLE];
        const offs = [{ x: 0, y: 0 }, { x: 0, y: -9 }];
        r.sols.forEach((sol, i) => {
          const o = offs[i] || { x: 0, y: -9 * i };
          const col = colors[i] || GREY;
          const D = { x: sol.D.x + o.x, y: sol.D.y + o.y };
          const E = { x: sol.E.x + o.x, y: sol.E.y + o.y };
          const F = { x: sol.F.x + o.x, y: sol.F.y + o.y };
          /* ② 先出解①，③ 再出解② */
          if (i === 0 ? st.reveal < 2 : st.reveal < 3) return;
          g.add(S.fill([D, E, F], col, .16));
          g.add(S.edge(D, E, .08, col)); g.add(S.edge(D, F, .08, col)); g.add(S.edge(E, F, .08, col));
          g.add(S.dot(D, col, .3)); g.add(S.dot(E, col, .3)); g.add(S.dot(F, col, .3));
          const tag = S.label(i === 0 ? '解①' : '解②', i === 0 ? '#8a6238' : '#6a5c92', .82);
          tag.position.set(D.x - 1.1, D.y + .7, .3); g.add(tag);
          const ang = S.label('∠' + Math.round(sol.angE) + '°', '#6d7f96', .7);
          ang.position.set(E.x, E.y - .8, .3); g.add(ang);
        });
        /* ① 已知：角 θ、对边 d、邻边 e（非夹角） */
        if (st.reveal >= 1 && r.sols.length) {
          const lk = S.label('已知：∠θ = ' + st.angD + '°（非夹角）、对边 d = ' + st.d.toFixed(1) + '、邻边 e = ' + st.e.toFixed(1), '#2f6b41', .64);
          lk.position.set(0, 1.6, .3); g.add(lk);
        }
        /* ④ 结论 */
        if (st.reveal >= 4 && r.sols.length) {
          const lz = S.label(r.sols.length > 1
            ? '两个解形状不同 ⇒ SSA 不能判定全等'
            : '这个 SSA 恰好只有一个解，但它仍不能作为判定方法',
            r.sols.length > 1 ? '#c6372d' : '#8a6238', .72);
          lz.position.set(0, -1.2, .3); g.add(lz);
        }
        if (!r.sols.length) {
          const s = S.label('边不够长，做不出三角形', '#c6372d', .9);
          s.position.set(0, 0, .3); g.add(s);
        }
        S.root.add(g);
        ctx.setReadout(1, '对边 d', st.d.toFixed(2) + ' cm');
        ctx.setReadout(2, '解的个数', r.sols.length === 0 ? '无解' : r.sols.length + ' 个');
        ctx.setHint(r.sols.length > 1
          ? '同样的「两边 + 一个非夹角」，画出了两个形状不同的三角形——所以 SSA 不能判定全等。'
          : (r.sols.length === 1
            ? '这个 SSA 恰好只有一个解（已知角对着较长的边），但 SSA 本身不能作为判定依据——换个数据就出两个解。'
            : '边太短，一个三角形也做不出来——这正是 SSA 的反例。'));
        buildFigureSSA(r);
        const pts = [];
        r.sols.forEach((sol, i) => {
          const o = offs[i] || { x: 0, y: -9 * i };
          pts.push({ x: sol.D.x + o.x, y: sol.D.y + o.y }, { x: sol.E.x + o.x, y: sol.E.y + o.y }, { x: sol.F.x + o.x, y: sol.F.y + o.y });
        });
        if (!pts.length) pts.push({ x: -3, y: -3 }, { x: 3, y: 3 });
        S.setFitPts(pts); S.fit(pts);
      }

      function buildFigureSSA(r) {
        const plates = [], marks = [], labels = [];
        const offs = [{ x: 0, y: 0 }, { x: 0, y: -9 }];
        r.sols.forEach((sol, i) => {
          const o = offs[i] || { x: 0, y: -9 * i };
          const D = { x: sol.D.x + o.x, y: sol.D.y + o.y }, E = { x: sol.E.x + o.x, y: sol.E.y + o.y }, F = { x: sol.F.x + o.x, y: sol.F.y + o.y };
          plates.push(TRI.M.plate([[D.x, D.y], [E.x, E.y], [F.x, F.y]], i === 0 ? 'copper' : 'purple'));
          marks.push(TRI.M.line(D, E, i === 0 ? 'copper' : 'purple', { width: 1.5 }));
          marks.push(TRI.M.line(D, F, i === 0 ? 'copper' : 'purple', { width: 1.5 }));
          marks.push(TRI.M.line(E, F, i === 0 ? 'copper' : 'purple', { width: 1.5 }));
          labels.push(TRI.M.label(D, i === 0 ? '解①' : '解②', i === 0 ? 'copper' : 'purple', { size: 10, dx: -11, dy: 8 }));
        });
        ctx.setFigure(ISO.flat({
          width: 300, height: 210, plates, marks, labels,
          caption: r.sols.length > 1 ? '同样的条件，两个解' : (r.sols.length ? '只有一个解' : '无解')
        }));
      }
      function buildFigureHL(t) {
        const plates = [TRI.M.plate([[0, 0], [t.E.x, 0], [0, t.F.y]], 'copper')];
        const marks = [
          TRI.M.line({ x: 0, y: 0 }, { x: t.E.x, y: 0 }, 'copper', { width: 1.6 }),
          TRI.M.line({ x: 0, y: 0 }, { x: 0, y: t.F.y }, 'copper', { width: 1.6 }),
          TRI.M.line({ x: t.E.x, y: 0 }, { x: 0, y: t.F.y }, 'copper', { width: 1.6 }),
          TRI.M.right({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, 'green')
        ];
        ctx.setFigure(ISO.flat({
          width: 300, height: 210, plates, marks,
          labels: [TRI.M.label({ x: t.E.x / 2, y: -0.5 }, '斜边 ' + st.d.toFixed(1), 'hi', { size: 11 })],
          caption: 'HL：斜边 + 直角边 + 直角 ⇒ 全等'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            st.angD = parseFloat(all.angD); st.d = parseFloat(all.d); st.e = parseFloat(all.e);
            if (id === 'mode') st.mode = String(all.mode);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          if (st.mode === 'HL') {
            return [
              {
                title: '① 先确认是直角三角形',
                text: 'HL 只能用在直角三角形上，两个三角形<b>必须都是直角</b>。这是 HL 与 SSA 最大的区别——普通三角形里没有「斜边」可言。',
                eq: '∠A = ∠D = 90°'
              },
              {
                title: '② 斜边相等',
                text: '<b>斜边</b>是<b>直角所对的边</b>，不是随便哪条边。在直角三角形里，它是最长边。',
                eq: 'BC = EF'
              },
              {
                title: '③ 再有一条直角边相等',
                text: '斜边 + 一条直角边 + 两个直角，就凑齐了 SAS 的<b>两边及其夹角</b>（夹角就是那个直角）。<br>所以 <b>HL 就是 SAS 在直角情形下的特例</b>。',
                eq: 'AC = DF　⇒　△ABC ≌ △DEF'
              },
              {
                title: '④ 所以 HL 是判定方法',
                text: '因为条件<b>永远</b>足够，所以 HL 算作判定方法；而 SSA 只能「有时候够用」，就不能当判定。<br>课本只认 SSS、SAS、ASA、AAS、HL 这五个。',
                eq: 'HL ✓ 判定方法'
              }
            ];
          }
          const r = ssaSolutions();
          return [
            {
              title: '① 已知的是两边和一个非夹角',
              text: '角 θ 在 D，对边 d 与邻边 e 给定——但 <b>θ 不在这两条边中间</b>。<br>这跟 SAS 只差一个位置：SAS 的角是<b>夹角</b>，这里的角是<b>非夹角</b>。',
              eq: '∠D = θ（对边 d 的对角）, d, e'
            },
            {
              title: '② 解出角 E',
              text: '由正弦定理 sinE = e·sinθ / d。<br>若 e·sinθ > d，连一个解都做不出来；若 ≤ d，E 有<b>两个</b>可能的取值（E 与 180° − E）。',
              eq: 'sinE = ' + (st.e * Math.sin(st.angD * Math.PI / 180) / st.d).toFixed(3)
            },
            {
              title: r.sols.length > 1 ? '③ 两个解，两个形状' : (r.sols.length ? '③ 只有一个解' : '③ 无解'),
              text: r.sols.length > 1
                ? '解① 和解② 用的条件<b>完全一样</b>，形状却不同——所以光靠 SSA 判不了全等。<br>这就是 SSA 的<b>反例</b>。'
                : (r.sols.length ? '这次恰好只有一个解，但 SSA <b>有时能、有时不能</b>，不能作为判定依据。<br>判定方法的条件必须<b>永远</b>成立。' : '已知边太短，压根做不出三角形——这是另一种反例。'),
              eq: r.sols.length > 1 ? 'SSA ✗ 同样条件，两个形状' : (r.sols.length ? '本例只有一个解，但 SSA ✗ 不是判定方法' : 'SSA ✗ 无解')
            },
            {
              title: '④ 所以 SSA 被排除在判定之外',
              text: '因为 SSA 只是「<b>有时候</b>够用」，证明题里不能赌它这次够用。<br>课本只认 SSS、SAS、ASA、AAS、HL 这五个判定方法。',
              eq: 'SSA ✗ 不是判定方法'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('SSA 的关键是看角对着的边是不是较长那条'); },
        reset() { st.mode = 'SSA'; st.angD = 25; st.d = 6; st.e = 8; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) { if (p && p.mode) { st.mode = p.mode; build(); } }
      };
      window.__scene = api;
      return api;
    }
  };
})();
