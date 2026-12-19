/* ============================================================
   多边形内角和 —— 场景模块
   ------------------------------------------------------------
   结论：n 边形内角和 = (n − 2) × 180°；外角和 = 360°（恒定）。
   模型：
     · 拖「边数」看内角和怎么变；
     · 拖「顶点滑动」把正多边形拉歪 —— 形状变了，内角和一步不变，
       这正是「内角和只与边数有关」的直观理由；
     · 切「证法」看两条路：分割法（对角线）与外角法。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { n: 6, tilt: 0, mode: 'diag', arc: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      /* ---------- 几何 ---------- */
      function vertices(n, tilt) {
        const R = 4.4, V = [];
        for (let i = 0; i < n; i++) {
          const a = (90 + i * 360 / n) * DEG + (i === 0 ? tilt * DEG : 0);
          V.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
        }
        return V;
      }
      /** 顶点 i 的内角（真算，不是套公式） */
      function innerAngle(V, i) {
        const n = V.length, p = V[i];
        const a = V[(i - 1 + n) % n], b = V[(i + 1) % n];
        const v1x = a.x - p.x, v1y = a.y - p.y, v2x = b.x - p.x, v2y = b.y - p.y;
        const m = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) || 1;
        const d = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / m));
        return Math.acos(d) / DEG;
      }
      function innerAngles(V) { return V.map((_, i) => innerAngle(V, i)); }
      function exteriorAngles(V) { return innerAngles(V).map(a => 180 - a); }

      function build() {
        S.clear();
        if (st.mode === 'roll') { buildRoll(); return; }
        const n = st.n;
        const V = vertices(n, st.tilt);
        const inA = innerAngles(V);
        const exA = exteriorAngles(V);
        const sumIn = inA.reduce((a, b) => a + b, 0);
        const sumEx = exA.reduce((a, b) => a + b, 0);
        const formula = (n - 2) * 180;

        const g = new ctx.THREE.Group();
        g.add(S.fill(V, BLUE, .14));
        for (let i = 0; i < n; i++) g.add(S.edge(V[i], V[(i + 1) % n], .085, BLUE));

        /* 顶点与编号 */
        V.forEach((p, i) => {
          g.add(S.dot(p, BLUE, .3));
          const s = S.label(String(i + 1), '#2b3a52', .72);
          const u = { x: p.x / 4.4, y: p.y / 4.4 };
          s.position.set(p.x + u.x * .85, p.y + u.y * .85, .3);
          g.add(s);
        });

        if (st.mode === 'diag') {
          if (st.reveal >= 1) {
            for (let i = 2; i <= n - 2; i++) g.add(S.edge(V[0], V[i], .055, GREEN, .95));
            for (let i = 1; i <= n - 2; i++) g.add(S.dot(V[i], GREEN, .24));
            const lp = S.label('分成 ' + (n - 2) + ' 个三角形', '#2f6b41', .74);
            lp.position.set(0, -5.3, .3); g.add(lp);
          }
          if (st.reveal >= 2 && n >= 3) {
            /* 顶点 1 处的内角画弧 */
            const p = V[0], a = V[n - 1], b = V[1];
            const r0 = Math.atan2(a.y - p.y, a.x - p.x), r1 = Math.atan2(b.y - p.y, b.x - p.x);
            let span = r1 - r0;
            while (span <= 0) span += Math.PI * 2;
            const rr = 1.15;
            let prev = null;
            for (let i = 0; i <= 24; i++) {
              const a2 = r0 + span * i / 24;
              const q = { x: p.x + Math.cos(a2) * rr, y: p.y + Math.sin(a2) * rr };
              if (prev) g.add(S.edge(prev, q, .05, RED));
              prev = q;
            }
            const la = S.label('内角 ' + inA[0].toFixed(1) + '°', '#c6372d', .68);
            la.position.set(p.x, p.y - 1.6, .3);
            g.add(la);
          }
          if (st.reveal >= 3) {
            const lp = S.label('内角和 = ' + (n - 2) + ' × 180° = ' + formula + '°', '#6a5c92', .74);
            lp.position.set(0, 5.4, .3); g.add(lp);
          }
          if (st.reveal >= 4) {
            for (let i = 0; i < n; i++) {
              const p = V[i], prev = V[(i - 1 + n) % n];
              const e = { x: p.x + (p.x - prev.x) * .5, y: p.y + (p.y - prev.y) * .5 };
              g.add(S.edge(p, e, .045, COPPER, .9));
            }
            const lp = S.label('外角和 = 360°（恒定）', '#a67c4c', .74);
            lp.position.set(0, -5.9, .3); g.add(lp);
          }
        } else {
          if (st.reveal >= 1) {
            for (let i = 0; i < n; i++) {
              const p = V[i], prev = V[(i - 1 + n) % n];
              const e = { x: p.x + (p.x - prev.x) * .5, y: p.y + (p.y - prev.y) * .5 };
              g.add(S.edge(p, e, .05, COPPER));
            }
            const lp = S.label('每个外角与相邻内角互补', '#a67c4c', .74);
            lp.position.set(0, 5.4, .3); g.add(lp);
          }
          if (st.reveal >= 2) {
            for (let i = 0; i < n; i++) {
              const p = V[i];
              const s = S.label(exA[i].toFixed(0) + '°', '#a67c4c', .6);
              const u = { x: p.x / 4.4, y: p.y / 4.4 };
              s.position.set(p.x + u.x * 1.7, p.y + u.y * 1.7, .3);
              g.add(s);
            }
          }
          if (st.reveal >= 3) {
            const lp = S.label('n × 180° − 内角和 = ' + (n * 180) + '° − ' + formula + '° = 360°', '#6a5c92', .72);
            lp.position.set(0, -5.4, .3); g.add(lp);
          }
          if (st.reveal >= 4) {
            for (let i = 2; i <= n - 2; i++) g.add(S.edge(V[0], V[i], .05, GREEN, .9));
            const lp = S.label('反过来：内角和 = (n − 2) × 180°', '#2f6b41', .74);
            lp.position.set(0, -6.0, .3); g.add(lp);
          }
        }
        S.root.add(g);

        /* 两个和都是"逐个角加起来"真算的 */
        ctx.setReadout(1, '内角和（逐个加起来）', sumIn.toFixed(1) + '°');
        ctx.setReadout(2, '外角和（逐个加起来）', sumEx.toFixed(1) + '°');
        ctx.setMode(st.mode === 'diag' ? '多边形内角和 · 分割法' : '多边形内角和 · 外角法');
        ctx.setPill(st.tilt > 0.5
          ? '形状已经拉歪，内角和还是 ' + formula + '°'
          : '拖「顶点滑动」把多边形拉歪试试');
        ctx.setHint(st.mode === 'diag'
          ? '从一个顶点出发的对角线把 n 边形分成 <b>n − 2</b> 个三角形，每个三角形内角和 180°，所以内角和 = (n − 2) × 180° = ' + formula + '°。'
          : '每个外角与相邻的内角互补，一共有 n 对，共 n × 180°；减去内角和 (n − 2) × 180°，剩下 <b>360°</b>——不管几边形都一样。');
        buildFigure(V, n, formula, exA, st.mode);
        S.setFitPts([{ x: -5.4, y: -6.4 }, { x: 5.4, y: 6.2 }]);
        S.fit([{ x: -5.4, y: -6.4 }, { x: 5.4, y: 6.2 }]);
      }

      function buildFigure(V, n, formula, exA, mode) {
        const plates = [TRI.M.plate(V.map(p => [p.x, p.y]), 'blue')];
        const marks = [];
        const labels = [];
        for (let i = 0; i < n; i++) marks.push(TRI.M.line(V[i], V[(i + 1) % n], 'blue', { width: 1.6 }));
        for (let i = 0; i < n; i++) marks.push(TRI.M.dot(V[i], 'hi', 2.8));

        if (mode === 'diag') {
          for (let i = 2; i <= n - 2; i++) marks.push(TRI.M.line(V[0], V[i], 'green', { width: 1.2 }));
          labels.push(TRI.M.label(V[0], '1', 'hi', { size: 10, dx: 8, dy: -6 }));
        } else {
          for (let i = 0; i < n; i++) {
            const p = V[i], prev = V[(i - 1 + n) % n];
            const e = { x: p.x + (p.x - prev.x) * .45, y: p.y + (p.y - prev.y) * .45 };
            marks.push(TRI.M.line(p, e, 'copper', { width: 1.2 }));
          }
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: mode === 'diag'
            ? 'n 边形 → n − 2 个三角形 → 内角和 ' + formula + '°'
            : 'n 个外角各补一个内角 → 外角和 360°'
        }));
      }

      /* ---------- ★ 外角和模型：正 n 边形的外切圆 ----------
         每个外角 = 相邻两条切线之间的圆心角 = 360/n°；
         n 段弧正好把一整圈填满 —— 这就是「外角和 = 360°」。 */
      function buildRoll() {
        const n = st.n;
        const step = 360 / n;
        const Rt = 2.4;                                   // 外切圆半径
        const Rv = Rt / Math.cos(180 / n * DEG);             // 顶点到圆心的距离
        const V = [], T = [];
        for (let i = 0; i < n; i++) {
          const av = (90 + (i + .5) * step) * DEG;
          const at = (90 + i * step) * DEG;
          V.push({ x: Math.cos(av) * Rv, y: Math.sin(av) * Rv });
          T.push({ x: Math.cos(at) * Rt, y: Math.sin(at) * Rt });
        }
        const g = new ctx.THREE.Group();
        /* 外切圆 */
        const circ = [];
        for (let i = 0; i <= 96; i++) { const a = i * 3.75 * DEG; circ.push({ x: Math.cos(a) * Rt, y: Math.sin(a) * Rt }); }
        for (let i = 0; i < circ.length - 1; i++) g.add(S.edge(circ[i], circ[i + 1], .035, GREY, .85));
        /* 正 n 边形 */
        g.add(S.fill(V, BLUE, .12));
        for (let i = 0; i < n; i++) g.add(S.edge(V[i], V[(i + 1) % n], .08, BLUE));
        T.forEach(t => g.add(S.dot(t, GREY, .15)));
        /* 外角弧：第 i 段是切点 T_i → T_{i+1}，长度就是那个外角 */
        const shown = Math.round(st.arc * n);
        for (let i = 0; i < shown; i++) {
          const a0 = Math.atan2(T[i].y, T[i].x);
          const span = step * DEG;
          let prev = null;
          for (let k = 0; k <= 16; k++) {
            const a = a0 + span * k / 16;
            const q = { x: Math.cos(a) * (Rt - .14), y: Math.sin(a) * (Rt - .14) };
            if (prev) g.add(S.edge(prev, q, .07, RED));
            prev = q;
          }
        }
        /* 顶点编号 */
        V.forEach((p, i) => {
          const s = S.label(String(i + 1), '#2b3a52', .66);
          const u = { x: p.x / Rv, y: p.y / Rv };
          s.position.set(p.x + u.x * .5, p.y + u.y * .5, .3);
          g.add(s);
        });
        if (st.reveal >= 1 && shown >= 1) {
          const mid = (90 + .5 * step) * DEG;
          const lp = S.label('外角 = ' + (360 / n).toFixed(1) + '°', '#c6372d', .74);
          lp.position.set(Math.cos(mid) * (Rt + 1.0), Math.sin(mid) * (Rt + 1.0), .3);
          g.add(lp);
        }
        if (st.reveal >= 2) {
          const lp2 = S.label(shown + ' 个外角 = ' + (shown * 360 / n).toFixed(0) + '°', '#8a6238', .72);
          lp2.position.set(0, -Rt - 1.3, .3); g.add(lp2);
        }
        if (st.reveal >= 3) {
          const lp3 = S.label('n 个外角 = ' + n + ' × ' + (360 / n).toFixed(1) + '° = 360°', '#2f6b41', .78);
          lp3.position.set(0, Rt + 1.55, .3); g.add(lp3);
        }
        S.root.add(g);

        ctx.setReadout(1, '每个外角', (360 / n).toFixed(2) + '°');
        ctx.setReadout(2, '已累计的外角和', (shown * 360 / n).toFixed(0) + '°');
        ctx.setMode('多边形外角和 · 外切圆模型');
        ctx.setPill(shown >= n ? 'n 段弧正好填满一整圈 ⇒ 360°' : '拖「外角弧进度」把 n 段弧一条条画出来');
        ctx.setHint('正 n 边形的外切圆上，相邻两条切线之间的<b>圆心角</b>正好是这个顶点的<b>外角</b>：' + (360 / n).toFixed(1) + '°。<br>n 段弧把一整圈填满，所以 <b>外角和 = 360°</b>——不管几边形。');
        buildFigureRoll(V, T, Rt, n, shown);
        S.setFitPts([{ x: -5.2, y: -4.6 }, { x: 5.2, y: 4.8 }]);
        S.fit([{ x: -5.2, y: -4.6 }, { x: 5.2, y: 4.8 }]);
      }

      function buildFigureRoll(V, T, Rt, n, shown) {
        const plates = [TRI.M.plate(V.map(p => [p.x, p.y]), 'blue')];
        const marks = [];
        const labels = [];
        for (let i = 0; i < n; i++) marks.push(TRI.M.line(V[i], V[(i + 1) % n], 'blue', { width: 1.7 }));
        for (let i = 0; i < shown; i++) {
          const a0 = Math.atan2(T[i].y, T[i].x), span = (360 / n) * DEG;
          marks.push(TRI.M.line({ x: Math.cos(a0) * Rt, y: Math.sin(a0) * Rt },
            { x: Math.cos(a0 + span) * Rt, y: Math.sin(a0 + span) * Rt }, 'red', { width: 2.4 }));
        }
        labels.push(TRI.M.label(V[0], '1', 'hi', { size: 11, dx: 8, dy: -7 }));
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: 'n 段外角弧填满一整圈 ⇒ 外角和 = 360°'
        }));
      }
      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.n != null) st.n = Math.max(3, Math.min(12, Math.round(parseFloat(all.n))));
            if (all.tilt != null) st.tilt = parseFloat(all.tilt);
            if (all.mode) st.mode = String(all.mode);
            if (all.arc != null) st.arc = Math.max(0, Math.min(1, parseFloat(all.arc)));
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const n = st.n, formula = (n - 2) * 180;
          if (st.mode === 'roll') {
            return [
              {
                title: '① 给正 n 边形画上外切圆',
                text: '圆与每条边相切于一点（切点）。从<b>同一个顶点</b>向圆引出的两条切线，和圆心连成一个三角形——这个三角形是<b>等腰</b>的。',
                eq: '各边与圆相切'
              },
              {
                title: '② 外角 = 相邻切点间的圆心角',
                text: '在那个等腰三角形里，两个底角相等，而顶角（就是多边形的<b>外角</b>）与圆心角<b>互补</b>。<br>所以外角 = 180° − 圆心角 = <b>圆心角</b>本身。',
                eq: '外角 = 相邻切点间的圆心角 = 360/n°'
              },
              {
                title: '③ n 段弧填满一整圈',
                text: '每个顶点对应一段弧，n 段弧把外切圆<b>正好分完一圈</b>（拖「外角弧进度」看它们一条条画出来）。<br>一圈是 360°，所以 <b>外角和 = 360°</b>，与边数无关。',
                eq: 'n × (360/n)° = 360°'
              }
            ];
          }
          if (st.mode === 'diag') {
            return [
              {
                title: '① 从一个顶点出发的对角线',
                text: '在 n 边形的一个顶点向<b>非相邻</b>的顶点连线，可以把它切成 <b>n − 2</b> 个三角形。<br>数一数：从一个顶点出发能画 n − 3 条对角线，把多边形分成 n − 2 块。',
                eq: 'n 边形 → n − 2 个三角形'
              },
              {
                title: '② 每个三角形内角和 180°',
                text: '这 n − 2 个三角形，把原多边形的 n 个内角<b>不重不漏</b>地分完了——所以它们的内角加起来，正好就是多边形的内角和。',
                eq: '(n − 2) 个 180°'
              },
              {
                title: '③ 内角和只与边数有关',
                text: '所以 n 边形的内角和是 (n − 2) × 180°。<br>注意它<b>跟形状没关系</b>：把多边形拉歪、压扁，内角和一步都不变——变的是每个内角的大小，不是它们的和。',
                eq: '内角和 = (n − 2) × 180° = ' + formula + '°'
              },
              {
                title: '④ 外角和恒为 360°',
                text: '每个外角与相邻的内角互补（和为 180°），n 个顶点共 n × 180°。减去内角和 (n − 2) × 180°，剩下的就是外角和：<br>n × 180° − (n − 2) × 180° = <b>360°</b>。<br>所以不管几边形，外角和永远是 360°——绕一圈回到原点。',
                eq: '外角和 = 360°（恒定）'
              }
            ];
          }
          return [
            {
              title: '① 外角和相邻内角互补',
              text: '把每一边的<b>延长线</b>画出来，在每个顶点就得到一个<b>外角</b>。外角与相邻的内角合起来是一个平角，所以两者之和是 180°。',
              eq: '内角 + 外角 = 180°'
            },
            {
              title: '② n 对互补角一共 n × 180°',
              text: 'n 个顶点，就有 n 对（内角 + 外角），加起来是 n × 180°。',
              eq: 'n × 180°'
            },
            {
              title: '③ 减去内角和，外角和是 360°',
              text: 'n × 180° 减去内角和 (n − 2) × 180°，剩下 <b>360°</b>——<b>与 n 无关</b>。',
              eq: 'n×180° − (n−2)×180° = 360°'
            },
            {
              title: '④ 回头看内角和',
              text: '两条路殊途同归：分割法给出内角和 (n − 2) × 180°，外角法给出外角和 360°。<br>把它们合起来还能倒推出内角和公式。',
              eq: '内角和 = (n − 2) × 180° = ' + formula + '°'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('拖「顶点滑动」——形状变了，内角和不变') },
        reset() { st.n = 6; st.tilt = 0; st.mode = 'diag'; st.arc = 0; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.n != null) st.n = Math.round(parseFloat(p.n));
          if (p.tilt != null) st.tilt = parseFloat(p.tilt);
          if (p.mode) st.mode = p.mode;
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
