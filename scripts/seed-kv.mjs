#!/usr/bin/env node
// 把「线上 KV 基线」对齐到 Functions 的真实读取逻辑。
//
// 先读代码再动手（functions/api/vote/[slug].ts）：
//   - KV 只存真实票：单键 `votes:<slug>` = { [token]: 'up'|'down'|'skip' }
//   - 内测样本不进 KV：来自构建期快照 functions/_data/seeds.json，tally() 里直接相加
// 所以「把 seed-* token 写进 KV」会让种子票被计算两次（KV 一次 + 快照一次）。
// 本脚本因此只做三件事：
//   1) --check   校验本地种子数据与快照一致，并打印上线后 GET 的预期数字
//   2) --push    把 server/votes.json 里的**真实票**写入 KV（默认跳过本地测试票）
//   3) 不带参数   等于 --check
//
// 用法：
//   node scripts/seed-kv.mjs --check
//   node scripts/seed-kv.mjs --push --namespace-id <KV_ID> [--include-local-votes] [--dry-run]
//
// 幂等：bulk put 是按键覆盖，同一份数据重跑不会累加。

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = process.cwd();
const VOTES_FILE = join(ROOT, 'server', 'votes.json');
const SEEDS_FILE = join(ROOT, 'functions', '_data', 'seeds.json');
const SLUGS_FILE = join(ROOT, 'functions', '_data', 'slugs.json');

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const valueOf = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};
const mode = has('--push') ? 'push' : 'check';
const dryRun = has('--dry-run');
const includeLocalVotes = has('--include-local-votes');
const namespaceId = valueOf('--namespace-id') || process.env.KV_NAMESPACE_ID;

if (!existsSync(VOTES_FILE)) {
  console.error(`[seed-kv] 找不到 ${VOTES_FILE}`);
  process.exit(1);
}
if (!existsSync(SEEDS_FILE) || !existsSync(SLUGS_FILE)) {
  console.error('[seed-kv] 缺少 functions/_data/*.json，请先运行：node scripts/gen-edge-data.mjs');
  process.exit(1);
}

const votes = JSON.parse(readFileSync(VOTES_FILE, 'utf8'));
const seeds = JSON.parse(readFileSync(SEEDS_FILE, 'utf8'));
const slugs = JSON.parse(readFileSync(SLUGS_FILE, 'utf8'));

const isSeedToken = (token) => /^seed-/.test(token);

// ---------- 1. 校验：本地种子 token 数 == 构建快照 ----------
let failures = 0;
const rows = [];
for (const slug of slugs) {
  const box = votes[slug] || {};
  const actual = { up: 0, down: 0, skip: 0 };
  let seedTokens = 0;
  let realTokens = 0;
  for (const [token, choice] of Object.entries(box)) {
    if (isSeedToken(token)) {
      seedTokens += 1;
      if (choice in actual) actual[choice] += 1;
    } else {
      realTokens += 1;
    }
  }
  const expected = seeds[slug] || { up: 0, down: 0, skip: 0 };
  const ok = ['up', 'down', 'skip'].every((k) => actual[k] === expected[k]);
  if (!ok) failures += 1;
  rows.push({ slug, expected, actual, seedTokens, realTokens, ok });
}

console.log('slug                快照 up/down/skip   本地 seed 计数    真实票  状态');
for (const r of rows) {
  const a = `${r.actual.up}/${r.actual.down}/${r.actual.skip}`;
  const e = `${r.expected.up}/${r.expected.down}/${r.expected.skip}`;
  console.log(
    `${r.slug.padEnd(20)}${e.padEnd(20)}${a.padEnd(18)}${String(r.realTokens).padEnd(7)}${r.ok ? 'OK' : 'MISMATCH'}`,
  );
}
console.log(`\n合计：${rows.length} 件，种子 token ${rows.reduce((n, r) => n + r.seedTokens, 0)} 条，真实票 ${rows.reduce((n, r) => n + r.realTokens, 0)} 条`);
if (failures) {
  console.error(`[seed-kv] ${failures} 件种子计数与快照不一致，先修 src/data/seed-votes.ts 并重新构建`);
  process.exit(1);
}
console.log('[seed-kv] 种子校验通过：GET 的种子部分将完全来自 functions/_data/seeds.json');

