/* 生成 dist/index.html：11 课的画廊入口（点开就是单文件课件） */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const COURSES = path.join(ROOT, 'courses');

const rows = [];
for (const d of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, d, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const j = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = j.course;
  const html = path.join(DIST, c.id + '.html');
  if (!fs.existsSync(html)) continue;
  rows.push({
    id: c.id, code: c.code, title: c.title, subtitle: c.subtitle,
    domain: c.domain, chapter: c.chapter, topics: c.topics || [],
    size: Math.round(fs.statSync(html).size / 1024)
  });
}
rows.sort((a, b) => a.code.localeCompare(b.code));

const card = r => `<a class="card" href="${r.id}.html">
  <div class="row"><span class="code">${r.code}</span><span class="tag">${r.domain} · ${r.chapter}</span></div>
  <h3>${r.title}</h3>
  <p class="sub">${r.subtitle || ''}</p>
  <p class="topics">${r.topics.map(t => `<i>${t}</i>`).join('')}</p>
  <p class="meta">${r.id}.html · ${r.size} KB · 双击即可离线打开</p>
</a>`;

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>八年级几何课件 · 本地版</title><style>
:root{--ink:#243047;--muted:#6D7F96;--primary:#355C8A;--line:#D8E1EA;--page:#F4F1EB;--cream:#FFFCF7;--copper:#A67C4C}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font:15px/1.65 'Microsoft YaHei','PingFang SC',system-ui,sans-serif;
background:radial-gradient(ellipse at 12% 0,#fffef8,transparent 58%),radial-gradient(ellipse at 88% 10%,#eef4fa 0,transparent 34%),linear-gradient(180deg,#f6f3ee,#f2efe9);
min-height:100vh;padding:38px 4vw 60px}
.wrap{max-width:1120px;margin:0 auto}
.eyebrow{font-size:9px;letter-spacing:.15em;color:#8b9ba6}
h1{font-size:34px;margin:6px 0 4px;letter-spacing:-.01em}
.lead{color:var(--muted);margin:0 0 26px;max-width:640px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(318px,1fr));gap:16px}
.card{display:block;text-decoration:none;color:inherit;background:var(--cream);border:1px solid var(--line);
border-radius:18px;padding:18px 20px 16px;transition:transform .16s,box-shadow .16s,border-color .16s;box-shadow:0 8px 24px rgba(42,58,84,.05)}
.card:hover{transform:translateY(-2px);border-color:#b9cadd;box-shadow:0 14px 34px rgba(42,58,84,.10)}
.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.code{font:600 12px/1 ui-monospace,Consolas,monospace;color:#fff;background:var(--primary);padding:5px 9px;border-radius:7px}
.tag{font-size:11.5px;color:#67869b;background:#edf4f8;border:1px solid #dce7ee;padding:3px 9px;border-radius:7px}
h3{font-size:19px;margin:11px 0 3px}
.sub{color:var(--muted);margin:0 0 9px;font-size:13.5px}
.topics{margin:0 0 9px;display:flex;gap:6px;flex-wrap:wrap}
.topics i{font-style:normal;font-size:11px;color:#8a6238;background:#f3e9db;border:1px solid #e4d7c3;padding:2px 8px;border-radius:6px}
.meta{margin:0;font-size:11.5px;color:#9aa7b4}
footer{margin-top:30px;font-size:12px;color:#8b9ba6}
</style></head><body><div class="wrap">
<div class="eyebrow">本地原创 · 八年级数学 · 几何</div>
<h1>八年级几何课件 · 本地版</h1>
<p class="lead">11 课原创课件，每课一个自包含 HTML（three.js 已内联），双击就能离线打开。
面板分「条件 / 推理 / 题目 / 工具」，条件面板顶部是等距教具图，推理面板里是推理链图。</p>
<div class="grid">${rows.map(card).join('')}</div>
<footer>编号 L8-01 … L8-11 与厂家原有的 M8-xx 系列分开，不会撞号。已有的 3 门厂家课（轴对称与折痕 / 勾股定理 / 平行四边形）保持原样未动。</footer>
</div></body></html>`;

fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
console.log('画廊 -> dist/index.html（' + rows.length + ' 课）');
