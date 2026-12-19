/* ============================================================
   三角形三边关系 —— 场景模块
   ------------------------------------------------------------
   模型：两条边 a、b 铰接在 O 点，夹角 θ；第三边 c 是两个自由端之间的距离。
   c 随 θ 变化，取值范围是 |a-b| < c < a+b。
   把 c 也做成可调参数，就能直观看见：
     · c 太大（≥ a+b）→ 两条边伸直了也够不着，差一段红
     · c 太小（≤ |a-b|）→ 两条边叠到一起，长出来的部分画红
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { a: 5, b: 6, c: 9, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0;
      const O = { x: 0, y: 0 };

      function judge() {
        const { a, b, c } = st;
        const lo = Math.abs(a - b), hi = a + b;
        if (c >= hi - 1e-9) return { ok: false, kind: 'tooLong', lo, hi };
        if (c <= lo + 1e-9) return { ok: false, kind: 'tooShort', lo, hi };
        return { ok: true, kind: 'ok', lo, hi };
      }
      // 由三边求夹角（余弦定理）
      function theta() {
        const { a, b, c } = st;
        const cos = (a * a + b * b - c * c) / (2 * a * b);
        return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
      }

      function build() {
        S.clear();
        const j = judge();
        const th = j.ok ? theta() : (j.kind === 'tooLong' ? 180 : 0);
        const rad = th * Math.PI / 180;
        // A 在 +x 方向，OA = a；B 与 OA 成 θ，OB = b
        const A = { x: st.a, y: 0 };
        const B = { x: st.b * Math.cos(rad), y: st.b * Math.sin(rad) };
        const D = Math.hypot(A.x - B.x, A.y - B.y);   // 实际第三边长度

        const g = new ctx.THREE.Group();
        // 两条已知边
        g.add(S.edge(O, A, .1, BLUE));
        g.add(S.edge(O, B, .1, BLUE));
        g.add(S.dot(O, BLUE, .34)); g.add(S.dot(A, BLUE, .34)); g.add(S.dot(B, BLUE, .34));
        ['O', 'A', 'B'].forEach((n, i) => {
          const p = [O, A, B][i];
          const s = S.label(n, '#2b3a52', .9);
          s.position.set(p.x * 1.12, p.y * 1.12 + (i === 1 ? -0.6 : 0.6), .3);
          g.add(s);
        });
        // 第三边
        if (j.ok) {
          g.add(S.edge(A, B, .1, GREEN));
        } else {
          // 够不着：把 c 画在 B 的延长方向上，标出缺口
          const u = { x: (B.x - A.x) / (D || 1), y: (B.y - A.y) / (D || 1) };
          const C = { x: A.x + u.x * st.c, y: A.y + u.y * st.c };
          g.add(S.edge(A, C, .08, GREY, .5));
          const mid = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
          g.add(S.edge(B, C, .12, RED));
          const s = S.label('够不着', '#c6372d', .78);
          s.position.set(mid.x, mid.y + .7, .4); g.add(s);
          const s2 = S.label('差 ' + (st.c - D).toFixed(2), '#c6372d', .7);
          s2.position.set(mid.x, mid.y - .1, .4); g.add(s2);
        }
        S.root.add(g);

        // 读数
        ctx.setReadout(1, 'a + b', st.a.toFixed(2) + ' + ' + st.b.toFixed(2) + ' = ' + (st.a + st.b).toFixed(2));
        ctx.setReadout(2, '第三边 c', st.c.toFixed(2) + (j.ok ? '  成立' : '  不成立'));
        updateHint(j);
        buildFigure(j, th);
        S.setFitPts([O, A, B]);
        S.fit([O, A, B]);
        applyReveal();
      }

      function updateHint(j) {
        const { a, b, c } = st;
        if (j.ok) {
          ctx.setHint('两边之和 ' + (a + b).toFixed(2) + ' > 第三边 ' + c.toFixed(2) + '，差 ' + ((a + b) - c).toFixed(2) + '，三角形合得拢。');
        } else if (j.kind === 'tooLong') {
          ctx.setHint('两边之和 ' + (a + b).toFixed(2) + ' ≤ 第三边 ' + c.toFixed(2) + '，两条边伸直了也够不着，构不成三角形。');
        } else {
          ctx.setHint('第三边 ' + c.toFixed(2) + ' ≤ |a − b| = ' + j.lo.toFixed(2) + '，两条边叠起来还多出一截，构不成三角形。');
        }
      }

      function buildFigure(j, th) {
        const rad = th * Math.PI / 180;
        const A = { x: st.a, y: 0 }, B = { x: st.b * Math.cos(rad), y: st.b * Math.sin(rad) };
        const plates = [TRI.M.plate([[0, 0], [A.x, A.y], [B.x, B.y]], j.ok ? 'blue' : 'lo')];
        const marks = [], labels = [];
        marks.push(TRI.M.line({ x: 0, y: 0 }, A, 'blue', { width: 1.6 }));
        marks.push(TRI.M.line({ x: 0, y: 0 }, B, 'blue', { width: 1.6 }));
        if (j.ok) marks.push(TRI.M.line(A, B, 'green', { width: 2.2 }));
        labels.push(TRI.M.label(A, st.a.toFixed(1), 'hi', { size: 11, dx: 10, dy: 4 }));
        labels.push(TRI.M.label(B, st.b.toFixed(1), 'hi', { size: 11, dx: -10, dy: 4 }));
        labels.push(TRI.M.label({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, st.c.toFixed(1), j.ok ? 'green' : 'red', { size: 11 }));
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: j.ok ? ('三边成立：' + st.a.toFixed(1) + '、' + st.b.toFixed(1) + '、' + st.c.toFixed(1))
                        : ('构不成：c = ' + st.c.toFixed(1))
        }));
      }

      function applyReveal() {
        // 这一课的结论由「能不能合拢」直接给出，揭示只负责让提示语跟着走
        const j = judge();
        if (st.reveal >= 2) updateHint(j);
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) { st.a = parseFloat(all.a); st.b = parseFloat(all.b); st.c = parseFloat(all.c); }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const j = judge();
          const { a, b, c } = st;
          return [
            {
              title: '先看最长的那条边',
              text: '三边关系里，只有可能出问题的是「较短两边之和」和「最长边」这一对。',
              eq: '短边之和 > 最长边'
            },
            {
              title: '把两条短边折起来',
              text: '两条短边铰接在一起，夹角从 0 变到 180°，两个自由端之间的距离最短是 |a − b|，最长是 a + b。',
              eq: '|a − b| < c < a + b'
            },
            {
              title: j.ok ? '当前的三边在范围内' : '当前的三边不在范围内',
              text: j.ok
                ? '两边之和 ' + (a + b).toFixed(2) + ' 大于第三边 ' + c.toFixed(2) + '，合得拢，能构成三角形。'
                : (j.kind === 'tooLong'
                  ? '两边之和 ' + (a + b).toFixed(2) + ' 反而不大于第三边 ' + c.toFixed(2) + '，够不着，构不成。'
                  : '第三边 ' + c.toFixed(2) + ' 小于两边之差 ' + j.lo.toFixed(2) + '，多出一截，构不成。'),
              eq: j.ok ? (a + b).toFixed(2) + ' > ' + c.toFixed(2) + ' ✓' : '✗'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('三边关系用滑杆看最清楚'); },
        reset() { st.a = 5; st.b = 6; st.c = 9; st.reveal = 0; build(); },
        fit() { S.fit([O, { x: st.a, y: 0 }, { x: st.b, y: st.b }]); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {}
      };
      window.__scene = api;
      return api;
    }
  };
})();
