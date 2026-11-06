// 轻量投票 API：静态站之外的唯一动态服务。
// 本地：Node 原生 http + JSON 文件存储（server/votes.json）。
// 线上：可用 Cloudflare Pages Functions + KV 等价替换，接口契约不变。
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA_FILE = path.join(import.meta.dirname, 'votes.json');
const PORT = Number(process.env.VOTE_PORT || 4322);
const ALLOW_ORIGIN = process.env.VOTE_ORIGIN || 'http://127.0.0.1:4321';

const CHOICES = new Set(['up', 'down', 'skip']);
const MAX_BODY = 1024; // 请求体上限 1KB
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 分钟
const RATE_MAX_WRITES = 5; // 同一 IP 对同一商品 10 分钟内最多 5 次写入
const NOM_RATE_MAX = 3; // 同一 IP 10 分钟内最多 3 次提名提交
const NOM_NAME_MAX = 60;
const NOM_BRAND_MAX = 40;
const NOM_REASON_MAX = 140;

// 合法 slug 白名单：构建前的商品 YAML 文件
const itemsDir = path.join(ROOT, 'src', 'content', 'items');
const slugs = new Set(
  readdirSync(itemsDir)
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => f.replace(/\.yaml$/, '')),
);

// votes: { [slug]: { [token]: 'up'|'down'|'skip' } }
let votes = {};
if (existsSync(DATA_FILE)) {
  try {
    votes = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
  } catch {
    votes = {};
  }
}

function persist() {
  mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  // 写入前备份上一版（只保留最近 1 份），避免一次坏写覆盖全部投票
  if (existsSync(DATA_FILE)) {
    try {
      writeFileSync(`${DATA_FILE}.bak`, readFileSync(DATA_FILE));
    } catch {
      // 备份失败不阻断写入
    }
  }
  writeFileSync(DATA_FILE, JSON.stringify(votes, null, 2));
}

// 提名：只落盘待核对队列，不对站点任何页面公开内容
const NOMINATIONS_FILE = path.join(import.meta.dirname, 'nominations.json');
let nominations = [];
if (existsSync(NOMINATIONS_FILE)) {
  try {
    const parsed = JSON.parse(readFileSync(NOMINATIONS_FILE, 'utf8'));
    nominations = Array.isArray(parsed) ? parsed : [];
  } catch {
    nominations = [];
  }
}

function persistNominations() {
  mkdirSync(path.dirname(NOMINATIONS_FILE), { recursive: true });
  if (existsSync(NOMINATIONS_FILE)) {
    try {
      writeFileSync(`${NOMINATIONS_FILE}.bak`, readFileSync(NOMINATIONS_FILE));
    } catch {
      // 备份失败不阻断写入
    }
  }
  writeFileSync(NOMINATIONS_FILE, JSON.stringify(nominations, null, 2));
}

// 客户端 IP：CDN 头优先（Cloudflare → 通用代理 → 直连），未部署 CDN 时只能拿到 remoteAddress
function clientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf.trim()) return cf.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

// includeSeed=false 时不计 fixed token（seed-*），用于 seedSample 关闭后的读数
function tally(slug, includeSeed = true) {
  const box = votes[slug] || {};
  const t = { up: 0, down: 0, skip: 0 };
  for (const [token, choice] of Object.entries(box)) {
    if (!includeSeed && token.startsWith('seed-')) continue;
    if (choice in t) t[choice] += 1;
  }
  return t;
}

// 限流：滑动窗口
const rateLog = new Map();
function hitRate(key, max) {
  const now = Date.now();
  const hits = (rateLog.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= max) {
    rateLog.set(key, hits);
    return true;
  }
  hits.push(now);
  rateLog.set(key, hits);
  return false;
}
function rateLimited(ip, slug) {
  return hitRate(`${ip}|${slug}`, RATE_MAX_WRITES);
}

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOW_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

