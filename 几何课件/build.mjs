/* ============================================================
   build.mjs — 把 spec.json + scene.js + 外壳编译成单文件课件 HTML

   用法:
     node build.mjs courses/1207-congruent-triangles            # 编译
     node build.mjs courses/1207-congruent-triangles --serve    # 编译后起本地服务

   产出 dist/<id>.html —— 完全自包含(three.js 已内联),可离线双击打开。
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(p, 'utf8');
const exists = (p) => fs.existsSync(p);

/* ---------- three.js 内联：export{...} → window.THREE={...} ---------- */
function inlineThree() {
  const src = read(path.join(HERE, 'vendor', 'three.module.js'));
  if (src.includes('</script')) throw new Error('three.module.js 含有 </script，不能安全内联');
  const m = src.match(/export\s*\{([\s\S]*?)\};?\s*$/);
  if (!m) throw new Error('没找到 three.module.js 末尾的 export 语句');
  const body = src.slice(0, m.index) + 'window.THREE={' + m[1] + '};';
  return body;
}

/* ---------- 可选：调用 SeeCode 生成推理图并内联 ---------- */
async function buildProofDiagram(course, spec) {
  const diag = spec.diagram;
  if (!diag || !diag.seecode) return '';
  const skill = process.env.SEECODE_SKILL ||
    'C:/Users/Administrator/.codex/skills/seecode/scripts/seecode.mjs';
  if (!exists(skill)) {
    console.warn('  [seecode] 找不到 ' + skill + '，跳过推理图');
    return '';
  }
  const tmp = path.join(HERE, '.build');
  fs.mkdirSync(tmp, { recursive: true });
  const specPath = path.join(tmp, 'diagram.json');
  fs.writeFileSync(specPath, JSON.stringify(diag.seecode, null, 2));
  const { spawnSync } = await import('node:child_process');
  const node = process.execPath;
  let r = spawnSync(node, [skill, 'render', specPath], { encoding: 'utf8', cwd: tmp });
  if (r.status !== 0) {
    console.warn('  [seecode] render 失败: ' + ((r.stderr || '') + ' ' + (r.stdout || '')).slice(0, 500));
    return '';
  }
  const html = path.join(tmp, 'diagram.html');
  if (!exists(html)) { console.warn('  [seecode] 没有产出 diagram.html'); return ''; }
  r = spawnSync(node, [skill, 'export', html, '--formats', 'svg'], { encoding: 'utf8', cwd: tmp });
  const svgPath = path.join(tmp, 'diagram.svg');
  if (r.status !== 0 || !exists(svgPath)) { console.warn('  [seecode] svg 导出失败'); return ''; }
  let svg = read(svgPath);
  svg = svg.replace(/<\?xml[^>]*\?>/, '').replace(/<!DOCTYPE[^>]*>/, '');
  fs.writeFileSync(path.join(HERE, 'dist', (course.id || 'course') + '-proof.svg'), svg);
  return svg;
}

/* ---------- 主流程 ---------- */
async function main() {
  const courseDir = path.resolve(process.argv[2] || '');
  const specPath = path.join(courseDir, 'spec.json');
  const scenePath = path.join(courseDir, 'scene.js');
  if (!exists(specPath)) { console.error('找不到 ' + specPath); process.exit(1); }

  const spec = JSON.parse(read(specPath));
  // 先做语法预检：不要等浏览器里报错才发现自己少写了一个括号
  const { spawnSync } = await import('node:child_process');
  for (const f of [scenePath, path.join(HERE, 'shell.js')]) {
    if (!exists(f)) continue;
    const chk = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (chk.status !== 0) {
      console.error('语法错误 ' + f + ':\n' + (chk.stderr || '').split('\n').slice(0, 6).join('\n'));
      process.exit(1);
    }
  }
  const course = spec.course || {};
  const shellCss = read(path.join(HERE, 'shell.css'));
  const shellJs = read(path.join(HERE, 'shell.js'));
  const sceneJs = exists(scenePath) ? read(scenePath) : '';
  // 等距教具图模块（内联到产物里，场景运行时直接用 window.ISO）
  const isoJs = exists(path.join(HERE, 'tools', 'iso-figure.js')) ? read(path.join(HERE, 'tools', 'iso-figure.js')) : '';
  // 共享库（三角形计算等），所有课共用一份
  const libJs = exists(path.join(HERE, 'courses', '_lib', 'triangle-base.js')) ? read(path.join(HERE, 'courses', '_lib', 'triangle-base.js')) : '';
  const three = inlineThree();

  const distDir = path.join(HERE, 'dist');
  fs.mkdirSync(distDir, { recursive: true });

  const proofSvg = await buildProofDiagram(course, spec);

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${course.title || '几何课件'}</title>
<style>
${shellCss}
</style>
</head>
<body>
<div id="app"><div id="main"></div></div>

<script>
/* three.js r170 (MIT) — 内联为 window.THREE */
${three}
</script>

<script>
window.COURSE = ${JSON.stringify(course)};
</script>

<script>
${shellJs}
</script>

<script>
${libJs}
${isoJs}
</script>

<script>
${sceneJs}
</script>

<script>
(function(){
  var d = document.createElement('div');
  d.id = 'proofDiagramData';
  d.type = 'application/json';
  d.textContent = ${JSON.stringify(JSON.stringify(proofSvg))};
  document.body.appendChild(d);
})();
</script>
</body>
</html>
`;

  const out = path.join(distDir, (course.id || 'course') + '.html');
  fs.writeFileSync(out, html);
  console.log('产出 ' + out + '  (' + Math.round(html.length / 1024) + ' KB)');

  if (process.argv.includes('--serve')) {
    const { spawn } = await import('node:child_process');
    const port = 4180;
    const srv = spawn(process.execPath, [path.join(HERE, 'serve.mjs'), String(port)], { stdio: 'inherit' });
    console.log('本地预览 http://localhost:' + port + '/' + path.basename(out));
  }
}

main();
