// Cloudflare Pages Function：/api/vote/:slug
// 逻辑对齐 server/vote-server.mjs：一人一票、可改票不累加、IP 限流、slug 白名单、body ≤1KB。
// 存储：KV 单键 votes:<slug> = { [token]: 'up'|'down'|'skip' }（只存真实票）。
// 内测样本来自构建期快照 functions/_data/seeds.json，不进 KV，也不写进任何结构化数据。
import slugs from '../../_data/slugs.json';
import seeds from '../../_data/seeds.json';

interface Env {
  VOTES: any;
  VOTE_ORIGIN?: string;
}

const CHOICES = new Set(['up', 'down', 'skip']);
const MAX_BODY = 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_WRITES = 5;
const TOKEN_RE = /^[A-Za-z0-9-]{8,64}$/;
const SLUGS = new Set(slugs as string[]);
const SEEDS = seeds as Record<string, { up: number; down: number; skip: number }>;

// 内存限流：单个 isolate 内有效，冷启动或多 isolate 会重置，属于“够用但不强”的反滥用。
const rateLog = new Map<string, number[]>();
function hitRate(key: string, max: number) {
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

function clientIp(request: Request) {
  const cf = request.headers.get('cf-connecting-ip');
  if (cf && cf.trim()) return cf.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff && xff.trim()) return xff.split(',')[0].trim();
  return 'unknown';
}

function cors(env: Env) {
  const origin = (env.VOTE_ORIGIN || '').trim();
  return origin
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
    : { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
}

function json(env: Env, status: number, data: unknown) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(env) },
  });
}

async function readBox(env: Env, slug: string): Promise<Record<string, string>> {
  const raw = await env.VOTES.get(`votes:${slug}`);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}
// KV 对同一 key 的写入限制为 1 次/秒（免费与付费同）。单件商品一秒内多人投票会被拒，
// 这里按 80ms 间隔重试 3 次；写入的是绝对计数快照，重试不会重复累加。
async function writeBox(env: Env, slug: string, box: Record<string, string>) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await env.VOTES.put(`votes:${slug}`, JSON.stringify(box));
      return true;
    } catch (err) {
      if (attempt < 2) await new Promise((r) => setTimeout(r, 80));
      else console.error('kv_write_failed', slug, String(err));
    }
  }
  return false;
}

function tally(box: Record<string, string>, includeSeed: boolean, slug: string) {
  const t = { up: 0, down: 0, skip: 0 };
  for (const choice of Object.values(box)) if (choice in t) t[choice as keyof typeof t] += 1;
  if (includeSeed) {
    const s = SEEDS[slug];
    if (s) {
      t.up += s.up;
      t.down += s.down;
      t.skip += s.skip;
    }
  }
  return t;
}

export async function onRequestOptions(context: { env: Env }) {
  return new Response(null, { status: 204, headers: cors(context.env) });
}

export async function onRequestGet(context: { request: Request; env: Env; params: { slug: string } }) {
  const { request, env, params } = context;
  const slug = params.slug;
  if (!SLUGS.has(slug)) return json(env, 400, { error: 'invalid_slug' });
  if (!env.VOTES) return json(env, 503, { error: 'kv_not_bound' });

  const url = new URL(request.url);
  const includeSeed = url.searchParams.get('seed') !== '0';
  const token = url.searchParams.get('token') || '';
  const box = await readBox(env, slug);
  const t = tally(box, includeSeed, slug);
  return json(env, 200, {
    slug,
    ...t,
    sample: t.up + t.down,
    myVote: TOKEN_RE.test(token) ? (box[token] ?? null) : null,
  });
}

export async function onRequestPost(context: { request: Request; env: Env; params: { slug: string } }) {
  const { request, env, params } = context;
  const slug = params.slug;
  if (!SLUGS.has(slug)) return json(env, 400, { error: 'invalid_slug' });
  if (!env.VOTES) return json(env, 503, { error: 'kv_not_bound' });

  const text = await request.text();
  if (text.length > MAX_BODY) return json(env, 413, { error: 'body_too_large' });
  let payload: any;
  try {
    payload = JSON.parse(text);
  } catch {
    return json(env, 400, { error: 'invalid_json' });
  }
  const { choice, token } = payload || {};
  if (!CHOICES.has(choice)) return json(env, 400, { error: 'invalid_choice' });
  if (!TOKEN_RE.test(String(token || ''))) return json(env, 400, { error: 'invalid_token' });

  if (hitRate(`${clientIp(request)}|${slug}`, RATE_MAX_WRITES)) {
    return json(env, 429, { error: 'rate_limited', retry_after_seconds: RATE_WINDOW_MS / 1000 });
  }

  const box = await readBox(env, slug);
  const changed = box[token] !== choice;
  box[token] = choice;
  const written = await writeBox(env, slug, box);
  if (!written) return json(env, 503, { error: 'write_busy', retry_after_seconds: 1 });

  const url = new URL(request.url);
  const includeSeed = url.searchParams.get('seed') !== '0';
  const t = tally(box, includeSeed, slug);
  return json(env, 200, { slug, ...t, sample: t.up + t.down, myVote: choice, changed });
}