const TOKEN_RE = /^[A-Za-z0-9-]{8,64}$/;

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    send(res, 204, {});
    return;
  }

  // 提名：只接收、只落盘待核对队列；GET 不返回任何提交内容
  if (url.pathname === '/api/nominate') {
    if (req.method !== 'POST') {
      send(res, 405, { error: 'method_not_allowed' });
      return;
    }
    let size = 0;
    const chunks = [];
    let aborted = false;
    req.on('data', (c) => {
      if (aborted) return;
      size += c.length;
      if (size > MAX_BODY) {
        aborted = true;
        send(res, 413, { error: 'body_too_large' });
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (aborted) return;
      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        send(res, 400, { error: 'invalid_json' });
        return;
      }
      const body = payload || {};
      if (!slugs.has(String(body.slug || ''))) {
        send(res, 400, { error: 'invalid_slug' });
        return;
      }
      if (!TOKEN_RE.test(String(body.token || ''))) {
        send(res, 400, { error: 'invalid_token' });
        return;
      }
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const brand = typeof body.brand === 'string' ? body.brand.trim() : '';
      const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
      if (!name || name.length > NOM_NAME_MAX) {
        send(res, 400, { error: 'invalid_name' });
        return;
      }
      if (brand.length > NOM_BRAND_MAX) {
        send(res, 400, { error: 'invalid_brand' });
        return;
      }
      if (reason.length > NOM_REASON_MAX) {
        send(res, 400, { error: 'invalid_reason' });
        return;
      }
      const ip = clientIp(req);
      if (hitRate(`${ip}|nominate`, NOM_RATE_MAX)) {
        send(res, 429, { error: 'rate_limited', retry_after_seconds: RATE_WINDOW_MS / 1000 });
        return;
      }
      // 同一 token 对同一商品只收一次；重复时只回状态，不回显内容
      if (nominations.some((n) => n.slug === body.slug && n.token === body.token)) {
        send(res, 409, { error: 'already_nominated' });
        return;
      }
      nominations.push({
        id: `nom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        slug: body.slug,
        name,
        brand,
        reason,
        status: 'pending',
        created_at: new Date().toISOString(),
        token: String(body.token),
      });
      persistNominations();
      send(res, 201, { ok: true, status: 'pending' });
    });
    return;
  }

  const match = url.pathname.match(/^\/api\/vote\/([a-z0-9-]+)$/);
  if (!match) {
    send(res, 404, { error: 'not_found' });
    return;
  }
  const slug = match[1];
  if (!slugs.has(slug)) {
    send(res, 400, { error: 'invalid_slug' });
    return;
  }

  const includeSeed = url.searchParams.get('seed') !== '0';

  if (req.method === 'GET') {
    const token = url.searchParams.get('token') || '';
    const t = tally(slug, includeSeed);
    send(res, 200, {
      slug,
      up: t.up,
      down: t.down,
      skip: t.skip,
      sample: t.up + t.down,
      myVote: TOKEN_RE.test(token) ? (votes[slug]?.[token] ?? null) : null,
    });
    return;
  }

  if (req.method === 'POST') {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        send(res, 413, { error: 'body_too_large' });
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        send(res, 400, { error: 'invalid_json' });
        return;
      }
      const { choice, token } = payload || {};
      if (!CHOICES.has(choice)) {
        send(res, 400, { error: 'invalid_choice' });
        return;
      }
      if (!TOKEN_RE.test(String(token || ''))) {
        send(res, 400, { error: 'invalid_token' });
        return;
      }
      const ip = clientIp(req);
      if (rateLimited(ip, slug)) {
        send(res, 429, { error: 'rate_limited', retry_after_seconds: RATE_WINDOW_MS / 1000 });
        return;
      }
      votes[slug] ||= {};
      const changed = votes[slug][token] !== choice;
      votes[slug][token] = choice; // 一人一票：同 token 覆盖旧票
      persist();
      const t = tally(slug, includeSeed);
      send(res, 200, {
        slug,
        up: t.up,
        down: t.down,
        skip: t.skip,
        sample: t.up + t.down,
        myVote: choice,
        changed,
      });
    });
    return;
  }

  send(res, 405, { error: 'method_not_allowed' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`vote api listening on http://127.0.0.1:${PORT} (slugs: ${slugs.size})`);
});
