/* ============================================================
   把本地原创课件「发布」进乐启享本地站点。

   做四件事：
     ① 把编译好的单文件课件放进 courseware/（站点据此判定「已安装」）
     ② 用每课自己的等距教具图生成封面 PNG
     ③ 按 spec.json 写好目录条目（标题/副标题/说明/章节目录/知识点）
     ④ 把这些条目挪到 products 数组最前面——不然它们排在 1400 位，
        按「目录顺序」根本翻不到

   用法：node tools/publish-to-site.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const COURSES = path.join(ROOT, 'courses');
const SITE = path.join(ROOT, '..', 'student-class');
const CW = path.join(SITE, 'mirror', 'leqixiang', 'courseware');
const COVER_DIR = path.join(SITE, 'mirror', 'xbjiaoyu', 'assets', 'images', 'course-covers-v13');
const CATALOG = path.join(SITE, 'mirror', 'leqixiang', 'catalog.json');

fs.mkdirSync(CW, { recursive: true });
fs.mkdirSync(COVER_DIR, { recursive: true });

/* ---------- 收集课程 ---------- */
const mine = [];
for (const d of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, d, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  const j = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const c = j.course;
  const html = path.join(DIST, c.id + '.html');
  if (!fs.existsSync(html)) { console.log('  跳过（未编译）' + c.id); continue; }
  mine.push({ c, html, spec: j });
}
mine.sort((a, b) => a.c.code.localeCompare(b.c.code));

/* ---------- ① 装课件 ---------- */
for (const m of mine) {
  fs.copyFileSync(m.html, path.join(CW, m.c.id + '.html'));
}

/* ---------- ② 生成封面（用每课自己的教具图） ---------- */
async function makeCovers() {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
  for (const m of mine) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
    try {
      await page.goto('file:///' + m.html.replace(/\\/g, '/'), { waitUntil: 'load', timeout: 40000 });
      await page.waitForTimeout(1400);
      const box = await page.$('#figureBox');
      if (!box) { console.log('  无教具图，跳过封面：' + m.c.id); continue; }
      await box.screenshot({ path: path.join(COVER_DIR, m.c.id + '.png') });
      console.log('  封面 ' + m.c.id + '.png');
    } catch (e) {
      console.log('  封面失败 ' + m.c.id + '：' + e.message.split('\n')[0]);
    }
    await page.close();
  }
  await browser.close();
}

/* ---------- ③④ 写目录条目并前置 ---------- */
function publish() {
  const cat = JSON.parse(fs.readFileSync(CATALOG, 'utf8'));
  const ids = new Set(mine.map(m => m.c.id));

  // 备份
  const bak = CATALOG.replace(/\.json$/, '') + '.bak-' + new Date().toISOString().slice(0, 10) + '.json';
  if (!fs.existsSync(bak)) fs.copyFileSync(CATALOG, bak);

  const kept = cat.products.filter(p => !ids.has(p.id));
  const front = [];

  for (const m of mine) {
    const c = m.c;
    const old = cat.products.find(p => p.id === c.id) || {};
    front.push({
      ...old,
      id: c.id,
      title: c.title,
      tagline: c.subtitle || '',
      subject: '八年级数学',
      subjectKey: '八年级数学',
      stages: ['初中'],
      stage: '初中',
      stageSubjects: { '初中': '八年级数学' },
      dimension: '3d',
      edition: '独立版',
      kind: '精品课',
      features: ['八年级数学', '初中', '本地原创'],
      description: (c.note || '').replace(/<[^>]+>/g, '') + '（本地原创，可离线打开）',
      cover: '/images/course-covers-v13/' + c.id + '.png',
      modules: (c.modules || []).map(x => ({ title: x.title, description: x.description })),
      taxonomy: [{ domain: c.domain, chapter: c.chapter, topics: c.topics || [] }],
      mode: 'free',
      publicationStatus: 'published',
      source: 'aifunengjiaoyu',
      accessState: 'local',
      localReason: '',
      downloadReason: ''
    });
  }
  cat.products = [...front, ...kept];
  fs.writeFileSync(CATALOG, JSON.stringify(cat), 'utf8');
  console.log('目录：本地课 ' + front.length + ' 门提到最前，其余 ' + kept.length + ' 门保持原序');
  console.log('备份：' + path.basename(bak));
}

await makeCovers();
publish();
console.log('发布完成。重启站点服务后生效。');
