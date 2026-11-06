#!/usr/bin/env node
// 导出线上提名（KV 前缀 nom:）到 CSV，供一个人每周核对。
//
// 用法（一条命令）：
//   node scripts/export-nominations.mjs --namespace-id <KV_ID>
//   或  KV_NAMESPACE_ID=<KV_ID> node scripts/export-nominations.mjs
//
// 可选：
//   --out-dir data-nominations   输出目录（默认）
//   --local                      读 wrangler 本地 KV（不加 --remote）
//   --dry-run                    只拉取与打印，不写文件
//
// 约定：
//   - 只读 KV，导出后不删除任何 key。提名由 90 天 TTL 自动过期，人工确认后再手动清。
//   - 幂等：按「时间 + slug + token 后 6 位 + 商品名」去重，并且会扫描输出目录里已有的
//     所有 nominations-*.csv，重复跑不会重复写行。
//   - CSV 字段：时间、商品名、品牌、理由、slug、token 后 6 位。

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const valueOf = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

const namespaceId = valueOf('--namespace-id') || process.env.KV_NAMESPACE_ID;
const outDir = join(ROOT, valueOf('--out-dir') || 'data-nominations');
const local = has('--local');
const dryRun = has('--dry-run');

if (!namespaceId) {
  console.error('[nominations] 缺少 --namespace-id（或环境变量 KV_NAMESPACE_ID）。');
  console.error('              id 见 wrangler.toml 的 [[kv_namespaces]]，或 `npx wrangler kv namespace list`。');
  process.exit(1);
}

const remote = local ? [] : ['--remote'];
const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function wrangler(argv) {
  return execFileSync(npxBin, ['--yes', 'wrangler', ...argv], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
    // Windows 上 npx 是 .cmd，必须经 shell 才能执行
    shell: process.platform === 'win32',
  });
}

function parseJsonArray(text) {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start < 0 || end <= start) throw new Error('wrangler 输出里找不到 JSON 数组');
  return JSON.parse(text.slice(start, end + 1));
}

// wrangler v4 用 `kv key list`，v3 用 `kv:key list`；两套都试一次。
function listNominationKeys() {
  const attempts = [
    ['kv', 'key', 'list'],
    ['kv:key', 'list'],
  ];
  let lastError;
  for (const prefix of attempts) {
    try {
      const raw = wrangler([...prefix, '--namespace-id', namespaceId, '--prefix', 'nom:', ...remote]);
      return parseJsonArray(raw)
        .map((row) => (typeof row === 'string' ? row : row?.name))
        .filter((name) => typeof name === 'string' && name.startsWith('nom:'));
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

function getValue(key) {
  const attempts = [
    ['kv', 'key', 'get'],
    ['kv:key', 'get'],
  ];
  let lastError;
  for (const prefix of attempts) {
    try {
      return wrangler([...prefix, key, '--namespace-id', namespaceId, ...remote]);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

// 本脚本写出的 CSV 每列都带引号；解析时按 CSV 规则还原。
function parseCsvLine(line) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      cells.push(cell);
      cell = '';
    } else {
      cell += ch;
    }
  }
  cells.push(cell);
  return cells;
}

const recordId = (record) =>
  [record.createdAt, record.slug, record.tokenTail, record.name].join('|');

function loadExistingRecords() {
  const seen = new Set();
  if (!existsSync(outDir)) return seen;
  for (const file of readdirSync(outDir).filter((f) => /^nominations-\d{4}-\d{2}-\d{2}\.csv$/.test(f))) {
    const lines = readFileSync(join(outDir, file), 'utf8').split(/\r?\n/).filter(Boolean);
    for (const line of lines.slice(1)) {
      const cells = parseCsvLine(line);
      if (cells.length < 6) continue;
      seen.add(
        recordId({
          createdAt: cells[0],
          name: cells[1],
          brand: cells[2],
          reason: cells[3],
          slug: cells[4],
          tokenTail: cells[5],
        }),
      );
    }
  }
  return seen;
}

console.log(`[nominations] namespace=${namespaceId} ${local ? '(local)' : '(remote)'}`);
const keys = listNominationKeys();
console.log(`[nominations] 拉到 ${keys.length} 个 nom: key`);

const existing = loadExistingRecords();
const fresh = [];
const skipped = [];
for (const key of keys) {
  let value;
  try {
    value = JSON.parse(getValue(key));
  } catch (err) {
    console.warn(`[nominations] 跳过无法解析的 key：${key}（${String(err.message || err)}）`);
    continue;
  }
  const token = key.slice('nom:'.length).split(':').slice(1).join(':');
  const record = {
    createdAt: value.created_at || '',
    name: value.name || '',
    brand: value.brand || '',
    reason: value.reason || '',
    slug: value.slug || '',
    tokenTail: token.slice(-6),
  };
  if (existing.has(recordId(record))) skipped.push(record);
  else fresh.push(record);
}

fresh.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));

console.log(`[nominations] 新增 ${fresh.length} 条，已存在 ${skipped.length} 条`);
for (const r of fresh) {
  console.log(`  + ${r.createdAt}  ${r.slug}  ${r.name}${r.brand ? ` / ${r.brand}` : ''}`);
}

if (fresh.length === 0) {
  console.log('[nominations] 没有新增，未改动任何文件（幂等）。');
  process.exit(0);
}

if (dryRun) {
  console.log('[nominations] --dry-run：未写文件。');
  process.exit(0);
}

const today = new Date();
const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `nominations-${stamp}.csv`);
const header = '时间,商品名,品牌,理由,slug,token后6位';
const rows = fresh.map((r) =>
  [r.createdAt, r.name, r.brand, r.reason, r.slug, r.tokenTail].map(csvEscape).join(','),
);
const body = existsSync(outFile) ? `${rows.join('\n')}\n` : `${header}\n${rows.join('\n')}\n`;
writeFileSync(outFile, body, { flag: existsSync(outFile) ? 'a' : 'w', encoding: 'utf8' });

console.log(`[nominations] 已写入 ${outFile}`);
console.log('[nominations] KV 未删除：提名按 90 天 TTL 自动过期，人工确认后再手动清。');
