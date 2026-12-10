/**
 * 横向溢出闸门（无头 Chrome + CDP，真实视口）
 *
 * 用法：
 *   node scripts/check-overflow.mjs        # 扫本地 dist，任一页溢出即 exit 1
 *
 * 说明：
 *   - 依赖本机 Chrome，不引入 npm 依赖；用 node:http 起一个临时静态服务指向 dist。
 *   - 视口 375 / 768 / 1440 三档，关键页覆盖首页、列表、3 个品类、5 个单品、榜单、搜索、收藏、关于。
 *   - 判定：documentElement.scrollWidth > window.innerWidth + 1 即视为溢出。
 *   - 由 deploy.ps1 在 regress.mjs 之后、wrangler 发布之前调用，失败中止部署。
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const PAGES = [
  '/',
  '/items/',
  '/items/c/personal/',
  '/items/c/cleaning/',
  '/items/c/kitchen/',
  '/items/laundry-001/',
  '/items/travel-008/',
  '/items/bath-002/',
  '/items/lighting-003/',
  '/items/major-appliance-001/',
  '/rankings/',
  '/search/',
  '/saved/',
  '/about/',
];
const VIEWPORTS = [
  { name: '375', width: 375, height: 812, mobile: true },
  { name: '768', width: 768, height: 1024, mobile: false },
  { name: '1440', width: 1440, height: 900, mobile: false },
];

const startedAt = Date.now();
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.log('[溢出闸门] dist/index.html 不存在，先在构建后再跑');
  process.exit(1);
}
const chromePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.log('[溢出闸门] 未找到 Chrome，无法做真实视口检查；可用 CHROME_PATH 指定可执行文件');
  process.exit(1);
}

/* ---------- 临时静态服务 ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};
function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const rel = clean.replace(/^\/+/, '');
  const candidates = rel === ''
    ? ['index.html']
    : [rel, `${rel}.html`, path.posix.join(rel, 'index.html')];
  for (const c of candidates) {
    const full = path.join(DIST, ...c.split('/'));
    if (full.startsWith(DIST) && fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
}
const server = http.createServer((req, res) => {
  const file = resolveFile(req.url ?? '/');
  if (!file) {
    const fallback = path.join(DIST, '404.html');
    res.writeHead(404, { 'content-type': MIME['.html'] });
    res.end(fs.existsSync(fallback) ? fs.readFileSync(fallback) : 'not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

/* ---------- Chrome + CDP ---------- */
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cdp-of-'));
const cdpPort = 9339 + (process.pid % 200);
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${profile}`,
  'about:blank',
], { stdio: 'ignore' });

async function waitJson(url, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('chrome devtools 未就绪');
}

let ws;
let seq = 0;
const pending = new Map();
const consoleErrors = [];
let current = '';

function send(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

const failures = [];
let checked = 0;

try {
  const list = await waitJson(`http://127.0.0.1:${cdpPort}/json/list`);
  const target = list.find((t) => t.type === 'page');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result);
      return;
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(`${current} [exception] ${msg.params.exceptionDetails.text}`);
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      // /api/* 是 Cloudflare Functions，静态服务里没有，部署后才存在，不计入报错
      const u = msg.params.entry.url ?? '';
      if (u.includes('/api/')) return;
      consoleErrors.push(`${current} [console] ${msg.params.entry.text} ${u}`);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  for (const vp of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile,
    });
    for (const page of PAGES) {
      current = `${vp.name} ${page}`;
      await send('Page.navigate', { url: `http://127.0.0.1:${port}${page}` });
      // 等 load + 两帧，避免字体/图片回填前的假溢出
      for (let i = 0; i < 40; i++) {
        const { result } = await send('Runtime.evaluate', {
          expression: 'document.readyState',
          returnByValue: true,
        });
        if (result.value === 'complete') break;
        await new Promise((r) => setTimeout(r, 100));
      }
      await new Promise((r) => setTimeout(r, 250));
      const { result } = await send('Runtime.evaluate', {
        expression: `(() => {
          const d = document.documentElement;
          const bad = [...document.querySelectorAll('body *')]
            .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
            .slice(0, 3)
            .map((el) => el.tagName + '.' + (el.className || '').toString().slice(0, 40));
          return JSON.stringify({ sw: d.scrollWidth, iw: window.innerWidth, bad });
        })()`,
        returnByValue: true,
      });
      const r = JSON.parse(result.value);
      checked++;
      if (r.sw > r.iw + 1) {
        failures.push(`${vp.name} ${page} scrollWidth=${r.sw} innerWidth=${r.iw} ${r.bad.join(' | ')}`);
      }
    }
  }
} catch (err) {
  failures.push(`执行异常：${err.message}`);
} finally {
  try { ws?.close(); } catch {}
  chrome.kill();
  server.close();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}

const secs = ((Date.now() - startedAt) / 1000).toFixed(1);
if (failures.length || consoleErrors.length) {
  console.log(`横向溢出闸门失败：${checked} 次检查，耗时 ${secs}s`);
  for (const f of failures) console.log(`[溢出] ${f}`);
  for (const e of consoleErrors.slice(0, 20)) console.log(`[报错] ${e}`);
  process.exit(1);
}
console.log(`横向溢出闸门通过：${VIEWPORTS.map((v) => v.name).join('/')} 三档 × ${PAGES.length} 页 = ${checked} 次检查，0 溢出 0 报错，耗时 ${secs}s`);
process.exit(0);
