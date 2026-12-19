/* ============================================================
   把本地原创课件装进乐启享本地站点。

   服务端把 /courseware/<id>.html 从 mirror/leqixiang/courseware/ 发出去，
   目录里有同名文件，目录里就会在课件库里出现（loadXb 只列正文已落盘的）。

   用法：node tools/install-into-site.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const COURSES = path.join(ROOT, 'courses');
const SITE = path.join(ROOT, '..', 'student-class', 'mirror', 'leqixiang', 'courseware');
const AFE = path.join(ROOT, '..', 'student-class', 'mirror', 'aifunengjiaoyu');

fs.mkdirSync(SITE, { recursive: true });

let ok = 0, miss = 0;
for (const d of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, d, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const j = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = j.course;
  const src = path.join(DIST, c.id + '.html');
  if (!fs.existsSync(src)) { console.log('  跳过（未编译）' + c.id); continue; }
  fs.copyFileSync(src, path.join(SITE, c.id + '.html'));
  ok++;

  // 封面：目录条目里的 cover 路径映射到 aifunengjiaoyu/public/prod/uploads
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, '..', 'student-class', 'mirror', 'leqixiang', 'catalog.json'), 'utf8'));
  const p = (cat.products || []).find(x => x.id === c.id);
  let cover = '（目录里没有条目）';
  if (p && p.cover) {
    const rel = p.cover.replace(/^\/prod\/uploads\//, '');
    const f = path.join(AFE, 'public', 'prod', 'uploads', ...rel.split('/'));
    cover = fs.existsSync(f) ? '封面有' : '封面缺';
    if (!fs.existsSync(f)) miss++;
  }
  console.log('  ✓ ' + c.id + '  ' + c.code + '  ' + c.title.padEnd(16) + cover);
}
console.log('装入 ' + ok + ' 门到 ' + SITE + (miss ? '（' + miss + ' 门缺封面）' : ''));
console.log('重启站点服务后生效：node tools/start-lq-services.ps1  或直接重启 student-class\\server\\server.mjs');
