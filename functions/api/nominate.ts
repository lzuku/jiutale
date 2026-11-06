// Cloudflare Pages Function：/api/nominate
// 只接收、只落 KV；不提供公开读取接口。运营用 wrangler kv:key list --prefix nom: 导出后处理。
import slugs from '../_data/slugs.json';

interface Env {
  VOTES: any;
  VOTE_ORIGIN?: string;
}

const SLUGS = new Set(slugs as string[]);
const TOKEN_RE = /^[A-Za-z0-9-]{8,64}$/;
const MAX_BODY = 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 3;
const NAME_MAX = 60;
const BRAND_MAX = 40;
const REASON_MAX = 140;
const TTL_SECONDS = 60 * 60 * 24 * 90; // 90 天后自动过期，避免长期保存个人信息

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

function json(env: Env, status: number, data: unknown) {
  const origin = (env.VOTE_ORIGIN || '').trim();
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
    },
  });
}

export async function onRequestOptions(context: { env: Env }) {
  const origin = (context.env.VOTE_ORIGIN || '').trim();
  return new Response(null, {
    status: 204,
    headers: origin ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {},
  });
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!env.VOTES) return json(env, 503, { error: 'kv_not_bound' });

  const text = await request.text();
  if (text.length > MAX_BODY) return json(env, 413, { error: 'body_too_large' });
  let payload: any;
  try {
    payload = JSON.parse(text);
  } catch {
    return json(env, 400, { error: 'invalid_json' });
  }

  const body = payload || {};
  if (!SLUGS.has(String(body.slug || ''))) return json(env, 400, { error: 'invalid_slug' });
  if (!TOKEN_RE.test(String(body.token || ''))) return json(env, 400, { error: 'invalid_token' });

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const brand = typeof body.brand === 'string' ? body.brand.trim() : '';
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (!name || name.length > NAME_MAX) return json(env, 400, { error: 'invalid_name' });
  if (brand.length > BRAND_MAX) return json(env, 400, { error: 'invalid_brand' });
  if (reason.length > REASON_MAX) return json(env, 400, { error: 'invalid_reason' });

  if (hitRate(`${clientIp(request)}|nominate`, RATE_MAX)) {
    return json(env, 429, { error: 'rate_limited', retry_after_seconds: RATE_WINDOW_MS / 1000 });
  }

  const key = `nom:${body.slug}:${body.token}`;
  const existing = await env.VOTES.get(key);
  if (existing) return json(env, 409, { error: 'already_nominated' });

  await env.VOTES.put(
    key,
    JSON.stringify({
      slug: body.slug,
      name,
      brand,
      reason,
      status: 'pending',
      created_at: new Date().toISOString(),
    }),
    { expirationTtl: TTL_SECONDS },
  );
  return json(env, 201, { ok: true, status: 'pending' });
}
