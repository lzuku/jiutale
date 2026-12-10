// Cloudflare Pages Function：/api/votes?slugs=a,b,c
// 批量读取投票计数，替代列表页「每张卡片一个 GET /api/vote/<slug>」。
// 口径与 /api/vote/:slug 完全一致（含 seed 快照、可选 token 回显 myVote）。
// 防护：slug 必须全部命中白名单、单次最多 MAX_SLUGS 个、按 IP 限流，避免被拿来刷 KV 读。
import slugs from '../_data/slugs.json';
import seeds from '../_data/seeds.json';

interface Env {
  VOTES: any;
  VOTE_ORIGIN?: string;
}

const SLUGS = new Set(slugs as string[]);
const SEEDS = seeds as Record<string, { up: number; down: number; skip: number }>;
const MAX_SLUGS = 50;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_READS = 60;
const TOKEN_RE = /^[A-Za-z0-9-]{8,64}$/;

// 与单 slug 端点相同的「够用但不强」内存限流：单 isolate 内有效。
const rateLog = new Map<string, number[]>();
function rateLimited(key: string) {
  const now = Date.now();
  const hits = (rateLog.get(key) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX_READS) {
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
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
    : { 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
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
  return { ...t, sample: t.up + t.down };
}

export async function onRequestOptions(context: { env: Env }) {
  return new Response(null, { status: 204, headers: cors(context.env) });
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!env.VOTES) return json(env, 503, { error: 'kv_not_bound' });
  if (rateLimited(clientIp(request))) {
    return json(env, 429, { error: 'rate_limited', retry_after_seconds: RATE_WINDOW_MS / 1000 });
  }

  const url = new URL(request.url);
  const raw = url.searchParams.get('slugs') || '';
  const requested = [...new Set(raw.split(',').map((s) => s.trim()).filter(Boolean))];
  if (requested.length === 0) return json(env, 400, { error: 'missing_slugs' });
  if (requested.length > MAX_SLUGS) return json(env, 400, { error: 'too_many_slugs', max: MAX_SLUGS });
  // 白名单校验：只要有一个不在收录清单里就整体拒绝，不返回部分结果
  for (const slug of requested) {
    if (!SLUGS.has(slug)) return json(env, 400, { error: 'invalid_slug', slug });
  }

  const includeSeed = url.searchParams.get('seed') !== '0';
  const tokenParam = url.searchParams.get('token') || '';
  const token = TOKEN_RE.test(tokenParam) ? tokenParam : '';

  const boxes = await Promise.all(requested.map((slug) => readBox(env, slug)));
  const counts: Record<string, unknown> = {};
  requested.forEach((slug, i) => {
    const box = boxes[i];
    counts[slug] = {
      ...tally(box, includeSeed, slug),
      myVote: token ? (box[token] ?? null) : null,
    };
  });
  return json(env, 200, { counts });
}
