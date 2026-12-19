/* ============================================================
   三角形全等的判定 —— 场景模块
   ------------------------------------------------------------
   契约:
     window.COURSE_SCENE.create(ctx) → {
       start(), onParam(id, value, all), setReveal(i), togglePlay(),
       toggleMeasure(), reset(), fit(), zoom(k), applyPreset(p)
     }
   ctx 提供: canvas, THREE, course, setReadout, setHint, setMode,
             setPill, setPreset, toast

   几何约定:
     △ABC   边 a=BC  b=CA  c=AB,角 A/B/C
     △DEF   边 d=EF  e=FD  f=DE,角 D/E/F
     对应关系 A↔D  B↔E  C↔F
   ============================================================ */
(function () {
  'use strict';

  const DEG = Math.PI / 180;
  const sin = (d) => Math.sin(d * DEG);
  const cos = (d) => Math.cos(d * DEG);

  window.COURSE_SCENE = {
    create(ctx) {
      const T = ctx.THREE;
      const canvas = ctx.canvas;

      /* ---------------- 渲染器 / 场景 / 相机 ---------------- */
      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setClearColor(0xf8f6f1, 1);

      const scene = new T.Scene();
      scene.background = new T.Color(0xf8f6f1);

      // 正交相机：保证「等比例」，长度即真实长度
      const camera = new T.OrthographicCamera(-13, 13, 13, -13, 0.1, 200);

      // 取景：按内容包围盒自动定视锥，图形永远不会跑到画布外。
      // 正交相机 → 「等比例」，边长即真实长度。
      function camParams(bbox) {
        const b = bbox || { minX: -8, maxX: 8, minY: -5, maxY: 5 };
        const r = canvas.parentElement.getBoundingClientRect();
        const aspect = Math.max(0.2, r.width / Math.max(1, r.height));
        const w = Math.max(1e-3, b.maxX - b.minX), h = Math.max(1e-3, b.maxY - b.minY);
        const need = Math.max(h, w / aspect) * 1.30 / (st.zoomK || 1);
        return { cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2, need, aspect };
      }
      function applyCam(c) {
        camera.top = c.need / 2; camera.bottom = -c.need / 2;
        camera.left = -c.need * c.aspect / 2; camera.right = c.need * c.aspect / 2;
        camera.position.set(c.cx, c.cy, 60);
        camera.lookAt(c.cx, c.cy, 0);
        camera.updateProjectionMatrix();
      }
      function fitTo(bbox) { const c = camParams(bbox); applyCam(c); return c; }
      function fitCamera() { fitTo(st.bbox); }

      scene.add(new T.AmbientLight(0xffffff, 1.55));
      const d1 = new T.DirectionalLight(0xffffff, 1.05); d1.position.set(6, 10, 22); scene.add(d1);
      const d2 = new T.DirectionalLight(0x6d7f96, 0.35); d2.position.set(-8, -6, 12); scene.add(d2);

      const root = new T.Group(); scene.add(root);
      const grid = new T.GridHelper(40, 40, 0xdde5ec, 0xeff1f4);
      grid.rotation.x = Math.PI / 2;   // GridHelper 默认在 XZ 平面，要转成我们的 XY 画板
      grid.position.z = -1.4;
      root.add(grid);

      /* ---------------- 工具：标签 ---------------- */
      function label(text, color, scale) {
        const pad = 12, fs = 46;
        const c = document.createElement('canvas');
        const g = c.getContext('2d');
        g.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
        const w = Math.ceil(g.measureText(text).width) + pad * 2;
        c.width = w; c.height = fs + pad * 2;
        const g2 = c.getContext('2d');
        g2.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
        g2.fillStyle = 'rgba(255,252,247,.92)';
        g2.strokeStyle = 'rgba(120,140,160,.35)'; g2.lineWidth = 3;
        const r = 14;
        g2.beginPath();
        g2.moveTo(r, 0); g2.arcTo(c.width, 0, c.width, c.height, r);
        g2.arcTo(c.width, c.height, 0, c.height, r); g2.arcTo(0, c.height, 0, 0, r);
        g2.arcTo(0, 0, c.width, 0, r); g2.closePath(); g2.fill(); g2.stroke();
        g2.fillStyle = color; g2.textBaseline = 'middle'; g2.textAlign = 'center';
        g2.fillText(text, c.width / 2, c.height / 2 + 2);
        const tex = new T.CanvasTexture(c);
        tex.colorSpace = T.SRGBColorSpace;
        const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
        const _r = canvas.parentElement.getBoundingClientRect();
        const _h = (30 * (scale || 1)) / Math.max(1, _r.height) * (camera.top - camera.bottom);
        spr.scale.set((c.width / c.height) * _h, _h, 1);
        spr.renderOrder = 10;
        return spr;
      }

      /* ---------------- 工具：三角形 ---------------- */
      // WebGL 的 linewidth 不生效，1px 线在投影上几乎看不见。
      // 所以每条边做成一条有厚度的窄带（真实几何体）。
      function edgeRibbon(p, q, width, color) {
        const len = Math.hypot(q.x - p.x, q.y - p.y);
        const m = new T.Mesh(
          new T.PlaneGeometry(len, width),
          new T.MeshBasicMaterial({ color, depthTest: false })
        );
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
        const m = new T.Mesh(
          new T.ShapeGeometry(shape),
          new T.MeshBasicMaterial({ color: fill, transparent: true, opacity: opacity == null ? .28 : opacity, depthWrite: false })
        );
        g.add(m);
        for (let i = 0; i < pts.length; i++) {
          g.add(edgeRibbon(pts[i], pts[(i + 1) % pts.length], 0.09, stroke));
        }
        g.userData.fillMesh = m;
        return g;
      }
      function vertexDots(pts, color) {
        const g = new T.Group();
        pts.forEach(p => {
          const d = new T.Mesh(new T.CircleGeometry(.38, 24), new T.MeshBasicMaterial({ color, depthTest: false }));
          d.position.set(p.x, p.y, .05); d.renderOrder = 6; g.add(d);
        });
        return g;
      }
      function sideMark(p, q, color) {
        // 边上等号标记（两条短横杠）
        const g = new T.Group();
        const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        const dx = q.x - p.x, dy = q.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (const s of [-0.42, 0.42]) {
          const m = new T.Mesh(new T.PlaneGeometry(0.95, 0.16), new T.MeshBasicMaterial({ color, depthTest: false }));
          m.position.set(mx + nx * s, my + ny * s, .06);
          m.rotation.z = Math.atan2(dy, dx);
          m.renderOrder = 7; g.add(m);
        }
        return g;
      }
      function angleMark(p, q, r, color, radius) {
        // 顶角 p，两条边 p→q / p→r，画一段圆弧
        const a1 = Math.atan2(q.y - p.y, q.x - p.x);
        const a2 = Math.atan2(r.y - p.y, r.x - p.x);
        let d = a2 - a1;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        const R = radius || 1.15;
        const pts = [];
        const N = 24;
        for (let i = 0; i <= N; i++) {
          const a = a1 + d * (i / N);
          pts.push(new T.Vector3(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, .06));
        }
        const line = new T.Line(new T.BufferGeometry().setFromPoints(pts),
          new T.LineBasicMaterial({ color, depthTest: false }));
        line.renderOrder = 7;
        return line;
      }

      /* ---------------- 状态 ---------------- */
      const st = {
        crit: 'SSS', angA: 55, angB: 70, sideC: 7.2, sideB: 6.4, zoomK: 1, bbox: null,
        measure: false, reveal: 0, playing: false, preset: null,
        tri1: null, tri2: null, extra: []
      };
      const anims = [];

      function P(x, y, z) { return new T.Vector3(x, y, z == null ? 0 : z); }

      /* ---------------- 计算 ---------------- */
      function compute() {
        const A = st.angA, B = st.angB;
        const C = 180 - A - B;
        const c = st.sideC;
        // 由正弦定理定出另两条边（c 是 AB，A/B/C 是角）
        const k = c / sin(C);
        const a = k * sin(A);   // BC
        const b = k * sin(B);   // CA
        const p1 = { A: P(0, 0), B: P(c, 0), C: P(b * cos(A), b * sin(A)) };
        const tri1 = { A: p1.A, B: p1.B, C: p1.C, a, b, c, angA: A, angB: B, angC: C };
        return tri1;
      }

      // 由「两边 + 夹角」构造一个三角形：DE = f, DF = e, 角 D
      function buildFromSAS(e, f, angD) {
        return { D: P(0, 0), E: P(f, 0), F: P(e * cos(angD), e * sin(angD)) };
      }
      // 由「三边」构造：DE = f, DF = e, EF = d（取同向解）
      function buildFromSSS(e, f, d) {
        const cosD = (e * e + f * f - d * d) / (2 * e * f);
        const D = Math.acos(Math.max(-1, Math.min(1, cosD))) / DEG;
        return buildFromSAS(e, f, D);
      }
      // 由「两角 + 夹边」构造：角 D、角 E、边 DE = f
      function buildFromASA(f, angD, angE) {
        const angF = 180 - angD - angE;
        const e = f * sin(angE) / sin(angF);   // FD
        return { D: P(0, 0), E: P(f, 0), F: P(e * cos(angD), e * sin(angD)), angF };
      }
      // 由「两角 + 对边」构造：角 D、角 E、边 EF = d
      function buildFromAAS(d, angD, angE) {
        const angF = 180 - angD - angE;
        const f = d * sin(angF) / sin(angD);   // DE
        const e = d * sin(angE) / sin(angD);   // FD
        return { D: P(0, 0), E: P(f, 0), F: P(e * cos(angD), e * sin(angD)), angF, f, e };
      }
      // SSA：已知 角 D（对边 d=EF）、边 d、边 e=FD → 可能两解
      function buildSSA(d, e, angD) {
        const s = e * sin(angD) / d;
        if (s > 1) return { solutions: [], reason: '已知边不够长，一个三角形也做不出来' };
        const E1 = Math.asin(s) / DEG;
        const out = [];
        const mk = (angE) => {
          const angF = 180 - angD - angE;
          if (angF <= 0) return null;
          const f = d * sin(angF) / sin(angD);
          return { D: P(0, 0), E: P(f, 0), F: P(e * cos(angD), e * sin(angD)), angD, angE, angF, d, e, f };
        };
        const s1 = mk(E1); if (s1) out.push(s1);
        const E2 = 180 - E1;
        if (E2 + angD < 180 - 1e-9) { const s2 = mk(E2); if (s2) out.push(s2); }
        return { solutions: out, E1 };
      }

      // 求把 (D,E,F) 刚性搬到 (A,B,C) 的变换（旋转 θ + 平移 t）
      function fitTransform(D, E, F, A, B, C) {
        const angDE = Math.atan2(E.y - D.y, E.x - D.x);
        const angAB = Math.atan2(B.y - A.y, B.x - A.x);
        const th = angAB - angDE;
        const rot = (p) => P(p.x * Math.cos(th) - p.y * Math.sin(th), p.x * Math.sin(th) + p.y * Math.cos(th), p.z);
        const D2 = rot(D);
        return { th, rot, t: P(A.x - D2.x, A.y - D2.y, 0) };
      }
      function applyTF(group, tf, off, extraRot) {
        group.position.set(tf.t.x + off.x, tf.t.y + off.y, off.z);
        group.rotation.z = tf.th + (extraRot || 0);
      }

      /* ---------------- 建模 ---------------- */
      // 内容包围盒：△ABC 固定，△DEF 随叠合进度换位置，SSA 的第二个解固定在下方
      function bboxOf(basePts, placed) {
        const pts = basePts.map(p => p.clone());
        const t2 = st.t2;
        if (t2) {
          if (placed) {
            const tf = fitTransform(t2.D, t2.E, t2.F, st.tri1.A, st.tri1.B, st.tri1.C);
            [t2.D, t2.E, t2.F].forEach(p => pts.push(tf.rot(p).add(tf.t)));
          } else {
            [t2.D, t2.E, t2.F].forEach(p => pts.push(p.clone().add(P(9.5, 0, 0))));
          }
        }
        (st.extra || []).forEach(e => {
          [e.sol.D, e.sol.E, e.sol.F].forEach(p => pts.push(p.clone().add(P(0, -8.5, 0))));
        });
        const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
        return { minX: Math.min(...xs) - 1.3, maxX: Math.max(...xs) + 1.3, minY: Math.min(...ys) - 1.3, maxY: Math.max(...ys) + 1.3 };
      }
      function clearModel() {
        anims.length = 0;
        while (root.children.length) {
          const c = root.children.pop();
          c.traverse && c.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
          });
        }
        root.add(grid);
      }

      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d;

      function build() {
        clearModel();
        const t1 = compute();
        st.tri1 = t1;

        const crit = st.crit;
        let t2 = null, ssa = null;
        if (crit === 'SSS') t2 = buildFromSSS(t1.b, t1.c, t1.a);
        else if (crit === 'SAS') t2 = buildFromSAS(t1.b, t1.c, t1.angA);
        else if (crit === 'ASA') t2 = buildFromASA(t1.c, t1.angA, t1.angB);
        else if (crit === 'AAS') t2 = buildFromAAS(t1.a, t1.angA, t1.angB);
        else if (crit === 'HL') {
          const e = t1.b, d = t1.a, f = Math.sqrt(Math.max(0, d * d - e * e));
          t2 = buildFromSAS(e, f, 90);
        } else if (crit === 'SSA') {
          ssa = buildSSA(t1.a, t1.b, t1.angA);
          t2 = ssa.solutions[0] || null;
        }
        st.t2 = t2; st.ssa = ssa;

        /* --- △ABC --- */
        const g1 = new T.Group();
        const m1 = triMesh([t1.A, t1.B, t1.C], BLUE, BLUE, .20);
        g1.add(m1);
        g1.add(vertexDots([t1.A, t1.B, t1.C], BLUE));
        ['A', 'B', 'C'].forEach((n, i) => {
          const p = [t1.A, t1.B, t1.C][i];
          const s = label(n, '#2b3a52', 0.95);
          const dir = new T.Vector3(p.x - (t1.B.x + t1.C.x + t1.A.x) / 3, p.y - (t1.B.y + t1.C.y + t1.A.y) / 3, 0).normalize();
          s.position.set(p.x + dir.x * 1.5, p.y + dir.y * 1.5, .3);
          g1.add(s);
        });
        root.add(g1);
        st.g1 = g1;

        /* --- △DEF --- */
        const g2 = new T.Group();
        if (t2) {
          const m2 = triMesh([t2.D, t2.E, t2.F], COPPER, COPPER, .20);
          g2.add(m2);
          g2.add(vertexDots([t2.D, t2.E, t2.F], COPPER));
          ['D', 'E', 'F'].forEach((n, i) => {
            const p = [t2.D, t2.E, t2.F][i];
            const s = label(n, '#8a6238', 0.95);
            const ctr = new T.Vector3((t2.D.x + t2.E.x + t2.F.x) / 3, (t2.D.y + t2.E.y + t2.F.y) / 3, 0);
            const dir = new T.Vector3(p.x - ctr.x, p.y - ctr.y, 0).normalize();
            s.position.set(p.x + dir.x * 1.5, p.y + dir.y * 1.5, .3);
            g2.add(s);
          });
          // 初始摆到右侧，方便看清「搬过来」
          g2.position.set(9.5, 0, 0.6);
        }
        root.add(g2);
        st.g2 = g2;

        /* --- SSA 的第二个解 --- */
        st.extra = [];
        if (ssa && ssa.solutions.length > 1) {
          const s2 = ssa.solutions[1];
          const g3 = new T.Group();
          g3.add(triMesh([s2.D, s2.E, s2.F], 0x8a7ab5, 0x8a7ab5, .16));
          g3.add(vertexDots([s2.D, s2.E, s2.F], 0x8a7ab5));
          ['D', 'E', 'F'].forEach((n, i) => {
            const p = [s2.D, s2.E, s2.F][i];
            const s = label(n, '#6a5c92', 0.9);
            const ctr = new T.Vector3((s2.D.x + s2.E.x + s2.F.x) / 3, (s2.D.y + s2.E.y + s2.F.y) / 3, 0);
            const dir = new T.Vector3(p.x - ctr.x, p.y - ctr.y, 0).normalize();
            s.position.set(p.x + dir.x * 1.5, p.y + dir.y * 1.5, .3);
            g3.add(s);
          });
          g3.position.set(0, -8.5, 0.3);
          root.add(g3);
          st.extra.push({ g: g3, sol: s2, color: 0x8a7ab5 });
        }

        /* --- 已知条件标记 --- */
        st.marks = [];
        const markSide = (g, p, q, color) => { const m = sideMark(p, q, color); g.add(m); st.marks.push(m); };
        const markAngle = (g, p, q, r, color) => { const m = angleMark(p, q, r, color); g.add(m); st.marks.push(m); };

        if (crit === 'SSS') {
          markSide(g1, t1.B, t1.C, GREEN); markSide(g1, t1.C, t1.A, GREEN); markSide(g1, t1.A, t1.B, GREEN);
          if (t2) { markSide(g2, t2.E, t2.F, GREEN); markSide(g2, t2.F, t2.D, GREEN); markSide(g2, t2.D, t2.E, GREEN); }
        } else if (crit === 'SAS') {
          markSide(g1, t1.C, t1.A, GREEN); markSide(g1, t1.A, t1.B, GREEN);
          markAngle(g1, t1.A, t1.B, t1.C, GREEN);
          if (t2) { markSide(g2, t2.F, t2.D, GREEN); markSide(g2, t2.D, t2.E, GREEN); markAngle(g2, t2.D, t2.E, t2.F, GREEN); }
        } else if (crit === 'ASA') {
          markAngle(g1, t1.A, t1.B, t1.C, GREEN); markAngle(g1, t1.B, t1.A, t1.C, GREEN);
          markSide(g1, t1.A, t1.B, GREEN);
          if (t2) { markAngle(g2, t2.D, t2.E, t2.F, GREEN); markAngle(g2, t2.E, t2.D, t2.F, GREEN); markSide(g2, t2.D, t2.E, GREEN); }
        } else if (crit === 'AAS') {
          markAngle(g1, t1.A, t1.B, t1.C, GREEN); markAngle(g1, t1.B, t1.A, t1.C, GREEN);
          markSide(g1, t1.B, t1.C, GREEN);
          if (t2) { markAngle(g2, t2.D, t2.E, t2.F, GREEN); markAngle(g2, t2.E, t2.D, t2.F, GREEN); markSide(g2, t2.E, t2.F, GREEN); }
        } else if (crit === 'HL') {
          markSide(g1, t1.B, t1.C, GREEN); markSide(g1, t1.C, t1.A, GREEN);
          markAngle(g1, t1.A, t1.B, t1.C, GREEN);
          if (t2) { markSide(g2, t2.E, t2.F, GREEN); markSide(g2, t2.F, t2.D, GREEN); markAngle(g2, t2.D, t2.E, t2.F, GREEN); }
        } else if (crit === 'SSA') {
          markSide(g1, t1.B, t1.C, GREEN); markSide(g1, t1.C, t1.A, GREEN);
          markAngle(g1, t1.A, t1.B, t1.C, GREEN);
          if (t2) { markSide(g2, t2.E, t2.F, GREEN); markSide(g2, t2.F, t2.D, GREEN); markAngle(g2, t2.D, t2.E, t2.F, GREEN); }
        }

        st.marks.forEach(m => { m.visible = st.reveal >= 1; });

        st.bbox = bboxOf([t1.A, t1.B, t1.C], st.reveal >= 2);
        fitCamera();

        updateReadouts();
        updateHint();
        buildFigure();
        applyStage(st.reveal);
      }

      /* ---------------- 阶段显示 ---------------- */
      function applyStage(reveal) {
        if (!st.t2) return;
        const tf = fitTransform(st.t2.D, st.t2.E, st.t2.F, st.tri1.A, st.tri1.B, st.tri1.C);
        if (st.crit === 'SSA') {
          // SSA：第二个解单独展示，不去叠合
          st.extra.forEach(e => { e.g.visible = true; e.g.position.set(0, -8.5, .3); });
          st.g2.position.set(9.5, 0, .6); st.g2.rotation.z = 0;
          if (reveal >= 2) { st.g2.position.set(tf.t.x, tf.t.y, .6); st.g2.rotation.z = tf.th; }
        } else {
          st.extra.forEach(e => e.g.visible = false);
          if (reveal >= 2) { st.g2.position.set(tf.t.x, tf.t.y, .6); st.g2.rotation.z = tf.th; }
          else { st.g2.position.set(9.5, 0, .6); st.g2.rotation.z = 0; }
        }
        st.bbox = bboxOf([st.tri1.A, st.tri1.B, st.tri1.C], reveal >= 2);
        fitCamera();
      }

      function updateReadouts() {
        const t1 = st.tri1;
        if (!t1) return;
        ctx.setReadout(1, '边 c = AB', t1.c.toFixed(2));
        if (st.crit === 'SSA' && st.ssa && st.ssa.solutions.length > 1) {
          ctx.setReadout(2, 'SSA 的解', '两个');
        } else if (st.crit === 'SSA') {
          ctx.setReadout(2, 'SSA 的解', st.ssa && st.ssa.solutions.length ? '一个' : '无解');
        } else {
          ctx.setReadout(2, '边 a = BC', t1.a.toFixed(2));
        }
      }

      /* ---------------- 等距教具图 ---------------- */
      function buildFigure() {
        const t1 = st.tri1; if (!t1) return;
        const plates = [TRI.M.plate([[t1.A.x, t1.A.y], [t1.B.x, t1.B.y], [t1.C.x, t1.C.y]], 'blue')];
        const marks = [], labels = [];
        const t2 = st.t2;
        if (t2) {
          plates.push(TRI.M.plate([[t2.D.x, t2.D.y], [t2.E.x, t2.E.y], [t2.F.x, t2.F.y]], 'copper'));
          [['D', t2.D], ['E', t2.E], ['F', t2.F]].forEach(([n, q]) => labels.push(TRI.M.label(q, n, 'copper', { size: 11 })));
        }
        [['A', t1.A], ['B', t1.B], ['C', t1.C]].forEach(([n, q]) => labels.push(TRI.M.label(q, n, 'hi', { size: 12 })));
        // 当前判据用到的已知条件，标绿
        const hi = { SSS: [[t1.B, t1.C], [t1.C, t1.A], [t1.A, t1.B]],
          SAS: [[t1.C, t1.A], [t1.A, t1.B]],
          ASA: [[t1.A, t1.B], [t1.A, t1.C]],
          AAS: [[t1.A, t1.B], [t1.A, t1.C]],
          HL: [[t1.B, t1.C], [t1.C, t1.A]] }[st.crit];
        (hi || []).forEach(pr => marks.push(TRI.M.line(pr[0], pr[1], 'green', { width: 2.4 })));
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: '△ABC 与 △DEF：判据 ' + st.crit + (st.crit === 'SSA' ? '（不成立）' : ' 成立')
        }));
      }

      function updateHint() {

        const t1 = st.tri1;
        const crit = st.crit;
        if (crit === 'SSA') {
          if (!st.ssa || !st.ssa.solutions.length) {
            ctx.setHint('SSA 反例：已知的三条信息做不出三角形——角 D 的对边太短。');
          } else if (st.ssa.solutions.length > 1) {
            ctx.setHint('SSA 有两个解：同样的「两边 + 一个非夹角」，能画出两个不一样的三角形，所以判不了全等。');
          } else {
            ctx.setHint('这个 SSA 恰好只有一个解（已知角对着较长的边），但 SSA 本身不能作为判定依据——换个数据就出两个解。');
          }
        } else if (crit === 'HL') {
          ctx.setHint('HL 是 SAS 在直角三角形上的特例：斜边 + 一条直角边 + 直角。');
        } else {
          ctx.setHint('点「揭示」逐步展开：标出已知条件 → 把 △DEF 搬到 △ABC 上 → 看是否完全重合。');
        }
        if (st.measure) ctx.setHint('观测读数：' + ctx.course.__measureHint || '');
      }

      /* ---------------- 动画 ---------------- */
      function tween(ms, fn, done) {
        const t0 = performance.now();
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          fn(e);
          if (k < 1) requestAnimationFrame(step); else done && done();
        };
        requestAnimationFrame(step);
      }
      function animateSuperpose() {
        if (!st.t2 || st.crit === 'SSA') return;
        const tf = fitTransform(st.t2.D, st.t2.E, st.t2.F, st.tri1.A, st.tri1.B, st.tri1.C);
        const p0 = st.g2.position.clone(), r0 = st.g2.rotation.z;
        const base = [st.tri1.A, st.tri1.B, st.tri1.C];
        const c0 = camParams(bboxOf(base, false));
        const c1 = camParams(bboxOf(base, true));
        tween(900, e => {
          st.g2.position.set(p0.x + (tf.t.x - p0.x) * e, p0.y + (tf.t.y - p0.y) * e, .6);
          st.g2.rotation.z = r0 + (tf.th - r0) * e;
          // 镜头跟着一起推近，叠合过程看得更清楚
          applyCam({ cx: c0.cx + (c1.cx - c0.cx) * e, cy: c0.cy + (c1.cy - c0.cy) * e, need: c0.need + (c1.need - c0.need) * e, aspect: c1.aspect });
        }, () => { st.bbox = bboxOf(base, true); });
      }
      function playLoop() {
        if (!st.t2 || st.crit === 'SSA') return;
        const tf = fitTransform(st.t2.D, st.t2.E, st.t2.F, st.tri1.A, st.tri1.B, st.tri1.C);
        const away = P(9.5, 0, .6);
        let t = 0;
        const loop = () => {
          if (!st.playing) return;
          t = (t + 0.006) % 1;
          const e = t < .5 ? (1 - Math.cos(t * 2 * Math.PI)) / 2 : (1 - Math.cos((t - .5) * 2 * Math.PI)) / 2;
          st.g2.position.set(away.x + (tf.t.x - away.x) * e, away.y + (tf.t.y - away.y) * e, .6);
          st.g2.rotation.z = tf.th * e;
          requestAnimationFrame(loop);
        };
        loop();
      }

      /* ---------------- 尺寸 ---------------- */
      function resize() {
        const r = canvas.parentElement.getBoundingClientRect();
        renderer.setSize(r.width, r.height, false);
        fitCamera();
      }
      window.addEventListener('resize', resize);
      setTimeout(resize, 30);

      function render() {
        renderer.render(scene, camera);
        requestAnimationFrame(render);
      }

      /* ---------------- 对外接口 ---------------- */
      const api = {
        start() { resize(); build(); render(); },
        getProof() {
          const t1 = st.tri1; if (!t1) return [];
          const D = {
            SSS: [
              { title: '三边对应相等', text: 'BC=EF，CA=FD，AB=DE——三组边分别相等。', eq: 'a=d, b=e, c=f' },
              { title: '把 △DEF 搬到 △ABC 上', text: '沿着对应点平移、旋转，让 D→A、E→B、F→C。', eq: 'D↦A, E↦B, F↦C' },
              { title: '三边都对上了，所以完全重合', text: '由 SSS，三角形全等。', eq: '△ABC ≌ △DEF' }
            ],
            SAS: [
              { title: '两边及其夹角对应相等', text: 'CA=FD，AB=DE，且 ∠A=∠D——这个角正好夹在已知两边中间。', eq: 'b=e, c=f, ∠A=∠D' },
              { title: '把 △DEF 搬到 △ABC 上', text: '沿 D→A 平移，绕 A 旋转到 ∠D 与 ∠A 重合。', eq: 'D↦A, E↦B, F↦C' },
              { title: '两边和夹角都对上了', text: '由 SAS，三角形全等。', eq: '△ABC ≌ △DEF' }
            ],
            ASA: [
              { title: '两角及其夹边对应相等', text: '∠A=∠D，∠B=∠E，AB=DE——AB 夹在这两个角中间。', eq: '∠A=∠D, ∠B=∠E, c=f' },
              { title: '把 △DEF 搬到 △ABC 上', text: 'AB 与 DE 重合后，两个角的位置也就定死了。', eq: 'D↦A, E↦B, F↦C' },
              { title: '两个角和夹边都对上了', text: '由 ASA，三角形全等。', eq: '△ABC ≌ △DEF' }
            ],
            AAS: [
              { title: '两角及其中一角的对边对应相等', text: '∠A=∠D，∠B=∠E，BC=EF——BC 是 ∠A 的<b>对边</b>，不是夹边。', eq: '∠A=∠D, ∠B=∠E, a=d' },
              { title: '把 △DEF 搬到 △ABC 上', text: '虽然给的不是夹边，但两个角定住了形状，边长再对上一点。', eq: 'D↦A, E↦B, F↦C' },
              { title: '两角和对边都对上了', text: '由 AAS，三角形全等。', eq: '△ABC ≌ △DEF' }
            ],
            HL: [
              { title: '两个都是直角三角形', text: '∠A=∠D=90°，斜边 BC=EF，直角边 CA=FD。', eq: '∠A=∠D=90°, a=d, b=e' },
              { title: '把 △DEF 搬到 △ABC 上', text: '斜边和一条直角边对上，另一个直角边也随之确定。', eq: 'D↦A, E↦B, F↦C' },
              { title: '斜边 + 直角边 + 直角', text: '由 HL（直角三角形的斜边和一条直角边），三角形全等。', eq: '△ABC ≌ △DEF' }
            ],
            SSA: [
              { title: '两边及其中一边的对角对应相等', text: 'BC=EF，CA=FD，∠A=∠D——但这个角<b>不是</b>两边的夹角。', eq: 'a=d, b=e, ∠A=∠D' },
              { title: '同样的条件，画出了两个三角形', text: st.ssa && st.ssa.solutions.length > 1
                ? '解① 和 解② 满足完全相同的三条信息，但形状不一样。'
                : (st.ssa && st.ssa.solutions.length ? '这次恰好只有一个解，但换个数据就会出现两个。' : '已知边太短，连一个三角形都做不出来。') },
              { title: '所以 SSA 不能判定全等', text: 'SSA 不是三角形全等的判定方法，必须排除。', eq: 'SSA ✗ 不能判定' }
            ]
          }[st.crit] || [];
          return D;
        },
         onParam(id, v, all) {
           // 只有改「判定方式」才动 crit；其他参数是角和边。
           // （早期版本这里写成 st.crit = String(v)，一拖滑杆判据就被覆盖，推理链全空。）
           if (id === 'crit') {
             st.crit = String(v);
             if (st.crit === 'HL') { st.angA = 90; st.angB = 55; }
           } else if (all) {
             st.angA = parseFloat(all.angA);
             st.angB = parseFloat(all.angB);
             st.sideC = parseFloat(all.sideC);
           }
           build();
         },
        setReveal(i) {
          st.reveal = i;
          st.marks && st.marks.forEach(m => m.visible = i >= 1);
          if (i === 2 && st.crit !== 'SSA') animateSuperpose();
          else applyStage(i);
        },
        togglePlay() {
          st.playing = !st.playing;
          const t = document.getElementById('playBtn');
          if (t) t.textContent = st.playing ? '停止演示' : '连续演示';
          const rt = document.getElementById('railPlayText');
          if (rt) rt.textContent = st.playing ? '停止' : '演示';
          if (st.playing) playLoop();
        },
        toggleMeasure() {
          st.measure = !st.measure;
          ctx.toast(st.measure ? '已显示读数标注' : '已关闭读数标注');
          applyMeasure();
        },
        reset() { st.reveal = 0; build(); },
        fit() { resize(); },
        zoom(k) { st.zoomK = Math.max(0.25, Math.min(4, (st.zoomK || 1) * k)); fitCamera(); },
        applyPreset(p) { if (p && p.apply) p.apply(); }
      };

      function applyMeasure() {
        // 读数标注：边长写在中点，角写在顶点旁
        if (st.measureLabels) { st.measureLabels.forEach(l => l.parent && l.parent.remove(l)); }
        st.measureLabels = [];
        if (!st.measure) return;
        const t1 = st.tri1; if (!t1) return;
        const add = (txt, p, color) => {
          const s = label(txt, color, .78);
          s.position.set(p.x, p.y, .25);
          root.add(s); st.measureLabels.push(s);
        };
        const mid = (p, q) => P((p.x + q.x) / 2, (p.y + q.y) / 2, 0);
        add(t1.c.toFixed(2), mid(t1.A, t1.B), '#2b3a52');
        add(t1.b.toFixed(2), mid(t1.A, t1.C), '#2b3a52');
        add(t1.a.toFixed(2), mid(t1.B, t1.C), '#2b3a52');
        add(st.tri1.angA + '°', t1.A, '#2b3a52');
        add(st.tri1.angB + '°', t1.B, '#2b3a52');
        add(st.tri1.angC + '°', t1.C, '#2b3a52');
      }
      const _setReveal = api.setReveal;
      window.__scene = api;   // 调试用：验收脚本靠它读场景内部状态
      api.debugState = () => ({
        reveal: st.reveal,
        crit: st.crit,
        marksVisible: (st.marks || []).filter(m => m.visible).length,
        marksTotal: (st.marks || []).length,
        g2: st.g2 ? [+st.g2.position.x.toFixed(2), +st.g2.position.y.toFixed(2), +st.g2.rotation.z.toFixed(3)] : null,
        extra: st.extra ? st.extra.length : 0
      });
      api.setReveal = function (i) { _setReveal(i); applyMeasure(); };

      return api;
    }
  };
})();