// ---------- 2. 计算上线后预期 ----------
const pick = 'scrub-sponge';
const p = seeds[pick];
console.log(`\n上线后自测（KV 为空时）：`);
console.log(`  GET /api/vote/${pick}        → up=${p.up} down=${p.down} skip=${p.skip} sample=${p.up + p.down}`);
console.log(`  GET /api/vote/${pick}?seed=0 → up=0 down=0 skip=0 sample=0`);

if (mode === 'check') {
  console.log('\n[seed-kv] 当前为 --check（只读）。要写线上 KV 请加：--push --namespace-id <KV_ID>');
  process.exit(0);
}

// ---------- 3. 推送真实票 ----------
const localVotes = [];
for (const [slug, box] of Object.entries(votes)) {
  if (!slugs.includes(slug)) continue;
  for (const [token, choice] of Object.entries(box)) {
    if (!isSeedToken(token)) localVotes.push({ slug, token, choice });
  }
}

if (localVotes.length > 0 && !includeLocalVotes) {
  console.log(`\n[seed-kv] 发现 ${localVotes.length} 条非种子票，全部来自本地开发测试：`);
  for (const v of localVotes) console.log(`  - ${v.slug}  ${v.token}  ${v.choice}`);
  console.log('[seed-kv] 默认不推送，避免把测试票带上线。确认真实后加 --include-local-votes。');
  console.log('[seed-kv] 因此线上 KV 保持为空即可，GET 仍返回内测样本（种子在代码快照里）。');
  process.exit(0);
}

const entries = [];
for (const slug of slugs) {
  const box = votes[slug] || {};
  const real = Object.fromEntries(Object.entries(box).filter(([token]) => !isSeedToken(token)));
  if (Object.keys(real).length === 0) continue;
  entries.push({ key: `votes:${slug}`, value: JSON.stringify(real) });
}

if (entries.length === 0) {
  console.log('\n[seed-kv] 没有需要推送的真实票（本地剩下的都是种子或测试票）。');
  console.log('[seed-kv] 线上 KV 保持为空即可，GET 仍会返回内测样本，因为种子来自代码内快照。');
  process.exit(0);
}

if (!namespaceId) {
  console.error('\n[seed-kv] 缺少 --namespace-id。先执行：npx wrangler kv namespace create VOTES');
  console.error('          然后把输出里的 id 传给本脚本，或写进 wrangler.toml 的 id 字段。');
  process.exit(1);
}

const bulkFile = join(tmpdir(), `jiutale-kv-${Date.now()}.json`);
writeFileSync(bulkFile, JSON.stringify(entries), 'utf8');
console.log(`\n[seed-kv] 待写入 ${entries.length} 个 key：${entries.map((e) => e.key).join(', ')}`);
console.log(`[seed-kv] 临时文件：${bulkFile}`);
console.log('[seed-kv] 注意：写的是真实票，不包含 seed-* token（否则会与快照重复计数）');

if (dryRun) {
  console.log('[seed-kv] --dry-run：已生成文件，未执行写入');
  process.exit(0);
}

const wranglerArgs = ['wrangler', 'kv', 'bulk', 'put', bulkFile, '--namespace-id', namespaceId, '--remote'];
console.log(`\n$ npx ${wranglerArgs.join(' ')}\n`);
try {
  execFileSync('npx', wranglerArgs, { stdio: 'inherit' });
} catch {
  console.error('\n[seed-kv] 写入失败。常见原因：未登录（npx wrangler login）、namespace id 不对、wrangler 版本较旧。');
  console.error('          旧版本命令：npx wrangler@3 kv:bulk put <file> --namespace-id <id> --remote');
  console.error(`          文件仍在：${bulkFile}（可直接重跑，覆盖写入，不会重复累加）`);
  process.exit(1);
}

console.log('\n[seed-kv] 写入完成。验证：');
console.log(`  curl https://<你的域名>/api/vote/${entries[0].key.replace('votes:', '')}`);
console.log('  数字应等于 seeds.json 基线 + 刚推送的真实票数');
